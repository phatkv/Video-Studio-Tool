"""Nhóm 3: auto captions (ASR), beat cuts, product batch, AI upscale, sky replacement."""
import asyncio, base64, json, os, sys, wave, struct, math
from pathlib import Path
from playwright.async_api import async_playwright
from chung import URL, FIX, OUT, DEMO_IMG, launch_kw, prep

def click_track(p, bpm=120, dur=24, sr=22050):
    """Kick-like clicks at a fixed tempo, a test song with a known beat."""
    n = int(dur * sr); per = 60 / bpm; data = bytearray()
    for i in range(n):
        t = i / sr; ph = t % per; v = math.exp(-ph * 40) * math.sin(2 * math.pi * 90 * ph) * .8 if ph < .15 else 0
        v += .05 * math.sin(2 * math.pi * 440 * t)
        data += struct.pack('<h', int(max(-1, min(1, v)) * 32000))
    with wave.open(str(p), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(bytes(data))
BEAT = FIX / 'nhip-120.wav'
if not BEAT.exists(): click_track(BEAT)
ASR_WAV = os.environ.get('ASR_WAV')   # a short Vietnamese recording (not shipped)
IMGS = ['demo02.jpg', 'demo04.jpg', 'demo16.jpg']
HAS_IMG = all((DEMO_IMG / i).exists() for i in IMGS)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000})
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.id='tf';document.body.appendChild(i)}")
        # --- beats
        await pg.set_input_files('#tf', str(BEAT))
        r = await pg.evaluate('''async()=>{const a=window.__app;a.P.music.media=await a.loadAudio(document.querySelector('#tf').files[0]);a.P.music.offset=0;const B=a.beatSync(4);const tl=a.TL();return {bpm:B.bpm,n:B.list.length,starts:tl.map(x=>+x.start.toFixed(3)),ends:tl.map(x=>+x.end.toFixed(3)),tr:a.P.scenes.map(s=>s.trans.type+':'+s.trans.d)}}''')
        print('beats', json.dumps(r))
        if abs(r['bpm'] - 120) > 3: raise SystemExit('ERR tempo')
        # cut (or transition middle) of every scene on the 0.5 s grid
        for s, e, tr in zip(r['starts'][1:], r['ends'][:-1], r['tr'][:-1]):
            mid = (s + e) / 2
            if abs(mid * 2 - round(mid * 2)) > .06: raise SystemExit(f'ERR cut not on beat {mid}')
        # --- captions
        if ASR_WAV and Path(ASR_WAV).exists():
            await pg.set_input_files('#tf', ASR_WAV)
            r = await pg.evaluate('''async()=>{const a=window.__app,s=a.P.scenes[0];s.voice.media=await a.loadAudio(document.querySelector('#tf').files[0]);s.script='';const t=performance.now();const n=await a.captionScene(s);
              const cap=s.texts.find(t=>t.role==='cap');return {n,ms:Math.round(performance.now()-t),words:s.voice.words.slice(0,6),cap:cap&&cap.text,srt:a.buildSubs('srt').slice(0,200)}}''')
            print('asr', json.dumps(r, ensure_ascii=False))
            if r['n'] < 3 or not r['cap']: raise SystemExit('ERR asr')
            # GPU failure path: pretend the encoder ran on WebGPU and broke; captions must retry on the CPU
            r2 = await pg.evaluate('''async()=>{const a=window.__app,s=a.P.scenes[0];a.AI.loaded['asr-vi-enc'].ep='webgpu';await new Promise(res=>{const id=1e9;a.AI.pend[id]={res,rej:res};a.AI.w.postMessage({t:'drop',key:'asr-vi-enc',id})});
              const n=await a.captionScene(s);return {n,ep:a.AI.loaded['asr-vi-enc'].ep,v:a.AI.loaded['asr-vi-enc'].v}}''')
            print('asr after GPU failure', r2)
            if r2['n'] < 3 or r2['ep'] != 'wasm': raise SystemExit('ERR asr did not fall back to the CPU')
        else:
            print('(không có ASR_WAV: bỏ qua phần nhận giọng)')
        if not HAS_IMG:
            print('BỎ QUA phần ảnh: thiếu ảnh demo'); await b.close(); return
        # --- product batch through the dialog
        await pg.click('.addmore summary'); await pg.click('#addProducts'); await pg.wait_for_timeout(200)
        await pg.set_input_files('#tf', [str(DEMO_IMG / i) for i in IMGS])
        await pg.evaluate("window.__app.setPD([...document.querySelector('#tf').files])")
        await pg.fill('#pd-lines', 'Hoa hướng dương | 159.000đ\nQuả cầu pha lê | 89.000đ\nXe đạp hoàng hôn | 1.290.000đ')
        await pg.fill('#pd-shop', 'Mộc Có Hoa')
        await pg.click('[data-m="pd-go"]'); await pg.wait_for_function("!document.querySelector('#modal.on')", timeout=60000)
        r = await pg.evaluate("window.__app.P.scenes.map(s=>[s.bg.cine,s.texts.map(t=>t.text).join(' / '),s.trans.type,s.dur])")
        print('products', json.dumps(r, ensure_ascii=False))
        if len(r) != 3 or len({x[0] for x in r}) < 3: raise SystemExit('ERR product scenes')
        # --- sky replacement on the sunflowers
        await pg.evaluate("()=>{const s=window.__app.P.scenes[0];s.bg.skyType='sunset';s.bg.cineLayer='off'}")
        await pg.evaluate("()=>{const a=window.__app;a.renderFrame(document.createElement('canvas').getContext('2d'),a.mkR(.1),.1,null,false)}")
        await pg.wait_for_function("(()=>{const a=window.__app,E=a.DEPTH[a.P.scenes[0].bg.media];return E&&E.ai&&!E.busy})()", timeout=180000)
        for nm, sky in [('sky_goc', 'none'), ('sky_hoanghon', 'sunset'), ('sky_dem', 'night')]:
            d = await pg.evaluate('''(k)=>{const a=window.__app;a.P.scenes[0].bg.skyType=k;const R=a.mkR(.35),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;a.renderFrame(c.getContext('2d'),R,1.2,null,false);return c.toDataURL('image/jpeg',.85)}''', sky)
            (OUT / f'{nm}.jpg').write_bytes(base64.b64decode(d.split(',')[1]))
        # --- AI upscale of a small photo
        r = await pg.evaluate('''async()=>{const a=window.__app,s=a.P.scenes[1],m=a.MEDIA[s.bg.media];const c=document.createElement('canvas');c.width=400;c.height=Math.round(400*m.h/m.w);c.getContext('2d').drawImage(m.el,0,0,c.width,c.height);
          const f=new File([await new Promise(r=>c.toBlob(r,'image/jpeg',.9))],'nho.jpg',{type:'image/jpeg'});s.bg.media=await a.loadVisual(f);const t=performance.now();const id=await a.upscaleMedia(s.bg.media);const n=a.MEDIA[id];return {ms:Math.round(performance.now()-t),w:n.w,h:n.h,same:s.bg.media===id}}''')
        print('upscale', json.dumps(r))
        if r['w'] != 1600 or not r['same']: raise SystemExit('ERR upscale')
        await pg.click('[data-tab="scene"]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path=str(OUT / 'ban_hang_ui.png'))
        await b.close()
asyncio.run(main())

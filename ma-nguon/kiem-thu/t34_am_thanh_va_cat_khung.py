"""Sound and photo/video editing, from user reports ("thêm nhạc không được", "ghi âm xong không có tiếng", "cắt ghép ảnh/video"):
- a silent microphone take is kept but warned about (not mistaken for "too short"); a real take is audible in the mix
- an unreadable sound file gives a clear Vietnamese message; a sound file dropped on the scene list becomes the music
- framing: "Phần giữ lại" picks the left / right of a wide photo in a tall frame, "Lật gương" mirrors it
- "Tách cảnh" cuts a scene in two at the playhead."""
import asyncio, base64, io, math, struct, wave
from playwright.async_api import async_playwright
from chung import URL, launch_kw, OUT

def wav(sec, amp):
    b = io.BytesIO(); w = wave.open(b, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(44100)
    w.writeframes(b''.join(struct.pack('<h', int(amp * math.sin(2 * math.pi * 440 * i / 44100))) for i in range(int(44100 * sec)))); w.close()
    return b.getvalue()

SILENT = OUT / 'im-lang.wav'
DROP = '''async([b64,name,type])=>{const f=new File([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],name,{type}),dt=new DataTransfer();dt.items.add(f);
  document.querySelector('.sc').parentElement.dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true}))}'''
FRAME = '''async()=>{const a=window.__app,c=document.createElement('canvas');c.width=1200;c.height=400;const x=c.getContext('2d');[['#f00',0],['#0f0',400],['#00f',800]].forEach(([k,X])=>{x.fillStyle=k;x.fillRect(X,0,400,400)});
  const f=new File([await new Promise(r=>c.toBlob(r,'image/png'))],'ngang.png',{type:'image/png'}),s=a.P.scenes[0];Object.assign(s.bg,{type:'media',media:await a.loadVisual(f),motion:'none',fit:'cover',filter:'none',dim:0,vig:false,cine:'none'});s.texts=[];
  const R=a.mkR(.25),o=document.createElement('canvas');o.width=R.a.width;o.height=R.a.height;const g=o.getContext('2d');
  const mid=(px,flip)=>{Object.assign(s.bg,{px,flip,zoom:1,py:0,rot:0});a.renderFrame(g,R,.5,null,false);const d=g.getImageData(o.width>>1,o.height>>1,1,1).data;return d[0]>200?'R':d[1]>200?'G':d[2]>200?'B':'?'};
  return[mid(0,false),mid(-1,false),mid(1,false),mid(-1,true)].join('')}'''

async def main():
    SILENT.write_bytes(wav(5, 0))
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw(['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', f'--use-file-for-fake-audio-capture={SILENT}']))
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("localStorage.setItem('xuong-video-welcomed','1');localStorage.setItem('xuong-video-fold',JSON.stringify({__all:true}))")
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        # 1. silent take: kept, and the "no sound" help shows
        await pg.click('[data-act="rec"]'); await pg.wait_for_timeout(2000); await pg.click('[data-act="rec"]')
        try: await pg.wait_for_function("!!window.__app.MEDIA[window.__app.P.scenes[0].voice.media]||/Không lưu/.test(document.querySelector('#toast')?.textContent||'')", timeout=8000)
        except Exception: pass
        kept = await pg.evaluate("!!window.__app.MEDIA[window.__app.P.scenes[0].voice.media]")
        if not kept: print('toast:', await pg.evaluate("[...document.querySelectorAll('.toast,#toast')].map(x=>x.textContent).join('|')"))
        try: await pg.wait_for_function("/không có tiếng/.test(document.querySelector('#modal.on h2')?.textContent||'')", timeout=5000)
        except Exception: pass
        h2 = await pg.evaluate("document.querySelector('#modal.on h2')?.textContent||''")
        print('silent take kept', kept, '·', h2)
        if not (kept and 'không có tiếng' in h2): raise SystemExit('ERR silent recording not explained')
        await pg.evaluate("document.querySelector('#modal [data-m=close]')?.click()")
        # 2. unreadable sound file -> Vietnamese message naming the formats
        await pg.get_by_role('tab', name='Giọng & nhạc').click(); await pg.wait_for_timeout(300)
        async with pg.expect_file_chooser() as fc: await pg.click('[data-act="music"]')
        await (await fc.value).set_files(files=[{'name': 'ghi-am.caf', 'mimeType': 'audio/x-caf', 'buffer': b'not really audio' * 40}]); await pg.wait_for_timeout(800)
        t = await pg.evaluate("[...document.querySelectorAll('.toast,#toast')].map(x=>x.textContent).join('|')")
        print('bad file:', t[:90])
        if 'MP3' not in t or 'Không đọc được' not in t: raise SystemExit('ERR unreadable sound file message')
        # 3. sound file dropped on the scene list -> background music, audible in the mix
        await pg.evaluate(DROP, [base64.b64encode(wav(3, 12000)).decode(), 'nhac.wav', 'audio/wav']); await pg.wait_for_timeout(1000)
        rms = await pg.evaluate('''async()=>{const a=window.__app;if(!a.MEDIA[a.P.music.media])return 0;const oc=new OfflineAudioContext(1,48000*3,48000);a.buildAudio(oc,0,0);const d=(await oc.startRendering()).getChannelData(0);let s=0;for(let i=48000;i<96000;i++)s+=d[i]*d[i];return Math.sqrt(s/48000)}''')
        print('dropped music rms', round(rms, 3))
        if rms < .05: raise SystemExit('ERR dropped sound file did not become the music')
        # 4. framing and mirror
        fr = await pg.evaluate(FRAME); print('framing centre/left/right/mirrored-left', fr)
        if fr != 'GRBB': raise SystemExit('ERR framing / mirror wrong')
        # 5. split at the playhead
        await pg.get_by_role('tab', name='Cảnh').click(); await pg.wait_for_timeout(300)
        n0 = await pg.evaluate('window.__app.P.scenes.length'); d0 = await pg.evaluate('window.__app.P.scenes[0].dur')
        await pg.evaluate('window.__app.seek(1.2)'); await pg.click('[data-act="split"]'); await pg.wait_for_timeout(400)
        S = await pg.evaluate('window.__app.P.scenes.slice(0,2).map(s=>s.dur)')
        print('split', n0, '->', await pg.evaluate('window.__app.P.scenes.length'), S)
        if not (await pg.evaluate('window.__app.P.scenes.length') == n0 + 1 and S[0] == 1.2 and abs(S[0] + S[1] - d0) < .05): raise SystemExit('ERR split scene')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

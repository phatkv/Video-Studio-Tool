"""Additions: full project file round trip, English captions, commercial-safe mode, 2.5D camera on video,
beat ticks on the timeline, model pack status."""
import asyncio, json, os, sys, base64
from pathlib import Path
from playwright.async_api import async_playwright
from chung import URL, FIX, OUT, DEMO_IMG, launch_kw, prep
IMG = DEMO_IMG / 'demo16.jpg'
ASR_EN = os.environ.get('ASR_WAV_EN')

async def page(b):
    ctx = await b.new_context(viewport={'width': 1400, 'height': 1000}, accept_downloads=True)
    pg = await ctx.new_page(); pg.on('pageerror', lambda e: print('PAGEERR', e))
    await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
    await pg.evaluate("()=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.id='tf';document.body.appendChild(i)}")
    return ctx, pg

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        ctx, pg = await page(b)
        # --- pack status
        await pg.click('[data-tab="proj"]'); await pg.wait_for_timeout(1500); await pg.click('[data-tab="scene"]'); await pg.click('[data-tab="proj"]'); await pg.wait_for_timeout(300)
        txt = await pg.inner_text('#pp'); print('packs', [l for l in txt.splitlines() if 'goi-' in l])
        # --- video with the 2.5D camera
        await pg.set_input_files('#tf', str(FIX / 'clip12.mp4'))
        r = await pg.evaluate('''async()=>{const a=window.__app,id=await a.loadVisual(document.querySelector('#tf').files[0]);const s=a.newScene({dur:2,manualDur:true,bg:{...a.newScene().bg,type:'media',media:id,cine:'dolly',cineAmt:1.4,cineDepth:'ai',vin:2}});a.P.scenes=[s];a.P.autoDur=false;a.P.w=360;a.P.h=640;a.renderAll();
          a.renderFrame(document.createElement('canvas').getContext('2d'),a.mkR(.2),.1,null,false);const E=a.DEPTH[id];await E.aiP;const o=await a.encodeVideo(()=>{},()=>{});
          const buf=new Uint8Array(await o.blob.arrayBuffer());let s2='';for(let i=0;i<buf.length;i+=32768)s2+=String.fromCharCode.apply(null,buf.subarray(i,i+32768));return {ai:!!E.ai,err:E.err,layers:!!E.layers,b64:btoa(s2)}}''')
        (OUT / 'video25d.mp4').write_bytes(base64.b64decode(r.pop('b64'))); print('video 2.5D', r)
        if not r['ai'] or r['layers']: raise SystemExit('ERR video depth / layers')
        # --- beat ticks
        if (FIX / 'nhip-120.wav').exists():
            await pg.set_input_files('#tf', str(FIX / 'nhip-120.wav'))
            n = await pg.evaluate('''async()=>{const a=window.__app;a.P.music.media=await a.loadAudio(document.querySelector('#tf').files[0]);a.detectBeats&&(a.MEDIA[a.P.music.media].beatInfo=a.detectBeats(a.MEDIA[a.P.music.media].buf));a.renderAll();return document.querySelectorAll('#tl .beats u').length}''')
            print('beat ticks on the timeline', n)
            if n < 3: raise SystemExit('ERR no beat ticks')
        # --- English captions
        if ASR_EN and Path(ASR_EN).exists():
            await pg.set_input_files('#tf', ASR_EN)
            r = await pg.evaluate('''async()=>{const a=window.__app,s=a.P.scenes[0];a.P.capLang='en';s.voice.media=await a.loadAudio(document.querySelector('#tf').files[0]);s.script='';const n=await a.captionScene(s);return {n,cap:(s.texts.find(t=>t.role==='cap')||{}).text}}''')
            print('english captions', r)
            if r['n'] < 5 or 'nightfall' not in (r['cap'] or '').lower(): raise SystemExit('ERR english captions')
        if not IMG.exists():
            print('BỎ QUA phần ảnh: thiếu ảnh demo'); await b.close(); return
        # --- full project file: analysed photo + edited matte + a voice, then opened in a fresh browser profile
        await pg.set_input_files('#tf', str(IMG))
        r = await pg.evaluate('''async()=>{const a=window.__app,id=await a.loadVisual(document.querySelector('#tf').files[0]);const s=a.newScene({dur:2,manualDur:true,bg:{...a.newScene().bg,type:'media',media:id,cine:'orbitR'},texts:[a.newText({text:'SAU NGƯỜI',behind:true,y:25})]});a.P.scenes=[s];a.P.music.media='';a.renderAll();
          a.renderFrame(document.createElement('canvas').getContext('2d'),a.mkR(.2),.1,null,false);const E=a.DEPTH[id];await E.aiP;return {id,layers:!!E.layers}}''')
        print('analysed', r)
        async with pg.expect_download() as dl:
            await pg.click('[data-tab="proj"]'); await pg.wait_for_timeout(300); await pg.click('[data-act="p-save-full"]')
        f = OUT / 'tron-goi.json'; await (await dl.value).save_as(str(f)); print('full file MB', round(f.stat().st_size / 1048576, 1))
        ctx2, pg2 = await page(b)
        await pg2.click('[data-tab="proj"]'); await pg2.wait_for_timeout(300)
        async with pg2.expect_file_chooser() as fc: await pg2.click('[data-act="p-open"]')
        await (await fc.value).set_files(str(f)); await pg2.wait_for_function("!document.querySelector('#modal.on')", timeout=60000); await pg2.wait_for_timeout(500)
        r2 = await pg2.evaluate('''async()=>{const a=window.__app,s=a.P.scenes[0],id=s.bg.media,t=performance.now();a.renderFrame(document.createElement('canvas').getContext('2d'),a.mkR(.2),.1,null,false);const E=a.DEPTH[id];await E.aiP;return {media:!!a.MEDIA[id],ms:Math.round(performance.now()-t),layers:!!E.layers,ai:!!E.ai,aiLoaded:Object.keys(a.AI.loaded||{})}}''')
        print('opened elsewhere', r2)
        if not r2['media'] or not r2['layers'] or r2['aiLoaded']: raise SystemExit('ERR full project did not carry media and AI results (AI ran again)')
        # --- commercial-safe mode: subject from depth, no IS-Net, Vietnamese captions refused
        await pg2.evaluate("localStorage.setItem('xv-safe','1')")
        r3 = await pg2.evaluate('''async()=>{const a=window.__app;await a.setP({...a.P,scenes:a.P.scenes});const s=a.P.scenes[0],E=a.DEPTH[s.bg.media];E.mask=null;E.bgBlob=null;E.layers=null;E.noLayer=false;E.aiP=null;
          a.renderFrame(document.createElement('canvas').getContext('2d'),a.mkR(.2),.1,null,false);await (a.DEPTH[s.bg.media].aiP);const E2=a.DEPTH[s.bg.media];let msg='';try{s.voice.media='';await a.captionScene(s)}catch(e){msg=e.message}
          return {layers:!!E2.layers,mask:!!E2.mask,loaded:Object.keys(a.AI.loaded||{}),safeSeg:!!(await a.idbGet('segd:'+s.bg.media)),msg}}''')
        print('safe mode', r3)
        if 'seg' in r3['loaded'] or not r3['safeSeg']: raise SystemExit('ERR safe mode used IS-Net')
        await b.close()
asyncio.run(main())

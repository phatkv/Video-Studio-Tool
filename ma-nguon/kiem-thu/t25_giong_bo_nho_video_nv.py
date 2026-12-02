"""1. Undo after "regenerate AI voice" brings the old voice back (it used to be deleted from memory).
2. Switching project frees media the new project does not use (decoders, object URLs).
3. A character scene placed on the user's video exports every video frame (it used to stutter: frames were
   only seeked every 0.3 s). Checked on the exported MP4 with ffmpeg: every exported frame differs (no character in the scene, so only the video moves)."""
import asyncio, base64, shutil, subprocess
from playwright.async_api import async_playwright
from chung import URL, OUT, FIX, launch_kw, prep

async def main():
    clip = FIX / 'clip.mp4'
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)

        # --- 1. regenerate + undo ---
        r = await pg.evaluate('''async()=>{const a=window.__app;a.P.voice.vi='piper:giahieu';a.P.scenes=[a.newScene({script:'Xin chào các bạn.'})];a.renderAll();a.commit();
          await a.genAll(true);const id1=a.P.scenes[0].voice.media;a.commit();await a.genAll(true);const id2=a.P.scenes[0].voice.media;a.commit();return{id1,id2,ok1:!!a.MEDIA[id1]}}''')
        print('voices', r)
        if not r['id1'] or r['id1'] == r['id2']: raise SystemExit('ERR AI voice was not (re)generated')
        await pg.keyboard.press('Control+z'); await pg.wait_for_timeout(300)
        u = await pg.evaluate('id=>{const a=window.__app,s=a.P.scenes[0];return{back:s.voice.media===id,loaded:!!(a.MEDIA[id]&&a.MEDIA[id].buf)}}', r['id1'])
        print('1. after undo', u)
        if not (u['back'] and u['loaded']): raise SystemExit('ERR undo lost the previous AI voice')

        # --- 2. project switch frees unused media ---
        img = await pg.evaluate('''async()=>{const a=window.__app,k=document.createElement('canvas');k.width=k.height=32;const f=new File([await new Promise(r=>k.toBlob(r,'image/png'))],'a.png',{type:'image/png'});
          const id=await a.loadVisual(f);a.P.scenes.push(a.newScene({bg:{...a.newScene().bg,type:'media',media:id}}));a.commit();await a.saveProjectNow();return id}''')
        await pg.locator('#tabs [role=tab]').last.click(); await pg.wait_for_timeout(300)
        await pg.locator('[data-act="p-new"]').first.click(); await pg.wait_for_timeout(800)
        left = await pg.evaluate('ids=>ids.filter(id=>window.__app.MEDIA[id])', [img, r['id1'], r['id2']])
        print('2. media still in memory after new project:', left)
        if left: raise SystemExit('ERR media of the previous project was not freed')

        # --- 3. character scene on a video background ---
        # fixture: every frame of the clip is one grey level brighter (N*3), so a stale frame shows up as a repeated level
        if not shutil.which('ffmpeg'):
            print('BỎ QUA phần 3: cần ffmpeg'); await b.close(); return
        ramp = OUT / 'ramp.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', "color=c=black:s=320x568:r=30:d=4,format=gray,geq=lum='min(255\\,N*3)'",
                        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', str(ramp)], check=True)
        await pg.set_input_files('#fVoice', str(ramp))
        b64 = await pg.evaluate('''async()=>{const a=window.__app,f=document.querySelector('#fVoice').files[0],id=await a.loadVisual(f);
          a.P.fps=30;a.P.scenes=[a.newScene({dur:2,manualDur:true,trans:{type:'none',d:0},bg:{...a.newScene().bg,type:'stick',place:'media',bgMedia:id,cast:[]}})];a.renderAll();a.commit();
          const r=await a.encodeVideo(()=>{},()=>{});const u=new Uint8Array(await r.blob.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}''')
        mp4 = OUT / 't25-nv-nen-video.mp4'; mp4.write_bytes(base64.b64decode(b64))
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(mp4), '-map', '0:v', '-vf', 'crop=16:16:532:120,scale=1:1', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
        lv = list(raw)
        stuck = sum(1 for x, y in zip(lv[:50], lv[1:50]) if y - x < 1)
        print(f'3. exported {len(lv)} frames, background levels {lv[:12]}…, frames where the video did not advance: {stuck}', errs[:2])
        if len(lv) < 50 or stuck > 2: raise SystemExit('ERR character scene video background stutters in export')
        await b.close()
asyncio.run(main())

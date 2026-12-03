"""Review fixes: memory caps (models, decoded backgrounds, GPU textures), export waits for sky-only scenes,
product projects keep the music, deleting a project removes its photo analysis, text drag on path scenes."""
import asyncio, json, sys
from playwright.async_api import async_playwright
from chung import URL, FIX, OUT, DEMO_IMG, launch_kw, prep
IMGS = ['demo02.jpg', 'demo04.jpg', 'demo06.jpg', 'demo09.jpg', 'demo12.jpg', 'demo16.jpg']
if not all((DEMO_IMG / i).exists() for i in IMGS):
    print('BỎ QUA: thiếu ảnh demo'); sys.exit(0)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000})
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{for(const id of['tf','tm']){const i=document.createElement('input');i.type='file';i.multiple=true;i.id=id;document.body.appendChild(i)}}")
        # 8 product scenes (6 photos, two used twice) with music attached first
        await pg.set_input_files('#tm', str(FIX / 'nhip-120.wav') if (FIX / 'nhip-120.wav').exists() else [])
        await pg.evaluate("async()=>{const a=window.__app,f=document.querySelector('#tm').files[0];if(f)a.P.music.media=await a.loadAudio(f)}")
        music_before = await pg.evaluate("window.__app.P.music.media")
        await pg.click('.addmore summary'); await pg.click('#addProducts'); await pg.wait_for_timeout(200)
        files = [str(DEMO_IMG / i) for i in IMGS] + [str(DEMO_IMG / IMGS[0]), str(DEMO_IMG / IMGS[1])]
        await pg.set_input_files('#tf', files); await pg.evaluate("window.__app.setPD([...document.querySelector('#tf').files])")
        await pg.click('[data-m="pd-go"]'); await pg.wait_for_function("!document.querySelector('#modal.on')", timeout=60000)
        r = await pg.evaluate("({n:window.__app.P.scenes.length,music:window.__app.P.music.media})")
        print('product project', r, 'music before', music_before)
        if music_before and r['music'] != music_before: raise SystemExit('ERR music lost in new product project')
        # analyse everything, render every scene a few times, then check the caps
        await pg.evaluate('''async()=>{const a=window.__app;a.P.w=540;a.P.h=960;a.renderAll();const c=document.createElement('canvas').getContext('2d');a.TL().forEach(x=>a.renderFrame(c,a.mkR(.2),x.start+.05,null,false));await a.cineReady()}''')
        await pg.evaluate('''async()=>{const a=window.__app,c=document.createElement('canvas').getContext('2d');for(let k=0;k<3;k++)for(const x of a.TL()){a.renderFrame(c,a.mkR(.25),x.start+.3,null,false);await new Promise(r=>setTimeout(r,60))}}''')
        mem = await pg.evaluate("window.__app.memInfo()")
        print('memory', json.dumps(mem))
        big = [k for k in mem['emb'] if k.endswith('.onnx') or 'jsep' in k]
        if big: raise SystemExit(f'ERR model bytes still held on the page: {big}')
        if mem['bgRes'] > 6 or mem['lru'] > 6: raise SystemExit('ERR decoded backgrounds / GPU textures not capped')
        # export after eviction: layers are decoded again for every frame that needs them
        res = await pg.evaluate('''async()=>{const a=window.__app;a.P.scenes=a.P.scenes.slice(0,3);a.P.scenes.forEach(s=>{s.dur=1});a.P.music.media='';a.renderAll();const o=await a.encodeVideo(()=>{},()=>{});return {mb:+(o.blob.size/1048576).toFixed(2),tot:o.tot}}''')
        print('export after eviction', res)
        # sky-only scene: export must wait for the AI depth
        await pg.set_input_files('#tf', str(DEMO_IMG / 'demo02.jpg'))
        r = await pg.evaluate('''async()=>{const a=window.__app,id=await a.loadVisual(document.querySelector('#tf').files[0]);const s=a.newScene({dur:1,manualDur:true,bg:{...a.newScene().bg,type:'media',media:id,skyType:'night'}});a.P.scenes=[s];a.renderAll();
          await a.encodeVideo(()=>{},()=>{});const E=a.DEPTH[id];return {ai:!!(E&&E.ai),busy:!!(E&&E.busy),id}}''')
        print('sky-only export', r)
        if not r['ai']: raise SystemExit('ERR export did not wait for the AI depth of a sky-only scene')
        # deleting the project removes the photo analysis
        await pg.evaluate("window.__app.saveProjectNow()"); await pg.wait_for_timeout(800)
        had = await pg.evaluate(f"window.__app.idbGet('depth:{r['id']}').then(x=>!!x)")
        await pg.click('[data-tab="proj"]'); await pg.wait_for_timeout(600)
        pid = await pg.evaluate("window.__app.P.id")
        btn = pg.locator(f'[data-act="p-del"][data-id="{pid}"]')
        await btn.click(); await btn.click(); await pg.wait_for_timeout(1000)
        left = await pg.evaluate(f"window.__app.idbGet('depth:{r['id']}').then(x=>!!x)")
        print('analysis cache before/after delete', had, left)
        if had and left: raise SystemExit('ERR analysis cache left after deleting the project')
        await b.close()
asyncio.run(main())

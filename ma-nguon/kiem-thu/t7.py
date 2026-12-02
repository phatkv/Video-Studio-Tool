import asyncio, json, os
from pathlib import Path
from playwright.async_api import async_playwright
from chung import URL, FIX, OUT, MB, AXE, DEMO_IMG, launch_kw, prep
U=URL
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**launch_kw())
        ctx=await b.new_context(viewport={'width':1400,'height':900},accept_downloads=True)
        await ctx.route('http*://**',lambda r:r.abort())  # fully offline
        pg=await ctx.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append('ERR '+str(e)))
        pg.on('console',lambda m:errs.append(m.type+' '+m.text) if m.type in('error','warning') else None)
        await prep(pg, welcome=False); await pg.goto(U); await pg.wait_for_timeout(2000)
        await pg.keyboard.press('Escape')
        print('fonts', await pg.evaluate("Promise.all(['900 40px \"Be Vietnam Pro\"','400 40px \"Anton\"','700 40px \"Baloo 2\"'].map(f=>document.fonts.load(f,'Tiếng Việt').then(r=>r.length)))"))
        print('PIPER_OK/AI', await pg.evaluate("document.querySelector('#modeBtn')&&1"))
        await pg.click('[data-tab="audio"]'); await pg.wait_for_timeout(500)
        txt=await pg.inner_text('#pp'); print('runtime missing?', 'thiếu bộ chạy' in txt)
        # a Piper voice to test with: GIONG_THU=<folder with x.onnx + x.onnx.json> (not shipped)
        vd=Path(os.environ.get('GIONG_THU', FIX/'giong'));vs=sorted(vd.glob('*.onnx')) if vd.exists() else []
        if vs:
            await pg.evaluate("()=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.id='tv';document.body.appendChild(i)}")
            await pg.set_input_files('#tv',[str(vs[0]),str(vs[0])+'.json'])
            print('voice added',await pg.evaluate("async()=>{const m=await window.__app.piperAddFiles([...document.querySelector('#tv').files]);window.__app.renderAll();return m.name}"))
            await pg.click('[data-tab="scene"]');await pg.click('[data-tab="audio"]'); await pg.wait_for_timeout(300)
            await pg.click('[data-act="gen-all"]'); await pg.wait_for_function("window.__app.P.scenes.every(s=>window.__app.MEDIA[s.voice.media])",timeout=120000)
            r=await pg.evaluate("window.__app.P.scenes.map(s=>{const m=window.__app.MEDIA[s.voice.media];return m?[m.name,+m.dur.toFixed(2)]:null})")
            print('voices',r)
            if not all(r): raise SystemExit('ERR voices missing')
        else: print('(không có giọng thử trong du-lieu/giong: bỏ qua phần giọng AI)')
        # add video, export
        async with pg.expect_file_chooser() as fc: await pg.click('#addFiles')
        await (await fc.value).set_files(str(FIX/'clip12.mp4')); await pg.wait_for_timeout(1500)
        res=await pg.evaluate('''async()=>{const t=performance.now();const r=await window.__app.encodeVideo(()=>{},()=>{});return {ms:Math.round(performance.now()-t),mb:+(r.blob.size/1048576).toFixed(1),a:r.acodec,dur:window.__app.total()}}''')
        print('export',res)
        await pg.click('[data-tab="proj"]'); await pg.wait_for_timeout(300)
        async with pg.expect_download() as dl: await pg.click('[data-act="subs-srt"]')
        d=await dl.value; print('download',d.suggested_filename)
        print('\n'.join(e for e in errs if 'Failed to load resource' not in e)[:1500])
        await b.close()
asyncio.run(main())

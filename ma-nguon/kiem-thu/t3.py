import asyncio, json, sys
from playwright.async_api import async_playwright
from chung import URL, FIX, OUT, MB, AXE, DEMO_IMG, launch_kw, prep
async def run(fast):
    async with async_playwright() as p:
        b=await p.chromium.launch(**launch_kw())
        pg=await b.new_page(viewport={'width':1400,'height':900});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.on('console',lambda m:errs.append(m.text) if 'fast video' in m.text else None)
        if fast: await pg.route('**/mp4box.all.min.js',lambda r:r.fulfill(path=MB,content_type='application/javascript'))
        else: await pg.route('**/mp4box.all.min.js',lambda r:r.abort())
        await prep(pg, welcome=False); await pg.goto(URL); await pg.wait_for_timeout(1200)
        async with pg.expect_file_chooser() as fc: await pg.click('#addFiles')
        await (await fc.value).set_files(str(FIX/'clip12.mp4')); await pg.wait_for_timeout(1500)
        await pg.evaluate("(()=>{const P=window.__app.P;P.scenes=P.scenes.slice(-1);P.fps=30;P.scenes[0].bg.vin=1;window.__app.commit()})()")
        r=await pg.evaluate('''async()=>{const t=performance.now();const r=await window.__app.encodeVideo(()=>{},()=>{});return {ms:Math.round(performance.now()-t),size:r.blob.size,dur:window.__app.total()}}''')
        # frame check: render a frame at t=2 and sample pixel via exported? just report
        print('fast' if fast else 'seek', r, errs[:3])
        if fast:
            # verify decoded frame content matches seek path at a timestamp: compare pixel at t=3.0
            pass
        await b.close()
async def main():
    await run(True); await run(False)
asyncio.run(main())

import asyncio, json
from playwright.async_api import async_playwright
from chung import URL, FIX, OUT, MB, AXE, DEMO_IMG, launch_kw, prep
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**launch_kw(['--autoplay-policy=no-user-gesture-required']))
        pg=await b.new_page(viewport={'width':1400,'height':900})
        errs=[]
        pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
        pg.on('console',lambda m:errs.append('CONSOLE '+m.type+' '+m.text) if m.type in('error',) else None)
        await prep(pg, welcome=False); await pg.goto(URL)
        await pg.wait_for_timeout(2500)
        r=await pg.evaluate('''()=>{const a=window.__app;return {scenes:a.P.scenes.length,total:a.total(),srt:a.buildSubs('srt').slice(0,300)}}''')
        print(json.dumps(r,ensure_ascii=False))
        # tabs
        for t in ['scene','text','kids','trans','audio','proj']:
            await pg.click(f'[data-tab="{t}"]'); await pg.wait_for_timeout(200)
        await pg.screenshot(path=str(OUT/'s_proj.png'))
        await pg.click('[data-tab="text"]')
        # set chunks mode on second text of scene 0
        await pg.click('.sc[data-i="1"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-tab="text"]'); await pg.click('[data-ly="1"]')
        await pg.select_option('[data-b="t:anIn"]','chunks'); await pg.wait_for_timeout(300)
        await pg.evaluate('window.__app.seek(4.3)'); await pg.wait_for_timeout(400)
        await pg.screenshot(path=str(OUT/'s_chunks.png'))
        # timeline resize drag on block 0 handle
        h=await pg.query_selector('[data-rh="0"]'); bb=await h.bounding_box()
        before=await pg.evaluate('window.__app.P.scenes[0].dur')
        await pg.mouse.move(bb['x']+5,bb['y']+20); await pg.mouse.down(); await pg.mouse.move(bb['x']+80,bb['y']+20,steps=5); await pg.mouse.up()
        after=await pg.evaluate('window.__app.P.scenes[0].dur')
        print('resize',before,after)
        # move scene
        await pg.evaluate('window.__app.moveScene(0,2)')
        print('order', await pg.evaluate('window.__app.P.scenes.map(s=>s.texts[0]&&s.texts[0].text.slice(0,12))'))
        # undo
        await pg.keyboard.press('Control+z'); await pg.wait_for_timeout(300)
        print('after undo', await pg.evaluate('window.__app.P.scenes.map(s=>s.texts[0]&&s.texts[0].text.slice(0,12))'))
        await pg.wait_for_timeout(2000)
        print('save', await pg.inner_text('#saveSt'))
        # export short
        await pg.evaluate("window.__app.P.fps=24")
        res=await pg.evaluate('''async()=>{const r=await window.__app.encodeVideo(()=>{},()=>{});return {size:r.blob.size,a:r.acodec}}''')
        print('export',res)
        # narrow layout
        await pg.set_viewport_size({'width':700,'height':900}); await pg.wait_for_timeout(400)
        await pg.screenshot(path=str(OUT/'s_narrow.png'))
        await pg.set_viewport_size({'width':1400,'height':900}); await pg.wait_for_timeout(300)
        await pg.click('[data-tab="scene"]'); await pg.wait_for_timeout(200)
        await pg.screenshot(path=str(OUT/'s_main.png'))
        print('\n'.join(errs[:20]))
        await b.close()
asyncio.run(main())

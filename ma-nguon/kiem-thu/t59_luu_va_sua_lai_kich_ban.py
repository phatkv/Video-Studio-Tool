"""The script a video was made from is kept with the project (in the browser): "📜 Sửa kịch bản" reopens the same
dialog filled with it; editing and applying again replaces the scenes of the open video (same project), and the
saved script survives a reload. Works for the cartoon-character script and for the plain script dialog."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep, OUT

SCRIPTS = "window.__app.P.scenes.map(s=>s.script||'')"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        btn = pg.locator('#editSrc')
        if await btn.is_visible(): raise SystemExit('ERR "Sửa kịch bản" shown before any script was used')
        raw = 'Nhân vật: Nam (nam), Lan (nữ)\nNam: Chào Lan!\nLan: Chào Nam!'
        await pg.evaluate("t=>window.__app.stickGo({text:t,voice:false,fresh:true,quiet:true,bookends:false})", raw); await pg.wait_for_timeout(600)
        src = await pg.evaluate("window.__app.P.src"); print('saved', src)
        if not src or src['text'] != raw: raise SystemExit('ERR the script was not kept with the project')
        pid = await pg.evaluate("window.__app.P.id"); n0 = len(await pg.evaluate(SCRIPTS))
        if not await btn.is_visible(): raise SystemExit('ERR no "Sửa kịch bản" button')
        if src['k'] != 'cast': raise SystemExit('ERR the cartoon script should reopen the cartoon studio')
        # 1. reopen → same text, "replace" ticked, "new project" not
        await btn.click(); await pg.wait_for_timeout(400)
        if await pg.input_value('#st-txt') != raw: raise SystemExit('ERR the dialog did not reopen with the saved script')
        if not await pg.is_checked('#st-rep') or await pg.is_checked('#st-new'): raise SystemExit('ERR reopening should default to replacing the open video')
        await pg.screenshot(path=str(OUT / 't59-sua-kich-ban.png'))
        raw2 = raw.replace('Chào Lan!', 'Xin chào Lan!') + '\nNam: Đi chơi nhé!'
        await pg.fill('#st-txt', raw2)
        if await pg.is_checked('#st-voice'): await pg.uncheck('#st-voice')
        await pg.click('#stu-go'); await pg.wait_for_timeout(1500)
        sc = await pg.evaluate(SCRIPTS); print('scenes after re-apply', sc)
        if await pg.evaluate("window.__app.P.id") != pid: raise SystemExit('ERR re-applying made a new project instead of replacing')
        if not any('Xin chào Lan!' in x for x in sc) or not any('Đi chơi nhé!' in x for x in sc): raise SystemExit('ERR the edit was not applied')
        if any(x.strip() == 'Chào Lan!' for x in sc) or len([x for x in sc if x]) != n0 + 1: raise SystemExit('ERR old scenes were kept next to the new ones (%d → %d)' % (n0, len(sc)))
        if 'Xin chào Lan!' not in (await pg.evaluate("window.__app.P.src.text")): raise SystemExit('ERR the edited script was not saved')
        raw2 = await pg.evaluate("window.__app.P.src.text")
        # 2. undo brings the old scenes back
        for _ in range(3):
            if len([x for x in await pg.evaluate(SCRIPTS) if x]) == n0: break
            await pg.click('#undo'); await pg.wait_for_timeout(300)
        print('after undo', await pg.evaluate(SCRIPTS))
        if len(await pg.evaluate(SCRIPTS)) != n0: raise SystemExit('ERR undo did not bring the old scenes back')
        while not await pg.evaluate("document.querySelector('#redo').disabled"):
            await pg.click('#redo'); await pg.wait_for_timeout(200)
        # 3. survives a reload
        await pg.evaluate("window.__app.saveProjectNow()"); await pg.wait_for_timeout(300)
        await pg.reload(); await pg.wait_for_timeout(2500)
        src = await pg.evaluate("window.__app.P.src"); print('after reload', src and src['k'])
        if not src or src['text'] != raw2: raise SystemExit('ERR the script was lost after reloading')
        if not await btn.is_visible(): raise SystemExit('ERR no "Sửa kịch bản" button after reloading')
        # 4. plain script dialog: kept, reopened filled with "replace" ticked
        await pg.evaluate("window.__app.P.src=null;window.__app.renderAll()")
        await pg.click("#editSrc") if False else await pg.evaluate("scriptDialog()"); await pg.wait_for_timeout(300)
        await pg.fill('#sc-txt', 'Câu một\nCâu hai'); await pg.select_option('#sc-split', 'line') if await pg.locator('#sc-split option[value="line"]').count() else None
        await pg.check('#sc-rep'); await pg.click('[data-m="script-go"]'); await pg.wait_for_timeout(600)
        src = await pg.evaluate("window.__app.P.src"); print('plain saved', src)
        if not src or src['k'] != 'script' or src['text'] != 'Câu một\nCâu hai': raise SystemExit('ERR the plain script was not kept')
        await btn.click(); await pg.wait_for_timeout(300)
        if await pg.input_value('#sc-txt') != 'Câu một\nCâu hai' or not await pg.is_checked('#sc-rep'): raise SystemExit('ERR the plain script dialog did not reopen filled / replacing')
        # opened the usual way (to add scenes), the dialog must not offer to wipe the open video
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await pg.evaluate("scriptDialog()"); await pg.wait_for_timeout(300)
        if await pg.is_checked('#sc-rep') or await pg.input_value('#sc-txt'): raise SystemExit('ERR the script dialog opened from elsewhere is set to replace the scenes')
        if errs: raise SystemExit('ERR page errors: ' + '; '.join(errs))
        print('OK'); await b.close()

asyncio.run(main())

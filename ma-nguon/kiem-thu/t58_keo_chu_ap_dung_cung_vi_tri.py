"""Drag a text to a new place → a small popup offers to move the other texts that sat at the very same old place
(the same layout role across scenes). Texts elsewhere are never touched. "Chỉ chữ này" / Esc keep the others."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep, OUT

TO_SCREEN = '''([x,y])=>{const a=window.__app,r=document.querySelector('#cv').getBoundingClientRect();return [r.left+x/a.P.w*r.width,r.top+y/a.P.h*r.height]}'''
SETUP = '''(()=>{const a=window.__app,P=a.P,T=(text,x,y)=>a.newText({text,x,y,anIn:'none',anOut:'none',size:80});
 P.scenes=[a.newScene({texts:[T('A',50,72)]}),a.newScene({texts:[T('B',50,72),T('C',50,20)]}),a.newScene({texts:[T('D',50.8,71.5)]})];
 a.commit();a.renderAll();a.seek(a.TL()[0].start+1)})()'''
POS = "(()=>Object.fromEntries(window.__app.P.scenes.flatMap(s=>s.texts).map(t=>[t.text,[t.x,t.y]])))()"

async def drag_a(pg, dy):
    h = await pg.evaluate("(()=>{const a=window.__app;return a.hitsOf(a.P.scenes[0].texts[0].id)})()")
    s = await pg.evaluate(TO_SCREEN, [h['x'] + h['w'] / 2, h['y'] + h['h'] / 2])
    await pg.mouse.move(*s); await pg.mouse.down(); await pg.mouse.move(s[0], s[1] + dy, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(250)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.evaluate(SETUP); await pg.wait_for_timeout(400)
        # 1. drag A up → popup counts B and D (same old place), not C
        await drag_a(pg, -200)
        bar = pg.locator('.mvall')
        if not await bar.count(): raise SystemExit('ERR no popup after dragging a text to a new place')
        txt = await bar.inner_text(); print('popup:', txt.replace('\n', ' '))
        if '2' not in txt: raise SystemExit('ERR popup should count the 2 texts at the same old place')
        await pg.screenshot(path=str(OUT / 't58-hoi-ap-dung.png'))
        await pg.click('[data-mv="all"]'); await pg.wait_for_timeout(200)
        pos = await pg.evaluate(POS); print('after apply all', pos)
        if pos['B'] != pos['A'] or pos['D'] != pos['A']: raise SystemExit('ERR texts at the same old place did not follow')
        if pos['C'] != [50, 20]: raise SystemExit('ERR a text elsewhere was moved')
        if await bar.count(): raise SystemExit('ERR popup did not close')
        # 2. one undo brings B and D back, A stays moved
        await pg.keyboard.press('Meta+z'); await pg.wait_for_timeout(250)
        pos2 = await pg.evaluate(POS); print('after undo', pos2)
        if pos2['B'] != [50, 72] or pos2['A'] == [50, 72]: raise SystemExit('ERR undo should only revert the apply-all step')
        # 3. "Chỉ chữ này" leaves the others alone
        await pg.evaluate("window.__app.seek(window.__app.TL()[0].start+1)"); await pg.wait_for_timeout(200)
        await pg.evaluate("(()=>{const t=window.__app.P.scenes[0].texts[0];t.x=50;t.y=72;window.__app.commit();window.__app.renderAll()})()"); await pg.wait_for_timeout(250)
        await drag_a(pg, -120)
        if not await bar.count(): raise SystemExit('ERR no popup on the second drag')
        await pg.click('[data-mv="one"]'); await pg.wait_for_timeout(200)
        pos3 = await pg.evaluate(POS); print('only this one', pos3)
        if pos3['B'] != [50, 72] or pos3['D'] != [50.8, 71.5] or pos3['A'] == [50, 72]: raise SystemExit('ERR "only this one" changed other texts')
        # 4. no match at the old place → no popup; Esc closes
        await drag_a(pg, 60)
        if await bar.count(): raise SystemExit('ERR popup shown though no other text sat at the old place')
        await pg.evaluate("(()=>{const t=window.__app.P.scenes[0].texts[0];t.x=50;t.y=72;window.__app.commit();window.__app.renderAll()})()"); await pg.wait_for_timeout(250)
        await drag_a(pg, -100)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
        if await bar.count(): raise SystemExit('ERR Esc did not close the popup')
        # 5. popup must not grab focus (Space = play, not "apply all"); clicking elsewhere dismisses it
        await pg.evaluate("(()=>{const t=window.__app.P.scenes[0].texts[0];t.x=50;t.y=72;window.__app.commit();window.__app.renderAll()})()"); await pg.wait_for_timeout(250)
        await drag_a(pg, -100)
        if await pg.evaluate("!!document.activeElement.closest('.mvall')"): raise SystemExit('ERR popup stole keyboard focus')
        await pg.mouse.click(20, 980); await pg.wait_for_timeout(150)
        if await bar.count(): raise SystemExit('ERR clicking elsewhere did not close the popup')
        if (await pg.evaluate(POS))['B'] != [50, 72]: raise SystemExit('ERR dismissing moved other texts')
        if errs: raise SystemExit('ERR page errors: ' + '; '.join(errs))
        print('OK'); await b.close()

asyncio.run(main())

"""Tap a text on the frame to edit it ("tap vào chữ trên màn hình để sửa"): one click with a mouse, or one
touch tap on a phone, opens the edit box over the text; Enter saves. Dragging the text must not open it."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep, OUT

SETUP = "()=>{const a=window.__app;a.P.scenes[0].texts.push(a.newText({text:'Xin chào',y:20}));a.renderAll();a.seek(a.TL()[0].start+.5)}"
WHERE = '''()=>{const a=window.__app,L=a.P.scenes[0].texts.at(-1),h=a.hitsOf(L.id),r=document.querySelector('#cv').getBoundingClientRect();
  return {x:r.left+(h.x+h.w/2)/a.P.w*r.width,y:r.top+(h.y+h.h/2)/a.P.h*r.height}}'''
LAST = "window.__app.P.scenes[0].texts.at(-1).text"

async def check(pg, tap, new, label):
    p = await pg.evaluate(WHERE)
    await tap(p['x'], p['y']); await pg.wait_for_timeout(400)
    if not await pg.locator('.pf-edit').count(): raise SystemExit(f'ERR {label}: one tap did not open the edit box')
    if not await pg.evaluate("document.activeElement.classList.contains('pf-edit')"): raise SystemExit(f'ERR {label}: the edit box lost focus')
    await pg.screenshot(path=str(OUT / f't62-{label}.png'))
    await pg.keyboard.press('ControlOrMeta+A'); await pg.keyboard.type(new); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
    t = await pg.evaluate(LAST); print(label, '->', t)
    if t != new or await pg.locator('.pf-edit').count(): raise SystemExit(f'ERR {label}: the text was not saved')

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        # mouse: one click edits, a drag only moves
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.evaluate(SETUP); await pg.wait_for_timeout(300)
        await check(pg, pg.mouse.click, 'Chào chuột', 'chuot')
        p0 = await pg.evaluate(WHERE)
        await pg.mouse.move(p0['x'], p0['y']); await pg.mouse.down(); await pg.mouse.move(p0['x'] + 60, p0['y'] + 40, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(300)
        if await pg.locator('.pf-edit').count(): raise SystemExit('ERR a drag opened the edit box')
        # phone: one touch tap edits
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
        pm = await ctx.new_page(); pm.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pm); await pm.goto(URL); await pm.wait_for_timeout(1500)
        await pm.evaluate(SETUP); await pm.wait_for_timeout(300)
        await pm.evaluate("document.querySelector('#cv').scrollIntoView({block:'center'})"); await pm.wait_for_timeout(200)
        await check(pm, pm.touchscreen.tap, 'Chào điện thoại', 'dien-thoai')
        if errs: raise SystemExit('PAGEERR ' + ' | '.join(errs))
        print('OK')
        await b.close()

asyncio.run(main())

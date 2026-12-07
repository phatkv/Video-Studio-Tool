"""Tap a text on the frame to edit it in the setup panel ("sửa là sửa bên setup chứ không sửa trực tiếp trên video"):
one click with a mouse, or one touch tap on a phone, puts the cursor in the panel's "Chữ" field; no box opens on the
frame. Dragging the text must not take the cursor there."""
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
    if await pg.evaluate("document.activeElement.dataset.b") != 't:text': raise SystemExit(f'ERR {label}: one tap did not put the cursor in the panel text field')
    if await pg.evaluate("document.querySelectorAll('body>textarea').length"): raise SystemExit(f'ERR {label}: a box opened on the frame')
    await pg.screenshot(path=str(OUT / f't62-{label}.png'))
    await pg.keyboard.press('ControlOrMeta+A'); await pg.keyboard.type(new); await pg.wait_for_timeout(300)
    t = await pg.evaluate(LAST); print(label, '->', t)
    if t != new: raise SystemExit(f'ERR {label}: the text was not saved')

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
        if await pg.evaluate("document.activeElement.dataset.b") == 't:text': raise SystemExit('ERR a drag put the cursor in the text field')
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

"""One fold-out open at a time (user: "click dropdown khác thì đóng lại dropdown đang mở"):
- in the settings panel, opening a group closes the group that was open; "Mở hết" still opens them all
- the "Thêm khác ▾" menu closes when another fold-out opens or when you click outside it."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw

OPEN = "[...document.querySelectorAll('#pp>.grp')].filter(g=>!g.classList.contains('fold')).map(g=>g.querySelector('h3').textContent.trim().slice(0,20))"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1440, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("localStorage.setItem('xuong-video-welcomed','1')"); await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.click('#tabs [data-tab="scene"]'); await pg.wait_for_timeout(300)
        hs = pg.locator('#pp>.grp>h3')
        await hs.nth(0).click(); a = await pg.evaluate(OPEN); await hs.nth(1).click(); b2 = await pg.evaluate(OPEN)
        print('open after first click', a, '→ after second', b2)
        if len(a) != 1 or len(b2) != 1 or a == b2: raise SystemExit('ERR opening a group should close the other')
        await pg.click('#pp [data-fold="1"]'); n = len(await pg.evaluate(OPEN)); print('"Mở hết" opens', n)
        if n < 3: raise SystemExit('ERR "Mở hết" should open all groups')
        more = pg.locator('#scenes details:has(summary:has-text("Thêm khác"))')
        await more.locator('summary').click(); o1 = await more.evaluate('d=>d.open')
        await pg.mouse.click(700, 300); await pg.wait_for_timeout(100); o2 = await more.evaluate('d=>d.open')
        print('"Thêm khác" menu open', o1, '→ after clicking outside', o2)
        if not o1 or o2: raise SystemExit('ERR menu should close on an outside click')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

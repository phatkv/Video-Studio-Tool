import asyncio
from playwright.async_api import async_playwright
from chung import URL, FIX, OUT, MB, AXE, DEMO_IMG, launch_kw, prep
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**launch_kw())
        pg=await b.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await prep(pg, welcome=True); await pg.goto(URL); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("document.activeElement.outerHTML.slice(0,80)"))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        print('on',await pg.evaluate("document.getElementById('modal').className"),errs)
        await b.close()
asyncio.run(main())

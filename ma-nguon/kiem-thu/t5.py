import asyncio, json
from playwright.async_api import async_playwright
from chung import URL, FIX, OUT, MB, AXE, DEMO_IMG, launch_kw, prep
AXE=AXE.read_text() if AXE.exists() else None
async def axe(pg,label):
    if not AXE:print(label,'BỎ QUA axe: thiếu du-lieu/axe.min.js');return
    await pg.add_script_tag(content=AXE)
    r=await pg.evaluate("async()=>{const r=await axe.run(document,{runOnly:['wcag2a','wcag2aa']});return r.violations.map(v=>[v.id,v.impact,v.nodes.length,v.nodes.slice(0,2).map(n=>n.target.join(' '))])}")
    print(label,'violations:',json.dumps(r,ensure_ascii=False))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**launch_kw())
        pg=await b.new_page(viewport={'width':1400,'height':900});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.route('**/mp4box.all.min.js',lambda r:r.fulfill(path=MB,content_type='application/javascript'))
        await prep(pg, welcome=True); await pg.goto(URL); await pg.wait_for_timeout(1500)
        print('welcome shown',await pg.is_visible('.welcome'),'simple',await pg.evaluate("document.body.classList.contains('simple')"))
        await pg.screenshot(path=str(OUT/'w_welcome.png'))
        # focus trap
        for _ in range(8): await pg.keyboard.press('Tab')
        print('focus in dialog',await pg.evaluate("document.getElementById('dlg').contains(document.activeElement)"))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        print('closed',not await pg.is_visible('.welcome'))
        print('tabs simple',await pg.evaluate("[...document.querySelectorAll('#tabs button')].map(b=>b.textContent)"))
        await pg.screenshot(path=str(OUT/'w_simple.png'))
        await axe(pg,'simple/scene')
        # timeline slider keys
        await pg.focus('#tl'); await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('ArrowRight')
        print('slider',await pg.get_attribute('#tl','aria-valuetext'))
        await pg.click('#modeBtn'); await pg.wait_for_timeout(200)
        print('tabs pro',await pg.evaluate("[...document.querySelectorAll('#tabs button')].map(b=>b.textContent)"))
        for t in ['text','kids','audio','proj']:
            await pg.click(f'[data-tab="{t}"]'); await pg.wait_for_timeout(300)
            await axe(pg,t)
        # export modal axe
        await pg.click('#keysBtn'); await pg.wait_for_timeout(200); await axe(pg,'keys modal')
        await pg.keyboard.press('Escape')
        print('errors',errs)
        await b.close()
asyncio.run(main())

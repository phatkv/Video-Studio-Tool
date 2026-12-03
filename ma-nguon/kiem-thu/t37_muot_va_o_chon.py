"""Smoothness and dropdown text (user: "chữ trong dropdown nhỏ hơn… tối ưu hiệu năng, mượt mà"):
- in a 20-scene cartoon project, typing, picking scenes, switching tabs and pressing ▶ never freeze the page for
  more than 150 ms (pressing ▶ used to freeze ~0.24 s while the browser made its audio engine; it is now made when idle)
- the sound still plays (audio engine running after ▶)
- the cartoon dialog opens quickly once the page has been idle (its pictures are drawn ahead)
- dropdowns use smaller type on a computer (12.5 px) and keep 16 px on phones (iOS zooms in on smaller)."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

LT = '''()=>{window.__lt=[];new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lt.push(Math.round(e.duration))}).observe({type:'longtask'})}'''

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1440, 'height': 900}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(5000)
        ms = await pg.evaluate("(()=>{const s=performance.now();stickDialog();return Math.round(performance.now()-s)})()")
        print('open cartoon dialog', ms, 'ms')
        if ms > 150: raise SystemExit('ERR cartoon dialog slow to open')
        await pg.keyboard.press('Escape')
        fs = await pg.evaluate("getComputedStyle(document.querySelector('#pp select')).fontSize"); print('dropdown text', fs)
        if fs != '12.5px': raise SystemExit('ERR dropdown text size on a computer')
        lines = '\\n'.join(f'{"Nam" if i % 2 else "Lan"}: Câu thoại số {i} rất là vui nhé!' for i in range(20))
        await pg.evaluate("window.__app.stickGo({text:'Nhân vật: Nam (nam), Lan (nữ)\\n" + lines + "',voice:false,fresh:true,quiet:true,aspect:'9:16',bookends:false})")
        await pg.wait_for_timeout(1500); await pg.evaluate(LT)
        await pg.click('#tabs [data-tab="scene"]'); await pg.locator('#pp textarea').first.click(); await pg.keyboard.type(' thử độ mượt', delay=30)
        for i in range(6): await pg.click(f'#scenes .sc[data-i="{i}"]'); await pg.wait_for_timeout(100)
        for t in ['text', 'trans', 'audio', 'scene']: await pg.click(f'#tabs [data-tab="{t}"]'); await pg.wait_for_timeout(120)
        await pg.click('#cv'); await pg.keyboard.press('Space'); await pg.wait_for_timeout(1500)
        state = await pg.evaluate("window.__app.actx&&window.__app.actx.state"); await pg.keyboard.press('Space')
        lt = await pg.evaluate('window.__lt'); print('longest freeze', max(lt or [0]), 'ms · sound', state)
        if lt and max(lt) > 150: raise SystemExit('ERR page froze for %d ms' % max(lt))
        if state != 'running': raise SystemExit('ERR no sound after ▶')
        m = await b.new_page(viewport={'width': 390, 'height': 844}); await prep(m); await m.goto(URL); await m.wait_for_timeout(1000)
        if await m.evaluate("getComputedStyle(document.querySelector('#pp select')).fontSize") != '16px': raise SystemExit('ERR phone dropdowns must stay 16px')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

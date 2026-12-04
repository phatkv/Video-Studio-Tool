"""Click a character, open the Âm thanh tab: the focus stays on that character, only its own voice is shown (the
whole-video voice and the other characters are hidden), and picking a voice changes only that character."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep, OUT

TO = '''([x,y])=>{const a=window.__app,r=document.querySelector('#cv').getBoundingClientRect();return [r.left+x/a.P.w*r.width,r.top+y/a.P.h*r.height]}'''
VOICES = "window.__app.P.chars.map(c=>[c.name,c.voice||''])"
VIS = "[...document.querySelectorAll('#props .chr')].filter(e=>e.offsetParent).length"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.evaluate("window.__app.stickGo({text:'Nhân vật: Nam (nam), Lan (nữ)\\nNam: Chào Lan!\\nLan: Chào Nam!',voice:false,fresh:true,quiet:true,bookends:false})")
        await pg.wait_for_timeout(600); await pg.evaluate("window.__app.seek(window.__app.TL()[0].start+1)"); await pg.wait_for_timeout(500)
        h = await pg.evaluate("(()=>{const a=window.__app,sc=a.P.scenes[0];return a.ST_HIT[sc.id].find(z=>a.P.chars.find(c=>c.id===z.id).name==='Lan')})()")
        await pg.mouse.click(*(await pg.evaluate(TO, [h['x'] + h['w'] / 2, h['y'] + h['h'] * .6]))); await pg.wait_for_timeout(400)
        await pg.click('[role="tab"]:has-text("Âm thanh")'); await pg.wait_for_timeout(400)
        bar = await pg.evaluate("(document.querySelector('.pf-bar')||{}).textContent||''"); print('bar:', bar)
        if 'Lan' not in bar: raise SystemExit('ERR the Âm thanh tab lost the character being edited')
        if await pg.locator('[data-b="vo:vi"]').is_visible(): raise SystemExit('ERR the whole-video voice is still offered while editing Lan')
        if await pg.evaluate(VIS) != 1: raise SystemExit('ERR other characters\' voices are still shown')
        if await pg.locator('#props [data-act="pf-say"]').count(): raise SystemExit('ERR scene-tab groups (line, place) leaked into the Âm thanh tab')
        await pg.screenshot(path=str(OUT / 't61-giong-nhan-vat.png'))
        before = await pg.evaluate(VOICES)
        sel = pg.locator('#props .chr:visible [data-b$=":voice"]')
        opts = await sel.evaluate("e=>[...e.options].map(o=>o.value).filter(Boolean)")
        pick = next(o for o in opts if o != dict(before)['Lan'] and o != dict(before)['Nam'])
        await sel.select_option(pick); await pg.wait_for_timeout(500)
        after = await pg.evaluate(VOICES); print('voices', before, '→', after)
        if dict(after)['Lan'] != pick or dict(after)['Nam'] != dict(before)['Nam']: raise SystemExit('ERR the voice was not set on Lan only')
        if 'Lan' not in (await pg.evaluate("(document.querySelector('.pf-bar')||{}).textContent||''")): raise SystemExit('ERR focus lost after picking a voice')
        # "Hiện mọi cài đặt" brings back everything
        await pg.click('[data-act="pf-x"]'); await pg.wait_for_timeout(300)
        if not await pg.locator('[data-b="vo:vi"]').is_visible() or await pg.evaluate(VIS) != 2: raise SystemExit('ERR "Hiện mọi cài đặt" did not show all voices again')
        if errs: raise SystemExit('ERR page errors: ' + '; '.join(errs))
        print('OK'); await b.close()

asyncio.run(main())

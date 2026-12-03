"""Direct manipulation on the preview ("Ưu tiên cao"): drag a character to move it and its corner to resize it,
drag a text corner to resize and its knob to turn it, smart snapping to the frame centre / safe zone / other
things; the shared panel only shows what applies; the stickers tab is named for what it holds."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep, OUT

TO_SCREEN = '''([x,y])=>{const a=window.__app,r=document.querySelector('#cv').getBoundingClientRect();return [r.left+x/a.P.w*r.width,r.top+y/a.P.h*r.height]}'''

async def drag(pg, a, b, steps=8):
    await pg.mouse.move(*a); await pg.mouse.down(); await pg.mouse.move(*b, steps=steps); await pg.mouse.up(); await pg.wait_for_timeout(250)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.evaluate("window.__app.stickGo({text:'Nhân vật: Nam (nam), Lan (nữ)\\nNam: Chào Lan!\\nLan: Chào Nam!',voice:false,fresh:true,quiet:true,bookends:false})")
        await pg.wait_for_timeout(500); await pg.evaluate("window.__app.seek(window.__app.TL()[0].start+1)"); await pg.wait_for_timeout(400)
        # 1. drag Nam to the left
        h = await pg.evaluate("(()=>{const a=window.__app,sc=a.P.scenes[0];return a.ST_HIT[sc.id].find(z=>a.P.chars.find(c=>c.id===z.id).name==='Nam')})()")
        start = await pg.evaluate(TO_SCREEN, [h['x'] + h['w'] / 2, h['y'] + h['h'] * .65])
        await drag(pg, start, [start[0] - 60, start[1]])
        c = await pg.evaluate("(()=>{const a=window.__app,sc=a.P.scenes[0],id=a.P.chars.find(c=>c.name==='Nam').id;return sc.bg.cast.find(c=>c.id===id)})()")
        print('Nam after moving', {k: c.get(k) for k in ('dx', 'dy', 'sc')})
        if not c.get('dx') or c['dx'] > -0.05: raise SystemExit('ERR dragging a character did not move it')
        h2 = await pg.evaluate("(()=>{const a=window.__app,sc=a.P.scenes[0];return a.ST_HIT[sc.id].find(z=>a.P.chars.find(c=>c.id===z.id).name==='Nam')})()")
        if h2['x'] > h['x'] - 50: raise SystemExit('ERR the character was not drawn at the new place')
        # 2. resize from the top-right corner handle
        corner = await pg.evaluate(TO_SCREEN, [h2['x'] + h2['w'], h2['y']])
        await drag(pg, corner, [corner[0] + 40, corner[1] - 60])
        sc_ = await pg.evaluate("(()=>{const a=window.__app,sc=a.P.scenes[0],id=a.P.chars.find(c=>c.name==='Nam').id;return sc.bg.cast.find(c=>c.id===id).sc})()")
        print('Nam size after corner drag', sc_)
        if not sc_ or sc_ <= 1.05: raise SystemExit('ERR the corner handle did not resize the character')
        await pg.screenshot(path=str(OUT / 't55-nhan-vat.png'))
        if not await pg.locator('[data-act="st-pos-reset"]').count(): raise SystemExit('ERR no reset button for place & size')
        await pg.click('[data-act="st-pos-reset"]'); await pg.wait_for_timeout(200)
        c = await pg.evaluate("(()=>{const a=window.__app,sc=a.P.scenes[0],id=a.P.chars.find(c=>c.name==='Nam').id;return sc.bg.cast.find(c=>c.id===id)})()")
        if c.get('dx') or c.get('sc'): raise SystemExit('ERR reset did not clear place & size')
        # 3. text: resize from a corner, turn with the knob, snap to the centre
        await pg.evaluate("()=>{const a=window.__app;a.P.scenes[0].texts.push(a.newText({text:'Xin chào',x:43,y:20,size:80}));a.renderAll()}")
        await pg.click('#tabs [data-tab="text"]'); await pg.wait_for_timeout(300)
        hb = await pg.evaluate("window.__app.hitsOf(window.__app.P.scenes[0].texts.at(-1).id)")
        # drag the text body near the centre: it should snap to x=50
        mid = await pg.evaluate(TO_SCREEN, [hb['x'] + hb['w'] / 2, hb['y'] + hb['h'] / 2])
        dx = await pg.evaluate("(()=>{const r=document.querySelector('#cv').getBoundingClientRect();return r.width*0.065})()")
        await drag(pg, mid, [mid[0] + dx, mid[1]])
        x = await pg.evaluate("window.__app.P.scenes[0].texts.at(-1).x"); print('text x after dragging near the centre', x)
        if x != 50: raise SystemExit('ERR text did not snap to the centre')
        hb = await pg.evaluate("window.__app.hitsOf(window.__app.P.scenes[0].texts.at(-1).id)")
        corner = await pg.evaluate(TO_SCREEN, [hb['x'] + hb['w'] + 12, hb['y'] + hb['h'] + 10])
        await drag(pg, corner, [corner[0] + 50, corner[1] + 20])
        size = await pg.evaluate("window.__app.P.scenes[0].texts.at(-1).size"); print('text size after corner drag', size)
        if size <= 85: raise SystemExit('ERR text corner did not resize')
        hb = await pg.evaluate("window.__app.hitsOf(window.__app.P.scenes[0].texts.at(-1).id)")
        knob = await pg.evaluate("(([x,y])=>{const a=window.__app,r=document.querySelector('#cv').getBoundingClientRect(),k=r.width/a.P.w;return [r.left+x*k,r.top+y*k-8*5]})", [hb['x'] + hb['w'] / 2, hb['y'] - 10])
        cen = await pg.evaluate(TO_SCREEN, [hb['cx'], hb['cy']])
        await drag(pg, knob, [cen[0] + 120, cen[1] - 120])
        rot = await pg.evaluate("window.__app.P.scenes[0].texts.at(-1).rot"); print('text turn after knob drag', rot)
        if rot != 45: raise SystemExit('ERR knob did not turn the text (snapping to 45°)')
        await pg.screenshot(path=str(OUT / 't55-chu.png'))
        # 4. shared panel only shows what applies; stickers tab named for what it holds
        await pg.click('#tabs [data-tab="all"]'); await pg.wait_for_timeout(200)
        g = await pg.evaluate("[...document.querySelectorAll('#pp>.grp>h3')].map(h=>h.textContent.trim())"); print('shared groups', g)
        if 'Nền' in g: raise SystemExit('ERR colour background settings shown for a cartoon-only project')
        tabs = await pg.evaluate("[...document.querySelectorAll('#tabs [data-tab]')].map(t=>t.textContent.trim())"); print('tabs', tabs)
        if 'Hoạt hình' in tabs: raise SystemExit('ERR stickers tab still named like the cartoon tools')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

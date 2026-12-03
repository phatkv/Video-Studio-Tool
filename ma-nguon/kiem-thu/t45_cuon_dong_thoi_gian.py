"""The timeline scrolls sideways and zooms (user: "cho phép cuộn ngang để dễ hiệu chỉnh và dễ nhìn"):
- with 44 scenes each scene block stays wide enough to read (it used to be squeezed into the frame)
- + / − / "Vừa khung" and Ctrl + wheel zoom; a plain wheel scrolls sideways
- picking a scene in the list brings it into view; clicking a block after scrolling still seeks into that scene
- the layer rows (voices, music…) stretch with the scene bar."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

M = "(()=>{const b=document.querySelector('#tlscroll'),i=document.querySelector('#tlin');return{view:b.clientWidth,inner:i.offsetWidth,scroll:Math.round(b.scrollLeft),blk:Math.round(document.querySelector('#tl').children[0].getBoundingClientRect().width),tracks:Math.round(document.querySelector('#tracks').getBoundingClientRect().width)}})()"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1440, 'height': 900}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        lines = '\\n'.join(f'{"Nam" if i % 2 else "Lan"}: Câu số {i} nhé!' for i in range(44))
        await pg.evaluate("window.__app.stickGo({text:'Nhân vật: Nam (nam), Lan (nữ)\\n" + lines + "',voice:false,fresh:true,quiet:true,bookends:false})"); await pg.wait_for_timeout(1200)
        a = await pg.evaluate(M); print('automatic', a)
        if not (a['inner'] > a['view'] * 2 and a['blk'] >= 40): raise SystemExit('ERR scenes still squeezed into the frame')
        if abs(a['tracks'] - a['inner']) > 4: raise SystemExit('ERR layer rows do not stretch with the scene bar')
        await pg.click('#tlZi'); z = await pg.evaluate(M); await pg.click('#tlZf'); f = await pg.evaluate(M); print('zoom in', z['inner'], 'fit', f['inner'])
        if not (z['inner'] > a['inner'] and f['inner'] == f['view']): raise SystemExit('ERR zoom buttons')
        box = await (await pg.query_selector('#tlscroll')).bounding_box()
        await pg.mouse.move(box['x'] + 200, box['y'] + 20); await pg.keyboard.down('Control'); await pg.mouse.wheel(0, -300); await pg.keyboard.up('Control'); await pg.wait_for_timeout(200)
        w = await pg.evaluate(M); print('ctrl+wheel', w['inner'])
        if w['inner'] <= f['inner']: raise SystemExit('ERR Ctrl + wheel does not zoom')
        await pg.mouse.wheel(0, 400); await pg.wait_for_timeout(200); s = await pg.evaluate(M); print('wheel scroll', s['scroll'])
        if s['scroll'] <= w['scroll']: raise SystemExit('ERR wheel does not scroll sideways')
        await pg.click('#tlZf'); await pg.click('#tlZi'); await pg.click('#tlZi')
        await pg.click('#scenes .sc[data-i="35"]'); await pg.wait_for_timeout(300)
        vis = await pg.evaluate("(()=>{const b=document.querySelector('#tlscroll').getBoundingClientRect(),k=document.querySelector('#tl').children[35].getBoundingClientRect();return k.left>=b.left-1&&k.right<=b.right+1})()")
        print('scene 36 in view', vis)
        if not vis: raise SystemExit('ERR picked scene not brought into view')
        blk = await (await pg.query_selector('#tl > :nth-child(36)')).bounding_box()
        await pg.mouse.click(blk['x'] + blk['width'] / 2, blk['y'] + blk['height'] / 2); await pg.wait_for_timeout(200)
        t, sc = await pg.evaluate("[window.__app.TL()[35].start,window.__app.TL()[35].end]"), None
        now = await pg.evaluate("(()=>{const m=document.querySelector('#time').textContent.split('/')[0].trim().split(':');return +m[0]*60+ +m[1]})()")
        print('clicked scene 36 →', now, 's (scene', round(t[0], 1), '–', round(t[1], 1), ')')
        if not (t[0] - .2 <= now <= t[1] + .2): raise SystemExit('ERR clicking after scrolling seeks to the wrong place')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

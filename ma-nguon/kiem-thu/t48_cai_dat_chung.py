"""Shared settings ("Chung" tab, user: "phần setup chung… từng frame chỉ là option nếu update khác thì dùng khác"):
- changing a shared setting changes every scene that has not been set differently
- a scene changed by hand keeps its own value (and says so), "↺ Về cài đặt chung" makes it follow again
- new scenes take the shared settings; an older project with different scenes is not changed by surprise,
  and "Dùng cài đặt chung cho mọi cảnh" brings them all in line."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

V = lambda k: f"window.__app.P.scenes.filter(s=>s.bg.type==='stick'&&s.bg.bubble!==false).map(s=>s.bg.{k})"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1440, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        # an older project (the sample): scenes with their own colours are not changed by surprise
        await pg.click('#tabs [data-tab="all"]'); await pg.wait_for_timeout(300)
        c0 = await pg.evaluate("window.__app.P.scenes.map(s=>s.bg.c1)")
        await pg.fill('#pp input[data-b="d:c1"]', '#123456'); await pg.dispatch_event('#pp input[data-b="d:c1"]', 'change'); await pg.wait_for_timeout(300)
        c1 = await pg.evaluate("window.__app.P.scenes.map(s=>s.bg.c1)"); print('sample colours', c0, '→', c1)
        if not (c1[0] == '#123456' and c1[1:] == c0[1:]): raise SystemExit('ERR older project scenes changed by surprise')
        await pg.evaluate("window.confirm=()=>true"); await pg.click('#pp [data-act="def-all"]'); await pg.wait_for_timeout(300)
        if set(await pg.evaluate("window.__app.P.scenes.filter(s=>s.bg.type==='gradient'||s.bg.type==='color').map(s=>s.bg.c1)")) != {'#123456'}: raise SystemExit('ERR "use shared settings for every scene"')
        # a cartoon: shared bubble style for all, one scene keeps its own
        await pg.evaluate("window.__app.stickGo({text:'Nhân vật: Nam (nam), Lan (nữ)\\nNam: Chào Lan!\\nLan: Chào Nam!\\nNam: Đi chơi nhé!',voice:false,fresh:true,quiet:true})"); await pg.wait_for_timeout(800)
        await pg.click('#tabs [data-tab="all"]'); await pg.wait_for_timeout(300)
        await pg.select_option('#pp select[data-b="d:bstyle"]', 'bunny'); await pg.wait_for_timeout(300)
        print('all bunny', await pg.evaluate(V('bstyle')))
        if set(await pg.evaluate(V('bstyle'))) != {'bunny'}: raise SystemExit('ERR shared bubble style not applied')
        await pg.click('#scenes .sc[data-i="2"]'); await pg.click('#tabs [data-tab="scene"]'); await pg.wait_for_timeout(300)
        await pg.select_option('#pp select[data-b="b:bstyle"]', 'shout'); await pg.wait_for_timeout(300)
        banner = await pg.evaluate("document.querySelector('#pp .grp .note')?.textContent||''"); print('banner:', banner[:70])
        if 'kiểu bong bóng' not in banner: raise SystemExit('ERR scene does not say what it changed')
        await pg.click('#tabs [data-tab="all"]'); await pg.select_option('#pp select[data-b="d:bstyle"]', 'cat'); await pg.wait_for_timeout(300)
        st = await pg.evaluate(V('bstyle')); print('after shared → cat', st)
        if not (st.count('shout') == 1 and st.count('cat') == len(st) - 1): raise SystemExit('ERR scene set by hand did not keep its own')
        await pg.click('#scenes .sc[data-i="2"]'); await pg.click('#tabs [data-tab="scene"]'); await pg.click('#pp [data-act="def-reset"]'); await pg.wait_for_timeout(300)
        if set(await pg.evaluate(V('bstyle'))) != {'cat'}: raise SystemExit('ERR "↺ Về cài đặt chung"')
        # new scene takes the shared settings
        await pg.click('#tabs [data-tab="all"]'); await pg.select_option('#pp select[data-b="d:font"]', 'Mali'); await pg.wait_for_timeout(200)
        await pg.evaluate("(()=>{const a=window.__app,s=a.newScene();s.texts.push(a.newText({text:'Mới'}));a.P.scenes.push(s);a.renderAll()})()"); await pg.wait_for_timeout(300)
        f = await pg.evaluate("window.__app.P.scenes[window.__app.P.scenes.length-1].texts[0].font"); print('new scene font', f)
        if f != 'Mali': raise SystemExit('ERR new scene does not take the shared font')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

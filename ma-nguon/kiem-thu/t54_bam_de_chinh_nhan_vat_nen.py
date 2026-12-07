"""Click-to-focus panel ("click vào nhân vật thì bảng setup chỉ hiển thị setup của nhân vật đó, click vào nền thì
setup cho nền"): a click on a character in the preview shows only that character's groups/rows; a click on the
background shows only background groups; "Hiện mọi cài đặt" or a tab click brings everything back."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep, OUT, HERE

VIS = '''()=>[...document.querySelectorAll('#pp>.grp')].filter(g=>!g.hidden).map(g=>g.querySelector('h3').textContent.trim())'''
ROWS = '''()=>[...document.querySelectorAll('#pp [data-pfc]')].filter(e=>!e.hidden&&!e.closest('[hidden]')).map(e=>e.dataset.pfc)'''

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.evaluate("window.__app.stickGo({text:'Nhân vật: Nam (nam), Lan (nữ)\\nNam: Chào Lan!\\nLan: Chào Nam!',voice:false,fresh:true,quiet:true,bookends:false})")
        await pg.wait_for_timeout(500)
        await pg.evaluate("window.__app.seek(window.__app.TL()[0].start+1)"); await pg.wait_for_timeout(400)
        # where Lan stands, in screen pixels
        box = await pg.evaluate('''()=>{const a=window.__app,sc=a.P.scenes[0],lan=a.P.chars.find(c=>c.name==='Lan'),h=a.ST_HIT[sc.id].find(z=>z.id===lan.id),r=document.querySelector('#cv').getBoundingClientRect();
          return {x:r.left+(h.x+h.w/2)/a.P.w*r.width,y:r.top+(h.y+h.h*.6)/a.P.h*r.height,lan:lan.id,top:r.top+4,left:r.left+r.width/2}}''')
        await pg.mouse.click(box['x'], box['y']); await pg.wait_for_timeout(300)
        g, rows = await pg.evaluate(VIS), await pg.evaluate(ROWS)
        bar = await pg.locator('.pf-bar').inner_text()
        print('character click ->', bar.split('\n')[0], g, rows)
        if 'Lan' not in bar or any('Cảnh ' in x or 'Giọng đọc' in x for x in g) or set(rows) != {box['lan']}:
            raise SystemExit('ERR character focus shows the wrong settings')
        await pg.screenshot(path=str(OUT / 't54-nhan-vat.png'))
        # background
        await pg.mouse.click(box['left'], box['top']); await pg.wait_for_timeout(300)
        g = await pg.evaluate(VIS); print('background click ->', g)
        if not g or any('Ngoại hình' in x or 'Động tác' in x for x in g) or not any('Hoạt hình' in x for x in g):
            raise SystemExit('ERR background focus shows the wrong settings')
        if not await pg.locator('[data-act="st-bgm"].pri').count(): raise SystemExit('ERR no change-background button on background focus')
        # the frame is outlined while the background is being edited
        px = await pg.evaluate('''()=>{const c=document.querySelector('#cv'),x=c.getContext('2d'),k=c.width/window.__app.P.w,d=x.getImageData(Math.round(8*k),Math.round(c.height*.4),1,200).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>200&&d[i+1]<120&&d[i+2]<160)n++;return n}''')
        print('pink pixels on the frame edge', px)
        if px < 20: raise SystemExit('ERR no outline around the background')
        # change the background to your own picture, then use it for every scene
        async with pg.expect_file_chooser() as fc:
            await pg.click('[data-act="st-bgm"].pri')
        await (await fc.value).set_files(str(HERE.parent.parent / 'anh-huong-dan' / 'kieu-bong-bong.png')); await pg.wait_for_timeout(1500)
        bgs = await pg.evaluate("window.__app.P.scenes.map(s=>s.bg.place+':'+!!s.bg.bgMedia)"); print('backgrounds', bgs)
        if bgs[0] != 'media:true': raise SystemExit('ERR the picture did not become the background')
        await pg.mouse.click(box['left'], box['top']); await pg.wait_for_timeout(300)
        await pg.click('[data-act="bg-all"]'); await pg.wait_for_timeout(300)
        bgs = await pg.evaluate("window.__app.P.scenes.map(s=>s.bg.place+':'+!!s.bg.bgMedia)"); print('after use-for-all', bgs)
        if any(b != 'media:true' for b in bgs): raise SystemExit('ERR use-for-all did not copy the background')
        # back to everything
        await pg.click('[data-act="pf-x"]'); await pg.wait_for_timeout(200)
        n = len(await pg.evaluate(VIS)); print('all groups again', n)
        if n < 5 or await pg.locator('.pf-bar').count(): raise SystemExit('ERR show-all did not restore the panel')
        await pg.mouse.click(box['x'], box['y']); await pg.wait_for_timeout(200)
        await pg.click('#tabs [data-tab="text"]'); await pg.click('#tabs [data-tab="scene"]'); await pg.wait_for_timeout(200)
        if await pg.locator('.pf-bar').count(): raise SystemExit('ERR a tab click should drop the focus')
        # the clicked character's line can be edited in the panel
        await pg.mouse.click(box['x'], box['y']); await pg.wait_for_timeout(300)
        if not await pg.locator('#pp .grp:not([hidden]) textarea[data-b="s:script"]').count(): raise SystemExit('ERR no line editor for the character')
        # double-click the speech bubble: the cursor goes to the line field in the panel (not a box on the frame)
        await pg.click('#tabs [data-tab="scene"]'); await pg.wait_for_timeout(200)
        bb = await pg.evaluate('''()=>{const a=window.__app,sc=a.P.scenes[0],h=a.ST_BUB[sc.id],r=document.querySelector('#cv').getBoundingClientRect();return h&&{x:r.left+(h.x+h.w/2)/a.P.w*r.width,y:r.top+(h.y+h.h/2)/a.P.h*r.height}}''')
        if not bb: raise SystemExit('ERR no bubble box recorded')
        await pg.mouse.dblclick(bb['x'], bb['y']); await pg.wait_for_timeout(200)
        await pg.screenshot(path=str(OUT / 't54-sua-tai-cho.png'))
        if await pg.evaluate("document.activeElement.dataset.b") != 's:script': raise SystemExit('ERR bubble double-click did not focus the panel line field')
        await pg.keyboard.press('ControlOrMeta+A'); await pg.keyboard.type('Chào bạn mới!'); await pg.wait_for_timeout(300)
        scr = await pg.evaluate("window.__app.P.scenes[0].script"); print('line after panel edit', scr)
        if scr != 'Chào bạn mới!': raise SystemExit('ERR panel line edit failed')
        # quick text style shows which one is on
        await pg.evaluate("()=>{const a=window.__app;a.P.scenes[0].texts.push(a.newText({text:'Xin chào',y:20}));a.renderAll()}")
        await pg.click('#tabs [data-tab="text"]'); await pg.click('[data-style="1"]'); await pg.wait_for_timeout(200)
        # double-click the text on the frame and type
        tb = await pg.evaluate('''()=>{const a=window.__app,r=document.querySelector('#cv').getBoundingClientRect();return {x:r.left+.5*r.width,y:r.top+.2*r.height}}''')
        await pg.mouse.click(tb['x'], tb['y']); await pg.wait_for_timeout(300)
        if await pg.evaluate("document.activeElement.dataset.b") != 't:text': raise SystemExit('ERR tapping the text did not focus the panel text field')
        await pg.keyboard.press('ControlOrMeta+A'); await pg.keyboard.type('Tạm biệt'); await pg.wait_for_timeout(300)
        tx = await pg.evaluate("window.__app.P.scenes[0].texts.map(t=>t.text)"); print('texts after panel edit', tx)
        if 'Tạm biệt' not in tx: raise SystemExit('ERR panel text edit failed')
        on = await pg.evaluate("[...document.querySelectorAll('[data-style]')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.style)")
        print('pressed quick styles', on)
        if on != ['1']: raise SystemExit('ERR the chosen quick style is not marked')
        # a character box covers the whole body: from above the head to the ground
        cov = await pg.evaluate('''()=>{const a=window.__app,sc=a.P.scenes[0];return a.ST_HIT[sc.id].map(h=>[Math.round(h.y),Math.round(h.y+h.h),Math.round(h.w)])}''')
        print('character boxes (top, bottom, width)', cov)
        if any(b - t_ < 300 or w < 120 for t_, b, w in cov): raise SystemExit('ERR character box too small')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

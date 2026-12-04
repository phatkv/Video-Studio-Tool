"""Drag a text to a new place → a small popup offers to move the other texts that sat at the very same old place
(the same layout role across scenes). Texts elsewhere are never touched. "Chỉ chữ này" / Esc keep the others."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep, OUT

TO_SCREEN = '''([x,y])=>{const a=window.__app,r=document.querySelector('#cv').getBoundingClientRect();return [r.left+x/a.P.w*r.width,r.top+y/a.P.h*r.height]}'''
SETUP = '''(()=>{const a=window.__app,P=a.P,T=(text,x,y)=>a.newText({text,x,y,anIn:'none',anOut:'none',size:80});
 P.scenes=[a.newScene({texts:[T('A',50,72)]}),a.newScene({texts:[T('B',50,72),T('C',50,20)]}),a.newScene({texts:[T('D',50.8,71.5)]})];
 a.commit();a.renderAll();a.seek(a.TL()[0].start+1)})()'''
POS = "(()=>Object.fromEntries(window.__app.P.scenes.flatMap(s=>s.texts).map(t=>[t.text,[t.x,t.y]])))()"

async def drag_a(pg, dy):
    h = await pg.evaluate("(()=>{const a=window.__app;return a.hitsOf(a.P.scenes[0].texts[0].id)})()")
    s = await pg.evaluate(TO_SCREEN, [h['x'] + h['w'] / 2, h['y'] + h['h'] / 2])
    await pg.mouse.move(*s); await pg.mouse.down(); await pg.mouse.move(s[0], s[1] + dy, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(250)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.evaluate(SETUP); await pg.wait_for_timeout(400)
        # 1. drag A up → popup counts B and D (same old place), not C
        await drag_a(pg, -200)
        bar = pg.locator('.mvall')
        if not await bar.count(): raise SystemExit('ERR no popup after dragging a text to a new place')
        txt = await bar.inner_text(); print('popup:', txt.replace('\n', ' '))
        if '2' not in txt: raise SystemExit('ERR popup should count the 2 texts at the same old place')
        await pg.screenshot(path=str(OUT / 't58-hoi-ap-dung.png'))
        await pg.click('[data-mv="all"]'); await pg.wait_for_timeout(200)
        pos = await pg.evaluate(POS); print('after apply all', pos)
        if pos['B'] != pos['A'] or pos['D'] != pos['A']: raise SystemExit('ERR texts at the same old place did not follow')
        if pos['C'] != [50, 20]: raise SystemExit('ERR a text elsewhere was moved')
        if await bar.count(): raise SystemExit('ERR popup did not close')
        # 2. one undo brings B and D back, A stays moved
        await pg.keyboard.press('Meta+z'); await pg.wait_for_timeout(250)
        pos2 = await pg.evaluate(POS); print('after undo', pos2)
        if pos2['B'] != [50, 72] or pos2['A'] == [50, 72]: raise SystemExit('ERR undo should only revert the apply-all step')
        # 3. "Chỉ chữ này" leaves the others alone
        await pg.evaluate("window.__app.seek(window.__app.TL()[0].start+1)"); await pg.wait_for_timeout(200)
        await pg.evaluate("(()=>{const t=window.__app.P.scenes[0].texts[0];t.x=50;t.y=72;window.__app.commit();window.__app.renderAll()})()"); await pg.wait_for_timeout(250)
        await drag_a(pg, -120)
        if not await bar.count(): raise SystemExit('ERR no popup on the second drag')
        await pg.click('[data-mv="one"]'); await pg.wait_for_timeout(200)
        pos3 = await pg.evaluate(POS); print('only this one', pos3)
        if pos3['B'] != [50, 72] or pos3['D'] != [50.8, 71.5] or pos3['A'] == [50, 72]: raise SystemExit('ERR "only this one" changed other texts')
        # 4. after "Chỉ chữ này", dragging the same text again asks again for the same group
        await drag_a(pg, 60)
        if not await bar.count() or '2' not in await bar.inner_text(): raise SystemExit('ERR popup was not shown again on the next drag')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
        # a lone text (nothing else ever at its place) → no popup
        await pg.evaluate("(()=>{const a=window.__app;a.P.scenes[0].texts.push(a.newText({text:'E',x:20,y:90,anIn:'none',anOut:'none',size:60}));a.commit();a.renderAll()})()"); await pg.wait_for_timeout(250)
        h = await pg.evaluate("(()=>{const a=window.__app,t=a.P.scenes[0].texts;return a.hitsOf(t[t.length-1].id)})()")
        st = await pg.evaluate(TO_SCREEN, [h['x'] + h['w'] / 2, h['y'] + h['h'] / 2])
        await pg.mouse.move(*st); await pg.mouse.down(); await pg.mouse.move(st[0] + 80, st[1] - 60, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(250)
        if await bar.count(): raise SystemExit('ERR popup shown though no other text sat at the old place')
        await pg.evaluate("(()=>{const t=window.__app.P.scenes[0].texts[0];t.x=50;t.y=72;window.__app.commit();window.__app.renderAll()})()"); await pg.wait_for_timeout(250)
        await drag_a(pg, -100)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
        if await bar.count(): raise SystemExit('ERR Esc did not close the popup')
        # 5. popup must not grab focus (Space = play, not "apply all"); clicking elsewhere dismisses it
        await pg.evaluate("(()=>{const t=window.__app.P.scenes[0].texts[0];t.x=50;t.y=72;window.__app.commit();window.__app.renderAll()})()"); await pg.wait_for_timeout(250)
        await drag_a(pg, -100)
        if await pg.evaluate("!!document.activeElement.closest('.mvall')"): raise SystemExit('ERR popup stole keyboard focus')
        await pg.mouse.click(20, 980); await pg.wait_for_timeout(150)
        if await bar.count(): raise SystemExit('ERR clicking elsewhere did not close the popup')
        if (await pg.evaluate(POS))['B'] != [50, 72]: raise SystemExit('ERR dismissing moved other texts')
        # a popup left open closes by itself once its text is gone (undo)
        await pg.evaluate("(()=>{const a=window.__app;a.seek(a.TL()[0].start+1)})()"); await pg.wait_for_timeout(200)
        await drag_a(pg, 40)
        if not await bar.count(): raise SystemExit('ERR no popup')
        await pg.evaluate("document.querySelector('#undo').click()"); await pg.wait_for_timeout(250)
        if await bar.count(): raise SystemExit('ERR the popup stayed after undo')
        # 6. script texts follow by kind, not only by exact place: a dialogue line of the left speaker (x=9, anchored left)
        #    also takes along the right speaker's lines (x=91, anchored right) and plain script text placed lower;
        #    name tags and free texts are left alone
        await pg.evaluate("""(()=>{const a=window.__app,P=a.P,T=o=>a.newText({anIn:'none',anOut:'none',size:60,...o});
          const line=(t,L)=>T({role:'line',text:t,anchor:L?'left':'right',vanchor:'top',x:L?9:91,y:38,maxW:74});
          P.scenes=[a.newScene({script:'Xin chào',texts:[T({role:'name',text:'Nam',anchor:'left',x:9,y:34}),line('Xin chào',1)]}),
            a.newScene({script:'Chào bạn',texts:[T({role:'name',text:'Lan',anchor:'right',x:91,y:34}),line('Chào bạn',0)]}),
            a.newScene({script:'Đi chơi nhé',texts:[line('Đi chơi nhé',1),T({text:'logo',x:50,y:8})]}),
            a.newScene({script:'Kết thúc',texts:[T({text:'Kết thúc',x:50,y:80})]})];
          a.commit();a.renderAll();a.seek(a.TL()[0].start+1)})()"""); await pg.wait_for_timeout(400)
        h = await pg.evaluate("(()=>{const a=window.__app;return a.hitsOf(a.P.scenes[0].texts[1].id)})()")
        st = await pg.evaluate(TO_SCREEN, [h['x'] + h['w'] / 2, h['y'] + h['h'] / 2])
        await pg.mouse.move(*st); await pg.mouse.down(); await pg.mouse.move(st[0] + 60, st[1] + 250, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(300)
        txt = await bar.inner_text(); print('script popup:', txt.replace('\n', ' '))
        if 'lời thoại' not in txt or '2' not in txt: raise SystemExit('ERR popup should offer the 2 other dialogue lines')
        await pg.click('[data-mv="all"]'); await pg.wait_for_timeout(200)
        lines = await pg.evaluate("window.__app.P.scenes.flatMap(s=>s.texts).map(t=>[t.text,t.role||'',t.anchor||'',t.x,t.y])")
        print('after', lines)
        L0 = lines[1]
        for t in lines:
            if t[1] == 'line' and t[2:] != L0[2:]: raise SystemExit('ERR a dialogue line did not land on the same place: %s' % t)
        if lines[0][3:] != [9, 34] or lines[2][3:] != [91, 34]: raise SystemExit('ERR name tags were moved')
        if lines[5][3:] != [50, 8] or lines[6][3:] != [50, 80]: raise SystemExit('ERR a free text / a text of another kind was moved')
        # 7. characters: drag Nam in scene 1 → offer the other scenes where Nam still stands at the same (auto) place;
        #    a scene where Nam was already moved elsewhere is left alone
        await pg.evaluate("window.__app.stickGo({text:'Nhân vật: Nam (nam), Lan (nữ)\\nNam: Chào Lan!\\nLan: Chào Nam!\\nNam: Đi chơi nhé!\\nLan: Ừ!',voice:false,fresh:true,quiet:true,bookends:false})")
        await pg.wait_for_timeout(600)
        CAST = "(()=>{const a=window.__app,id=a.P.chars.find(c=>c.name==='Nam').id;return a.P.scenes.map(s=>{const c=(s.bg.cast||[]).find(c=>c.id===id);return c?[c.dx||0,c.dy||0,c.sc||1]:null})})()"
        cast0 = await pg.evaluate(CAST); print('Nam per scene before', cast0)
        withNam = [i for i, c in enumerate(cast0) if c]
        if len(withNam) < 3: raise SystemExit('ERR need Nam in at least 3 scenes for this check')
        other = withNam[-1]
        await pg.evaluate("(i=>{const a=window.__app,id=a.P.chars.find(c=>c.name==='Nam').id;a.P.scenes[i].bg.cast.find(c=>c.id===id).dx=.1;a.commit()})(%d)" % other)
        first = withNam[0]
        await pg.evaluate("(i=>window.__app.seek(window.__app.TL()[i].start+1))(%d)" % first); await pg.wait_for_timeout(400)
        h = await pg.evaluate("(i=>{const a=window.__app,sc=a.P.scenes[i];return a.ST_HIT[sc.id].find(z=>a.P.chars.find(c=>c.id===z.id).name==='Nam')})(%d)" % first)
        st = await pg.evaluate(TO_SCREEN, [h['x'] + h['w'] / 2, h['y'] + h['h'] * .65])
        await pg.mouse.move(*st); await pg.mouse.down(); await pg.mouse.move(st[0] - 50, st[1], steps=8); await pg.mouse.up(); await pg.wait_for_timeout(300)
        if not await bar.count(): raise SystemExit('ERR no popup after moving a character')
        txt = await bar.inner_text(); print('char popup:', txt.replace('\n', ' '))
        want = len(withNam) - 2
        if 'Nam' not in txt or str(want) not in txt: raise SystemExit('ERR character popup should name Nam and count %d scenes' % want)
        await pg.screenshot(path=str(OUT / 't58-nhan-vat.png'))
        await pg.click('[data-mv="all"]'); await pg.wait_for_timeout(200)
        cast1 = await pg.evaluate(CAST); print('Nam per scene after', cast1)
        moved = cast1[first]
        if moved[0] > -0.03: raise SystemExit('ERR Nam was not moved')
        for i in withNam[1:-1]:
            if cast1[i] != moved: raise SystemExit('ERR scene %d did not follow' % i)
        if abs(cast1[other][0] - .1) > 1e-9: raise SystemExit('ERR a scene where Nam stood elsewhere was changed')
        # "Chỉ cảnh này", then move Nam again → asked again for the same scenes
        async def drag_nam(dx):
            h = await pg.evaluate("(i=>{const a=window.__app,sc=a.P.scenes[i];return a.ST_HIT[sc.id].find(z=>a.P.chars.find(c=>c.id===z.id).name==='Nam')})(%d)" % first)
            st = await pg.evaluate(TO_SCREEN, [h['x'] + h['w'] / 2, h['y'] + h['h'] * .65])
            await pg.mouse.move(*st); await pg.mouse.down(); await pg.mouse.move(st[0] + dx, st[1], steps=8); await pg.mouse.up(); await pg.wait_for_timeout(300)
        await drag_nam(30)
        if not await bar.count(): raise SystemExit('ERR no popup on the second character move')
        await pg.click('[data-mv="one"]'); await pg.wait_for_timeout(150)
        await drag_nam(30)
        if not await bar.count() or str(want) not in await bar.inner_text(): raise SystemExit('ERR the character popup was not asked again after "Chỉ cảnh này"')
        await pg.keyboard.press('Escape')
        if errs: raise SystemExit('ERR page errors: ' + '; '.join(errs))
        print('OK'); await b.close()

asyncio.run(main())

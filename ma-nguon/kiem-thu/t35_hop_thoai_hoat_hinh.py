"""The cartoon dialog laid out in steps (characters → script → place → music → format), driven only by clicks:
- the gallery shows character pictures; clicking one adds it to the cast (numbered) and opens a line for it
- a sample script fills the cast with fitting pictures (Mẹ → mom) and moves "[vẫy]" into the gesture box
- Enter in a line adds the next line for the other character; the draft survives closing; no lines = build button off
- the line rows build a project: the picked picture, place, gesture, aspect and "no music" all arrive."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1440, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.evaluate('stickDialog()'); await pg.wait_for_timeout(500)
        imgs = await pg.evaluate("[...document.querySelectorAll('#stu .stu-gal:not(.stu-places) .stu-card img')].filter(i=>i.naturalWidth>0).length")
        print('character pictures', imgs)
        if imgs < 8: raise SystemExit('ERR gallery has no character pictures')
        # sample script → cast with fitting pictures, inline gesture moved to the gesture box
        T = await pg.evaluate("window.__app.ST_TEMPLATES.find(t=>/Mẹ/.test(t[2]))?.[0]||''")
        if T:
            await pg.select_option('#stu [data-su-ch="tpl"]', T); await pg.wait_for_timeout(300)
            mom = await pg.evaluate("window.__app.STU.cast.find(c=>/^mẹ/i.test(c.name))?.preset||''"); print('Mẹ gets picture', mom)
            if not mom.startswith('mom'): raise SystemExit('ERR "Mẹ" did not get a mother picture')
        await pg.click('#stu [data-su="clear"]')
        for i in range(10):
            if not await pg.evaluate('window.__app.STU.cast.length'): break
            await pg.click('#stu .stu-ci [data-su="rm"]')
        # pick two characters from the gallery: each is numbered and gets a line to fill
        await pg.click('#stu [data-su="grp"][data-v="Bố mẹ"]'); await pg.click('#stu [data-su="pick"][data-v="mom"]')
        await pg.keyboard.type('Con ơi, vào ăn cơm nào!')
        await pg.click('#stu [data-su="grp"][data-v="Trẻ em"]'); await pg.click('#stu [data-su="pick"][data-v="girl"]')
        await pg.keyboard.type('Dạ, con ra ngay!')
        badge = await pg.evaluate("document.querySelector('#stu [data-su=pick][data-v=girl] i')?.textContent")
        print('cast', await pg.evaluate("window.__app.STU.cast.map(c=>c.name+'='+c.preset)"), 'badge', badge)
        if badge != '2': raise SystemExit('ERR picked character not numbered')
        # Enter adds the next line right below, for the other character
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
        nxt = await pg.evaluate("window.__app.STU.rows.map(r=>r.who)"); print('after Enter', nxt)
        if nxt[-1] != 'Mẹ' or len(nxt) != 3: raise SystemExit('ERR Enter should add a line for the next character')
        await pg.click('#stu .stu-row:last-child [data-su="del"]')
        await pg.select_option('#stu .stu-row:last-child [data-su-r="act"]', 'jump')
        await pg.click('#stu [data-su="place"][data-v="kitchen"]'); await pg.click('#stu [data-su="mus"][data-v="none"]')
        await pg.click('#stu [data-su="asp"][data-v="16:9"]'); await pg.uncheck('#st-voice')
        txt = await pg.evaluate('stuText()'); print(txt.replace('\n', ' | '))
        if 'Bé gái [nhảy]: Dạ, con ra ngay!' not in txt: raise SystemExit('ERR script text from rows')
        await pg.click('#stu [data-su="go"]'); await pg.wait_for_timeout(2500)
        r = await pg.evaluate('''(()=>{const P=window.__app.P;return{n:P.scenes.length,aspect:P.aspect,place:P.scenes[0].bg.place,chars:P.chars.map(c=>c.name+':'+c.hair+':'+(c.age||'')),music:P.music.media,kmusic:!!(P.kids&&P.kids.music),act:(P.scenes[1].bg.cast||[]).find(c=>c.id===P.scenes[1].bg.who)?.act}})()''')
        print('built', r)
        if not (r['n'] >= 2 and r['aspect'] == '16:9' and r['place'] == 'kitchen' and not r['music'] and not r['kmusic'] and r['act'] == 'jump'): raise SystemExit('ERR project not built as chosen')
        # ▶ plays the script in the preview box and lights up the line being played; 🔊 plays a character's voice
        await pg.evaluate('stickDialog()'); await pg.wait_for_timeout(300); await pg.click('#stu-play'); await pg.wait_for_timeout(1500)
        lit = await pg.evaluate("document.querySelectorAll('#stu .stu-row.playing').length"); await pg.click('#stu-play')
        print('lines lit while playing', lit)
        if lit != 1: raise SystemExit('ERR preview playback does not follow the script')
        await pg.click('#stu [data-su="hear"]')
        for _ in range(80):
            await pg.wait_for_timeout(500)
            if not await pg.evaluate("document.querySelector('#stu [data-su=hear]').disabled"): break
        bad = await pg.evaluate("[...document.querySelectorAll('.toast,#toast')].map(x=>x.textContent).join('|')")
        if 'Không phát được' in bad: raise SystemExit('ERR voice audition failed: ' + bad)
        # the draft is kept for the next opening; with no lines the build button is off
        if await pg.evaluate('window.__app.STU.cast.length') != 2: raise SystemExit('ERR draft lost on reopening')
        await pg.click('#stu [data-su="clear"]')
        if not await pg.evaluate("document.querySelector('#stu-go').disabled"): raise SystemExit('ERR build button should be off with no lines')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

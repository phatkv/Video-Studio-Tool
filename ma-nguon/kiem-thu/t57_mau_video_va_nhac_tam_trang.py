"""Template gallery with live previews and mood music made in the browser: the start dialog offers templates,
the cards show real rendered frames, a template builds the video with matching music; the music panel makes
a song per mood and can switch to another one."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep, OUT

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.click('#hdrScript'); await pg.wait_for_timeout(300)
        await pg.click('[data-w="tpl"]'); await pg.wait_for_timeout(1200)
        n = await pg.locator('#modal .tpl').count()
        # previews are real frames: lots of different colours on every card
        var = await pg.evaluate('''()=>[...document.querySelectorAll('#modal .tpl canvas')].map(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,s=new Set();for(let i=0;i<d.length;i+=40)s.add(d[i]>>4<<8|d[i+1]>>4<<4|d[i+2]>>4);return s.size})''')
        print('templates', n, 'colours per preview', var)
        if n < 8 or min(var) < 12: raise SystemExit('ERR template previews missing or blank')
        await pg.hover('#modal .tpl[data-tpl="top5"]'); await pg.wait_for_timeout(900)
        await pg.screenshot(path=str(OUT / 't57-mau.png'))
        await pg.click('#modal .tpl[data-tpl="top5"]'); await pg.wait_for_timeout(4000)
        r = await pg.evaluate("(()=>{const a=window.__app,m=a.MEDIA[a.P.music.media];return {scenes:a.P.scenes.length,name:a.P.name,music:!!(m&&m.buf),loop:a.P.music.loop,mood:a.P.music.mood,first:a.P.scenes[0].texts.map(t=>t.text)}})()")
        print('after using Top 5', r)
        if r['scenes'] != 7 or not r['music'] or not r['loop'] or r['mood']['k'] != 'hao': raise SystemExit('ERR template did not build the video with its music')
        # mood panel in the audio tab
        await pg.click('#tabs [data-tab="audio"]'); await pg.wait_for_timeout(300)
        if await pg.locator('[data-mood]').count() < 7: raise SystemExit('ERR mood buttons missing')
        await pg.click('[data-mood="nhe"]'); await pg.wait_for_timeout(3000)
        m = await pg.evaluate("window.__app.P.music.mood"); print('mood now', m)
        if m != {'k': 'nhe', 'v': 1}: raise SystemExit('ERR choosing a mood did not change the music')
        await pg.click('[data-mood="nhe"][data-next]'); await pg.wait_for_timeout(3000)
        m = await pg.evaluate("window.__app.P.music.mood"); print('after another song', m)
        if m != {'k': 'nhe', 'v': 2}: raise SystemExit('ERR another song')
        pressed = await pg.evaluate("[...document.querySelectorAll('[data-mood][aria-pressed=true]')].map(b=>b.dataset.mood)"); print('pressed', pressed)
        if pressed != ['nhe']: raise SystemExit('ERR the chosen mood is not marked')
        await pg.screenshot(path=str(OUT / 't57-nhac.png'))
        # the made-up song is kept with the project after a reload
        await pg.evaluate("window.__app.saveProjectNow()"); await pg.wait_for_timeout(1500)
        await pg.reload(); await pg.wait_for_timeout(2500)
        k = await pg.evaluate("(()=>{const a=window.__app,m=a.MEDIA[a.P.music.media];return {mood:a.P.music.mood,buf:!!(m&&m.buf)}})()"); print('after reload', k)
        if not k['buf'] or k['mood'] != {'k': 'nhe', 'v': 2}: raise SystemExit('ERR the song was lost after reloading')
        # closing the gallery stops the hover preview
        await pg.click('#hdrScript'); await pg.click('[data-w="tpl"]'); await pg.wait_for_timeout(400); await pg.hover('#modal .tpl[data-tpl="meo"]'); await pg.wait_for_timeout(300)
        await pg.click('#modal [data-m="close"]'); await pg.wait_for_timeout(200)
        n0 = await pg.evaluate("window.__app.P.scenes.length")
        if n0 != 7: raise SystemExit('ERR closing the gallery changed the project')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

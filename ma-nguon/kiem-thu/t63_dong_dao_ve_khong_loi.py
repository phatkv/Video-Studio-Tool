"""Instrumental nursery rhymes: the music panel lists đồng dao, vè and international children's songs; each one
renders a real tune (đồng dao/vè follow the tones of their words), goes on the music row looped, survives a reload,
and picking a mood afterwards switches back cleanly."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep, OUT

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        # tone-following melody: sắc above ngang above huyền, the piece ends on Đô
        mel = await pg.evaluate("window.__app.rhChant('Chi chi chành chành/Cái đanh thổi lửa')")
        print('melody', mel)
        if mel[0][0] != 67 or mel[2][0] != 62 or mel[4][0] != 69 or mel[-1][0] != 60: raise SystemExit('ERR melody does not follow the tones')
        if sum(x[1] for x in mel) % 2: raise SystemExit('ERR lines do not fill whole bars')
        # every song renders: audible, not clipped, sensible length
        res = await pg.evaluate('''async()=>{const a=window.__app,o=[];for(const r of a.RHYMES){const {buf}=await a.rhCompose(r.k),d=buf.getChannelData(0);let pk=0,e=0;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>pk)pk=v;e+=v*v}o.push([r.k,r.kind,+buf.duration.toFixed(1),+pk.toFixed(2),+Math.sqrt(e/d.length).toFixed(3)])}return o}''')
        for r in res: print(r)
        kinds = {r[1] for r in res}
        if kinds != {'dd', 've', 'qt'} or len(res) < 25: raise SystemExit('ERR song list incomplete')
        bad = [r for r in res if not (4 < r[2] < 90 and 0.5 < r[3] <= 0.9 and r[4] > 0.02)]
        if bad: raise SystemExit('ERR silent, clipped or odd-length songs ' + str(bad))
        # the panel in the audio tab
        await pg.click('#tabs [data-tab="audio"]'); await pg.wait_for_timeout(300)
        await pg.click('.rhymes summary'); await pg.wait_for_timeout(200)
        if await pg.locator('[data-rhyme]').count() != len(res): raise SystemExit('ERR rhyme buttons missing')
        await pg.click('[data-rhyme="chichi"]'); await pg.wait_for_timeout(2500)
        r = await pg.evaluate("(()=>{const a=window.__app,m=a.MEDIA[a.P.music.media];return {rh:a.P.music.rhyme&&a.P.music.rhyme.k,mood:a.P.music.mood,loop:a.P.music.loop,buf:!!(m&&m.buf)}})()"); print('after Chi chi', r)
        if r != {'rh': 'chichi', 'mood': None, 'loop': True, 'buf': True}: raise SystemExit('ERR choosing a rhyme did not set the music')
        pressed = await pg.evaluate("[...document.querySelectorAll('[data-rhyme][aria-pressed=true]')].map(b=>b.dataset.rhyme)")
        if pressed != ['chichi']: raise SystemExit('ERR chosen rhyme not marked ' + str(pressed))
        await pg.screenshot(path=str(OUT / 't63-dong-dao.png'))
        await pg.evaluate("window.__app.saveProjectNow()"); await pg.wait_for_timeout(1500)
        await pg.reload(); await pg.wait_for_timeout(2500)
        k = await pg.evaluate("(()=>{const a=window.__app,m=a.MEDIA[a.P.music.media];return {rh:a.P.music.rhyme&&a.P.music.rhyme.k,buf:!!(m&&m.buf)}})()"); print('after reload', k)
        if k != {'rh': 'chichi', 'buf': True}: raise SystemExit('ERR rhyme lost after reload')
        # a mood replaces it and the rhyme is no longer marked
        await pg.click('#tabs [data-tab="audio"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-mood="vui"]'); await pg.wait_for_timeout(3000)
        k = await pg.evaluate("(()=>{const a=window.__app;return {rh:a.P.music.rhyme,mood:a.P.music.mood}})()"); print('after mood', k)
        if k['rh'] is not None or k['mood'] != {'k': 'vui', 'v': 1}: raise SystemExit('ERR mood did not replace the rhyme')
        if await pg.locator('[data-rhyme][aria-pressed=true]').count(): raise SystemExit('ERR rhyme still marked')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

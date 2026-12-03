"""Multi-track timeline: text, voice, sound-effect and music rows under the scene strip.
Dragging a block moves it, dragging a text edge changes when it shows/hides, a click opens its properties,
and every drag is one undo step."""
import asyncio, math, struct, wave
from playwright.async_api import async_playwright
from chung import URL, OUT, launch_kw, prep

def tone(path, sec=1.5, rate=22050):
    """A short real WAV file used as a scene voice."""
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
        w.writeframes(b''.join(struct.pack('<h', int(8000 * math.sin(2 * math.pi * 330 * i / rate))) for i in range(int(sec * rate))))

def near(a, b, eps=.15):
    return abs(a - b) <= eps

async def drag(pg, sel, dx, at='center'):
    bb = await pg.locator(sel).first.bounding_box()
    x = bb['x'] + (bb['width'] / 2 if at == 'center' else bb['width'] - 2)
    y = bb['y'] + bb['height'] / 2
    await pg.mouse.move(x, y); await pg.mouse.down()
    for k in range(1, 9):
        await pg.mouse.move(x + dx * k / 8, y)
    await pg.mouse.up(); await pg.wait_for_timeout(150)

async def main():
    wav = OUT / 'giong-thu.wav'; tone(wav)
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); pg.on('pageerror', lambda e: print('PAGEERR', e))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.evaluate('''()=>{const a=window.__app,P=a.P;P.autoFit=false;
          P.scenes=[a.newScene({dur:4,manualDur:true,texts:[a.newText({text:'Tiêu đề A',start:.5,end:2})]}),
                    a.newScene({dur:4,manualDur:true,ksfx:[{t:1,type:'pop'}],texts:[a.newText({text:'Chữ B',start:0,end:0})]})];
          a.renderAll();a.commit()}''')
        await pg.wait_for_timeout(300)
        rows = await pg.evaluate("[...document.querySelectorAll('#tracks .tk-row')].map(r=>r.className)")
        print('rows', rows)
        if not any('tk-text' in r for r in rows) or not any('tk-sfx' in r for r in rows): raise SystemExit('ERR text/sfx rows missing')
        if await pg.locator('#tracks .tk-text .tk-b').count() != 2: raise SystemExit('ERR expected 2 text blocks')
        pps = await pg.evaluate("document.querySelector('#tracks').getBoundingClientRect().width/window.__app.total()")
        T = lambda: pg.evaluate('''()=>{const s=window.__app.P.scenes;return{aS:s[0].texts[0].start,aE:s[0].texts[0].end,fx:s[1].ksfx[0].t,dl:s[0].voice.delay}}''')

        await drag(pg, '#tracks .tk-text .tk-b[data-i="0"]', pps * 1.0)
        r = await T(); print('move text', r)
        if not (near(r['aS'], 1.5) and near(r['aE'], 3.0)): raise SystemExit('ERR moving a text block')
        await drag(pg, '#tracks .tk-text .tk-b[data-i="0"]', pps * .5, at='right')
        r = await T(); print('right edge', r)
        if not (near(r['aS'], 1.5) and near(r['aE'], 3.5)): raise SystemExit('ERR resizing a text block')
        await drag(pg, '#tracks .tk-dot', pps * 1.0)
        r = await T(); print('move sfx', r)
        if not near(r['fx'], 2.0): raise SystemExit('ERR moving a sound effect')

        await pg.keyboard.press('Control+z'); await pg.wait_for_timeout(200)
        r = await T(); print('undo', r)
        if not near(r['fx'], 1.0): raise SystemExit('ERR undo did not revert the sfx drag')

        # voice row: load a real WAV for scene 1, then drag it later by 0.5 s
        await pg.locator('#tracks .tk-text .tk-b[data-i="0"]').click(); await pg.wait_for_timeout(200)   # select scene 1
        await pg.locator('#tabs [data-tab="scene"]').click(); await pg.wait_for_timeout(200)              # "Cảnh" tab holds the voice picker
        async with pg.expect_file_chooser() as fc: await pg.locator('#pp [data-act="voice"]').first.click()
        await (await fc.value).set_files(str(wav)); await pg.wait_for_selector('#tracks .tk-voice .tk-b', timeout=15000)
        d0 = (await T())['dl']
        await drag(pg, '#tracks .tk-voice .tk-b', pps * .5)
        r = await T(); print('move voice', d0, '->', r['dl'])
        if not near(r['dl'], d0 + .5): raise SystemExit('ERR moving a voice block')

        # plain click opens the text tab on the right layer
        await pg.locator('#tracks .tk-text .tk-b[data-i="1"]').click(); await pg.wait_for_timeout(200)
        sel = await pg.evaluate("document.querySelector('#tabs [aria-selected=true]').textContent")
        print('tab after click', sel)
        if 'Chữ' not in sel: raise SystemExit('ERR clicking a text block did not open the text tab')
        await pg.screenshot(path=str(OUT / 't20-timeline.png'), clip={'x': 0, 'y': 560, 'width': 1400, 'height': 440})
        await b.close()
asyncio.run(main())

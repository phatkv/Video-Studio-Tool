"""Ưu tiên vừa: SVG icons in the header/transport, waveforms on the voice row, mute (left out of playback and
export) and lock per row, split the scene at the playhead with S, several scenes picked with Shift+click
(duplicate / delete together), the left column tips folded behind "Mẹo"."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep, OUT

COUNT_SRC = '''()=>{const a=window.__app,c=new OfflineAudioContext(1,44100*2,44100);let n=0;const o=c.createBufferSource.bind(c);c.createBufferSource=()=>{n++;return o()};a.buildAudio(c,0,0);return n}'''

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.evaluate("window.__app.stickGo({text:'Nhân vật: Nam (nam), Lan (nữ)\\nNam: Chào Lan!\\nLan: Chào Nam!\\nNam: Đi chơi nhé!',voice:false,fresh:true,quiet:true,bookends:false})")
        await pg.wait_for_timeout(500)
        # 1. icons
        ic = await pg.evaluate("['undo','redo','keysBtn','hdrScript','bGuides','bFull','tlSplit'].map(id=>{const b=document.getElementById(id);return b&&!!b.querySelector('svg.ic')})")
        txt = await pg.evaluate("document.getElementById('undo').textContent.trim()")
        print('icons', ic, 'undo text', repr(txt))
        if not all(ic) or txt: raise SystemExit('ERR header icons')
        # 2. waveform on a voice block
        await pg.evaluate('''()=>{const a=window.__app,c=new OfflineAudioContext(1,44100,44100),bf=c.createBuffer(1,44100,44100),d=bf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.sin(i/9)*Math.sin(i/44100*Math.PI);
          a.MEDIA.tvoice={kind:'audio',buf:bf,dur:1,name:'giong.wav'};a.P.scenes[0].voice.media='tvoice';a.renderAll()}''')
        await pg.wait_for_timeout(300)
        wf = await pg.evaluate("(document.querySelector('.tk-voice .tk-b')||{style:{}}).style.backgroundImage||''")
        print('voice waveform', wf[:30])
        if 'data:image' not in wf: raise SystemExit('ERR no waveform on the voice row')
        # 3. mute voice: left out of the sound
        n1 = await pg.evaluate(COUNT_SRC)
        await pg.hover('.tk-voice'); await pg.click('[data-trk="m_voice"]'); await pg.wait_for_timeout(200)
        n2 = await pg.evaluate(COUNT_SRC); muted = await pg.locator('.tk-voice.muted').count()
        print('sound sources before / after muting voice', n1, n2)
        if n2 >= n1 or not muted: raise SystemExit('ERR muting the voice row did not take it out of the sound')
        # 4. lock the voice row: dragging its block does nothing
        await pg.hover('.tk-voice'); await pg.click('[data-trk="l_voice"]'); await pg.wait_for_timeout(200)
        blk = await pg.locator('.tk-voice .tk-b').bounding_box()
        d0 = await pg.evaluate("window.__app.P.scenes[0].voice.delay||0")
        await pg.mouse.move(blk['x'] + blk['width'] / 2, blk['y'] + 8); await pg.mouse.down(); await pg.mouse.move(blk['x'] + blk['width'] / 2 + 60, blk['y'] + 8, steps=6); await pg.mouse.up()
        d1 = await pg.evaluate("window.__app.P.scenes[0].voice.delay||0"); print('voice delay locked', d0, d1)
        if d1 != d0: raise SystemExit('ERR a locked row could still be dragged')
        await pg.screenshot(path=str(OUT / 't56-dong-thoi-gian.png'), clip={'x': 240, 'y': 600, 'width': 800, 'height': 400})
        # 5. split with S
        n = await pg.evaluate("window.__app.P.scenes.length")
        await pg.evaluate("window.__app.seek(window.__app.TL()[1].start+0.8)"); await pg.locator('#cv').click(position={'x': 5, 'y': 5}); await pg.keyboard.press('s'); await pg.wait_for_timeout(300)
        n2 = await pg.evaluate("window.__app.P.scenes.length"); print('scenes before / after S', n, n2)
        if n2 != n + 1: raise SystemExit('ERR S did not split the scene at the playhead')
        # 6. pick several scenes, duplicate, then delete them
        await pg.click('#scenes .sc[data-i="0"]'); await pg.click('#scenes .sc[data-i="2"]', modifiers=['Shift']); await pg.wait_for_timeout(200)
        bar = await pg.locator('.selm').inner_text(); print('selection bar', bar.split('\n')[0])
        if '3 cảnh' not in bar: raise SystemExit('ERR shift+click did not pick a range')
        await pg.click('[data-selm="dup"]'); await pg.wait_for_timeout(300)
        n3 = await pg.evaluate("window.__app.P.scenes.length"); print('after duplicating 3', n3)
        if n3 != n2 + 3: raise SystemExit('ERR duplicate several scenes')
        await pg.click('#scenes .sc[data-i="0"]'); await pg.click('#scenes .sc[data-i="1"]', modifiers=['Meta']); await pg.wait_for_timeout(200)
        await pg.click('[data-selm="del"]'); await pg.wait_for_timeout(300)
        n4 = await pg.evaluate("window.__app.P.scenes.length"); print('after deleting 2', n4)
        if n4 != n3 - 2: raise SystemExit('ERR delete several scenes')
        # 7. tips folded
        if not await pg.locator('#scenes details.help').count(): raise SystemExit('ERR tips are not folded')
        await pg.screenshot(path=str(OUT / 't56-toan-canh.png'))
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

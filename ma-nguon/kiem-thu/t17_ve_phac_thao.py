"""Drawing video: the video type select opens the dialog, a photo becomes stroke lists for several styles,
the drawing grows over time (and can be scrubbed back), export waits for the strokes, the photo is saved."""
import asyncio, base64
from playwright.async_api import async_playwright
from chung import URL, OUT, DEMO_IMG, launch_kw, prep
IMG = DEMO_IMG / 'demo16.jpg'

async def main():
    if not IMG.exists():
        print('BỎ QUA: thiếu ảnh demo'); return
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); pg.on('pageerror', lambda e: print('PAGEERR', e))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.select_option('#vtype', 'draw'); await pg.wait_for_timeout(300)
        if not await pg.is_visible('[data-m="dr-go"]'): raise SystemExit('ERR video type select did not open the drawing dialog')
        async with pg.expect_file_chooser() as fc: await pg.click('[data-m="dr-pick"]')
        await (await fc.value).set_files(str(IMG))
        await pg.check('.dr-st[value="sticker"]'); await pg.fill('#dr-dur', '6')
        await pg.click('[data-m="dr-go"]'); await pg.wait_for_function("!document.querySelector('#modal.on')", timeout=600000); await pg.wait_for_timeout(300)
        r = await pg.evaluate('''()=>{const a=window.__app;return a.P.scenes.map(s=>{const S=a.DR_ST[s.bg.media+'|'+s.bg.style];return {style:s.bg.style,n:S?S.strokes.length:0,ph:S?[...new Set(S.strokes.map(x=>x.ph))].join(','):'',sfx:(s.ksfx||[]).map(e=>e.type).join(','),dur:s.dur}})}''')
        print('scenes', r)
        if [x['style'] for x in r] != ['pencil', 'sticker'] or min(x['n'] for x in r) < 100 or 'outline' not in r[0]['ph'] or 'hatch' not in r[0]['ph'] or r[0]['sfx'] != 'pencil': raise SystemExit('ERR strokes / scenes')
        # ink grows with time, scrubbing back redraws correctly
        ink = await pg.evaluate('''()=>{const a=window.__app,tl=a.TL()[0],R=a.mkR(.25),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;const x=c.getContext('2d');
          const dark=t=>{a.renderFrame(x,R,t,null,false);const d=x.getImageData(0,0,c.width,Math.round(c.height*.75)).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]<120)n++;return n};
          const v=[dark(tl.start+1.3),dark(tl.start+3.5),dark(tl.end-.6)];v.push(dark(tl.start+1.3));return v}''')
        print('dark pixels over time', ink)
        if not (ink[0] < ink[1] < ink[2]) or abs(ink[3] - ink[0]) > max(40, ink[0] * .15): raise SystemExit('ERR drawing does not grow / scrub back')
        shot = await pg.evaluate('''()=>{const a=window.__app,tl=a.TL(),R=a.mkR(.35),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;const x=c.getContext('2d'),o=[];for(const t of[tl[0].start+3,tl[0].end-.6,tl[1].end-.4]){a.renderFrame(x,R,t,null,false);o.push(c.toDataURL('image/jpeg',.8))}return o}''')
        for i, d in enumerate(shot): (OUT / f've-phac-thao-{i}.jpg').write_bytes(base64.b64decode(d.split(',')[1]))
        # panel: style change re-plans the drawing
        await pg.evaluate("()=>{window.__app.renderAll()}"); await pg.click('[data-tab="scene"]'); await pg.wait_for_timeout(300)
        await pg.select_option('[data-b="b:style"]', 'line'); await pg.wait_for_timeout(300)
        await pg.evaluate("window.__app.drReady()")
        n2 = await pg.evaluate("(()=>{const a=window.__app,s=a.P.scenes[0];const S=a.DR_ST[s.bg.media+'|line'];return S?S.strokes.length:0})()")
        print('line style strokes', n2)
        if not n2: raise SystemExit('ERR style change')
        await pg.evaluate("window.__app.saveProjectNow()"); await pg.wait_for_timeout(800)
        st = await pg.evaluate("(()=>{const a=window.__app,m=a.MEDIA[a.P.scenes[0].bg.media];return !!(m&&(m.stored||m.file))})()")
        if not st: raise SystemExit('ERR photo not saved with the project')
        r3 = await pg.evaluate('''async()=>{const a=window.__app;a.P.w=360;a.P.h=640;a.renderAll();const o=await a.encodeVideo(()=>{},()=>{});return {mb:+(o.blob.size/1048576).toFixed(2),tot:+o.tot.toFixed(1)}}''')
        print('export', r3)
        if r3['mb'] < .05: raise SystemExit('ERR export')
        await b.close()
asyncio.run(main())

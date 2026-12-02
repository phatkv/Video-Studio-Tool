"""A project .json from someone else must not run script: HTML hidden in ids, colours, transition names
or form values is escaped/dropped when the file is opened and when every tab is shown.
Also checks that the voice block on the timeline starts where the voice is really heard (voiceOffset)."""
import asyncio, json
from playwright.async_api import async_playwright
from chung import URL, OUT, launch_kw, prep

BAD = '"><img src=x onerror="window.__xss=(window.__xss||0)+1">'

def project():
    ch = {'id': 'nv' + BAD, 'name': 'Lan', 'color': BAD, 'skin': BAD, 'voice': ''}
    sc = {'id': 'c1', 'dur': 3, 'speaker': ch['id'], 'script': 'Xin chào', 'texts': [{'id': 't1', 'text': 'Chào', 'color': BAD, 'size': BAD}],
          'bg': {'type': 'stick', 'c1': BAD, 'c2': '#000000', 'bgCol': BAD, 'media': '', 'fit': 'cover', 'motion': 'none'},
          'trans': {'type': BAD, 'd': .5}, 'voice': {'media': '', 'vol': 1, 'delay': 0}}
    sc2 = {**json.loads(json.dumps(sc)), 'id': 'c2', 'bg': {'type': 'color', 'c1': BAD, 'c2': '#000000', 'media': '', 'fit': 'cover', 'motion': 'none'}}
    return {'name': 'Độc hại', 'w': 1080, 'h': 1920, 'chars': [ch], 'scenes': [sc, sc2], 'assets': [{'id': 'a' + BAD, 'key': BAD}]}

async def main():
    f = OUT / 'du-an-doc-hai.json'; f.write_text(json.dumps(project(), ensure_ascii=False), encoding='utf-8')
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.locator('#tabs [role=tab]').last.click(); await pg.wait_for_timeout(300)
        async with pg.expect_file_chooser() as fc: await pg.locator('[data-act="p-open"]').first.click()
        await (await fc.value).set_files(str(f)); await pg.wait_for_timeout(1200)
        name = await pg.evaluate('window.__app.P.name'); print('opened', name)
        if name != 'Độc hại': raise SystemExit('ERR project was not opened')
        for sel in (0, 1):
            await pg.evaluate(f'()=>{{document.querySelectorAll("#scenes .sc")[{sel}]?.click()}}'); await pg.wait_for_timeout(200)
            for k in range(await pg.locator('#tabs [role=tab]').count()):
                await pg.locator('#tabs [role=tab]').nth(k).click(); await pg.wait_for_timeout(250)
        x = await pg.evaluate('({xss:window.__xss||0,imgs:document.querySelectorAll("img[src=x]").length})')
        print('injected:', x, 'page errors:', errs[:3])
        if x['xss'] or x['imgs']: raise SystemExit('ERR HTML from the project file was injected')

        # voice block position on the timeline = scene start + voiceOffset (pause-in + delay)
        r = await pg.evaluate('''async()=>{const a=window.__app,P=a.P;P.scenes=[a.newScene({dur:4,manualDur:true})];P.autoFit=false;a.commit();a.renderAll();
          const sr=22050,n=sr,ab=new ArrayBuffer(44+n*2),v=new DataView(ab),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
          w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
          P.scenes[0].voice.media=await a.loadAudio(new File([ab],'g.wav',{type:'audio/wav'}));P.scenes[0].voice.delay=.5;a.commit();
          const el=document.querySelector('#tracks .tk-voice .tk-b'),box=document.querySelector('#tracks').getBoundingClientRect();
          return{left:(el.getBoundingClientRect().left-box.left)/box.width*a.total(),want:(P.pauseIn??.3)+.5}}''')
        print('voice block starts at', r)
        if abs(r['left'] - r['want']) > .08: raise SystemExit('ERR voice block not placed where the voice plays')
        await b.close()
asyncio.run(main())

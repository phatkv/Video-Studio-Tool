"""Đợt 6: drawn camera path (keys, preset → keys, drag), fly-through 3D transition, RIFE slow motion on export."""
import asyncio, base64, json, sys, subprocess, shutil
from playwright.async_api import async_playwright
from chung import URL, FIX, OUT, DEMO_IMG, launch_kw, prep

A, B = 'demo16.jpg', 'demo04.jpg'
HAS_IMG = (DEMO_IMG / A).exists() and (DEMO_IMG / B).exists()
SNAP = '''([t,s])=>{const a=window.__app,R=a.mkR(s),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;a.renderFrame(c.getContext('2d'),R,t,null,false);return c.toDataURL('image/jpeg',.85)}'''

async def snap(pg, t, name, s=.35):
    d = await pg.evaluate(SNAP, [t, s]); (OUT / f'{name}.jpg').write_bytes(base64.b64decode(d.split(',')[1]))

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        if HAS_IMG:
            await pg.evaluate("document.querySelector('#fMedia').multiple=true")
            await pg.set_input_files('#fMedia', [str(DEMO_IMG / A), str(DEMO_IMG / B)])
            r = await pg.evaluate('''async()=>{const a=window.__app,fs=[...document.querySelector('#fMedia').files],ids=[];for(const f of fs)ids.push(await a.loadVisual(f));
              const bg=(i,o)=>({...a.newScene().bg,type:'media',media:ids[i],cineLayer:'off',cineDepth:'auto',...o});
              a.P.scenes=[a.newScene({dur:3,manualDur:true,bg:bg(0,{cine:'path'}),trans:{type:'fly',d:1}}),a.newScene({dur:3,manualDur:true,bg:bg(1,{cine:'dolly'}),trans:{type:'none',d:.5}})];a.P.autoDur=false;a.renderAll();return a.TL().map(x=>[x.start,x.end])}''')
            print('timeline', r)
            # preset → keys through the real UI
            await pg.click('[data-tab="scene"]'); await pg.wait_for_timeout(300)
            await pg.click('[data-act="ck-from"]'); await pg.wait_for_timeout(200)
            await pg.click('[data-m="ckf:orbitR"]'); await pg.wait_for_timeout(300)
            keys = await pg.evaluate("JSON.stringify(window.__app.P.scenes[0].bg.keys)")
            print('keys from preset', keys)
            if len(json.loads(keys)) != 3: raise SystemExit('ERR preset → keys')
            # drag on the preview moves the selected key
            box = await pg.locator('#cv').bounding_box()
            await pg.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2); await pg.mouse.down()
            await pg.mouse.move(box['x'] + box['width'] / 2 + 60, box['y'] + box['height'] / 2 + 30, steps=5); await pg.mouse.up()
            k0 = json.loads(await pg.evaluate("JSON.stringify(window.__app.P.scenes[0].bg.keys[0])"))
            print('key 0 after drag', k0)
            # a press on a text box drags the text, not the camera
            await pg.evaluate("()=>{const a=window.__app,s=a.P.scenes[0];s.texts.push(a.newText({text:'KÉO CHỮ',size:120,x:50,y:50,anIn:'none',start:0}));a.renderAll();a.seek(1)}")
            await pg.click('[data-tab="scene"]'); await pg.wait_for_timeout(500)
            before = await pg.evaluate("JSON.stringify([window.__app.P.scenes[0].bg.keys[0],window.__app.P.scenes[0].texts.slice(-1)[0].y])")
            await pg.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2); await pg.mouse.down()
            await pg.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] * .7, steps=5); await pg.mouse.up(); await pg.wait_for_timeout(300)
            after = await pg.evaluate("JSON.stringify([window.__app.P.scenes[0].bg.keys[0],window.__app.P.scenes[0].texts.slice(-1)[0].y])")
            print('text drag on path scene', before, '->', after)
            b0, a0 = json.loads(before), json.loads(after)
            if b0[0] != a0[0] or abs(a0[1] - b0[1]) < 5: raise SystemExit('ERR dragging text on a path scene moved the camera')
            await pg.evaluate("()=>{const s=window.__app.P.scenes[0];s.texts.pop();window.__app.renderAll()}")
            await pg.screenshot(path=str(OUT / 'dot6_ui.png'))
            for t in [0.05, 1.5, 2.4, 2.75, 3.1, 4.5]:
                await snap(pg, t, f'dot6_{t}')
        # RIFE slow motion: a moving test pattern, slowed ×2, exported; without in-between frames every 2nd frame would repeat
        async with pg.expect_file_chooser() as fc: await pg.click('#addFiles')
        await (await fc.value).set_files(str(FIX / 'clip12.mp4')); await pg.wait_for_timeout(1500)
        res = await pg.evaluate('''async()=>{const a=window.__app,P=a.P,v=P.scenes[P.scenes.length-1];v.bg.vslow=2;v.bg.vsmooth='ai';v.dur=2;v.manualDur=true;P.scenes=[v];P.autoDur=false;P.w=540;P.h=960;a.renderAll();
          let last='';const out=await a.encodeVideo(m=>{last=m},()=>{});const buf=new Uint8Array(await out.blob.arrayBuffer());let s='';for(let i=0;i<buf.length;i+=32768)s+=String.fromCharCode.apply(null,buf.subarray(i,i+32768));return {b64:btoa(s),last,tot:out.tot}}''')
        mp4 = OUT / 'dot6_slowmo.mp4'; mp4.write_bytes(base64.b64decode(res['b64']))
        print('export status:', res['last'], 'dur', res['tot'])
        ff = shutil.which('ffmpeg')
        if ff:
            raw = subprocess.run([ff, '-v', 'error', '-i', str(mp4), '-vf', 'scale=96:170,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
            n = 96 * 170; fr = [raw[i:i + n] for i in range(0, len(raw) - n + 1, n)]
            diffs = [sum(abs(x - y) for x, y in zip(fr[i], fr[i + 1])) / n for i in range(len(fr) - 1)]
            still = sum(1 for d in diffs if d < .3)
            print('frames', len(fr), 'repeated frames', still)
            if still > len(diffs) * .2: raise SystemExit('ERR slow motion has repeated frames (RIFE not applied)')
        await b.close()
asyncio.run(main())

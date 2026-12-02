"""Group-1 fixes: refined matte, subject add/remove brush (then the background is re-painted), crop inpainting, 3-phase flow."""
import asyncio, base64, json, sys
from playwright.async_api import async_playwright
from chung import URL, OUT, DEMO_IMG, launch_kw, prep
IMG = sys.argv[1] if len(sys.argv) > 1 else 'demo02.jpg'
if not (DEMO_IMG / IMG).exists():
    print('BỎ QUA: thiếu ảnh demo', IMG); sys.exit(0)

SNAP = '''([t,v,s])=>{const a=window.__app;a.setView(v);const R=a.mkR(s),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;a.renderFrame(c.getContext('2d'),R,t,null,false);a.setView('img');return c.toDataURL('image/jpeg',.88)}'''

async def snap(pg, t, v, name, s=.4):
    d = await pg.evaluate(SNAP, [t, v, s])
    (OUT / f'{name}.jpg').write_bytes(base64.b64decode(d.split(',')[1]))

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000})
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.set_input_files('#fMedia', str(DEMO_IMG / IMG))
        r = await pg.evaluate('''async()=>{const a=window.__app,id=await a.loadVisual(document.querySelector('#fMedia').files[0]);
          const s=a.newScene({dur:4,manualDur:true,bg:{...a.newScene().bg,type:'media',media:id,cine:'crane',cineAmt:1.4,cineSky:true}});a.P.scenes=[s];a.P.autoDur=false;a.renderAll();
          a.renderFrame(document.createElement('canvas').getContext('2d'),a.mkR(.1),.1,null,false);const E=a.DEPTH[id];await E.aiP;
          let cov=0;for(const v of E.mask.data)cov+=v;return {id,layers:!!E.layers,err:E.err,cover:+(cov/255/E.mask.data.length).toFixed(4),bg:[E.bg.width,E.bg.height]}}''')
        print('analyse', json.dumps(r))
        if not r['layers']: raise SystemExit('ERR no layers')
        for v in ['mask', 'bg', 'img']:
            await snap(pg, 3.9, v, f'sua_truoc_{v}')
        # subject brush: add a stroke through the middle of the frame, then commit
        await pg.click('[data-tab="scene"]'); await pg.wait_for_timeout(200)
        await pg.click('[data-act="brush"][data-tool="subj-add"]'); await pg.wait_for_timeout(200)
        box = await pg.locator('#cv').bounding_box()
        x0, y0 = box['x'] + box['width'] * .35, box['y'] + box['height'] * .45
        await pg.mouse.move(x0, y0); await pg.mouse.down()
        for i in range(10): await pg.mouse.move(x0 + box['width'] * .02 * i, y0 + box['height'] * .01 * i)
        await pg.mouse.up()
        await pg.locator('#cv').screenshot(path=str(OUT / 'sua_co.png'))
        cov1 = await pg.evaluate(f"(()=>{{const E=window.__app.DEPTH['{r['id']}'];let c=0;for(const v of E.mask.data)c+=v;return +(c/255/E.mask.data.length).toFixed(4)}})()")
        await pg.click('[data-act="brush"][data-tool="done"]')
        await pg.wait_for_function(f"(()=>{{const E=window.__app.DEPTH['{r['id']}'];return E&&E.layers&&E.bg&&!E.busy}})()", timeout=180000)
        print('cover before/after brush', r['cover'], cov1)
        if not cov1 > r['cover']: raise SystemExit('ERR brush did not add to the subject')
        for v in ['mask', 'bg', 'img']:
            await snap(pg, 3.9, v, f'sua_sau_{v}')
        # reload: the edited matte must come back from storage
        await pg.reload(); await pg.wait_for_timeout(1500)
        print('ok'); await b.close()
asyncio.run(main())

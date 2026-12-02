"""Đợt 5 check: AI worker pipeline (depth, subject, inpaint), layered render, views, text behind, flow brush."""
import asyncio, base64, json, sys
from playwright.async_api import async_playwright
from chung import URL, FIX, OUT, MB, AXE, DEMO_IMG, launch_kw, prep
IMG = sys.argv[1] if len(sys.argv) > 1 else 'demo16.jpg'
if not (DEMO_IMG/IMG).exists():print('BỎ QUA: thiếu ảnh demo',IMG);sys.exit(0)

async def frame(pg, t, name, scale=.5):
    d = await pg.evaluate(f'''()=>{{const a=window.__app,R=a.mkR({scale}),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;a.renderFrame(c.getContext('2d'),R,{t},null,false);return c.toDataURL('image/jpeg',.9)}}''')
    open(str(OUT)+f'/{name}.jpg', 'wb').write(base64.b64decode(d.split(',')[1]))

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw(['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']))
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000})
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        pg.on('console', lambda m: print('CONSOLE', m.type, m.text[:300]) if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None)
        await prep(pg, welcome=False); await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{const m=document.querySelector('#modal.on');if(m)m.classList.remove('on')}")
        await pg.set_input_files('#fMedia', str(DEMO_IMG/IMG))
        r = await pg.evaluate('''async()=>{const a=window.__app,id=await a.loadVisual(document.querySelector('#fMedia').files[0]);
          const T=a.newText({text:'HOÀNG HÔN',font:'Anton',weight:400,size:300,y:30,anIn:'none',behind:true,color:'#ffffff'});
          const s=a.newScene({dur:4,manualDur:true,bg:{...a.newScene().bg,type:'media',media:id,cine:'orbitR',cineAmt:1.4,cineDof:.3,cineGrade:'teal'},texts:[T]});a.P.scenes=[s];a.P.autoDur=false;a.renderAll();
          a.renderFrame(document.createElement('canvas').getContext('2d'),a.mkR(.2),.1,null,false);
          const t=performance.now();const E=a.DEPTH[id];await E.aiP;return {id,ms:Math.round(performance.now()-t),err:E.err,ai:!!E.ai,mask:!!E.mask,bg:!!E.bg,layers:!!E.layers,none:E.noLayer,ep:a.AI.ep}}''')
        print(json.dumps(r))
        for t in [0.05, 2.0, 3.95]:
            await frame(pg, t, f'L_{t}')
        # views
        await pg.click('[data-tab="scene"]'); await pg.wait_for_timeout(300)
        for v in ['depth', 'mask', 'bg']:
            await pg.click(f'[data-act="cine-view"][data-v="{v}"]'); await pg.wait_for_timeout(200)
            d = await pg.evaluate('''()=>{const a=window.__app,R=a.mkR(.3),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;a.renderFrame(c.getContext('2d'),R,2,null,false);return c.toDataURL('image/jpeg',.85)}''')
            open(str(OUT)+f'/V_{v}.jpg', 'wb').write(base64.b64decode(d.split(',')[1]))
        await pg.click('[data-act="cine-view"][data-v="img"]')
        # brush: paint a stroke + arrow on the sky through real pointer events
        await pg.click('[data-act="brush"][data-tool="paint"]'); await pg.wait_for_timeout(200)
        box = await pg.locator('#cv').bounding_box()
        x0, y0 = box['x'] + box['width'] * .15, box['y'] + box['height'] * .12
        await pg.mouse.move(x0, y0); await pg.mouse.down()
        for i in range(12):
            await pg.mouse.move(x0 + box['width'] * .06 * i, y0 + box['height'] * .01 * (i % 3));
        await pg.mouse.up()
        await pg.click('[data-act="brush"][data-tool="arrow"]'); await pg.wait_for_timeout(200)
        await pg.mouse.move(x0, y0 + 10); await pg.mouse.down(); await pg.mouse.move(x0 + box['width'] * .3, y0 + 10, steps=5); await pg.mouse.up()
        await pg.locator('#cv').screenshot(path=str(OUT/'brush.png'))
        await pg.click('[data-act="brush"][data-tool="done"]')
        fl = await pg.evaluate('JSON.stringify({s:window.__app.P.scenes[0].bg.flow.strokes.length,a:window.__app.P.scenes[0].bg.flow.arrows})')
        print('flow', fl)
        await frame(pg, 1.0, 'F_1'); await frame(pg, 2.5, 'F_2')
        el = pg.locator('.grp.cine'); await el.scroll_into_view_if_needed(); await pg.screenshot(path=str(OUT/'ui5.png'))
        await b.close()
asyncio.run(main())

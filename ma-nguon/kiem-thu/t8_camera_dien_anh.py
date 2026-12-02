import asyncio, json, sys, time
from chung import DEMO_IMG as _D
if not (_D/'demo02.jpg').exists():print('BỎ QUA: thiếu ảnh demo (đặt ảnh vào ma-nguon/demo/anh hoặc biến ANH_DEMO)');sys.exit(0)
from playwright.async_api import async_playwright
from chung import URL, FIX, OUT, MB, AXE, DEMO_IMG, launch_kw, prep
IMGS = ['demo02.jpg', 'demo04.jpg', 'demo12.jpg', 'demo16.jpg', 'demo06.jpg']

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw(['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files']))
        pg = await b.new_page(viewport={'width': 1400, 'height': 900})
        errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE ' + m.type + ' ' + m.text) if m.type in ('error', 'warning') else None)
        await prep(pg, welcome=False); await pg.goto(URL)
        await pg.wait_for_timeout(2000)
        # load the photos through a file input the app already has
        handle = await pg.evaluate_handle('document.querySelector("#fMedia")')
        await pg.set_input_files('#fMedia', [str(DEMO_IMG/IMGS[0])])
        r = await pg.evaluate('''async()=>{const a=window.__app,f=document.querySelector('#fMedia').files[0];const id=await a.loadVisual(f);
          const s=a.newScene({dur:4,bg:{...a.newScene().bg,type:'media',media:id,cine:'dolly',cineFx:'dust',cineGrade:'warm',cineLeak:true,cineDof:.3,cineFog:.2}});a.P.scenes=[s];a.renderAll();
          const t=performance.now();await new Promise(r=>setTimeout(r,300));const E=a.DEPTH[id];await (E&&E.aiP);return {id,ms:performance.now()-t,err:E&&E.err,ai:!!(E&&E.ai),focus:E&&E.ai&&E.ai.focus,auto:E&&E.auto.focus}}''')
        print(json.dumps(r))
        import base64
        for t in [0.1, 2.0, 3.9]:
            d = await pg.evaluate(f'''()=>{{const a=window.__app,R=a.mkR(.5),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;a.renderFrame(c.getContext('2d'),R,{t},null,false);return c.toDataURL('image/jpeg',.9)}}''')
            open(str(OUT)+f'/f_{t}.png','wb').write(base64.b64decode(d.split(',')[1]))
        await pg.screenshot(path=str(OUT/'ui.png'))
        print('\n'.join(errs[:20]))
        await b.close()
asyncio.run(main())

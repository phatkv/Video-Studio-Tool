"""Your own background picture for a cartoon (user report: "background không thêm được"):
- in the cartoon dialog the chosen picture shows in the preview box (it used to be a grey box with the file name)
  and every scene of the built video uses it; a picture whose file type the browser does not report still works
- an iPhone HEIC photo the browser cannot open is refused when chosen, with a Vietnamese message saying what to do,
  and building still works (it used to fail with "The source image cannot be decoded" and leave an empty project)
- the Cảnh tab: Bối cảnh → "Ảnh / video của bạn" → "Chọn ảnh / video nền" puts the picture behind the scene."""
import asyncio, io
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep
from PIL import Image

def img(fmt, col=(30, 120, 220)):
    b = io.BytesIO(); Image.new('RGB', (540, 960), col).save(b, fmt); return b.getvalue()
STAGE = "(()=>{const c=document.querySelector('#stu-stage'),d=c.getContext('2d').getImageData(6,6,1,1).data;return [d[0],d[1],d[2]]})()"
FRAME = '''()=>{const a=window.__app,R=a.mkR(.25),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;const x=c.getContext('2d');a.renderFrame(x,R,a.TL()[1].start+.5,null,false);const d=x.getImageData(5,5,1,1).data;return [d[0],d[1],d[2]]}'''
blue = lambda p: p[2] > 180 and p[0] < 80

async def choose(pg, sel, name, mime, buf):
    async with pg.expect_file_chooser() as fc: await pg.click(sel)
    await (await fc.value).set_files(files=[{'name': name, 'mimeType': mime, 'buffer': buf}]); await pg.wait_for_timeout(700)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1440, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        # HEIC: refused when chosen, with a clear message; building still works
        await pg.evaluate('stickDialog()'); await pg.wait_for_timeout(300)
        await choose(pg, '#stu [data-m="st-bgm"]', 'IMG_0012.HEIC', 'image/heic', b'\x00\x00\x00\x18ftypheic' + b'0' * 400)
        msg = await pg.evaluate("document.querySelector('#toast')?.textContent||''"); print('HEIC:', msg[:90])
        if 'HEIC' not in msg or 'JPG' not in msg: raise SystemExit('ERR no clear message for an HEIC photo')
        if await pg.evaluate("document.querySelector('#st-bgn')?.textContent||''"): raise SystemExit('ERR HEIC kept as background')
        await pg.uncheck('#st-voice'); await pg.click('#stu [data-su="go"]'); await pg.wait_for_timeout(2500)
        if not await pg.evaluate('window.__app.P.scenes.length'): raise SystemExit('ERR building after a refused picture left an empty project')
        # a JPG whose type the browser does not report: shown in the preview and used by every scene
        await pg.evaluate('stickDialog()'); await pg.wait_for_timeout(300)
        await choose(pg, '#stu [data-m="st-bgm"]', 'nen.jpg', '', img('JPEG'))
        px = await pg.evaluate(STAGE); print('preview pixel', px)
        if not blue(px): raise SystemExit('ERR your background is not shown in the preview')
        await pg.click('#stu [data-su="go"]'); await pg.wait_for_timeout(2500)
        used = await pg.evaluate("window.__app.P.scenes.every(s=>s.bg.type!=='stick'||!!s.bg.bgMedia)"); fr = await pg.evaluate(FRAME); print('all scenes use it', used, 'frame', fr)
        if not (used and blue(fr)): raise SystemExit('ERR built video does not use your background')
        # the Cảnh tab way
        await pg.evaluate("window.__app.stickGo({text:'Nhân vật: Nam (nam)\\nNam: Xin chào!\\nNam: Đẹp quá!',voice:false,fresh:true,quiet:true})"); await pg.wait_for_timeout(600)
        await pg.click('#scenes .sc[data-i="1"]'); await pg.click('#tabs [data-tab="scene"]'); await pg.wait_for_timeout(300)
        await pg.select_option('#pp select[data-b="b:place"]', 'media'); await pg.wait_for_timeout(300)
        await choose(pg, '#pp [data-act="st-bgm"]', 'nen.png', 'image/png', img('PNG'))
        fr = await pg.evaluate(FRAME); print('Cảnh tab frame', fr)
        if not blue(fr): raise SystemExit('ERR Cảnh tab background not applied')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

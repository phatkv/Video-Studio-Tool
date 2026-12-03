"""iPhone HEIC photos open (Chrome / Edge cannot show HEIC themselves; the tool decodes it with the computer's HEVC
decoder through WebCodecs and turns it into a JPEG):
- a 12-megapixel HEIC (tiled 512×512 grid) comes out at full size with the right colours in the right places
- a photo stored turned (irot) comes out the way it should be seen
- it works as a cartoon background (dialog) and dropped onto the scene list as a new scene
- a file that only pretends to be HEIC still gets the clear Vietnamese message.
Skipped where the browser has no HEVC decoder (the message then says so)."""
import asyncio, base64
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep, FIX

LOAD = '''async([b,name])=>{const a=window.__app,f=new File([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],name,{type:'image/heic'});let id;try{id=await a.loadVisual(f)}catch(e){return {err:e.message}}
 const m=a.MEDIA[id],c=document.createElement('canvas');c.width=m.w;c.height=m.h;const x=c.getContext('2d');x.drawImage(m.el,0,0);const px=(X,Y)=>[...x.getImageData(X,Y,1,1).data.slice(0,3)];
 return {name:m.name,w:m.w,h:m.h,tl:px(100,100),mid:px(m.w>>1,m.h>>1),bot:px(m.w>>1,m.h-100)}}'''
near = lambda p, q: all(abs(a - b) < 40 for a, b in zip(p, q))
GREEN, RED, YELLOW, BLUE = (20, 200, 90), (220, 40, 60), (240, 190, 40), (40, 140, 230)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1440, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        if not await pg.evaluate("(async()=>{try{return (await VideoDecoder.isConfigSupported({codec:'hvc1.1.6.L93.B0'})).supported}catch(e){return false}})()"):
            print('SKIP: no HEVC decoder in this browser'); await b.close(); return
        heic = (FIX / 'anh-iphone.heic').read_bytes(); b64 = base64.b64encode(heic).decode()
        r = await pg.evaluate(LOAD, [b64, 'IMG_0001.HEIC']); print('photo', r)
        if 'err' in r or (r['w'], r['h']) != (3024, 4032) or not (near(r['tl'], GREEN) and near(r['mid'], RED) and near(r['bot'], YELLOW)): raise SystemExit('ERR HEIC photo not decoded right')
        if r['name'] != 'IMG_0001.jpg': raise SystemExit('ERR converted picture should be a JPG')
        r = await pg.evaluate(LOAD, [base64.b64encode((FIX / 'anh-iphone-xoay.heic').read_bytes()).decode(), 'IMG_0002.HEIC']); print('turned photo', r)
        if 'err' in r or (r['w'], r['h']) != (3024, 4032) or not (near(r['tl'], YELLOW) and near(r['bot'], BLUE)): raise SystemExit('ERR turned HEIC photo not turned as stored')
        # as a cartoon background
        await pg.evaluate('stickDialog()'); await pg.wait_for_timeout(300)
        async with pg.expect_file_chooser() as fc: await pg.click('#stu [data-m="st-bgm"]')
        await (await fc.value).set_files(files=[{'name': 'IMG_0001.HEIC', 'mimeType': 'image/heic', 'buffer': heic}]); await pg.wait_for_timeout(1500)
        shown = await pg.evaluate("document.querySelector('#st-bgn')?.textContent||''"); print('dialog background:', shown)
        if 'IMG_0001' not in shown: raise SystemExit('ERR HEIC not taken as background')
        await pg.uncheck('#st-voice'); await pg.click('#stu [data-su="go"]'); await pg.wait_for_timeout(2500)
        if not await pg.evaluate("window.__app.P.scenes.some(s=>s.bg.bgMedia)"): raise SystemExit('ERR built cartoon has no HEIC background')
        # dropped onto the scene list
        n0 = await pg.evaluate('window.__app.P.scenes.length')
        await pg.evaluate('''(b)=>{const f=new File([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],'IMG_0003.HEIC',{type:''}),dt=new DataTransfer();dt.items.add(f);document.querySelector('.sc').parentElement.dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true}))}''', b64)
        await pg.wait_for_timeout(2500); n1 = await pg.evaluate('window.__app.P.scenes.length'); print('scenes after drop', n0, '→', n1)
        if n1 != n0 + 1: raise SystemExit('ERR dropped HEIC did not become a scene')
        # a fake HEIC still gets the clear message
        r = await pg.evaluate(LOAD, [base64.b64encode(b'\x00\x00\x00\x18ftypheic' + b'0' * 300).decode(), 'hong.heic']); print('fake:', r.get('err', '')[:80])
        if 'HEIC' not in r.get('err', '') or 'JPG' not in r.get('err', ''): raise SystemExit('ERR broken HEIC needs the clear message')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

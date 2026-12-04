"""3D characters with the on-frame tools: the dashed outline hugs the model (not the 2D body box), dragging moves the
model, the corner handle resizes it, and the "apply to the other scenes" popup works the same as for 2D characters."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep, OUT

TO = '''([x,y])=>{const a=window.__app,r=document.querySelector('#cv').getBoundingClientRect();return [r.left+x/a.P.w*r.width,r.top+y/a.P.h*r.height]}'''
HIT = "(()=>{const a=window.__app,sc=a.P.scenes[0];return a.ST_HIT[sc.id].find(z=>a.P.chars.find(c=>c.id===z.id).name==='%s')})()"
NAM = "(()=>{const a=window.__app,id=a.P.chars.find(c=>c.name==='%s').id;return a.P.scenes.map(s=>{const c=s.bg.cast.find(c=>c.id===id);return [c.dx||0,c.sc||1]})})()"

async def drag(pg, a, b):
    await pg.mouse.move(*a); await pg.mouse.down(); await pg.mouse.move(*b, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(1200)

async def check(pg, who, script, tag, model=None):
    await pg.evaluate("t=>window.__app.stickGo({text:t,look:'3d',voice:false,fresh:true,quiet:true,bookends:false})", script)
    await pg.wait_for_timeout(4000); await pg.evaluate("window.__app.seek(window.__app.TL()[0].start+1)"); await pg.wait_for_timeout(1500)
    if model:  # picked in Cảnh → Ngoại hình nhân vật → Mô hình 3D
        await pg.evaluate("([n,m])=>{const a=window.__app;a.P.chars.find(c=>c.name===n).model3dB=m;a.commit();a.renderAll()}", [who, model]); await pg.wait_for_timeout(3000)
        await pg.evaluate("window.__app.renderAll()"); await pg.wait_for_timeout(800)
    if await pg.evaluate("window.__app.P.chars[0].look") != '3d': raise SystemExit('ERR project is not 3D')
    h = await pg.evaluate(HIT % who); bub = await pg.evaluate("(()=>{const a=window.__app;return a.ST_BUB[a.P.scenes[0].id]})()") or {'y': 0, 'h': 0}
    print(who, 'outline', {k: round(h[k]) for k in 'xywh'}, 'bubble bottom', round(bub['y'] + bub['h']))
    # 1. outline hugs the model: starts below the speech bubble, model-shaped (not the tall 2D body box)
    if h['y'] < bub['y'] + bub['h'] - 5: raise SystemExit('ERR the 3D outline reaches up into the speech bubble')
    # the model's pixels are inside the outline: the frame changes inside it when who is hidden, and not outside
    diff = await pg.evaluate("""(([h,who])=>{const a=window.__app,P=a.P,c0=document.querySelector('#cv'),W=c0.width,H=c0.height;
      const R=a.mkR(W/P.w),shot=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;a.renderFrame(c.getContext('2d'),R,a.TL()[0].start+1,null,false);return c.getContext('2d').getImageData(0,0,W,H).data};
      const id=P.chars.find(c=>c.name===who).id,bg=P.scenes[0].bg,me=bg.cast.find(c=>c.id===id),bub=bg.bubble,dx=me.dx;bg.bubble=false;const lan=bg.cast.find(c=>c.id!==id),ldx=lan.dx;lan.dx=-5;const s1=shot();me.dx=5;const s2=shot();me.dx=dx;bg.bubble=bub;lan.dx=ldx;if(ldx==null)delete lan.dx;if(dx==null)delete me.dx;if(bub==null)delete bg.bubble;
      const k=W/P.w;let inside=0,outside=0;const bx=[1e9,1e9,-1e9,-1e9],bins={};for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const i=(y*W+x)*4;if(Math.abs(s1[i]-s2[i])+Math.abs(s1[i+1]-s2[i+1])+Math.abs(s1[i+2]-s2[i+2])<60)continue;
        const X=x/k,Y=y/k;if(X>=h.x&&X<=h.x+h.w&&Y>=h.y&&Y<=h.y+h.h)inside++;else{outside++;bx[0]=Math.min(bx[0],X);bx[1]=Math.min(bx[1],Y);bx[2]=Math.max(bx[2],X);bx[3]=Math.max(bx[3],Y);bins[Math.min(9,Math.floor((Y-h.y)/h.h*5+2))]=(bins[Math.min(9,Math.floor((Y-h.y)/h.h*5+2))]||0)+1}}return{inside,outside,fill:+(inside*4/(h.w*k*h.h*k)).toFixed(2),bx:bx.map(Math.round),bins}})""", [h, who])
    print('model pixels inside / outside the outline', diff)
    if diff['inside'] < 200 or diff['outside'] > diff['inside'] * .08: raise SystemExit('ERR the outline does not cover the 3D model')
    if diff['fill'] < .2: raise SystemExit('ERR the outline is much bigger than the 3D model (fill %.2f)' % diff['fill'])
    await pg.evaluate("window.__app.renderAll()"); await pg.wait_for_timeout(800); h = await pg.evaluate(HIT % who)
    await pg.screenshot(path=str(OUT / ('t60-vien-3d-%s.png' % tag)))
    # 2. drag moves the model
    st = await pg.evaluate(TO, [h['x'] + h['w'] / 2, h['y'] + h['h'] * .6])
    await drag(pg, st, [st[0] - 50, st[1]])
    h2 = await pg.evaluate(HIT % who); nam = await pg.evaluate(NAM % who); print('after move', {k: round(h2[k]) for k in 'xywh'}, nam[0])
    if nam[0][0] > -0.05 or h2['x'] > h['x'] - 80: raise SystemExit('ERR dragging did not move the 3D model')
    if not await pg.locator('.mvall').count(): raise SystemExit('ERR no "apply to other scenes" popup for a 3D character')
    await pg.keyboard.press('Escape')
    # 3. corner handle resizes the model
    corner = await pg.evaluate(TO, [h2['x'] + h2['w'], h2['y']])
    await drag(pg, corner, [corner[0] + 30, corner[1] - 60])
    h3 = await pg.evaluate(HIT % who); nam = await pg.evaluate(NAM % who); print('after resize', {k: round(h3[k]) for k in 'xywh'}, nam[0])
    if nam[0][1] <= 1.05: raise SystemExit('ERR the corner handle did not resize the 3D model')
    if h3['h'] < h2['h'] * (nam[0][1] - .05): raise SystemExit('ERR the drawn 3D model did not grow with its size')
    await pg.screenshot(path=str(OUT / ('t60-doi-co-3d-%s.png' % tag)))
    await pg.keyboard.press('Escape')

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        await check(pg, 'Nam', 'Nhân vật: Nam (nam), Lan (nữ)\nNam: Chào Lan!\nLan: Chào Nam!\nNam: Đi nhé!', 'nguoi')
        await check(pg, 'Lu', 'Nhân vật: Nam (nam), Lu (chó)\nLu: Gâu gâu!\nNam: Ngoan quá!\nLu: Gâu!', 'cho')
        await check(pg, 'Ô Mai', 'Nhân vật: Nam (nam), Ô Mai (nữ)\nÔ Mai: Hí hí!\nNam: Đi thôi!\nÔ Mai: Hí!', 'ngua', 'horse')
        await check(pg, 'Bông', 'Nhân vật: Nam (nam), Bông (nữ)\nBông: Ò ó!\nNam: Chào Bông!\nBông: Ò!', 'bo', 'cow')
        await check(pg, 'Cáo', 'Nhân vật: Nam (nam), Cáo (cáo)\nCáo: Chào!\nNam: Chào Cáo!\nCáo: Đi nhé!', 'cao')
        if errs: raise SystemExit('ERR page errors: ' + '; '.join(errs))
        print('OK'); await b.close()

asyncio.run(main())

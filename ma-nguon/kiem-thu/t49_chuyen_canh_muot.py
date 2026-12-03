"""Smooth transitions (user: "tập trung cho nó chuyển cảnh mượt"):
- cartoon lines on the same set are one continuous shot: no frame-to-frame jump at the line change (it used to be a
  hard cut: one frame changed ~160), the camera eases into the new framing
- a character carries on from the pose it ended the last line in (no snap back to standing)
- a new place in the story dissolves in instead of cutting
- moving transitions (push, slide, zoom…) get motion blur, and a blurred frame still renders fast."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

DIFFS = '''()=>{const a=window.__app,T=a.TL(),R=a.mkR(.25),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;const x=c.getContext('2d');let prev=null;const row=[];
 for(let f=-4;f<=12;f++){a.renderFrame(x,R,T[1].start+f/30,null,false);const d=x.getImageData(0,0,c.width,c.height).data;if(prev){let s=0;for(let i=0;i<d.length;i+=16)s+=Math.abs(d[i]-prev[i])+Math.abs(d[i+1]-prev[i+1])+Math.abs(d[i+2]-prev[i+2]);row.push(Math.round(s/(d.length/16)))}prev=d.slice()}return row}'''

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.evaluate("window.__app.stickGo({text:'Nhân vật: Nam (nam), Lan (nữ)\\nNam: Hoan hô, đi thôi! [hoan hô]\\nLan: Nhanh lên nào!\\nNam: Đợi mình với!',voice:false,fresh:true,quiet:true,bookends:false})")
        await pg.wait_for_timeout(600)
        row = await pg.evaluate(DIFFS); print('frame changes across the line change', row)
        if max(row) > 70: raise SystemExit('ERR the line change still jumps (hard cut)')
        # pose carried over: Nam's arms still up just after the change, down later
        pose = await pg.evaluate('''()=>{const a=window.__app,s=a.P.scenes[1],nam=a.P.chars.find(c=>c.name==='Nam'),p=stPrevPose(s,nam.id,1);return p?Math.round(p.armL[0]):null}''')
        print('Nam carries on from arm angle', pose)
        if pose is None or abs(pose) < 60: raise SystemExit('ERR pose from the last line not carried over')
        # a new place dissolves in
        await pg.evaluate("window.__app.stickGo({text:'Nhân vật: Nam (nam)\\nBối cảnh: công viên\\nNam: Ở công viên vui quá!\\nBối cảnh: bãi biển\\nNam: Biển đẹp quá!',voice:false,fresh:true,quiet:true,bookends:false})")
        tr = await pg.evaluate("window.__app.P.scenes.map(s=>s.bg.place+'/'+s.trans.type)"); print('places / transitions', tr)
        if tr[0] != 'park/fade' or not tr[1].startswith('beach'): raise SystemExit('ERR new place should dissolve in')
        # motion blur on a push, and it stays fast at full size
        r = await pg.evaluate('''()=>{const a=window.__app;a.P.scenes[0].trans={type:'pushleft',d:.6};const T=a.TL(),R=a.mkR(1),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;const x=c.getContext('2d'),t=T[1].start+T[0].td*.5;
          a.renderFrame(x,R,t,null,false);const s=performance.now();for(let i=0;i<5;i++){a.renderFrame(x,R,t,null,false);x.getImageData(0,0,1,1)}const ms=(performance.now()-s)/5;
          const sharp=document.createElement('canvas');sharp.width=c.width;sharp.height=c.height;const y=sharp.getContext('2d');y.setTransform(R.scale,0,0,R.scale,0,0);comp(y,R,R.a,R.b,.5,'pushleft');
          const d1=x.getImageData(0,0,c.width,c.height).data,d2=y.getImageData(0,0,c.width,c.height).data;let diff=0;for(let i=0;i<d1.length;i+=64)diff+=Math.abs(d1[i]-d2[i]);return {ms:Math.round(ms),blurDiff:Math.round(diff/(d1.length/64))}}''')
        print('push transition at full size', r)
        if r['blurDiff'] < 1: raise SystemExit('ERR no motion blur on a moving transition')
        if r['ms'] > 120: raise SystemExit('ERR motion blur too slow')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

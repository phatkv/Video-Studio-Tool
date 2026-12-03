"""Walking along on the spot and follow-through.
- "(Nam và Lan vừa đi vừa nói chuyện)" starts a stroll that carries over the next lines until someone says "dừng lại";
  while strolling everyone steps in place and the scenery slides by (the sides of the frame change a lot over half a
  second, far more than in a scene where they stand still) and stays where they got to when they stop.
- "đi dạo sang trái" walks the group to the left.
- follow-through (stLag): hair and bows trail behind while moving, swing past and settle after stopping, still at rest."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

SCRIPT = 'Nhân vật: Nam (nam), Lan (nữ)\\n(Nam và Lan vừa đi vừa nói chuyện)\\nNam: Hôm nay trời đẹp quá!\\nLan: Ừ, thích thật.\\nNam: Dừng lại đã, nhìn kìa!\\nLan: Đẹp quá!'
# mean change of the left and right edges of the frame (where nobody stands) between two moments of scene k
EDGES = '''(k)=>{const a=window.__app,tl=a.TL()[k],R=a.mkR(.25),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;const x=c.getContext('2d');
  a.P.scenes[k].bg.shot='wide';if(a.P.scenes[k-1])a.P.scenes[k-1].bg.shot='wide';/* same framing as the line before: no camera glide in the measurement */const grab=t=>{a.renderFrame(x,R,tl.start+t,null,false);return x.getImageData(0,0,c.width,c.height).data.slice()};
  const A=grab(.2),B=grab(.7),w=c.width,h=c.height;let s=0,n=0;for(let y=Math.floor(h*.45);y<h*.85;y++)for(const x0 of[[0,w*.14],[w*.86,w]])for(let i=Math.floor(x0[0]);i<x0[1];i++){const j=(y*w+i)*4;s+=Math.abs(A[j]-B[j])+Math.abs(A[j+1]-B[j+1])+Math.abs(A[j+2]-B[j+2]);n++}return s/n}'''

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.evaluate(f"window.__app.stickGo({{text:'{SCRIPT}',voice:false,fresh:true,quiet:true,aspect:'16:9',bookends:false}})")
        await pg.wait_for_timeout(600)
        st = await pg.evaluate("window.__app.P.scenes.map(s=>s.bg.stroll||0)")
        print('stroll per scene', st)
        if st != [1, 1, 1, 0, 0]: raise SystemExit('ERR stroll should last until "dừng lại"')
        walk, still = await pg.evaluate(f'({EDGES})(1)'), await pg.evaluate(f'({EDGES})(4)')
        print('edge change strolling', round(walk, 1), 'standing', round(still, 1))
        if not (walk > 8 and walk > still * 3): raise SystemExit('ERR scenery does not slide by while strolling')
        # the scenery stays where the group got to when they stop (no jump back between scenes)
        J = await pg.evaluate('''()=>{const a=window.__app,T=a.TL(),f=a.stScrollAt;return{endWalk:f(T[2].s,T[2].end-T[2].start),stop:f(T[3].s,0),later:f(T[4].s,1),start:f(T[0].s,0)}}''')
        print('scroll', J)
        if not (abs(J['endWalk'] - J['stop']) < .01 and J['stop'] == J['later'] and abs(J['stop']) > 1 and J['start'] == 0): raise SystemExit('ERR scenery jumps when the stroll stops')
        L = await pg.evaluate('''()=>{const f=window.__app.stLag;return{moving:f('',.5,1,1,true,0).x,past:f('',1.3,1,1,true,0).x,settled:f('',3,1,1,true,0).x,rest:f('',.5,0,0,false,0).x,stroll:f('loop',2,1,-1,false,0).x,fall:f('',0,0,0,false,-5).y}}''')
        print('lag', L)
        if not (L['moving'] < -.5 and L['past'] > .1 and abs(L['settled']) < .01 and L['rest'] == 0): raise SystemExit('ERR follow-through wrong')
        if not (L['stroll'] > 0 and L['fall'] == -1): raise SystemExit('ERR stroll / fall follow-through wrong')
        # direction: "đi dạo sang trái" walks the group to the left for the whole stroll
        await pg.evaluate("window.__app.stickGo({text:'Nhân vật: Nam (nam), Lan (nữ)\\n(Nam và Lan đi dạo sang trái)\\nNam: Mát quá!',voice:false,fresh:true,quiet:true,aspect:'16:9',bookends:false})")
        await pg.wait_for_timeout(500)
        D = await pg.evaluate("window.__app.P.scenes.map(s=>s.bg.strollDir||0)")
        print('stroll direction', D)
        if D != [-1, -1]: raise SystemExit('ERR stroll to the left not understood')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK')
        await b.close()
asyncio.run(main())

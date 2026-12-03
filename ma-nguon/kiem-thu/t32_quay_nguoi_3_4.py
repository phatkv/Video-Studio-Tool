"""3/4 turn of the cartoon characters: a character turned right has its face (dark eye pixels) shifted right of the
front view, turned left shifted left; on stage a character walking over turns toward where it goes (easing in and
out), and when standing it turns a little toward the person speaking."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

# x centre of the dark (eye) pixels of one bald character drawn alone, facing front or turned by yaw
EYES = '''(yaw)=>{const ch=window.__app.P.chars[0],c=document.createElement('canvas');c.width=300;c.height=400;const x=c.getContext('2d');
  stCute(x,{cx:150,gy:380,H:320,ch:{...ch,look:'cute',hair:'bald',acc:'none',species:'',outfit:'',beard:false},look:0,mk:0,blink:0,t:1,pose:{...stPose('idle',1,1),yaw}});
  const d=x.getImageData(0,0,300,400).data;let s=0,n=0;for(let y=0;y<200;y++)for(let i=0;i<300;i++){const k=(y*300+i)*4;if(d[k+3]>200&&d[k]+d[k+1]+d[k+2]<150){s+=i;n++}}return n?s/n:-1}'''

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.evaluate("window.__app.stickGo({text:'Nhân vật: Nam (nam), Lan (nữ)\\nNam: Chào Lan!\\nLan: Chờ mình với! [chạy tới Nam]',voice:false,fresh:true,quiet:true,aspect:'16:9',bookends:false})")
        await pg.wait_for_timeout(600)
        front, right, left = [await pg.evaluate(f'({EYES})({y})') for y in (0, .9, -.9)]
        print('eye centre x: front', round(front, 1), 'right', round(right, 1), 'left', round(left, 1))
        if not (right > front + 8 and left < front - 8): raise SystemExit('ERR face does not turn with yaw')
        # on stage: turned toward where you walk while moving (easing in and out), a little toward the speaker otherwise
        T = await pg.evaluate('''()=>{const f=window.__app.stTurn;return{start:f(true,0,2,1,-1),run:f(true,1,2,1,-1),runL:f(true,1,2,-1,1),end:f(true,1.99,2,1,-1),stand:f(false,3,2,1,-1),alone:f(false,3,2,1,0)}}''')
        print('turn', T)
        if not (T['run'] > .8 and T['runL'] < -.8): raise SystemExit('ERR not turned toward the way it walks')
        if not (abs(T['start']) < .35 and abs(T['end']) < .35): raise SystemExit('ERR turn should ease in and out')
        if not (-.4 < T['stand'] < -.2 and T['alone'] == 0): raise SystemExit('ERR standing turn toward the speaker wrong')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK')
        await b.close()
asyncio.run(main())

"""Characters drawn from your own pictures stand at real-life heights (user report: a dog and a cat stood as tall as
the children): children 1, dogs about 0.6, cats about 0.5 of a child, grown-ups taller. The kind is guessed from the
name / file name (Cún → dog, Mèo Mun → cat) and can be set by hand in the Cảnh tab ("Chiều cao") for names that say
nothing (Lu). The picture drawn on the frame really is shorter. People whose names look like animal words without
their marks (Miu, Thơ, Bơ, Cao) stay people: a picture taller than wide is never sized as an animal."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

SETUP = '''async()=>{const a=window.__app;
 const pic=async(draw,w,h,name)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return new File([await new Promise(r=>c.toBlob(r,'image/png'))],name,{type:'image/png'})};
 const kid=(col)=>(x,w,h)=>{x.fillStyle='#f6c9a0';x.beginPath();x.arc(w/2,h*.2,w*.3,0,7);x.fill();x.fillStyle=col;x.fillRect(w*.25,h*.36,w*.5,h*.34);x.fillStyle='#456';x.fillRect(w*.28,h*.7,w*.18,h*.28);x.fillRect(w*.54,h*.7,w*.18,h*.28)};
 const quad=(col)=>(x,w,h)=>{x.fillStyle=col;x.beginPath();x.ellipse(w*.45,h*.55,w*.32,h*.2,0,0,7);x.fill();x.beginPath();x.arc(w*.78,h*.3,h*.2,0,7);x.fill();for(const lx of[.2,.35,.55,.68])x.fillRect(w*lx,h*.6,w*.07,h*.4)};
 const files=[await pic(kid('#e55'),200,420,'nam.png'),await pic(quad('#c96'),380,300,'cun.png'),await pic(quad('#432'),340,280,'meo.png'),await pic(kid('#ec3'),200,420,'lan.png')];
 await a.stickGo({text:'Nhân vật: Nam (nam), Cún, Mèo Mun, Lu\\nNam: Đi chơi thôi các bạn!\\nLan: Cẩn thận kẻo lấm hết quần áo đấy!',voice:false,fresh:true,quiet:true,bookends:false,place:'park'});
 const cs=a.P.chars;for(let i=0;i<4;i++){cs[i].sprite=await a.loadVisual(files[i]);await a.stSprite(cs[i].sprite)}a.commit();a.renderAll();return cs.map(c=>c.name+':'+a.stSizeGuess(c))}'''
# height of the non-sky pixels in a column band around character i, drawn alone at frame time 1.2 s
TALL = '''(i)=>{const a=window.__app,keep=a.P.scenes[0].bg.cast;a.P.scenes[0].bg.cast=[keep[i]];a.P.scenes[0].bg.shot='wide';a.P.scenes[0].bg.place='none';a.P.scenes[0].bg.bubble=false;a.P.scenes[0].texts=[];
 const R=a.mkR(.4),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;const x=c.getContext('2d');a.renderFrame(x,R,1.2,null,false);a.P.scenes[0].bg.cast=keep;
 const d=x.getImageData(0,0,c.width,c.height).data;const bg=[d[0],d[1],d[2]];let top=c.height,bot=0;for(let y=0;y<c.height*.95;y++)for(let X=0;X<c.width;X+=2){const k=(y*c.width+X)*4;if(Math.abs(d[k]-bg[0])+Math.abs(d[k+1]-bg[1])+Math.abs(d[k+2]-bg[2])>60){if(y<top)top=y;if(y>bot)bot=y}}return bot-top}'''

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 900}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        g = await pg.evaluate(SETUP); print('guessed', g)
        if g[:4] != ['Nam:kid', 'Cún:pet', 'Mèo Mun:cat', 'Lu:kid']: raise SystemExit('ERR kinds not guessed from names')
        # names that look like animal words once their marks are dropped stay people when the picture is a standing person
        tricky = await pg.evaluate('''()=>{const a=window.__app,cs=a.P.chars,g=(c,n)=>{const o=c.name;c.name=n;const r=a.stSizeGuess(c);c.name=o;return n+':'+r};
          return [g(cs[0],'Miu'),g(cs[0],'Thơ'),g(cs[0],'Bơ'),g(cs[0],'Cao'),g(cs[0],'Mèo Mun'),g(cs[2],'Mèo Mun'),g(cs[1],'Lu')]}''')
        print('tricky names', tricky)
        if tricky != ['Miu:kid', 'Thơ:kid', 'Bơ:kid', 'Cao:kid', 'Mèo Mun:kid', 'Mèo Mun:cat', 'Lu:pet']: raise SystemExit('ERR people with animal-like names sized as animals')
        k = await pg.evaluate("window.__app.P.chars.map(c=>window.__app.stSizeOf(c))"); print('height factors', k)
        if not (k[0] == 1 and .5 < k[1] < .7 and .4 < k[2] < k[1]): raise SystemExit('ERR height factors')
        # "Lu" is a dog too: set by hand in the Cảnh tab
        await pg.click('#tabs [data-tab="scene"]'); await pg.wait_for_timeout(300)
        lu = await pg.evaluate("window.__app.P.chars[3].id")
        await pg.select_option(f'#pp select[data-stchar="{lu}"][data-k="size"]', 'pet'); await pg.wait_for_timeout(200)
        if await pg.evaluate("window.__app.P.chars[3].size") != 'pet': raise SystemExit('ERR height not settable in the Cảnh tab')
        hs = [await pg.evaluate(TALL, i) for i in range(4)]
        if not (.5 < hs[1] / hs[0] < .72 and .38 < hs[2] / hs[0] < hs[1] / hs[0] and hs[3] < hs[0] * .75): raise SystemExit('ERR animals not drawn shorter than the child')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

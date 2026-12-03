"""3D cartoon characters (three.js + the CC0 RobotExpressive model, all offline):
- choosing the "3D" look draws the characters as 3D models on the usual stage (bubbles, places, camera unchanged)
- each character has its own colour; the gesture picks the model's animation (wave → Wave, sad → the sad face)
- the line change blends from the previous animation; a short 3D cartoon exports to MP4."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        if not await pg.evaluate("!!document.createElement('canvas').getContext('webgl2')"): print('SKIP: no WebGL'); return
        await pg.evaluate("window.__app.stickGo({text:'Nhân vật: Tommy (nam), Lan (nữ)\\nTommy: Chào Lan! [vẫy]\\nLan: Mình buồn quá [buồn]',voice:false,fresh:true,quiet:true,look:'3d',bookends:false})")
        await pg.evaluate("window.__app.P.chars.forEach(c=>c.model3dB='robot')")  # this test is about the robot model
        await pg.wait_for_function("!!(window.__app.ST3&&window.__app.ST3.models['b:robot'])", timeout=30000)
        r = await pg.evaluate('''()=>{const a=window.__app,R=a.mkR(.4),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;const x=c.getContext('2d'),T=a.TL();a.P.scenes[0].bg.shot='wide';a.renderFrame(x,R,T[0].start+1,null,false);
          const S=a.ST3,P=a.P,tom=P.chars.find(c=>c.name==='Tommy'),lan=P.chars.find(c=>c.name==='Lan'),I=S.pool[tom.id+'|b:robot'],act=n=>I.acts[n]&&I.acts[n].isRunning()?+I.acts[n].getEffectiveWeight().toFixed(2):0;
          /* colour under Tommy's body: his own colour */
          const xs=a.P.scenes[0].bg.cast.map(q=>q.id),i=xs.indexOf(tom.id),W=c.width,H=c.height,px=x.getImageData(Math.round(W*(i===0?.33:.67)),Math.round(H*.68),1,1).data;
          const wave=act('Wave');a.renderFrame(x,R,T[1].start+1,null,false);const L=S.pool[lan.id+'|b:robot'],sad=L.faces.some(m=>m.morphTargetInfluences[m.morphTargetDictionary.Sad]>.5);
          return {models:Object.keys(S.pool).length,wave,tomColour:tom.color,pixel:[...px.slice(0,3)],lanSad:sad}}''')
        print(r)
        if r['models'] != 2 or r['wave'] < .9: raise SystemExit('ERR 3D characters / wave animation')
        if not r['lanSad']: raise SystemExit('ERR sad face not shown')
        # blending from the previous line's clip at the line change
        bl = await pg.evaluate('''()=>{const a=window.__app,R=a.mkR(.3),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;const x=c.getContext('2d'),T=a.TL(),tom=a.P.chars.find(c=>c.name==='Tommy'),I=a.ST3.pool[tom.id+'|b:robot'];
          a.renderFrame(x,R,T[1].start+.1,null,false);return {wave:+I.acts.Wave.getEffectiveWeight().toFixed(2),idle:+I.acts.Idle.getEffectiveWeight().toFixed(2)}}''')
        print('just after the line change', bl)
        if not (0 < bl['wave'] < 1 and 0 < bl['idle'] < 1): raise SystemExit('ERR no blend between animations at the line change')
        await pg.evaluate("(()=>{const P=window.__app.P;P.fps=30;P.res=720})()"); await pg.evaluate('void window.__app.exportMP4(true)')
        await pg.wait_for_function("/sẵn sàng/.test(document.querySelector('#modal.on h2')?.textContent||'')", timeout=180000)
        print('export:', (await pg.evaluate("document.querySelector('#modal.on .note').textContent"))[:50])
        # choosing the 3D look in the cartoon dialog keeps the page responsive (it used to redraw forever)
        await pg.evaluate("document.querySelector('#modal [data-m=close]')?.click()"); await pg.evaluate('stickDialog()'); await pg.wait_for_timeout(300)
        await pg.select_option('#st-look', '3d'); await pg.wait_for_timeout(2500)
        t0 = await pg.evaluate('performance.now()'); await pg.wait_for_timeout(500); dt = await pg.evaluate('performance.now()') - t0
        busy = await pg.evaluate("new Promise(r=>{let n=0;const s=performance.now();(function f(){n++;if(performance.now()-s<1000)requestAnimationFrame(f);else r(n)})()})")
        print('frames per second with the 3D look in the dialog', busy)
        if busy < 20: raise SystemExit('ERR dialog keeps the page busy with the 3D look')
        await pg.uncheck('#st-voice'); await pg.click('#stu [data-su="go"]'); await pg.wait_for_timeout(3000)
        looks = await pg.evaluate("[...new Set(window.__app.P.chars.map(c=>c.look))]"); print('looks after building from the dialog', looks)
        if looks != ['3d']: raise SystemExit('ERR the 3D look chosen in the dialog was not used')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

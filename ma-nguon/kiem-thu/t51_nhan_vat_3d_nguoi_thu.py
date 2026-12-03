"""3D people and animals (Quaternius packs, CC0) and your own .glb:
- with the 3D look each character gets a fitting model: father / mother → grown-ups, grandma → the old lady, a child →
  a smaller young model, a dog → Shiba; skin, hair, shirt and trousers take the character's colours
- animals are their own size (a dog well below a grown-up) and use their own animations (a jump is a gallop jump)
- a .glb imported for a character is used (its animations found by name) and is still there after reloading the page."""
import asyncio, base64
from pathlib import Path
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

ROOT = Path(__file__).resolve().parents[2]

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        ctx = await b.new_context(viewport={'width': 1440, 'height': 1000}); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        if not await pg.evaluate("!!document.createElement('canvas').getContext('webgl2')"): print('SKIP: no WebGL'); return
        await pg.evaluate("window.__app.stickGo({text:'Nhân vật: Bố (nam), Mẹ (nữ), Bi (nam), Bà (nữ), Lu (chó)\\nBố: Đi thôi! [vẫy]\\nLu: Gâu gâu! [nhảy]\\nBà: Ừ.',voice:false,fresh:true,quiet:true,look:'3d',bookends:false,aspect:'16:9'})")
        await pg.wait_for_function("window.__app.ST3&&Object.keys(window.__app.ST3.models).length>=5", timeout=90000); await pg.wait_for_timeout(800)
        r = await pg.evaluate('''()=>{const a=window.__app,R=a.mkR(.4),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;const x=c.getContext('2d'),T=a.TL();a.renderFrame(x,R,T[1].start+.8,null,false);
          const S=a.ST3,pick=n=>{const ch=a.P.chars.find(c=>c.name===n),k=Object.keys(S.pool).find(k=>k.startsWith(ch.id+'|'));return {ch,k,I:S.pool[k]}};
          const out={};for(const n of['Bố','Mẹ','Bi','Bà','Lu']){const{k}=pick(n);out[n]=k&&k.split('|')[1]}
          const lu=pick('Lu'),run=Object.entries(lu.I.acts).filter(([n,q])=>q.isRunning()&&q.getEffectiveWeight()>.5).map(([n])=>n);
          const bo=pick('Bố'),shirt=bo.I.tint.find(t=>t[1]==='color');return {models:out,luClips:run,shirt:shirt&&'#'+shirt[0].color.getHexString(),boColour:bo.ch.color,dogH:S.models['b:shiba'].h,adultH:.88}}''')
        print(r)
        if r['models'] != {'Bố': 'b:casualM', 'Mẹ': 'b:casualF', 'Bi': 'b:casual2M', 'Bà': 'b:oldF', 'Lu': 'b:shiba'}: raise SystemExit('ERR models not chosen by character')
        if not any('jump' in c.lower() for c in r['luClips']): raise SystemExit('ERR dog jump animation')
        if r['shirt'] != r['boColour'].lower(): raise SystemExit("ERR shirt does not take the character's colour")
        if not r['dogH'] < r['adultH'] * .7: raise SystemExit('ERR dog should be much shorter than a grown-up')
        # import a .glb for Bi (the robot file stands in for any model) and keep it after reloading
        await pg.click('#scenes .sc[data-i="0"]'); await pg.click('#tabs [data-tab="scene"]'); await pg.wait_for_timeout(300)
        bi = await pg.evaluate("window.__app.P.chars.find(c=>c.name==='Bi').id")
        async with pg.expect_file_chooser() as fc: await pg.click(f'#pp [data-act="m3d-pick"][data-ch="{bi}"]')
        await (await fc.value).set_files(str(ROOT / 'mo-hinh-3d' / 'RobotExpressive.glb')); await pg.wait_for_timeout(2500)
        t = await pg.evaluate("document.querySelector('#toast')?.textContent||''"); print('import:', t[:90])
        if 'chuyển động' not in t: raise SystemExit('ERR .glb import')
        await pg.evaluate("window.__app.saveProjectNow()"); await pg.wait_for_timeout(1500)
        await pg.reload(); await pg.wait_for_timeout(3000)
        kept = await pg.evaluate("(()=>{const a=window.__app,c=a.P.chars.find(c=>c.name==='Bi');return !!(c&&c.model3d&&a.MEDIA[c.model3d]&&a.MEDIA[c.model3d].kind==='model')})()")
        print('imported model kept after reload', kept)
        if not kept: raise SystemExit('ERR imported model lost')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

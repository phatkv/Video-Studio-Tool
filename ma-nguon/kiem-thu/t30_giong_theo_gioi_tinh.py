"""Voices follow gender: a female preset gives an unknown-gender character a female voice, changing the gender select
re-picks a fitting voice, a voice picked by hand is kept, and the character library reads gender from folder/file names."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

VG = "n=>/(lolem|tuongvy|yennhi|kristin|ljspeech)/i.test(n)?'f':/(minhkhang|giahieu|joe)/i.test(n)?'m':''"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        # 1. library genders from folders / file names
        lib = await pg.evaluate('''()=>{const f=(path)=>{const x=new File([new Uint8Array(4)],path.split('/').pop(),{type:'image/png'});Object.defineProperty(x,'webkitRelativePath',{value:path});return x};
          return window.__app.clParse([f('lib/nu/Tèo/Tèo.png'),f('lib/boy/Bin/Bin.png'),f('lib/Ken_talk.png'),f('lib/Ken.png'),f('lib/Mai.png')]).map(e=>[e.name,e.gender])}''')
        print('library genders', lib); d = dict(lib)
        if d.get('Tèo') != 'f' or d.get('Bin') != 'm' or d.get('Ken') != '': raise SystemExit('ERR library gender from folder names')
        # 2. a female preset turns an unknown-gender character's automatic voice female; a hand-picked voice stays
        r = await pg.evaluate(f'''async()=>{{const a=window.__app,VG={VG};const fem=a.ST_PRESETS.find(x=>x[2].gender==='f')[0];
          a.setStPick({{'tèo':{{preset:fem}},'bơ':{{preset:fem,voice:'piper:minhkhang'}}}});
          await a.stickGo({{text:'Nhân vật: Tèo, Bơ, Tũn\\nTèo: Chào cả nhà nhé!\\nBơ: Xin chào!\\nTũn: Chào!',voice:false,fresh:true,quiet:true,aspect:'16:9',bookends:false}});
          const by=n=>a.P.chars.find(c=>c.name===n);return{{teo:[by('Tèo').gender,by('Tèo').voice,VG(by('Tèo').voice)],bo:[by('Bơ').gender,by('Bơ').voice],tun:[by('Tũn').gender,by('Tũn').voice]}}}}''')
        print('after build', r)
        if r['teo'][0] != 'f' or r['teo'][2] != 'f': raise SystemExit('ERR female preset did not give a female voice')
        if r['bo'][1] != 'piper:minhkhang': raise SystemExit('ERR hand-picked voice was replaced')
        # 3. gender select in the UI re-picks the automatic voice
        await pg.click('[data-tab="audio"]'); await pg.wait_for_timeout(300)
        i = await pg.evaluate("window.__app.P.chars.findIndex(c=>c.name==='Tũn')")
        for g in ('m', 'f'):
            await pg.select_option(f'[data-b="c{i}:gender"]', g); await pg.wait_for_timeout(300)
            v = await pg.evaluate(f"(()=>{{const VG={VG},c=window.__app.P.chars[{i}];return[c.voice,VG(c.voice)]}})()"); print('Tũn ->', g, v)
            if v[1] != g: raise SystemExit(f'ERR gender {g} did not get a {g} voice')
        # 4. hand-picked voice kept when gender changes
        await pg.select_option(f'[data-b="c{i}:voice"]', 'piper:minhkhang'); await pg.wait_for_timeout(200)
        await pg.select_option(f'[data-b="c{i}:gender"]', 'f'); await pg.select_option(f'[data-b="c{i}:gender"]', 'm'); await pg.wait_for_timeout(200)
        await pg.select_option(f'[data-b="c{i}:gender"]', 'f'); await pg.wait_for_timeout(300)
        if await pg.evaluate(f"window.__app.P.chars[{i}].voice") != 'piper:minhkhang': raise SystemExit('ERR hand-picked voice replaced on gender change')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK')
        await b.close()
asyncio.run(main())

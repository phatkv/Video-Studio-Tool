"""Changing the English default voice from the male bundled voice (joe) to the female one (kristin) after the
lines were already voiced must re-read them with the new voice: the old clip is dropped, regenerating uses kristin,
and the new clip's pitch is really higher (female) than the old one."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

JOE, KRISTIN = 'piper:en_US-joe-medium', 'piper:en_US-kristin-medium'
# median F0 of a mono buffer by autocorrelation over voiced 40 ms frames
F0 = '''(d,sr)=>{const N=Math.round(sr*.04),f=[];for(let s=0;s+N<d.length;s+=N){let e=0;for(let i=0;i<N;i++)e+=d[s+i]*d[s+i];if(e/N<1e-3)continue;
  let best=0,bl=0;for(let l=Math.floor(sr/400);l<=Math.floor(sr/70);l++){let c=0;for(let i=0;i<N-l;i++)c+=d[s+i]*d[s+i+l];if(c>best){best=c;bl=l}}if(bl)f.push(sr/bl)}
  f.sort((a,b)=>a-b);return f.length?Math.round(f[f.length>>1]):0}'''

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        state = '''()=>{const a=window.__app,s=a.P.scenes[0],m=a.MEDIA[s.voice.media];return{sel:a.P.voice.en,model:m?m.model:'',media:s.voice.media}}'''
        # 1. one English scene voiced with joe (male)
        await pg.evaluate(f'''async()=>{{const a=window.__app;a.P.scenes.splice(1);a.P.scenes[0].script='Hello everyone, welcome back to the channel. Today we test the voice.';a.P.voice.en='{JOE}';await a.genAll(true)}}''')
        r1 = await pg.evaluate(state); print('joe voiced', r1)
        if r1['model'] != 'en_US-joe-medium': raise SystemExit('ERR first voice not joe')
        f_joe = await pg.evaluate(f'''()=>{{const a=window.__app,m=a.MEDIA[a.P.scenes[0].voice.media];return({F0})(m.buf.getChannelData(0),m.buf.sampleRate)}}''')
        # 2. switch the default English voice in the UI (audio tab), as a user would
        await pg.click('[data-tab="audio"]'); await pg.wait_for_timeout(300)
        await pg.select_option('[data-b="vo:en"]', KRISTIN); await pg.wait_for_timeout(300)
        r2 = await pg.evaluate(state); print('after switch', r2)
        if r2['sel'] != KRISTIN: raise SystemExit('ERR selection not applied')
        if r2['media']: raise SystemExit('ERR stale joe clip kept after switching to kristin (the reported bug)')
        # 3. regenerate: must use kristin and sound female
        await pg.evaluate('async()=>{await window.__app.genAll(true)}')
        r3 = await pg.evaluate(state); print('regenerated', r3)
        if r3['model'] != 'en_US-kristin-medium': raise SystemExit('ERR regenerated clip not kristin')
        f_kr = await pg.evaluate(f'''()=>{{const a=window.__app,m=a.MEDIA[a.P.scenes[0].voice.media];return({F0})(m.buf.getChannelData(0),m.buf.sampleRate)}}''')
        print('median F0 Hz: joe', f_joe, 'kristin', f_kr)
        if not (f_kr > f_joe * 1.3 and f_kr > 160): raise SystemExit('ERR kristin clip does not sound female')
        # 4. a voice that still matches is kept (no needless re-read)
        await pg.select_option('[data-b="vo:en"]', KRISTIN); await pg.wait_for_timeout(200)
        if not (await pg.evaluate(state))['media']: raise SystemExit('ERR matching clip dropped')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK')
        await b.close()
asyncio.run(main())

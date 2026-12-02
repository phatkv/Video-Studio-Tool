"""The bundled en_US-ljspeech-high voice (weights stored as fp16) is the automatic English voice, runs in the
browser and sounds female; joe and kristin stay available."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

F0 = '''(d,sr)=>{const N=Math.round(sr*.04),f=[];for(let s=0;s+N<d.length;s+=N){let e=0;for(let i=0;i<N;i++)e+=d[s+i]*d[s+i];if(e/N<1e-3)continue;
  let best=0,bl=0;for(let l=Math.floor(sr/400);l<=Math.floor(sr/70);l++){let c=0;for(let i=0;i<N-l;i++)c+=d[s+i]*d[s+i+l];if(c>best){best=c;bl=l}}if(bl)f.push(sr/bl)}
  f.sort((a,b)=>a-b);return f.length?Math.round(f[f.length>>1]):0}'''

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.click('[data-tab="audio"]'); await pg.wait_for_timeout(400)
        opts = await pg.evaluate("[...document.querySelector('[data-b=\"vo:en\"]').options].map(o=>o.value).filter(v=>v.startsWith('piper:'))")
        print('English AI voices', opts)
        if opts[:1] != ['piper:en_US-ljspeech-high'] or len(opts) < 3: raise SystemExit('ERR ljspeech-high is not the first English AI voice')
        r = await pg.evaluate(f'''async()=>{{const a=window.__app;a.P.scenes.splice(1);a.P.voice.en='';a.P.scenes[0].script='Hello everyone, haha! Welcome back to the channel, today we test the new voice.';await a.genAll(true);
          const m=a.MEDIA[a.P.scenes[0].voice.media];return{{model:m&&m.model,dur:m&&m.dur,f0:m?({F0})(m.buf.getChannelData(0),m.buf.sampleRate):0}}}}''')
        print('auto English voice', r)
        if r['model'] != 'en_US-ljspeech-high': raise SystemExit('ERR automatic English voice is not ljspeech-high')
        if not (3 < r['dur'] < 12): raise SystemExit('ERR odd voice length')
        if r['f0'] < 160: raise SystemExit('ERR ljspeech-high does not sound female')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK')
        await b.close()
asyncio.run(main())

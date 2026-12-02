"""Phonemizing a whole text in one WASM instance gives exactly the same phonemes, in the same order,
as phonemizing it sentence by sentence (what the tool did before)."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

TEXTS = {'vi': ['Xin chào các bạn.', 'Hôm nay trời đẹp quá!', 'Mình đi chơi nhé?'],
         'en-us': ['Hello there.', 'This is a short test!', 'See you soon?']}

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        r = await pg.evaluate('''async T=>{const a=window.__app;await a.piperInit();const out={};
          for(const[v,parts]of Object.entries(T)){const one=[];let t=performance.now();for(const x of parts)one.push(...await a.phonemize(x,v));const ms1=performance.now()-t;
            t=performance.now();const all=await a.phonemizeAll(parts,v);const ms2=performance.now()-t;
            out[v]={same:JSON.stringify(one)===JSON.stringify(all),n:all.length,ms1:Math.round(ms1),ms2:Math.round(ms2)}}return out}''', TEXTS)
        print(r, errs[:2])
        for v, x in r.items():
            if not x['same'] or x['n'] < 3: raise SystemExit(f'ERR batched phonemes differ for {v}')
        await b.close()
asyncio.run(main())

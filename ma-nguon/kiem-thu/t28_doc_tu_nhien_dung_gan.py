"""Natural reading: laughs, hesitations, chat shorthand, emoji and symbols are normalized before the voice reads them
(English and Vietnamese); a conversation's cast stands grouped near the centre; screenshots of 2 and 3 characters."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, OUT, launch_kw, prep

CASES = [('Hahaha that is so funny 😂!!!', 0, 'ha ha ha! that is so funny ha ha!'),
         ('LOL, omg btw it costs $5 & 20% off', 0, 'ha ha! oh my god by the way it costs 5 dollars and 20 percent off'),
         ('Hmmm... uh, maybe w/ you?', 0, 'hmm, uh, maybe with you?'),
         ('Hihi, em cảm ơn ạ!!', 1, 'hì hì! em cảm ơn ạ!'),
         ('kkk buồn cười thật', 1, 'ha ha! buồn cười thật')]

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        for t, vi, want in CASES:
            got = await pg.evaluate('([t,v])=>window.__app.prepText(t,!!v)', [t, vi]); print(repr(t), '->', repr(got))
            if got != want: raise SystemExit(f'ERR expected {want!r}')
        for n, script in ((2, 'Nhân vật: Nam (nam), Lan (nữ)\\nNam: Chào Lan!\\nLan: Haha, chào Nam!'),
                          (3, 'Nhân vật: Nam (nam), Lan (nữ), Bi (nam)\\nNam: Chào cả nhà!\\nLan: Hihi chào!\\nBi: Xin chào!')):
            xs = await pg.evaluate(f'''async()=>{{const a=window.__app;await a.stickGo({{text:'{script}',voice:false,fresh:true,quiet:true,aspect:'16:9',bookends:false}});
              const s=a.P.scenes[1],m=a.stBlocking().get(s);a.seek(a.TL()[1].start+1.5);return Object.values(m).map(v=>v[1])}}''')
            print(n, 'characters at', xs)
            if max(xs) - min(xs) > (.36 if n == 2 else .6): raise SystemExit('ERR cast spread too wide')
            await pg.wait_for_timeout(800); await pg.locator('canvas').first.screenshot(path=str(OUT / f't28-{n}-nhan-vat.png'))
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK')
        await b.close()
asyncio.run(main())

"""Moves inside a scene and listener reactions: "[chạy tới Nam]" runs next to Nam and stays there, "(Bi bỏ đi)" walks
off stage, "[vào từ phải]" keeps a late character off stage until it enters from the right, a funny line makes the
listeners laugh after the speaker has started, a question makes them think. Frames are saved for a visual check."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, OUT, launch_kw, prep

SCRIPT = '\\n'.join(['Nhân vật: Nam (nam), Lan (nữ), Bi (nam), Mai (nữ)', 'Nam: Chào Lan!', 'Bi: Chờ mình với! [chạy tới Nam]',
                     'Nam: Hôm qua mình ngã vào bùn, haha!', '(Bi bỏ đi)', 'Mai: Mọi người ơi! [vào từ phải]', 'Lan: Bạn đi đâu đấy?'])

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        r = await pg.evaluate(f'''async()=>{{const a=window.__app;await a.stickGo({{text:'{SCRIPT}',voice:false,fresh:true,quiet:true,aspect:'16:9',bookends:false}});
          const P=a.P,BL=a.stBlocking(),nm=id=>P.chars.find(c=>c.id===id).name,R=x=>Math.round(x*100)/100;
          return P.scenes.map(s=>{{const m=BL.get(s)||{{}},o={{who:s.bg.who?nm(s.bg.who):'-',mv:{{}},pos:{{}},react:(a.stReactOf(s)||{{}}).act||''}};for(const c of s.bg.cast){{if(c.mv)o.mv[nm(c.id)]=c.mv.kind+(c.mv.run?'/run':'')}}for(const id in m)o.pos[nm(id)]=m[id].map(R);return o}})}}''')
        for i, x in enumerate(r): print(i, x)
        nam, bi1, others = r[1]['pos']['Nam'][1], r[1]['pos']['Bi'], [r[1]['pos'][n][1] for n in ('Nam', 'Lan')]
        if r[1]['mv'].get('Bi') != 'to/run': raise SystemExit('ERR [chạy tới Nam] not parsed')
        if not (abs(bi1[1] - nam) <= .3 and abs(bi1[0] - bi1[1]) > .1): raise SystemExit('ERR Bi did not move next to Nam')
        line = sorted([(r[1]['pos'][n][1], n) for n in ('Nam', 'Lan', 'Bi')])
        if abs([n for _, n in line].index('Bi') - [n for _, n in line].index('Nam')) != 1: raise SystemExit('ERR Bi is not beside Nam')
        if min(b[0] - a[0] for a, b in zip(line, line[1:])) < .2: raise SystemExit('ERR characters crowd on top of each other')
        if r[2]['pos']['Bi'] != [bi1[1], bi1[1]]: raise SystemExit('ERR Bi did not stay where he arrived')
        bi = r[3]['pos']['Bi']
        if r[3]['mv'].get('Bi') != 'out' or not (bi[1] < 0 or bi[1] > 1): raise SystemExit('ERR (Bi bỏ đi) did not walk off stage')
        if not all(x['pos']['Mai'][1] > 1 for x in r[:4]): raise SystemExit('ERR Mai visible before her entrance')
        mai = r[4]['pos']['Mai']
        if not (mai[0] > 1 and 0 < mai[1] < 1): raise SystemExit('ERR Mai did not enter from the right')
        if r[2]['react'] != 'laugh' or r[5]['react'] != 'think': raise SystemExit('ERR listener reactions')
        # frames: Lan mid-run, listeners laughing late in the joke
        for k, t in ((1, .6), (2, 2.2), (4, .8)):
            await pg.evaluate(f'(()=>{{const a=window.__app;a.seek(a.TL()[{k}].start+{t})}})()'); await pg.wait_for_timeout(500)
            await pg.locator('#cv').screenshot(path=str(OUT / f't31-canh{k}.png'))
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK')
        await b.close()
asyncio.run(main())

"""In a conversation the cast stays put: nobody walks back and forth (and so turns away) between lines, and a word
like "chạy"/"nhảy" in a spoken line does not make the speaker run or jump; an explicit [tag] still does."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

SCRIPT = 'Nhân vật: Nam (nam), Lan (nữ)\\nNam: Chào Lan, hôm nay bạn khoẻ không?\\nLan: Mình khoẻ, mình vừa chạy bộ xong.\\nNam: Hay quá, mai mình nhảy dây với bạn nhé.\\nLan: Được thôi!\\nNam: Đi nào! [chạy]'

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        r = await pg.evaluate(f'''async()=>{{const a=window.__app;await a.stickGo({{text:'{SCRIPT}',voice:false,fresh:true,quiet:true,aspect:'16:9',bookends:false}});
          const P=a.P,BL=a.stBlocking(),name=id=>P.chars.find(c=>c.id===id).name;
          return P.scenes.filter(s=>s.bg.type==='stick'&&s.bg.who).map(s=>{{const m=BL.get(s)||{{}},o={{who:name(s.bg.who),act:(s.bg.cast.find(c=>c.id===s.bg.who)||{{}}).act,pos:{{}}}};for(const id in m)o.pos[name(id)]=m[id].map(v=>Math.round(v*1000)/1000);return o}})}}''')
        for x in r: print(x)
        if len(r) < 5: raise SystemExit('ERR expected 5 dialogue scenes')
        for x in r:
            for n, (fr, to) in x['pos'].items():
                if abs(fr - to) > 1e-6: raise SystemExit(f'ERR {n} moves during a line ({fr}->{to})')
        for n in r[0]['pos']:
            if len({tuple(x['pos'][n]) for x in r}) != 1: raise SystemExit(f'ERR {n} changes spot between lines')
        if r[1]['act'] == 'run' or r[2]['act'] in ('jump', 'dance'): raise SystemExit('ERR speaker runs/jumps because of a word in the line')
        if r[4]['act'] != 'run': raise SystemExit('ERR explicit [chạy] tag ignored')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK')
        await b.close()
asyncio.run(main())

"""A story prompt written for AI video tools (markdown sections, **Duration:**-style details, a character section,
scene headings with timecodes, prose with quoted dialogue, an ending card, production notes) builds a proper cartoon:
- details and production notes are left out (no character called "Duration", nothing about ukulele / 1080p read out)
- the cast is Tommy (boy), Bunny (a rabbit), Mom (woman); it used to crash with more than six "speakers"
- each quoted line is said by the right one ("Tommy smiles and says:" / "He hugs the cake…" before it)
- "Narrator:" + a quote is narration, the quoted words after "Show … text:" are a big title card
- each scene shows only who is in it (no Mom in the bunny's scene), the ending is in English."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep, FIX

B = '''(t)=>{const a=window.__app,r=a.stickBuild(t,{look:'cute'}),nm=id=>(r.chars.find(c=>c.id===id)||{}).name||'';
 return{chars:r.chars.map(c=>c.name+'/'+(c.species||c.gender||'')),scenes:r.scenes.map(s=>({who:nm(s.bg.who),cast:(s.bg.cast||[]).map(c=>nm(c.id)),text:s.script||'',card:s.bg.card||'',end:s.bg.ending||'',title:s.bg.title||''}))}}'''

def check(c, m):
    if not c: raise SystemExit('ERR ' + m)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        r = await pg.evaluate(B, (FIX / 'kich-ban-ai-tieng-anh.md').read_text()); S = r['scenes']; print('cast', r['chars'])
        check(r['chars'] == ['Tommy/m', 'Bunny/bunny', 'Mom/f'], 'cast from the character section')
        said = {s['text'][:22]: s['who'] for s in S if s['text']}; print('lines', said)
        for line, who in (('Wow! My favorite cake!', 'Tommy'), ('No! This is MY cake!', 'Tommy'), ('Tommy, do you know som', 'Mom'), ('Would you like some ca', 'Tommy'), ('Thank you, Bunny!', 'Tommy'), ('Sharing is caring!', 'Tommy'), ('Little acts of kindnes', '')):
            check(said.get(line[:22]) == who, f'"{line}" should be said by {who or "the narrator"}, got {said.get(line[:22])!r}')
        alltext = ' '.join(s['text'] for s in S)
        check(not any(w in alltext for w in ('Duration', 'Genre', 'ukulele', '1080p', 'Pixar')), 'details / production notes read out')
        check(any('BE KIND' in s['card'] for s in S), 'ending message not shown as a title card')
        check(S[0]['title'].startswith('THE LITTLE CAKE') and S[-1]['end'] == 'See you next time, kids!', 'title / English ending')
        no_line = next(s for s in S if s['text'].startswith('No! This'))
        check('Mom' not in no_line['cast'] and 'Bunny' in no_line['cast'], 'scene 2 should show Tommy and Bunny only')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

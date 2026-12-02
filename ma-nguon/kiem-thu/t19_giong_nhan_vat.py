"""Per-character voices: many Piper voices imported at once from the cast table, a voice chosen for one
character is used for that character's lines, characters left on the default keep the automatic choice."""
import asyncio, os, glob
from pathlib import Path
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep
DIRS = [d for d in os.environ.get('GIONG_NHIEU', '').split(':') if d]

async def main():
    files = [f for d in DIRS for f in glob.glob(os.path.join(d, '*.onnx')) + glob.glob(os.path.join(d, '*.onnx.json'))]
    if len({Path(f).name.split('.')[0] for f in files}) < 2:
        print('BỎ QUA: cần ít nhất 2 giọng Piper (GIONG_NHIEU=thư_mục1:thư_mục2)'); return
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); pg.on('pageerror', lambda e: print('PAGEERR', e))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.select_option('#vtype', 'cast'); await pg.wait_for_timeout(300)
        await pg.fill('#st-txt', 'Nhân vật: Nam (nam), Lan (nữ), Bi (nam)\nNam: Chào cả nhà!\nLan: Xin chào!\nBi: Mình là Bi!')
        await pg.click('[data-m="st-cast"]'); await pg.wait_for_timeout(300)
        async with pg.expect_file_chooser() as fc: await pg.click('[data-m="st-vadd"]')
        await (await fc.value).set_files(files); await pg.wait_for_function("""(()=>{const s=document.querySelector('#st-cast [data-stp=lan] [data-k=voice]');return s&&[...s.options].filter(o=>o.value.startsWith('piper:')).length>=2})()""", timeout=180000)
        opts = await pg.evaluate("[...document.querySelector('#st-cast [data-stp=lan] [data-k=voice]').options].map(o=>o.value)")
        print('voice options', opts)
        piper = [o for o in opts if o.startswith('piper:')]
        if len(piper) < 2: raise SystemExit('ERR imported voices missing from the cast table')
        chosen = piper[-1]
        await pg.select_option('#st-cast [data-stp="lan"] [data-k=voice]', chosen)
        await pg.select_option('#st-cast [data-stp="lan"] [data-k=rate]', '1.2')
        await pg.check('#st-voice'); await pg.click('[data-m="sk-go"]'); await pg.wait_for_function("!document.querySelector('#modal.on')", timeout=300000); await pg.wait_for_timeout(500)
        r = await pg.evaluate('''()=>{const a=window.__app,P=a.P,by=n=>P.chars.find(c=>c.name===n);return {lan:by('Lan').voice,rate:by('Lan').rate,nam:by('Nam').voice,bi:by('Bi').voice,voiced:P.scenes.filter(s=>a.MEDIA[s.voice.media]).length,
          lanScene:(()=>{const s=P.scenes.find(s=>s.speaker===by('Lan').id);return s&&a.MEDIA[s.voice.media]?a.MEDIA[s.voice.media].name||'':''})()}}''')
        print('after build', r)
        if r['lan'] != chosen or r['rate'] != 1.2: raise SystemExit('ERR chosen voice / speed not applied')
        if not r['nam'] or not r['bi']: raise SystemExit('ERR characters left on default got no voice')
        if r['voiced'] < 3: raise SystemExit('ERR lines were not voiced')
        await b.close()
asyncio.run(main())

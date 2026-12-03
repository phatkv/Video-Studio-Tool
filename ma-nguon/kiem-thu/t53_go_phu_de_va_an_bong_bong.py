"""Removing auto captions ("Thêm phụ đề tự động rồi mà không xoá được") and showing/hiding speech bubbles in
every scene at once ("tương tự ẩn hiện bubble"): the buttons appear, remove only the 'cap' layers and word
timings (other text stays), and the bubble buttons skip the title and ending cards."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.evaluate("window.__app.stickGo({text:'Nhân vật: Nam (nam), Lan (nữ)\\nNam: Chào Lan!\\nLan: Chào Nam!\\nNam: Đi chơi nhé!',voice:false,fresh:true,quiet:true})")
        await pg.wait_for_timeout(600)
        # fake what captionScene leaves behind on two scenes, plus one ordinary text layer
        await pg.evaluate('''()=>{const a=window.__app,S=a.P.scenes.filter(s=>!s.bg.title&&s.bg.ending==null);[S[0],S[1]].forEach(s=>{s.texts.push(a.newText({text:'phụ đề',role:'cap'}));s.voice.words=[{w:'x',a:0,b:.2}];s.voice.wordsFor='m'});S[0].texts.push(a.newText({text:'giữ lại'}));a.renderAll()}''')
        # per-scene button in the voice tab
        idx = await pg.evaluate("window.__app.P.scenes.findIndex(s=>s.texts.some(t=>t.role==='cap'))")
        await pg.click(f'#scenes .sc[data-i="{idx}"]'); await pg.click('#tabs [data-tab="scene"]'); await pg.wait_for_timeout(200)
        await pg.click('[data-act="asr-del"]'); await pg.wait_for_timeout(200)
        r = await pg.evaluate(f"(()=>{{const s=window.__app.P.scenes[{idx}];return [s.texts.filter(t=>t.role==='cap').length,s.texts.some(t=>t.text==='giữ lại'),!!s.voice.words]}})()")
        print('after removing in one scene', r)
        if r != [0, True, False]: raise SystemExit('ERR per-scene removal')
        # all scenes, from the auto-caption group in the voice & music tab
        await pg.click('#tabs [data-tab="audio"]'); await pg.wait_for_timeout(200)
        await pg.click('[data-act="asr-del-all"]'); await pg.wait_for_timeout(200)
        left = await pg.evaluate("window.__app.P.scenes.filter(s=>s.texts.some(t=>t.role==='cap')||s.voice.words).length")
        print('scenes still with captions', left)
        if left: raise SystemExit('ERR remove-all left captions')
        if await pg.locator('[data-act="asr-del-all"]').count(): raise SystemExit('ERR remove-all button should go once nothing is left')
        # bubbles: hide everywhere, then show again; title/ending cards untouched
        await pg.click(f'#scenes .sc[data-i="{idx}"]'); await pg.click('#tabs [data-tab="scene"]')
        await pg.wait_for_timeout(200)
        await pg.click('[data-act="bub-all"][data-on="0"]'); await pg.wait_for_timeout(200)
        st = await pg.evaluate("window.__app.P.scenes.map(s=>(s.bg.title?'T':s.bg.ending!=null?'E':'S')+(s.bg.bubble!==false?1:0)).join(' ')")
        print('hidden', st)
        if any(x == 'S1' for x in st.split()): raise SystemExit('ERR a talking scene still shows a bubble')
        await pg.click('[data-act="bub-all"][data-on="1"]'); await pg.wait_for_timeout(200)
        st2 = await pg.evaluate("window.__app.P.scenes.map(s=>(s.bg.title?'T':s.bg.ending!=null?'E':'S')+(s.bg.bubble!==false?1:0)).join(' ')")
        print('shown', st2)
        if any(x == 'S0' for x in st2.split()) or 'T1' in st2: raise SystemExit('ERR show-all wrong')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

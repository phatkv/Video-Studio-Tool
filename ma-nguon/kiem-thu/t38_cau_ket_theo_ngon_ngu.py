"""The closing card of a cartoon follows the language of the dialogue (user report: an English video ended with
"Hẹn gặp lại các bé"), and only talks to "các bé" / "kids" when the characters are drawn in the cute style for children; the words can be changed afterwards in the Cảnh tab."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

END = '''([text,look])=>{const r=window.__app.stickBuild(text,{look});return r.scenes[r.scenes.length-1].bg.ending||''}'''
CASES = [
    ('Characters: Tom (boy), Anna (girl)\nTom: Hello Anna! How are you?\nAnna: I am great, thanks!', 'cute', 'See you next time, kids!'),
    ('Characters: Tom (boy), Anna (girl)\nTom: Hello Anna! How are you?\nAnna: I am great, thanks!', 'cartoon', 'See you next time!'),
    ('Nhân vật: Nam (nam), Lan (nữ)\nNam: Chào Lan! Lâu quá không gặp!\nLan: Ồ, Nam! Dạo này cậu đi đâu vậy?', 'cute', 'Hẹn gặp lại các bé!'),
    ('Nhân vật: Nam (nam), Lan (nữ)\nNam: Chào Lan! Lâu quá không gặp!\nLan: Ồ, Nam! Dạo này cậu đi đâu vậy?', 'cartoon', 'Hẹn gặp lại nhé!'),
]

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        for text, look, want in CASES:
            got = await pg.evaluate(END, [text, look]); print(look, '→', got)
            if got != want: raise SystemExit(f'ERR closing line: got {got!r}, want {want!r}')
        # the closing words can be changed afterwards in the Cảnh tab
        await pg.evaluate("window.__app.stickGo({text:'Characters: Tom (boy)\\nTom: Bye bye!',voice:false,fresh:true,quiet:true})"); await pg.wait_for_timeout(500)
        last = await pg.evaluate('window.__app.P.scenes.length-1'); await pg.click(f'#scenes .sc[data-i="{last}"]'); await pg.click('#tabs [data-tab="scene"]')
        await pg.fill('#pp [data-b="b:ending"]', 'The end!'); await pg.press('#pp [data-b="b:ending"]', 'Tab')
        got = await pg.evaluate('window.__app.P.scenes[window.__app.P.scenes.length-1].bg.ending'); print('edited closing line', got)
        if got != 'The end!': raise SystemExit('ERR closing line not editable')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

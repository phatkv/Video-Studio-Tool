"""Scripts written the usual way are understood (user report: a script pasted in was not recognised and the pictures did
not follow it). An AI-chat style script — markdown, a cast list with descriptions, scene headings, "Lời dẫn:",
names in capitals, feelings in brackets — is built so that: the cast is right (the dog is a dog, the narrator is not a
character), each scene heading changes the place, each scene shows only who is in it, the right person speaks every
line and feelings become gestures. Same for an English screenplay-style script, and when pasted into the cartoon
dialog (it becomes line rows, with "Đổi bối cảnh" rows for the scene headings)."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

VI = """TIÊU ĐỀ: Nam và chú chó Vàng

NHÂN VẬT:
- Nam: cậu bé 6 tuổi, hiếu động
- Vàng: chú chó lông vàng của Nam
- Mẹ: mẹ của Nam, hiền lành

CẢNH 1 – Công viên, buổi chiều
(Nam chạy trên bãi cỏ, Vàng chạy theo sau)
**Nam** (vui vẻ): Vàng ơi, bắt bóng nào!
**Vàng**: Gâu gâu!
Nam ném quả bóng thật xa.

CẢNH 2 – Bờ hồ
**Nam** (lo lắng): Ôi, bóng rơi xuống hồ rồi!
**Vàng** (nhảy xuống nước): Gâu!
Lời dẫn: Vàng bơi ra lấy bóng về cho Nam.

CẢNH 3 – Trong nhà, buổi tối
**Mẹ**: Cẩn thận không lấm hết quần áo đấy, Nam!
**Nam** (cười): Dạ, con xin lỗi mẹ ạ!
**Mẹ** (ôm Nam): Thôi đi tắm rồi ăn cơm nào.
"""
EN = """Title: Tom's Lost Kite

Characters:
- Tom: a 7-year-old boy
- Max: Tom's puppy

SCENE 1 - PARK - DAY
TOM (excited): Look, Max! My kite is flying so high!
MAX: Woof woof!
NARRATOR: Suddenly, the wind blew much harder.

SCENE 2 - INT. BEDROOM - NIGHT
TOM (sad): I miss my kite.
"""
BUILD = '''(t)=>{const a=window.__app,r=a.stickBuild(t,{look:'cute',bookends:false}),nm=id=>(r.chars.find(c=>c.id===id)||{}).name||'';
 return{chars:r.chars.map(c=>c.name+'/'+(c.species||c.gender||'')),scenes:r.scenes.map(s=>({place:s.bg.place,who:nm(s.bg.who),cast:(s.bg.cast||[]).map(c=>nm(c.id)).join('+'),act:((s.bg.cast||[]).find(c=>c.id===s.bg.who)||{}).act||'',text:s.script}))}}'''

def check(cond, msg):
    if not cond: raise SystemExit('ERR ' + msg)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1440, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        r = await pg.evaluate(BUILD, VI); S = r['scenes']; print('VI cast', r['chars'])
        for s in S: print('  ', s['place'], s['cast'], '·', s['who'] or '(narration)', s['act'], '·', s['text'][:40])
        check(r['chars'] == ['Nam/m', 'Vàng/dog', 'Mẹ/f'], 'cast list not read (names, gender, the dog)')
        check(not any('NHÂN VẬT' in s['text'] or 'CẢNH' in s['text'] or '**' in s['text'] or 'cậu bé 6 tuổi' in s['text'] for s in S), 'headings / cast list / markdown read aloud')
        lake = next(s for s in S if 'hồ rồi' in s['text']); home = next(s for s in S if 'Cẩn thận' in s['text'])
        check(S[0]['place'] == 'park' and lake['place'] == 'park' and home['place'] == 'home', 'scene headings do not change the place')
        check('Mẹ' not in S[0]['cast'] and 'Vàng' not in home['cast'], 'scenes show people who are not in them')
        check(home['who'] == 'Mẹ' and S[1]['who'] == 'Nam' and S[1]['act'] == 'cheer', 'speaker / feeling (vui vẻ → cheer) wrong')
        check(any(s['text'].startswith('Vàng bơi') and not s['who'] for s in S), '"Lời dẫn:" should be narration')
        r = await pg.evaluate(BUILD, EN); S = r['scenes']; print('EN cast', r['chars'])
        for s in S: print('  ', s['place'], s['cast'], '·', s['who'] or '(narration)', s['act'], '·', s['text'][:40])
        check(r['chars'] == ['Tom/m', 'Max/dog'], 'English cast list')
        check(S[0]['place'] == 'park' and S[-1]['place'] == 'home' and S[0]['who'] == 'Tom' and S[0]['act'] == 'cheer' and S[-1]['act'] == 'sad', 'English screenplay headings / feelings')
        check(any(s['text'].startswith('Suddenly') and not s['who'] for s in S), 'NARRATOR: should be narration')
        # gesture words count only as whole words ("rồi" is not "ồ", "lập tức" is not "tức", "dạy" is not "dạ")
        G = await pg.evaluate('''()=>{const f=window.__app.stAct;return {roi:f('Thôi đi tắm rồi ăn cơm nào.'),toi:f('Tối nay mình xem phim nhé'),o:f('Ồ, đẹp quá!'),u:f('Ừ, thích thật.'),day:f('Cô dạy con bài này nhé'),lap:f('Con làm lập tức đây'),tuc:f('Tức quá đi mất!'),khong:f('Không được chạm vào đâu')}}''')
        print('gestures', G)
        check(G['roi'] != 'surprise' and G['toi'] != 'surprise' and G['o'] == 'surprise' and G['u'] == 'nod' and G['day'] != 'nod' and G['lap'] != 'angry' and G['tuc'] == 'angry' and G['khong'] != 'nod', 'gesture words matched inside other words')
        # pasted into the cartoon dialog
        await pg.evaluate('stickDialog()'); await pg.click('#stu [data-su="reset"]') if False else None
        await pg.click('#stu [data-su="mode"]'); await pg.fill('#st-txt', VI); await pg.click('#stu [data-su="mode"]'); await pg.wait_for_timeout(300)
        d = await pg.evaluate("({cast:window.__app.STU.cast.map(c=>c.name+'='+c.preset),rows:window.__app.STU.rows.map(r=>r.who)})"); print('dialog', d)
        check('Vàng=dog' in d['cast'] and d['rows'].count('_p') >= 2 and 'Lời dẫn' not in d['rows'], 'pasted script not understood by the dialog')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

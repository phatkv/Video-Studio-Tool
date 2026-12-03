"""Speech bubble styles (user: "cho chọn mẫu bubble khác nhau", "các bubble dễ thương cute"): round, cloud, shout
burst, comic, pill, dark and the cute ones — bunny ears, cat ears, hearts, sparkles, sticker — or "Tự chọn theo lời"
(the word being read can be coloured in a chosen colour or not at all — never underlined — and the
bubble font can be chosen) (cloud when thinking or trailing off, burst when shouting, hearts for loving words, sparkles for ordinary lines when
the speaker is drawn in the cute style, round otherwise):
- the automatic choice follows the line
- picking a style in the cartoon dialog gives every scene that style; the Cảnh tab changes one scene and
  "Áp dụng cho mọi cảnh" copies it to all
- each style really draws differently (the pixels behind the words differ; the dark one has light words)."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

DRAW = '''(sty)=>{const c=document.createElement('canvas');c.width=540;c.height=960;const x=c.getContext('2d');x.fillStyle='#88ccee';x.fillRect(0,0,540,960);
 stBubble(x,'Chào Lan! Đi chơi nhé!',200,600,540,960,1,false,1,0,sty);const d=x.getImageData(0,0,540,960).data;let s=0,n=0,lum=0;for(let i=0;i<d.length;i+=4*7){if(Math.abs(d[i]-0x88)+Math.abs(d[i+1]-0xcc)+Math.abs(d[i+2]-0xee)>30){s+=d[i]*3+d[i+1]*5+d[i+2]*7;n++;lum+=d[i]+d[i+1]+d[i+2]}}return [n,Math.round(s/Math.max(1,n)),Math.round(lum/Math.max(1,n))]}'''

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1440, 'height': 1000}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        auto = await pg.evaluate('''()=>[stBubbleStyle('auto','Chào bạn!',false),stBubbleStyle('auto','Hôm nay đi đâu nhỉ',true),stBubbleStyle('auto','Để mình xem…',false),
          stBubbleStyle('auto','CỨU VỚI!!',false),stBubbleStyle('auto','Nhanh lên!! Muộn rồi',false),stBubbleStyle('auto','help me',false),stBubbleStyle('comic','Hmm…',true),stBubbleStyle('auto','Mẹ ơi con yêu mẹ lắm',false),stBubbleStyle('autocute','Chào bạn!',false),stBubbleStyle('autocute','CỨU VỚI!!',false)]''')
        print('automatic', auto)
        if auto != ['round', 'cloud', 'cloud', 'shout', 'shout', 'shout', 'comic', 'heart', 'sparkle', 'shout']: raise SystemExit('ERR automatic bubble choice')
        looks = {s: await pg.evaluate(DRAW, s) for s in ['round', 'cloud', 'shout', 'comic', 'pill', 'dark', 'bunny', 'cat', 'heart', 'sparkle', 'sticker']}; print('drawn', looks)
        if len({tuple(v) for v in looks.values()}) != 11: raise SystemExit('ERR two styles draw the same')
        if not (looks['dark'][2] < looks['round'][2] and looks['shout'][1] != looks['round'][1]): raise SystemExit('ERR dark / shout colours')
        # dialog: pick "Đám mây" → every scene
        await pg.evaluate('stickDialog()'); await pg.wait_for_timeout(300)
        await pg.click('#stu [data-su="bst"][data-v="cloud"]'); await pg.click('#stu [data-su="bhl"][data-v="#1e88e5"]'); await pg.select_option('#st-bfont', 'Mali'); await pg.uncheck('#st-voice'); await pg.click('#stu [data-su="go"]'); await pg.wait_for_timeout(2500)
        st = await pg.evaluate("[...new Set(window.__app.P.scenes.filter(s=>s.bg.type==='stick'&&s.bg.bubble!==false).map(s=>s.bg.bstyle))]"); print('built with', st)
        if st != ['cloud']: raise SystemExit('ERR dialog bubble style not used')
        hf = await pg.evaluate("[...new Set(window.__app.P.scenes.filter(s=>s.bg.type==='stick'&&s.bg.bubble!==false).map(s=>s.bg.bhl+'/'+s.bg.bfont))]"); print('highlight/font', hf)
        if hf != ['#1e88e5/Mali']: raise SystemExit('ERR highlight colour / font from the dialog not used')
        # Cảnh tab: one scene, then all
        await pg.click('#scenes .sc[data-i="1"]'); await pg.click('#tabs [data-tab="scene"]'); await pg.wait_for_timeout(300)
        await pg.select_option('#pp select[data-b="b:bstyle"]', 'shout'); await pg.select_option('#pp select[data-b="b:bhl"]', 'none'); await pg.select_option('#pp select[data-b="b:bfont"]', 'Baloo 2'); await pg.wait_for_timeout(200)
        one = await pg.evaluate("window.__app.P.scenes.map(s=>s.bg.bstyle).filter(x=>x==='shout').length")
        await pg.click('#pp [data-act="bst-all"]'); await pg.wait_for_timeout(200)
        allx = await pg.evaluate("[...new Set(window.__app.P.scenes.filter(s=>s.bg.type==='stick'&&s.bg.bubble!==false).map(s=>s.bg.bstyle))]"); print('one scene', one, '→ all', allx)
        if one != 1 or allx != ['shout']: raise SystemExit('ERR Cảnh tab bubble style')
        hf = await pg.evaluate("[...new Set(window.__app.P.scenes.filter(s=>s.bg.type==='stick'&&s.bg.bubble!==false).map(s=>s.bg.bhl+'/'+s.bg.bfont))]"); print('copied to all', hf)
        if hf != ['none/Baloo 2']: raise SystemExit('ERR highlight / font not copied to every scene')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

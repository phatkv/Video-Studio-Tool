"""Character animation (cartoon or stick): script → scenes with cast, speaker, actions from [tags] and keywords, place from
keywords, narration and stage directions, figures move over time, panel action change, export."""
import asyncio, base64
from playwright.async_api import async_playwright
from chung import URL, OUT, launch_kw, prep
SCRIPT = """Nhân vật: Minh (nam), Hoa (nữ), Tí
Bối cảnh: lớp học
Minh: Xin chào cả lớp!
Hoa [chạy]: Đợi mình với!
Tí: Haha, buồn cười quá
Cả lớp cùng nhìn lên bảng.
(Minh nhảy lên)
Hoa: Hmm, bài này khó nhỉ?"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); pg.on('pageerror', lambda e: print('PAGEERR', e))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.select_option('#vtype', 'stick'); await pg.wait_for_timeout(300)
        await pg.fill('#st-txt', SCRIPT); await pg.uncheck('#st-voice')
        await pg.click('[data-m="stl-go"]'); await pg.wait_for_function("!document.querySelector('#modal.on')", timeout=60000); await pg.wait_for_timeout(300)
        lg = await pg.evaluate("window.__app.P.scenes.every(s=>s.bg.legacy===1)&&window.__app.P.chars.every(c=>c.look==='stick')")
        if not lg: raise SystemExit('ERR classic stick scenes should stay classic')
        r = await pg.evaluate('''()=>{const a=window.__app,P=a.P,nm=id=>(P.chars.find(c=>c.id===id)||{}).name||'';return {chars:P.chars.map(c=>c.name+':'+c.acc).join(','),sc:P.scenes.map(s=>({who:nm(s.bg.who),acts:s.bg.cast.map(c=>nm(c.id)+'='+c.act).join(' '),place:s.bg.place,text:s.script}))}}''')
        for x in r['sc']: print(x)
        sc = r['sc']
        exp = [('Minh', 'Minh=wave'), ('Hoa', 'Hoa=run'), ('Tí', 'Tí=laugh'), ('', ''), ('', 'Minh=jump'), ('Hoa', 'Hoa=think')]
        for (w, a), x in zip(exp, sc):
            if x['who'] != w or (a and a not in x['acts']): raise SystemExit(f'ERR scene {x}')
        if len(sc) != 6 or any(x['place'] != 'school' for x in sc) or sc[4]['text'] != '': raise SystemExit('ERR scenes / place / stage direction')
        # figures move: two frames of the run scene differ a lot
        d = await pg.evaluate('''()=>{const a=window.__app,tl=a.TL()[1],R=a.mkR(.25),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;const x=c.getContext('2d');
          a.renderFrame(x,R,tl.start+.2,null,false);const A=x.getImageData(0,0,c.width,c.height).data.slice();a.renderFrame(x,R,tl.start+.9,null,false);const B=x.getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<A.length;i+=4)if(Math.abs(A[i]-B[i])>60)n++;
          const o=[];for(const t of[.3,.6])for(const k of[0,1,2,5]){const s=a.TL()[k];a.renderFrame(x,R,s.start+(s.end-s.start)*t,null,false);o.push(c.toDataURL('image/jpeg',.8))}return {n,o}}''')
        print('pixels changed while running in', d['n'])
        for i, u in enumerate(d['o']): (OUT / f'nguoi-que-{i}.jpg').write_bytes(base64.b64decode(u.split(',')[1]))
        if d['n'] < 200: raise SystemExit('ERR figures do not move')
        # panel: change an action
        await pg.evaluate("()=>window.__app.renderAll()"); await pg.click('[data-tab="scene"]'); await pg.wait_for_timeout(300)
        await pg.select_option('[data-stact="0"]', 'dance'); act = await pg.evaluate("window.__app.P.scenes[0].bg.cast[0].act")
        if act != 'dance': raise SystemExit('ERR panel action')
        # ready-made scripts and random scripts all parse into scenes with a cast and a set
        r4 = await pg.evaluate('''()=>{const a=window.__app;const out=[];for(const t of a.ST_TEMPLATES){const d=a.stParse(t[2]);out.push(d.lines.length)}for(let k=1;k<=5;k++){const d=a.stParse(a.stRandomScript(k));out.push(d.lines.length)}return {n:out,looks:a.P.chars.map(c=>[c.look,c.hair,c.skin].join('/'))}}''')
        print('templates + random', r4)
        if len(r4['n']) < 13 or min(r4['n']) < 5 or any(l.startswith('/') or 'undefined' in l for l in r4['looks']): raise SystemExit('ERR templates / looks')
        # the new cute style: separate entry, title + goodbye scenes, effects, board card
        await pg.select_option('#vtype', 'cast'); await pg.wait_for_timeout(300)
        await pg.click('#stu [data-su="mode"]')  # paste a whole script: "Sửa dạng văn bản"
        await pg.fill('#st-txt', 'Tiêu đề: Học đếm\nNhân vật: Cô giáo (nữ), Bi (nam)\nCô giáo: Các em đếm nhé! [bảng: 1 2 3]\nBi: Một, hai, ba! Yeah! [hoan hô]\nBi: Con yêu cô lắm!'); await pg.uncheck('#st-voice')
        await pg.click('#stu [data-su="go"]'); await pg.wait_for_function("!document.querySelector('#modal.on')", timeout=60000); await pg.wait_for_timeout(300)
        r5 = await pg.evaluate('''()=>{const a=window.__app,S=a.P.scenes;return {n:S.length,title:S[0].bg.title,end:S[S.length-1].bg.ending,card:S[1].bg.card,mood:S[3].bg.mood,legacy:S.some(s=>s.bg.legacy),looks:a.P.chars.map(c=>c.look).join(',')}}''')
        print('cute style', r5)
        if r5['n'] != 5 or r5['title'] != 'Học đếm' or not r5['end'] or r5['card'] != '1 2 3' or r5['mood'] != 'love' or r5['legacy'] or 'stick' in r5['looks']: raise SystemExit('ERR cute style scenes')
        shots = await pg.evaluate('''()=>{const a=window.__app,R=a.mkR(.3),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;const x=c.getContext('2d'),o=[];for(const s of a.TL()){a.renderFrame(x,R,s.start+(s.end-s.start)*.6,null,false);o.push(c.toDataURL('image/jpeg',.8))}return o}''')
        for i, u in enumerate(shots): (OUT / f'de-thuong-{i}.jpg').write_bytes(base64.b64decode(u.split(',')[1]))
        # character pictures + voices + frame: presets, a chosen voice and speed, 16:9 frame
        r6 = await pg.evaluate('''async()=>{const a=window.__app;a.setStPick({'mi':{preset:'cat',voice:'',rate:1.2},'bố':{preset:'dad'}});await a.stickGo({text:'Nhân vật: Mi, Bố (nam)\\nMi: Meo meo! [vẫy]\\nBố: Chào con! [cười]',voice:false,fresh:true,quiet:true,aspect:'16:9'});
          const c=a.P.chars;return {w:a.P.w,h:a.P.h,mi:c.find(x=>x.name==='Mi').species,rate:c.find(x=>x.name==='Mi').rate,bo:c.find(x=>x.name==='Bố').preset,adult:c.find(x=>x.name==='Bố').adult}}''')
        print('pictures + frame', r6)
        if r6['w'] != 1920 or r6['h'] != 1080 or r6['mi'] != 'cat' or r6['rate'] != 1.2 or r6['bo'] != 'dad' or r6['adult'] != 1: raise SystemExit('ERR presets / voice speed / frame')
        dark = await pg.evaluate('''()=>{const a=window.__app,R=a.mkR(.25),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;const x=c.getContext('2d');let worst=0;for(const s of a.TL()){a.renderFrame(x,R,s.start+.5,null,false);const d=x.getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=16)if(d[i]+d[i+1]+d[i+2]<30)n++;worst=Math.max(worst,n/(d.length/16))}return worst}''')
        print('largest share of black pixels in a 16:9 frame', round(dark, 4))
        if dark > .02: raise SystemExit('ERR black areas in the 16:9 frame')
        r3 = await pg.evaluate('''async()=>{const a=window.__app;a.P.w=360;a.P.h=640;a.P.scenes=a.P.scenes.slice(0,3);a.renderAll();const o=await a.encodeVideo(()=>{},()=>{});return {mb:+(o.blob.size/1048576).toFixed(2),tot:+o.tot.toFixed(1)}}''')
        print('export', r3)
        if r3['mb'] < .03: raise SystemExit('ERR export')
        await b.close()
asyncio.run(main())

"""Saving must never lose media:
1. a clip this browser cannot open stays in storage after the project is edited and saved again;
2. undo after the save cleanup brings the photo back AND writes it to storage again;
3. deleting the project that is open keeps the media the open project still uses;
4. a save still running while the user starts a new project does not mix the two projects."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

JS_HELPERS = '''
window.__t={
 db:(st,k)=>new Promise((res,rej)=>{const r=indexedDB.open('xuong-video-projects');r.onsuccess=()=>{const q=r.result.transaction(st).objectStore(st).get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)};r.onerror=()=>rej(r.error)}),
 put:(st,k,v)=>new Promise((res,rej)=>{const r=indexedDB.open('xuong-video-projects');r.onsuccess=()=>{const t=r.result.transaction(st,'readwrite');t.objectStore(st).put(v,k);t.oncomplete=res;t.onerror=()=>rej(t.error)}}),
 png:async(c='#3a7')=>{const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d');x.fillStyle=c;x.fillRect(0,0,64,64);const b=await new Promise(r=>k.toBlob(r,'image/png'));return new File([b],'anh.png',{type:'image/png'})},
 wav:(sec)=>{const sr=22050,n=sr*sec,ab=new ArrayBuffer(44+n*2),v=new DataView(ab),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.sin(i/9)*6000,true);return new File([ab],'giong.wav',{type:'audio/wav'})},
 photoScene:async c=>{const a=window.__app,id=await a.loadVisual(await __t.png(c));a.P.scenes.push(a.newScene({bg:{...a.newScene().bg,type:'media',media:id}}));a.commit();return id}};'''

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); pg.on('pageerror', lambda e: print('PAGEERR', e))
        await prep(pg); await pg.add_init_script(JS_HELPERS); await pg.goto(URL); await pg.wait_for_timeout(1200)
        has = lambda k: pg.evaluate('k=>__t.db("media",k).then(r=>!!(r&&r.blob))', k)

        # --- 2. undo after cleanup ---
        pid = await pg.evaluate('async()=>{const id=await __t.photoScene("#c33");await __app.saveProjectNow();return id}')
        if not await has(pid): raise SystemExit('ERR photo not saved')
        await pg.evaluate('async()=>{const a=__app;a.P.scenes.pop();a.renderAll();a.commit();await a.saveProjectNow()}')
        print('after delete + save, blob kept?', await has(pid))
        await pg.keyboard.press('Control+z'); await pg.wait_for_timeout(200)
        await pg.evaluate('()=>__app.saveProjectNow()')
        ok2 = await has(pid); print('2. undo restores stored photo:', ok2)
        if not ok2: raise SystemExit('ERR photo lost after undo')

        # --- 1. media that cannot be opened ---
        proj = await pg.evaluate('()=>__app.P.id')
        await pg.evaluate('''async proj=>{const a=__app;await __t.put('media','hong1',{kind:'video',name:'hong.mp4',type:'video/mp4',blob:new Blob([new Uint8Array(4096).fill(7)],{type:'video/mp4'})});
          const r=await __t.db('projects',proj),st=JSON.parse(r.state);st.scenes.push(a.newScene({bg:{...a.newScene().bg,type:'media',media:'hong1'}}));
          await __t.put('projects',proj,{...r,state:JSON.stringify(st),media:[...r.media,'hong1']})}''', proj)
        await pg.reload(); await pg.wait_for_timeout(2500)
        await pg.evaluate('async()=>{const a=__app;a.P.scenes[0].dur=5;a.commit();await a.saveProjectNow()}')
        ok1 = await has('hong1'); print('1. unreadable clip kept in storage:', ok1)
        if not ok1: raise SystemExit('ERR unreadable clip was deleted from storage')

        # --- 3. delete the open project ---
        await pg.locator('#tabs [role=tab]').last.click(); await pg.wait_for_timeout(300)
        dele = pg.locator('#projList [aria-current="true"] [data-act="p-del"]')
        await dele.click(); await dele.click(); await pg.wait_for_timeout(500)
        await pg.evaluate('async()=>{const a=__app;a.P.scenes[0].dur=4;a.commit();await a.saveProjectNow()}')
        r3 = await pg.evaluate('async pid=>{const r=await __t.db("projects",__app.P.id);return{rec:!!r,listed:!!(r&&r.media.includes(pid))}}', pid)
        ok3 = r3['rec'] and r3['listed'] and await has(pid); print('3. open project after delete still has its photo:', r3, ok3)
        if not ok3: raise SystemExit('ERR media lost after deleting the open project')

        # --- 4. save in flight + new project ---
        r4 = await pg.evaluate('''async()=>{const a=__app,id=await a.loadAudio(__t.wav(240));a.P.scenes[0].voice.media=id;a.commit();
          const oldP=a.P.id;a.saveProjectNow();                       // big save, not awaited
          document.querySelector('[data-act="p-new"]').click();       // user starts a new project meanwhile
          await new Promise(r=>setTimeout(r,1500));const img=await __t.photoScene('#33c');await a.saveProjectNow();
          const o=await __t.db('projects',oldP),n=await __t.db('projects',a.P.id);
          return{diff:oldP!==a.P.id,oldHasVoice:o.media.includes(id),newHasImg:n.media.includes(img),newHasVoice:n.media.includes(id),voice:id,img}}''')
        ok4 = r4['diff'] and r4['oldHasVoice'] and r4['newHasImg'] and not r4['newHasVoice'] and await has(r4['voice']) and await has(r4['img'])
        print('4. save race keeps projects apart:', r4, ok4)
        if not ok4: raise SystemExit('ERR projects mixed during save')
        await b.close()
asyncio.run(main())

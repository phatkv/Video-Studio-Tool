"""Full project file: saved as a .zip (project.json + original media + analysis) and opened in a fresh
browser profile with photo, voice and saved depth intact. Old v1 full files (.json with base64) still open."""
import asyncio, base64, json, struct, wave, io
from playwright.async_api import async_playwright
from chung import URL, OUT, launch_kw, prep

def wav_bytes(sec=1.0, rate=22050):
    b = io.BytesIO()
    with wave.open(b, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(b''.join(struct.pack('<h', (i * 37) % 4000 - 2000) for i in range(int(sec * rate))))
    return b.getvalue()

async def fresh(b):
    ctx = await b.new_context(viewport={'width': 1400, 'height': 1000}); pg = await ctx.new_page(); pg.on('pageerror', lambda e: print('PAGEERR', e))
    await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1200); return ctx, pg

async def open_file(pg, path):
    await pg.locator('#tabs [role=tab]').last.click(); await pg.wait_for_timeout(300)
    async with pg.expect_file_chooser() as fc: await pg.locator('[data-act="p-open"]').first.click()
    await (await fc.value).set_files(str(path)); await pg.wait_for_function("!document.querySelector('#modal.on')", timeout=60000); await pg.wait_for_timeout(500)

CHECK = '''async()=>{const a=window.__app,s=a.P.scenes[0],img=a.MEDIA[s.bg.media],v=a.MEDIA[s.voice.media];
  const dep=await a.idbGet('depth:'+s.bg.media);return{img:!!(img&&img.w===64),voice:!!(v&&v.dur>.9),depth:!!(dep&&dep.data&&dep.data.length===16&&dep.data[5]===5)}}'''

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        ctx, pg = await fresh(b)
        await pg.evaluate('''async w=>{const a=window.__app,k=document.createElement('canvas');k.width=k.height=64;k.getContext('2d').fillRect(8,8,30,30);
          const img=await a.loadVisual(new File([await new Promise(r=>k.toBlob(r,'image/png'))],'anh.png',{type:'image/png'}));
          const voice=await a.loadAudio(new File([Uint8Array.from(atob(w),c=>c.charCodeAt(0))],'giong.wav',{type:'audio/wav'}));
          a.P.scenes=[a.newScene({dur:2,manualDur:true,bg:{...a.newScene().bg,type:'media',media:img},voice:{media:voice,vol:1,delay:0}})];a.renderAll();a.commit();
          window.__ids={img,voice}}''', base64.b64encode(wav_bytes()).decode())
        # saved depth analysis travels with the photo (the app keeps it in its 'xuong-video-piper' store under depth:<id>)
        await pg.evaluate('''async()=>{const id=window.__ids.img,data=new Uint8Array(16);data[5]=5;await new Promise((res,rej)=>{const q=indexedDB.open('xuong-video-piper',1);q.onupgradeneeded=()=>q.result.createObjectStore('m');
          q.onsuccess=()=>{const t=q.result.transaction('m','readwrite');t.objectStore('m').put({v:3,w:4,h:4,data},'depth:'+id);t.oncomplete=res;t.onerror=()=>rej(t.error)}})}''')
        await pg.locator('#tabs [role=tab]').last.click(); await pg.wait_for_timeout(300)
        async with pg.expect_download() as dl: await pg.locator('[data-act="p-save-full"]').first.click()
        d = await dl.value; zp = OUT / 'tron-goi-t24.zip'; await d.save_as(str(zp))
        print('saved', d.suggested_filename, zp.stat().st_size, 'bytes', zp.read_bytes()[:2])
        if not d.suggested_filename.endswith('.zip') or zp.read_bytes()[:2] != b'PK': raise SystemExit('ERR full project is not a .zip')
        await ctx.close()

        ctx2, pg2 = await fresh(b); await open_file(pg2, zp)
        r = await pg2.evaluate(CHECK)
        print('zip opened elsewhere', r)
        if not (r['img'] and r['voice'] and r['depth']): raise SystemExit('ERR media or saved analysis missing after opening the .zip')
        await ctx2.close()

        # legacy v1 file (base64 JSON) must still open
        ctx3, pg3 = await fresh(b)
        v1 = await pg3.evaluate('''async w=>{const k=document.createElement('canvas');k.width=k.height=64;k.getContext('2d').fillRect(0,0,9,9);
          const png=(await new Promise(r=>k.toBlob(r,'image/png')));const b64=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(png)});
          const a=window.__app,P={...a.P,name:'Cu v1',scenes:[a.newScene({dur:2,bg:{...a.newScene().bg,type:'media',media:'img1'},voice:{media:'voc1',vol:1,delay:0}})]};
          return JSON.stringify({format:'xuong-video-shorts/tron-goi',v:1,project:P,media:{img1:{name:'a.png',type:'image/png',kind:'image',b64},voc1:{name:'g.wav',type:'audio/wav',kind:'audio',b64:w}},analysis:{}})}''', base64.b64encode(wav_bytes()).decode())
        jp = OUT / 'tron-goi-v1.json'; jp.write_text(v1, encoding='utf-8')
        await open_file(pg3, jp)
        r = await pg3.evaluate('''()=>{const a=window.__app,s=a.P.scenes[0];return{name:a.P.name,img:!!(a.MEDIA[s.bg.media]&&a.MEDIA[s.bg.media].w===64),voice:!!a.MEDIA[s.voice.media]}}''')
        print('v1 json opened', r)
        if not (r['img'] and r['voice'] and r['name'] == 'Cu v1'): raise SystemExit('ERR old v1 full project no longer opens')
        await b.close()
asyncio.run(main())

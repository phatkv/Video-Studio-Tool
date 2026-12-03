"""Huỷ / Dừng while exporting stops at once (user report: pressing stop left the export dialog frozen):
- while the AI voices are made before the export ("Dừng"): the dialog closes at once and the export does not go on
- mid-render: the dialog closes within half a second and "Đã huỷ" shows
- during a long step before the first frame (loading the camera AI model for a photo with camera motion): same
- after a cancel a new export runs to the end (the cancel does not stick)."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

PHOTO = '''async()=>{const a=window.__app,c=document.createElement('canvas');c.width=1080;c.height=1440;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,1440);g.addColorStop(0,'#7cc');g.addColorStop(1,'#353');x.fillStyle=g;x.fillRect(0,0,1080,1440);x.fillStyle='#c33';x.beginPath();x.arc(540,800,260,0,7);x.fill();
  const f=new File([await new Promise(r=>c.toBlob(r,'image/jpeg',.9))],'anh.jpg',{type:'image/jpeg'}),s=a.P.scenes[0];Object.assign(s.bg,{type:'media',media:await a.loadVisual(f),cine:'dolly',fit:'cover'});a.commit();a.renderAll()}'''

async def start(pg):
    await pg.evaluate('void window.__app.exportMP4(true)')  # straight to the encoder (voices already handled)
    try: await pg.wait_for_selector('#modal.on [data-m="cancel"]', timeout=5000)
    except Exception: raise SystemExit('ERR no export dialog: ' + await pg.evaluate("document.querySelector('#modal.on')?.innerText.slice(0,300)||'no modal'"))

async def cancel_ms(pg, sel='[data-m="cancel"]'):
    t = await pg.evaluate('performance.now()'); await pg.click('#modal.on ' + sel)
    await pg.wait_for_function("!document.querySelector('#modal.on')", timeout=15000)
    return round(await pg.evaluate('performance.now()') - t)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        pg = await b.new_page(viewport={'width': 1400, 'height': 900}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        # 0. "Dừng" while the voices are made before the export: closes at once, and no export follows
        await pg.click('#exportBtn'); await pg.wait_for_selector('#modal.on [data-m="pv-stop"]', timeout=10000); await pg.wait_for_timeout(800)
        ms = await cancel_ms(pg, '[data-m="pv-stop"]'); await pg.wait_for_timeout(1500)
        after = await pg.evaluate("document.querySelector('#modal.on')?.innerText.slice(0,60)||''"); print('stop voices', ms, 'ms · afterwards:', after or 'nothing open')
        if ms > 600 or after: raise SystemExit('ERR stopping the voices did not stop the export at once')
        # 1. mid-render
        await start(pg); await pg.wait_for_function("/Khung/.test(document.querySelector('#ex-st')?.textContent||'')", timeout=30000)
        ms = await cancel_ms(pg); print('cancel mid-render', ms, 'ms')
        if ms > 600: raise SystemExit('ERR cancel mid-render too slow')
        # 2. during a long step before the first frame (camera AI on a photo)
        await pg.evaluate(PHOTO); await start(pg); await pg.wait_for_timeout(400)
        step = await pg.evaluate("document.querySelector('#ex-st')?.textContent||''"); ms = await cancel_ms(pg)
        print('cancel during "%s":' % step[:50], ms, 'ms')
        if ms > 600: raise SystemExit('ERR cancel during preparation too slow')
        toast = await pg.evaluate("[...document.querySelectorAll('.toast,#toast')].map(x=>x.textContent).join('|')")
        if 'huỷ' not in toast.lower(): raise SystemExit('ERR no "Đã huỷ" message')
        # 3. a new export after a cancel goes through
        await pg.evaluate("(()=>{const s=window.__app.P.scenes[0];s.bg.cine='none';window.__app.P.scenes.splice(1)})()")
        await start(pg); await pg.wait_for_function("/sẵn sàng/.test(document.querySelector('#modal.on h2')?.textContent||'')", timeout=120000)
        print('export after cancel: done')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

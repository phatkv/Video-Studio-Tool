"""Export options and the posting kit (user: "thêm options xuất định dạng video, tuỳ chọn chất lượng… YouTube, TikTok,
Facebook… Title, description, tags auto"):
- platform presets (TikTok, Shorts, YouTube, Reels) set size / fps / quality and warn about a different frame
- the size choice really changes the video (720p export of a 9:16 project is 720×1280); a size estimate is shown
- HEVC is used when the computer can encode it (else H.264)
- after export, "Đăng lên mạng" has a title, description, tags and hashtags written from the script for YouTube,
  TikTok and Facebook, a copy button and an "open upload page" button for each."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep

async def export(pg):
    await pg.evaluate('void window.__app.exportMP4(true)')
    await pg.wait_for_function("/sẵn sàng/.test(document.querySelector('#modal.on h2')?.textContent||'')", timeout=180000)
    return await pg.evaluate("document.querySelector('#modal.on .note')?.textContent||''")

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kw())
        ctx = await b.new_context(viewport={'width': 1440, 'height': 1000}); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await prep(pg); await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.evaluate("window.__app.stickGo({text:'Nhân vật: Tommy (boy), Bunny (rabbit)\\nTitle: The Little Cake\\nTommy: Wow, my favorite strawberry cake!\\nBunny: Can I have some cake, please?\\nTommy: Sharing is caring!',voice:false,fresh:true,quiet:true,bookends:false})")
        await pg.wait_for_timeout(800)
        await pg.click('#tabs [data-tab="proj"]'); await pg.wait_for_timeout(300)
        await pg.click('#pp [data-act="ex-preset"][data-v="youtube"]'); await pg.wait_for_timeout(200)
        warn = await pg.evaluate("[...document.querySelectorAll('#pp .tag.bad')].map(x=>x.textContent).join('|')"); print('youtube preset on 9:16:', warn[:70])
        if '16:9' not in warn: raise SystemExit('ERR no warning for a preset with another frame')
        await pg.click('#pp [data-act="ex-preset"][data-v="tiktok"]'); await pg.wait_for_timeout(200)
        st = await pg.evaluate("({res:window.__app.P.res,fps:window.__app.P.fps,q:window.__app.P.quality,est:document.querySelector('#ex-est')?.textContent})"); print('tiktok preset', st)
        if not (st['res'] == 1080 and str(st['fps']) == '30' and st['q'] == 'high' and 'MB' in st['est']): raise SystemExit('ERR preset / size estimate')
        await pg.select_option('#pp select[data-b="g:res"]', '720'); await pg.wait_for_timeout(200)
        note = await export(pg); print('720p export:', note[:60])
        if not note.startswith('720×1280'): raise SystemExit('ERR 720p choice not used')
        # posting kit
        kit = await pg.evaluate("({t:document.querySelector('#pk-youtube-title')?.value,d:document.querySelector('#pk-youtube-desc')?.value,g:document.querySelector('#pk-youtube-tags')?.value,tt:document.querySelector('#pk-tiktok-desc')?.value,fb:document.querySelector('#pk-facebook-desc')?.value})")
        print('kit', {k: (v or '')[:80] for k, v in kit.items()})
        if not (kit['t'] == 'The Little Cake' and '#shorts' in kit['d'] and 'tommy' in kit['g'] and '#fyp' in kit['tt'] and kit['fb']): raise SystemExit('ERR posting kit text')
        await pg.click('#modal details:has([data-v="tiktok"]) summary')
        async with ctx.expect_page() as np: await pg.click('#modal [data-m="pk-open"][data-v="tiktok"]')
        url = (await np.value).url; print('opens', url)
        if 'tiktok.com' not in url: raise SystemExit('ERR upload page button')
        # HEVC where the computer can encode it
        await pg.evaluate("document.querySelector('#modal [data-m=close]')?.click()")
        hevc = await pg.evaluate("(async()=>{try{return (await VideoEncoder.isConfigSupported({codec:'hvc1.1.6.L123.B0',width:720,height:1280,bitrate:3e6,framerate:30})).supported}catch(e){return false}})()")
        await pg.select_option('#pp select[data-b="g:vcodec"]', 'hevc'); await pg.wait_for_timeout(200)
        note2 = await export(pg); print('hevc available', hevc, '→', note2[:70])
        if not note2.startswith('720×1280'): raise SystemExit('ERR export with HEVC chosen')
        if errs: raise SystemExit('ERR page errors ' + str(errs[:2]))
        print('OK'); await b.close()
asyncio.run(main())

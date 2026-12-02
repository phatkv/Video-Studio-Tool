import asyncio, json
from playwright.async_api import async_playwright
from chung import URL, FIX, OUT, MB, AXE, DEMO_IMG, launch_kw, prep
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**launch_kw(['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']))
        ctx=await b.new_context(viewport={'width':1400,'height':900}); await ctx.grant_permissions(['microphone'])
        pg=await ctx.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
        await prep(pg, welcome=False); await pg.goto(URL); await pg.wait_for_timeout(1500)
        # add video scene
        async with pg.expect_file_chooser() as fc: await pg.click('#addFiles')
        await (await fc.value).set_files(str(FIX/'clip.mp4')); await pg.wait_for_timeout(1500)
        await pg.click('[data-tab="scene"]'); await pg.wait_for_timeout(200)
        print('scene',await pg.evaluate('window.__app.P.scenes.length'))
        await pg.fill('[data-b="b:vin"]','1'); await pg.dispatch_event('[data-b="b:vin"]','change')
        await pg.check('[data-b="b:keepAudio"]'); await pg.wait_for_timeout(1500)
        print('abuf',await pg.evaluate('(()=>{const P=window.__app.P,s=P.scenes[P.scenes.length-1];return [s.bg.keepAudio,s.bg.vin, !!document.querySelector("[data-b=\\"b:vvol\\"]")]})()'))
        # offline render energy around last scene
        en=await pg.evaluate('''async()=>{const a=window.__app,tl=a.TL(),L=tl[tl.length-1],tot=a.total();const oc=new OfflineAudioContext(1,Math.ceil(tot*8000),8000);a.P.sfx=false;a.buildAudio(oc,0,0);const b=await oc.startRendering(),d=b.getChannelData(0);let e1=0,e2=0;const s0=Math.floor((L.start+.5)*8000),s1=Math.floor((L.end-.4)*8000);for(let i=s0;i<s1;i++)e1+=d[i]*d[i];for(let i=0;i<8000;i++)e2+=d[i]*d[i];return [e1/(s1-s0),e2/8000,L.start,L.end]}''')
        print('energy last scene vs first sec',en)
        # mic record
        await pg.click('.sc[data-i="0"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-act="rec"]'); await pg.wait_for_timeout(2200)
        print('rec label',await pg.inner_text('[data-act="rec"]'))
        await pg.click('[data-act="rec"]'); await pg.wait_for_timeout(2000)
        print('voice',await pg.evaluate('(()=>{const s=window.__app.P.scenes[0];return [s.voice.media,s.dur]})()'))
        await pg.screenshot(path=str(OUT/'s_rec.png'))
        # delete project two step
        await pg.click('[data-tab="proj"]'); await pg.wait_for_timeout(800)
        print('subs btn',await pg.is_visible('[data-act="subs-srt"]'))
        await pg.keyboard.press('Control+d'); await pg.wait_for_timeout(200)
        print('after ctrl+d',await pg.evaluate('window.__app.P.scenes.length'))
        print('\n'.join(errs))
        await b.close()
asyncio.run(main())

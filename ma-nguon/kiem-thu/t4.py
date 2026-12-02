import asyncio
from playwright.async_api import async_playwright
from chung import URL, FIX, OUT, MB, AXE, DEMO_IMG, launch_kw, prep
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**launch_kw())
        pg=await b.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.route('**/mp4box.all.min.js',lambda r:r.fulfill(path=MB,content_type='application/javascript'))
        await prep(pg, welcome=False); await pg.goto(URL); await pg.wait_for_timeout(1000)
        async with pg.expect_file_chooser() as fc: await pg.click('#addFiles')
        await (await fc.value).set_files(str(FIX/'clip12.mp4')); await pg.wait_for_timeout(1500)
        r=await pg.evaluate('''async()=>{const a=window.__app,P=a.P,m=a.MEDIA[P.scenes[P.scenes.length-1].bg.media];const fs=await a.makeFrameSource(m);const out=[];
         const c1=document.createElement('canvas'),c2=document.createElement('canvas');c1.width=c2.width=160;c1.height=c2.height=90;const x1=c1.getContext('2d',{willReadFrequently:true}),x2=c2.getContext('2d',{willReadFrequently:true});
         for(const t of [0,1.0,3.5,7.2,11.5]){const f=await fs.frameAt(t);x1.drawImage(f,0,0,160,90);await a.seekVideo(m.el,t);x2.drawImage(m.el,0,0,160,90);const d1=x1.getImageData(0,0,160,90).data,d2=x2.getImageData(0,0,160,90).data;let s=0;for(let i=0;i<d1.length;i++)s+=Math.abs(d1[i]-d2[i]);out.push([t,+(f.timestamp/1e6).toFixed(3),+(s/d1.length).toFixed(2)])}
         fs.close();return out}''')
        print(r, errs)
        await b.close()
asyncio.run(main())

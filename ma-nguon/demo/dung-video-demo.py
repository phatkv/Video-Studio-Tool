"""Build a demo video from a scenario file (kich-ban-*.json) with the tool itself.

Usage (from anywhere):
  python3 dung-video-demo.py kich-ban-dot-5.json --anh ~/Pictures/demo          # folder of photos
  python3 dung-video-demo.py kich-ban-dot-5.json --anh a.jpg b.jpg c.jpg d.jpg e.jpg
  python3 dung-video-demo.py kich-ban-dot-8.json --anh ~/demo8 --giong ~/giong/en_US-ljspeech-medium --nhac nhac.wav
Options:
  --giong DIR|FILES    Piper voice (.onnx + .onnx.json) used to read every scene's script aloud
  --nhac FILE          background music; with it, scene cuts are placed on the beat
                       (scenarios with "phuDe": true also get automatic captions from the voice)
  --ra demo.mp4        output file (default: <scenario name>.mp4 next to this script)
  --do-phan-giai 720   720 or 1080 (default 1080)
  --khung              only save 3 preview frames per scene (no MP4)
  --an                 run Chrome hidden (headless). On a Mac, a visible window keeps WebGPU on.
  --phan-mem           software GPU (servers without a graphics card)
  --chrome PATH        Chrome/Edge executable if it is not found automatically

Needs: pip install playwright   (uses your installed Chrome or Edge; no browser download needed)
Photos are matched to scenes by the file names listed in the scenario ("demo" → "anh"),
otherwise by sorted order. The cinemagraph brush in kich-ban-dot-5 scene 2 is drawn for demo09.jpg.
"""
import argparse, asyncio, base64, json, os, platform, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
BUNDLE = HERE.parent.parent / 'index.html'
IMG_EXT = ('.jpg', '.jpeg', '.png', '.webp', '.mp4', '.mov', '.webm', '.m4v')


def find_chrome(explicit):
    if explicit:
        return explicit
    cands = {
        'Darwin': ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
                   '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
                   '/Applications/Chromium.app/Contents/MacOS/Chromium'],
        'Windows': [os.path.expandvars(r'%ProgramFiles%\Google\Chrome\Application\chrome.exe'),
                    os.path.expandvars(r'%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe'),
                    os.path.expandvars(r'%LocalAppData%\Google\Chrome\Application\chrome.exe'),
                    os.path.expandvars(r'%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe')],
    }.get(platform.system(), ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'])
    for c in cands:
        if c and os.path.exists(c):
            return c
    return None


def pick_images(scn, args):
    files = []
    for a in args.anh:
        p = Path(a).expanduser()
        if p.is_dir():
            files += sorted(x for x in p.iterdir() if x.suffix.lower() in IMG_EXT)
        elif p.exists():
            files.append(p)
    need = [s for s in scn['scenes'] if s.get('bg', {}).get('type') == 'media']
    wanted = [x['tep'] for x in scn.get('demo', {}).get('anh', [])]
    by_name = {f.name.lower(): f for f in files}
    out = []
    if wanted and all(w.lower() in by_name for w in wanted[:len(need)]):
        out = [by_name[w.lower()] for w in wanted[:len(need)]]
    else:
        out = files[:len(need)]
    if len(out) < len(need):
        sys.exit(f'Cần {len(need)} ảnh, mới có {len(out)}. Đưa thư mục ảnh hoặc danh sách tệp vào --anh.')
    return out


JS_SETUP = r'''async(scn)=>{const a=window.__app,fs=[...document.querySelector('#fMedia').files];const ids=[];for(const f of fs)ids.push(await a.loadVisual(f));
 let k=0;for(const s of scn.scenes){if(s.bg&&s.bg.type==='media')s.bg.media=ids[k++]}
 a.setP({...a.P,...scn,id:'demo-'+Date.now()});a.renderAll();
 const tl=a.TL(),c=document.createElement('canvas').getContext('2d');tl.forEach(x=>a.renderFrame(c,a.mkR(.1),x.start+.05,null,false));
 const t=performance.now();await a.cineReady(m=>console.log('[demo] '+m));
 return {aiMs:Math.round(performance.now()-t),dur:a.total(),ep:a.AI.ep||'',st:ids.map(i=>{const E=a.DEPTH[i];return E?{chieuSau:!!E.ai,tachLop:!!E.layers,khongChuThe:!!E.noLayer,loi:E.err||''}:null})}}'''

JS_AUDIO = r'''async(o)=>{const a=window.__app,P=a.P,inp=document.querySelector('#tfa'),fs=[...inp.files],log=m=>console.log('[demo] '+m),out={};
 const vf=fs.filter(f=>/\.onnx(\.json)?$/i.test(f.name)),mf=fs.find(f=>!/\.onnx(\.json)?$/i.test(f.name));
 if(vf.length){const meta=await a.piperAddFiles(vf);P.voice[meta.lang]='piper:'+meta.name;log('Đang đọc lời từng cảnh bằng giọng '+meta.name+'…');await a.genAll(true);out.voiced=P.scenes.filter(s=>a.MEDIA[s.voice.media]).length}
 if(o.phuDe){if(o.capLang)P.capLang=o.capLang;let n=0;for(const s of P.scenes){if(!a.MEDIA[s.voice.media])continue;log('Phụ đề cảnh '+(P.scenes.indexOf(s)+1)+'…');n+=await a.captionScene(s)}out.capWords=n;out.caps=P.scenes.map(s=>(s.texts.find(t=>t.role==='cap')||{}).text||'')}
 if(mf){P.music.media=await a.loadAudio(mf);const B=a.beatSync(o.per||4);out.bpm=B.bpm;out.per=o.per||4}
 a.renderAll();out.dur=a.total();return out}'''

JS_FRAME = r'''(t)=>{const a=window.__app,R=a.mkR(.5),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;a.renderFrame(c.getContext('2d'),R,t,null,false);return c.toDataURL('image/jpeg',.9)}'''

JS_EXPORT = r'''async()=>{const a=window.__app;let n=0;const out=await a.encodeVideo(m=>{if(++n%30===0)console.log('[demo] '+m)},()=>{});const buf=new Uint8Array(await out.blob.arrayBuffer());let s='';for(let i=0;i<buf.length;i+=32768)s+=String.fromCharCode.apply(null,buf.subarray(i,i+32768));return {b64:btoa(s),W:out.W,H:out.H,fps:out.fps,tot:out.tot,acodec:out.acodec}}'''


async def main(args):
    from playwright.async_api import async_playwright
    scn = json.loads(Path(args.kich_ban).read_text(encoding='utf-8'))
    if args.do_phan_giai == '720':
        scn['w'], scn['h'] = (720, 1280) if scn.get('aspect', '9:16') == '9:16' else (scn.get('w', 1080) * 2 // 3, scn.get('h', 1920) * 2 // 3)
    imgs = pick_images(scn, args)
    if not BUNDLE.exists():
        sys.exit(f'Không thấy {BUNDLE}. Hãy để script trong ma-nguon/demo/ của gói.')
    chrome = find_chrome(args.chrome)
    flags = ['--autoplay-policy=no-user-gesture-required']
    if args.phan_mem:
        flags += ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    stem = Path(args.ra).expanduser().with_suffix('') if args.ra else HERE / Path(args.kich_ban).stem
    stem.parent.mkdir(parents=True, exist_ok=True)
    print('Ảnh:', ', '.join(i.name for i in imgs))
    print('Trình duyệt:', chrome or 'Chromium của Playwright')
    async with async_playwright() as p:
        kw = {'headless': args.an, 'args': flags}
        if chrome:
            kw['executable_path'] = chrome
        b = await p.chromium.launch(**kw)
        pg = await b.new_page(viewport={'width': 1280, 'height': 860})
        pg.on('console', lambda m: print(m.text[7:]) if m.text.startswith('[demo] ') else None)
        pg.on('pageerror', lambda e: print('Lỗi trang:', e))
        await pg.goto(BUNDLE.as_uri())
        await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{const m=document.querySelector('#modal.on');if(m)m.classList.remove('on');document.querySelector('#fMedia').multiple=true}")
        await pg.set_input_files('#fMedia', [str(i) for i in imgs])
        extra = []
        if args.giong:
            for g in args.giong:
                gp = Path(g).expanduser()
                extra += sorted(x for x in gp.iterdir() if x.name.endswith(('.onnx', '.onnx.json'))) if gp.is_dir() else [gp]
        if args.nhac:
            extra.append(Path(args.nhac).expanduser())
        print('Đang phân tích ảnh bằng AI (lần đầu mỗi ảnh mất một lúc)…')
        r = await pg.evaluate(JS_SETUP, scn)
        ep = {'webgpu': 'GPU (WebGPU)', 'wasm': 'CPU (WebAssembly)'}.get(r['ep'], r['ep'] or 'chưa chạy')
        print(f"AI chạy bằng: {ep} · phân tích {len(imgs)} ảnh mất {r['aiMs'] / 1000:.1f} giây · video dài {r['dur']:.1f} giây")
        for i, s in enumerate(r['st']):
            if s:
                print(f"  Cảnh ảnh {i + 1}: chiều sâu {'✓' if s['chieuSau'] else '✗'} · tách lớp {'✓' if s['tachLop'] else ('không thấy chủ thể' if s['khongChuThe'] else '✗')}{' · lỗi: ' + s['loi'] if s['loi'] else ''}")
        if extra:
            await pg.evaluate("()=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.id='tfa';document.body.appendChild(i)}")
            await pg.set_input_files('#tfa', [str(x) for x in extra])
            dm = scn.get('demo', {})
            r2 = await pg.evaluate(JS_AUDIO, {'phuDe': bool(dm.get('phuDe')), 'capLang': scn.get('capLang', ''), 'per': args.phach})
            if r2.get('voiced'):
                print(f"Giọng đọc: {r2['voiced']} cảnh")
            for i, c in enumerate(r2.get('caps', [])):
                if c:
                    print(f'  Phụ đề cảnh {i + 1}: {c}')
            if r2.get('bpm'):
                print(f"Nhạc {r2['bpm']} BPM · mỗi cảnh {r2['per']} phách · video dài {r2['dur']:.1f} giây")
        if args.khung:
            tl = await pg.evaluate('window.__app.TL().map(x=>[x.start,x.end])')
            outd = Path(str(stem) + '-khung'); outd.mkdir(parents=True, exist_ok=True)
            for i, (st, en) in enumerate(tl):
                for k, fr in enumerate([.15, .5, .85]):
                    d = await pg.evaluate(JS_FRAME, st + (en - st) * fr)
                    (outd / f'canh{i + 1}-{k + 1}.jpg').write_bytes(base64.b64decode(d.split(',')[1]))
            print('Đã lưu khung hình vào', outd)
        else:
            t0 = time.time()
            r = await pg.evaluate(JS_EXPORT)
            out = Path(str(stem) + '.mp4')
            out.write_bytes(base64.b64decode(r['b64']))
            print(f"Xong: {out} · {r['W']}×{r['H']} · {r['fps']} fps · {r['tot']:.1f} giây · xuất mất {time.time() - t0:.0f} giây")
        await b.close()


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description='Dựng video demo từ kịch bản bằng chính Xưởng Video Shorts')
    ap.add_argument('kich_ban')
    ap.add_argument('--anh', nargs='+', required=True)
    ap.add_argument('--ra')
    ap.add_argument('--do-phan-giai', choices=['720', '1080'], default='1080')
    ap.add_argument('--giong', nargs='+')
    ap.add_argument('--nhac')
    ap.add_argument('--phach', type=int, default=0, help='beats per scene, scenes grow by this step until the voice fits (default 4)')
    ap.add_argument('--khung', action='store_true')
    ap.add_argument('--an', action='store_true')
    ap.add_argument('--phan-mem', action='store_true')
    ap.add_argument('--chrome')
    a = ap.parse_args()
    if not Path(a.kich_ban).exists() and (HERE / a.kich_ban).exists():
        a.kich_ban = str(HERE / a.kich_ban)
    asyncio.run(main(a))

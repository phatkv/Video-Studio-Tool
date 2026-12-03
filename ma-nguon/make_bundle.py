"""Assemble the offline bundle folder (dist/xuong-video-shorts) from the sources."""
import base64, os, shutil, subprocess, sys
D='/home/claude/deps'; OUT='/home/claude/dist/xuong-video-shorts'
subprocess.run([sys.executable,'build.py'],check=True,cwd=os.path.dirname(os.path.abspath(__file__)))
shutil.rmtree(OUT,ignore_errors=True)
for d in ['piper','embed','voices','vendor','ma-nguon']:os.makedirs(f'{OUT}/{d}')
shutil.copy('/home/claude/index.html',f'{OUT}/index.html')
shutil.copy(f'{D}/pw/package/build/piper_phonemize.js',f'{OUT}/piper/piper_phonemize.js')
shutil.copy(f'{D}/mb/package/dist/mp4box.all.min.js',f'{OUT}/vendor/mp4box.all.min.js')
shutil.copytree('/home/claude/bundle_fonts',f'{OUT}/fonts')
def emb(key,data):
    with open(f'{OUT}/embed/{key}.js','w') as f:
        f.write('window.__EMBED=window.__EMBED||{};window.__EMBED['+repr(key).replace("'",'"')+']="'+base64.b64encode(data).decode()+'";\n')
def leb(n):
    o=bytearray()
    while True:
        b=n&127;n>>=7
        if n:o.append(b|128)
        else:o.append(b);return bytes(o)
emb('piper_phonemize.wasm',open(f'{D}/pw/package/build/piper_phonemize.wasm','rb').read())
# espeak-ng data wrapped in a wasm custom section, the format unwrapWasmData() reads
data=open(f'{D}/pw/package/build/piper_phonemize.data','rb').read();name=b'espeak-data'
body=leb(len(name))+name+data
emb('espeak-data.wasm',b'\0asm\x01\0\0\0'+b'\0'+leb(len(body))+body)
# Đợt 5: ONNX Runtime 1.31 (WebGPU + WebAssembly) for the AI worker, and three weight-int8 models
O2='/home/claude/deps2/package/dist/';M='/home/claude/models/'
emb('ort.all.min.js',open(O2+'ort.all.min.js','rb').read());emb('ort-wasm-simd-threaded.jsep.mjs',open(O2+'ort-wasm-simd-threaded.jsep.mjs','rb').read());emb('ort-wasm-simd-threaded.jsep.wasm',open(O2+'ort-wasm-simd-threaded.jsep.wasm','rb').read())
emb('depth-anything-v2-s.onnx',open(M+'da2s_w8.onnx','rb').read());emb('isnet-general.onnx',open(M+'isnet_w8.onnx','rb').read());emb('migan-512.onnx',open(M+'migan_w8.onnx','rb').read());emb('rife-v4.6.onnx',open(M+'rife_v4.6.onnx','rb').read());emb('realesr-general-x4v3.onnx',open(M+'realesr-general-x4v3.onnx','rb').read())  # from vs-mlrt models.v15.13.7z, models/rife/
open(f'{OUT}/embed/bundle.js','w').write('/* marks the offline bundle: runtime, fonts and voices load from this folder */\nwindow.__BUNDLED=true;\n')
shutil.copy('them-giong.py',f'{OUT}/them-giong.py')
open(f'{OUT}/voices/DAT-GIONG-VAO-DAY.txt','w').write('Đặt mỗi giọng AI gồm 2 file <tên>.onnx và <tên>.onnx.json vào thư mục này,\nrồi chạy them-giong.py ở thư mục gốc. Xem HUONG-DAN.md.\n')
for v in sys.argv[1:]:shutil.copy(v,f'{OUT}/voices/')
subprocess.run([sys.executable,f'{OUT}/them-giong.py'],check=True)
for f in ['HUONG-DAN.md','THAY-DOI.md','GIAY-PHEP.md']:
    if os.path.exists(f):shutil.copy(f,f'{OUT}/{f}')
for f in ['head.html','p1.js','p1b.js','p2.js','p3.js','p4.js','p4b.js','p5.js','build.py','make_bundle.py','them-giong.py','tao-mo-hinh-chieu-sau.py','luong-tu-hoa-trong-so.py']:shutil.copy(f,f'{OUT}/ma-nguon/{f}')
shutil.copytree('demo',f'{OUT}/ma-nguon/demo',dirs_exist_ok=True)
os.makedirs(f'{OUT}/ma-nguon/kiem-thu',exist_ok=True)
for f in os.listdir('/home/claude/test'):
    if f.endswith('.py'):shutil.copy('/home/claude/test/'+f,f'{OUT}/ma-nguon/kiem-thu/'+f)
print('bundle ok')

# optional caption pack (separate zip): Vietnamese ASR (encoder weight-int8 via luong-tu-hoa-trong-so.py, decoder, joiner, tokens)
PACK='/home/claude/dist/goi-phu-de-AI/xuong-video-shorts/embed';os.makedirs(PACK,exist_ok=True)
for k in ['asr-vi-encoder.onnx','asr-vi-decoder.onnx','asr-vi-joiner.onnx','asr-vi-tokens.txt']:
    with open(f'{PACK}/{k}.js','w') as f:f.write('window.__EMBED=window.__EMBED||{};window.__EMBED['+repr(k).replace("'",'"')+']="'+base64.b64encode(open(M+k,'rb').read()).decode()+'";\n')

# Đợt 8: English ASR into the caption pack, a marker file per pack, and the split zips:
#   nhe = runtime only; day-du = nhe + goi-camera-AI + goi-video-AI; packs separately.
PACKS={'goi-camera-AI':['depth-anything-v2-s.onnx','isnet-general.onnx','migan-512.onnx','face-rfb320.onnx'],'goi-video-AI':['rife-v4.6.onnx','realesr-general-x4v3.onnx'],
       'goi-nhan-vat-3D':['3d-'+k+'.glb' for k in ['casualM','casualF','casual2M','casual2F','casual3F','suitM','suitF','oldM','oldF','docF','chefM','workerM','pug','shiba','husky','fox','horse','cow']],  # Đợt 38: already embedded in embed/ as 3d-*.glb.js
       'goi-phu-de-AI':['asr-vi-encoder.onnx','asr-vi-decoder.onnx','asr-vi-joiner.onnx','asr-vi-tokens.txt','asr-en-encoder.onnx','asr-en-decoder.onnx','asr-en-joiner.onnx','asr-en-tokens.txt']}
for pk,files in PACKS.items():
    d=f'/home/claude/dist/{pk}/xuong-video-shorts/embed';os.makedirs(d,exist_ok=True)
    for k in files:
        with open(f'{d}/{k}.js','w') as f:f.write('window.__EMBED=window.__EMBED||{};window.__EMBED['+repr(k).replace("'",'"')+']="'+base64.b64encode(open(M+k,'rb').read()).decode()+'";\n')
    open(f'{d}/{pk}.js','w').write('/* marks the %s pack as installed */\nwindow.__GOI=(window.__GOI||[]).concat("%s");\n'%(pk,pk))

# Đợt 9: face box model (MIT) for the drawing video
emb('face-rfb320.onnx',open(M+'face-rfb320.onnx','rb').read())

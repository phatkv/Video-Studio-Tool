"""No Vietnamese words in an English video (user report: an English cartoon ended in Vietnamese). Each way of making a
video is fed English only, then every word that would be shown, drawn on the frame, read aloud or put in the subtitles
is checked for Vietnamese letters: cartoon (cute / regular with captions), stick figures, script (narration and
dialogue), kids videos (flashcards, quiz, counting, song) and product videos. Product videos with Vietnamese names keep
the Vietnamese call to action."""
import asyncio
from playwright.async_api import async_playwright
from chung import URL, launch_kw, prep
VI=r"[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹĂÂĐÊÔƠƯÀÁẠẢÃẦẤẬẨẪẰẮẶẲẴÈÉẸẺẼỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕỒỐỘỔỖỜỚỢỞỠÙÚỤỦŨỪỨỰỬỮỲÝỴỶỸ]"
HOOK='''()=>{window.__drawn=new Set();for(const m of['fillText','strokeText']){const o=CanvasRenderingContext2D.prototype[m];CanvasRenderingContext2D.prototype[m]=function(t,...a){try{window.__drawn.add(String(t))}catch(e){}return o.call(this,t,...a)}}}'''
SCAN='''(re)=>{const a=window.__app,R=new RegExp(re),skip=new Set(['id','font','color','media','bgMedia','voice','stroke','boxColor','hl','c1','c2','face','sprite']),hits=[];
 const walk=(o,path)=>{if(typeof o==='string'){if(R.test(o))hits.push(path+' = '+o.slice(0,80))}else if(Array.isArray(o))o.forEach((v,i)=>walk(v,path+'['+i+']'));else if(o&&typeof o==='object')for(const k in o){if(!skip.has(k))walk(o[k],path+'.'+k)}};
 walk(a.P.scenes,'scenes');
 window.__drawn.clear();const T=a.total(),Rr=a.mkR(.3),c=document.createElement('canvas');c.width=Rr.a.width;c.height=Rr.a.height;const x=c.getContext('2d');for(let i=0;i<=60;i++)a.renderFrame(x,Rr,T*i/60,null,false);
 const drawn=[...window.__drawn].filter(s=>R.test(s));let subs='';try{subs=a.subCues().map(q=>q.text||q[2]||'').join(' | ')}catch(e){}
 return{scenes:a.P.scenes.length,dataHits:hits.slice(0,25),drawnHits:drawn.slice(0,25),subHits:R.test(subs)?subs.slice(0,200):''}}'''
EN='Characters: Tom (boy), Anna (girl)\\nTitle: A Day at the Park\\nTom: Hello Anna! How are you today?\\nAnna: I am great! Let us play ball. [jump]\\n(Tom runs to Anna)\\nTom: Wow, that was fun!\\nThe sun goes down slowly.'
IMG='''async(n)=>{const fs=[];for(let i=0;i<n;i++){const c=document.createElement('canvas');c.width=800;c.height=1000;const x=c.getContext('2d');x.fillStyle=['#e8d','#8de','#de8'][i%3];x.fillRect(0,0,800,1000);x.fillStyle='#333';x.beginPath();x.arc(400,520,220,0,7);x.fill();fs.push(new File([await new Promise(r=>c.toBlob(r,'image/jpeg',.9))],'p'+i+'.jpg',{type:'image/jpeg'}))}return fs}'''
bad=[]
async def report(pg,label):
  r=await pg.evaluate(SCAN,VI);hits=r['dataHits']+r['drawnHits']+([r['subHits']] if r['subHits'] else [])
  print(label+':',r['scenes'],'scenes','· clean' if not hits else '· VIETNAMESE: '+' ; '.join(hits[:4]))
  if hits:bad.append(label)
async def script(pg,text):
  await pg.evaluate("scriptDialog()");await pg.wait_for_timeout(300);await pg.fill('#sc-txt',text)
  if await pg.query_selector('#sc-ai'):await pg.uncheck('#sc-ai')
  if await pg.query_selector('#sc-rep'):await pg.check('#sc-rep')
  await pg.click('[data-m="script-go"]');await pg.wait_for_timeout(1200)
async def product(pg,lines,shop):
  await pg.evaluate("productDialog()");await pg.wait_for_timeout(300);await pg.evaluate(f"(async()=>{{window.__app.setPD(await ({IMG})(3))}})()");await pg.wait_for_timeout(500)
  await pg.fill('#pd-lines',lines);await pg.fill('#pd-shop',shop);await pg.click('[data-m="pd-go"]');await pg.wait_for_timeout(4000)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**launch_kw());pg=await b.new_page(viewport={'width':1400,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await prep(pg);await pg.goto(URL);await pg.wait_for_timeout(1500);await pg.evaluate(HOOK)
    for look,extra,label in (('cute','','cartoon cute'),('cartoon',",show:'both'",'cartoon regular + captions'),('stick',",legacy:true,bookends:false",'stick figures')):
      await pg.evaluate(f"window.__app.stickGo({{text:'{EN}',voice:false,fresh:true,quiet:true,look:'{look}'{extra}}})");await pg.wait_for_timeout(600);await report(pg,label)
    await script(pg,'How to film vertical videos.\nTip one: hold the phone at eye level.\nTip two: use natural light from a window.\nFollow for more tips!');await report(pg,'script narration')
    await script(pg,'Tom: Hi Anna, did you finish the homework?\nAnna: Not yet, can you help me?\nTom: Sure, let us do it together!');await report(pg,'script dialogue')
    await pg.evaluate("setMode('pro')")
    for tpl in ['flash','quiz','count','song']:
      await pg.evaluate("kidsDialog()");await pg.wait_for_timeout(300);await pg.select_option('#kd-tpl',tpl);await pg.wait_for_timeout(200)
      await pg.fill('#kd-txt','apple\nbanana\ncat' if tpl!='count' else '3 | apple\n5 | star')
      for cb,on in (('#kd-vi',False),('#kd-replace',True)):
        if await pg.query_selector(cb):await (pg.check(cb) if on else pg.uncheck(cb))
      await pg.click('[data-m="kd-go"]');await pg.wait_for_timeout(1500);await report(pg,'kids '+tpl)
    await product(pg,'Pastel paper roses | $19\nWool tulips | $9\nMini cactus | $5','Bloom Shop');await report(pg,'product')
    await product(pg,'Bó hồng giấy | 189.000đ\nHoa len tulip | 99.000đ\nXương rồng mini | 49.000đ','Mộc Có Hoa')
    vi=await pg.evaluate("window.__app.P.scenes.flatMap(s=>s.texts.map(t=>t.text)).join(' | ')");print('product (Vietnamese names): …'+vi[-40:])
    if 'Đặt ngay' not in vi:bad.append('Vietnamese product lost its Vietnamese call to action')
    if errs:bad.append('page errors '+str(errs[:2]))
    if bad:raise SystemExit('ERR Vietnamese in English videos: '+', '.join(bad))
    print('OK');await b.close()
asyncio.run(main())

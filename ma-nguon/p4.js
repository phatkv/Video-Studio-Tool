
/* ---------- Vietnamese text normalisation for TTS (numbers, dates, units, abbreviations, loanwords) ---------- */
const VN_DIG=['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín'];
function vnTriple(n,full){const h=Math.floor(n/100),t=Math.floor(n%100/10),u=n%10,w=[];
 if(full||h)w.push(VN_DIG[h],'trăm');
 if(t===0){if(u&&(full||h))w.push('linh');if(u)w.push(VN_DIG[u])}
 else if(t===1){w.push('mười');if(u===5)w.push('lăm');else if(u)w.push(VN_DIG[u])}
 else{w.push(VN_DIG[t],'mươi');if(u===1)w.push('mốt');else if(u===5)w.push('lăm');else if(u===4)w.push('tư');else if(u)w.push(VN_DIG[u])}
 return w.join(' ')}
function vnNum(s){s=String(s).replace(/^0+(?=\d)/,'');if(s.length>15)return s.split('').map(d=>VN_DIG[+d]).join(' ');let n=Number(s);if(!n)return 'không';
 const units=['','nghìn','triệu','tỷ','nghìn tỷ'],g=[];while(n>0){g.push(n%1000);n=Math.floor(n/1000)}
 const out=[];for(let i=g.length-1;i>=0;i--){if(!g[i])continue;out.push(vnTriple(g[i],i<g.length-1),units[i])}
 return out.join(' ').replace(/\s+/g,' ').trim()}
const vnDigits=s=>s.split('').map(d=>VN_DIG[+d]).join(' ');
function vnNumber(tok){/* Vietnamese style: 1.000.000 thousands, 2,5 decimal; 1.5 treated as decimal */
 if(/^\d{1,3}(\.\d{3})+$/.test(tok))return vnNum(tok.replace(/\./g,''));
 let m=tok.match(/^(\d+)[.,](\d+)$/);if(m)return vnNum(m[1])+' phẩy '+(m[2].length<=2&&m[2][0]!=='0'?vnNum(m[2]):vnDigits(m[2]));
 return vnNum(tok)}
const VN_LETTER={a:'a',b:'bê',c:'xê',d:'đê','đ':'đê',e:'e',f:'ép',g:'giê',h:'hát',i:'i',j:'gi',k:'ca',l:'e lờ',m:'em mờ',n:'en nờ',o:'o',p:'pê',q:'quy',r:'e rờ',s:'ét',t:'tê',u:'u',v:'vê',w:'vê kép',x:'ích',y:'i dài',z:'dét'};
const VN_ABBR={'TP.HCM':'thành phố Hồ Chí Minh','TPHCM':'thành phố Hồ Chí Minh','TP HCM':'thành phố Hồ Chí Minh','HCM':'Hồ Chí Minh','HN':'Hà Nội','VN':'Việt Nam','TP.':'thành phố','TP':'thành phố','Q.':'quận','P.':'phường','VNĐ':'đồng','VND':'đồng','AI':'ây ai','CEO':'xi i âu','KOL':'cây âu eo','MC':'em xi','USD':'đô la','GPS':'giê pê ét','PDF':'pê đê ép','ATM':'ây ti em','SEO':'xê ô','OK':'ô kê','TV':'ti vi','PR':'pi a'};
const VN_LOAN={tiktok:'tíc tóc',covid:'cô vít',youtube:'diu túp',facebook:'phây búc',zalo:'da lô',google:'gu gồ',instagram:'in xta gram',video:'vi đi ô',videos:'vi đi ô',clip:'clíp',online:'on lai',offline:'óp lai',ok:'ô kê',okay:'ô kê',livestream:'lai xtrim',live:'lai',shop:'sốp',shopee:'sốp pi',app:'áp',sale:'xeo',like:'lai',share:'se',follow:'pho lô',comment:'còm men',hashtag:'hát tắc',trend:'tren',trending:'tren đinh',shorts:'sọt',short:'sọt',reels:'riu',review:'ri viu',vlog:'vi lốc',blog:'blốc',email:'i meo',wifi:'quai phai',laptop:'láp tóp',smartphone:'xmát phôn',iphone:'ai phôn',website:'quép xai',web:'quép',check:'chéc',team:'tim',menu:'mê nu',combo:'com bô',voucher:'vao chơ',freeship:'phri síp',ship:'síp',shipper:'síp pơ',order:'o đơ',size:'xai',style:'xtai',fan:'phan',fans:'phan',idol:'ai đồ',game:'gêm',gaming:'gêm minh',chat:'chát',selfie:'xen phi',coffee:'cà phê',latte:'la tê',cappuccino:'ca pu chi nô',pizza:'pi da',hamburger:'ham bơ gơ',show:'sô',showroom:'sô rum',mall:'mon',spa:'xpa',gym:'dim',yoga:'giô ga',marketing:'ma két tinh',content:'con ten',creator:'cri ây tơ',subscribe:'sấp xcrai',channel:'chen nồ',music:'miu dích',playlist:'pờ lây lít',podcast:'pót cát',ebook:'i búc',feedback:'phít bách',deadline:'đét lai',meeting:'mi tinh',zoom:'dum',slide:'xlai',file:'phai',link:'linh',click:'clích',download:'đao lốt',upload:'ấp lốt',update:'ấp đết',version:'vơ sừn',bug:'bấc',test:'tét',cafe:'ca phê',ticket:'tích kết',taxi:'tắc xi',grab:'gráp',hotel:'hô ten',resort:'ri dọt',tour:'tua',camping:'cam pinh',picnic:'píc ních',party:'pa ti',happy:'háp pi',birthday:'bớt đây',sorry:'xo ri',hello:'he lô',hi:'hai',bye:'bai',thank:'thanh',thanks:'thanh',you:'diu'};
const VN_UNIT={'%':'phần trăm','đ':'đồng','k':'nghìn','K':'nghìn','tr':'triệu','ty':'tỷ','tỷ':'tỷ','kg':'ki lô gam','g':'gam','mg':'mi li gam','km':'ki lô mét','m':'mét','cm':'xen ti mét','mm':'mi li mét','l':'lít','ml':'mi li lít','m2':'mét vuông','m²':'mét vuông','h':'giờ','p':'phút','s':'giây','°C':'độ xê','°':'độ','$':'đô la','usd':'đô la'};
const vowel=/[aeiouyăâêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;
const isViWordLower=w=>/[ăâđêôơư]/i.test(w)||/[àáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ]/i.test(w);
function normVi(text){let t=' '+String(text)+' ';
 t=t.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu,' ');
 for(const[k,v]of Object.entries(VN_ABBR).sort((a,b)=>b[0].length-a[0].length))t=t.replace(new RegExp('(^|[^\\p{L}])'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=$|[^\\p{L}])','gu'),'$1'+v);
 // a shouted sentence (mostly capitals) is read as normal text
 {const L=t.match(/\p{L}/gu)||[],U=L.filter(c=>c!==c.toLocaleLowerCase('vi')).length;if(L.length>6&&U/L.length>.6)t=t.toLocaleLowerCase('vi')}
 t=t.replace(/(\p{L})-(\d)/gu,'$1 $2');
 // dates and times
 t=t.replace(/(ngày\s+)?\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/gi,(m,pre,d,mo,y)=>{d=+d;mo=+mo;if(d<1||d>31||mo<1||mo>12)return m;return(pre?pre:'ngày ')+vnNum(String(d))+' tháng '+vnNum(String(mo))+(y?' năm '+vnNum(y):'')});
 /* a:b read by context: aspect ratio, match score or clock time */
 t=t.replace(/\b(\d{1,2}):(\d{1,2})\b/g,(m,h,mi,off,str)=>{const bf=str.slice(Math.max(0,off-28),off).toLowerCase(),af=str.slice(off+m.length,off+m.length+22).toLowerCase(),
  RATIO=/(khung|tỉ lệ|tỷ lệ|kích thước|màn hình|video|clip|dọc|ngang|ratio|aspect|định dạng|shorts|tiktok|reels|youtube|ảnh|hình)/,TIME=/(lúc|giờ|sáng|trưa|chiều|tối|đêm|hẹn|khoảng|từ|đến|tới|bắt đầu|kết thúc|mở cửa|đóng cửa|ngày|hôm nay|mai)/,SCORE=/(tỉ số|tỷ số|thắng|thua|hoà|hòa|kết quả|ván|hiệp)/;
  const ratio=()=>vnNum(h)+' trên '+vnNum(mi),clock=()=>vnNum(h)+' giờ'+(+mi?' '+vnNum(mi)+' phút':'');
  if(SCORE.test(bf))return vnNum(h)+' '+vnNum(mi);if(RATIO.test(bf)||(RATIO.test(af)&&!TIME.test(bf)))return ratio();if(TIME.test(bf)||TIME.test(af))return mi.length===2&&+h<24&&+mi<60?clock():ratio();
  if(['9:16','16:9','4:3','3:4','1:1','4:5','5:4','21:9','3:2','2:3'].includes(h+':'+mi)||mi.length<2||+h>23||+mi>59)return ratio();return clock()});
 /* screen sizes such as 1080x1920 */
 t=t.replace(/\b(\d{2,5})\s?[x×]\s?(\d{2,5})\b/g,(m,a,b)=>vnNum(a)+' nhân '+vnNum(b));
 t=t.replace(/\b(\d{1,2})h(\d{1,2})?(?![\p{L}])/gu,(m,h,mi)=>vnNum(h)+' giờ'+(mi&&+mi?' '+vnNum(mi):''));
 t=t.replace(/\b(\d+)m(\d{1,2})\b/g,(m,a,b)=>vnNum(a)+' mét '+vnNum(b));
 t=t.replace(/\b(\d+)tr(\d)?(?![\p{L}])/gu,(m,a,b)=>vnNum(a)+' triệu'+(b?' '+VN_DIG[+b]+' trăm nghìn':''));
 // number + unit
 t=t.replace(/(\d[\d.,]*\d|\d)\s?(%|đ|kg|mg|km|cm|mm|ml|m²|m2|°C|°|k|K|g|m|l|s|p|tỷ)(?![\p{L}\d])/gu,(m,n,u)=>vnNumber(n)+' '+VN_UNIT[u]);
 t=t.replace(/\$\s?(\d[\d.,]*)/g,(m,n)=>vnNumber(n)+' đô la');
 // remaining numbers
 t=t.replace(/\b\d[\d.,]*\d\b|\b\d\b/g,m=>vnNumber(m));
 t=t.replace(/(\p{L})-(\d)/gu,'$1 $2');
 // symbols
 t=t.replace(/&/g,' và ').replace(/\+/g,' cộng ').replace(/@/g,' a còng ').replace(/#/g,' ').replace(/[*_~^|<>\[\]{}"“”«»]/g,' ').replace(/[()]/g,', ').replace(/…|\.\.\./g,', ').replace(/\s[-–—]\s/g,', ').replace(/\//g,' trên ');
 // words: loanwords, ALL CAPS
 t=t.replace(/[\p{L}][\p{L}'’]*/gu,w=>{const lw=w.toLocaleLowerCase('vi');if(VN_LOAN[lw]&&!isViWordLower(w))return VN_LOAN[lw];
  if(w.length>1&&w===w.toLocaleUpperCase('vi')&&w!==lw){if(isViWordLower(lw)||(w.length>3&&vowel.test(lw))||/^[^aeiouy]*[aeiouy]+(c|ch|m|n|ng|nh|p|t)?$/.test(lw))return lw;return lw.split('').map(c=>VN_LETTER[c]||c).join(' ')}return w});
 return t.replace(/\s+([,.!?;:])/g,'$1').replace(/,\s*,/g,',').replace(/\s+/g,' ').trim()}

const escRe=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function applyDict(t){for(const d of P.dict||[]){const a=(d.a||'').trim();if(!a)continue;t=t.replace(new RegExp('(^|[^\\p{L}\\p{N}])'+escRe(a)+'(?=$|[^\\p{L}\\p{N}])','giu'),'$1'+(d.b||''))}return t}
/* read like a person, not a parser: laughs, hesitations, chat shorthand, emoji, symbols (both languages; English also gets abbreviations) */
const LAUGH_EMO=/[\u{1F602}\u{1F923}\u{1F606}\u{1F605}\u{1F639}]/gu,EMO=/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{1F3FB}-\u{1F3FF}]/gu;
function laughWord(w,vi){const l=w.toLowerCase(),n=Math.min(3,Math.max(2,Math.round(l.length/2))),syl=/^(?:h[ie])+h?$/.test(l)?(l[1]==='i'?(vi?'hì':'hee'):(vi?'hê':'heh')):/^(?:ho)+h?$/.test(l)?(vi?'hô':'ho'):'ha';return Array(n).fill(syl).join(' ')}
function normTalk(t,vi){t=String(t).replace(LAUGH_EMO,vi?' ha ha! ':' ha ha! ').replace(EMO,' ');
 t=t.replace(/(^|[^\p{L}])((?:ha|he|hi|ho|kh|ak){2,}h?|(?:há|hí|hé|hì|hè){2,}|k{3,})(?=$|[^\p{L}])/giu,(m,p,w)=>p+(/^k+$|^(kh|ak)/i.test(w)?(vi?'ha ha':'ha ha'):laughWord(w.normalize('NFD').replace(/\p{M}/gu,''),vi))+'!');
 t=t.replace(/(^|[^\p{L}])(lol|lmao|lmfao|rofl)(?=$|[^\p{L}])/giu,'$1ha ha!');
 t=t.replace(/(^|[^\p{L}])h(m{2,}|mm+)(?=$|[^\p{L}])/giu,'$1hmm,').replace(/(^|[^\p{L}])(u+h+m*|u+m+|e+r+m+)(?=$|[^\p{L}])/giu,'$1$2,').replace(/(^|[^\p{L}])(ừ+m+|ờ+m*|ơ+)(?=$|[^\p{L}])/giu,'$1$2,');
 t=t.replace(/\.{4,}/g,'...').replace(/,\s*(\.\.\.|[,.])/g,',').replace(/([!?])\s*[,.]+/g,'$1');
 return t.replace(/([!?])(\s*[!?])+/g,'$1')}
const EN_ABBR={'e.g.':'for example','i.e.':'that is','etc.':'et cetera','vs.':'versus','vs':'versus','w/':'with','w/o':'without','omg':'oh my god','btw':'by the way','idk':'I don\'t know','imo':'in my opinion','tbh':'to be honest','thx':'thanks','pls':'please','plz':'please','asap':'as soon as possible','diy':'D I Y','faq':'F A Q','approx.':'approximately','mr.':'mister','mrs.':'missus','dr.':'doctor','u':'you','ur':'your','b4':'before','gr8':'great','tmr':'tomorrow','msg':'message','ok':'okay','min':'minutes','mins':'minutes','sec':'seconds','hr':'hour','hrs':'hours'};
function normEn(t){t=' '+t+' ';
 t=t.replace(/(^|[\s(])([a-z0-9.\/]+)(?=$|[\s,!?;:)])/gi,(m,p,w)=>{const k=w.toLowerCase(),k2=k.replace(/[.,]$/,'');const v=EN_ABBR[k]??EN_ABBR[k2];return v==null?m:p+v+(k!==k2&&EN_ABBR[k]==null?k.slice(-1):'')});
 t=t.replace(/\$\s?(\d[\d,]*(?:\.\d+)?)\s?(k|m|bn)?\b/gi,(m,n,u)=>n+(u?{k:' thousand',m:' million',bn:' billion'}[u.toLowerCase()]:'')+' dollars').replace(/(\d)\s?%/g,'$1 percent').replace(/(\d)\s?k\b/gi,'$1 thousand')
  .replace(/&/g,' and ').replace(/\s\+\s/g,' plus ').replace(/@(\w+)/g,'at $1').replace(/#(\w+)/g,'hashtag $1').replace(/(\d)\s?[x×]\s?(\d)/g,'$1 by $2')
  .replace(/[*_~^|<>\[\]{}"“”«»]/g,' ').replace(/…/g,'...').replace(/\s[-–—]\s/g,', ');
 /* ALL-CAPS shouting is read as a word, short acronyms (NASA stays, FBI is spelled by espeak) are left alone */
 t=t.replace(/\b[A-Z]{4,}\b/g,w=>/[AEIOUY]/.test(w)?w.toLowerCase():w);
 return t.replace(/\s+([,.!?;:])/g,'$1').replace(/,\s*,/g,',').replace(/\s+/g,' ').trim()}
const prepText=(t,vi)=>{t=applyDict(String(t));if(P.voice.norm===false)return t;t=normTalk(t,vi);return vi?normVi(t):normEn(t)};
/* ---------- voices: AI voices (Piper, rendered into the MP4) + device voices (preview only) ---------- */
const SY=window.speechSynthesis||null;let VOICES=[],lastSpoken=-1;
function softRender(){const ae=document.activeElement;if((tab==='audio'||tab==='scene')&&!(ae&&ae.closest('#pp')&&/^(TEXTAREA|INPUT)$/.test(ae.tagName)&&ae.type!=='checkbox'&&ae.type!=='range'))renderProps()}
/* device voices that sound like toys or 1990s robots (macOS novelty + Eloquence voices): never offered */
const JUNK_VOICE=/^(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|junior|kathy|organ|pipe organ|princess|ralph|superstar|trinoids|whisper|wobble|zarvox|fred|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley|agnes|bruce|vicki|victoria)\b/i;
function loadVoices(){if(!SY)return;let list=[];try{list=SY.getVoices().filter(v=>/^(vi|en)/i.test(v.lang)&&!JUNK_VOICE.test(v.name))}catch(e){}const sig=v=>v.map(x=>x.name).join('|');if(sig(list)===sig(VOICES))return;VOICES=list;softRender()}
/* voices arrive late and some frames never fire voiceschanged: listen and also poll for a while */
if(SY){try{loadVoices();SY.addEventListener('voiceschanged',loadVoices)}catch(e){}let n=0;const iv=setInterval(()=>{loadVoices();if(++n>40)clearInterval(iv)},500);document.addEventListener('pointerdown',()=>loadVoices(),{passive:true})}
const isVi=t=>/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹáàãéèíìóòõúùý]/i.test(t);
const scriptOf=s=>(s.script&&s.script.trim())||s.texts.map(t=>t.text.replace(/\n/g,' ')).join('. ');
const LANG=vi=>vi?'vi':'en',LNAME=vi=>vi?'tiếng Việt':'tiếng Anh';
const vQ=v=>/natural/i.test(v.name)?3:/online|neural|premium|enhanced/i.test(v.name)?2:(/google/i.test(v.name)||v.localService===false)?1:0;
const vTag=q=>['cơ bản','khá','tự nhiên','tự nhiên ★'][q];
/* voices the user chose to hide from every list (kept per browser) */
const HKEY='xuong-video-hidden-voices';let HID=new Set();try{const h=localStorage.getItem(HKEY);HID=new Set(h?JSON.parse(h):[]);if(!localStorage.getItem(HKEY+'-init')){localStorage.setItem(HKEY+'-init','1');HID.add('pat:linh');localStorage.setItem(HKEY,JSON.stringify([...HID]))}}catch(e){}
const saveHid=()=>{try{localStorage.setItem(HKEY,JSON.stringify([...HID]))}catch(e){}};
const isHidden=id=>HID.has(id)||(id.startsWith('dev:')&&HID.has('pat:linh')&&/\blinh\b/i.test(id.slice(4)));
const vListAll=vi=>VOICES.filter(v=>v.lang.toLowerCase().startsWith(LANG(vi))).sort((a,b)=>vQ(b)-vQ(a));
const vList=vi=>vListAll(vi).filter(v=>!isHidden('dev:'+v.name));
const PIPER={init:null,wasm:null,data:null,models:{},stored:{}};
/* null = unknown, false = the ort/ and piper/ folders are not served next to this page (e.g. inside Claude) */
let PIPER_OK=null;
/* USE_EMB: the offline bundle (opened from disk or served locally) ships the runtime as embed/*.js */
const IS_FILE=location.protocol==='file:',USE_EMB=IS_FILE||!!window.__BUNDLED,EMB={};
if(USE_EMB)PIPER_OK=true;else fetch(new URL('ort/ort.all.min.js',document.baseURI).href,{method:'HEAD',cache:'no-store'}).then(r=>{PIPER_OK=r.ok&&!/text\/html/i.test(r.headers.get('content-type')||'')}).catch(()=>{PIPER_OK=false}).finally(()=>{if(tab==='audio')softRender()});
/* only voices whose licence allows commercial use are offered */
const PIPER_LINKS=[
 ['vi','quangdung/Piper_checkpoint','Tiếng Việt · nhiều giọng · MIT (cần đăng nhập Hugging Face)','https://huggingface.co/quangdung/Piper_checkpoint'],
 ['en','en_US-ljspeech-high','English (US) · nữ · public domain','https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/ljspeech/high']];
/* voices trained on non-commercial or unknown-licence data: refused and removed */
const NC_VOICE=/(ryan|lessac|vivos|25hours)/i;
const idb=(()=>{let dbp=null;const open=()=>dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open('xuong-video-piper',1);r.onupgradeneeded=()=>r.result.createObjectStore('m');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
 const tx=async(mode,fn)=>{const db=await open();return new Promise((res,rej)=>{const t=db.transaction('m',mode),st=t.objectStore('m'),q=fn(st);t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error||new Error('Bộ nhớ trình duyệt đầy'))})};
 return{get:k=>tx('readonly',st=>st.get(k)),put:(k,v)=>tx('readwrite',st=>st.put(v,k)),del:k=>tx('readwrite',st=>st.delete(k))}})();
const loadScript=src=>new Promise((res,rej)=>{if(document.querySelector(`script[data-src="${src}"]`))return res();const s=document.createElement('script');s.src=src;s.dataset.src=src;s.onload=res;s.onerror=()=>rej(new Error('Không tải được '+src));document.head.appendChild(s)});
async function embedBuf(name){if(EMB[name])return EMB[name];const src=new URL('embed/'+name+'.js',document.baseURI).href;if(!(window.__EMBED&&window.__EMBED[name])){const old=document.querySelector(`script[data-src="${src}"]`);if(old)old.remove()}await loadScript(src);const b64=window.__EMBED&&window.__EMBED[name];if(!b64)throw new Error('Thiếu dữ liệu nhúng embed/'+name+'.js');
 /* decode in slices of ~2 MB with a pause between them: a voice or AI model is tens of MB and decoding it in one go
    froze the page for a moment (e.g. the first press of ▶ when the preview reads lines aloud) */
 const out=new Uint8Array(Math.floor(b64.length*3/4)-(b64.endsWith('==')?2:b64.endsWith('=')?1:0)),SL=1<<21;let o=0;
 for(let k=0;k<b64.length;k+=SL){const bin=atob(b64.slice(k,k+SL));for(let i=0;i<bin.length;i++)out[o++]=bin.charCodeAt(i);if(k+SL<b64.length)await new Promise(r=>setTimeout(r,0))}
 const buf=out.buffer;delete window.__EMBED[name];return EMB[name]=buf}
const fetchBuf=async u=>{if(USE_EMB)return embedBuf(u.split('/').pop());const r=await fetch(u);if(!r.ok)throw new Error('Không tải được '+u+' ('+r.status+')');return r.arrayBuffer()};
/* espeak-ng data ships inside a wasm custom section (served type); unwrap the raw bytes */
function unwrapWasmData(buf){const u=new Uint8Array(buf);let p=9;const leb=()=>{let r=0,sh=0,b;do{b=u[p++];r+=(b&127)*2**sh;sh+=7}while(b&128);return r};const size=leb(),start=p,nl=leb();p+=nl;return buf.slice(p,start+size)}
const step=async(label,fn)=>{try{return await fn()}catch(e){throw new Error(label+': '+((e&&e.message)||e))}};
/* voices run in the shared AI worker (ONNX Runtime 1.31, WebAssembly); only the phonemizer lives on the page */
function piperInit(){if(PIPER.init)return PIPER.init;PIPER.init=(async()=>{const base=document.baseURI;
  if(PIPER_OK===false)throw new Error('Bản này thiếu bộ chạy giọng AI (thư mục ort/ và piper/ cạnh file HTML). Hãy dùng bản tự host, hoặc ghi âm / chèn file mp3.');
  await step('Tải bộ chạy giọng (ONNX)',()=>aiStart());
  await step('Tải bộ phân tích phát âm',()=>loadScript(new URL('piper/piper_phonemize.js',base).href));
  [PIPER.wasm,PIPER.data]=await step('Tải dữ liệu phát âm',()=>Promise.all([fetchBuf(new URL('piper/piper_phonemize.wasm',base).href),fetchBuf(new URL('piper/espeak-data.wasm',base).href).then(unwrapWasmData)]))})();
 PIPER.init.catch(()=>{PIPER.init=null});return PIPER.init}
/* a voice model in the worker: {key,cfg,inputs} */
async function voiceLoad(name,cfg,getBuf){await piperInit();const L=await step('Khởi động giọng AI',()=>aiLoad('voice:'+name,'v1',getBuf,'wasm'));return PIPER.models[name]={key:'voice:'+name,cfg,inputs:L.inputs,outputs:L.outputs}}
/* one WASM instance for all sentences of a text (instantiating it per sentence was slow and spiked memory) */
async function phonemize(text,voice){return phonemizeAll([text],voice)}
async function phonemizeAll(texts,voice){const lines=[],errs=[];const mod=await window.createPiperPhonemize({print:l=>lines.push(l),printErr:l=>errs.push(l),wasmBinary:PIPER.wasm,getPreloadedPackage:()=>PIPER.data,locateFile:f=>new URL('piper/'+f,document.baseURI).href,noInitialRun:true});
 mod.callMain(['-l',voice,'--input',JSON.stringify(texts.map(text=>({text}))),'--espeak_data','/espeak-ng-data']);
 const out=lines.map(l=>{try{const j=JSON.parse(l);return{ids:j.phoneme_ids||[],ph:j.phonemes||[]}}catch(e){return null}}).filter(a=>a&&(a.ids.length||a.ph.length));if(!out.length)throw new Error('Không phân tích được phát âm'+(errs.length?': '+errs[0]:''));return out}
const langOfModel=(name,cfg)=>{const v=String(cfg&&cfg.espeak&&cfg.espeak.voice||name||'').toLowerCase();return v.startsWith('vi')?'vi':'en'};
const defCfg=name=>({audio:{sample_rate:/x_low/.test(name)?16000:22050},espeak:{voice:/^en/i.test(name)?'en-us':'vi'},inference:{noise_scale:.667,length_scale:1,noise_w:.8},num_speakers:1});
/* voices bundled with the tool: no upload needed, fetched from the tool's own files on first use */
/* voices installed into the bundle with them-giong.py: voices/manifest.js sets window.__VOICES */
const BUILTIN=Array.isArray(window.__VOICES)?window.__VOICES.filter(v=>v&&v.name&&v.file&&!NC_VOICE.test(v.name)):[];
function addBuiltins(){for(const b of BUILTIN)if(!PIPER.stored[b.name])PIPER.stored[b.name]={name:b.name,lang:b.lang,size:b.size,speakers:b.speakers||1,builtin:true}}
addBuiltins();
/* the user's own voices first, then the best-sounding bundled ones (high > medium > low): the first one is the language's automatic voice */
const vQual=n=>/high/.test(n)?3:/medium/.test(n)?2:/low/.test(n)?1:2;
const aiVoices=vi=>Object.values(PIPER.stored).filter(m=>m.lang===LANG(vi)&&!isHidden('piper:'+m.name)).sort((a,b)=>(!!a.builtin-!!b.builtin)||(vQual(b.name)-vQual(a.name)));
const hasAI=()=>PIPER_OK!==false&&Object.keys(PIPER.stored).length>0;
/* which voice a language uses: the chosen one, else the first AI voice, else the best device voice */
function resolveVoice(vi){let sel=P.voice[LANG(vi)]||'';if(isHidden(sel))sel='';
 if(sel.startsWith('piper:')&&PIPER.stored[sel.slice(6)]&&PIPER_OK!==false)return{type:'ai',name:sel.slice(6)};
 if(sel.startsWith('dev:')){const v=VOICES.find(x=>x.name===sel.slice(4));if(v)return{type:'dev',voice:v}}
 const a=PIPER_OK===false?null:aiVoices(vi)[0];if(a)return{type:'ai',name:a.name};const v=vList(vi)[0];return v?{type:'dev',voice:v}:null}
async function idxSave(){try{await idb.put('index',Object.values(PIPER.stored).filter(m=>!m.builtin).map(m=>m.name))}catch(e){}}
async function piperRefreshStored(){
 for(const k of['vi','en']){try{const m=await idb.get('meta-'+k);if(m){const rec=await idb.get('model-'+k);if(rec){m.lang=k;await idb.put('model:'+m.name,rec);await idb.put('meta:'+m.name,m);PIPER.stored[m.name]=m}await idb.del('model-'+k);await idb.del('meta-'+k)}}catch(e){}}
 try{for(const n of(await idb.get('index'))||[]){const m=await idb.get('meta:'+n);if(m)PIPER.stored[n]=m}}catch(e){}
 for(const n of Object.keys(PIPER.stored))if(NC_VOICE.test(n)){delete PIPER.stored[n];delete PIPER.models[n];try{await idb.del('model:'+n);await idb.del('meta:'+n)}catch(e){}for(const k of['vi','en'])if(P.voice[k]==='piper:'+n)P.voice[k]='';P.chars.forEach(c=>{if(c.voice==='piper:'+n)c.voice=''})}
 try{if(!localStorage.getItem('xuong-video-rm-vivn')){localStorage.setItem('xuong-video-rm-vivn','1');for(const n of Object.keys(PIPER.stored))if(/^vi_VN-/i.test(n))await piperDel(n)}}catch(e){}
 addBuiltins();await idxSave()}
async function piperAddFiles(files){const onnx=files.find(f=>/\.onnx$/i.test(f.name)),js=files.find(f=>/\.json$/i.test(f.name));if(!onnx)throw new Error('Hãy chọn file .onnx của giọng (kèm file .onnx.json cùng tên)');
 const name=onnx.name.replace(/\.onnx$/i,'');if(NC_VOICE.test(name))throw new Error('Giọng '+name+' được huấn luyện trên dữ liệu không cho phép dùng thương mại, nên tool không nhận. Hãy chọn giọng khác trong mục “Tải giọng AI ở đâu?”.');let cfg=null;if(js){try{cfg=JSON.parse(await js.text())}catch(e){throw new Error('File .json không hợp lệ')}}if(!cfg){cfg=defCfg(name);toast('Thiếu file .onnx.json: dùng cấu hình mặc định, giọng có thể sai cao độ')}
 const lang=langOfModel(name,cfg),buf=await onnx.arrayBuffer();let meta=null;
 modal(`<h2>Đang nạp giọng ${esc(name)}</h2><p class="note">Lần đầu cần tải bộ chạy giọng (khoảng 30 MB) và khởi động model, mất vài giây đến một phút.</p><div class="prog"><i style="width:60%"></i></div>`);
 try{AI.loaded['voice:'+name]=null;await voiceLoad(name,cfg,async()=>buf);
  meta={name,lang,size:buf.byteLength,speakers:cfg.num_speakers||1};PIPER.stored[name]=meta;P.voice[lang]='piper:'+name;
  try{await idb.put('model:'+name,{buf,cfg});await idb.put('meta:'+name,meta);await idxSave()}catch(e){toast('Không lưu được giọng vào trình duyệt; lần sau cần nạp lại')}}
 finally{hideModal()}return meta}
async function piperDel(name){if(PIPER.stored[name]&&PIPER.stored[name].builtin)return;delete PIPER.models[name];try{if(AI.w&&AI.loaded['voice:'+name]){delete AI.loaded['voice:'+name];aiCall({t:'drop',key:'voice:'+name}).catch(()=>{})}}catch(e){}delete PIPER.stored[name];for(const k of['vi','en'])if(P.voice[k]==='piper:'+name)P.voice[k]='';try{await idb.del('model:'+name);await idb.del('meta:'+name)}catch(e){}await idxSave()}
async function piperModel(name){if(PIPER.models[name]&&AI.loaded[PIPER.models[name].key])return PIPER.models[name];const bi=PIPER.stored[name]&&PIPER.stored[name].builtin&&BUILTIN.find(b=>b.name===name);
 if(bi){toast('Đang nạp giọng có sẵn '+name+' (lần đầu mất vài giây)…');return voiceLoad(name,bi.cfg,async()=>{const buf=await step('Nạp giọng có sẵn',()=>embedBuf(bi.file));delete EMB[bi.file];return buf})}
 let rec=null;try{rec=await idb.get('model:'+name)}catch(e){throw new Error('Trình duyệt chặn bộ nhớ lưu giọng, hãy nạp lại giọng '+name)}if(!rec)throw new Error('Không tìm thấy giọng '+name+', hãy nạp lại');return voiceLoad(name,rec.cfg,async()=>rec.buf)}
const SYN=new Map();
async function synth(text,name,opt={}){text=prepText(String(text).replace(/\s+/g,' ').trim(),isVi(text));if(!text)throw new Error('Cảnh chưa có lời đọc');const V={...P.voice,spk:opt.spk??P.voice.spk,rate:(P.voice.rate||1)*(opt.rate||1)},cf=cuteF(opt),key=[name,V.rate,V.var,V.spk,cf,text].join('|');if(SYN.has(key))return SYN.get(key);
 const m=await piperModel(name),cfg=m.cfg,vi=isVi(text),sr=(cfg.audio&&cfg.audio.sample_rate)||22050,inf=cfg.inference||{},ns=(inf.noise_scale??.667)*V.var,ls=(inf.length_scale??1)/(V.rate||1)*cf,nw=(inf.noise_w??.8)*V.var;
 const voice=(cfg.espeak&&cfg.espeak.voice)||(vi?'vi':'en-us'),parts=(text.match(/[^.!?…;\n]+[.!?…;]*/g)||[text]).map(x=>x.trim()).filter(x=>/[\p{L}\p{N}]/u.test(x)),sents=parts.length?await step('Phân tích phát âm',()=>phonemizeAll(parts,voice)):[];
 const hasSid=(m.inputs||[]).includes('sid'),chunks=[],idm=cfg.phoneme_id_map,nsym=cfg.num_symbols||0;
 /* map phonemes with the voice's own phoneme_id_map (as Piper does); symbols the voice was not trained on, such as tone digits, are skipped */
 const toIds=x=>{if(!idm||!x.ph.length)return nsym?x.ids.filter(i=>i<nsym):x.ids;const pad=idm._||[0],out=[...(idm['^']||[1]),...pad];for(const ph of x.ph){const v=idm[ph];if(v)out.push(...v,...pad)}out.push(...(idm.$||[2]));return out};
 for(const x of sents){const ids=toIds(x);if(ids.length<4)continue;const feeds={input:{type:'int64',data:BigInt64Array.from(ids,BigInt),dims:[1,ids.length]},input_lengths:{type:'int64',data:BigInt64Array.from([BigInt(ids.length)]),dims:[1]},scales:{data:Float32Array.from([ns,ls,nw]),dims:[3]}};
  if(hasSid)feeds.sid={type:'int64',data:BigInt64Array.from([BigInt(Math.min(V.spk|0,(cfg.num_speakers||1)-1))]),dims:[1]};
  const out=await step('Chạy giọng AI',()=>aiExec(m.key,feeds,'output'));chunks.push(out.data)}
 const gap=Math.round(sr*.22),pad=Math.round(sr*.08),len=chunks.reduce((a,c)=>a+c.length,0)+gap*Math.max(0,chunks.length-1)+pad*2;let peak=0;for(const c of chunks)for(let i=0;i<c.length;i++){const v=Math.abs(c[i]);if(v>peak)peak=v}
 const g=peak>0?Math.min(4,.92/peak):1,data=new Float32Array(len);let o=pad;chunks.forEach(c=>{for(let j=0;j<c.length;j++)data[o+j]=c[j]*g;o+=c.length+gap});
 /* cute voice: synthesized slower by cf, then resampled faster by cf = higher pitch at the original pace */let fin=data;if(Math.abs(cf-1)>.001){const nl=Math.floor(len/cf);fin=new Float32Array(nl);for(let i=0;i<nl;i++){const x=i*cf,j=x|0,fr=x-j;fin[i]=data[j]*(1-fr)+(data[j+1]||0)*fr}}
 const ab=new AudioBuffer({length:fin.length,sampleRate:sr,numberOfChannels:1});ab.copyToChannel(fin,0);{let t=pad;ab.segs=chunks.map(c=>{const g=({t0:t/sr/cf,t1:(t+c.length)/sr/cf});t+=c.length+gap;return g})}if(SYN.size>40)SYN.delete(SYN.keys().next().value);SYN.set(key,ab);return ab}
let pvSrc=null;
function playBuf(buf,offset=0){return new Promise(res=>{try{actx=actx||new AudioContext();actx.resume();if(pvSrc)try{pvSrc.stop()}catch(e){}const s=actx.createBufferSource();s.buffer=buf;s.connect(actx.destination);s.onended=()=>res();s.start(0,Math.min(Math.max(0,offset),Math.max(0,buf.duration-.05)));pvSrc=s}catch(e){res()}})}
let spkGen=0,learned=false;function stopSpeak(){spkGen++;try{if(SY)SY.cancel()}catch(e){}if(pvSrc){try{pvSrc.stop()}catch(e){}pvSrc=null}}
function speakDevice(text,v,rate=1,queue=false){text=prepText(String(text),isVi(text)||/\d/.test(text));return new Promise(res=>{if(!SY)return res(0);if(!queue)try{SY.cancel()}catch(e){}const u=new SpeechSynthesisUtterance(text),vi=isVi(text);u.lang=vi?'vi-VN':'en-US';if(v){try{u.voice=v;u.lang=v.lang}catch(e){}}u.rate=Math.min(2,(P.voice.rate||1)*rate);u.pitch=Math.min(2,1+(+K().cute||0)*.1);const gen=spkGen;let t0=performance.now();u.onstart=()=>{t0=performance.now()};u.onend=()=>res(gen===spkGen?(performance.now()-t0)/1000:0);u.onerror=()=>res(0);SY.speak(u)})}
/* preview a line with the voice its language resolves to */
async function speakR(text,r){text=String(text).trim();if(!text)return 0;if(!r){toast('Chưa có giọng '+LNAME(isVi(text))+' nào');return 0}
 if(r.type==='ai'){const buf=await synth(text,r.name,r);await playBuf(buf);return buf.duration}return speakDevice(text,r.voice,r.rate||1)}
async function speak(text){return speakR(text,resolveVoice(isVi(text)))}
const speakScene=s=>speakR(scriptOf(s),sceneVoice(s));
/* ---------- characters (dialogue) ---------- */
const charOf=s=>s&&s.speaker?P.chars.find(c=>c.id===s.speaker):null;
function resolveSel(sel){sel=sel||'';if(isHidden(sel))return null;if(sel.startsWith('piper:')&&PIPER.stored[sel.slice(6)]&&PIPER_OK!==false)return{type:'ai',name:sel.slice(6)};if(sel.startsWith('dev:')){const v=VOICES.find(x=>x.name===sel.slice(4));if(v)return{type:'dev',voice:v}}return null}
function sceneVoice(s){const vi=isVi(scriptOf(s)),c=charOf(s);if(c){const r=resolveSel(c.voice)||resolveVoice(vi);return r?{...r,spk:c.spk|0,rate:c.rate||1,char:c}:null}return resolveVoice(vi)}
const FEM=/(female|woman|lessac|amy|kristin|kathleen|jenny|alba|cori|ljspeech|vais1000|25hours|aria|michelle|emma|ava|sonia|libby|hoaimy|samantha|zira|susan|natasha|clara|lolem|tuongvy|yennhi|quynhtrang|baohan|chauanh|mailinh|thuminh|nữ)/i,MAL=/(male|\bman\b|ryan|alan|joe|danny|kusal|arctic|guy|christopher|eric|roger|steffan|brian|andrew|namminh|giahieu|minhkhang|quockhanh|thanhduy|nguyenhieu|\ban\b|david|mark|george|thomas|william|\bnam\b)/i;
const genderOfName=n=>FEM.test(n)?'f':MAL.test(n)?'m':'';
const NAME_F=/^(anna|emma|lisa|mia|sarah|sara|lily|lucy|amy|kate|jane|mary|linda|olivia|sophia|chloe|grace|ella|zoe|nina|linh|lan|mai|hoa|trang|ngọc|thảo|hương|vy|nhi|hà|my)$/i,NAME_M=/^(tom|john|david|mike|michael|james|jack|ben|sam|leo|max|peter|paul|mark|alex|ryan|daniel|kevin|nam|minh|hùng|tuấn|long|huy|khoa|bảo|quân|đức|phong|an)$/i;
const genderOfPerson=n=>NAME_F.test(n.trim())?'f':NAME_M.test(n.trim())?'m':'';
const GN={f:'nữ',m:'nam'};
/* speaker genders measured from pitch (male < 190 Hz, female > 229 Hz), best-sounding first */
const SPK_GENDER={vivos:{m:[8, 45, 55, 46, 33, 50, 43, 41, 51, 38, 54, 25, 47, 48, 28, 30, 39, 49, 44, 2, 37, 7, 53, 36, 5, 9, 34, 52, 35, 6, 42, 56, 29, 57],f:[14, 26, 20, 21, 24, 60, 15, 23, 40, 63, 12, 4, 13, 11, 61, 31, 27, 58, 3, 17, 62, 64, 18, 1, 22, 32, 59, 16, 19, 0, 10]}};
const spkMap=name=>{for(const k in SPK_GENDER)if(String(name).includes(k))return SPK_GENDER[k];return null};
function spkOptions(name,n){const g=spkMap(name);if(!g)return null;return[...g.m.map((k,i)=>[k,'Nam '+(i+1)]),...g.f.map((k,i)=>[k,'Nữ '+(i+1)])].filter(o=>o[0]<n)}
/* every voice entry a character could use: AI voices (each speaker of a multi-speaker model) then device voices */
function voiceEntries(lang){const out=[];for(const m of Object.values(PIPER.stored)){if(lang&&m.lang!==lang||isHidden('piper:'+m.name))continue;const g=genderOfName(m.name),sm=spkMap(m.name),qq=(m.builtin?0:20)+(/high/.test(m.name)?3:/medium/.test(m.name)?2:/x_low/.test(m.name)?0:/low/.test(m.name)?1:1);if(sm){[['m',sm.m],['f',sm.f]].forEach(([gg,list])=>list.forEach((k,i)=>{if(k<(m.speakers||1))out.push({sel:'piper:'+m.name,spk:k,g:gg,ai:1,q:qq-i*.01})}))}else for(let k=0;k<Math.min(m.speakers||1,12);k++)out.push({sel:'piper:'+m.name,spk:k,g:(m.speakers||1)>1?'':g,ai:1,q:qq})}
 for(const v of VOICES){if(lang&&!v.lang.toLowerCase().startsWith(lang)||isHidden('dev:'+v.name))continue;out.push({sel:'dev:'+v.name,spk:0,g:genderOfName(v.name),ai:0,q:vQ(v)})}return out}
/* a character's gender became known or changed (gender select, preset, library picture): if its voice was picked
   automatically and does not fit, pick a fitting one and re-read its lines. A voice the user picked by hand is kept. */
function charFitVoice(c){if(!c||c.voiceManual||!c.gender)return false;const e=voiceEntries(c.lang||'').find(x=>x.sel===c.voice&&(x.spk|0)===(c.spk|0));if(e&&(!e.g||e.g===c.gender))return false;
 c.voice='';c.spk=0;assignVoices([c]);dropStaleVoices();return true}
function assignVoices(list,aiOnly){const used=new Set(P.chars.filter(c=>c.voice&&!list.includes(c)).map(c=>c.voice+'#'+(c.spk|0)));
 for(const c of list){const ents=voiceEntries(c.lang||'').filter(e=>!aiOnly||e.ai),score=e=>(e.ai?100:0)+(e.q||0)+(c.gender&&e.g===c.gender?50:0)-(c.gender&&e.g&&e.g!==c.gender?60:0)-(used.has(e.sel+'#'+e.spk)?80:0);ents.sort((a,b)=>score(b)-score(a));const e=ents[0];if(e){c.voice=e.sel;c.spk=e.spk;used.add(e.sel+'#'+e.spk)}}voiceDistinct(list)}

/* characters that end up on the same AI voice still sound different: a boy on a female voice reads deeper, a girl on a male voice higher,
   others of the same voice get a small pitch step. Only characters just given a voice automatically are touched; voices and pitch the user chose are kept. */
function voiceDistinct(list){const by={};for(const c of P.chars||[]){if(c.cuteAuto&&list.includes(c)){delete c.cute;delete c.cuteAuto}if(String(c.voice||'').startsWith('piper:'))(by[c.voice+'#'+(c.spk|0)]=by[c.voice+'#'+(c.spk|0)]||[]).push(c)}
 const auto=list;for(const list of Object.values(by)){if(list.length<2)continue;const vg=genderOfName(list[0].voice.slice(6));let k=0;
  for(const c of list){if(c.cute!=null&&c.cute!==''||!auto.includes(c))continue;const p=c.gender==='m'&&vg==='f'?-5:c.gender==='f'&&vg==='m'?4:k++?[3,-2,5,-4][(k-2)%4]:0;if(p){c.cute=p;c.cuteAuto=1}}}}function syncCharTags(c){if(!c)return;for(const sc of P.scenes)for(const L of sc.texts)if(L.char===c.id&&L.role==='name'){L.text=c.name;L.boxColor=c.color}dirty=true;drawThumbs();renderScenes()}
const PAL=['#ff3d6e','#3d8bff','#ffb21a','#2ec27e','#a35dff','#ff7a1a'];
function newChar(o={}){const n=P.chars.length;return{id:uid(),name:'Nhân vật '+(n+1),gender:'',lang:'',voice:'',spk:0,rate:1,color:PAL[n%PAL.length],side:n%2?'right':'left',...o}}
function voiceOptsAll(cur){const o=(v,l)=>`<option value="${esc(v)}"${cur===v?' selected':''}>${esc(l)}</option>`,ai=Object.values(PIPER.stored).filter(m=>!isHidden('piper:'+m.name)),dev=[...vList(1),...vList(0)];
 return o('','Tự chọn giọng hợp vai')+(ai.length?`<optgroup label="Giọng AI · có trong video">${ai.map(m=>{const g=genderOfName(m.name);return o('piper:'+m.name,m.name+' · '+(m.lang==='vi'?'Việt':'Anh')+((m.speakers||1)>1?' · '+m.speakers+' người':g?' · '+GN[g]:''))}).join('')}</optgroup>`:'')+
  (dev.length?`<optgroup label="Giọng của máy · chỉ nghe thử">${dev.map(v=>{const g=genderOfName(v.name);return o('dev:'+v.name,v.name.replace(/ - .*$/,'')+' · '+(v.lang.toLowerCase().startsWith('vi')?'Việt':'Anh')+(g?' · '+GN[g]:''))}).join('')}</optgroup>`:'')}
function charCard(c,i){const r=resolveSel(c.voice),m=r&&r.type==='ai'?PIPER.stored[r.name]:null;
 return `<div class="chr" data-pfc="${esc(c.id)}" style="--c:${esc(c.color)}"><div class="row">${F.inp('c'+i+':name','Tên')}${F.sel('c'+i+':gender','Giới tính',[['','Không rõ'],['f','Nữ'],['m','Nam']])}</div>
 <label class="f"><span>Giọng</span><select data-b="c${i}:voice" data-r>${voiceOptsAll(c.voice||'')}</select></label>${r?(r.type==='ai'?'<span class="tag ok">Có trong video</span>':'<span class="tag">Chỉ nghe thử</span>'):''}
 ${m&&(m.speakers||1)>1?(spkOptions(m.name,m.speakers)?F.sel('c'+i+':spk','Người đọc',spkOptions(m.name,m.speakers)):F.num('c'+i+':spk','Người đọc trong giọng này (0–'+(m.speakers-1)+')',0,m.speakers-1,1)):''}
 <div class="row">${F.rng('c'+i+':rate','Tốc độ',.7,1.4,.05,'×')}${F.col('c'+i+':color','Màu')}</div>${F.sel('c'+i+':side','Bong bóng chat',[['left','Bên trái'],['right','Bên phải']])}
 <div class="bar"><button class="btn sm" data-act="ch-say" data-i="${i}">▶ Nghe thử</button><button class="btn sm" data-act="ch-del" data-i="${i}">Xoá</button></div></div>`}
const estDur=t=>{const w=String(t).trim().split(/\s+/).filter(Boolean).length;return Math.max(2,Math.round((w/(isVi(t)?3.4:2.5)/(P.voice.rate||1)+.8)*10)/10)};
const tailPad=s=>.4+(s.trans.type!=='none'&&P.scenes.indexOf(s)<P.scenes.length-1?s.trans.d:0);
/* ---------- automatic scene durations ---------- */
/* where speech really ends in a voice clip (trailing silence trimmed) */
function speechEnd(m){if(m.sEnd!=null)return m.sEnd;let e=m.dur||0;if(m.buf){const d=m.buf.getChannelData(0),sr=m.buf.sampleRate;let i=d.length-1;while(i>0&&Math.abs(d[i])<.012)i--;e=Math.min(m.dur,(i+1)/sr+.05)}return m.sEnd=e}
/* voice: delay + speech + breath; no voice: on-screen reading time; never shorter than text animations; plus the outgoing transition */
function autoDur(s,i){const last=i>=P.scenes.length-1,tr=last||s.trans.type==='none'?0:s.trans.d,vm=MEDIA[s.voice.media],texts=s.texts.filter(L=>String(L.text).trim());
 const anim=Math.max(0,...texts.map(L=>L.end>0?L.end+.2:(L.start||0)+(REVEAL.includes(L.anIn)&&L.role!=='name'&&L.role!=='tr'&&scriptOf(s).trim()?0:(L.inD||0))+.5));let core;
 const lead=voiceOffset(i);if(vm&&vm.dur)core=lead+speechEnd(vm)+pOut();
 else{const words=texts.filter(L=>L.role!=='name'&&L.role!=='tr').map(L=>L.text).join(' ').split(/\s+/).filter(Boolean).length,vi=isVi(texts.map(L=>L.text).join(' ')),bm=MEDIA[s.bg.media];
  core=words?words/(vi?3.2:2.6)+.8:2.5;const est=speechEst(s);if(est>0)core=Math.max(core,lead+est+pOut());if(s.bg.type==='media'&&bm&&bm.kind==='video'&&!words)core=Math.min(60,Math.max(.5,bm.dur-(+s.bg.vin||0)))}
 return Math.round((Math.max(1.5,core,anim,kidsMin(s))+tr)*10)/10}
/* how long the spoken line lasts: generated voice length, or a measured/estimated device-voice length */
const EST=new Map();
function speechEst(s){const sp=scriptOf(s).trim();if(!sp)return 0;if(s.mText===sp&&s.mDur>0)return s.mDur;const key=sp+'|'+(P.voice.norm!==false)+'|'+JSON.stringify(P.dict||[]);let n=EST.get(key);
 if(n==null){n=prepText(sp,isVi(sp)||/\d/.test(sp)).split(/\s+/).filter(Boolean).length;if(EST.size>500)EST.clear();EST.set(key,n)}return n/(isVi(sp)?2.5:2.0)/(P.voice.rate||1)}
/* when the scene's line is spoken, relative to the scene start */
function speechWin(idx,tl){const sc=P.scenes[idx];if(!sc)return null;const vo=voiceOffset(idx,tl),vm=MEDIA[sc.voice.media];
 if(vm&&vm.dur){const sg=vm.segs&&vm.segs.length?vm.segs:[{t0:0,t1:speechEnd(vm)}];return{vo,t0:vo+sg[0].t0,t1:vo+sg[sg.length-1].t1,segs:sg,media:true}}
 const d=speechEst(sc);return d>0?{vo,t0:vo,t1:vo+d,segs:null,media:false}:null}
function applyAutoDur(){if(P.autoDur===false)return false;let ch=false;P.scenes.forEach((s,i)=>{if(s.manualDur)return;const d=autoDur(s,i);if(Math.abs(d-s.dur)>.04){s.dur=d;ch=true}});return ch}
const pIn=()=>P.pauseIn??.3,pOut=()=>P.pauseOut??.45;
/* scene-relative time the voice actually starts playing (same as buildAudio): mouths, bubbles and the timeline use it */
function voStart(sc){const i=P.scenes.indexOf(sc);return i<0?(+sc.voice.delay||0):voiceOffset(i,TL())}
function voiceOffset(i,tl){const prev=i>0?P.scenes[i-1]:null,inT=tl&&i>0?tl[i-1].td:(prev&&prev.trans.type!=='none'?prev.trans.d:0);return inT+pIn()+(P.scenes[i].voice.delay||0)}
function fitVoice(s){const m=MEDIA[s.voice.media];if(m&&m.buf){s.dur=Math.max(1.5,Math.round((s.voice.delay+m.dur+tailPad(s))*10)/10);return true}return false}
/* preview speech for scenes without a generated voice; resumes mid-line instead of restarting it */
function speechTick(){if(!P.voice.preview)return;const st=at(T);if(!st)return;const i=st.b>=0?st.b:st.a;if(i===lastSpoken)return;lastSpoken=i;const sc=P.scenes[i];if(MEDIA[sc.voice.media])return;const txt=scriptOf(sc);if(!txt.trim())return;const r=sceneVoice(sc);if(!r)return;
 const tl=TL(),sw=speechWin(i,tl);if(!sw)return;const lt=T-tl[i].start;if(lt>=sw.t1-.15)return;
 const late=Math.max(0,lt-sw.t0),frac=late>0?late/Math.max(.1,sw.t1-sw.t0):0,wait=Math.max(0,(sw.t0-lt)*1000);
 setTimeout(()=>{if(!playing||lastSpoken!==i)return;
  if(r.type==='dev'){let say=txt;if(frac>0){const w=prepText(txt,isVi(txt)||/\d/.test(txt)).split(/\s+/).filter(Boolean);say=w.slice(Math.min(w.length-1,Math.round(frac*w.length))).join(' ')}
   speakDevice(say,r.voice,r.rate||1,true).then(sec=>{if(frac===0&&sec>.3&&P.scenes[i]===sc){sc.mDur=Math.round(sec*100)/100;sc.mText=txt;learned=true}})}
  else synth(txt,r.name,r).then(b=>{if(playing&&lastSpoken===i)playBuf(b,late)}).catch(()=>{})},wait)}
async function genVoice(s,idx){const text=scriptOf(s),vi=isVi(text),r=sceneVoice(s),c=charOf(s);if(!r||r.type!=='ai')throw new Error(c?'Nhân vật '+c.name+' chưa được gán giọng AI. Chọn giọng cho nhân vật ở thẻ Âm thanh.':'Chưa có giọng AI '+LNAME(vi)+'. Nạp hoặc chọn giọng AI ở thẻ Âm thanh.');
 const buf=await synth(text,r.name,r);const id=uid();/* the old voice stays in MEDIA for undo; pruneMedia frees it on project switch */MEDIA[id]={kind:'audio',name:'Giọng AI · '+(c?c.name+' · ':'')+r.name,buf,dur:buf.duration,ai:true,model:r.name,spk:r.spk|0,segs:buf.segs||null};s.voice.media=id;if(P.autoFit)fitVoice(s);return buf}
/* an AI voice clip made with a voice the scene no longer resolves to (default or character voice changed after generating) */
function staleVoice(s){const m=MEDIA[s.voice.media];if(!m||!m.ai||!m.model)return false;const r=sceneVoice(s);return!!r&&r.type==='ai'&&(m.model!==r.name||(m.spk|0)!==(r.spk|0))}
/* drop those clips so preview speaks with the new voice and export re-reads them; the old clips stay in MEDIA for undo */
function dropStaleVoices(){let n=0;for(const s of P.scenes)if(staleVoice(s)){s.voice.media='';n++}if(n)toast(`Đã đổi giọng: ${n} cảnh sẽ được đọc lại bằng giọng mới (khi xuất video hoặc bấm Tạo giọng)`);return n}
async function genAll(quiet,label){const list=P.scenes.map((s,i)=>[s,i]).filter(([s])=>{const m=MEDIA[s.voice.media];return scriptOf(s).trim()&&!(m&&!m.ai)});if(!list.length){if(!quiet)toast('Không có cảnh nào cần tạo giọng');return}if(quiet){/* keep going on errors, but say how many scenes stayed silent and why */let bad=0,why=null;for(const[s,i]of list){try{await genVoice(s,i)}catch(e){bad++;why=e;console.warn('voice',i,e)}}
  if(bad)toast(`Không tạo được giọng cho ${bad}/${list.length} cảnh: ${why&&why.message||why}`);return}
 /* "Dừng" stops at once: the line being read is raced against the button (it finishes quietly in the background) */
 let stop=false,stopR;const stopP=new Promise(r=>stopR=r);modal(`<h2>Đang tạo giọng đọc</h2><p class="note" id="pv-st">Chuẩn bị…</p><div class="prog"><i id="pv-pg"></i></div><button class="btn" data-m="pv-stop">Dừng</button>`);
 const onStop=e=>{if(e.target.closest('[data-m="pv-stop"]')){stop=true;stopR()}};$('#modal').addEventListener('click',onStop);let n=0,k=0,err=null;
 try{for(const[s,i]of list){if(stop)break;const st=$('#pv-st');if(st)st.textContent=`Cảnh ${i+1} (${k+1}/${list.length}): ${scriptOf(s).slice(0,80)}`;try{await Promise.race([genVoice(s,i),stopP]);if(stop)break;n++}catch(e){err=e}k++;const pg=$('#pv-pg');if(pg)pg.style.width=(k/list.length*100)+'%'}}
 finally{$('#modal').removeEventListener('click',onStop);hideModal()}
 commit();renderAll();if(stop){toast(`Đã dừng${label?' '+label:''} · đã tạo giọng cho ${n} cảnh`);return{stopped:true,n}}toast(err&&!n?err.message:`Đã tạo giọng cho ${n} cảnh`+(err?' · có cảnh lỗi: '+err.message:''));return{n}}
function voiceSelect(vi){const k=LANG(vi),cur=P.voice[k]||'',ai=aiVoices(vi),dev=vList(vi),r=resolveVoice(vi),o=(v,l)=>`<option value="${esc(v)}"${cur===v?' selected':''}>${esc(l)}</option>`;
 return `<label class="f"><span>Giọng ${LNAME(vi)}</span><select data-b="vo:${k}" data-r>${o('','Tự động')}${ai.length?`<optgroup label="Giọng AI · có trong video">${ai.map(m=>o('piper:'+m.name,m.name)).join('')}</optgroup>`:''}${dev.length?`<optgroup label="Giọng của máy · chỉ nghe thử">${dev.map(v=>o('dev:'+v.name,v.name.replace(/ - .*$/,'')+' · '+vTag(vQ(v)))).join('')}</optgroup>`:''}</select></label>`+(SY&&!VOICES.length?'<span class="tag">Đang tải danh sách giọng của máy…</span> ':'')+
  (r?(r.type==='ai'?`<span class="tag ok">Giọng AI ${esc(r.name)} · có trong video</span>`:`<span class="tag">${esc(r.voice.name.replace(/ - .*$/,''))} · chỉ nghe thử, không có trong video</span>`):`<span class="tag">Chưa có giọng ${LNAME(vi)}</span>`)}
piperRefreshStored().then(softRender);

/* ---------- AI script writer (sample capability) ---------- */
const AITONES=[['Mẹo / hướng dẫn nhanh','practical tips and quick how-to, clear steps'],['Kể chuyện cuốn hút','engaging storytelling with a small twist'],['Giới thiệu sản phẩm / bán hàng','persuasive product showcase: problem, benefit, offer, without exaggerated claims'],['Hài hước, bắt trend','light, funny, trendy social-media voice'],['Kiến thức dễ hiểu','educational explainer, simple words, one idea per scene'],['Truyền cảm hứng','motivational and warm']];
let smp=null,aiCtl=null;const getSmp=async()=>{if(smp)return smp;try{if(window.claude&&window.claude.use)smp=await window.claude.use('sample')}catch(e){}return smp};setTimeout(getSmp,0);
const AIERR={not_granted:'Bạn chưa cho phép công cụ dùng Claude.',sampling_disabled:'Tài khoản này chưa dùng được Claude trong công cụ.',rate_limited:'Đang có quá nhiều yêu cầu, thử lại sau ít phút.',refused:'Claude không viết chủ đề này, hãy thử từ khoá khác.',empty_completion:'Không nhận được nội dung, hãy thử lại.',session_expired:'Phiên đăng nhập đã hết, hãy đăng nhập lại.'};
const cleanScript=t=>t.replace(/\r/g,'').split('\n').map(l=>l.replace(/\*\*/g,'').replace(/^\s*(#+|[-*•]|\d+[.)])\s*/,'').replace(/^\s*(cảnh|scene)\s*\d+\s*[:.\-–]\s*/i,'').replace(/\*\*/g,'').replace(/^["“”']+|["“”']+$/g,'').trim()).join('\n').replace(/\n{3,}/g,'\n\n').trim();
async function aiWrite(){const kwEl=$('#sc-kw'),ta=$('#sc-txt'),btn=$('#ai-btn'),note=$('#ai-note');if(!kwEl)return false;const kw=kwEl.value.trim();if(!kw){toast('Nhập từ khoá trước');kwEl.focus();return false}
 const sm=await getSmp();if(!sm){note.textContent='Viết kịch bản tự động chỉ chạy khi mở công cụ trong Claude. Ở bản tự host, hãy tự dán kịch bản vào ô bên dưới.';return false}
 const lang=$('#sc-lang').value,len=+$('#sc-len').value,tone=+$('#sc-tone').value,form=$('#sc-form').value,lvl=$('#sc-lvl').value,tr=$('#sc-tr').checked;P.ai={kw,lang,len,tone,form,lvl,tr};hist();
 const vi=lang==='vi',n=Math.max(3,Math.round(len/(vi?4.5:5))),words=Math.round(len*(vi?3.2:2.4));
 const nc=form==='narr'?0:+form.slice(1),nl=Math.max(4,Math.round(len/(vi?3.5:3.8)));
 const prompt=nc?`Write a natural spoken dialogue for a short video${vi?'':` used for English listening practice (CEFR ${lvl}: vocabulary and grammar suited to this level)`}.
Topic / keywords: "${kw}"
Language: ${vi?'Vietnamese — natural, conversational, with correct diacritics':'English — natural, everyday spoken English'}.
Style: ${AITONES[tone][1]}.
Characters: ${nc} people with short, easy first names${nc>1?', a mix of male and female':''}.
Length: about ${len} seconds spoken, about ${nl} lines in total, characters taking turns.
Rules:
- Each line is 1–2 short sentences, at most ${vi?22:16} words.
- Natural reactions and follow-up questions; no narrator.
Output format, plain text only:
First line: Characters: Name (male), Name (female)${nc>2?', ...':''}
Then one line per turn: Name: sentence${tr&&!vi?' | Vietnamese translation of that sentence':''}
No blank lines, no stage directions, no numbering, no markdown, no emoji.`:`Write the voice-over and on-screen subtitle script for a vertical short video (YouTube Shorts / TikTok / Reels).
Topic / keywords: "${kw}"
Language: ${vi?'Vietnamese — natural, conversational, with correct diacritics':'English — natural and conversational'}.
Style: ${AITONES[tone][1]}.
Length: about ${len} seconds spoken (about ${words} words in total), split into exactly ${n} scenes.
Rules:
- Scene 1 is a strong hook that makes viewers keep watching (a question, a surprising fact or a bold promise).
- Middle scenes deliver the content, one idea per scene.
- The last scene is a short call to action (follow, comment or save).
- Each scene is 1–2 short sentences, at most ${vi?22:18} words, easy to read as subtitles.
- Be accurate; do not invent statistics, prices or quotes.
Output ONLY the ${n} scenes as plain text, separated by one blank line. No numbering, no "Scene" labels, no title, no hashtags, no emoji, no markdown.`;
 aiCtl=new AbortController();const prevTxt=ta.value;ta.value='';ta.placeholder='Claude đang suy nghĩ…';btn.textContent='■ Dừng';note.textContent='Đang viết kịch bản (thường mất vài giây đến nửa phút)…';
 let ok=false;try{const r=await sm(prompt,{signal:aiCtl.signal,cache:false,onText:({text})=>{ta.value=text;ta.scrollTop=ta.scrollHeight}});ta.value=cleanScript(r.text);$('#sc-split').value=nc?'dialog':'para';ok=true;note.textContent=r.truncated?'Kịch bản bị cắt ngắn, hãy chọn độ dài ngắn hơn.':'Xong. Sửa lại nếu muốn, rồi bấm Tạo cảnh.'}
 catch(e){ta.value=e&&e.text?cleanScript(e.text):prevTxt;note.textContent=e&&e.code==='cancelled'?'Đã dừng.':(AIERR[e&&e.code]||'Có lỗi khi gọi Claude, hãy thử lại.');if(e&&(e.code==='not_granted'||e.code==='sampling_disabled')){btn.disabled=true;$('#ai-all').disabled=true}}
 finally{aiCtl=null;ta.placeholder='';if(document.body.contains(btn))btn.textContent='✨ Viết kịch bản'}return ok}

/* ---------- batch: one video per spreadsheet row, delivered as a .zip ---------- */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
async function makeZip(files){/* store-only zip; names are UTF-8 */const enc=new TextEncoder(),parts=[],central=[];let off=0;
 for(const f of files){const data=new Uint8Array(await f.blob.arrayBuffer()),nm=enc.encode(f.name),crc=crc32(data),h=new DataView(new ArrayBuffer(30));
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(12,0x21,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nm.length,true);parts.push(h.buffer,nm,data);
  const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(14,0x21,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);central.push(c.buffer,nm);off+=30+nm.length+data.length}
 const csize=central.reduce((a,b)=>a+b.byteLength,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,csize,true);e.setUint32(16,off,true);
 return new Blob([...parts,...central,e.buffer],{type:'application/zip'})}
/* read a store-only zip made by makeZip: Map name -> Blob (slices, nothing is copied) */
async function readZip(blob){const tail=new DataView(await blob.slice(Math.max(0,blob.size-22)).arrayBuffer());if(tail.getUint32(0,true)!==0x06054b50)throw new Error('Tệp .zip không hợp lệ');
 const n=tail.getUint16(10,true),cs=tail.getUint32(12,true),co=tail.getUint32(16,true),cd=new DataView(await blob.slice(co,co+cs).arrayBuffer()),dec=new TextDecoder(),out=new Map();let p=0;
 for(let i=0;i<n;i++){if(cd.getUint32(p,true)!==0x02014b50)throw new Error('Tệp .zip hỏng');const meth=cd.getUint16(p+10,true),size=cd.getUint32(p+20,true),nl=cd.getUint16(p+28,true),el=cd.getUint16(p+30,true),cl=cd.getUint16(p+32,true),lo=cd.getUint32(p+42,true),name=dec.decode(new Uint8Array(cd.buffer,cd.byteOffset+p+46,nl));
  if(meth!==0)throw new Error('Tệp .zip có nén, hãy dùng tệp do công cụ xuất ra');const lh=new DataView(await blob.slice(lo,lo+30).arrayBuffer()),start=lo+30+lh.getUint16(26,true)+lh.getUint16(28,true);
  out.set(name,blob.slice(start,start+size));p+=46+nl+el+cl}return out}
function parseTSV(t){const rows=[];let row=[],cell='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){cell+='"';i++}else q=false}else cell+=ch}else if(ch==='"'&&cell==='')q=true;else if(ch==='\t'){row.push(cell);cell=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell=''}else cell+=ch}
 if(cell||row.length){row.push(cell);rows.push(row)}return rows.filter(r=>r.some(c=>c.trim()))}
/* rows -> [{title, script}] ; header row recognised by its words; without tabs each line is one video */
function batchRows(txt){txt=txt.replace(/\r/g,'');if(!txt.includes('\t'))return txt.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>({title:'',script:l.replace(/\s*\/\/\s*/g,'\n')}));
 const rows=parseTSV(txt);let ti=-1,si=rows[0]&&rows[0].length>1?1:0,start=0;const h=(rows[0]||[]).map(c=>c.toLowerCase());
 if(h.some(c=>/kịch bản|kich ban|script|nội dung|noi dung|tiêu đề|tieu de|title/.test(c))){start=1;ti=h.findIndex(c=>/tiêu đề|tieu de|title/.test(c));const k=h.findIndex(c=>/kịch bản|kich ban|script|nội dung|noi dung/.test(c));if(k>=0)si=k}else if(si===1)ti=0;
 return rows.slice(start).map(r=>({title:ti>=0?(r[ti]||'').trim():'',script:(r[si]||'').replace(/\s*\/\/\s*/g,'\n').trim()})).filter(x=>x.script)}
const slug=t=>String(t).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase().slice(0,60);
let batchStop=false;
function batchDialog(){pause();modal(`<h2>Làm video hàng loạt</h2>
<p class="note">Dán bảng từ Excel hoặc Google Sheets: cột <b>Tiêu đề</b> (tuỳ chọn) và cột <b>Kịch bản</b>. Trong ô kịch bản, mỗi dòng (hoặc mỗi đoạn ngăn bởi <b>//</b>) là một cảnh; hội thoại dạng “Tên: lời thoại” cũng được. Không có cột thì mỗi dòng là một video.</p>
<textarea id="bt-txt" rows="8" placeholder="Tiêu đề&#9;Kịch bản&#10;Mẹo pha cà phê&#9;Bạn có biết? // Bước 1: ... // Theo dõi để xem thêm!&#10;Luyện nghe: gọi đồ uống&#9;Anna: Hi! What would you like? // Tom: A latte, please."></textarea>
<p class="note" id="bt-count"></p>
<div class="row"><label class="f"><span>Kiểu phụ đề</span><select id="bt-style">${STYLES.map((x,i)=>`<option value="${i}">${x[0]}</option>`).join('')}</select></label><label class="f"><span>Vị trí chữ</span><select id="bt-pos"><option value="70">Dưới (vùng an toàn)</option><option value="50">Giữa</option><option value="22">Trên</option></select></label></div>
<label class="f"><span>Kiểu hiển thị hội thoại</span><select id="bt-dlay"><option value="bubble">Bong bóng chat trái / phải</option><option value="sub">Phụ đề có tên người nói</option></select></label>
<label class="ck"><input type="checkbox" id="bt-intro" checked> Thêm cảnh mở đầu hiện tiêu đề</label><label class="ck"><input type="checkbox" id="bt-bg" checked> Dùng nền của cảnh đầu trong dự án đang mở</label><label class="ck"><input type="checkbox" id="bt-kar" checked> Tô sáng từng từ theo giọng đọc</label><label class="ck"><input type="checkbox" id="bt-srt" checked> Kèm file phụ đề .SRT cho mỗi video</label>
${hasAI()?'<label class="ck"><input type="checkbox" id="bt-ai" checked> Tạo giọng đọc AI (có trong video)</label>':'<p class="note">Chưa có giọng AI: video sẽ không có giọng đọc. Thêm giọng AI ở thẻ Âm thanh nếu cần.</p>'}
<div class="bar"><button class="btn pri" data-m="batch-go">Bắt đầu làm</button><button class="btn" data-m="close">Huỷ</button></div>`);
 const ta=$('#bt-txt'),upd=()=>{const n=batchRows(ta.value).length;$('#bt-count').textContent=n?`Nhận được ${n} video.`:''};ta.addEventListener('input',upd);setTimeout(()=>ta.focus(),50)}
async function batchRun(){const rows=batchRows($('#bt-txt').value);if(!rows.length){toast('Chưa có dòng nào');return}
 if(!('VideoEncoder' in window)){toast('Trình duyệt chưa hỗ trợ xuất MP4');return}
 const st0=STYLES[+$('#bt-style').value][1],o={split:'auto',style:st0,y:+$('#bt-pos').value,size:64,dlay:$('#bt-dlay').value,kar:$('#bt-kar').checked,chunk:st0.anIn==='chunks',rep:false},intro=$('#bt-intro').checked,useBg=$('#bt-bg').checked,useAi=!!$('#bt-ai')?.checked,withSrt=$('#bt-srt').checked;
 const base=JSON.parse(JSON.stringify(P));if(useBg&&base.scenes[0])o.bg=base.scenes[0].bg;
 batchStop=false;exporting=true;exArm();const files=[],errs=[];
 modal(`<h2>Đang làm hàng loạt</h2><p id="bt-row" class="note"></p><p id="ex-st" class="note">Chuẩn bị…</p><div class="prog"><i id="ex-pg"></i></div><button class="btn" data-m="batch-stop">Dừng sau video này</button>`);
 const st=m=>{const e=$('#ex-st');if(e)e.textContent=m},pg=q=>{const e=$('#ex-pg');if(e)e.style.width=(q*100).toFixed(1)+'%'};
 try{for(let i=0;i<rows.length&&!batchStop;i++){const r=rows[i],e=$('#bt-row');if(e)e.textContent=`Video ${i+1}/${rows.length}: ${r.title||r.script.slice(0,60)}`;
   try{P={...JSON.parse(JSON.stringify(base)),scenes:[]};const res=scriptToScenes(r.script,o);let scenes=res.scenes;
    if(intro&&r.title){const ib=o.bg?JSON.parse(JSON.stringify(o.bg)):{...newScene().bg,c1:'#141414',c2:'#3a3a3a'};scenes.unshift(newScene({bg:ib,dur:2.4,script:r.title,texts:[newText({text:r.title,size:112,y:45,anIn:'pop',shadow:'hard',maxW:86})]}))}
    P.scenes=scenes;if(useAi){st('Đang tạo giọng đọc…');await genAll(true)}applyAutoDur();
    const out=await encodeVideo(st,pg),stem=String(i+1).padStart(2,'0')+'-'+(slug(r.title)||'video-'+String(i+1).padStart(2,'0')),name=stem+'.mp4';
    files.push({name,blob:out.blob});if(withSrt){const sub=buildSubs('srt');if(sub)files.push({name:stem+'.srt',blob:new Blob([sub],{type:'text/plain'})})}const cr=buildCredits(name);if(cr)files.push({name:stem+'-ghi-nguon.txt',blob:new Blob([cr],{type:'text/plain'})});
    for(const sc of P.scenes){const m=MEDIA[sc.voice.media];if(m&&m.ai&&!m.stored)delete MEDIA[sc.voice.media]}}
   catch(err){if(String(err&&err.message)==='cancel')break;errs.push(`Dòng ${i+1}: ${(err&&err.message)||err}`)}}}
 finally{P=base;exporting=false;setupPreview();renderAll()}
 if(!files.length){modal(`<h2>Không tạo được video nào</h2><p>${esc(errs.join('; ')||'Đã dừng.')}</p><button class="btn" data-m="close">Đóng</button>`);return}
 st('Đang đóng gói .zip…');const zip=await makeZip(files),nv=files.filter(f=>f.name.endsWith('.mp4')).length,zname=`video-hang-loat-${new Date().toISOString().slice(0,10)}.zip`;lastBlob=zip;lastName=zname;
 modal(`<h2>Đã làm xong ${nv} video</h2><p class="note">${(zip.size/1048576).toFixed(1)} MB · ${files.map(f=>esc(f.name)).join(', ')}</p>${errs.length?`<p class="note">Lỗi: ${esc(errs.join('; '))}</p>`:''}<div class="bar"><button class="btn pri" data-m="save">Tải file .zip</button><button class="btn" data-m="close">Đóng</button></div>`)}

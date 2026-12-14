/* ---------- tools for selling videos: auto captions, beat cuts, product batches, AI upscaling ---------- */

/* ===== auto captions: offline Vietnamese speech recognition (Zipformer transducer, VietASR) ===== */
const ASR_TOK={};
async function asrTokens(lang){if(ASR_TOK[lang])return ASR_TOK[lang];const t=await embText(`asr-${lang}-tokens.txt`),T=[];for(const l of t.split('\n')){const i=l.lastIndexOf(' ');if(i>0)T[+l.slice(i+1)]=l.slice(0,i)}return ASR_TOK[lang]=T}
const ASR_MISSING='Chưa có gói phụ đề AI. Tải tệp goi-phu-de-AI.zip, giải nén vào thư mục của công cụ (cạnh index.html) rồi mở lại.';
const asrKeys=lang=>({enc:`asr-${lang}-enc`,dec:`asr-${lang}-dec`,joi:`asr-${lang}-joi`});
async function asrReady(lang){try{await asrTokens(lang)}catch(e){throw new Error(ASR_MISSING)}const K=asrKeys(lang);
 for(const k of[K.enc,K.dec,K.joi])await aiLoad(k,'b',async()=>{try{return await embBin(AI_MODELS[k])}catch(e){throw new Error(ASR_MISSING)}},k===K.enc?undefined:'wasm')}
/* which language a scene speaks: the project setting, else guessed from the line */
function capLangOf(s){const L=P.capLang||'auto';if(L!=='auto')return L;const t=String(s&&s.script||'')+' '+((s&&s.texts)||[]).map(x=>x.text).join(' ');return /[a-z]/i.test(t)&&!isVi(t)?'en':'vi'}
/* words with times (seconds from the start of the clip) */
async function transcribe(buf,onp,lang='vi'){if(lang==='vi'&&SAFE())throw new Error('Chế độ giấy phép thương mại rõ ràng đang bật: phụ đề tiếng Việt tạm tắt (mô hình huấn luyện trên dữ liệu gán nhãn tự động). Tắt chế độ này ở thẻ Xuất, hoặc chọn English.');
 await asrReady(lang);const K=asrKeys(lang),sr=16000,oc=new OfflineAudioContext(1,Math.max(1,Math.ceil(buf.duration*sr)),sr),src=oc.createBufferSource();src.buffer=buf;src.connect(oc.destination);src.start();
 const x=(await oc.startRendering()).getChannelData(0).slice(),msg={t:'asr',enc:K.enc,dec:K.dec,joi:K.joi,samples:x};let r;
 try{r=await aiCall(msg,null,0,onp)}
 catch(e){const L=AI.loaded[K.enc];if(!L||L.ep!=='webgpu')throw e;console.warn('ASR webgpu → wasm:',e);await aiCall({t:'drop',key:K.enc});delete AI.loaded[K.enc];
  await aiLoad(K.enc,'b-cpu',async()=>embBin(AI_MODELS[K.enc]),'wasm');r=await aiCall(msg,null,0,onp)}
 const tok=await asrTokens(lang),W=[];
 for(const[k,t]of r.tokens){const p=tok[k]||'';if(!p||p[0]==='<')continue;if(p[0]==='▁'||!W.length)W.push({w:p.replace(/^▁/,''),t0:+t.toFixed(3)});else W[W.length-1].w+=p}
 for(let i=0;i<W.length;i++){const nx=i<W.length-1?W[i+1].t0:buf.duration;W[i].w=lang==='vi'?W[i].w.toLocaleLowerCase('vi'):W[i].w.toLowerCase().replace(/^i$/,'I').replace(/^i'/,"I'");W[i].t1=+Math.min(nx,W[i].t0+.6).toFixed(3)}return W}
const capText=W=>{const s=W.map(w=>w.w).join(' ');return s?s[0].toLocaleUpperCase('vi')+s.slice(1):''};
/* scene-local [t0,t1] for each of n words of a caption, from the recognised words of the scene's voice */
function wordTimes(scn,sw,n){const V=scn&&scn.voice;if(!sw||!V||!V.words||!V.words.length||V.wordsFor!==V.media||!MEDIA[V.media]||!n)return null;const W=V.words,na=W.length;
 return Array.from({length:n},(_,i)=>{const j=Math.min(na-1,Math.floor(i*na/n)),k=Math.min(na-1,Math.floor((i+1)*na/n-1e-6));return[sw.vo+W[j].t0,sw.vo+W[Math.max(j,k)].t1]})}
async function captionScene(s,onp){const vm=MEDIA[s.voice.media];if(!vm||!vm.buf)throw new Error('Cảnh chưa có giọng đọc (ghi âm, mp3 hoặc giọng AI)');
 const W=await transcribe(vm.buf,onp,capLangOf(s));s.voice.words=W;s.voice.wordsFor=s.voice.media;const said=capText(W);if(!W.length)return 0;
 if(!vm.ai&&!String(s.script||'').trim())s.script=said;
 let L=s.texts.find(t=>t.role==='cap');const txt=String(s.script||'').trim()||said;
 const busy=s.texts.some(t=>t.role!=='cap'&&String(t.text).trim()&&t.y>60&&t.y<90),cy=busy?55:70;
 if(!L){L=newText({text:txt,role:'cap',anIn:'chunks',chunk:3,size:80,weight:900,y:cy,maxW:88,stroke:'#000000',strokeW:10,shadow:'none',start:0,inD:.3,anOut:'none'});s.texts.push(L)}else if(L.auto!==false)L.text=txt;
 subApplyScene(s);return W.length}
/* remove the auto captions of a scene: its 'cap' text layers and the word timings; returns how many layers went */
function uncaptionScene(s){const n=s.texts.length;s.texts=s.texts.filter(t=>t.role!=='cap');delete s.voice.words;delete s.voice.wordsFor;return n-s.texts.length}
const hasCaption=s=>s.texts.some(t=>t.role==='cap')||!!(s.voice.words&&s.voice.words.length);

/* ===== beat detection: spectral-flux onsets, tempo by autocorrelation, beats by dynamic programming ===== */
function fftR(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let len=2;len<=n;len<<=1){const a=-2*Math.PI/len,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let j=0;j<len/2;j++){const p=i+j,q=p+len/2,vr=re[q]*cr-im[q]*ci,vi=re[q]*ci+im[q]*cr;re[q]=re[p]-vr;im[q]=im[p]-vi;re[p]+=vr;im[p]+=vi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}}
function detectBeats(buf){const sr0=buf.sampleRate,step=Math.max(1,Math.round(sr0/11025)),sr=sr0/step,ch=buf.numberOfChannels,len=Math.floor(buf.length/step),x=new Float32Array(len);
 for(let c=0;c<ch;c++){const d=buf.getChannelData(c);for(let i=0;i<len;i++)x[i]+=d[i*step]/ch}
 const N=1024,H=256,nf=Math.max(1,Math.floor((len-N)/H)),win=new Float32Array(N).map((_,i)=>.5-.5*Math.cos(2*Math.PI*i/N)),prev=new Float32Array(N/2),on=new Float32Array(nf),re=new Float64Array(N),im=new Float64Array(N);
 for(let f=0;f<nf;f++){for(let i=0;i<N;i++){re[i]=x[f*H+i]*win[i];im[i]=0}fftR(re,im);let s=0;for(let k=1;k<N/2;k++){const m=Math.log(1+100*Math.hypot(re[k],im[k]));if(m>prev[k])s+=m-prev[k];prev[k]=m}on[f]=s}
 /* remove the slow trend, normalise */const fps=sr/H,o=new Float32Array(nf),wl=Math.round(fps*.5);let acc=0;for(let i=0;i<nf;i++){acc+=on[i];if(i>=wl)acc-=on[i-wl];o[i]=Math.max(0,on[i]-acc/Math.min(i+1,wl))}
 let mx=0;for(const v of o)mx=Math.max(mx,v);if(mx>0)for(let i=0;i<nf;i++)o[i]/=mx;
 /* tempo: autocorrelation over 70–180 BPM, gently preferring ~120 */let best=0,bl=Math.round(fps*.5);for(let L=Math.round(fps*60/180);L<=Math.round(fps*60/70);L++){let s=0;for(let i=L;i<nf;i++)s+=o[i]*o[i-L];s*=Math.exp(-.5*Math.pow(Math.log2(60*fps/L/120)/1.0,2));if(s>best){best=s;bl=L}}
 /* beats: Ellis dynamic programming */const sc=new Float32Array(nf),bk=new Int32Array(nf).fill(-1);
 for(let t=0;t<nf;t++){let bv=0,bi=-1;for(let p=t-Math.round(2*bl);p<=t-Math.round(bl/2);p++){if(p<0)continue;const v=sc[p]-100*Math.pow(Math.log((t-p)/bl),2);if(v>bv||bi<0){bv=v;bi=p}}sc[t]=o[t]+(bi>=0?Math.max(0,bv):0);bk[t]=bi}
 let t=0,tv=-1;for(let i=Math.max(0,nf-bl*2);i<nf;i++)if(sc[i]>tv){tv=sc[i];t=i}const beats=[];while(t>=0){beats.push((t*H+N/2)/sr);t=bk[t]}beats.reverse();
 return{bpm:Math.round(60*fps/bl),beats,period:bl/fps}}
/* beat times on the project timeline (music offset and looping taken into account) */
function timelineBeats(){const mu=P.music,m=MEDIA[mu.media];if(!m||!m.buf)return null;if(!m.beatInfo)m.beatInfo=detectBeats(m.buf);const bi=m.beatInfo,off=+mu.offset||0,tot=total()+30,out=[];
 for(let rep=0;rep<50;rep++){const base=rep*(m.dur-off);for(const b of bi.beats){if(b<off)continue;const t=base+b-off;if(t>tot)return{...bi,list:out};out.push(t)}if(!mu.loop)break}return{...bi,list:out}}
/* every cut (or transition middle) lands on a beat; scenes keep enough room for their voice */
function beatSync(per){const B=timelineBeats();if(!B||!B.list.length)throw new Error('Chưa có nhạc nền hoặc không dò được nhịp');const L=B.list;let start=0,bi=0;
 P.scenes.forEach((s,i)=>{const last=i===P.scenes.length-1,td=!last&&s.trans.type!=='none'?s.trans.d:0,vm=MEDIA[s.voice.media],need=Math.max(1.2,vm&&vm.dur?voiceOffset(i)+speechEnd(vm)+.2:1.2);
  while(bi<L.length&&L[bi]<start+.05)bi++;let k=bi+per-1;while(k<L.length-1&&L[k]-start<need)k+=per;k=Math.min(k,L.length-1);
  const cut=L[k],dur=last?cut-start:cut+td/2-start;s.dur=Math.max(.8,Math.round(dur*100)/100);s.manualDur=true;start=last?cut:cut-td/2;bi=k+1});
 return B}

/* ===== product batch: one scene per photo, name + price, a different camera move each ===== */
const PROD_STYLES={
 sang:{label:'Sang trọng',font:'Playfair Display',w:700,color:'#ffffff',acc:'#c8a96a',accT:'#1a1206',grade:'warm',fx:'bokeh',trans:'fly',dof:.45},
 tuoi:{label:'Tươi tắn',font:'Baloo 2',w:800,color:'#ffffff',acc:'#ff3d6e',accT:'#ffffff',grade:'none',fx:'petals',trans:'zoomin',dof:.3},
 gon:{label:'Tối giản',font:'Be Vietnam Pro',w:700,color:'#ffffff',acc:'#ffffff',accT:'#111111',grade:'none',fx:'none',trans:'fade',dof:.25}};
const PROD_MOVES=['orbitR','dolly','truckL','crane','orbitL','pullback','float','truckR'];
function productDialog(){pause();modal(`<h2>Dựng video từ ảnh sản phẩm</h2><p class="note">Chọn 3–30 ảnh. Mỗi ảnh thành một cảnh với một kiểu máy quay điện ảnh khác nhau, kèm tên và giá.</p>
 <div class="grp"><button class="btn" data-m="pd-pick">Chọn ảnh sản phẩm…</button> <small id="pd-n" class="note">Chưa chọn ảnh</small>
 <label class="f"><span>Tên | Giá, mỗi dòng một ảnh theo thứ tự (bỏ trống thì dùng tên tệp)</span><textarea id="pd-lines" rows="6" placeholder="Bó hồng giấy pastel | 189.000đ&#10;Hoa len tulip | 99.000đ"></textarea></label>
 <div class="row"><label class="f"><span>Tên shop (cảnh mở đầu, chữ nằm sau sản phẩm)</span><input type="text" id="pd-shop" placeholder="Mộc Có Hoa"></label><label class="f"><span>Lời kêu gọi ở cảnh cuối</span><input type="text" id="pd-cta" value="${PD_CTA_VI}" title="Để nguyên thì tên sản phẩm viết tiếng Anh sẽ dùng: Order now from the cart 🛒"></label></div>
 <div class="row"><label class="f"><span>Phong cách</span><select id="pd-style">${Object.entries(PROD_STYLES).map(([k,v])=>`<option value="${k}">${v.label}</option>`).join('')}</select></label><label class="f"><span>Giây mỗi ảnh</span><input type="number" id="pd-dur" value="2.8" min="1" max="10" step=".1"></label></div>
 <label class="ck"><input type="checkbox" id="pd-new" checked> Làm dự án mới (bỏ chọn để thêm vào cuối dự án đang mở)</label>
 <label class="ck"><input type="checkbox" id="pd-beat" ${MEDIA[P.music.media]?'checked':''}> Cắt cảnh theo nhịp nhạc nền (nếu có nhạc)</label></div>
 <div class="bar"><button class="btn pri" data-m="pd-go">Dựng video</button><button class="btn" data-m="close">Huỷ</button></div>`);PD_FILES=[]}
let PD_FILES=[];
/* the call to action left as the Vietnamese default follows the language of the product names (English names → English) */
const PD_CTA_VI='Đặt ngay ở giỏ hàng 🛒',PD_CTA_EN='Order now from the cart 🛒';
const pdCta=(cta,names)=>cta===PD_CTA_VI&&/\p{L}/u.test(names)&&!isVi(names)?PD_CTA_EN:cta;
async function productGo(){if(!PD_FILES.length){toast('Chưa chọn ảnh sản phẩm');return}const st=PROD_STYLES[$('#pd-style').value]||PROD_STYLES.sang,dur=Math.max(1,+$('#pd-dur').value||2.8),lines=$('#pd-lines').value.split('\n').map(l=>l.trim()),shop=$('#pd-shop').value.trim(),cta=pdCta($('#pd-cta').value.trim(),lines.join(' ')+' '+shop),fresh=$('#pd-new').checked,beat=$('#pd-beat').checked;
 modal(`<h2>Đang dựng video sản phẩm</h2><p class="note" id="pd-st">Đang nạp ảnh…</p><div class="prog"><i id="pd-pg"></i></div>`);const scenes=[];
 for(let i=0;i<PD_FILES.length;i++){const f=PD_FILES[i];let id;try{id=await loadVisual(f)}catch(e){continue}$('#pd-st')&&($('#pd-st').textContent=`Ảnh ${i+1}/${PD_FILES.length}`);$('#pd-pg')&&($('#pd-pg').style.width=((i+1)/PD_FILES.length*100)+'%');
  const[nm0,pr0]=(lines[i]||'').split('|').map(x=>(x||'').trim()),name=nm0||f.name.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' '),price=pr0||'';
  const T=[newText({text:name,font:st.font,weight:st.w,size:76,color:st.color,y:72,maxW:86,anIn:'slideUp',start:.25,inD:.5,shadow:'soft',stroke:'#000000',strokeW:0})];
  if(price)T.push(newText({text:price,font:'Be Vietnam Pro',weight:900,size:62,color:st.accT,y:80.5,anIn:'pop',start:.55,inD:.45,box:'box',boxColor:st.acc,boxOp:1,shadow:'none'}));
  if(i===0&&shop)T.unshift(newText({text:shop.toLocaleUpperCase('vi'),font:'Anton',weight:400,size:170,color:'#ffffff',y:24,maxW:92,anIn:'blurIn',start:.1,inD:.8,shadow:'soft',behind:true}));
  if(i===PD_FILES.length-1&&cta)T.push(newText({text:cta,font:'Be Vietnam Pro',weight:900,size:58,color:'#ffffff',y:20,anIn:'bounce',start:.6,inD:.7,box:'box',boxColor:'#000000',boxOp:.55,shadow:'none'}));
  scenes.push(newScene({dur,manualDur:true,bg:{...newScene().bg,type:'media',media:id,fit:'cover',motion:'none',cine:PROD_MOVES[i%PROD_MOVES.length],cineAmt:1.1,cineFx:st.fx,cineGrade:st.grade,cineDof:st.dof,cineLife:.25,cineLeak:st.grade==='warm',cineGrain:.08,cineLayer:'on'},trans:{type:i<PD_FILES.length-1?st.trans:'none',d:st.trans==='fly'?.8:.5},texts:T}))}
 if(!scenes.length){hideModal();toast('Không đọc được ảnh nào');return}
 if(fresh){await saveProjectNow();const keepMusic={...P.music},keepVoice={...P.voice},keepChars=P.chars;P={...sample(),id:uid(),name:shop?'Sản phẩm '+shop:'Video sản phẩm',scenes,autoDur:false,music:keepMusic,voice:keepVoice,chars:keepChars};HS=[];HI=-1;selS=0;selT=0;setupPreview()}else{P.scenes.push(...scenes);selS=P.scenes.length-scenes.length}
 let msg='Đã dựng '+scenes.length+' cảnh sản phẩm';if(beat&&MEDIA[P.music.media]){try{const B=beatSync(4);msg+=' · cắt theo nhịp '+B.bpm+' BPM'}catch(e){msg+=' · chưa cắt theo nhịp được ('+(e.message||e)+')'}}
 commit();renderAll();hideModal();toast(msg+'. AI đang phân tích ảnh ở luồng nền.')}

/* ===== AI upscale ×4 (Real-ESRGAN general x4v3), tiled so big photos fit in memory ===== */
async function upscaleMedia(id,onp){const m=MEDIA[id];if(!m||m.kind!=='image')throw new Error('Chỉ làm nét được ảnh');const lim=1600,s0=Math.min(1,lim/Math.max(m.w,m.h)),w=Math.round(m.w*s0),h=Math.round(m.h*s0);
 const src=document.createElement('canvas');src.width=w;src.height=h;const sx=src.getContext('2d',{willReadFrequently:true});sx.drawImage(m.el,0,0,w,h);
 const out=document.createElement('canvas');out.width=w*4;out.height=h*4;const ox=out.getContext('2d'),T=192,pad=12,nx=Math.ceil(w/T),ny=Math.ceil(h/T);let done=0;
 for(let ty=0;ty<ny;ty++)for(let tx=0;tx<nx;tx++){const x0=tx*T,y0=ty*T,x1=Math.min(w,x0+T),y1=Math.min(h,y0+T),px0=Math.max(0,x0-pad),py0=Math.max(0,y0-pad),px1=Math.min(w,x1+pad),py1=Math.min(h,y1+pad),tw=px1-px0,th=py1-py0;
  const d=sx.getImageData(px0,py0,tw,th).data,n=tw*th,inp=new Float32Array(3*n);for(let i=0;i<n;i++){inp[i]=d[i*4]/255;inp[n+i]=d[i*4+1]/255;inp[2*n+i]=d[i*4+2]/255}
  const o=await aiRun('esrgan',{$0:{data:inp,dims:[1,3,th,tw]}}),od=o.data,W=tw*4,H=th*4,N=W*H,img=ox.createImageData(W,H);for(let i=0;i<N;i++){img.data[i*4]=od[i]*255;img.data[i*4+1]=od[N+i]*255;img.data[i*4+2]=od[2*N+i]*255;img.data[i*4+3]=255}
  const tc=document.createElement('canvas');tc.width=W;tc.height=H;tc.getContext('2d').putImageData(img,0,0);ox.drawImage(tc,(x0-px0)*4,(y0-py0)*4,(x1-x0)*4,(y1-y0)*4,x0*4,y0*4,(x1-x0)*4,(y1-y0)*4);onp&&onp(++done/(nx*ny))}
 const f=Math.min(1,2560/Math.max(out.width,out.height)),fin=document.createElement('canvas');fin.width=Math.round(out.width*f);fin.height=Math.round(out.height*f);const fx=fin.getContext('2d');fx.imageSmoothingQuality='high';fx.drawImage(out,0,0,fin.width,fin.height);
 const blob=await new Promise(r=>fin.toBlob(r,'image/jpeg',.94)),file=new File([blob],m.name.replace(/\.[^.]+$/,'')+'-net-x4.jpg',{type:'image/jpeg'}),nid=await loadVisual(file);
 for(const s of P.scenes)if(s.bg.media===id)s.bg.media=nid;return nid}

/* ===== full project file: the project plus its photos, videos, sounds and the AI analysis of each photo ===== */
const FULL_FMT='xuong-video-shorts/tron-goi';
const blobB64=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej(r.error);r.readAsDataURL(b)});
const u8B64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const b64U8=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
/* 16-bit PCM WAV of a generated sound (AI voices have no file of their own) */
function wavBlob(ab){const ch=ab.numberOfChannels,n=ab.length,sr=ab.sampleRate,buf=new ArrayBuffer(44+n*ch*2),v=new DataView(buf),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
 w(0,'RIFF');v.setUint32(4,36+n*ch*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,ch,true);v.setUint32(24,sr,true);v.setUint32(28,sr*ch*2,true);v.setUint16(32,ch*2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*ch*2,true);
 const d=[...Array(ch)].map((_,c)=>ab.getChannelData(c));let o=44;for(let i=0;i<n;i++)for(let c=0;c<ch;c++){v.setInt16(o,Math.max(-1,Math.min(1,d[c][i]))*32767,true);o+=2}return new Blob([buf],{type:'audio/wav'})}
/* Full project = a store-only .zip: project.json + the original media files + saved analysis.
   (v1 was one JSON string with base64 media; large projects hit the browser's string length limit.) */
async function exportFull(st){const ids=usedMedia(),media={},analysis={},files=[];let k=0;
 for(const id of ids){const m=MEDIA[id];st&&st(`Đang gói tệp ${++k}/${ids.length}…`);let b=m.file||null;if(!b&&m.buf)b=wavBlob(m.buf);if(!b)continue;
  media[id]={name:m.name||id,type:b.type||'',kind:m.kind,ai:!!m.ai,model:m.model||'',file:'media/'+id};files.push({name:'media/'+id,blob:b});
  if(m.kind==='image'||m.kind==='video'){const a={};for(const key of['depth','seg']){try{const r=await idb.get(key+':'+id);if(r&&r.data){const{data,...meta}=r;a[key]={...meta,file:`analysis/${key}-${id}`};files.push({name:a[key].file,blob:new Blob([data])})}}catch(e){}}
   try{const bg=await idb.get('bg:'+id);if(bg instanceof Blob){a.bg='analysis/bg-'+id;files.push({name:a.bg,blob:bg})}}catch(e){}if(Object.keys(a).length)analysis[id]=a}}
 st&&st('Đang ghi tệp .zip…');
 return makeZip([{name:'project.json',blob:new Blob([JSON.stringify({format:FULL_FMT,v:2,project:P,media,analysis})],{type:'application/json'})},...files])}
/* d: parsed project.json (v2, files come from the zip entries Z) or a v1 JSON with base64 inside */
async function importFull(d,st,Z){const ids=Object.keys(d.media||{});let k=0;
 const bytes=async(x,b64)=>Z?(Z.get(x)?new Uint8Array(await Z.get(x).arrayBuffer()):null):b64U8(b64);
 for(const id of ids){if(!SAFE_ID.test(id))continue;const x=d.media[id];st&&st(`Đang mở tệp ${++k}/${ids.length}…`);const raw=Z?Z.get(x.file):b64U8(x.b64);if(!raw){console.warn('media missing in zip',id);continue}const f=new File([raw],x.name,{type:x.type});
  try{if(x.kind==='audio'){await loadAudio(f,id);Object.assign(MEDIA[id],{ai:x.ai,model:x.model,name:x.name})}else if(x.kind==='model')await loadModel3D(f,id);else await loadVisual(f,id)}catch(e){console.warn('media',id,e)}}
 for(const[id,a]of Object.entries(d.analysis||{})){if(!SAFE_ID.test(id))continue;for(const key of['depth','seg'])if(a[key])try{const data=await bytes(a[key].file,a[key].data);if(data){const{file,...meta}=a[key];await idb.put(key+':'+id,{...meta,data})}}catch(e){}
  if(a.bg)try{const data=await bytes(a.bg,a.bg);if(data)await idb.put('bg:'+id,new Blob([data],{type:'image/jpeg'}))}catch(e){}delete DEPTH[id]}
 return d.project}

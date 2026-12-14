
/* ---------- preview ---------- */
const cv=$('#cv'),cx=cv.getContext('2d');let PR=null,hits={},T=0,playing=false,t0=0,n0=0,stopAt=0,dirty=true;const SNAP={v:false,h:false},SNAPL={xs:[],ys:[]}; // SNAPL: snap lines to show while dragging (logical px)
function setupPreview(){upgrade();try{cineGC()}catch(e){}const sc=Math.min(1,960/Math.max(P.w,P.h));PR=mkR(sc);cv.width=PR.a.width;cv.height=PR.a.height;dirty=true}
const vStart=(sc,m,lt)=>{const d=m.dur>0?m.dur:0,t=(+sc.bg.vin||0)+lt/Math.max(1,+sc.bg.vslow||1);return d>0?t%d:0};
/* the background video of a scene: a plain video scene, or a character scene placed on the user's video */
function bgVideo(sc){const b=sc.bg,m=MEDIA[b.type==='media'?b.media:b.type==='stick'&&b.place==='media'?b.bgMedia:''];return m&&m.kind==='video'?m:null}
function videoTargets(t){const tl=TL(),s=at(t,tl),out=[];if(!s)return out;for(const i of[s.a,s.b]){if(i<0)continue;const sc=P.scenes[i],m=bgVideo(sc);if(m){const lt=t-tl[i].start;out.push([m,vStart(sc,m,lt),sc])}}return out}
function syncVideos(){const act=videoTargets(T),on=new Set(act.map(x=>x[0]));for(const m of Object.values(MEDIA))if(m.kind==='video'&&!on.has(m)&&!m.el.paused)m.el.pause();
 for(const[m,want,sc]of act){const v=m.el,rate=1/Math.max(1,+sc.bg.vslow||1);if(v.playbackRate!==rate)v.playbackRate=rate;if(playing){if(v.paused){v.currentTime=want;v.play().catch(()=>{})}else if(Math.abs(v.currentTime-want)>.3)v.currentTime=want}else{if(!v.paused)v.pause();if(Math.abs(v.currentTime-want)>.04)v.currentTime=want}}}
function drawSnap(){if(!SNAPL.xs.length&&!SNAPL.ys.length)return;cx.save();cx.setTransform(PR.scale,0,0,PR.scale,0,0);cx.strokeStyle='#3ddcff';cx.lineWidth=2.5/PR.scale;cx.setLineDash([12/PR.scale,8/PR.scale]);cx.beginPath();for(const x of SNAPL.xs){cx.moveTo(x,0);cx.lineTo(x,P.h)}for(const y of SNAPL.ys){cx.moveTo(0,y);cx.lineTo(P.w,y)}cx.stroke();cx.restore()}
function tick(now){if(playing){T=t0+(now-n0)/1000;const tot=total();if(stopAt&&T>=stopAt){T=stopAt;pause()}if(T>=tot){T=tot;pause()}if(playing)speechTick();syncVideos();dirty=true}
 else if(videoTargets(T).some(([m])=>m.el.seeking||m.el.readyState<2))dirty=true;/* paused: redraw only while a frame is still coming ('seeked' marks the rest) */
 if(dirty&&!exporting){dirty=false;hits={};renderFrame(cx,PR,!playing&&T===0?posterT():T,hits,P.guides);drawSnap();updClock()}requestAnimationFrame(tick)}
let lastLbl=-1;function updClock(){const tot=total();$('#time').textContent=fmt(T)+' / '+fmt(tot);document.querySelectorAll('#tl .ph,#tracks .ph').forEach(ph=>ph.style.left=(tot?T/tot*100:0)+'%');const pb=$('#play');pb.textContent=playing?'❚❚':'▶';pb.setAttribute('aria-label',playing?'Tạm dừng':'Phát');
 const tl=$('#tl');tl.setAttribute('aria-valuemax',tot.toFixed(1));tl.setAttribute('aria-valuenow',T.toFixed(1));tl.setAttribute('aria-valuetext',fmt(T)+' trên '+fmt(tot));
 const s=at(T);if(s&&s.a!==lastLbl&&!playing){lastLbl=s.a;const sc=P.scenes[s.a];cv.setAttribute('aria-label','Xem trước cảnh '+(s.a+1)+(sc&&sc.texts[0]?': '+sc.texts.map(t=>t.text).join(' · ').slice(0,140):''))}}
function play(){if(playing)return;if(T>=total()-.02)T=0;playing=true;lastSpoken=-1;t0=T;n0=performance.now();startAudio(T);updClock()}
function pause(){playing=false;stopAt=0;stopAudio();if(lastSpoken>=0)stopSpeak();lastSpoken=-1;syncVideos();updClock();if(learned){learned=false;setTimeout(()=>{commit();renderProps()},0)}}
/* sel=true: the scene under the playhead becomes the selected one (clicking a scene, not scrubbing) */
function seek(t,sel){T=clamp(t,0,total());if(playing){t0=T;n0=performance.now();stopAudio();startAudio(T);stopSpeak();lastSpoken=-1}else syncVideos();
 if(sel){const s=at(T);if(s&&s.a!==selS&&s.b<0){selS=s.a;selT=0;renderScenes();renderProps()}}dirty=true}
$('#play').onclick=()=>playing?pause():play();
$('#bGuides').onclick=()=>{P.guides=!P.guides;$('#bGuides').setAttribute('aria-pressed',P.guides);dirty=true;hist()};
$('#bFull').onclick=()=>{const m=$('#mon');if(document.fullscreenElement)document.exitFullscreen();else if(m.requestFullscreen)m.requestFullscreen().catch(()=>toast('Trình duyệt không cho toàn màn hình ở đây'))};

/* ---------- audio ---------- */
let actx=null,live=null,noise=null;
function noiseBuf(ctx){const b=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
function buildAudio(ctx,from,base){const tl=TL(),tot=total(),srcs=[],master=ctx.createGain();master.connect(ctx.destination);const A=tau=>base+tau-from;
 const mu=P.music,mm=MEDIA[mu.media];
 if(mm&&mm.buf&&!trkMuted('music')){const s=ctx.createBufferSource();s.buffer=mm.buf;s.loop=!!mu.loop;const g=ctx.createGain();const pts=[[0,mu.fadeIn>0?0:mu.vol],[Math.max(0,mu.fadeIn),mu.vol],[Math.max(mu.fadeIn,tot-mu.fadeOut),mu.vol],[tot,mu.fadeOut>0?0:mu.vol]];
  const gv=t=>{for(let i=1;i<pts.length;i++)if(t<=pts[i][0]){const[a,va]=pts[i-1],[b,vb]=pts[i];return b>a?va+(vb-va)*(t-a)/(b-a):vb}return pts[pts.length-1][1]};
  g.gain.setValueAtTime(gv(from),A(from));for(const[t,v]of pts)if(t>from)g.gain.linearRampToValueAtTime(v,A(t));
  s.connect(g).connect(master);let off=mu.offset+from;const d=mm.buf.duration;if(mu.loop)off=off%d;if(off<d){s.start(A(from),off);s.stop(A(tot));srcs.push(s)}}
 tl.forEach(({s:sc,start},i)=>{const vm=MEDIA[sc.voice.media];if(!vm||!vm.buf||trkMuted('voice'))return;const tau=start+voiceOffset(i,tl);if(tau+vm.buf.duration<=from)return;const s=ctx.createBufferSource();s.buffer=vm.buf;const g=ctx.createGain();g.gain.value=sc.voice.vol;s.connect(g).connect(master);s.start(A(Math.max(tau,from)),Math.max(0,from-tau));s.stop(A(tot));srcs.push(s)});
 /* original sound of background videos (opt-in per scene), cut to the scene */
 tl.forEach(({s:sc,start,end})=>{const b=sc.bg,m=MEDIA[b.media];if(b.type!=='media'||!b.keepAudio||!m||m.kind!=='video'||!m.abuf||(+b.vslow||1)>1)return;const e2=Math.min(end,tot);if(e2<=from)return;const t1=Math.max(start,from),off=(+b.vin||0)+(t1-start);if(off>=m.abuf.duration)return;
  const s=ctx.createBufferSource();s.buffer=m.abuf;const g=ctx.createGain();g.gain.setValueAtTime(b.vvol??1,A(t1));const fd=Math.min(.25,(e2-t1)/2);g.gain.setValueAtTime(b.vvol??1,A(Math.max(t1,e2-fd)));g.gain.linearRampToValueAtTime(0,A(e2));s.connect(g).connect(master);s.start(A(t1),off);s.stop(A(e2));srcs.push(s)});
 if(P.sfx&&P.sfxVol>0&&!trkMuted('sfx')){const nb=noiseBuf(ctx);tl.forEach((x,i)=>{if(!x.td||i+1>=tl.length)return;const tau=tl[i+1].start,d=x.td;if(tau<from)return;const s=ctx.createBufferSource();s.buffer=nb;s.loop=true;const f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(350,A(tau));f.frequency.exponentialRampToValueAtTime(4200,A(tau+d));const g=ctx.createGain();g.gain.setValueAtTime(0,A(tau));g.gain.linearRampToValueAtTime(.5*P.sfxVol,A(tau+d*.55));g.gain.linearRampToValueAtTime(0,A(tau+d));s.connect(f).connect(g).connect(master);s.start(A(tau));s.stop(A(tau+d+.05));srcs.push(s)})}
 if(!trkMuted('sfx'))kidsAudio(ctx,from,A,master,tl,tot,srcs);
 return{stop(){for(const s of srcs){try{s.stop()}catch(e){}}master.disconnect()}}}
/* creating the AudioContext takes ~0.1 s the first time; make it while the page is idle so ▶ starts at once
   (it starts suspended and is resumed by the click on ▶) */
(window.requestIdleCallback||setTimeout)(()=>{try{actx=actx||new AudioContext()}catch(e){}},{timeout:3000});
function startAudio(from){try{actx=actx||new AudioContext();actx.resume();live=buildAudio(actx,from,actx.currentTime+.03)}catch(e){console.warn(e)}}
function stopAudio(){if(live){live.stop();live=null}}

/* ---------- media ---------- */
async function loadVisual(file,fixedId){const url=URL.createObjectURL(file),id=fixedId||uid();
 if(file.type.startsWith('image/')||!file.type&&!/\.(mp4|m4v|mov|webm)$/i.test(file.name)){const img=new Image();img.src=url;try{await img.decode()}catch(e){URL.revokeObjectURL(url);/* iPhone HEIC: convert with the computer's HEVC decoder, then load the JPEG */if(isHeic(file)){let jpg=null;try{jpg=await heicToJpeg(file)}catch(e2){console.warn('HEIC:',e2);throw new Error(VIS_ERR(file,e2))}return loadVisual(jpg,fixedId)}throw new Error(VIS_ERR(file))}MEDIA[id]={kind:'image',name:file.name,el:img,w:img.naturalWidth,h:img.naturalHeight,file,url}}
 else{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=url;await new Promise((res,rej)=>{v.onloadeddata=res;v.onerror=()=>{URL.revokeObjectURL(url);rej(new Error(VIS_ERR(file)))}});v.addEventListener('seeked',()=>dirty=true);MEDIA[id]={kind:'video',name:file.name,el:v,w:v.videoWidth,h:v.videoHeight,dur:v.duration,file,url};
  /* decode the clip's own sound in the background so "keep original audio" can use it */
  const m=MEDIA[id];m.audioP=file.arrayBuffer().then(b=>getDecoder().decodeAudioData(b)).then(b=>{m.abuf=b;return b},()=>{m.abuf=null;m.noAudio=true;return null}).finally(()=>{if(tab==='scene')softRender()})}
 return id}
async function loadAudio(file,fixedId){let buf;try{buf=await getDecoder().decodeAudioData(await file.arrayBuffer())}catch(e){throw new Error(AUDIO_ERR(file))}const id=fixedId||uid();MEDIA[id]={kind:'audio',name:file.name,buf,dur:buf.duration,file};return id}
/* free one media item: its decoder, object URL and every per-media cache */
function freeMedia(id){const m=MEDIA[id];if(!m)return;try{if(m.kind==='video'){m.el.pause();m.el.removeAttribute('src');m.el.load()}}catch(e){}if(m.url)URL.revokeObjectURL(m.url);delete MEDIA[id];
 for(const C of[DEPTH,ST_SPR,ST_HEAD,DR_AN])delete C[id];for(const k of Object.keys(DR_ST))if(k.startsWith(id+'|'))delete DR_ST[k]}
/* after switching project: drop media that neither the project nor its undo history points at, and stroke canvases of scenes that are gone */
function pruneMedia(){const keep=new Set(refMedia()),hist=HS.join('\n');for(const id of Object.keys(MEDIA))if(!keep.has(id)&&!hist.includes('"'+id+'"'))freeMedia(id);
 const sc=new Set(P.scenes.map(s=>s.id));for(const k of Object.keys(DR_RT))if(!sc.has(k))delete DR_RT[k]}
const pick=(inp)=>new Promise(res=>{inp.value='';inp.onchange=()=>res([...inp.files]);inp.click()});
async function addFromFiles(files){let first=-1;
 /* a sound file dropped on the scene list becomes the background music */
 const au=files.find(f=>/^audio\//.test(f.type)||/\.(mp3|m4a|aac|wav|ogg|oga|opus|flac|weba)$/i.test(f.name));
 if(au){try{P.music.media=await loadAudio(au);commit();toast('Đã đặt nhạc nền: '+au.name);renderAll()}catch(e){toast(e.message||String(e))}}
 for(const f of files){if(!/^(image|video)\//.test(f.type)&&!/\.(jpe?g|png|webp|gif|bmp|avif|heic|heif|mp4|m4v|mov|webm)$/i.test(f.name))continue;try{const id=await loadVisual(f),m=MEDIA[id];const s=newScene({dur:m.kind==='video'?Math.min(60,Math.max(.5,Math.round(m.dur*10)/10)):3,bg:{...newScene().bg,type:'media',media:id,motion:m.kind==='video'?'none':'zoomIn',fit:'cover'}});P.scenes.push(s);if(first<0)first=P.scenes.length-1}catch(e){toast(e.message||'Lỗi tệp: '+f.name)}}
 if(first>=0){selS=first;selT=0;commit();renderAll()}}

/* ---------- project library (IndexedDB): state + media + generated voices ---------- */
const pdb=(()=>{let dbp=null;const open=()=>dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open('xuong-video-projects',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('projects');d.createObjectStore('media')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
 const tx=async(st,mode,fn)=>{const db=await open();return new Promise((res,rej)=>{const t=db.transaction(st,mode),q=fn(t.objectStore(st));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})};
 return{get:(st,k)=>tx(st,'readonly',o=>o.get(k)),put:(st,k,v)=>tx(st,'readwrite',o=>o.put(v,k)),del:(st,k)=>tx(st,'readwrite',o=>o.delete(k)),all:st=>tx(st,'readonly',o=>o.getAll())}})();
function wavBlob(buf){const ch=buf.getChannelData(0),n=ch.length,sr=buf.sampleRate,ab=new ArrayBuffer(44+n*2),v=new DataView(ab),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
 w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
 for(let i=0;i<n;i++){const x=Math.max(-1,Math.min(1,ch[i]));v.setInt16(44+i*2,x<0?x*32768:x*32767,true)}return new Blob([ab],{type:'audio/wav'})}
const refMedia=()=>[...new Set([...P.scenes.flatMap(s=>[s.bg.type==='media'||s.bg.type==='sketch'?s.bg.media:'',s.bg.type==='stick'?s.bg.bgMedia:'',s.bg.type==='stick'?s.bg.bgFg:'',/* the foreground layer over the cast */s.voice.media]),...(P.chars||[]).flatMap(c=>[c.face,c.sprite,c.model3d,...clFrameIds(c)]),P.music.media,...(P.assets||[]).map(a=>a.id)].filter(Boolean))];
/* refMedia: every media id the project points at, loaded or not (a clip this browser cannot decode must not be dropped from storage) */
const usedMedia=()=>refMedia().filter(id=>MEDIA[id]);
function makeThumb(){try{const R=mkR(200/Math.max(P.w,P.h)),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;renderFrame(c.getContext('2d'),R,Math.min(1.2,total()*.3),null,false);return c.toDataURL('image/jpeg',.7)}catch(e){return''}}
let saveT=0,saving=0,saveWarned=false,PROJ_LIST=null,dbOK=true;const LASTKEY='xuong-video-last';
function saveSt(cls,txt){const el=$('#saveSt');if(!el)return;el.className='save-st '+cls;el.textContent=txt}
function scheduleSave(){clearTimeout(saveT);saveSt('busy','Chưa lưu');saveT=setTimeout(saveProjectNow,1200)}
/* Saves run one after another (saveQ). Each works on a snapshot taken when it was asked for, so switching
   project while a large video is still being written cannot mix two projects. Callers can await it. */
let saveQ=Promise.resolve();
function saveProjectNow(){clearTimeout(saveT);
 if(!P.id)P.id=uid();if(!P.name)P.name='Dự án '+new Date().toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
 const snap={id:P.id,name:P.name,state:JSON.stringify(P),ids:refMedia(),thumb:makeThumb(),scenes:P.scenes.length,dur:total()};
 saving++;const job=saveQ.then(()=>writeProject(snap)).finally(()=>saving--);saveQ=job.catch(()=>{});return job}
async function writeProject(snap){saveSt('busy','Đang lưu…');try{
 const ids=snap.ids;for(const id of ids){const m=MEDIA[id];if(!m||m.stored)continue;/* not loaded: whatever copy is stored stays untouched */const blob=m.file||(m.kind==='audio'&&m.buf?wavBlob(m.buf):null);if(!blob)continue;
  await pdb.put('media',id,{kind:m.kind,name:m.name,type:blob.type||'',blob,ai:!!m.ai,model:m.model||'',spk:m.spk||0,segs:m.segs||null});m.stored=true}
 const old=await pdb.get('projects',snap.id);await pdb.put('projects',snap.id,{id:snap.id,name:snap.name,updated:Date.now(),thumb:snap.thumb,scenes:snap.scenes,dur:snap.dur,state:snap.state,media:ids});
 try{localStorage.setItem(LASTKEY,snap.id);localStorage.removeItem(KEY)}catch(e){}
 if(old&&old.media){const gone=old.media.filter(x=>!ids.includes(x));if(gone.length){const keep=new Set((await pdb.all('projects')).flatMap(r=>r.media||[]));for(const x of gone)if(!keep.has(x)){await pdb.del('media',x);if(MEDIA[x])MEDIA[x].stored=false}}}
 dbOK=true;saveSt('ok','Đã lưu '+new Date().toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'}));
 PROJ_LIST=null;if(tab==='proj')fillProjList()}catch(e){dbOK=false;/* fall back to a text-only copy so work is not lost */try{localStorage.setItem(KEY,snap.state)}catch(z){}saveSt('err','Chưa lưu được');if(!saveWarned){saveWarned=true;toast('Không lưu được dự án vào trình duyệt (có thể hết dung lượng)')}}}
async function loadMediaFromDb(id){if(MEDIA[id])return;const r=await pdb.get('media',id);if(!r)return;const f=new File([r.blob],r.name||id,{type:r.type||r.blob.type});
 if(r.kind==='audio'){await loadAudio(f,id);Object.assign(MEDIA[id],{ai:r.ai,model:r.model,spk:r.spk,segs:r.segs,stored:true});if(r.ai)MEDIA[id].file=null}else if(r.kind==='model'){await loadModel3D(f,id);MEDIA[id].stored=true}else{await loadVisual(f,id);MEDIA[id].stored=true}}
/* Project files can come from other people. Ids, keys and colours end up inside HTML attributes and object keys,
   so anything that is not a plain id / hex colour is dropped before the project is used. */
const SAFE_ID=/^[\w-]{1,64}$/,SAFE_COL=/^#[0-9a-f]{3,8}$/i;
function cleanProject(d){const id=v=>typeof v==='string'&&SAFE_ID.test(v)?v:'',col=v=>typeof v==='string'&&SAFE_COL.test(v)?v:undefined;
 for(const c of d.chars||[]){c.id=id(c.id)||uid();for(const k of['color','skin'])if(c[k]!=null)c[k]=col(c[k]);for(const k of['face','sprite'])if(c[k])c[k]=id(c[k])}
 for(const a of d.assets||[]){a.id=id(a.id);if(a.key!=null)a.key=id(a.key)}
 if(d.music)d.music.media=id(d.music.media);
 for(const s of d.scenes||[]){s.id=id(s.id)||uid();if(s.speaker)s.speaker=id(s.speaker);if(s.voice)s.voice.media=id(s.voice.media);
  if(s.bg){for(const k of['media','bgMedia','bgFg'])if(s.bg[k])s.bg[k]=id(s.bg[k])}if(s.trans&&!SAFE_ID.test(s.trans.type||''))s.trans.type='fade'}
 return d}
/* open a saved project file: a plain .json, or the full .zip package with its pictures and sounds (menu Mở, or ?mau= on the page) */
async function openProjectFile(f){const isZip=new TextDecoder().decode(await f.slice(0,2).arrayBuffer())==='PK';let Z=null,d;
  if(isZip){Z=await readZip(f);const pj=Z.get('project.json');if(!pj)throw new Error('Tệp .zip không phải dự án trọn gói');d=JSON.parse(await pj.text())}else d=JSON.parse(await f.text());
  if(d&&d.format===FULL_FMT){modal(`<h2>Đang mở dự án trọn gói…</h2><p class="note" id="ex-full"></p>`);try{await saveProjectNow();d=await importFull(d,t=>{const e=$('#ex-full');if(e)e.textContent=t},Z)}finally{hideModal()}}
  if(!d||!Array.isArray(d.scenes))throw new Error('Tệp không hợp lệ');cleanProject(d);await saveProjectNow();P={...sample(),...d,id:uid(),name:d.name||f.name.replace(/(-tron-goi)?\.(json|zip)$/i,'')};HS=[];HI=-1;pruneMedia();selS=0;selT=0;setupPreview();commit();renderAll();dirty=true}
async function openProject(id){const rec=await pdb.get('projects',id);if(!rec)throw new Error('Không tìm thấy dự án');
 modal(`<h2>Đang mở dự án</h2><p class="note">${esc(rec.name)}</p><div class="prog"><i style="width:50%"></i></div>`);
 try{for(const m of rec.media||[]){try{await loadMediaFromDb(m)}catch(e){console.warn('media',m,e)}}
 {const miss=(rec.media||[]).filter(m=>!MEDIA[m]).length;if(miss)toast(miss+' ảnh/video/âm thanh không mở được trên trình duyệt này. Tệp gốc vẫn được giữ nguyên trong kho.')}const d=cleanProject(JSON.parse(rec.state));P={...sample(),...d,id:rec.id,name:rec.name};HS=[];HI=-1;pruneMedia();selS=0;selT=0;T=0;setupPreview();commit(true);renderAll();saveSt('ok','Đã mở');try{localStorage.setItem(LASTKEY,rec.id)}catch(e){}}
 finally{hideModal()}}
async function fillProjList(){const el=$('#projList');if(!el)return;try{if(!PROJ_LIST)PROJ_LIST=(await pdb.all('projects')).sort((a,b)=>b.updated-a.updated)}catch(e){el.innerHTML='<p class="note">Trình duyệt này không cho lưu dự án.</p>';return}
 el.innerHTML=PROJ_LIST.length?PROJ_LIST.map(r=>`<div class="ly" style="align-items:center"${r.id===P.id?' aria-current="true"':''}>${r.thumb?`<img src="${r.thumb}" alt="" style="width:34px;height:48px;object-fit:cover;border-radius:4px;flex:none">`:''}<span>${esc(r.name)}<small class="note" style="display:block">${r.scenes||0} cảnh · ${fmt(r.dur||0)} · ${new Date(r.updated).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}${r.id===P.id?' · đang mở':''}</small></span>${r.id===P.id?'':`<button class="btn sm" data-act="p-load" data-id="${r.id}">Mở</button>`}<button class="btn sm" data-act="p-del" data-id="${r.id}" aria-label="Xoá dự án ${esc(r.name)}">✕</button></div>`).join(''):'<p class="note">Chưa có dự án nào được lưu.</p>'}
/* ---------- history ---------- */
let HS=[],HI=-1,ht=0;const KEY='xuong-video-shorts-v1';
function commit(noSave){if(applyAutoDur()){renderScenes();renderTimeline();const el=document.querySelector('[data-b="s:dur"]');if(el&&document.activeElement!==el&&cur())el.value=cur().dur}renderTracks();const s=JSON.stringify(P);if(HS[HI]===s)return;if(!noSave)scheduleSave();HS=HS.slice(0,HI+1);HS.push(s);if(HS.length>60)HS.shift();HI=HS.length-1;updUndo()}
function hist(){clearTimeout(ht);ht=setTimeout(commit,350)}
function restore(s){P=JSON.parse(s);selS=clamp(selS,0,Math.max(0,P.scenes.length-1));selT=0;selSp=0;setupPreview();T=clamp(T,0,total());renderAll();if(HS[HI]===s)HS[HI]=JSON.stringify(P); // lúc vẽ lại có thể điền giá trị mặc định: ghi đè để Hoàn tác lần sau không kẹt ở cùng một bước
 scheduleSave();updUndo()}
function updUndo(){$('#undo').disabled=HI<=0;$('#redo').disabled=HI>=HS.length-1}
$('#undo').onclick=()=>{clearTimeout(ht);commit();if(HI>0){HI--;restore(HS[HI])}};
$('#redo').onclick=()=>{if(HI<HS.length-1){HI++;restore(HS[HI])}};

/* ---------- UI: aspect chips ---------- */
function renderAspects(){$('#aspects').innerHTML=`<select class="chip asp-sel" id="aspSel" aria-label="Khung hình" title="Khung hình">${Object.entries(ASPECTS).map(([k,v])=>`<option value="${k}"${P.aspect===k?' selected':''}>${k} · ${v[2]}</option>`).join('')}</select>`;$('#bGuides').setAttribute('aria-pressed',!!P.guides)}
$('#aspects').onchange=e=>{if(e.target.id==='aspSel'&&ASPECTS[e.target.value])setAspect(e.target.value)};
function setAspect(k){P.aspect=k;[P.w,P.h]=ASPECTS[k];setupPreview();commit();renderAll()}

/* ---------- UI: scenes ---------- */
const thumbH=96;
function renderScenes(){const tl=TL();
 $('#scenes').innerHTML=`<div class="h">Cảnh (${P.scenes.length}) · ${fmt(total())} · kéo để sắp xếp</div>`+P.scenes.map((s,i)=>{const m=MEDIA[s.bg.media];const sp=P.chars.find(c=>c.id===s.speaker),desc=sp?sp.name+': '+(s.script||''):s.texts[0]?s.texts[0].text:(s.bg.type==='media'?(m?m.name:'Chưa có tệp'):'Nền '+(s.bg.type==='color'?'màu':'chuyển sắc'));
  return `<div class="sc" data-i="${i}" aria-current="${i===selS}" draggable="true" tabindex="0" role="group" aria-roledescription="cảnh" aria-label="Cảnh ${i+1}, ${s.dur.toFixed(1)} giây. Enter để chọn"><canvas width="${Math.round(thumbH*P.w/P.h)}" height="${thumbH}" style="width:${Math.round(54*P.w/P.h)}px;height:54px" data-th="${i}"></canvas><div><b>Cảnh ${i+1} · ${s.dur.toFixed(1)}s${MEDIA[s.voice.media]?' · 🔊':''}</b><small>${esc(desc)}</small><div class="ops"><button data-op="up" title="Lên" aria-label="Chuyển cảnh ${i+1} lên">↑</button><button data-op="down" title="Xuống" aria-label="Chuyển cảnh ${i+1} xuống">↓</button><button data-op="dup" title="Nhân bản (Ctrl+D)" aria-label="Nhân bản cảnh ${i+1}">⧉</button><button data-op="del" title="Xoá" aria-label="Xoá cảnh ${i+1}">✕</button></div></div></div>`+(i<P.scenes.length-1?`<div class="tr-pill" data-tr="${i}"><span>${s.trans.type==='none'?'Cắt thẳng':esc((TRANS.find(t=>t[0]===s.trans.type)||[0,s.trans.type])[1])} · ${tl[i].td.toFixed(1)}s</span></div>`:'')}).join('')+
 `<div class="addbox"><label class="f vtype"><span>Kiểu video</span><select id="vtype" aria-label="Chọn kiểu video"><option value="">Tự dựng từng cảnh</option><option value="draw">✏️ Video vẽ phác thảo từ ảnh</option><option value="cast">🎬 Hoạt hình nhân vật dễ thương (cho bé)</option><option value="stick">🕴 Hoạt hình người que từ kịch bản</option><option value="product">🛍 Bán hàng từ ảnh sản phẩm</option><option value="script">📝 Từ kịch bản (chữ + giọng)</option><option value="kids">🧸 Video học cho bé</option></select></label><button class="btn" id="addFiles">＋ Từ ảnh/video</button><button class="btn" id="editSrc" hidden title="Mở lại kịch bản đã dùng để sửa và áp dụng lại">📜 Sửa kịch bản</button><details class="addmore"><summary class="btn">＋ Thêm khác ▾</summary><div><button class="btn" id="addTpl">＋ Từ mẫu có sẵn</button><button class="btn" id="addScene">＋ Cảnh trống</button><button class="btn" id="addScript">＋ Từ kịch bản</button><button class="btn" id="addProducts">🛍 Từ ảnh sản phẩm</button></div></details><p class="note">Chọn nhiều tệp: mỗi tệp thành một cảnh. Có thể kéo thả tệp vào đây.<br>Làm hoạt hình nhân vật: <b>✨ Tạo video mới</b> → <b>Hoạt hình nhân vật</b> (<a href="anh-huong-dan/chon-nhan-vat.png" target="_blank" rel="noopener">xem ảnh hướng dẫn</a>).</p></div>`;
 drawThumbs()}
/* only: redraw a single scene's thumbnail (while typing) instead of all of them */
let thT=0,thAll=false;const thSet=new Set();function drawThumbs(only){if(only==null)thAll=true;else thSet.add(only);clearTimeout(thT);thT=setTimeout(()=>{const R=mkR(thumbH/P.h),all=thAll,set=new Set(thSet);thAll=false;thSet.clear();for(const c of document.querySelectorAll('[data-th]')){const i=+c.dataset.th,s=P.scenes[i];if(!s||!(all||set.has(i)))continue;const x=c.getContext('2d');x.setTransform(R.scale,0,0,R.scale,0,0);const lt=Math.min(s.dur-.05,Math.max(s.dur*.5,...s.texts.map(t=>t.start+t.inD+.05)));drawScene(x,R,i,lt,null)}},thAll?120:250)}
function moveScene(from,to){if(from===to||from<0||to<0||from>=P.scenes.length)return;const[s]=P.scenes.splice(from,1);P.scenes.splice(to,0,s);selS=to;selT=0;commit();renderAll();seek(TL()[selS].start+.01)}
/* every way to start a video: the welcome / "Tạo video mới" chooser and the "Kiểu video" box both come here */
function openMode(k){if(k==='draw')drawDialog();else if(k==='stick')stickDialogLg();else if(k==='cast')stickDialog();else if(k==='product')productDialog();else if(k==='script')scriptDialog();else if(k==='kids'){setMode('pro');kidsDialog()}}
$('#scenes').addEventListener('change',e=>{const v=e.target.closest('#vtype');if(!v)return;const k=v.value;v.value='';openMode(k)});
$('#scenes').addEventListener('click',e=>{
 if(e.target.closest('#addScene')){P.scenes.push(newScene({texts:[newText({text:'Cảnh mới'})]}));selS=P.scenes.length-1;selT=0;commit();renderAll();seek(TL()[selS].start+.01);return}
 if(e.target.closest('#addScript')){scriptDialog();return}
 if(e.target.closest('#addProducts')){productDialog();return}
 if(e.target.closest('#vtype'))return;
 if(e.target.closest('#addFiles')){pick($('#fMulti')).then(addFromFiles);return}
 const tr=e.target.closest('[data-tr]');if(tr){selS=+tr.dataset.tr;tab='trans';renderAll();return}
 const sc=e.target.closest('.sc');if(!sc)return;const i=+sc.dataset.i,op=e.target.closest('[data-op]')?.dataset.op;
 if(op==='up'&&i>0){moveScene(i,i-1);return}
 else if(op==='down'&&i<P.scenes.length-1){moveScene(i,i+1);return}
 else if(op==='dup'){dupScene(i);return}
 else if(op==='del'){if(P.scenes.length<2){toast('Cần ít nhất 1 cảnh');return}P.scenes.splice(i,1);selS=Math.min(i,P.scenes.length-1);toast('Đã xoá cảnh '+(i+1)+' · Ctrl+Z để hoàn tác')}
 else{selS=i;selT=0;renderAll();seek(TL()[i].start+Math.min(1,P.scenes[i].dur/2));return}
 selT=0;commit();renderAll();seek(TL()[selS].start+.01)});
function dupScene(i){const c=JSON.parse(JSON.stringify(P.scenes[i]));c.id=uid();c.texts.forEach(t=>t.id=uid());(c.sprites||[]).forEach(t=>t.id=uid());P.scenes.splice(i+1,0,c);selS=i+1;selT=0;commit();renderAll();seek(TL()[selS].start+.01)}
$('#scenes').addEventListener('keydown',e=>{const sc=e.target.closest('.sc');if(!sc||e.target!==sc)return;const i=+sc.dataset.i;
 if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();sc.click()}
 else if(e.altKey&&(e.key==='ArrowUp'||e.key==='ArrowLeft')&&i>0){e.preventDefault();moveScene(i,i-1);document.querySelector(`.sc[data-i="${i-1}"]`)?.focus()}
 else if(e.altKey&&(e.key==='ArrowDown'||e.key==='ArrowRight')&&i<P.scenes.length-1){e.preventDefault();moveScene(i,i+1);document.querySelector(`.sc[data-i="${i+1}"]`)?.focus()}});
const scEl=$('#scenes');let dragIdx=-1;
const clearDropMarks=()=>document.querySelectorAll('.sc.dropbefore,.sc.dropafter,.sc.dragging').forEach(x=>x.classList.remove('dropbefore','dropafter','dragging'));
const dropPos=(sc,e)=>{const r=sc.getBoundingClientRect(),row=getComputedStyle(scEl).flexDirection==='row';return row?e.clientX>r.left+r.width/2:e.clientY>r.top+r.height/2};
scEl.addEventListener('dragstart',e=>{const sc=e.target.closest('.sc');if(!sc)return;dragIdx=+sc.dataset.i;sc.classList.add('dragging');e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain','scene:'+dragIdx)}catch(z){}});
scEl.addEventListener('dragend',()=>{dragIdx=-1;clearDropMarks();scEl.classList.remove('drop')});
scEl.addEventListener('dragover',e=>{e.preventDefault();if(dragIdx>=0){const sc=e.target.closest('.sc');document.querySelectorAll('.sc.dropbefore,.sc.dropafter').forEach(x=>x.classList.remove('dropbefore','dropafter'));if(sc&&+sc.dataset.i!==dragIdx)sc.classList.add(dropPos(sc,e)?'dropafter':'dropbefore');e.dataTransfer.dropEffect='move'}else scEl.classList.add('drop')});
scEl.addEventListener('dragleave',e=>{if(!scEl.contains(e.relatedTarget))scEl.classList.remove('drop')});
scEl.addEventListener('drop',e=>{e.preventDefault();scEl.classList.remove('drop');if(dragIdx>=0){const sc=e.target.closest('.sc'),from=dragIdx;dragIdx=-1;clearDropMarks();if(!sc)return;let to=+sc.dataset.i+(dropPos(sc,e)?1:0);if(to>from)to--;moveScene(from,to);return}addFromFiles([...e.dataTransfer.files])});

/* ---------- UI: timeline (seek, select, drag a block's right edge to change its length) ---------- */
function renderTimeline(){const tl=TL(),tot=total()||1,cols=['#c2185b','#5e35b1','#0270b0','#a85500','#1b7a52','#a3124f'];
 $('#tl').innerHTML=tl.map((x,i)=>`<div data-i="${i}" title="Cảnh ${i+1} · ${x.s.dur.toFixed(1)}s · nhấp đúp để chọn" style="width:${((i<tl.length-1?x.s.dur-x.td:x.s.dur)/tot*100).toFixed(3)}%;background:${cols[i%cols.length]}${i===selS?'':'99'}">${i+1}${x.s.dur/tot>.08?' · '+x.s.dur.toFixed(1)+'s':''}<span class="rh" data-rh="${i}" title="Kéo để đổi thời lượng"></span></div>`).join('')+beatTicks(tot)+'<i class="ph"></i>';renderTracks()}
/* music beats on the timeline (only when they were detected), every 4th beat a little taller */
function beatTicks(tot){const mm=MEDIA[P.music.media];if(!mm||!mm.beatInfo)return'';let B;try{B=timelineBeats()}catch(e){return''}if(!B)return'';const first=B.list[0]||0;
 return '<b class="beats" aria-hidden="true">'+B.list.filter(t=>t<=tot).map((t,k)=>`<u style="left:${(t/tot*100).toFixed(3)}%"${Math.round((t-first)/B.period)%4===0?' class="bar"':''}></u>`).join('')+'</b>'}
{const tlEl=$('#tl');let drag=null;const go=e=>{const r=tlEl.getBoundingClientRect();seek(clamp((e.clientX-r.left)/r.width)*total())};
 tlEl.addEventListener('pointerdown',e=>{const rh=e.target.closest('[data-rh]');tlEl.setPointerCapture(e.pointerId);
  if(rh){const i=+rh.dataset.rh,s=P.scenes[i];if(playing)pause();drag={rs:i,x0:e.clientX,d0:s.dur,pps:tlEl.getBoundingClientRect().width/(total()||1)};selS=i;renderProps();return}
  drag={seek:true};go(e)});
 tlEl.addEventListener('pointermove',e=>{if(!drag)return;if(drag.seek){go(e);return}const s=P.scenes[drag.rs];let d=Math.round(clamp(drag.d0+(e.clientX-drag.x0)/drag.pps,.5,120)*10)/10;
  {const mm=MEDIA[P.music.media];if(mm&&mm.beatInfo&&!e.altKey){const tl=TL(),x=tl[drag.rs],last=drag.rs===tl.length-1,td=last||s.trans.type==='none'?0:Math.min(s.trans.d,d*.5),cut=x.start+d-td/2;let best=null;for(const t of timelineBeats().list)if(Math.abs(t-cut)<.15&&(best===null||Math.abs(t-cut)<Math.abs(best-cut)))best=t;if(best!==null)d=Math.round((best-x.start+td/2)*100)/100}}if(d!==s.dur){s.dur=d;s.manualDur=true;renderTimeline();$('#time').textContent=`Cảnh ${drag.rs+1}: ${d.toFixed(1)}s`;dirty=true}});
 tlEl.addEventListener('pointerup',()=>{if(drag&&drag.rs!=null){commit();renderScenes();renderProps();renderTimeline()}drag=null});
 tlEl.addEventListener('keydown',e=>{const d=e.shiftKey?5:1;if(e.key==='ArrowRight'||e.key==='ArrowUp'){e.preventDefault();e.stopPropagation();seek(T+d)}else if(e.key==='ArrowLeft'||e.key==='ArrowDown'){e.preventDefault();e.stopPropagation();seek(T-d)}else if(e.key==='Home'){e.preventDefault();e.stopPropagation();seek(0)}else if(e.key==='End'){e.preventDefault();e.stopPropagation();seek(total())}else if(e.key==='Enter'){e.preventDefault();seek(T,true)}});
 tlEl.addEventListener('dblclick',e=>{const b=e.target.closest('[data-i]');if(!b)return;selS=+b.dataset.i;selT=0;renderAll();seek(TL()[selS].start+.01)})}

/* ---------- UI: canvas drag (with centre snapping) ---------- */
{let dragging=null;const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*P.w,(e.clientY-r.top)/r.height*P.h]};
 cv.addEventListener('pointerdown',e=>{const[x,y]=pt(e),s=at(T);if(!s||s.b>=0)return;const sc=P.scenes[s.a];for(let k=sc.texts.length-1;k>=0;k--){const L=sc.texts[k],h=hits[L.id];if(hitIn(h,x,y)){selS=s.a;selT=k;tab='text';if(playing)pause();dragging={L,x,y,ox:L.x,oy:L.y,h0:{...h}};cv.setPointerCapture(e.pointerId);renderScenes();renderProps();return}}for(const sp of [...(sc.sprites||[])].reverse()){const h=hits['sp:'+sp.id];if(hitIn(h,x,y)){selS=s.a;selSp=sc.sprites.indexOf(sp);tab='kids';if(playing)pause();dragging={L:sp,x,y,ox:sp.x,oy:sp.y,pre:'sp',h0:{...h}};cv.setPointerCapture(e.pointerId);renderScenes();renderProps();return}}});
 cv.addEventListener('pointermove',e=>{if(!dragging)return;const[x,y]=pt(e),L=dragging.L;let nx=Math.round(clamp(dragging.ox+(x-dragging.x)/P.w*100,0,100)*10)/10,ny=Math.round(clamp(dragging.oy+(y-dragging.y)/P.h*100,0,100)*10)/10;
  {const h0=dragging.h0,sn=snapBox({x:h0.x+(nx-dragging.ox)/100*P.w,y:h0.y+(ny-dragging.oy)/100*P.h,w:h0.w,h:h0.h},snapOthers(L),!e.altKey);nx=Math.round(clamp(nx+sn.dx/P.w*100,0,100)*10)/10;ny=Math.round(clamp(ny+sn.dy/P.h*100,0,100)*10)/10}L.x=nx;L.y=ny;dirty=true;
  for(const k of['x','y']){const el=document.querySelector(`[data-b="${dragging.pre||'t'}:${k}"]`);if(el){el.value=L[k];const o=el.parentElement.querySelector('output');if(o)o.textContent=L[k]+(el.dataset.u||'')}}});
 cv.addEventListener('pointerup',()=>{SNAP.v=SNAP.h=false;SNAPL.xs=[];SNAPL.ys=[];dirty=true;if(dragging){const d=dragging;dragging=null;commit();drawThumbs(selS);if(!d.pre)mvAfterDrag(d.L,d.ox,d.oy)}})}

/* ---------- Cinematic camera: 2.5D parallax from a depth map, rendered with WebGL ----------
   A still photo becomes a small 3D scene: every pixel gets a depth (Depth Anything V2 run
   offline with ONNX Runtime, or a quick estimate), and a virtual camera moves through it.
   Everything is a pure function of the scene time, so preview and export match frame for frame. */
const CINE=[['none','Tắt (dùng chuyển động thường)'],['dolly','Đẩy máy vào chủ thể'],['pullback','Kéo máy lùi (hé lộ)'],['orbitL','Xoay quanh chủ thể ⟲'],['orbitR','Xoay quanh chủ thể ⟳'],['truckL','Trượt ngang sang trái'],['truckR','Trượt ngang sang phải'],['crane','Cẩu máy lên cao'],['vertigo','Dolly zoom (kiểu Hitchcock)'],['fpv','Bay xuyên cảnh (FPV)'],['rack','Chuyển nét gần → xa'],['float','Lơ lửng, thở nhẹ'],['path','✏️ Tự vẽ đường máy quay']];
const CINE_FX=[['none','Không'],['dust','Bụi nắng lơ lửng'],['bokeh','Đốm sáng bokeh'],['snow','Tuyết rơi'],['rain','Mưa'],['embers','Tàn lửa bay lên'],['petals','Cánh hoa bay'],['fireflies','Đom đóm']];
const CINE_GRADE=[['none','Màu gốc'],['teal','Điện ảnh xanh–cam'],['warm','Nắng vàng ấm'],['cold','Lạnh xanh'],['noir','Đen trắng noir'],['dream','Mơ màng, sáng mềm']];
const SKIES=[['none','Giữ trời gốc'],['blue','Trời xanh mây trắng'],['sunset','Hoàng hôn rực'],['golden','Giờ vàng'],['night','Đêm đầy sao'],['storm','Mây giông kịch tính']];
const RELIGHT=[['auto','Theo bầu trời'],['none','Giữ ánh sáng gốc'],['golden','Nắng vàng chiều'],['bluehour','Giờ xanh (chạng vạng)'],['night','Ban đêm']];
/* commercial-safe mode: only models whose licence (and training data) clearly allow commercial use */
const SAFE=()=>{try{return localStorage.getItem('xv-safe')==='1'}catch(e){return false}};
const segKey=id=>(SAFE()?'segd:':'seg:')+id,bgKey=id=>(SAFE()?'bgd:':'bg:')+id;
const cineSkyOn=b=>!!(b&&b.skyType&&b.skyType!=='none');
const CINE_DEPTH=[['ai','AI Depth Anything (đẹp nhất)'],['auto','Ước lượng nhanh']];
/* one-click looks: a camera move plus atmosphere */
const CINE_LOOKS=[
 ['Quảng cáo sản phẩm',{cine:'orbitR',cineAmt:1,cineFx:'bokeh',cineGrade:'teal',cineDof:.55,cineLife:.1,cineFog:0,cineShake:0,cineLeak:true,cineGrain:.15}],
 ['Du lịch, phong cảnh',{cine:'dolly',cineAmt:1.1,cineFx:'dust',cineGrade:'warm',cineDof:.2,cineLife:.55,cineFog:.25,cineShake:0,cineLeak:true,cineGrain:.15}],
 ['Kịch tính',{cine:'vertigo',cineAmt:1.2,cineFx:'embers',cineGrade:'teal',cineDof:.3,cineLife:.2,cineFog:.35,cineShake:.25,cineLeak:false,cineGrain:.35}],
 ['Mộng mơ',{cine:'float',cineAmt:1.3,cineFx:'petals',cineGrade:'dream',cineDof:.45,cineLife:.5,cineFog:.2,cineShake:0,cineLeak:true,cineGrain:.1}],
 ['Phim tài liệu',{cine:'truckR',cineAmt:1,cineFx:'none',cineGrade:'cold',cineDof:.15,cineLife:.35,cineFog:.15,cineShake:.35,cineLeak:false,cineGrain:.3}],
 ['Bay FPV',{cine:'fpv',cineAmt:1.1,cineFx:'dust',cineGrade:'teal',cineDof:0,cineLife:.3,cineFog:.3,cineShake:.15,cineLeak:false,cineGrain:.15}]];
const CINE_DEF={cine:'none',cineAmt:1,cineFx:'none',cineGrade:'none',cineDof:0,cineLife:.3,cineFog:0,cineShake:0,cineLeak:false,cineGrain:0,cineDepth:'ai',cineLayer:'on',cineSky:false,flowSpeed:1,flow:null,keys:null,skyType:'none',skyAmt:1,relight:'auto',pathPin:true,pathEase:'smooth',vslow:1,vsmooth:'ai'};
const cineOn=(b,m)=>!!(b&&b.cine&&b.cine!=='none'&&m&&(m.kind==='image'||m.kind==='video')&&m.w);
const cineFlowOn=b=>!!(b&&(b.cineSky||b.flow&&b.flow.strokes&&b.flow.strokes.length));
const cnum=(v,d)=>{v=parseFloat(v);return isFinite(v)?v:d};
let CINE_SHOWDEPTH=false,CINE_XCAM=null,CK_SEL=-1;
/* drawn camera path: keys {t (0..1 of the scene), cx, cy, cz, roll, k}; Catmull-Rom through the keys */
const CAM_CH=['cx','cy','cz','roll','k'],CAM_DEF={cx:0,cy:0,cz:0,roll:0,k:1};
function camPath(b,q){const K=(b.keys||[]).slice().sort((x,y)=>x.t-y.t);if(!K.length)return{...CAM_DEF};const g=(k,c)=>cnum(k[c],CAM_DEF[c]);
 if(K.length===1||q<=K[0].t){const o={};for(const c of CAM_CH)o[c]=g(K[0],c);return o}if(q>=K[K.length-1].t){const o={};for(const c of CAM_CH)o[c]=g(K[K.length-1],c);return o}
 let i=0;while(i<K.length-2&&q>K[i+1].t)i++;const k0=K[Math.max(0,i-1)],k1=K[i],k2=K[i+1],k3=K[Math.min(K.length-1,i+2)],u=clamp((q-k1.t)/Math.max(1e-4,k2.t-k1.t)),ue=b.pathEase==='linear'?u:u,o={};
 for(const c of CAM_CH){const p0=g(k0,c),p1=g(k1,c),p2=g(k2,c),p3=g(k3,c),t2=ue*ue,t3=t2*ue;o[c]=.5*(2*p1+(-p0+p2)*ue+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3)}
 if(b.pathEase!=='linear'&&K.length===2){const w=u*u*(3-2*u);for(const c of CAM_CH)o[c]=g(k1,c)+(g(k2,c)-g(k1,c))*w}return o}
/* turn a ready-made move into editable keys */
function camKeysFrom(b,D,R){const out=[];for(const t of[0,.5,1]){const c=cineCam({...b,cineShake:0},t,0,D,R);out.push({t,cx:+c.cx.toFixed(4),cy:+c.cy.toFixed(4),cz:+c.cz.toFixed(4),roll:+c.roll.toFixed(4),k:+c.k.toFixed(4)})}return out}

/* ---- smooth value noise for hand-held shake ---- */
const vnoise=x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return(rnd(i)*(1-u)+rnd(i+1)*u)*2-1};

/* ---- virtual camera for scene progress q (0..1) ---- */
const WFAR=.22;const Zof=d=>1/(WFAR+(1-WFAR)*d);
function cineCam(b,q,lt,D,R){const a=cnum(b.cineAmt,1),e=.5-Math.cos(Math.PI*clamp(q))/2,TAU=Math.PI*2;
 let cx=0,cy=0,cz=0,k=1,roll=0,pin='subj',dF=D?D.focus.d:.8,dof=cnum(b.cineDof,0);
 switch(b.cine){
  case'dolly':cz=.3*a*e;cy=-.015*a*e;break;
  case'pullback':cz=.3*a*(1-e);cy=-.02*a*(1-e);break;
  case'orbitL':case'orbitR':{const s=b.cine==='orbitL'?-1:1;cx=s*.15*a*(2*e-1);cz=.07*a*Math.sin(Math.PI*e);break}
  case'truckL':case'truckR':{const s=b.cine==='truckL'?-1:1;cx=s*.13*a*(2*e-1);pin='far';break}
  case'crane':cy=-.12*a*(2*e-1);cz=.05*a*e;break;
  case'vertigo':{cz=.42*Math.min(1.15,a)*e;break}
  case'fpv':{const f=Math.pow(clamp(q),1.35);cz=.5*Math.min(1.1,a)*(.6*f+.4*e);cx=.03*a*Math.sin(TAU*q*.8);cy=-.02*a*Math.sin(TAU*q*.6+1);roll=.05*a*Math.sin(TAU*q*.55);break}
  case'rack':{cz=.1*a*e;dof=Math.max(dof,.85);const u=clamp((q-.15)/.6),sm=u*u*(3-2*u),d0=D?D.focus.d:.8,d1=Math.min(.12,d0*.3);dF=d0+(d1-d0)*sm;break}
  case'none':case undefined:case'':{const qe=e;switch(b.motion){case'zoomIn':k=1+.15*qe;break;case'zoomOut':k=1.15-.15*qe;break;case'panLeft':k=1.16;cx=-(.06-.12*qe);break;case'panRight':k=1.16;cx=-(-.06+.12*qe);break;case'panUp':k=1.16;cy=-(.06-.12*qe);break;case'panDown':k=1.16;cy=-(-.06+.12*qe);break}pin='kb';dof=0;break}
  case'path':{const K=camPath(b,q);cx=K.cx;cy=K.cy;cz=K.cz;roll=K.roll;k=K.k;if(b.pathPin===false)pin='none';break}
  case'float':cx=.03*a*Math.sin(TAU*q);cy=.022*a*Math.sin(TAU*q*1.3+1);cz=.06*a*(.5-.5*Math.cos(TAU*q));roll=.008*a*Math.sin(TAU*q*.7);break}
 if(CINE_XCAM){CINE_XCAM.used=true;if(pin!=='kb')cz+=CINE_XCAM.dz}
 const sh=cnum(b.cineShake,0);if(sh>0){cx+=sh*.01*vnoise(lt*1.7+3)+sh*.003*vnoise(lt*6.1);cy+=sh*.01*vnoise(lt*1.5+11)+sh*.003*vnoise(lt*5.3+7);roll+=sh*.008*vnoise(lt*1.2+23)}
 /* pinned point: the subject (orbit, dolly…) or the far background (truck) stays where it is on screen */
 const asp=R.W/R.H,disp=cineDisp(b,D,R);
 const fi=pin==='far'?[0,0]:[clamp((D?D.focus.x-.5:0)*disp[0],-asp*.3,asp*.3),clamp((D?D.focus.y-.5:0)*disp[1],-.3,.3)],Zp=pin==='far'?Zof(0):Zof(D?D.focus.d:.8);
 cz=Math.min(cz,.8);if(b.cine==='vertigo')k=(Zp-cz)/Zp;
 /* plain Ken Burns: the whole picture slides and zooms like the 2D path (a flat plane, no parallax) */
 if(pin==='kb'){const asp2=R.W/R.H;if(CINE_XCAM)k*=1+CINE_XCAM.dz*1.8;return{cx:0,cy:0,cz:0,k,roll:0,comp:[-cx*asp2,-cy],dF,dof,disp,asp:asp2,kb:1}}
 if(pin==='none')return{cx,cy,cz:Math.min(cz,.8),k,roll,comp:[0,0],dF,dof,disp,asp};
 const comp=[fi[0]-k*(fi[0]*Zp-cx)/(Zp-cz),fi[1]-k*(fi[1]*Zp-cy)/(Zp-cz)];
 return{cx,cy,cz,k,roll,comp,dF,dof,disp,asp}}
/* size of the photo on screen at rest, in units of the frame height, with a little overscan for the moves */
function cineDisp(b,D,R){const m=D&&D.m;const asp=R.W/R.H,ia=m?m.w/m.h:asp,a=cnum(b.cineAmt,1);
 if(b.cine==='path'){const K=b.keys||[];let mx=0,my=0,mz=0,mr=0,mk=1;for(const k of K){mx=Math.max(mx,Math.abs(cnum(k.cx,0)));my=Math.max(my,Math.abs(cnum(k.cy,0)));mz=Math.max(mz,-cnum(k.cz,0));mr=Math.max(mr,Math.abs(cnum(k.roll,0)));mk=Math.min(mk,cnum(k.k,1))}
  const over=(1.05+1.7*mx+1.7*my+2.2*mz+.35*mr+.03*cnum(b.cineShake,0))/Math.max(.5,mk);let w,h;if(ia>asp){h=1;w=ia}else{w=asp;h=asp/ia}if(b.fit==='contain'){if(ia>asp){w=asp;h=asp/ia}else{h=1;w=ia}}return[w*over,h*over]}
 const over=b.cine==='none'?1:1.06+.05*Math.min(2,a)+.03*cnum(b.cineShake,0)+(b.cine==='truckL'||b.cine==='truckR'?.06*a:0);
 let w,h;if(b.fit==='contain'){if(ia>asp){w=asp;h=asp/ia}else{h=1;w=ia}}else{if(ia>asp){h=1;w=ia}else{w=asp;h=asp/ia}}return[w*over,h*over]}

/* ---- offline AI in a background worker: ONNX Runtime 1.31, WebGPU when the machine has it, WebAssembly otherwise ----
   The page never blocks while a model runs. Everything is loaded from embed/*.js so it also works from file://. */
const AI_MODELS={face:'face-rfb320.onnx',depth:'depth-anything-v2-s.onnx',seg:'isnet-general.onnx',inpaint:'migan-512.onnx',rife:'rife-v4.6.onnx',esrgan:'realesr-general-x4v3.onnx','asr-vi-enc':'asr-vi-encoder.onnx','asr-vi-dec':'asr-vi-decoder.onnx','asr-vi-joi':'asr-vi-joiner.onnx','asr-en-enc':'asr-en-encoder.onnx','asr-en-dec':'asr-en-decoder.onnx','asr-en-joi':'asr-en-joiner.onnx'};
const AI_WORKER_SRC=`let OX=null,EP='wasm';const S={},LD={};const U=t=>URL.createObjectURL(new Blob([t],{type:'text/javascript'}));
const mk=(buf,ep)=>OX.InferenceSession.create(new Uint8Array(buf),{executionProviders:ep==='webgpu'?['webgpu','wasm']:['wasm'],graphOptimizationLevel:'all',extra:{session:{disable_quant_qdq:'1'}}});
/* 80-bin log-mel filterbank like kaldi (25 ms Povey window, 10 ms hop, pre-emphasis .97, 20–7600 Hz) */
let FBM=null,FTW=null;function fbank(x){const W=400,S=160,N=512,n=Math.round(x.length/S),out=new Float32Array(n*80);
 if(!FBM){FBM=[];const mel=f=>1127*Math.log(1+f/700),lo=mel(20),hi=mel(7600),dm=(hi-lo)/81;for(let b=0;b<80;b++){const l=lo+b*dm,c=l+dm,r=c+dm,row=new Float32Array(N/2+1);for(let k=0;k<=N/2;k++){const m=mel(k*16000/N);if(m>l&&m<r)row[k]=m<=c?(m-l)/(c-l):(r-m)/(r-c)}FBM.push(row)}
  FTW=new Float32Array(W);for(let i=0;i<W;i++)FTW[i]=Math.pow(.5-.5*Math.cos(2*Math.PI*i/(W-1)),.85)}
 const re=new Float64Array(N),im=new Float64Array(N),f=new Float64Array(W);
 for(let i=0;i<n;i++){const st=i*S+S/2-W/2;let mean=0;for(let k=0;k<W;k++){let j=st+k;if(j<0)j=-j-1;if(j>=x.length)j=2*x.length-j-1;j=Math.max(0,Math.min(x.length-1,j));f[k]=x[j];mean+=f[k]}mean/=W;
  for(let k=W-1;k>0;k--)f[k]=(f[k]-mean)-.97*(f[k-1]-mean);f[0]=(f[0]-mean)*.03;re.fill(0);im.fill(0);for(let k=0;k<W;k++)re[k]=f[k]*FTW[k];fft(re,im);
  for(let b=0;b<80;b++){const row=FBM[b];let e=0;for(let k=0;k<=N/2;k++)if(row[k])e+=row[k]*(re[k]*re[k]+im[k]*im[k]);out[i*80+b]=Math.log(Math.max(e,1.1920929e-7))}}return out}
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let len=2;len<=n;len<<=1){const a=-2*Math.PI/len,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let j=0;j<len/2;j++){const ur=re[i+j],ui=im[i+j],vr=re[i+j+len/2]*cr-im[i+j+len/2]*ci,vi=re[i+j+len/2]*ci+im[i+j+len/2]*cr;re[i+j]=ur+vr;im[i+j]=ui+vi;re[i+j+len/2]=ur-vr;im[i+j+len/2]=ui-vi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}}
onmessage=async e=>{const d=e.data,id=d.id;try{
 if(d.t==='init'){importScripts(U(d.ort));OX=self.ort;OX.env.wasm.numThreads=1;OX.env.wasm.proxy=false;OX.env.wasm.wasmPaths={mjs:U(d.mjs)};OX.env.wasm.wasmBinary=d.wasm;EP=d.ep;postMessage({id,ok:1});return}
 /* load: one in-flight load per key/version (LD); a replaced session is released, its WASM/GPU memory is not freed by GC */
 if(d.t==='load'){let M=S[d.key];if(!M||M.v!==d.v){let job=LD[d.key];if(!job||job.v!==d.v){job=LD[d.key]={v:d.v,p:(async()=>{const want=d.ep||EP;let s,ep=want;try{s=await mk(d.buf,want)}catch(err){if(want==='wasm')throw err;ep='wasm';s=await mk(d.buf,'wasm')}return{s,ep,v:d.v}})()};const j=job;j.p.then(()=>{},()=>{}).then(()=>{if(LD[d.key]===j)delete LD[d.key]})}
  M=await job.p;const old=S[d.key];if(old!==M){S[d.key]=M;if(old)try{await old.s.release()}catch(z){}}}postMessage({id,ok:1,ep:M.ep,inputs:M.s.inputNames,outputs:M.s.outputNames});return}
 if(d.t==='drop'){const M=S[d.key];delete S[d.key];if(M)try{await M.s.release()}catch(z){}postMessage({id,ok:1});return}
 if(d.t==='asr'){const E=S[d.enc],D=S[d.dec],J=S[d.joi];if(!E||!D||!J)throw new Error('ASR model not loaded');const x=d.samples,sr=16000,out=[];
  /* cut long audio into pieces of at most ~22 s at the quietest point near each cut */
  const cuts=[0];let pos=0;while(x.length-pos>sr*24){let best=pos+sr*20,bv=1e9;for(let c=pos+sr*16;c<pos+sr*22;c+=160){let e=0;for(let k=0;k<1600;k++)e+=x[c+k]*x[c+k];if(e<bv){bv=e;best=c}}cuts.push(best);pos=best}cuts.push(x.length);
  for(let ci=0;ci<cuts.length-1;ci++){const seg=x.subarray(cuts[ci],cuts[ci+1]),off=cuts[ci]/sr,F=fbank(seg),T=F.length/80;if(T<10)continue;
   const eo=await E.s.run({x:new OX.Tensor('float32',F,[1,T,80]),x_lens:new OX.Tensor('int64',BigInt64Array.from([BigInt(T)]),[1])});const enc=eo[E.s.outputNames[0]],TT=Number((eo[E.s.outputNames[1]].data)[0]),ed=enc.data,dim=enc.dims[2];
   let hyp=[0,0];const dec=async()=>(await D.s.run({y:new OX.Tensor('int64',BigInt64Array.from(hyp.slice(-2).map(BigInt)),[1,2])}))[D.s.outputNames[0]].data;let dout=await dec();
   for(let t=0;t<TT;t++){const lg=(await J.s.run({encoder_out:new OX.Tensor('float32',ed.slice(t*dim,(t+1)*dim),[1,dim]),decoder_out:new OX.Tensor('float32',dout,[1,dout.length])}))[J.s.outputNames[0]].data;let k=0,bv=-1e30;for(let i=0;i<lg.length;i++)if(lg[i]>bv){bv=lg[i];k=i}
    if(k!==0){hyp.push(k);out.push([k,off+t*.04]);dout=await dec()}}
   postMessage({prog:id,p:cuts[ci+1]/x.length})}
  postMessage({id,ok:1,tokens:out});return}
 if(d.t==='run'){const M=S[d.key];if(!M)throw new Error('model '+d.key+' not loaded');const feeds={};for(const k in d.in){const x=d.in[k];feeds[k==='$0'?M.s.inputNames[0]:k]=new OX.Tensor(x.type||'float32',x.data,x.dims)}
  const o=await M.s.run(feeds);
  const r=o[d.out&&o[d.out]?d.out:M.s.outputNames[0]];let data=r.data;if(!(data instanceof Float32Array))data=Float32Array.from(await r.getData());else data=data.slice();postMessage({id,ok:1,data,dims:r.dims,ep:M.ep},[data.buffer]);return}
}catch(err){postMessage({id,ok:0,err:String(err&&err.message||err)})}};`;
const AI={w:null,ready:null,seq:0,pend:{},ep:'',loaded:{}};
/* decoded model / runtime bytes kept on the page only until the worker has them */
function embFreeAll(){try{for(const k of Object.keys(EMB))if(/\.(onnx|wasm|mjs|js|txt)$/.test(k)&&!/^piper|espeak/.test(k))delete EMB[k]}catch(e){}}
const embText=async n=>new TextDecoder().decode(new Uint8Array(await embBin(n)));
/* which optional pack ships which file (the light bundle only has the runtime) */
const PACK_OF=n=>/^3d-/.test(n)?'goi-nhan-vat-3D':/^(depth-anything|isnet|migan|face-)/.test(n)?'goi-camera-AI':/^(rife|realesr)/.test(n)?'goi-video-AI':/^asr-/.test(n)?'goi-phu-de-AI':'';
const PACKS=[['goi-camera-AI','Camera điện ảnh AI: chiều sâu, tách chủ thể, vá nền'],['goi-video-AI','Làm mượt khung hình (RIFE), làm nét ảnh (Real-ESRGAN)'],['goi-phu-de-AI','Phụ đề tự động tiếng Việt và tiếng Anh'],['goi-nhan-vat-3D','Nhân vật 3D: người lớn, người già, trẻ em, cún (Quaternius, CC0)']];
const PACK_ST={};function packCheck(name){if(PACK_ST[name]!==undefined)return Promise.resolve(PACK_ST[name]);return loadScript(new URL('embed/'+name+'.js',document.baseURI).href).then(()=>PACK_ST[name]=true,()=>PACK_ST[name]=false)}
async function embBin(n){if(USE_EMB){try{return await embedBuf(n)}catch(e){const pk=PACK_OF(n);throw new Error(pk?`thiếu ${pk}.zip (giải nén vào thư mục công cụ)`:e.message)}}const r=await fetch(new URL('ort/'+n,document.baseURI).href);if(!r.ok)throw new Error('thiếu '+n);return r.arrayBuffer()}
function aiCall(msg,tr,ms,onp){return new Promise((res,rej)=>{const id=++AI.seq;AI.pend[id]={res,rej,onp};let to=0;if(ms)to=setTimeout(()=>{delete AI.pend[id];rej(new Error('timeout'));/* the worker is still stuck on that job: restart it so later calls do not queue behind it */aiReset()},ms);AI.pend[id].to=to;AI.w.postMessage({...msg,id},tr||[])})}
function aiStart(){if(AI.ready)return AI.ready;AI.ready=(async()=>{const[ortTxt,mjs,wasm]=await Promise.all([embText('ort.all.min.js'),embText('ort-wasm-simd-threaded.jsep.mjs'),embBin('ort-wasm-simd-threaded.jsep.wasm')]);
  let ep='wasm';try{if(navigator.gpu&&localStorage.getItem('xv-ai-ep')!=='wasm'){const a=await navigator.gpu.requestAdapter();if(a)ep='webgpu'}}catch(e){}
  AI.w=new Worker(URL.createObjectURL(new Blob([AI_WORKER_SRC],{type:'text/javascript'})));AI.loaded={};
  AI.w.onmessage=e=>{const d=e.data;if(d.prog){const q=AI.pend[d.prog];if(q&&q.onp)q.onp(d.p);return}const p=AI.pend[d.id];if(!p)return;delete AI.pend[d.id];clearTimeout(p.to);d.ok?p.res(d):p.rej(new Error(d.err))};
  AI.w.onerror=e=>{for(const k in AI.pend){AI.pend[k].rej(new Error('worker: '+(e.message||'lỗi')))}AI.pend={}};
  const wb=wasm.slice(0);embFreeAll();await aiCall({t:'init',ort:ortTxt,mjs,wasm:wb,ep},[wb]);AI.ep=ep;return AI.w})();AI.ready.catch(()=>{AI.ready=null});return AI.ready}
function aiReset(toWasm){try{if(toWasm)localStorage.setItem('xv-ai-ep','wasm')}catch(e){}try{AI.w&&AI.w.terminate()}catch(e){}AI.w=null;AI.ready=null;AI.loaded={};for(const k in AI.pend)AI.pend[k].rej(new Error('reset'));AI.pend={};try{for(const n in PIPER.models)delete PIPER.models[n]}catch(e){}}
/* which build of a model to use (a depth model the user loaded overrides the bundled one); bytes are read only when the worker needs them */
let DEPTH_OVR=null;async function aiModelVer(key){if(key!=='depth')return'b';if(DEPTH_OVR===null){try{const r=await idb.get('depthmodel');DEPTH_OVR=r&&r.name?r.name:''}catch(e){DEPTH_OVR=''}}return DEPTH_OVR?'u:'+DEPTH_OVR:'b'}
async function aiModelBuf(key){if(key==='depth'&&DEPTH_OVR){try{const r=await idb.get('depthmodel');if(r&&r.buf)return r.buf}catch(e){}}return embBin(AI_MODELS[key])}
/* load a model into the worker once; getBuf is only called when it is not there yet. ep: force 'wasm' for small models */
async function aiLoad(key,v,getBuf,ep){await aiStart();if(AI.loaded[key]&&AI.loaded[key].v===v)return AI.loaded[key];const buf=(await getBuf()).slice(0);embFreeAll();const r=await aiCall({t:'load',key,buf,v,ep},[buf],AI.ep==='webgpu'&&ep!=='wasm'?240000:0);if(ep!=='wasm')AI.ep=r.ep;return AI.loaded[key]={v,inputs:r.inputs,outputs:r.outputs,ep:r.ep}}
async function aiExec(key,inputs,out){const L=AI.loaded[key];return aiCall({t:'run',key,in:inputs,out},null,L&&L.ep==='webgpu'?240000:0)}
async function aiRun(key,inputs){for(let attempt=0;;attempt++){try{await aiLoad(key,await aiModelVer(key),()=>aiModelBuf(key));const r=await aiExec(key,inputs);AI.ep=r.ep||AI.ep;return r}
  catch(e){/* a stuck or broken GPU path: start over on WebAssembly once */if(attempt===0&&AI.ep==='webgpu'){console.warn('AI webgpu → wasm:',e);aiReset(true);continue}throw e}}}
const aiEPName=()=>AI.ep==='webgpu'?'GPU (WebGPU)':AI.ep?'CPU (WebAssembly)':'';

/* ---- per-photo analysis: depth, subject matte, background with the subject removed ----
   DEPTH[id] = {m, auto, ai, mask, bg, busy, step, err, aiP} — results cached in IndexedDB */
const DEPTH={};
let depthQ=Promise.resolve(),DEPTH_MODEL=null,DEPTH_ERR='';
function depthFor(id,b){const m=MEDIA[id];if(!m||m.kind!=='image'&&m.kind!=='video')return null;let E=DEPTH[id];
 if(!E||E.m!==m){E=DEPTH[id]={m,auto:cineAutoDepth(m),ai:null,mask:null,bg:null,busy:false,step:'',err:'',aiP:null,noLayer:false}}
 const want=(b&&b.cineDepth)||'ai',layers=wantLayers(b);if((want==='ai'&&!E.ai||layers&&!E.mask&&!E.noLayer||layers&&E.mask&&!E.bgBlob&&!E.noLayer)&&!E.aiP&&!E.err)cineAnalyze(id,layers).catch(()=>{});
 return want==='ai'&&E.ai?E.ai:E.auto}
const wantLayers=b=>!!b&&(b.cineLayer||'on')!=='off'&&!(MEDIA[b.media]&&MEDIA[b.media].kind==='video');
function depthStatus(id,b){const E=DEPTH[id];if(!E)return'';const parts=[];
 if(E.busy)return'⏳ '+E.step+'… '+(aiEPName()?'(đang chạy bằng '+aiEPName()+') ':'')+'— chỉ làm 1 lần cho mỗi ảnh';
 if(E.err)return'Chưa chạy được AI ('+E.err+'), đang dùng ước lượng nhanh';
 parts.push(((b&&b.cineDepth)||'ai')==='auto'?'Chiều sâu: ước lượng nhanh':E.ai?'✓ Chiều sâu AI':'Chiều sâu: đang chờ');
 if(wantLayers(b))parts.push(E.noLayer?'không thấy chủ thể rõ, dùng 1 lớp':E.mask&&E.bgBlob?'✓ Đã tách chủ thể và vá nền':'Tách lớp: đang chờ');
 return parts.join(' · ')+(aiEPName()?' · AI chạy bằng '+aiEPName():'')}
/* turn a float map (larger = nearer) into a clean 8-bit depth: robust normalise, grow near objects by a pixel, soften */
function depthFinish(f,w,h,m,src){const n=w*h,s=Float32Array.from(f).sort(),lo=s[Math.floor(n*.01)],hi=s[Math.floor(n*.995)]||lo+1;let d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=clamp((f[i]-lo)/Math.max(1e-6,hi-lo));
 for(let it=0;it<2;it++){const o=new Float32Array(n);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=d[y*w+x];for(let dy=-1;dy<=1;dy++){const yy=y+dy;if(yy<0||yy>=h)continue;for(let dx=-1;dx<=1;dx++){const xx=x+dx;if(xx<0||xx>=w)continue;const u=d[yy*w+xx];if(u>v)v=u}}o[y*w+x]=v}d=o}
 const o=new Float32Array(n);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let a=0,c=0;for(let dy=-2;dy<=2;dy++){const yy=y+dy;if(yy<0||yy>=h)continue;for(let dx=-2;dx<=2;dx++){const xx=x+dx;if(xx<0||xx>=w)continue;a+=d[yy*w+xx];c++}}o[y*w+x]=a/c}
 const data=new Uint8Array(n);for(let i=0;i<n;i++)data[i]=Math.round(o[i]*255);
 return{m,src,w,h,data,focus:depthFocus(data,w,h),ver:(Math.random()*1e9)|0}}
function depthFocus(data,w,h){let sx=0,sy=0,sd=0,sw=0;const s=Array.from(data).sort((a,b)=>a-b),th=s[Math.floor(s.length*.8)];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const d=data[y*w+x];if(d<th)continue;const u=x/w-.5,v=y/h-.5,c=Math.exp(-(u*u/.08+v*v/.12)),wt=c*Math.pow(d/255,3);sx+=wt*x/w;sy+=wt*y/h;sd+=wt*d/255;sw+=wt}
 return sw>0?{x:clamp(sx/sw,.15,.85),y:clamp(sy/sw,.15,.85),d:clamp(sd/sw,.2,1)}:{x:.5,y:.5,d:.8}}

/* quick estimate without a model: ground plane + salient / in-focus subject + sky, smoothed along image edges */
function cineAutoDepth(m){const S=200,sc=S/Math.max(m.w,m.h),w=Math.max(8,Math.round(m.w*sc)),h=Math.max(8,Math.round(m.h*sc)),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m.el,0,0,w,h);
 const px=x.getImageData(0,0,w,h).data,n=w*h,L=new Float32Array(n),A=new Float32Array(n),B=new Float32Array(n);
 for(let i=0;i<n;i++){const r=px[i*4]/255,g=px[i*4+1]/255,bl=px[i*4+2]/255;L[i]=.299*r+.587*g+.114*bl;A[i]=r-g;B[i]=(r+g)/2-bl}
 const box=(src,r)=>{let a=Float32Array.from(src);for(let p=0;p<2;p++){const t=new Float32Array(n);for(let y=0;y<h;y++){let acc=0;for(let k=-r;k<=r;k++)acc+=a[y*w+clamp(k,0,w-1)];for(let X=0;X<w;X++){t[y*w+X]=acc/(2*r+1);acc+=a[y*w+Math.min(w-1,X+r+1)]-a[y*w+Math.max(0,X-r)]}}
  const u=new Float32Array(n);for(let X=0;X<w;X++){let acc=0;for(let k=-r;k<=r;k++)acc+=t[clamp(k,0,h-1)*w+X];for(let y=0;y<h;y++){u[y*w+X]=acc/(2*r+1);acc+=t[Math.min(h-1,y+r+1)*w+X]-t[Math.max(0,y-r)*w+X]}}a=u}return a};
 const nm=a=>{let lo=1e9,hi=-1e9;for(const v of a){if(v<lo)lo=v;if(v>hi)hi=v}const o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=(a[i]-lo)/Math.max(1e-6,hi-lo);return o};
 const r1=Math.max(2,Math.round(w/40)),Lb=box(L,r1),Ab=box(A,r1),Bb=box(B,r1);let Lm=0,Am=0,Bm=0;for(let i=0;i<n;i++){Lm+=L[i];Am+=A[i];Bm+=B[i]}Lm/=n;Am/=n;Bm/=n;
 const sal=new Float32Array(n);for(let i=0;i<n;i++)sal[i]=Math.hypot(Lb[i]-Lm,1.4*(Ab[i]-Am),1.4*(Bb[i]-Bm));
 const Ls=box(L,1),hf=new Float32Array(n);for(let i=0;i<n;i++)hf[i]=Math.abs(L[i]-Ls[i]);const sharp=nm(box(hf,Math.max(2,Math.round(w/25))));
 const S1=nm(sal),raw=new Float32Array(n);
 for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=y*w+X,u=X/w-.5,v=y/h-.55,cb=Math.exp(-(u*u/.12+v*v/.2)),vy=y/h;
  const sky=vy<.6?clamp((L[i]-.45)*2.2)*clamp(-B[i]*6+.4)*(1-sharp[i])*clamp((.6-vy)*3):0;
  const subj=(.6*S1[i]+.4*sharp[i])*(.45+.55*cb);raw[i]=.42*Math.pow(vy,1.2)+.58*subj-.5*sky}
 let d=nm(raw);const ct=(i,j)=>1+(40/.12)*(Math.abs(L[i]-L[j])+Math.abs(A[i]-A[j])+Math.abs(B[i]-B[j]))/3;
 for(let it=0;it<3;it++){const ss=40*Math.sqrt(3)*Math.pow(2,2-it)/Math.sqrt(63),a=Math.exp(-Math.SQRT2/(ss*w/400));
  for(let y=0;y<h;y++){for(let X=1;X<w;X++){const i=y*w+X,wt=Math.pow(a,ct(i,i-1));d[i]+=wt*(d[i-1]-d[i])}for(let X=w-2;X>=0;X--){const i=y*w+X,wt=Math.pow(a,ct(i,i+1));d[i]+=wt*(d[i+1]-d[i])}}
  for(let X=0;X<w;X++){for(let y=1;y<h;y++){const i=y*w+X,wt=Math.pow(a,ct(i,i-w));d[i]+=wt*(d[i-w]-d[i])}for(let y=h-2;y>=0;y--){const i=y*w+X,wt=Math.pow(a,ct(i,i+w));d[i]+=wt*(d[i+w]-d[i])}}}
 return depthFinish(d,w,h,m,'auto')}

/* image -> planar float tensor at SxS (squashed), with per-channel mean/std */
function imgTensor(src,S,mu,sd){const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0,S,S);const px=x.getImageData(0,0,S,S).data,t=new Float32Array(3*S*S);
 for(let i=0;i<S*S;i++)for(let ch=0;ch<3;ch++)t[ch*S*S+i]=(px[i*4+ch]/255-mu[ch])/sd[ch];return t}
/* bilinear resample of a square model output to the photo's aspect */
function resampleTo(od,ow,oh,ia,L){const tw=ia>=1?L:Math.round(L*ia),th=ia>=1?Math.round(L/ia):L,f=new Float32Array(tw*th);
 for(let y=0;y<th;y++)for(let X=0;X<tw;X++){const sx=(X+.5)/tw*ow-.5,sy=(y+.5)/th*oh-.5,x0=clamp(Math.floor(sx),0,ow-1),y0=clamp(Math.floor(sy),0,oh-1),x1=Math.min(ow-1,x0+1),y1=Math.min(oh-1,y0+1),fx=clamp(sx-x0),fy=clamp(sy-y0);
  f[y*tw+X]=(od[y0*ow+x0]*(1-fx)+od[y0*ow+x1]*fx)*(1-fy)+(od[y1*ow+x0]*(1-fx)+od[y1*ow+x1]*fx)*fy}return{f,w:tw,h:th}}
const tick0=()=>new Promise(r=>setTimeout(r,0));
/* still of a background video at the moment the scene starts (a separate element, so playback is untouched) */
async function videoSnap(m,id){const sc=P.scenes.find(x=>x.bg.media===id),t=sc?(+sc.bg.vin||0):0,v=document.createElement('video');v.muted=true;v.preload='auto';v.src=m.el.currentSrc||m.el.src;
 await new Promise(r=>{v.onloadeddata=r;v.onerror=r});await new Promise(r=>{const done=()=>{v.removeEventListener('seeked',done);r()};v.addEventListener('seeked',done);v.currentTime=Math.min(t,Math.max(0,(v.duration||1)-.05));setTimeout(done,3000)});
 const c=document.createElement('canvas');c.width=m.w;c.height=m.h;c.getContext('2d').drawImage(v,0,0,m.w,m.h);v.removeAttribute('src');v.load();return c}
function cineAnalyze(id,layers){const E=DEPTH[id];if(!E)return Promise.resolve();if(E.aiP)return E.aiP;
 E.aiP=depthQ=depthQ.then(async()=>{const m=E.m;E.busy=true;E.err='';const say=t=>{E.step=t;softRenderCine()};
  try{
   if(!E.ai){say('Đang đo chiều sâu bằng AI');let rec=null;try{rec=await idb.get('depth:'+id)}catch(e){}
    if(rec&&rec.data&&rec.v>=2){E.ai={m,src:'ai',w:rec.w,h:rec.h,data:rec.data,focus:depthFocus(rec.data,rec.w,rec.h),ver:(Math.random()*1e9)|0}}
    else{const S=518,o=await aiRun('depth',{$0:{data:imgTensor(m.kind==='video'?await videoSnap(m,id):m.el,S,[.485,.456,.406],[.229,.224,.225]),dims:[1,3,S,S]}});const r=resampleTo(o.data,o.dims[o.dims.length-1],o.dims[o.dims.length-2],m.w/m.h,384);
     E.ai=depthFinish(r.f,r.w,r.h,m,'ai');try{await idb.put('depth:'+id,{v:3,w:E.ai.w,h:E.ai.h,data:E.ai.data})}catch(e){}}
    dirty=true;try{drawThumbs()}catch(e){}}
   if(layers&&!E.mask&&!E.noLayer&&SAFE()&&E.ai){say('Đang tách chủ thể theo chiều sâu');let rec=null;try{rec=await idb.get(segKey(id))}catch(e){}
    if(rec&&rec.data){E.mask={w:rec.w,h:rec.h,data:rec.data,ver:1,edited:!!rec.edited};E.noLayer=!!rec.none&&!rec.edited}
    else{const M=depthSubject(E.ai,m);E.mask={...M,ver:1};E.noLayer=M.none;try{await idb.put(segKey(id),{w:M.w,h:M.h,data:M.data,none:M.none})}catch(e){}}}
   if(layers&&!E.mask&&!E.noLayer&&!SAFE()){say('Đang tách chủ thể');let rec=null;try{rec=await idb.get('seg:'+id)}catch(e){}
    if(rec&&rec.data){E.mask={w:rec.w,h:rec.h,data:rec.edited?rec.data:refineMask(rec.data,rec.w,rec.h,E.ai),ver:1,edited:!!rec.edited};E.noLayer=!!rec.none&&!rec.edited}
    else{const S=1024,o=await aiRun('seg',{$0:{data:imgTensor(m.el,S,[.5,.5,.5],[1,1,1]),dims:[1,3,S,S]}});let lo=1e9,hi=-1e9;for(const v of o.data){if(v<lo)lo=v;if(v>hi)hi=v}
     const r=resampleTo(o.data,o.dims[o.dims.length-1],o.dims[o.dims.length-2],m.w/m.h,1024),data=new Uint8Array(r.w*r.h);let cov=0;for(let i=0;i<data.length;i++){const a=clamp(((r.f[i]-lo)/Math.max(1e-6,hi-lo)-.12)/.76);data[i]=Math.round(a*255);cov+=a}
     cov/=data.length;const none=hi-lo<1e-3||cov<.004||cov>.85;E.mask={w:r.w,h:r.h,data:refineMask(data,r.w,r.h,E.ai),ver:1};E.noLayer=none;try{await idb.put('seg:'+id,{w:r.w,h:r.h,data,none})}catch(e){}}}
   if(layers&&E.mask&&!E.noLayer&&!E.bgBlob){say('Đang vá phần nền sau chủ thể');let blob=null;try{blob=await idb.get(bgKey(id))}catch(e){}
    if(blob instanceof Blob){E.bgBlob=blob;await bgDecode(E)}
    else{const c=await cineInpaint(m,E.mask);E.bgBlob=await new Promise(r=>c.toBlob(r,'image/jpeg',.93));try{if(E.bgBlob)await idb.put(bgKey(id),E.bgBlob)}catch(e){}await bgDecode(E)}}
   if(E.bgBlob&&E.ai&&!E.layers)cineLayerDepths(E);
  }catch(e){E.err=String(e.message||e).slice(0,90);console.warn('cine AI:',e)}
  finally{E.busy=false;E.aiP=null;E.step='';dirty=true;try{drawThumbs()}catch(e){}softRenderCine()}});return E.aiP}
/* clean up the AI matte: drop specks, fill holes inside the subject, and extend it over parts that sit at the
   subject's depth and that the matte already half-sees (e.g. the centre of a flower whose petals it found) */
function refineMask(src,w,h,D){const n=w*h,a=Float32Array.from(src,v=>v/255),core=new Uint8Array(n);for(let i=0;i<n;i++)core[i]=a[i]>.5?1:0;
 const lab=new Int32Array(n).fill(-1),q=new Int32Array(n),sizes=[];
 for(let i=0;i<n;i++){if(!core[i]||lab[i]>=0)continue;let h0=0,t=0;q[t++]=i;lab[i]=sizes.length;while(h0<t){const j=q[h0++],x=j%w,y=(j/w)|0;for(const k of[x>0?j-1:-1,x<w-1?j+1:-1,y>0?j-w:-1,y<h-1?j+w:-1])if(k>=0&&core[k]&&lab[k]<0){lab[k]=sizes.length;q[t++]=k}}sizes.push(t)}
 const big=Math.max(...sizes,0),keep=sizes.map(z=>z>=Math.max(n*.0025,big*.04));for(let i=0;i<n;i++)if(core[i]&&!keep[lab[i]]){core[i]=0;a[i]=Math.min(a[i],.2)}
 /* holes: background pixels that cannot reach the border */
 const out=new Uint8Array(n);let t=0,h0=0;const push=k=>{if(!core[k]&&!out[k]){out[k]=1;q[t++]=k}};for(let x=0;x<w;x++){push(x);push((h-1)*w+x)}for(let y=0;y<h;y++){push(y*w);push(y*w+w-1)}
 while(h0<t){const j=q[h0++],x=j%w,y=(j/w)|0;if(x>0)push(j-1);if(x<w-1)push(j+1);if(y>0)push(j-w);if(y<h-1)push(j+w)}
 for(let i=0;i<n;i++)if(!core[i]&&!out[i]){core[i]=1;a[i]=1}
 /* depth-guided growth */
 if(D){const dep=i=>{const x=i%w,y=(i/w)|0;return D.data[Math.min(D.h-1,(y*D.h/h)|0)*D.w+Math.min(D.w-1,(x*D.w/w)|0)]/255};
  const ds=[];for(let i=0;i<n;i+=7)if(core[i])ds.push(dep(i));ds.sort((x,y)=>x-y);const dmin=ds.length?ds[Math.floor(ds.length*.1)]-.04:2;
  const dist=new Uint16Array(n),lim=Math.round(Math.max(w,h)*.06);t=0;h0=0;for(let i=0;i<n;i++)if(core[i]){q[t++]=i;dist[i]=1}
  while(h0<t){const j=q[h0++],x=j%w,y=(j/w)|0,dj=dep(j);if(dist[j]>lim)continue;for(const k of[x>0?j-1:-1,x<w-1?j+1:-1,y>0?j-w:-1,y<h-1?j+w:-1]){if(k<0||dist[k])continue;const dk=dep(k);if(a[k]>.06&&dk>=dmin&&Math.abs(dk-dj)<.035){dist[k]=dist[j]+1;a[k]=Math.max(a[k],.85);q[t++]=k}}}}
 const o=new Uint8Array(n);for(let i=0;i<n;i++)o[i]=Math.round(clamp(a[i])*255);return o}
/* subject from depth alone (commercial-safe mode): the near region connected to the focus point, cleaned like the AI matte */
function depthSubject(D,m){const w=D.w,h=D.h,n=w*h,f=D.focus,dF=f.d,th=Math.max(.25,dF-.14),seed=Math.min(h-1,Math.round(f.y*h))*w+Math.min(w-1,Math.round(f.x*w)),keep=new Uint8Array(n),q=new Int32Array(n);let t=0,h0=0;
 const ok=i=>D.data[i]/255>=th;if(ok(seed)){keep[seed]=1;q[t++]=seed}
 while(h0<t){const j=q[h0++],x=j%w,y=(j/w)|0;for(const k of[x>0?j-1:-1,x<w-1?j+1:-1,y>0?j-w:-1,y<h-1?j+w:-1])if(k>=0&&!keep[k]&&ok(k)&&Math.abs(D.data[k]-D.data[j])<22){keep[k]=1;q[t++]=k}}
 const ia=m.w/m.h,L=768,W=ia>=1?L:Math.round(L*ia),H=ia>=1?Math.round(L/ia):L,raw=new Uint8Array(W*H);let cov=0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const sx=Math.min(w-1,Math.floor(x/W*w)),sy=Math.min(h-1,Math.floor(y/H*h)),i=sy*w+sx;const v=keep[i]?Math.round(clamp((D.data[i]/255-th)/.06)*255):0;raw[y*W+x]=v;cov+=v}
 cov/=255*W*H;return{w:W,h:H,data:refineMask(raw,W,H,D),none:cov<.004||cov>.85}}
/* brush edits on the subject matte (add / remove), kept per photo */
function maskPaint(E,u,v,r,add){const M=E.mask;if(!M)return;const ia=M.w/M.h,x0=Math.floor((u-r*1.3/ia)*M.w),x1=Math.ceil((u+r*1.3/ia)*M.w),y0=Math.floor((v-r*1.3)*M.h),y1=Math.ceil((v+r*1.3)*M.h);
 for(let y=Math.max(0,y0);y<=Math.min(M.h-1,y1);y++)for(let x=Math.max(0,x0);x<=Math.min(M.w-1,x1);x++){const dx=((x+.5)/M.w-u)*ia,dy=(y+.5)/M.h-v,k=clamp(1.25-Math.hypot(dx,dy)/r*1.25)*255,i=y*M.w+x;M.data[i]=add?Math.max(M.data[i],k):Math.min(M.data[i],255-k)}
 M.ver=(M.ver||0)+1;M.edited=true}
async function maskCommit(id){const E=DEPTH[id];if(!E||!E.mask)return;const M=E.mask;let cov=0;for(const v of M.data)cov+=v;E.noLayer=cov/255/M.data.length<.002;
 try{await idb.put(segKey(id),{w:M.w,h:M.h,data:M.data,none:E.noLayer,edited:true});await idb.del(bgKey(id))}catch(e){}bgRelease(E);E.bgBlob=null;E.layers=null;E.err='';E.aiP=null;return cineAnalyze(id,true)}
/* hole = subject grown by a margin; MI-GAN (512×512) paints it. The crop around the subject is inpainted at the
   highest resolution the model allows, then blended back into the full-size photo */
async function cineInpaint(m,M){const S=512,mw=M.w,mh=M.h;
 /* subject box in photo pixels, grown so the model sees enough surroundings */
 let bx0=mw,by0=mh,bx1=-1,by1=-1;for(let y=0;y<mh;y++)for(let x=0;x<mw;x++)if(M.data[y*mw+x]>40){if(x<bx0)bx0=x;if(x>bx1)bx1=x;if(y<by0)by0=y;if(y>by1)by1=y}
 const sx=m.w/mw,sy=m.h/mh;let cw=(bx1-bx0+1)*sx,ch=(by1-by0+1)*sy;if(bx1<0){bx0=by0=0;cw=m.w;ch=m.h}
 let side=Math.max(cw,ch)*1.45+m.h*.04;side=Math.min(side,Math.max(m.w,m.h));const cx=(bx0*sx+cw/2),cy=(by0*sy+ch/2);
 let rw=Math.min(m.w,side),rh=Math.min(m.h,side),rx=clamp(cx-rw/2,0,m.w-rw),ry=clamp(cy-rh/2,0,m.h-rh);
 if(rw*rh>m.w*m.h*.8){rx=0;ry=0;rw=m.w;rh=m.h}
 /* hole inside the crop at 512 (squashed if the crop is not square), grown by a margin */
 const dil=(src,w,h,r)=>{let a=src;for(let k=0;k<r;k++){const o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=a[y*w+x];if(!v){if(x>0&&a[y*w+x-1]||x<w-1&&a[y*w+x+1]||y>0&&a[(y-1)*w+x]||y<h-1&&a[(y+1)*w+x])v=1}o[y*w+x]=v}a=o}return a};
 const hole0=new Uint8Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const px=rx+(x+.5)/S*rw,py=ry+(y+.5)/S*rh,mx=Math.min(mw-1,Math.floor(px/sx)),my=Math.min(mh-1,Math.floor(py/sy));hole0[y*S+x]=M.data[my*mw+mx]>40?1:0}
 const grow=clamp(Math.round(9*Math.max(m.w,m.h)/Math.max(rw,rh)),5,18);const hole=dil(hole0,S,S,grow);await tick0();
 const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m.el,rx,ry,rw,rh,0,0,S,S);const px=x.getImageData(0,0,S,S).data,inp=new Float32Array(4*S*S);
 for(let i=0;i<S*S;i++){const k=hole[i]?0:1;inp[i]=k-.5;for(let ch=0;ch<3;ch++)inp[(ch+1)*S*S+i]=(px[i*4+ch]/127.5-1)*k}
 const o=await aiRun('inpaint',{$0:{data:inp,dims:[1,4,S,S]}}),od=o.data,img=x.createImageData(S,S),al=x.createImageData(S,S);
 for(let i=0;i<S*S;i++){for(let ch=0;ch<3;ch++)img.data[i*4+ch]=clamp((od[ch*S*S+i]+1)*127.5,0,255);img.data[i*4+3]=255;al.data[i*4+3]=hole[i]?255:0}
 const fill=document.createElement('canvas');fill.width=fill.height=S;fill.getContext('2d').putImageData(img,0,0);const am=document.createElement('canvas');am.width=am.height=S;am.getContext('2d').putImageData(al,0,0);
 const sc=Math.min(1,2048/Math.max(m.w,m.h)),W=Math.round(m.w*sc),H=Math.round(m.h*sc),out=document.createElement('canvas');out.width=W;out.height=H;const ox=out.getContext('2d');ox.drawImage(m.el,0,0,W,H);
 const t=document.createElement('canvas');t.width=W;t.height=H;const tx=t.getContext('2d');tx.imageSmoothingQuality='high';const dx=rx*sc,dy=ry*sc,dw=rw*sc,dh=rh*sc;tx.drawImage(fill,dx,dy,dw,dh);tx.globalCompositeOperation='destination-in';tx.filter=`blur(${Math.max(1,W/500)}px)`;tx.drawImage(am,dx,dy,dw,dh);tx.filter='none';ox.drawImage(t,0,0);return out}
/* depth for the two layers: background depth with the subject filled in from its surroundings (push–pull),
   subject depth grown outwards a little so its edge never stretches into the background */
function cineLayerDepths(E){const D=E.ai,M=E.mask,w=D.w,h=D.h,n=w*h,mk=new Float32Array(n);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const mx=Math.min(M.w-1,Math.floor((x+.5)/w*M.w)),my=Math.min(M.h-1,Math.floor((y+.5)/h*M.h));mk[y*w+x]=M.data[my*M.w+mx]/255}
 /* background: unknown where the (grown) subject is */
 let known=new Float32Array(n);for(let i=0;i<n;i++)known[i]=mk[i]>.12?0:1;for(let it=0;it<3;it++){const o=Float32Array.from(known);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!known[i])continue;if(x>0&&!known[i-1]||x<w-1&&!known[i+1]||y>0&&!known[i-w]||y<h-1&&!known[i+w])o[i]=0}known=o}
 const val=new Float32Array(n);for(let i=0;i<n;i++)val[i]=D.data[i]/255*known[i];
 const pp=(v,k,w,h)=>{if(w<=2||h<=2){let s=0,c=0;for(let i=0;i<v.length;i++){s+=v[i];c+=k[i]}const a=c>0?s/c:0;return v.map((x,i)=>k[i]>0?x/k[i]:a)}
  const w2=Math.ceil(w/2),h2=Math.ceil(h/2),v2=new Float32Array(w2*h2),k2=new Float32Array(w2*h2);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=(y>>1)*w2+(x>>1);v2[j]+=v[y*w+x];k2[j]+=k[y*w+x]}
  const f2=pp(v2,k2,w2,h2),o=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;o[i]=k[i]>0?v[i]/k[i]:f2[(y>>1)*w2+(x>>1)]}return o};
 let bgd=pp(val,known,w,h);for(let it=0;it<3;it++){const o=new Float32Array(n);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let a=0,c=0;for(let dy=-2;dy<=2;dy++){const yy=y+dy;if(yy<0||yy>=h)continue;for(let dx=-2;dx<=2;dx++){const xx=x+dx;if(xx<0||xx>=w)continue;a+=bgd[yy*w+xx];c++}}o[y*w+x]=known[y*w+x]?bgd[y*w+x]:a/c}bgd=o}
 const bgData=new Uint8Array(n);for(let i=0;i<n;i++)bgData[i]=Math.round(clamp(Math.min(bgd[i],D.data[i]/255))*255);
 /* subject: grow its depth outwards by a ring */
 const fg=Float32Array.from(D.data,v=>v/255);let as=new Uint8Array(n);for(let i=0;i<n;i++)as[i]=mk[i]>=.5?1:0;
 for(let it=0;it<Math.max(4,Math.round(w/40));it++){const o=Uint8Array.from(as);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(as[i])continue;let best=-1;for(const j of[x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1])if(j>=0&&as[j]&&fg[j]>best)best=fg[j];if(best>=0){fg[i]=best;o[i]=1}}as=o}
 const fgData=new Uint8Array(n);for(let i=0;i<n;i++)fgData[i]=Math.round(clamp(fg[i])*255);
 E.layers={w,h,bg:bgData,fg:fgData,ver:(Math.random()*1e9)|0};
 /* the subject found by the matte is what the lens focuses on and the camera orbits around */
 let sx=0,sy=0,sd=0,sw=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,a=mk[i];if(a<.5)continue;const u=x/w-.5,v=y/h-.5,wt=a*Math.exp(-(u*u/.18+v*v/.25));sx+=wt*x/w;sy+=wt*y/h;sd+=wt*D.data[i]/255;sw+=wt}
 if(sw>w*h*.002)D.focus={x:clamp(sx/sw,.15,.85),y:clamp(sy/sw,.15,.85),d:clamp(sd/sw,.15,1)}}
/* RIFE v4.6: the frame at alpha between two decoded video frames (for slow motion and 60 fps) */
async function rifeFrame(m,fa,fb,alpha){const L=Math.min(960,Math.max(m.w,m.h)),sc=L/Math.max(m.w,m.h),W=Math.max(64,Math.round(m.w*sc/32)*32),H=Math.max(64,Math.round(m.h*sc/32)*32),n=W*H;
 const c=m.rifeIn||(m.rifeIn=document.createElement('canvas'));c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true}),inp=new Float32Array(11*n);
 for(const[f,o]of[[fa,0],[fb,3]]){x.drawImage(f,0,0,W,H);const d=x.getImageData(0,0,W,H).data;for(let i=0;i<n;i++){inp[o*n+i]=d[i*4]/255;inp[(o+1)*n+i]=d[i*4+1]/255;inp[(o+2)*n+i]=d[i*4+2]/255}}
 const mw=2/(W-1),mh=2/(H-1);for(let y=0;y<H;y++)for(let X=0;X<W;X++){const i=y*W+X;inp[6*n+i]=alpha;inp[7*n+i]=2*X/(W-1)-1;inp[8*n+i]=2*y/(H-1)-1;inp[9*n+i]=mw;inp[10*n+i]=mh}
 const o=await aiRun('rife',{$0:{data:inp,dims:[1,11,H,W]}}),od=o.data,img=x.createImageData(W,H);for(let i=0;i<n;i++){img.data[i*4]=od[i]*255;img.data[i*4+1]=od[n+i]*255;img.data[i*4+2]=od[2*n+i]*255;img.data[i*4+3]=255}
 const oc=m.rifeOut||(m.rifeOut=document.createElement('canvas'));oc.width=W;oc.height=H;oc.getContext('2d').putImageData(img,0,0);return oc}
function skyMask(E,D){if(E.skyM&&E.skyM.dver===D.ver)return E.skyM;const w=D.w,h=D.h,n=w*h,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(E.m.el,0,0,w,h);const px=x.getImageData(0,0,w,h).data;
 const ds=Array.from(D.data).sort((a,b)=>a-b),th=Math.max(14,Math.min(70,ds[Math.floor(n*.08)]*1.6+8)),cand=new Uint8Array(n);
 for(let i=0;i<n;i++){const y=(i/w)|0,r=px[i*4],g=px[i*4+1],b=px[i*4+2],L=(.3*r+.59*g+.11*b)/255;cand[i]=D.data[i]<=th&&y<h*.8&&(L>.28||b>r+8)?1:0}
 const q=new Int32Array(n),seen=new Uint8Array(n);let t=0,h0=0;for(let X=0;X<w;X++)if(cand[X]){seen[X]=1;q[t++]=X}
 while(h0<t){const j=q[h0++],X=j%w,y=(j/w)|0;for(const k of[X>0?j-1:-1,X<w-1?j+1:-1,y>0?j-w:-1,y<h-1?j+w:-1])if(k>=0&&cand[k]&&!seen[k]){seen[k]=1;q[t++]=k}}
 let a=Float32Array.from(seen);for(let it=0;it<2;it++){const o=new Float32Array(n);for(let y=0;y<h;y++)for(let X=0;X<w;X++){let s2=0,cn=0;for(let dy=-2;dy<=2;dy++){const yy=y+dy;if(yy<0||yy>=h)continue;for(let dx=-2;dx<=2;dx++){const xx=X+dx;if(xx<0||xx>=w)continue;s2+=a[yy*w+xx];cn++}}o[y*w+X]=s2/cn}a=o}
 let low=0;for(let y=0;y<h;y++)for(let X=0;X<w;X++)if(seen[y*w+X])low=Math.max(low,y);
 const data=new Uint8Array(n);for(let i=0;i<n;i++)data[i]=Math.round(clamp(a[i]*1.25)*255);return E.skyM={w,h,data,ver:(Math.random()*1e9)|0,dver:D.ver,horizon:clamp((low+1)/h,.15,1)}}
function cineGC(){const used=new Set(P.scenes.map(x=>x.bg.media));for(const id of Object.keys(DEPTH)){const E=DEPTH[id];if(used.has(id)||E.busy||E.aiP)continue;bgRelease(E);delete DEPTH[id]}}
function softRenderCine(){try{if(tab==='scene')softRender()}catch(e){}}
/* before export: every cinematic scene gets its final depth (and layers) */
async function cineReady(st){try{cineGC()}catch(e){}const jobs=[];for(const s of P.scenes){const b=s.bg,m=MEDIA[b.media];if(b.type==='media'&&m&&(m.kind==='image'||cineOn(b,m))&&(cineOn(b,m)||cineBehind(s)||cineFlowOn(b)||cineSkyOn(b)||b.relight&&b.relight!=='auto'&&b.relight!=='none')){const D=depthFor(b.media,b),E=DEPTH[b.media];if(E&&(E.aiP||E.busy))jobs.push(E.aiP)}}
 if(jobs.length){st&&st('Đang phân tích ảnh bằng AI ('+jobs.length+' ảnh)…');await Promise.all(jobs)}}

/* ---- cinemagraph: painted regions that flow along drawn arrows, looping seamlessly ---- */
function cineFlowData(b,E,D){const fl=b.flow||{},st=fl.strokes||[],ar=fl.arrows||[],sky=!!b.cineSky;if(!st.length&&!sky)return null;
 const m=E.m,ia=m.w/m.h,w=ia>=1?192:Math.round(192*ia),h=ia>=1?Math.round(192/ia):192,n=w*h,mk=new Float32Array(n);
 for(const p of st){const r=p.r,x0=Math.floor((p.x-r*1.2/ia)*w),x1=Math.ceil((p.x+r*1.2/ia)*w),y0=Math.floor((p.y-r*1.2)*h),y1=Math.ceil((p.y+r*1.2)*h);
  for(let y=Math.max(0,y0);y<=Math.min(h-1,y1);y++)for(let x=Math.max(0,x0);x<=Math.min(w-1,x1);x++){const dx=((x+.5)/w-p.x)*ia,dy=(y+.5)/h-p.y,a=clamp(1.15-Math.hypot(dx,dy)/r);const i=y*w+x;mk[i]=p.e?Math.min(mk[i],1-a):Math.max(mk[i],a)}}
 const out=new Uint8Array(n*4),sv=[.05,0];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,u=(x+.5)/w,v=(y+.5)/h;let a=mk[i],vx=0,vy=0;
  if(a>0&&ar.length){let sw=0;for(const q of ar){const ax=q.x1-q.x0,ay=q.y1-q.y0,L2=ax*ax+ay*ay||1e-6,t=clamp(((u-q.x0)*ax+(v-q.y0)*ay)/L2),px=(q.x0+ax*t-u)*ia,py=q.y0+ay*t-v,wt=1/(px*px+py*py+.0004);vx+=ax*wt;vy+=ay*wt;sw+=wt}vx/=sw;vy/=sw}
  if(sky&&a<.5&&D){const dx=Math.min(D.w-1,Math.floor(u*D.w)),dy=Math.min(D.h-1,Math.floor(v*D.h)),dd=D.data[dy*D.w+dx]/255,sa=clamp((.1-dd)*14)*clamp((.7-v)*5);if(sa>a){a=sa;vx=sv[0];vy=sv[1]}}
  const L=Math.hypot(vx,vy);if(L>.24){vx*=.24/L;vy*=.24/L}
  out[i*4]=Math.round(clamp(vx*2+.5)*255);out[i*4+1]=Math.round(clamp(vy*2+.5)*255);out[i*4+2]=Math.round(clamp(a)*255);out[i*4+3]=255}
 return{w,h,data:out}}

/* ---- WebGL renderer: one pass ray-march (single layer), or two meshes (background + subject) and a lens pass ---- */
const CINE_VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const GLSL_FLOW=`uniform sampler2D uFlow;uniform float uFlowP;
vec3 flowS(sampler2D img,vec2 uv,float t){vec4 f=TEXL(uFlow,uv);float a=f.b;vec3 c0=TEXG(img,uv);if(a<.004)return c0;vec2 v=(f.rg-.5)*.5*a;vec3 acc=vec3(0.);float ws=0.;
 for(int k=0;k<3;k++){float p=fract(t/uFlowP+float(k)/3.);float w=sin(3.14159*p);w*=w;acc+=TEXG(img,uv-v*(p-.5))*w;ws+=w;}return acc/max(ws,1e-3);}
vec2 lifeOff(vec2 uv,float d,float t,float life){float far=pow(1.-d,1.5);return life*.0045*far*vec2(sin(uv.y*23.+t*1.7+2.*sin(uv.x*9.+t*.9)),cos(uv.x*19.-t*1.3+2.*sin(uv.y*7.+t)));}`;
const GLSL_SKY=`uniform sampler2D uSky;uniform float uSkyT,uSkyA,uHor,uRel;
float sh21(vec2 p){p=fract(p*vec2(233.34,851.73));p+=dot(p,p+23.45);return fract(p.x*p.y);}
float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh21(i),sh21(i+vec2(1,0)),f.x),mix(sh21(i+vec2(0,1)),sh21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*sn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
vec3 skyCol(vec2 uv,float t,float ty){float h=clamp(uv.y/max(uHor,.05),0.,1.);vec2 cp=vec2(uv.x*2.2+t*.012,uv.y*3.5);float cl=smoothstep(.45,.78,fbm(cp*1.6+vec2(t*.02,0.)));vec3 top,hor,cc;
 if(ty<1.5){top=vec3(.18,.42,.82);hor=vec3(.66,.82,.96);cc=vec3(1.);}
 else if(ty<2.5){top=vec3(.18,.16,.42);hor=vec3(1.,.52,.22);cc=mix(vec3(1.,.62,.45),vec3(.55,.32,.45),1.-h);}
 else if(ty<3.5){top=vec3(.36,.55,.82);hor=vec3(1.,.82,.5);cc=vec3(1.,.93,.8);}
 else if(ty<4.5){top=vec3(.01,.02,.07);hor=vec3(.06,.1,.24);cc=vec3(.12,.14,.22);}
 else{top=vec3(.2,.22,.26);hor=vec3(.48,.5,.52);cc=vec3(.32,.33,.36);cl=smoothstep(.3,.7,fbm(cp*1.3+vec2(t*.05,0.)));}
 vec3 c=mix(top,hor,pow(h,1.6));
 if(ty>1.5&&ty<3.5){vec2 sp=vec2(.62,uHor*.82);float d=length((uv-sp)*vec2(1.,1.6));c+=vec3(1.,.8,.5)*(exp(-d*d*900.)*1.2+exp(-d*d*28.)*.35);}
 if(ty>3.5&&ty<4.5){vec2 g=floor(uv*vec2(420.,620.));float st=step(.997,sh21(g))*(.5+.5*sin(t*3.+sh21(g+3.)*40.));c+=vec3(st);vec2 mp=vec2(.7,uHor*.35);float md=length((uv-mp)*vec2(1.,1.6));c+=vec3(.9,.92,1.)*smoothstep(.022,.018,md)+vec3(.2,.25,.4)*exp(-md*md*200.);}
 return mix(c,cc,cl*(ty>3.5&&ty<4.5?.35:.85));}
vec3 relight(vec3 c,float d,float ty,vec3 skyH){if(ty<.5)return c;float l=dot(c,vec3(.299,.587,.114));
 if(ty<1.5){c=c*vec3(1.12,1.,.78)+vec3(.04,.02,0.);}
 else if(ty<2.5){c=mix(vec3(l),c,.8)*vec3(.78,.88,1.12);}
 else{c=mix(vec3(l),c,.55)*vec3(.42,.5,.78)*.85;}
 return mix(c,skyH,(1.-d)*.22);}
vec3 skyApply(vec3 col,vec2 uv,float d,float t){if(uSkyT<.5)return col;float m=TEXL(uSky,uv).r*uSkyA;vec3 hz=skyCol(vec2(.5,uHor),t,uSkyT);col=relight(col,d,uRel,hz);return mix(col,skyCol(uv,t,uSkyT),m);}`;
const GLSL_LOOK=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec3 grade(vec3 c,float g){float l=dot(c,vec3(.299,.587,.114));
 if(g<.5)return c;
 if(g<1.5){vec3 sh=vec3(-.03,.03,.06),hi=vec3(.07,.02,-.06);c+=mix(sh,hi,smoothstep(.15,.85,l));c=mix(vec3(l),c,1.12);return smoothstep(-.03,1.02,c);}
 if(g<2.5){c*=vec3(1.09,1.,.84);c+=vec3(.03,.015,0.);return mix(vec3(l),c,1.1);}
 if(g<3.5){c*=vec3(.9,1.,1.12);return mix(vec3(l),c,.9)+vec3(0.,.01,.025);}
 if(g<4.5){l=smoothstep(.05,.95,l);return vec3(pow(l,1.15));}
 c=mix(c,vec3(1.,.96,.98),.1)+.04;return mix(vec3(l),c,.85);}
vec3 look(vec3 col,float dh,vec2 pq,vec2 frag,float t,float q,float fog,float gr,float leak,float grain,vec2 nuv){
 if(fog>0.){float n=vn(nuv*4.+vec2(t*.06,t*.02))*.5+vn(nuv*9.-t*.05)*.5;col=mix(col,vec3(.86,.88,.92),clamp(fog*pow(1.-dh,1.6)*(.65+.5*n),0.,.92));}
 col=grade(col,gr);
 if(leak>0.){float x=pq.x+pq.y*.35-(-.5+1.9*q);float band=exp(-x*x*9.)*(.55+.45*smoothstep(.9,0.,pq.y));float edge=exp(-pow(min(pq.x,1.-pq.x),2.)*40.)*.5*(.6+.4*sin(q*5.));col=1.-(1.-col)*(1.-leak*(band*.32+edge*.25)*vec3(1.,.62,.36));}
 if(grain>0.)col+=(h21(frag+fract(t*7.3)*vec2(91.,37.))-.5)*.12*grain;return col;}`;
const CINE_FS=`precision highp float;
#define TEX texture2D
#define TEXL(s,u) texture2D(s,u)
#define TEXG(s,u) texture2D(s,u).rgb
uniform sampler2D uImg,uDep;uniform vec2 uRes,uDisp,uComp;uniform vec3 uC;
uniform float uK,uRoll,uWF,uT,uLife,uDof,uDF,uFog,uGrade,uGrain,uLeak,uQ,uContain,uView;
${GLSL_FLOW}
${GLSL_SKY}
${GLSL_LOOK}
float Zof(float d){return 1./mix(uWF,1.,d);}
vec2 toUV(vec2 v,float d){float Z=Zof(d);vec2 qi=((v-uComp)/uK*(Z-uC.z)+uC.xy)/Z;return qi/uDisp+.5;}
float dep(vec2 uv){return texture2D(uDep,clamp(uv,0.,1.)).r;}
void main(){vec2 q=(gl_FragCoord.xy-.5*uRes)/uRes.y;q.y=-q.y;
 float cr=cos(-uRoll),sr=sin(-uRoll);vec2 v=vec2(cr*q.x-sr*q.y,sr*q.x+cr*q.y);
 float dp=1.,dh=0.;vec2 uvh=toUV(v,0.);
 for(int i=0;i<=48;i++){float d=1.-float(i)/48.;vec2 uv=toUV(v,d);if(dep(uv)>=d){float lo=d,hi=dp;
   for(int j=0;j<6;j++){float mm=.5*(lo+hi);if(dep(toUV(v,mm))>=mm)lo=mm;else hi=mm;}
   dh=lo;uvh=toUV(v,lo);break;}dp=d;}
 float alpha=1.;if(uContain>.5){vec2 o=step(vec2(-.002),uvh)*step(uvh,vec2(1.002));alpha=o.x*o.y;}
 uvh=clamp(uvh+lifeOff(uvh,dh,uT,uLife),0.,1.);
 vec3 col;float coc=uDof*abs(dh-uDF)*22.;
 if(coc<.6)col=flowS(uImg,uvh,uT);
 else{vec2 px=coc/(uDisp*uRes.y);col=vec3(0.);for(int k=0;k<16;k++){float r=sqrt((float(k)+.5)/16.),a=float(k)*2.39996;col+=texture2D(uImg,uvh+vec2(cos(a),sin(a))*r*px).rgb;}col/=16.;}
 col=skyApply(col,uvh,dh,uT);
 if(uView>.5)col=vec3(dh);
 else{vec2 pq=gl_FragCoord.xy/uRes;pq.y=1.-pq.y;col=look(col,dh,pq,gl_FragCoord.xy,uT,uQ,uFog,uGrade,uLeak,uGrain,uvh);}
 gl_FragColor=vec4(clamp(col,0.,1.)*alpha,alpha);}`;
/* layered path (WebGL2): meshes write colour + depth into two targets, then a lens pass adds focus blur, fog and the look */
const MESH_VS=`#version 300 es
precision highp float;in vec2 a;uniform sampler2D uDep;uniform vec2 uDisp,uComp;uniform vec3 uC;uniform float uK,uRoll,uWF,uAsp;out vec2 vUV;out float vD;
void main(){float d=texture(uDep,a).r;float Z=1./mix(uWF,1.,d);vec2 qi=(a-.5)*uDisp;vec2 s=uK*(qi*Z-uC.xy)/(Z-uC.z)+uComp;float c=cos(uRoll),sn=sin(uRoll);vec2 q=vec2(c*s.x-sn*s.y,sn*s.x+c*s.y);
 vUV=a;vD=d;gl_Position=vec4(q.x*2./uAsp,-q.y*2.,clamp((Z-uC.z)/8.,0.,1.)*2.-1.,1.);}`;
const MESH_FS=`#version 300 es
precision highp float;
#define TEX texture
#define TEXL(s,u) textureLod(s,u,0.)
#define TEXG(s,u) textureGrad(s,u,gX,gY).rgb
uniform sampler2D uImg,uMask;uniform float uUseMask,uT,uLife,uView;in vec2 vUV;in float vD;layout(location=0) out vec4 oC;layout(location=1) out vec4 oD;vec2 gX,gY;
${GLSL_FLOW}
${GLSL_SKY}
void main(){gX=dFdx(vUV);gY=dFdy(vUV);vec2 uv=clamp(vUV+lifeOff(vUV,vD,uT,uLife),0.,1.);vec3 col=skyApply(flowS(uImg,uv,uT),vUV,vD,uT);float a=uUseMask>.5?smoothstep(.16,.5,textureLod(uMask,vUV,0.).r):1.;
 if(abs(uView-2.)<.5)col=vec3(textureLod(uMask,vUV,0.).r);if(a<.004)discard;oC=vec4(col*a,a);oD=vec4(vD*a,0.,0.,a);}`;
const POST_VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const POST_FS=`#version 300 es
precision highp float;
uniform sampler2D uCol,uDt;uniform vec2 uRes;uniform float uDof,uDF,uFog,uGrade,uGrain,uLeak,uQ,uT,uView;out vec4 o;
${GLSL_LOOK}
void main(){vec2 p=gl_FragCoord.xy/uRes;vec4 c0=texture(uCol,p);float a=c0.a;if(a<.002){o=vec4(0.);return;}float d=texture(uDt,p).r/a;
 vec4 acc=c0;float coc=uDof*abs(d-uDF)*22.;if(coc>.6&&uView<.5){acc=vec4(0.);vec2 px=coc/uRes;for(int k=0;k<16;k++){float r=sqrt((float(k)+.5)/16.),an=float(k)*2.39996;acc+=texture(uCol,p+vec2(cos(an),sin(an))*r*px);}acc/=16.;}
 float aa=acc.a;vec3 col=acc.rgb/max(aa,1e-4);
 if(uView>.5&&uView<1.5)col=vec3(d);else if(uView<.5){vec2 pq=vec2(p.x,1.-p.y);col=look(col,d,pq,gl_FragCoord.xy,uT,uQ,uFog,uGrade,uLeak,uGrain,pq);}
 o=vec4(clamp(col,0.,1.)*aa,aa);}`;
let GLX=null;
function cineGL(){if(GLX!==null)return GLX;try{const c=document.createElement('canvas');const o={alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false};let gl=c.getContext('webgl2',o),v2=!!gl;if(!gl)gl=c.getContext('webgl',o);if(!gl)return GLX=false;
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
  const prog=(vs,fs,names)=>{const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));const U={};for(const n of names)U[n]=gl.getUniformLocation(pr,n);return{pr,U}};
  const RAY=prog(CINE_VS,CINE_FS,['uImg','uDep','uFlow','uFlowP','uRes','uDisp','uComp','uC','uK','uRoll','uWF','uT','uLife','uDof','uDF','uFog','uGrade','uGrain','uLeak','uQ','uContain','uView','uSky','uSkyT','uSkyA','uHor','uRel']);
  const tri=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,tri);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const G={c,gl,v2,RAY,tri,imgT:new WeakMap(),depT:new WeakMap(),flowT:new WeakMap(),white:null,zero:null};
  const one=(rgba)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(rgba));return t};G.zero=one([128,128,0,255]);G.white=one([255,255,255,255]);
  if(v2){try{G.MESH=prog(MESH_VS,MESH_FS,['uDep','uDisp','uComp','uC','uK','uRoll','uWF','uAsp','uImg','uMask','uUseMask','uT','uLife','uView','uFlow','uFlowP','uSky','uSkyT','uSkyA','uHor','uRel']);
    G.POST=prog(POST_VS,POST_FS,['uCol','uDt','uRes','uDof','uDF','uFog','uGrade','uGrain','uLeak','uQ','uT','uView']);
    /* grid mesh */const N=220,vs=new Float32Array((N+1)*(N+1)*2);for(let y=0,k=0;y<=N;y++)for(let x=0;x<=N;x++){vs[k++]=x/N;vs[k++]=y/N}const ix=new Uint32Array(N*N*6);for(let y=0,k=0;y<N;y++)for(let x=0;x<N;x++){const i=y*(N+1)+x;ix.set([i,i+1,i+N+1,i+1,i+N+2,i+N+1],k);k+=6}
    G.grid=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,G.grid);gl.bufferData(gl.ARRAY_BUFFER,vs,gl.STATIC_DRAW);G.gridI=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,G.gridI);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);G.nIdx=ix.length;
   }catch(e){console.warn('cine layered off:',e);G.MESH=null}}
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();GLX=null});
  return GLX=G}catch(e){console.warn('cine GL off:',e);return GLX=false}}
function texFrom(G,src,mip){const gl=G.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 if(mip&&G.v2){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t}
const TEX_MAX=6;
function texTouch(G,key,t){G.lru=G.lru||new Map();G.lru.delete(key);G.lru.set(key,t);while(G.lru.size>TEX_MAX){const[k,tt]=G.lru.entries().next().value;G.lru.delete(k);G.imgT.delete(k);G.gl.deleteTexture(tt)}}
function texDrop(G,key){if(!G||!G.imgT)return;const t=G.imgT.get(key);if(t){G.gl.deleteTexture(t);G.imgT.delete(key);G.lru&&G.lru.delete(key)}}
function cineTex(G,m,src){const key=src||m;let t=G.imgT.get(key);if(t){texTouch(G,key,t);return t}const gl=G.gl,MX=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),3072);let el=src||m.el,w=src?src.width:m.w,h=src?src.height:m.h;const s=Math.min(1,MX/Math.max(w,h));
 if(s<1||!G.v2){const c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);c.getContext('2d').drawImage(el,0,0,c.width,c.height);el=c}
 gl.activeTexture(gl.TEXTURE0);t=texFrom(G,el,true);G.imgT.set(key,t);texTouch(G,key,t);return t}
function lumTex(G,key,w,h,data,ver){let e=G.depT.get(key);const gl=G.gl;if(e&&e.ver===ver)return e.t;if(e)gl.deleteTexture(e.t);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,w,h,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,data);
 for(const[p,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,p,v);G.depT.set(key,{t,ver});return t}
/* video: the current frame is uploaded every time (the decoded export frame, or the playing element) */
function vidTex(G,m){const gl=G.gl;G.vidT=G.vidT||new Map();let t=G.vidT.get(m);if(!t){t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[p,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,p,v);G.vidT.set(m,t)}
 const ef=m.exFrame,src=ef&&(ef.format||ef.getContext)?ef:m.el;gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src)}catch(e){}return t}
const cineDepTex=(G,D)=>lumTex(G,D,D.w,D.h,D.data,D.ver);
function flowTex(G,b,E,D){const key=JSON.stringify(b.flow||{})+'|'+(b.cineSky?1:0)+'|'+(D?D.ver:0);let e=G.flowT.get(b);const gl=G.gl;if(e&&e.key===key)return e.t;if(e&&e.t!==G.zero)gl.deleteTexture(e.t);
 const f=cineFlowData(b,E,D);let t=G.zero;if(f){t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,f.w,f.h,0,gl.RGBA,gl.UNSIGNED_BYTE,f.data);
  for(const[p,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,p,v)}
 G.flowT.set(b,{t,key});return t}
function fbo(G,w,h){const gl=G.gl;if(G.fb&&G.fb.w===w&&G.fb.h===h)return G.fb;if(G.fb){gl.deleteFramebuffer(G.fb.f);gl.deleteTexture(G.fb.c);gl.deleteTexture(G.fb.d);gl.deleteRenderbuffer(G.fb.z)}
 const mk=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[p,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,p,v);return t};
 const f=gl.createFramebuffer(),c=mk(),d=mk(),z=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,z);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
 gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,c,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,d,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);return G.fb={f,c,d,z,w,h}}
const layersReady=(b,E)=>!!(E&&wantLayers(b)&&E.layers&&E.bgBlob&&E.mask&&!E.noLayer&&(b.cineDepth||'ai')==='ai');
const BG_MAX=6,BG_RES=[];
function bgRelease(E){if(!E||!E.bg)return;const G=GLX||null;if(G)texDrop(G,E.bg);try{E.bg.close&&E.bg.close()}catch(e){}E.bg=null;const i=BG_RES.indexOf(E);if(i>=0)BG_RES.splice(i,1)}
async function bgDecode(E){if(E.bg){const i=BG_RES.indexOf(E);if(i>=0){BG_RES.splice(i,1);BG_RES.push(E)}return E.bg}if(!E.bgBlob)return null;if(!E.bgP)E.bgP=createImageBitmap(E.bgBlob).then(bm=>{E.bg=bm;BG_RES.push(E);while(BG_RES.length>BG_MAX)bgRelease(BG_RES[0]);dirty=true;return bm}).finally(()=>{E.bgP=null});return E.bgP}
/* synchronous check for rendering; starts decoding if needed */
function bgReady(E){if(E.bg){const i=BG_RES.indexOf(E);if(i>=0&&i<BG_RES.length-1){BG_RES.splice(i,1);BG_RES.push(E)}return true}bgDecode(E);return false}
/* export: everything the frame at time t needs is decoded before it is drawn */
async function cineFrameReady(t){const s=at(t);if(!s)return;for(const i of[s.a,s.b]){if(i<0)continue;const b=P.scenes[i].bg,E=DEPTH[b.media];if(E&&layersReady(b,E))await bgDecode(E)}}
const cineBehind=sc=>sc&&sc.bg&&sc.bg.type==='media'&&sc.texts.some(L=>L.behind)&&MEDIA[sc.bg.media]&&MEDIA[sc.bg.media].kind==='image';
let CINE_VIEW='img',CINE_BRUSH=null;
/* draw the photo of scene sc at local time lt through the virtual camera; false = fall back to the 2D path
   part: 'all' (whole picture) or 'fg' (subject only, for text placed behind it) */
function cineDraw(ctx,R,sc,lt,m,cssFilter,preview,part='all'){const G=cineGL();if(!G)return false;const b=sc.bg,D=depthFor(b.media,b);if(!D)return false;const E=DEPTH[b.media];
 const gl=G.gl,pw=Math.max(2,Math.round(R.W*R.scale)),ph=Math.max(2,Math.round(R.H*R.scale));if(G.c.width!==pw||G.c.height!==ph){G.c.width=pw;G.c.height=ph}gl.viewport(0,0,pw,ph);
 const brush=preview&&CINE_BRUSH&&CINE_BRUSH.sc===sc;
 const q=clamp(lt/Math.max(.1,sc.dur)),cam=cineCam(brush?{...b,cine:'none',cineShake:0,motion:'none'}:b,q,lt,D,R);const view=preview?({img:0,depth:1,mask:2,bg:3}[CINE_VIEW]||0):0;
 const layered=G.MESH&&layersReady(b,E)&&bgReady(E);if(part==='fg'&&!layered)return false;
 const off=!b.cine||b.cine==='none',look=off?[0,0,0,0]:[cnum(b.cineFog,0),Math.max(0,CINE_GRADE.findIndex(g=>g[0]===b.cineGrade)),cnum(b.cineGrain,0),b.cineLeak?1:0];
 const dof=off?0:cam.dof*Math.min(1.5,R.H/1920*1.6),flowP=3/Math.max(.1,cnum(b.flowSpeed,1)),life=off?0:cnum(b.cineLife,.3);
 gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
 const skT=cineSkyOn(b)?Math.max(0,SKIES.findIndex(x=>x[0]===b.skyType)):0,SKM=skT?skyMask(E,(E.ai||D)):null,relT=skT?(b.relight&&b.relight!=='auto'?Math.max(0,RELIGHT.findIndex(x=>x[0]===b.relight))-1:({blue:0,sunset:1,golden:1,night:3,storm:2})[b.skyType]):(b.relight&&b.relight!=='auto'&&b.relight!=='none'?RELIGHT.findIndex(x=>x[0]===b.relight)-1:0);
 const setSky=U=>{gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,SKM?lumTex(G,SKM,SKM.w,SKM.h,SKM.data,SKM.ver):G.zero);gl.uniform1i(U.uSky,4);gl.uniform1f(U.uSkyT,skT||(relT>0?.6:0));gl.uniform1f(U.uSkyA,skT?cnum(b.skyAmt,1):0);gl.uniform1f(U.uHor,SKM?SKM.horizon:.5);gl.uniform1f(U.uRel,Math.max(0,relT))};
 if(!layered){const{pr,U}=G.RAY;gl.useProgram(pr);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindBuffer(gl.ARRAY_BUFFER,G.tri);const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  gl.uniform1i(U.uImg,0);gl.uniform1i(U.uDep,1);gl.uniform1i(U.uFlow,2);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,m.kind==='video'?vidTex(G,m):cineTex(G,m));gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,cineDepTex(G,D));gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,m.kind==='video'?G.zero:flowTex(G,b,E,D));
  gl.uniform2f(U.uRes,pw,ph);gl.uniform2f(U.uDisp,cam.disp[0],cam.disp[1]);gl.uniform2f(U.uComp,cam.comp[0],cam.comp[1]);gl.uniform3f(U.uC,cam.cx,cam.cy,cam.cz);gl.uniform1f(U.uK,cam.k);gl.uniform1f(U.uRoll,cam.roll);gl.uniform1f(U.uWF,WFAR);
  gl.uniform1f(U.uT,lt);gl.uniform1f(U.uFlowP,flowP);gl.uniform1f(U.uLife,life);gl.uniform1f(U.uDof,dof);gl.uniform1f(U.uDF,cam.dF);gl.uniform1f(U.uFog,look[0]);gl.uniform1f(U.uGrade,look[1]);gl.uniform1f(U.uGrain,look[2]);gl.uniform1f(U.uLeak,look[3]);gl.uniform1f(U.uQ,q);gl.uniform1f(U.uContain,b.fit==='contain'?1:0);gl.uniform1f(U.uView,view?1:0);setSky(U);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3)}
 else{const F=fbo(G,pw,ph),{pr,U}=G.MESH;gl.bindFramebuffer(gl.FRAMEBUFFER,F.f);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,G.grid);const loc=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,G.gridI);
  gl.uniform1i(U.uDep,0);gl.uniform1i(U.uImg,1);gl.uniform1i(U.uMask,2);gl.uniform1i(U.uFlow,3);
  gl.uniform2f(U.uDisp,cam.disp[0],cam.disp[1]);gl.uniform2f(U.uComp,cam.comp[0],cam.comp[1]);gl.uniform3f(U.uC,cam.cx,cam.cy,cam.cz);gl.uniform1f(U.uK,cam.k);gl.uniform1f(U.uRoll,cam.roll);gl.uniform1f(U.uWF,WFAR);gl.uniform1f(U.uAsp,R.W/R.H);
  gl.uniform1f(U.uT,lt);gl.uniform1f(U.uFlowP,flowP);gl.uniform1f(U.uLife,life);gl.uniform1f(U.uView,view);setSky(U);
  gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,flowTex(G,b,E,D));gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,lumTex(G,E.mask,E.mask.w,E.mask.h,E.mask.data,E.mask.ver));
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  if(part==='all'&&view!==2){/* background layer: the photo with the subject painted out */gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,lumTex(G,E.layers,E.layers.w,E.layers.h,E.layers.bg,E.layers.ver));gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,cineTex(G,m,E.bg));gl.uniform1f(U.uUseMask,0);gl.drawElements(gl.TRIANGLES,G.nIdx,gl.UNSIGNED_INT,0);gl.clear(gl.DEPTH_BUFFER_BIT)}
  if(view!==3){/* subject layer over it, with its soft matte */const fk=E.layers.fg;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,lumTex(G,fk,E.layers.w,E.layers.h,fk,E.layers.ver));gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,cineTex(G,m));gl.uniform1f(U.uUseMask,1);
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawElements(gl.TRIANGLES,G.nIdx,gl.UNSIGNED_INT,0);gl.disable(gl.BLEND)}
  gl.disable(gl.DEPTH_TEST);
  /* lens pass */const P2=G.POST;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(P2.pr);gl.bindBuffer(gl.ARRAY_BUFFER,G.tri);const l2=gl.getAttribLocation(P2.pr,'p');gl.enableVertexAttribArray(l2);gl.vertexAttribPointer(l2,2,gl.FLOAT,false,0,0);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,F.c);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,F.d);gl.uniform1i(P2.U.uCol,0);gl.uniform1i(P2.U.uDt,1);
  gl.uniform2f(P2.U.uRes,pw,ph);gl.uniform1f(P2.U.uDof,dof);gl.uniform1f(P2.U.uDF,cam.dF);gl.uniform1f(P2.U.uFog,look[0]);gl.uniform1f(P2.U.uGrade,look[1]);gl.uniform1f(P2.U.uGrain,look[2]);gl.uniform1f(P2.U.uLeak,look[3]);gl.uniform1f(P2.U.uQ,q);gl.uniform1f(P2.U.uT,lt);gl.uniform1f(P2.U.uView,view===1?1:view?2:0);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3)}
 ctx.save();ctx.setTransform(1,0,0,1,0,0);if(cssFilter)ctx.filter=cssFilter;ctx.drawImage(G.c,0,0,pw,ph);ctx.restore();
 if(brush&&part==='all')cineBrushOverlay(ctx,R,b,cam);
 if(part==='all'&&!view&&!CINE_DEFER)cineParticles(ctx,R,b,lt,cam);
 return true}
let CINE_DEFER=false;
/* text behind the subject: draw the subject layer again over the text */
function cineOverlay(ctx,R,sc,lt){const b=sc.bg,m=MEDIA[b.media];if(!m)return false;const f=FILT[b.filter]||'';const ok=cineDraw(ctx,R,sc,lt,m,f,!exporting,'fg');return ok}
function cineParticlesFor(ctx,R,sc,lt){const b=sc.bg,m=MEDIA[b.media];if(!cineOn(b,m))return;const D=depthFor(b.media,b);if(!D)return;cineParticles(ctx,R,b,lt,cineCam(b,clamp(lt/Math.max(.1,sc.dur)),lt,D,R))}
/* brush mode: show the painted region and the arrows on the photo at rest */
function cineBrushOverlay(ctx,R,b,cam){const W=R.W,H=R.H,s=R.scale,fl=b.flow||{},toPx=(u,v)=>[((u-.5)*cam.disp[0]+W/H/2)*H*s,((v-.5)*cam.disp[1]+.5)*H*s];
 const E=DEPTH[b.media];ctx.save();ctx.setTransform(1,0,0,1,0,0);
 if(E&&E.mask&&CINE_BRUSH&&/^subj/.test(CINE_BRUSH.tool)){const M=E.mask;if(!M.ov||M.ov.ver!==M.ver){const c=M.ov&&M.ov.c||document.createElement('canvas');c.width=M.w;c.height=M.h;const x=c.getContext('2d'),id=x.createImageData(M.w,M.h);for(let i=0;i<M.w*M.h;i++){id.data[i*4]=40;id.data[i*4+1]=200;id.data[i*4+2]=255;id.data[i*4+3]=M.data[i]*.5}x.putImageData(id,0,0);M.ov={c,ver:M.ver}}const[a0,b0]=toPx(0,0),[a1,b1]=toPx(1,1);ctx.drawImage(M.ov.c,a0,b0,a1-a0,b1-b0)}
 else if(E){const f=cineFlowData({...b,cineSky:b.cineSky},E,depthFor(b.media,b));if(f){const c=document.createElement('canvas');c.width=f.w;c.height=f.h;const x=c.getContext('2d'),id=x.createImageData(f.w,f.h);for(let i=0;i<f.w*f.h;i++){id.data[i*4]=255;id.data[i*4+1]=61;id.data[i*4+2]=110;id.data[i*4+3]=f.data[i*4+2]*.45}x.putImageData(id,0,0);const[a0,b0]=toPx(0,0),[a1,b1]=toPx(1,1);ctx.drawImage(c,a0,b0,a1-a0,b1-b0)}}
 ctx.strokeStyle='#ffd400';ctx.fillStyle='#ffd400';ctx.lineWidth=Math.max(2,4*s);for(const a of fl.arrows||[]){const[x0,y0]=toPx(a.x0,a.y0),[x1,y1]=toPx(a.x1,a.y1),an=Math.atan2(y1-y0,x1-x0),hl=Math.max(10,22*s);ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x1-hl*Math.cos(an-.45),y1-hl*Math.sin(an-.45));ctx.lineTo(x1-hl*Math.cos(an+.45),y1-hl*Math.sin(an+.45));ctx.closePath();ctx.fill()}
 if(CINE_BRUSH&&CINE_BRUSH.drag&&CINE_BRUSH.tool==='arrow'){const d=CINE_BRUSH.drag,[x0,y0]=toPx(d.x0,d.y0),[x1,y1]=toPx(d.x1,d.y1);ctx.setLineDash([8,6]);ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke()}
 ctx.restore()}
/* preview pixel (project units) -> photo uv at rest framing */
function cineUV(b,x,y){const D=depthFor(b.media,b),R={W:P.w,H:P.h},disp=cineDisp({...b,cine:'none'},D,R);return[(x-P.w/2)/P.h/disp[0]+.5,(y-P.h/2)/P.h/disp[1]+.5]}
/* ---- atmosphere: particles living in the same 3D space, so they move with the camera ---- */
const SPR={};function sprite(kind,col){const k=kind+col;if(SPR[k])return SPR[k];const c=document.createElement('canvas'),S=64;c.width=c.height=S;const x=c.getContext('2d');
 if(kind==='petal'){x.translate(S/2,S/2);const g=x.createLinearGradient(-20,0,20,0);g.addColorStop(0,col);g.addColorStop(1,'#fff0f4');x.fillStyle=g;x.beginPath();x.moveTo(-24,0);x.quadraticCurveTo(0,-16,24,0);x.quadraticCurveTo(0,16,-24,0);x.fill()}
 else{const g=x.createRadialGradient(S/2,S/2,0,S/2,S/2,S/2);if(kind==='disc'){g.addColorStop(0,col);g.addColorStop(.72,col);g.addColorStop(1,'rgba(0,0,0,0)')}else{g.addColorStop(0,'#ffffff');g.addColorStop(.25,col);g.addColorStop(1,'rgba(0,0,0,0)')}x.fillStyle=g;x.fillRect(0,0,S,S)}
 return SPR[k]=c}
const FXC={dust:{n:110,col:'rgba(255,236,190,.9)',kind:'glow',add:1},bokeh:{n:26,col:'rgba(255,214,150,.35)',kind:'disc',add:1},snow:{n:170,col:'rgba(255,255,255,.95)',kind:'glow',add:0},rain:{n:220,col:'rgba(200,215,235,.55)',kind:'line',add:0},embers:{n:90,col:'rgba(255,140,40,.95)',kind:'glow',add:1},petals:{n:45,col:'#ffb3c7',kind:'petal',add:0},fireflies:{n:55,col:'rgba(220,255,120,.95)',kind:'glow',add:1}};
function cineParticles(ctx,R,b,lt,cam){const fx=FXC[b.cineFx];if(!fx)return;const W=R.W,H=R.H,s=R.scale,asp=W/H,cr=Math.cos(cam.roll),sr=Math.sin(cam.roll),seed=(b.media||'x').split('').reduce((a,c)=>a+c.charCodeAt(0),0);
 const proj=(x,y,Z)=>{const dz=Z-cam.cz;if(dz<.05)return null;let u=cam.k*(x*Z-cam.cx)/dz+cam.comp[0],v=cam.k*(y*Z-cam.cy)/dz+cam.comp[1];const X=cr*u-sr*v,Y=sr*u+cr*v;return[(X+asp/2)*H*s,(Y+.5)*H*s,cam.k/dz]};
 ctx.save();ctx.setTransform(1,0,0,1,0,0);if(fx.add)ctx.globalCompositeOperation='lighter';const spr=fx.kind==='line'?null:sprite(fx.kind,fx.col),wrap=(v,a)=>((v%a)+a)%a;
 for(let i=0;i<fx.n;i++){const r=k=>rnd(seed*.013+i*7.31+k*1.97),Z=1.15+r(1)*3.2,bx=asp*.75+.15,by=.65;let x=r(2)*2-1,y=r(3)*2-1,sz=1,al=1,rot=0;
  switch(b.cineFx){
   case'dust':x+=.04*Math.sin(lt*.3+r(4)*9);y+=.04*Math.cos(lt*.25+r(5)*9)-lt*.008;al=.35+.65*Math.pow(.5+.5*Math.sin(lt*(.6+r(6))+r(7)*9),2);sz=.5+r(8);break;
   case'bokeh':x+=.02*Math.sin(lt*.2+r(4)*9);y-=lt*.01;al=.5+.5*Math.sin(lt*.5+r(7)*9);sz=4+r(8)*6;break;
   case'snow':y+=lt*(.09+.06*r(4));x+=.05*Math.sin(lt*(.7+r(5))+r(6)*9);sz=.6+r(8)*.9;break;
   case'rain':y+=lt*(1.6+.5*r(4));x+=lt*.12;sz=1;break;
   case'embers':y-=lt*(.12+.12*r(4));x+=.05*Math.sin(lt*(1.3+r(5))+r(6)*9);al=.4+.6*Math.abs(Math.sin(lt*(3+r(9)*4)+r(7)*9));sz=.35+r(8)*.6;break;
   case'petals':y+=lt*(.07+.05*r(4));x+=lt*.05+.07*Math.sin(lt*(.9+r(5))+r(6)*9);rot=lt*(1+r(9)*2)+r(7)*9;sz=.9+r(8)*.7;break;
   case'fireflies':x+=.08*Math.sin(lt*(.4+r(4)*.5)+r(5)*9);y+=.06*Math.cos(lt*(.35+r(6)*.5)+r(7)*9);al=Math.pow(Math.max(0,Math.sin(lt*(1.2+r(9))+r(8)*9)),3);sz=.45+r(3)*.3;break}
  x=wrap(x+1,2)-1;y=wrap(y+1,2)-1;const p=proj(x*bx,y*by,Z);if(!p)continue;const[px,py,pk]=p,base=H*s*.012*pk*sz;if(px<-base*4||py<-base*4||px>W*s+base*4||py>H*s+base*4)continue;
  ctx.globalAlpha=clamp(al)*(b.cineFx==='bokeh'?.9:Math.min(1,.4+pk*.5));
  if(fx.kind==='line'){ctx.strokeStyle=fx.col;ctx.lineWidth=Math.max(1,base*.18);ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-base*.5,py-base*5);ctx.stroke()}
  else if(fx.kind==='petal'){ctx.save();ctx.translate(px,py);ctx.rotate(rot);ctx.scale(1,.45+.55*Math.abs(Math.sin(rot*1.3)));ctx.drawImage(spr,-base*1.2,-base*1.2,base*2.4,base*2.4);ctx.restore()}
  else ctx.drawImage(spr,px-base,py-base,base*2,base*2)}
 ctx.restore()}

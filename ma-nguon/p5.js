
/* ---------- kids animation: image assets, sprites, particles, fun SFX, generated music, templates ---------- */
const KDEF={music:false,mvol:.35,style:'happy',bpm:112,duck:true,sfx:true,svol:.7,cute:0,rmWhite:true};
const K=()=>P.kids||(P.kids={...KDEF});
const ASSETS=()=>P.assets||(P.assets=[]);
let selSp=0;
const curSp=()=>{const s=cur();return s&&s.sprites?s.sprites[selSp]:null};
const newSprite=(o={})=>({id:uid(),key:'',x:50,y:58,size:46,anim:'pop',start:.2,idle:'float',talk:false,blink:true,flip:false,n:1,sil:false,sfx:'auto',...o});
const keyOf=name=>String(name).replace(/\.[a-z0-9]+$/i,'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').toLowerCase().replace(/\s*\(\d+\)$/,'').replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
const baseKey=k=>String(k||'').replace(/_(talk|blink)$/,'');
const assetId=key=>{const a=ASSETS().find(x=>x.key===key);return a&&MEDIA[a.id]?a.id:''};
const spriteKeys=()=>ASSETS().map(a=>a.key).filter(k=>!/_(talk|blink)$/.test(k)&&!k.startsWith('bg_'));
const bgKeys=()=>ASSETS().map(a=>a.key).filter(k=>k.startsWith('bg_'));
const SP_IN=[['none','Hiện ngay'],['pop','Bật ra (pop)'],['bounce','Rơi nảy'],['grow','Lớn dần'],['slideL','Trượt từ trái'],['slideR','Trượt từ phải'],['slideUp','Trồi lên'],['spin','Xoay vào'],['fade','Mờ dần']];
const SP_IDLE=[['none','Đứng yên'],['float','Bồng bềnh'],['bounce','Nhún nhảy'],['wiggle','Lắc lư'],['breathe','Phập phồng'],['sway','Đung đưa'],['jump','Nhảy cao']];
const KFX=[['none','Không'],['stars','Sao lấp lánh'],['bubbles','Bong bóng'],['hearts','Trái tim'],['confetti','Pháo giấy rơi'],['snow','Tuyết'],['notes','Nốt nhạc']];
const KSFX=[['auto','Tự chọn theo hiệu ứng'],['none','Không'],['pop','Pop'],['boing','Boing'],['ding','Ding'],['ting','Ting ting'],['sparkle','Lấp lánh'],['tada','Ta-da'],['clap','Vỗ tay']];
const KSTYLE=[['happy','Vui tươi'],['march','Hành khúc'],['lullaby','Ru ngủ (3/4)']];

/* white background removal: flood fill from the border, soft edge */
async function removeWhite(file){const img=new Image(),url=URL.createObjectURL(file);img.src=url;await img.decode();const w=img.naturalWidth,h=img.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(img,0,0);URL.revokeObjectURL(url);
 const id=x.getImageData(0,0,w,h),d=id.data,seen=new Uint8Array(w*h),st=[];const wh=i=>{const r=d[i*4],g=d[i*4+1],b=d[i*4+2];return Math.min(r,g,b)};
 for(let i=0;i<w;i++){st.push(i,(h-1)*w+i)}for(let j=0;j<h;j++){st.push(j*w,j*w+w-1)}
 if(d[3]<250)return file;/* already transparent */
 while(st.length){const p=st.pop();if(seen[p])continue;const v=wh(p);if(v<215)continue;seen[p]=1;d[p*4+3]=v>=238?0:Math.round((238-v)/23*255);if(v<238)continue;const px=p%w,py=(p/w)|0;if(px>0)st.push(p-1);if(px<w-1)st.push(p+1);if(py>0)st.push(p-w);if(py<h-1)st.push(p+w)}
 x.putImageData(id,0,0);const blob=await new Promise(r=>c.toBlob(r,'image/png'));return new File([blob],file.name.replace(/\.[a-z0-9]+$/i,'')+'.png',{type:'image/png'})}
async function addAssets(files){let n=0;for(let f of files){if(!/^image\//.test(f.type))continue;try{const key=keyOf(f.name);if(!key)continue;if(K().rmWhite&&!key.startsWith('bg_'))f=await removeWhite(f);const id=await loadVisual(f);const ex=ASSETS().find(a=>a.key===key);if(ex)ex.id=id;else ASSETS().push({id,key});n++}catch(e){toast('Lỗi ảnh: '+f.name)}}
 ASSETS().sort((a,b)=>a.key.localeCompare(b.key));if(n){commit();renderProps();renderScenes();dirty=true;toast('Đã nạp '+n+' hình')}}

/* silhouette canvas, cached per image */
function silOf(m){if(m.silC)return m.silC;const c=document.createElement('canvas');c.width=m.w;c.height=m.h;const x=c.getContext('2d');x.drawImage(m.el,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#2b2140';x.fillRect(0,0,m.w,m.h);return m.silC=c}
/* voice loudness envelope (60 Hz) for mouth flaps */
/* mouth envelope at 60 Hz (kids sprites); stEnv keeps its own 30 Hz copy, so the two never read each other's cache */
function envOf(m){if(m.env60)return m.env60;const d=m.buf.getChannelData(0),sr=m.buf.sampleRate,step=Math.round(sr/60),n=Math.ceil(d.length/step),e=new Float32Array(n);let mx=0;for(let k=0;k<n;k++){let s=0;const a=k*step,b=Math.min(d.length,a+step);for(let i=a;i<b;i++)s+=d[i]*d[i];e[k]=Math.sqrt(s/Math.max(1,b-a));if(e[k]>mx)mx=e[k]}if(mx>0)for(let k=0;k<n;k++)e[k]/=mx;return m.env60=e}
function talking(sc,lt,sw,sid){if(!sw||lt<sw.t0||lt>sw.t1)return false;const vm=MEDIA[sc.voice.media];if(vm&&vm.buf){const e=envOf(vm),k=Math.floor((lt-sw.vo)*60);return(e[k]||0)>.22}return Math.sin((lt-sw.t0)*Math.PI*2*3.4+sid)>-.1}
const hashN=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))%9973;return h};
function spriteSfxType(sp){if(sp.sfx&&sp.sfx!=='auto')return sp.sfx;return{pop:'pop',bounce:'boing',grow:'pop',spin:'sparkle',slideUp:'pop'}[sp.anim]||'none'}

function drawSprites(ctx,R,sc,lt,sw,rec){const list=sc.sprites;if(!list||!list.length)return;const W=R.W,H=R.H,unit=Math.min(W,H);
 list.forEach(sp=>{const id=assetId(sp.key);const m=MEDIA[id];if(!m||!m.w)return;const n=Math.max(1,Math.min(20,sp.n|0||1)),cols=n<=3?n:n<=6?3:n<=8?4:5,rows=Math.ceil(n/cols);
  const tot=sp.size/100*unit,iw=n>1?Math.min(tot,unit*.92/cols/1.08):tot,ih=iw*m.h/m.w,gapX=iw*1.08,gapY=ih*1.02,cx0=sp.x/100*W,cy0=sp.y/100*H,sid=hashN(sp.id);
  if(rec)rec['sp:'+sp.id]={x:cx0-gapX*cols/2,y:cy0-gapY*rows/2,w:gapX*cols,h:gapY*rows,sp:true};
  const isTalk=sp.talk&&talking(sc,lt,sw,sid%7),blinkOn=sp.blink&&((lt+sid%30/10)%3.4)<.14;
  let img=m.el;if(isTalk){const t=assetId(baseKey(sp.key)+'_talk');if(t&&MEDIA[t])img=MEDIA[t].el}else if(blinkOn){const b=assetId(baseKey(sp.key)+'_blink');if(b&&MEDIA[b])img=MEDIA[b].el}
  for(let k=0;k<n;k++){const st=sp.start+k*.35,a=clamp((lt-st)/.6);if(lt<st&&sp.anim!=='none')continue;const col=k%cols,row=(k/cols)|0,inRow=Math.min(cols,n-row*cols);
   const x0=cx0+(col-(inRow-1)/2)*gapX,y0=cy0+(row-(rows-1)/2)*gapY;let al=1,dx=0,dy=0,s=1,rot=0;
   switch(sp.anim){case'pop':s=Math.max(.01,backOut(a));al=clamp(a*4);break;case'bounce':dy=-(1-bounceOut(a))*H*.45;break;case'grow':s=Math.max(.01,eOut(a));break;case'slideL':dx=-(1-eOut(a))*W*.7;break;case'slideR':dx=(1-eOut(a))*W*.7;break;case'slideUp':dy=(1-eOut(a))*H*.5;al=clamp(a*2);break;case'spin':s=Math.max(.01,eOut(a));rot=(1-eOut(a))*Math.PI*2;break;case'fade':al=eOut(a);break}
   const it=lt-st-.6,ph=sid+k*1.3;if(it>0||sp.anim==='none'){const q=Math.max(0,it);switch(sp.idle){case'float':dy+=Math.sin(q*2.2+ph)*unit*.012;break;case'bounce':dy-=Math.abs(Math.sin(q*3.4+ph))*unit*.025;break;case'wiggle':rot+=Math.sin(q*5+ph)*.07;break;case'breathe':s*=1+Math.sin(q*2.6+ph)*.025;break;case'sway':rot+=Math.sin(q*1.8+ph)*.12;break;case'jump':{const j=(q*1.1+ph*.1)%1.6;if(j<.5)dy-=Math.sin(j/.5*Math.PI)*unit*.08;break}}}
   let sy=1;if(isTalk&&img===m.el)sy=1+Math.sin(lt*30)*.03;
   ctx.save();ctx.globalAlpha=al;ctx.translate(x0+dx,y0+dy+ih/2);ctx.rotate(rot);ctx.scale(s*(sp.flip?-1:1),s*sy);
   const silOn=sp.sil;ctx.drawImage(silOn?silOf(m):img,-iw/2,-ih,iw,ih);ctx.restore()}})}

function drawParticles(ctx,R,sc,lt){const f=sc.kfx;if(!f)return;const W=R.W,H=R.H,u=Math.min(W,H)/1080,C=['#ff5c8a','#ffd23f','#3bceac','#5fa8ff','#b388ff','#ff9f43'];ctx.save();
 const star=(x,y,r,col)=>{ctx.beginPath();for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2,rr=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath();ctx.fillStyle=col;ctx.fill()};
 const heart=(x,y,r,col)=>{ctx.beginPath();ctx.moveTo(x,y+r*.9);ctx.bezierCurveTo(x-r*1.6,y-r*.2,x-r*.6,y-r*1.3,x,y-r*.4);ctx.bezierCurveTo(x+r*.6,y-r*1.3,x+r*1.6,y-r*.2,x,y+r*.9);ctx.fillStyle=col;ctx.fill()};
 const t=f.type;
 if(t==='stars'){for(let i=0;i<22;i++){const a=.35+.65*Math.max(0,Math.sin(lt*2.4+i*1.7));ctx.globalAlpha=a;star(rnd(i)*W,rnd(i+50)*H*.85,(10+rnd(i+90)*18)*u,i%3?'#fff6a8':'#ffffff')}}
 else if(t==='bubbles'||t==='hearts'||t==='notes'){const N=t==='bubbles'?16:12;for(let i=0;i<N;i++){const sp=(60+rnd(i+7)*80)*u,y=H*1.1-((lt*sp+rnd(i)*H*1.3)%(H*1.3)),x=rnd(i+30)*W+Math.sin(lt*1.5+i)*30*u,r=(18+rnd(i+60)*30)*u;ctx.globalAlpha=.85;
   if(t==='bubbles'){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle='rgba(255,255,255,.18)';ctx.fill();ctx.lineWidth=3*u;ctx.strokeStyle='rgba(255,255,255,.85)';ctx.stroke();ctx.beginPath();ctx.arc(x-r*.35,y-r*.35,r*.2,0,7);ctx.fillStyle='#fff';ctx.fill()}
   else if(t==='hearts')heart(x,y,r*.8,i%2?'#ff7aa2':'#ff4f81');
   else{ctx.fillStyle=C[i%C.length];ctx.font=`900 ${r*2.2}px sans-serif`;ctx.textAlign='center';ctx.fillText(i%2?'♪':'♫',x,y)}}}
 else if(t==='snow'||t==='confetti'){const N=t==='snow'?40:46;for(let i=0;i<N;i++){const sp=(90+rnd(i+3)*120)*u,y=((lt*sp+rnd(i)*H*1.2)%(H*1.2))-H*.1,x=rnd(i+20)*W+Math.sin(lt*1.2+i)*40*u;
   if(t==='snow'){ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(x,y,(5+rnd(i+70)*9)*u,0,7);ctx.fillStyle='#fff';ctx.fill()}
   else{ctx.globalAlpha=1;ctx.save();ctx.translate(x,y);ctx.rotate(lt*4+i);ctx.scale(1,Math.sin(lt*6+i));ctx.fillStyle=C[i%C.length];ctx.fillRect(-9*u,-5*u,18*u,10*u);ctx.restore()}}}
 if(f.burst>=0&&lt>=f.burst&&lt<f.burst+2.6){const q=lt-f.burst;for(let i=0;i<70;i++){const a=rnd(i+200)*Math.PI*2,v=(500+rnd(i+300)*900)*u,x=W/2+Math.cos(a)*v*q,y=H*.45+Math.sin(a)*v*q*.8+900*u*q*q;ctx.globalAlpha=clamp(2.6-q);ctx.save();ctx.translate(x,y);ctx.rotate(q*8+i);if(i%4===0)star(0,0,14*u,C[i%C.length]);else{ctx.fillStyle=C[i%C.length];ctx.fillRect(-10*u,-6*u,20*u,12*u)}ctx.restore()}}
 ctx.restore()}

/* ---------- kid sound effects (synthesized, no files) ---------- */
function kidSfx(ctx,type,t,dest,vol,srcs,dur){const o=(tp,f)=>{const x=ctx.createOscillator();x.type=tp;x.frequency.setValueAtTime(f,t);srcs.push(x);return x},env=(a,d,peak)=>{const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak*vol,t+a);g.gain.exponentialRampToValueAtTime(.0005,t+a+d);g.connect(dest);return g};
 if(type==='whoosh'){const nb=noiseBuf(ctx),s=ctx.createBufferSource();srcs.push(s);s.buffer=nb;const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.2;bp.frequency.setValueAtTime(400,t);bp.frequency.exponentialRampToValueAtTime(3000,t+.35);const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.45*vol,t+.15);g.gain.exponentialRampToValueAtTime(.001,t+.45);s.connect(bp).connect(g).connect(dest);s.start(t,Math.random()*.4);s.stop(t+.5)}
 else if(type==='pencil'||type==='brushsfx'){const nb=noiseBuf(ctx),d=Math.max(.2,dur||1),s=ctx.createBufferSource();srcs.push(s);s.buffer=nb;s.loop=true;const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=type==='pencil'?3800:1500;bp.Q.value=type==='pencil'?.9:.6;const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=900;const g=ctx.createGain();g.gain.setValueAtTime(0,t);let tt=t;const R=drRng(Math.round(t*1000));while(tt<t+d){const p=(type==='pencil'?.05+R()*.09:.03+R()*.05)*vol,seg=.06+R()*.16;g.gain.linearRampToValueAtTime(p,tt+seg*.3);g.gain.linearRampToValueAtTime(p*(R()<.2?.05:.45),tt+seg);tt+=seg}g.gain.linearRampToValueAtTime(0,t+d+.05);s.connect(bp).connect(hp).connect(g).connect(dest);s.start(t);s.stop(t+d+.1)}
 else if(type==='pop'){const x=o('sine',900);x.frequency.exponentialRampToValueAtTime(170,t+.09);x.connect(env(.004,.11,.7));x.start(t);x.stop(t+.15)}
 else if(type==='boing'){const x=o('triangle',170),l=o('sine',16),lg=ctx.createGain();lg.gain.value=35;l.connect(lg).connect(x.frequency);x.frequency.exponentialRampToValueAtTime(520,t+.28);x.connect(env(.01,.38,.55));x.start(t);l.start(t);x.stop(t+.45);l.stop(t+.45)}
 else if(type==='ding'){for(const[f,p]of[[1568,.45],[3136,.18]]){const x=o('sine',f);x.connect(env(.003,1.1,p));x.start(t);x.stop(t+1.2)}}
 else if(type==='ting'){/* two bright bell strikes ("ting ting"): a high tone with a faint inharmonic overtone, the second a touch higher */for(const[dt,f]of[[0,2093],[.16,2349]]){const tt=t+dt;for(const[m,p]of[[1,.36],[2.76,.08]]){const x=ctx.createOscillator();srcs.push(x);x.type='sine';x.frequency.value=f*m;const g=ctx.createGain();g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(p*vol,tt+.004);g.gain.exponentialRampToValueAtTime(.0005,tt+.7);x.connect(g).connect(dest);x.start(tt);x.stop(tt+.75)}}}
 else if(type==='tick'){const x=o('square',1250);x.connect(env(.001,.04,.25));x.start(t);x.stop(t+.06)}
 else if(type==='sparkle'){for(let i=0;i<6;i++){const tt=t+i*.055,x=ctx.createOscillator();srcs.push(x);x.type='sine';x.frequency.value=1800+i*260+rnd(i+t)*200;const g=ctx.createGain();g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(.22*vol,tt+.005);g.gain.exponentialRampToValueAtTime(.0005,tt+.25);x.connect(g).connect(dest);x.start(tt);x.stop(tt+.3)}}
 else if(type==='tada'){[523.25,659.25,783.99,1046.5].forEach((f,i)=>{const tt=t+i*.085,x=ctx.createOscillator();srcs.push(x);x.type='triangle';x.frequency.value=f;const g=ctx.createGain(),d=i===3?.9:.25;g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(.35*vol,tt+.01);g.gain.exponentialRampToValueAtTime(.0005,tt+d);x.connect(g).connect(dest);x.start(tt);x.stop(tt+d+.05)})}
 else if(type==='clap'){const nb=ctx.createBuffer(1,Math.round(ctx.sampleRate*.25),ctx.sampleRate),dd=nb.getChannelData(0);for(let i=0;i<dd.length;i++)dd[i]=Math.random()*2-1;for(let r=0;r<5;r++){const tt=t+r*.11+rnd(r+t)*.03;for(const off of[0,.011,.022]){const s=ctx.createBufferSource();srcs.push(s);s.buffer=nb;const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=1400;f.Q.value=.9;const g=ctx.createGain();g.gain.setValueAtTime(.5*vol,tt+off);g.gain.exponentialRampToValueAtTime(.0005,tt+off+.09);s.connect(f).connect(g).connect(dest);s.start(tt+off);s.stop(tt+off+.12)}}}}
function kidsEvents(tl){const ev=[];tl.forEach(({s:sc,start})=>{(sc.sprites||[]).forEach(sp=>{const ty=spriteSfxType(sp);if(ty==='none'||sp.anim==='none'&&sp.sfx==='auto')return;const n=Math.max(1,Math.min(20,sp.n|0||1));for(let k=0;k<n;k++)ev.push({t:start+sp.start+k*.35+(ty==='boing'?.2:0),type:ty})});(sc.ksfx||[]).forEach(e=>ev.push({t:start+e.t,type:e.type,d:e.d}));if(stMark(sc))ev.push({t:start+ST_MARK_T,type:'ting'})/* with the ring round what the line is about */});return ev}

/* ---------- generated cheerful background music ---------- */
const MIDI=n=>440*Math.pow(2,(n-69)/12);
function kidsMusic(ctx,from,A,dest,tot,tl,srcs){const k=K(),lull=k.style==='lullaby',bpm=lull?Math.min(k.bpm,90):k.bpm,beat=60/bpm,bpb=lull?3:4,bar=beat*bpb,bus=ctx.createGain();bus.gain.value=0;bus.connect(dest);
 const vol=k.mvol;bus.gain.setValueAtTime(0,A(Math.max(0,from)));const fi=Math.max(from,0)+.01;bus.gain.linearRampToValueAtTime(vol*(from<1?.0001+from:1),A(fi));if(from<1)bus.gain.linearRampToValueAtTime(vol,A(1));
 /* duck under speech */
 if(k.duck)tl.forEach(({start},i)=>{const sw=speechWin(i,tl);if(!sw)return;const a=start+sw.t0,b=start+sw.t1;if(b<from)return;const lo=vol*.42;bus.gain.setValueAtTime(vol,A(Math.max(from,a-.25)));bus.gain.linearRampToValueAtTime(lo,A(Math.max(from,a)));bus.gain.setValueAtTime(lo,A(Math.max(from,b)));bus.gain.linearRampToValueAtTime(vol,A(Math.max(from,b+.35)))});
 bus.gain.setValueAtTime(vol,A(Math.max(from,tot-1.6)));bus.gain.linearRampToValueAtTime(0,A(tot));
 const prog=k.style==='march'?[[48,52,55],[53,57,60],[55,59,62],[48,52,55]]:lull?[[48,52,55],[45,48,52],[53,57,60],[55,59,62]]:[[48,52,55],[55,59,62],[45,48,52],[53,57,60]],pent=[0,2,4,7,9];
 const note=(tp,f,t,d,p)=>{if(t<from-.01||t>=tot)return;const x=ctx.createOscillator();x.type=tp;x.frequency.value=f;const g=ctx.createGain();g.gain.setValueAtTime(0,A(t));g.gain.linearRampToValueAtTime(p,A(t+.008));g.gain.exponentialRampToValueAtTime(.0005,A(t+d));x.connect(g).connect(bus);x.start(A(t));x.stop(A(t+d+.05));srcs.push(x)};
 let nb=null;const noise=(t,d,p)=>{if(t<from-.01||t>=tot)return;nb=nb||noiseBuf(ctx);const s=ctx.createBufferSource();s.buffer=nb;const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=7000;const g=ctx.createGain();g.gain.setValueAtTime(p,A(t));g.gain.exponentialRampToValueAtTime(.0005,A(t+d));s.connect(f).connect(g).connect(bus);s.start(A(t));s.stop(A(t+d+.02));srcs.push(s)};
 const kick=t=>{if(t<from-.01||t>=tot)return;const x=ctx.createOscillator();x.frequency.setValueAtTime(130,A(t));x.frequency.exponentialRampToValueAtTime(45,A(t+.12));const g=ctx.createGain();g.gain.setValueAtTime(.55,A(t));g.gain.exponentialRampToValueAtTime(.0005,A(t+.18));x.connect(g).connect(bus);x.start(A(t));x.stop(A(t+.2));srcs.push(x)};
 const nBars=Math.ceil(tot/bar);let mel=2;
 for(let b=Math.max(0,Math.floor(from/bar));b<nBars;b++){const t0=b*bar,ch=prog[b%4],phrase=b%8;
  note('sine',MIDI(ch[0]-12),t0,bar*.9,.32);if(!lull)note('sine',MIDI(ch[0]-12),t0+beat*2,beat*1.6,.26);
  for(let q=1;q<bpb;q+=lull?1:2)for(const n of ch)note('triangle',MIDI(n),t0+q*beat,beat*.5,.05);
  if(!lull){kick(t0);kick(t0+beat*2);for(let e=0;e<8;e++)noise(t0+e*beat/2,.04,e%2?.05:.09)}
  /* melody: seeded pentatonic walk, repeats every 4 bars with a variation on the second half */
  const seed=(b%4)+(phrase>=4?10:0),steps=bpb*2;for(let e=0;e<steps;e++){const r=rnd(seed*31+e*7);if(r<(lull?.45:.28))continue;mel=clamp(mel+Math.round((rnd(seed*17+e*3)-.5)*3),0,9);const deg=pent[mel%5]+12*Math.floor(mel/5);const isEnd=e===steps-2&&b%4===3;const f=MIDI(72+(isEnd?0:deg));note('triangle',f,t0+e*beat/2,lull?beat*1.4:beat*.8,.13);note('sine',f*2,t0+e*beat/2,beat*.4,.035)}}}

function kidsAudio(ctx,from,A,master,tl,tot,srcs){const k=K();if(k.music&&tot>0)kidsMusic(ctx,from,A,master,tot,tl,srcs);
 if(k.sfx&&k.svol>0){const bus=ctx.createGain();bus.gain.value=1;bus.connect(master);for(const e of kidsEvents(tl)){if(e.t<from||e.t>=tot)continue;kidSfx(ctx,e.type,A(e.t),bus,k.svol,srcs,e.d)}}}
function kidsMin(s){let m=0;(s.sprites||[]).forEach(sp=>{m=Math.max(m,sp.start+(Math.max(1,sp.n|0||1)-1)*.35+1)});if(s.kfx&&s.kfx.burst>=0)m=Math.max(m,s.kfx.burst+1.8);(s.ksfx||[]).forEach(e=>m=Math.max(m,e.t+.8));return m}
const cuteF=opt=>{const c=opt&&opt.char&&opt.char.cute!=null&&opt.char.cute!==''?+opt.char.cute:+(K().cute||0);return Math.pow(2,clamp(c,-6,8)/12)};

/* ---------- automatic image matching by keyword ---------- */
const VI_KEY={'táo':'apple','chuối':'banana','cam':'orange','nho':'grapes','dưa hấu':'watermelon','xoài':'mango','trứng':'egg','bánh mì':'bread','sữa':'milk','cơm':'rice_cooked','mèo':'cat','chó':'dog','thỏ':'rabbit','gà con':'chick','vịt':'duck','lợn':'pig','heo':'pig','bò':'cow','voi':'elephant','cá':'fish','chim':'bird','rùa':'turtle','ếch':'frog','ngựa':'horse','dê':'goat','cừu':'sheep','khỉ':'monkey','sư tử':'lion','ngựa vằn':'zebra','bướm':'butterfly','ong':'bee','hoa':'flower','cây':'tree','lá':'leaf','mặt trời':'sun','mây':'cloud','mưa':'rain','bóng':'ball','gấu bông':'teddy_bear','búp bê':'doll','ô tô':'car','tàu hỏa':'train','diều':'kite','bóng bay':'balloon','trống':'drum','xe buýt':'bus','xe đạp':'bicycle','xe máy':'motorbike','máy bay':'airplane','thuyền':'boat','mẹ':'mom','bố':'dad','ba':'dad','bà':'grandma','ông':'grandpa','em bé':'baby','giường':'bed','gối':'pillow','chăn':'blanket','ghế':'chair','bàn':'table','đèn':'lamp','cửa':'door','đồng hồ':'clock','cốc':'cup','bát':'bowl','thìa':'spoon','đũa':'chopsticks','bàn chải':'toothbrush','khăn':'towel','xà phòng':'soap','hạt':'seed','ngô':'corn_cob','bắp':'corn_cob','lúa':'rice_plant','gạo':'rice_grain','ngôi sao':'star','trái tim':'heart','ô':'umbrella','mũ':'hat'};
function matchKeys(text){const keys=new Set(spriteKeys()),out=[],low=String(text).toLowerCase(),plain=low.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d');
 const toks=plain.replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(Boolean);for(let n=3;n>=1;n--)for(let i=0;i+n<=toks.length;i++){const k=toks.slice(i,i+n).join('_');const cand=[k,k.replace(/s$/,''),k.replace(/es$/,''),k.replace(/ies$/,'y')];for(const c of cand)if(keys.has(c)&&!out.includes(c)){out.push(c);break}}
 for(const[vi,k]of Object.entries(VI_KEY))if(keys.has(k)&&!out.includes(k)&&new RegExp('(^|[^\\p{L}])'+vi+'($|[^\\p{L}])','u').test(low))out.push(k);return out}
function autoSprites(s,max=3){const text=[scriptOf(s),...s.texts.map(t=>t.text)].join(' ');const ks=matchKeys(text).slice(0,max);if(!ks.length)return false;const n=ks.length;s.sprites=ks.map((k,i)=>newSprite({key:k,x:n===1?50:20+60*i/(n-1),y:60,size:n===1?50:n===2?36:28,start:.3+i*.3,talk:!!assetId(k+'_talk')}));return true}
function autoBg(s){const text=[scriptOf(s),...s.texts.map(t=>t.text)].join(' ').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');for(const k of bgKeys()){const w=k.slice(3).replace(/_/g,' ');if(w&&text.includes(w)){setBgAsset(s,k);return true}}return false}
function setBgAsset(s,key){const id=assetId(key);if(!id)return;s.bg={...s.bg,type:'media',media:id,fit:'cover',motion:'zoomIn',dim:0}}

/* ---------- templates ---------- */
const NUMW=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
const NUMVI=['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín','mười'];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const nice=k=>String(k).replace(/_/g,' ').trim();
const plural=w=>/(s|x|ch|sh)$/.test(w)?w+'es':/[^aeiou]y$/.test(w)?w.slice(0,-1)+'ies':w+'s';
const KPAL=[['#ffd6e7','#ffeaa7'],['#c7f0ff','#e0d4ff'],['#d4ffd9','#fff3b0'],['#ffe0c7','#ffd6e7'],['#e0d4ff','#c7f0ff'],['#fff3b0','#d4ffd9']];
function kidBg(o,i){const k=o.bg&&o.bg!=='auto'?o.bg:(assetId('bg_paper')?'bg_paper':assetId('bg_sky')?'bg_sky':'');if(k&&assetId(k)){const id=assetId(k);return{...newScene().bg,type:'media',media:id,fit:'cover',motion:'none'}}const p=KPAL[i%KPAL.length];return{...newScene().bg,type:'gradient',c1:p[0],c2:p[1],angle:170,motion:'none'}}
const KT=(o)=>newText({font:'Baloo 2',weight:800,color:'#ff4f81',stroke:'#ffffff',strokeW:10,shadow:'soft',anIn:'pop',...o});
function kidsParse(raw){const topics=[];let cur2=null;for(let line of String(raw).replace(/\r/g,'').split('\n')){line=line.trim();if(!line)continue;if(/^#/.test(line)){cur2={title:line.replace(/^#+\s*/,''),rows:[]};topics.push(cur2);continue}if(!cur2){cur2={title:'',rows:[]};topics.push(cur2)}cur2.rows.push(line.split(/\s*[|\t]\s*/).map(x=>x.trim()))}return topics.filter(t=>t.rows.length)}
function kidsScenes(rows,o,title){const out=[],TR=['slideleft','circleopen','zoomin','pushup','slideright','fade'];let bi=0;const trn=()=>({type:TR[out.length%TR.length],d:.5});
 const spr=(key,x)=>newSprite({key,y:o.tpl==='song'?60:57,size:o.tpl==='song'?40:52,idle:o.idle,talk:!!assetId(key+'_talk'),...x});
 if(title)out.push(newScene({bg:kidBg(o,bi++),trans:trn(),script:title,kfx:{type:'stars',burst:-1},texts:[KT({text:title,size:120,y:42,maxW:86,anIn:'bounce',inD:.9})],sprites:assetId(o.host)?[spr(o.host,{y:66,size:40,anim:'slideUp',talk:true})]:[]}));
 rows.forEach((r,i)=>{const fx={type:o.fx,burst:-1};
  if(o.tpl==='flash'){const key=keyOf(r[0]);let txt=cap(nice(r[0])),mean='';if(r.length>=3){txt=r[1]||txt;mean=r[2]}else if(r.length===2){if(isVi(r[1]))mean=r[1];else txt=r[1]}const word=txt.split(/\s+/).length<=3;
   out.push(newScene({bg:kidBg(o,bi++),trans:trn(),kfx:fx,script:word&&o.rep?txt+'! ... '+txt+'.':txt,texts:[KT({text:txt,size:word?140:84,y:word?17:16,maxW:88,kar:!word,anIn:word?'pop':'words',hl:'#ff9f1c'}),...(mean&&!o.vi?[KT({text:mean,size:64,y:84,color:'#5b3fd1',start:1,anIn:'slideUp',strokeW:8})]:[])],sprites:[spr(key)]}));
   if(mean&&o.vi)out.push(newScene({bg:kidBg(o,bi-1),trans:{type:'fade',d:.4},kfx:fx,script:mean,texts:[KT({text:txt,size:word?110:72,y:15,maxW:88,anIn:'none',start:0}),KT({text:mean,size:word?96:66,y:84,color:'#5b3fd1',anIn:'pop',maxW:88})],sprites:[spr(key,{anim:'none',start:0})]}))}
  else if(o.tpl==='quiz'){const key=keyOf(r[0]),word=cap(nice(r[0])),mean=r[1]||'',q=o.vi&&mean?'Đây là gì?':'What is this?',an=/^[aeiou]/i.test(word)?'an':'a';
   out.push(newScene({bg:kidBg(o,bi),trans:{type:'fade',d:.4},kfx:{type:'none',burst:-1},script:q,ksfx:[{t:2.4,type:'tick'},{t:3.4,type:'tick'},{t:4.4,type:'tick'}],texts:[KT({text:q,size:110,y:16,color:'#5b3fd1',anIn:'bounce',inD:.8}),...['3','2','1'].map((d,k)=>KT({text:d,size:220,y:84,color:'#ff9f1c',start:2.4+k,end:3.3+k,anIn:'pop',anOut:'zoomOut',inD:.4,outD:.2}))],sprites:[spr(key,{sil:true,idle:'wiggle'})]}));
   out.push(newScene({bg:kidBg(o,bi++),trans:trn(),kfx:{type:o.fx==='none'?'none':o.fx,burst:.25},ksfx:[{t:.2,type:'tada'},{t:.4,type:'clap'}],script:o.vi&&mean?'Đây là '+mean+'!':"It's "+an+' '+nice(r[0])+'!',texts:[KT({text:word,size:140,y:17}),...(mean?[KT({text:mean,size:64,y:84,color:'#5b3fd1',start:.8,anIn:'slideUp',strokeW:8})]:[])],sprites:[spr(key,{anim:'none',sfx:'none',idle:'jump',start:0})]}))}
  else if(o.tpl==='count'){const n=Math.max(1,Math.min(20,parseInt(r[0])||1)),key=keyOf(r[1]||'star'),w=nice(r[1]||'star'),say=o.vi&&r[2]?NUMVI[n]?cap(NUMVI[n])+' '+r[2]+'!':n+' '+r[2]:cap(NUMW[n]||String(n))+' '+(n>1?plural(w):w)+'!';
   out.push(newScene({bg:kidBg(o,bi++),trans:trn(),kfx:fx,script:say,voice:{media:'',vol:1,delay:Math.round((.3+n*.35)*10)/10},texts:[KT({text:String(n),size:240,y:16,color:'#ff9f1c',anIn:'bounce',inD:.8}),KT({text:say.replace(/!$/,''),size:72,y:86,start:.6+n*.35,anIn:'slideUp',color:'#5b3fd1',strokeW:8})],sprites:[spr(key,{n,size:Math.min(52,30+n*4),y:52,start:.5,sfx:'pop'})]}))}
  else{const line=r.join(' '),ks=matchKeys(line).slice(0,3),m=/^([A-Za-z])\b(?:\s*(?:is for|là)\b)?/.exec(line),big=m&&line.length<40?m[1].toUpperCase():'';
   out.push(newScene({bg:kidBg(o,bi++),trans:trn(),kfx:fx,script:line,texts:[...(big?[KT({text:big+big.toLowerCase(),size:230,y:15,color:'#ff9f1c',anIn:'bounce'})]:[]),KT({text:line,size:76,y:big?84:18,maxW:88,anIn:'words',kar:true,hl:'#ff9f1c',color:'#5b3fd1'})],sprites:ks.map((k,j)=>spr(k,{x:ks.length===1?50:20+60*j/(ks.length-1),size:ks.length===1?46:32,start:.3+j*.3}))}))}});
 if(o.outro)out.push(newScene({bg:kidBg(o,bi++),trans:{type:'fade',d:.6},kfx:{type:'hearts',burst:.3},ksfx:[{t:.3,type:'tada'}],script:o.vi?'Giỏi quá! Hẹn gặp lại nhé!':'Great job! See you next time!',texts:[KT({text:o.vi?'Giỏi quá!':'Great job!',size:140,y:40,anIn:'bounce',inD:.9})],sprites:assetId(o.host)?[spr(o.host,{y:70,size:40,anim:'pop',talk:true})]:[]}));
 out.forEach(s=>{if(!s.sprites)s.sprites=[]});return out}
function kidsOpts(){const g=id=>$('#'+id);return{tpl:g('kd-tpl').value,idle:g('kd-idle').value,fx:g('kd-fx').value,bg:g('kd-bg').value,host:g('kd-host').value,rep:g('kd-rep').checked,vi:g('kd-vi').checked,outro:g('kd-outro').checked,music:g('kd-music').checked}}
const KD_SAMPLE={flash:'# Fruits\napple | quả táo\nbanana | quả chuối\norange | quả cam\n# Morning routine\nwake_up | I wake up. | Bé thức dậy.\nbrush_teeth | I brush my teeth. | Bé đánh răng.\nwash_face | I wash my face. | Bé rửa mặt.',quiz:'# What is this?\ncat | con mèo\ndog | con chó\nduck | con vịt',count:'# Let\'s count\n1 | apple | quả táo\n2 | banana | quả chuối\n3 | star | ngôi sao',song:'# ABC Adventure\nA is for apple\nB is for butterfly\nC is for cat\nClap, jump and spin!'};
function kidsDialog(){const hosts=spriteKeys(),bgs=bgKeys();
 modal(`<h2>Mẫu video hoạt hình cho bé</h2><div class="row">${'<label class="f"><span>Mẫu</span><select id="kd-tpl"><option value="flash">Thẻ từ / câu (flashcard)</option><option value="quiz">Đố vui “Đây là gì?”</option><option value="count">Đếm số</option><option value="song">Bài hát / đọc vè (karaoke)</option></select></label>'}<label class="f"><span>Nền</span><select id="kd-bg"><option value="auto">Tự chọn (bg_paper, bg_sky hoặc màu pastel)</option>${bgs.map(k=>`<option value="${esc(k)}">${esc(k)}</option>`).join('')}</select></label></div>
 <label class="f"><span>Nội dung (mỗi dòng một thẻ; dòng bắt đầu bằng # là tiêu đề chủ đề)</span><textarea id="kd-txt" rows="9"></textarea></label><p class="note" id="kd-help"></p>
 <div class="row"><label class="f"><span>Hình chuyển động</span><select id="kd-idle">${SP_IDLE.map(x=>`<option value="${x[0]}"${x[0]==='float'?' selected':''}>${x[1]}</option>`).join('')}</select></label><label class="f"><span>Hiệu ứng hạt</span><select id="kd-fx">${KFX.map(x=>`<option value="${x[0]}"${x[0]==='stars'?' selected':''}>${x[1]}</option>`).join('')}</select></label></div>
 <label class="f"><span>Nhân vật dẫn (mở đầu, kết thúc)</span><select id="kd-host"><option value="">Không</option>${hosts.map(k=>`<option value="${esc(k)}"${k==='girl'?' selected':''}>${esc(k)}</option>`).join('')}</select></label>
 <label class="ck"><input type="checkbox" id="kd-rep" checked> Đọc từ 2 lần</label><label class="ck"><input type="checkbox" id="kd-vi"> Đọc cả nghĩa tiếng Việt (thêm cảnh đọc nghĩa)</label><label class="ck"><input type="checkbox" id="kd-outro" checked> Cảnh kết “Great job!”</label><label class="ck"><input type="checkbox" id="kd-music" checked> Bật nhạc nền vui tự tạo và tiếng hiệu ứng</label><label class="ck"><input type="checkbox" id="kd-replace"${P.scenes.some(x=>x.sprites&&x.sprites.length)?'':' checked'}> Thay toàn bộ cảnh hiện có (bỏ chọn để thêm vào cuối)</label>
 <p class="note" id="kd-miss"></p>
 <div class="bar"><button class="btn pri" data-m="kd-go">Tạo cảnh vào dự án</button><button class="btn" data-m="kd-batch">Mỗi chủ đề 1 video (.zip)</button><button class="btn" data-m="close">Huỷ</button></div>`);
 const help={flash:'Dạng: <b>tên_hình | chữ hiện & đọc | nghĩa</b>. Chỉ ghi tên hình cũng được (vd. apple). Tên hình = tên file ảnh đã nạp.',quiz:'Dạng: <b>tên_hình | nghĩa</b>. Cảnh 1 hiện bóng đen + đếm 3-2-1, cảnh 2 lộ hình + pháo giấy.',count:'Dạng: <b>số | tên_hình | nghĩa</b>. Hình được nhân lên đúng số lượng, mỗi hình kêu “pop”.',song:'Mỗi dòng một câu hát; tool tự gắn hình có tên trùng với từ trong câu (vd. apple, cat).'};
 const upd=()=>{const t=$('#kd-tpl').value;$('#kd-help').innerHTML=help[t];if(!$('#kd-txt').dataset.ed)$('#kd-txt').value=KD_SAMPLE[t];chk()};
 const chk=()=>{const t=$('#kd-tpl').value,ks=new Set();for(const tp of kidsParse($('#kd-txt').value))for(const r of tp.rows){if(t==='song')continue;const k=keyOf(t==='count'?(r[1]||'star'):r[0]);if(k&&!assetId(k))ks.add(k)}$('#kd-miss').textContent=ks.size?'Chưa có hình: '+[...ks].join(', ')+' — nạp ảnh ở thẻ Hoạt hình (tên file trùng tên hình).':''};
 $('#kd-tpl').onchange=upd;$('#kd-txt').oninput=()=>{$('#kd-txt').dataset.ed=1;chk()};upd()}
function kidsApply(o){const k=K();if(o.music){k.music=true;k.sfx=true}}
async function kidsGo(){const o=kidsOpts(),tps=kidsParse($('#kd-txt').value);if(!tps.length){toast('Chưa có nội dung');return}let all=[];tps.forEach(tp=>all.push(...kidsScenes(tp.rows,o,tp.title)));kidsApply(o);
 const blank=$('#kd-replace').checked;P.scenes=blank?all:[...P.scenes,...all];selS=blank?0:P.scenes.length-all.length;selT=0;hideModal();commit();renderAll();seek(TL()[selS].start+.01);toast('Đã tạo '+all.length+' cảnh')}
async function kidsBatch(){const o=kidsOpts(),tps=kidsParse($('#kd-txt').value);if(!tps.length){toast('Chưa có nội dung');return}if(!('VideoEncoder' in window)){toast('Trình duyệt chưa hỗ trợ xuất MP4');return}
 const base=JSON.parse(JSON.stringify(P));exporting=true;exArm();batchStop=false;const files=[],errs=[];
 modal(`<h2>Đang làm video cho bé</h2><p id="bt-row" class="note"></p><p id="ex-st" class="note">Chuẩn bị…</p><div class="prog"><i id="ex-pg"></i></div><button class="btn" data-m="batch-stop">Dừng sau video này</button>`);
 const st=m=>{const e=$('#ex-st');if(e)e.textContent=m},pg=q=>{const e=$('#ex-pg');if(e)e.style.width=(q*100).toFixed(1)+'%'};
 try{for(let i=0;i<tps.length&&!batchStop;i++){const tp=tps[i],e=$('#bt-row');if(e)e.textContent=`Video ${i+1}/${tps.length}: ${tp.title||tp.rows[0].join(' ')}`;
   try{P={...JSON.parse(JSON.stringify(base)),scenes:kidsScenes(tp.rows,o,tp.title)};kidsApply(o);if(hasAI()){st('Đang tạo giọng đọc…');await genAll(true)}applyAutoDur();const out=await encodeVideo(st,pg),name=String(i+1).padStart(2,'0')+'-'+(slug(tp.title)||'video')+'.mp4';files.push({name,blob:out.blob});const cr=buildCredits(name);if(cr)files.push({name:name.replace(/\.mp4$/,'')+'-ghi-nguon.txt',blob:new Blob([cr],{type:'text/plain'})});
    for(const sc of P.scenes){const m=MEDIA[sc.voice.media];if(m&&m.ai&&!m.stored)delete MEDIA[sc.voice.media]}}catch(err){if(String(err&&err.message)==='cancel')break;errs.push(`Chủ đề ${i+1}: ${(err&&err.message)||err}`)}}}
 finally{P=base;exporting=false;setupPreview();renderAll()}
 if(!files.length){modal(`<h2>Không tạo được video nào</h2><p>${esc(errs.join('; ')||'Đã dừng.')}</p><button class="btn" data-m="close">Đóng</button>`);return}
 const zip=await makeZip(files),zname=`video-cho-be-${new Date().toISOString().slice(0,10)}.zip`;lastBlob=zip;lastName=zname;
 modal(`<h2>Đã làm xong ${files.filter(f=>f.name.endsWith('.mp4')).length} video</h2><p class="note">${(zip.size/1048576).toFixed(1)} MB · ${files.map(f=>esc(f.name)).join(', ')}</p>${errs.length?`<p class="note">Lỗi: ${esc(errs.join('; '))}</p>`:''}<div class="bar"><button class="btn pri" data-m="save">Tải file .zip</button><button class="btn" data-m="close">Đóng</button></div>`)}

/* ---------- kids tab ---------- */
function kidsProps(s){const k=K(),A=ASSETS(),sps=s.sprites||(s.sprites=[]);if(selSp>=sps.length)selSp=Math.max(0,sps.length-1);const sp=sps[selSp],kf=s.kfx||(s.kfx={type:'none',burst:-1});let h='';
 h+=`<div class="grp"><h3>Mẫu video cho bé</h3><div class="bar"><button class="btn pri" data-k="tpl">✨ Tạo từ mẫu (flashcard, đố vui, đếm số, bài hát)</button><button class="btn sm" data-k="auto">Tự gắn hình theo từ khoá cho mọi cảnh</button></div><p class="note">Đặt tên file ảnh đúng quy ước bên dưới rồi nạp vào thư viện.</p></div>`;
 h+=`<div class="grp"><h3>Thư viện hình (${A.length})</h3><div class="bar"><button class="btn" data-k="up">＋ Nạp ảnh PNG/JPG</button></div><label class="ck"><input type="checkbox" data-b="kd:rmWhite"${k.rmWhite?' checked':''}> Xoá nền trắng khi nạp (trừ ảnh nền bg_…)</label>
 <p class="note">Tên file là từ khoá: <b>cat.png</b>, <b>cat_talk.png</b> (miệng mở), <b>cat_blink.png</b> (nhắm mắt), <b>bg_bedroom.png</b> (ảnh nền). Bấm vào hình để thêm vào cảnh đang chọn.</p>
 <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px;max-height:260px;overflow:auto">${A.map(a=>{const m=MEDIA[a.id];return `<div style="position:relative;background:#fff2;border-radius:8px;padding:3px;text-align:center"><button class="kbtn" data-k="add" data-key="${esc(a.key)}" title="Thêm ${esc(a.key)} vào cảnh" style="all:unset;cursor:pointer;display:block">${m?`<img src="${m.el.src}" alt="" style="width:100%;height:52px;object-fit:contain">`:'<div style="height:52px">?</div>'}<small style="display:block;font-size:10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(a.key)}</small></button><button data-k="del" data-key="${esc(a.key)}" aria-label="Xoá hình ${esc(a.key)}" style="position:absolute;top:0;right:0;border:0;background:#0008;color:#fff;border-radius:6px;font-size:10px;cursor:pointer">✕</button></div>`}).join('')||'<p class="note">Chưa có hình nào.</p>'}</div></div>`;
 const keys=spriteKeys(),bgs=bgKeys();
 h+=`<div class="grp"><h3>Hình trong cảnh ${selS+1}</h3><div class="layers">${sps.map((x,i)=>`<div class="ly" data-k="sel" data-i="${i}" aria-current="${i===selSp}"><span>${esc(x.key||'(chưa chọn hình)')}${x.n>1?' ×'+x.n:''}${x.sil?' · bóng đen':''}</span></div>`).join('')||'<div class="empty">Cảnh chưa có hình</div>'}</div><div class="bar"><button class="btn sm" data-k="new">＋ Thêm hình</button>${sp?'<button class="btn sm" data-k="dup">Nhân bản</button><button class="btn sm" data-k="front">Lên trên</button><button class="btn sm" data-k="rm">Xoá</button>':''}</div>`;
 if(sp){h+=`<label class="f"><span>Hình</span><select data-b="sp:key" data-r><option value="">Chọn…</option>${keys.map(x=>`<option value="${esc(x)}"${x===sp.key?' selected':''}>${esc(x)}${assetId(x+'_talk')?' · nói':''}${assetId(x+'_blink')?' · chớp':''}</option>`).join('')}${sp.key&&!keys.includes(sp.key)?`<option selected>${esc(sp.key)} (chưa nạp)</option>`:''}</select></label>
  <div class="row">${F.rng('sp:x','Ngang',0,100,.5,'%')}${F.rng('sp:y','Dọc',0,100,.5,'%')}</div>${F.rng('sp:size','Kích thước',5,100,1,'%')}<p class="note">Kéo hình trên khung xem trước để đổi vị trí.</p>
  <div class="row">${F.sel('sp:anim','Hiệu ứng xuất hiện',SP_IN)}${F.num('sp:start','Xuất hiện ở giây',0,60,.1)}</div><div class="row">${F.sel('sp:idle','Chuyển động',SP_IDLE)}${F.sel('sp:sfx','Tiếng khi xuất hiện',KSFX)}</div>
  <div class="row">${F.num('sp:n','Số lượng (đếm)',1,20,1)}<div style="align-self:end">${F.chk('sp:flip','Lật ngang')}</div></div>
  ${F.chk('sp:talk','Mấp máy miệng khi đọc lời của cảnh')}${F.chk('sp:blink','Chớp mắt')}${F.chk('sp:sil','Bóng đen (cho câu đố)')}
  <p class="note">${sp.key?(assetId(baseKey(sp.key)+'_talk')?'Có ảnh _talk: nhân vật mở miệng theo giọng đọc.':'Chưa có ảnh '+esc(baseKey(sp.key))+'_talk.png: khi nói hình chỉ nhún nhẹ.')+' '+(assetId(baseKey(sp.key)+'_blink')?'Có ảnh _blink.':'Chưa có ảnh _blink.'):''}</p>`}
 h+=`</div>`;
 h+=`<div class="grp"><h3>Ảnh nền</h3>${bgs.length?`<label class="f"><span>Ảnh nền của cảnh</span><select data-k="bgsel"><option value="">Giữ nền hiện tại</option>${bgs.map(x=>`<option value="${x}"${s.bg.type==='media'&&s.bg.media===assetId(x)?' selected':''}>${x}</option>`).join('')}</select></label><button class="btn sm" data-k="bgall">Dùng nền này cho mọi cảnh</button>`:'<p class="note">Nạp ảnh tên bg_… (vd. bg_bedroom.png) để chọn làm nền.</p>'}</div>`;
 h+=`<div class="grp"><h3>Hiệu ứng hạt</h3><div class="row">${F.sel('kf:type','Kiểu',KFX)}${F.num('kf:burst','Bắn pháo giấy ở giây (-1 = tắt)',-1,60,.1)}</div><button class="btn sm" data-k="fxall">Dùng kiểu này cho mọi cảnh</button></div>`;
 h+=`<div class="grp"><h3>Nhạc nền vui (tự tạo, không bản quyền)</h3>${F.chk('kd:music','Bật nhạc nền tự tạo',1)}${k.music?`<div class="row">${F.sel('kd:style','Phong cách',KSTYLE)}${F.num('kd:bpm','Nhịp (bpm)',70,150,1)}</div>${F.rng('kd:mvol','Âm lượng nhạc',0,1,.05)}${F.chk('kd:duck','Tự nhỏ nhạc khi có lời đọc')}`:''}<p class="note">Giai điệu được tạo ngay trong tool nên dùng thương mại thoải mái. Nếu đã chọn file nhạc ở thẻ Âm thanh thì cả hai cùng phát.</p></div>`;
 h+=`<div class="grp"><h3>Tiếng hiệu ứng cho bé</h3>${F.chk('kd:sfx','Bật tiếng pop, boing, ding, ta-da, vỗ tay',1)}${k.sfx?F.rng('kd:svol','Âm lượng hiệu ứng',0,1,.05):''}<div class="bar">${['pop','boing','ding','sparkle','tada','clap','tick'].map(x=>`<button class="btn sm" data-k="hear" data-t="${x}">▶ ${x}</button>`).join('')}</div>
  <div class="bar"><button class="btn sm" data-k="sfx-add">＋ Thêm tiếng vào cảnh này</button></div>${(s.ksfx||[]).map((e,i)=>`<div class="row" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;align-items:end"><label class="f"><span>Tiếng</span><select data-k="sfx-type" data-i="${i}">${KSFX.slice(2).map(x=>`<option value="${x[0]}"${x[0]===e.type?' selected':''}>${x[1]}</option>`).join('')}<option value="tick"${e.type==='tick'?' selected':''}>Tích tắc</option></select></label><label class="f"><span>Ở giây</span><input type="number" data-k="sfx-t" data-i="${i}" min="0" max="120" step=".1" value="${e.t}"></label><button class="btn sm" data-k="sfx-del" data-i="${i}" aria-label="Xoá tiếng">✕</button></div>`).join('')}</div>`;
 const CUTE=[[0,'Bình thường'],[2,'Trẻ hơn một chút'],[4,'Dễ thương'],[6,'Rất dễ thương (hoạt hình)']];
 h+=`<div class="grp"><h3>Giọng dễ thương</h3>${F.sel('kd:cute','Giọng AI (mọi cảnh)',CUTE)}${P.chars.map((c,i)=>`<label class="f"><span>Nhân vật ${esc(c.name)}</span><select data-b="c${i}:cute"><option value=""${c.cute==null||c.cute===''?' selected':''}>Theo cài đặt chung</option>${CUTE.map(x=>`<option value="${x[0]}"${String(c.cute)===String(x[0])?' selected':''}>${x[1]}</option>`).join('')}</select></label>`).join('')}<p class="note">Nâng cao độ giọng AI nhưng giữ nguyên tốc độ. Đổi xong bấm “Tạo giọng đọc cho mọi cảnh” ở thẻ Âm thanh để tạo lại.</p></div>`;
 return h}
async function kidsClick(e,s){const b=e.target.closest('[data-k]');if(!b)return false;const a=b.dataset.k,sps=s.sprites||(s.sprites=[]);if(b.tagName==='SELECT'||b.tagName==='INPUT')return true;
 switch(a){
 case'tpl':kidsDialog();return true;
 case'up':{const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.multiple=true;const fs=await pick(inp);await addAssets(fs);return true}
 case'add':sps.push(newSprite({key:b.dataset.key,x:50+((sps.length*13)%30)-15,talk:!!assetId(baseKey(b.dataset.key)+'_talk')}));selSp=sps.length-1;if(b.dataset.key.startsWith('bg_')){sps.pop();setBgAsset(s,b.dataset.key)}break;
 case'del':{const key=b.dataset.key,i=ASSETS().findIndex(x=>x.key===key);if(i>=0)ASSETS().splice(i,1);break}
 case'auto':{let n=0;for(const sc of P.scenes){if(!(sc.sprites&&sc.sprites.length)&&autoSprites(sc))n++;autoBg(sc)}toast(n?'Đã gắn hình cho '+n+' cảnh':'Không tìm thấy từ khoá nào khớp tên hình');break}
 case'sel':selSp=+b.dataset.i;renderProps();return true;
 case'new':sps.push(newSprite({key:spriteKeys()[0]||''}));selSp=sps.length-1;break;
 case'dup':{const c={...JSON.parse(JSON.stringify(sps[selSp])),id:uid()};c.x=Math.min(95,c.x+10);sps.splice(selSp+1,0,c);selSp++;break}
 case'front':{const[x]=sps.splice(selSp,1);sps.push(x);selSp=sps.length-1;break}
 case'rm':sps.splice(selSp,1);selSp=Math.max(0,selSp-1);break;
 case'bgall':{const sel=document.querySelector('[data-k="bgsel"]');if(sel&&sel.value)for(const sc of P.scenes)setBgAsset(sc,sel.value);break}
 case'fxall':for(const sc of P.scenes)sc.kfx={...(sc.kfx||{burst:-1}),type:s.kfx.type};break;
 case'hear':{try{actx=actx||new AudioContext();await actx.resume();const g=actx.createGain();g.connect(actx.destination);kidSfx(actx,b.dataset.t,actx.currentTime+.02,g,K().svol||.7,[])}catch(err){}return true}
 case'sfx-add':(s.ksfx||(s.ksfx=[])).push({t:Math.round(Math.max(0,T-(TL()[selS]?.start||0))*10)/10,type:'pop'});break;
 case'sfx-del':s.ksfx.splice(+b.dataset.i,1);break;
 default:return true}
 commit();renderProps();renderScenes();dirty=true;return true}
$('#pp').addEventListener('change',e=>{const b=e.target.closest('[data-k]');if(!b||tab!=='kids')return;const s=cur();if(!s)return;const a=b.dataset.k;
 if(a==='bgsel'&&b.value){setBgAsset(s,b.value)}else if(a==='sfx-type'){s.ksfx[+b.dataset.i].type=b.value}else if(a==='sfx-t'){s.ksfx[+b.dataset.i].t=parseFloat(b.value)||0}else return;commit();renderScenes();dirty=true});

/* ---------- keyboard shortcuts ---------- */
const KEYS=[['Space / K','Phát · tạm dừng'],['J / L','Lùi · tiến 1 giây (Shift: 5 giây)'],['Home / End','Về đầu · tới cuối'],['Ctrl+Z / Ctrl+Shift+Z','Hoàn tác · làm lại'],['Ctrl+D','Nhân bản cảnh đang chọn'],['Ctrl+S','Lưu ngay'],['Mũi tên (thẻ Chữ)','Dịch lớp chữ 0,5% (Shift: 2%)'],['Delete (thẻ Chữ)','Xoá lớp chữ đang chọn'],['Alt+↑ / Alt+↓','Đổi thứ tự cảnh đang chọn trong danh sách'],['Esc','Đóng hộp thoại']];
$('#keysBtn').onclick=()=>modal(`<h2>Phím tắt</h2><div class="layers">${KEYS.map(k=>`<div class="ly" style="cursor:default"><span>${k[1]}</span><kbd>${k[0]}</kbd></div>`).join('')}</div><button class="btn" data-m="close">Đóng</button>`);
document.addEventListener('keydown',e=>{const tg=e.target.tagName;const typing=/INPUT|TEXTAREA|SELECT/.test(tg),mod=e.ctrlKey||e.metaKey,key=e.key.toLowerCase();
 if(e.key==='Escape'&&$('#modal').classList.contains('on')){if(!exporting)closeModal();return}
 if(mod&&key==='s'){e.preventDefault();clearTimeout(ht);commit();saveProjectNow();return}
 if(typing||$('#modal').classList.contains('on'))return;
 if(mod&&key==='z'){e.preventDefault();(e.shiftKey?$('#redo'):$('#undo')).click()}
 else if(mod&&key==='y'){e.preventDefault();$('#redo').click()}
 else if(mod&&key==='d'){e.preventDefault();dupScene(selS)}
 else if(mod)return;
 else if((e.code==='Space'&&!e.target.closest('button,.sc,[role=tab]'))||key==='k'){e.preventDefault();playing?pause():play()}
 else if(key==='j'||key==='l'){e.preventDefault();seek(T+(key==='j'?-1:1)*(e.shiftKey?5:1))}
 else if(e.key==='Home'){e.preventDefault();seek(0)}
 else if(e.key==='End'){e.preventDefault();seek(total())}
 else if(tab==='text'&&curT()&&/^Arrow/.test(e.key)&&!e.target.closest('.sc,[role=tab]')){e.preventDefault();const L=curT(),d=e.shiftKey?2:.5;if(e.key==='ArrowLeft')L.x=clamp(L.x-d,0,100);if(e.key==='ArrowRight')L.x=clamp(L.x+d,0,100);if(e.key==='ArrowUp')L.y=clamp(L.y-d,0,100);if(e.key==='ArrowDown')L.y=clamp(L.y+d,0,100);L.x=Math.round(L.x*10)/10;L.y=Math.round(L.y*10)/10;dirty=true;hist();for(const k of['x','y']){const el=document.querySelector(`[data-b="t:${k}"]`);if(el){el.value=L[k];const o=el.parentElement.querySelector('output');if(o)o.textContent=L[k]+'%'}}}
 else if(tab==='text'&&curT()&&(e.key==='Delete'||e.key==='Backspace')&&!e.target.closest('.sc')){e.preventDefault();cur().texts.splice(selT,1);selT=Math.max(0,selT-1);commit();renderProps();dirty=true;toast('Đã xoá lớp chữ · Ctrl+Z để hoàn tác')}});

/* ---------- interface mode & first-run welcome ---------- */
function setMode(m){UIM=m;try{localStorage.setItem('xuong-video-ui',m)}catch(e){}document.body.classList.toggle('simple',m==='simple');$('#modeBtn').setAttribute('aria-pressed',m==='pro');if(m==='simple'&&tab==='kids')tab='scene';renderTabs();renderProps();if(tab==='proj')fillProjList()}
$('#modeBtn').onclick=()=>{setMode(UIM==='simple'?'pro':'simple');toast(UIM==='simple'?'Chế độ cơ bản: ẩn bớt tuỳ chọn ít dùng':'Chế độ nâng cao: hiện mọi tuỳ chọn')};
function welcome(again){try{localStorage.setItem('xuong-video-welcomed','1')}catch(e){}modal(`<h2>${again?'Tạo video mới':'Bạn muốn làm video thế nào?'}</h2><p class="note">${again?'Chọn một cách bắt đầu. Dự án đang mở đã được tự lưu.':'Chọn một cách bắt đầu. Dự án tự lưu trong trình duyệt này; nút ⚙ Nâng cao ở trên cùng hiện thêm tuỳ chọn.'}</p><div class="welcome">
<button data-w="tpl"><i>🧩</i><b>Từ mẫu có sẵn</b><span>8 mẫu: mẹo, sản phẩm, top 5, sự kiện… có nhạc hợp mẫu.</span></button>
<button data-w="ai"><i>✨</i><b>Từ một chủ đề</b><span>Claude viết kịch bản, tool chia cảnh và gắn phụ đề.</span></button>
<button data-w="media"><i>🖼</i><b>Từ ảnh / video</b><span>Mỗi tệp thành một cảnh, rồi thêm chữ và nhạc.</span></button>
<button data-w="script"><i>📝</i><b>Dán kịch bản có sẵn</b><span>Lời dẫn, hoặc hội thoại dạng “Tên: lời thoại”.</span></button>
<button data-w="cast"><i>🎬</i><b>Hoạt hình nhân vật</b><span>Chọn nhân vật, viết lời từng người, có giọng AI và cử chỉ.</span></button>
<button data-w="kids"><i>🧸</i><b>Video học cho bé</b><span>Flashcard, đố vui, đếm số, bài hát.</span></button>
<button data-w="product"><i>🛍</i><b>Bán hàng từ ảnh sản phẩm</b><span>Ảnh sản phẩm thành video giới thiệu, cắt theo nhịp nhạc.</span></button>
<button data-w="draw"><i>✏️</i><b>Vẽ phác thảo từ ảnh</b><span>Ảnh hiện dần như đang được vẽ tay.</span></button>
<button data-w="stick"><i>🕴</i><b>Người que từ kịch bản</b><span>Phong cách vẽ tay tối giản, hợp video giải thích.</span></button></div><button class="btn" data-m="close">${again?'Huỷ':'Xem dự án mẫu trước'}</button>`);$('#dlg').classList.add('wide')}
$('#modal').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;try{localStorage.setItem('xuong-video-welcomed','1')}catch(z){}const w=b.dataset.w;
 if(w==='media'){hideModal();pick($('#fMulti')).then(fs=>{if(fs.length){P.scenes=[];addFromFiles(fs).then(()=>{if(!P.scenes.length)P.scenes=sample().scenes})}})}
 else if(['kids','cast','product','draw','stick'].includes(w))openMode(w);
 else{scriptDialog();const r=$('#sc-rep');if(r)r.checked=true;setTimeout(()=>(w==='ai'?$('#sc-kw'):$('#sc-txt'))?.focus(),80)}});

/* ---------- boot ---------- */
/* fill fields added in this version into older saved projects */
function upgrade(){for(const s of P.scenes){s.bg={vin:0,keepAudio:false,vvol:1,...CINE_DEF,...s.bg};for(const L of s.texts)if(L.chunk==null)L.chunk=3}}
document.body.classList.toggle('simple',UIM==='simple');$('#modeBtn').setAttribute('aria-pressed',UIM==='pro');
setupPreview();commit(true);renderAll();
/* ?mau=<name> opens a sample film shipped with the site (mau/<name>.zip, a full package): a link to watch and edit it */
async function openSample(name){if(!/^[\w-]+$/.test(name))return false;modal(`<h2>Đang tải phim mẫu…</h2><p class="note">${esc(name)}</p><div class="prog"><i style="width:30%"></i></div>`);
 try{const r=await fetch(`mau/${name}.zip`);if(!r.ok)throw new Error('Không tìm thấy phim mẫu '+name);const f=new File([await r.blob()],name+'.zip',{type:'application/zip'});hideModal();
  try{localStorage.setItem('xuong-video-welcomed','1')}catch(e){}await openProjectFile(f);try{history.replaceState(null,'',location.pathname)}catch(e){}return true}catch(e){hideModal();showErr('Không mở được phim mẫu',e);return false}}
(async()=>{let opened=false;const mau=new URLSearchParams(location.search).get('mau');if(mau)opened=await openSample(mau);if(!opened)try{const last=localStorage.getItem(LASTKEY);if(last&&await pdb.get('projects',last)){await openProject(last);opened=true}}catch(e){}
 if(!opened){try{const s=localStorage.getItem(KEY);if(s){const d=JSON.parse(s);if(Array.isArray(d.scenes)&&d.scenes.length){P={...sample(),...d};HS=[];HI=-1;setupPreview();commit(true);renderAll();toast('Đã khôi phục bản lưu dự phòng (không kèm ảnh/video)')}}}catch(e){}}
 if(!opened){saveSt('','Chưa lưu');let seen=false;try{seen=!!localStorage.getItem('xuong-video-welcomed')}catch(e){}if(!seen&&!$('#modal').classList.contains('on'))welcome()}})();
document.fonts.ready.then(()=>{dirty=true;drawThumbs()});
Promise.all(FONTS.slice(0,3).map(f=>document.fonts.load(`900 40px "${f[0]}"`,'Tiếng Việt'))).catch(()=>{}).finally(()=>{dirty=true;drawThumbs()});
{const used=new Set(P.scenes.flatMap(s=>s.texts.map(t=>`${t.weight} 40px "${t.font}"`)));Promise.all([...used].map(f=>document.fonts.load(f,'Tiếng Việt'))).catch(()=>{}).finally(()=>{dirty=true;drawThumbs()})}
window.addEventListener('beforeunload',e=>{if(saving||REC){e.preventDefault();e.returnValue=''}});
/* debug handle for automated tests */
window.__app={get STU(){return STU},isSub,subApplyScene,renderProps,setTab:k=>{tab=k;renderTabs();renderProps()},MOODS,mzCompose,moodMusic,RHYMES,rhCompose,rhChant,rhymeMusic,ST_HIT,ST_BUB,hitsOf:id=>hits[id],get ST3(){return ST3},stAct,stNormScript,stSprite,stSizeGuess,stSizeOf,get actx(){return actx},exportMP4,stTurn,stLag,stScrollAt,phonemize,phonemizeAll,piperInit,get P(){return P},MEDIA,total,seek,buildAudio,TL,renderAll,commit,encodeVideo,buildSubs,subCues,moveScene,makeFrameSource,seekVideo,synth,piperAddFiles,loadVisual,newScene,newText,DEPTH,cineAnalyze,cineReady,AI,aiRun,cineCam,renderFrame,mkR,setP:x=>{P=x},setView:v=>{CINE_VIEW=v},transcribe,captionScene,detectBeats,beatSync,timelineBeats,upscaleMedia,productGo,setPD:f=>{PD_FILES=f},loadAudio,saveProjectNow,memInfo:()=>({emb:Object.keys(EMB),bgRes:BG_RES.length,lru:GLX&&GLX.lru?GLX.lru.size:0,depth:Object.keys(DEPTH).length}),idbGet:k=>idb.get(k),exportFull,importFull,genAll,drawGo,drAnalyze,drStrokes,DR_ST,DR_STYLES,drReady,sketchDraw,stickGo,stickBuild,stParse,stHead,stRandomScript,ST_TEMPLATES,setStPick:v=>{ST_PICK=v},ST_PRESETS,stImportVoices,stBlocking,prepText,clParse,charFitVoice,stReactOf,scriptOf,fitVoice};
requestAnimationFrame(tick);

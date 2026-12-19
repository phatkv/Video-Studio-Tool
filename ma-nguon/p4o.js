
/* ---------- cartoon continuity between lines ----------
   Each spoken line is its own scene. Two lines in a row on the same set with no transition are one continuous shot:
   the camera glides from where it was to the new framing (wide ↔ close on the speaker) instead of jumping, and every
   character moves on from the pose it ended in instead of snapping back to standing first. */
function stPrevLink(sc){const i=P.scenes.indexOf(sc),pv=P.scenes[i-1];if(!pv||sc.bg.enter||sc.bg.title||sc.bg.ending)return null;const a=pv.bg,b=sc.bg;
 return a.type==='stick'&&b.type==='stick'&&!a.legacy&&!a.title&&!a.ending&&(a.place||'park')===(b.place||'park')&&(a.bgMedia||'')===(b.bgMedia||'')&&(!pv.trans||pv.trans.type==='none')?pv:null}
/* ---------- the camera: shots chosen like an editor would, framed on where the characters really are ----------
   (user: "zoom in, out chưa hợp lý … nói về con vịt trong bể tắm nhưng zoom ở đâu ấy": the old camera pushed in on every
   third line, on a spot guessed from the default layout, blind to at=/dy=/sc= and to what the line was about) */
/* where each cast member's face is, in picture pixels, with its radius: from the same place, size, age and act the
   drawing uses (a baby sitting in a tub sits low, a grown-up's head is high, the puppy's is near the floor) */
function stFaces(sc,W,H){const b=sc.bg,port=H>W*1.2,gy=H*(port?.84:.88),cast=b.cast||[],n=cast.length,stick=(P.chars||[]).every(c=>(c.look||'cute')==='stick'),
 FH=stick?Math.min(H*(port?.44:.6),W*.5):Math.min(H*(port?.5:.62),W*(n>=4?.47:n===3?.56:.66)),BL=stBlocking().get(sc)||null;
 const xs0=cast.map((c,i)=>W*(c.at!=null?c.at:BL&&BL[c.id]?BL[c.id][1]:stSpot(n,i))),carry=stCarryPlan(cast,xs0.slice(),sc.script||'');
 const F=cast.map((c,i)=>{const ch=(P.chars||[]).find(z=>z.id===c.id)||{},x=xs0[i],FHc=FH*(c.sc||1)*(ch.wrap?ST_NEWBORN_K:1),g=gy+(c.dy||0)*H,a=c.act||'';
  if(ch.species==='dog')return{id:c.id,x,y:g-FHc*.3,r:FHc*.15};
  const AG=ST_AGE[ch.age||(ch.adult?'adult':'kid')]||ST_AGE.kid,Hk=FHc*AG.k,L=AG.L,up=a==='lie'||a==='crawl'?AG.r*1.3:(L.th+L.sh)*(a==='sit'?.3:1)+L.tor+AG.r+.025;
  return{id:c.id,x,y:g-Hk*up,r:Hk*AG.r}});
 /* a child in someone's arms is drawn there, not at its own spot: a close shot on the baby's cry framed the empty floor
    beside Mom (user: "focus vào em bé bị chạy khung hình sang phải quá đà"); its face sits at the carrier's chest */
 carry.forEach((cr,j)=>{const by=F[cr.by],me=F[j];if(by&&me)F[j]={...me,x:by.x+cr.d*by.r*(cr.cradle?.75:.9),y:by.y+by.r*(cr.cradle?.8:.9)}});return F}
/* how many lines back this continuous shot on one set started (0 = the first line there) */
function stRunIdx(sc){let k=0,s=sc;while(k<99&&(s=stPrevLink(s)))k++;return k}
/* the shot for a line:
   wide   the first line on a set (where are we?), and again every few lines to breathe
   close  the speaker alone: short cries, babies' babble, a line said right after a two-shot of the same speaker
   two    the speaker with whoever they talk to (the last one who spoke, else the nearest)
   aim    a pointing line: the speaker and what they point at
   look   "@look x,y" in the script: what the line is about (the duck in the tub) */
function stPlan(sc){const b=sc.bg,cast=b.cast||[],sp=cast.findIndex(c=>c.id===b.who);if(b.shot&&b.shot!=='auto')return b.shot==='close'?'close':'wide';
 if(b.camAt)return'look';if(sp<0||cast.length<2)return'wide';if(cast[sp].aim)return'aim';const k=stRunIdx(sc);if(k===0)return'wide';
 const txt=stClean(sc.script||''),words=txt.split(/\s+/).filter(Boolean).length,ch=(P.chars||[]).find(z=>z.id===b.who)||{},little=['newborn','baby','toddler'].includes(ch.age||''),
  pv=stPrevLink(sc),pk=pv&&pv.bg.who===b.who?stPlan(pv):'';
 if(little||words<=3)return'close';if(pk==='two'||pk==='close'&&words>6)return pk==='two'?'close':'two';if(k%4===0)return'wide';return'two'}
/* the frame around some faces: zoom so they fit with room around them, the eyes on the upper third */
function stFit(F,W,H,zmax){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,ys=0;for(const f of F){x0=Math.min(x0,f.x-f.r*2.4);x1=Math.max(x1,f.x+f.r*2.4);y0=Math.min(y0,f.y-f.r*2.1)/* hair, a raised hand */;y1=Math.max(y1,f.y+f.r*3.4);ys+=f.y}
 const z=Math.max(1,Math.min(zmax,W/(x1-x0),H/(y1-y0))),fy=ys/F.length+(H/z)*(.5-.39);return{z,fx:(x0+x1)/2,fy}}
/* the framing at lt before any glide from the line before: the shot, then a slow drift through the line (a push in,
   every other shot a pull out) so the picture never sits dead */
function stCamBase(sc,lt,W,H){const b=sc.bg,port=H>W*1.2,Z=port?1.3:1,cast=b.cast||[],sp=cast.findIndex(c=>c.id===b.who),plan=stPlan(sc);let c={z:1,fx:W/2,fy:H/2};
 if(plan!=='wide'){const F=stFaces(sc,W,H),me=F[sp];
  if(plan==='look'){const q=b.camAt;c={z:(q.z||1.8)*Z,fx:q.x*W,fy:q.y*H}}
  else if(plan==='aim'&&me)c=stFit([me,{x:cast[sp].aim.x*W,y:cast[sp].aim.y*H,r:me.r*.5}],W,H,1.5*Z);
  else if(me){let pal=null;if(plan==='two'){const pv=P.scenes[P.scenes.indexOf(sc)-1],pi=pv&&cast.findIndex(c=>c.id===pv.bg.who);
    pal=pi>=0&&pi!==sp?F[pi]:F.filter((f,i)=>i!==sp).sort((a,b)=>Math.abs(a.x-me.x)-Math.abs(b.x-me.x))[0]}
   c=pal?stFit([me,pal],W,H,1.6*Z):stFit([me],W,H,2*Z)}}
 const e=ease(clamp(lt/Math.max(1,sc.dur))),d=.04*(stRunIdx(sc)%2?-1:1);c.z*=d>0?1+d*e:1-d*(1-e);
 c.fx=Math.min(W-W/(2*c.z),Math.max(W/(2*c.z),c.fx));c.fy=Math.min(H-H/(2*c.z),Math.max(H/(2*c.z),c.fy));return c}
/* the camera for a line. A new shot is a clean cut, as in an edited film; only a small reframe of the same shot (the
   same speaker a touch wider) glides, so nothing swims in and out on every line */
function stCam(sc,lt,W,H){const cam=stCamBase(sc,lt,W,H),pv=stPrevLink(sc);if(!pv||lt>=ST_GLIDE)return cam;const c0=stCamBase(pv,pv.dur,W,H),c1=stCamBase(sc,0,W,H);
 const dz=Math.abs(Math.log(c1.z/c0.z)),dm=Math.hypot(c1.fx-c0.fx,c1.fy-c0.fy)/W;if(dz<.02&&dm<.01||dz>.2||dm>.08)return cam;
 const k=ease(clamp(lt/ST_GLIDE));return{z:c0.z+(cam.z-c0.z)*k,fx:c0.fx+(cam.fx-c0.fx)*k,fy:c0.fy+(cam.fy-c0.fy)*k}}
const ST_GLIDE=.9;
/* ---------- the thing a line talks about, marked: a dashed ring that pops on around it with a "ting ting" ----------
   (user: "khi focus vào con vịt, quả bóng … cần ting ting và có wrap vẽ đường bao nét đứt"). The spot comes from
   "@look x,y,zoom,r" or the pointing target "@aim x,y,r"; r is its radius as a share of the picture's width. */
const ST_MARK_T=.3;
function stMark(sc){const b=sc.bg;if(!b||b.type!=='stick')return null;if(b.camAt)return{x:b.camAt.x,y:b.camAt.y,r:b.camAt.r||.045};
 /* a pointing line is ringed only when its script gives the thing's size ("@aim x,y,r"): an old @aim may be just a
    direction to point in, and a ring on empty sky would teach the wrong word */const c=(b.cast||[]).find(c=>c.id===b.who);return c&&c.aim&&c.aim.r?{x:c.aim.x,y:c.aim.y,r:c.aim.r}:null}
/* the thing's own outline, cut out of the background picture (user: "vẽ bao con vịt, quả bóng bằng nét đứt thì đẹp nhất"):
   grow from the most colourful spot near the mark over pixels of a like hue, stopping at the cartoon's ink line (a big
   step between neighbours), then trace the region round its centre. Picture-space points (shares of W and H), cached;
   null when the picture is a video or the cut-out looks wrong (too small, too big), so the ring falls back to an ellipse. */
const ST_SHAPE={};
function stHueC(d,o){const r=d[o]/255,g=d[o+1]/255,b=d[o+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),c=mx-mn;let h=0;
 if(c>0)h=mx===r?((g-b)/c+6)%6:mx===g?(b-r)/c+2:(r-g)/c+4;return[h*60,c]}
function stMarkShape(sc,m,W,H){const b=sc.bg,md=MEDIA[b.bgMedia];if(!md||!md.el||md.kind==='video')return null;
 const key=[b.bgMedia,m.x,m.y,m.r,(W/H).toFixed(3)].join('|');if(key in ST_SHAPE)return ST_SHAPE[key];let out=null;
 try{const el=md.el,mw=md.w||el.naturalWidth,mh=md.h||el.naturalHeight,s=Math.max(W/mw,H/mh),ox=(W-mw*s)/2,oy=(H-mh*s)/2,
   N=110,R=2.2*m.r*W,st=2*R/N,x0=m.x*W-R,y0=m.y*H-R,cv=document.createElement('canvas');cv.width=cv.height=N;
  const c2=cv.getContext('2d',{willReadFrequently:true});c2.drawImage(el,(x0-ox)/s,(y0-oy)/s,2*R/s,2*R/s,0,0,N,N);const d=c2.getImageData(0,0,N,N).data;
  const HC=[];for(let i=0;i<N*N;i++)HC.push(stHueC(d,i*4));
  /* seed: the most colourful cell within .7r of the mark */let sd=-1,c0=0;const rr=m.r*W*.7/st;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(Math.hypot(i-N/2,j-N/2)<rr&&HC[j*N+i][1]>c0){c0=HC[j*N+i][1];sd=j*N+i}
  if(sd<0||c0<.15)throw 0;const h0=HC[sd][0],dh=h=>{const a=Math.abs(h-h0);return Math.min(a,360-a)},like=k=>HC[k][1]>.3*c0&&dh(HC[k][0])<38;
  const M=new Uint8Array(N*N),Q=[sd];M[sd]=1;
  while(Q.length){const k=Q.pop(),i=k%N,j=(k-i)/N;for(const[a,bb]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+bb;if(u<0||v<0||u>=N||v>=N)continue;const q=v*N+u;
   if(M[q]||!like(q))continue;const e=Math.hypot(d[k*4]-d[q*4],d[k*4+1]-d[q*4+1],d[k*4+2]-d[q*4+2]);if(e<70){M[q]=1;Q.push(q)}}}
  /* close small gaps (a light rim, a highlight) with like-hued cells next to the region */
  for(let pass=0;pass<2;pass++){const A=M.slice();for(let k=0;k<N*N;k++)if(!A[k]&&like(k)){const i=k%N,j=(k-i)/N;if(A[k-1]&&i>0||A[k+1]&&i<N-1||j>0&&A[k-N]||j<N-1&&A[k+N])M[k]=1}}
  let n=0,mx=0,my=0,edge=0;for(let k=0;k<N*N;k++)if(M[k]){const i=k%N,j=(k-i)/N;n++;mx+=i;my+=j;if(i<1||j<1||i>N-2||j>N-2)edge++}
  const area=n/(Math.PI*rr*rr/.49);if(area<.25||area>3||edge>N*.3)throw 0;mx/=n;my/=n;
  /* trace: farthest region cell in each of B directions, gaps filled, smoothed, padded a little */
  const B=72,rad=new Float32Array(B);for(let k=0;k<N*N;k++)if(M[k]){const i=k%N,j=(k-i)/N,dx=i-mx,dy=j-my,a=Math.floor(((Math.atan2(dy,dx)+Math.PI*2)%(Math.PI*2))/(Math.PI*2)*B)%B,rd=Math.hypot(dx,dy)+.7;if(rd>rad[a])rad[a]=rd}
  for(let a=0;a<B;a++)if(!rad[a]){let l=1,r=1;while(!rad[(a-l+B)%B]&&l<B)l++;while(!rad[(a+r)%B]&&r<B)r++;rad[a]=(rad[(a-l+B)%B]*r+rad[(a+r)%B]*l)/(l+r)}
  const mxf=Array.from(rad,(_,a)=>Math.max(rad[(a+B-1)%B],rad[a],rad[(a+1)%B])),sm=mxf.map((_,a)=>{let t=0;for(let o=-2;o<=2;o++)t+=mxf[(a+o+B)%B];return t/5}),
   mean=sm.reduce((p,v)=>p+v,0)/B,pad=Math.max(1.5,mean*.1);
  out={cx:(x0+(mx+.5)*st)/W,cy:(y0+(my+.5)*st)/H,pts:sm.map((v,a)=>{const t=(a+.5)/B*Math.PI*2;return{x:(x0+(mx+.5+Math.cos(t)*(v+pad))*st)/W,y:(y0+(my+.5+Math.sin(t)*(v+pad))*st)/H}})}}catch(e){out=null}
 return ST_SHAPE[key]=out}
/* drawn over the scene in picture space (camera z, fx, fy): pops in with a little overshoot, the dashes march round,
   a soft glow under a white dashed line with a warm edge, so it reads on any background */
function stMarkDraw(ctx,sc,lt,W,H,z,fx,fy){const m=stMark(sc);if(!m)return;const u=lt-ST_MARK_T;if(u<0)return;
 const k=Math.min(1,u/.35),q=k-1,pop=1+2.4*q*q*q+1.4*q*q/* ease out with overshoot */,fade=Math.min(1,u/.15)*Math.min(1,Math.max(0,(sc.dur-lt)/.3)),
  sh=stMarkShape(sc,m,W,H),cx=(m.x*W-fx)*z+W/2,cy=(m.y*H-fy)*z+H/2,scx=sh?(sh.cx*W-fx)*z+W/2:cx,scy=sh?(sh.cy*H-fy)*z+H/2:cy,rx=m.r*W*z*1.18*(1.35-.35*pop)*(1+.025*Math.sin(u*5)),ry=rx*.88,lw=Math.max(3,W*.0042);
 ctx.save();ctx.globalAlpha=fade;ctx.lineCap='round';
 ctx.shadowColor='rgba(255,200,60,.85)';ctx.shadowBlur=lw*5;ctx.strokeStyle='rgba(255,160,40,.9)';ctx.lineWidth=lw*2.2;ctx.setLineDash([lw*3.2,lw*2.6]);ctx.lineDashOffset=-u*lw*14;
 ctx.beginPath();if(sh){/* the object's own outline, as a smooth closed curve through the midpoints */const k2=(1.35-.35*pop)*(1+.02*Math.sin(u*5)),
   P=sh.pts.map(p=>({x:scx+((p.x-sh.cx)*W*z)*k2,y:scy+((p.y-sh.cy)*H*z)*k2})),L=P.length,mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2}),m0=mid(P[L-1],P[0]);
  ctx.moveTo(m0.x,m0.y);for(let i=0;i<L;i++){const q=mid(P[i],P[(i+1)%L]);ctx.quadraticCurveTo(P[i].x,P[i].y,q.x,q.y)}ctx.closePath()}
 else ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;
 ctx.strokeStyle='#fff';ctx.lineWidth=lw;ctx.stroke();
 /* three little sparkles around the ring as it lands */if(u<1.2){const s=1-u/1.2;ctx.fillStyle='#fff7c2';for(let i=0;i<3;i++){const a=-.9+i*.75+u*.4,px=scx+Math.cos(a)*rx*1.25,py=scy+Math.sin(a)*ry*1.25-rx*.08,rr=lw*2.2*s*(1+.3*Math.sin(u*12+i));
  ctx.beginPath();for(let j=0;j<8;j++){const aa=j*Math.PI/4,R=j%2?rr*.35:rr;ctx.lineTo(px+Math.cos(aa)*R,py+Math.sin(aa)*R)}ctx.fill()}}
 ctx.restore()}
/* eyes that live (user: "nâng cấp chuyển động nhân vật"): a blink every 1.8..5.2 s on each character's own clock,
   now and then a double one, instead of everyone blinking like a metronome every 3.4 s */
function stHash(n){const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)}
function stBlink(t,seed){let at=.3+stHash(seed)*2.4,k=0;for(;k<200;){const nx=at+1.8+3.4*stHash(seed+(++k)*7.3);if(nx>t)break;at=nx}
 const u=t-at;return u>=0&&u<.13||stHash(seed+k*3.7+.5)<.15&&u>=.24&&u<.34}
/* where the eyes look ({x: -1..1 across, y: -1 up..1 down}): first whoever the line gives (the listener, the speaker),
   then quick saccades every .7..2.4 s: a speaker now and then looks out at the viewer (as a teacher does when naming
   a word) or glances down to find it, a listener now and then at the viewer; when a line marks a thing (the ring),
   everyone looks at it as it pops on, then back */
function stGaze(sc,lt,base,x0,W,seed,isSp){const m=stMark(sc);
 if(m&&lt>ST_MARK_T-.15&&lt<ST_MARK_T+1.8)return{x:Math.max(-1,Math.min(1,(m.x*W-x0)/W*6)),y:Math.max(-1,Math.min(1,(m.y-.42)*3))};
 let at=0,k=0;for(;k<200;){const nx=at+.7+1.7*stHash(seed*3.1+k*5.7);if(nx>lt)break;at=nx;k++}
 if(!k)return{x:base,y:0};const r=stHash(seed*1.7+k*9.1);
 if(isSp){if(r<.22)return{x:0,y:0};if(r<.3)return{x:base*.5,y:.4}}else if(r<.12)return{x:0,y:0};
 return{x:base,y:0}}
/* the pose a character ended the previous line in (null when the shot is not continuous) */
function stPrevAct(sc,id){const pv=stPrevLink(sc);if(!pv)return null;const c=(pv.bg.cast||[]).find(x=>x.id===id);if(!c)return null;let a=c.act&&c.act!=='auto'?c.act:pv.bg.who===id?'talk':'idle';
 return a==='walk'||a==='run'?(pv.bg.who===id?'talk':'idle'):a}
/* the pose each character was really drawn in on the last frame of a line (reactions, word gestures, beats, held props and
   all), so the next line in the same shot starts from exactly there: re-deriving it from the act alone missed all that, and
   arms dropped and rose again in one frame at every line change (user: "cử động tay chân vẫn chưa mượt mà"). Filled as the
   frames are drawn in order (export, playback); a jump straight into a line falls back to stPrevPose. */
const ST_END=new WeakMap();
function stEndKeep(sc,id,lt,pose){/* the latest frame drawn in the line's last second: a line can hand over before its nominal end (the title's opening circle shifts the clock) */if(lt>=sc.dur-1){let m=ST_END.get(sc);if(!m)ST_END.set(sc,m=new Map());m.set(id,pose)}return pose}
function stLinkPrev(sc){/* the line this one carries straight on from; the title shot runs into the first line on the same set (the camera treats it apart) */
 const i=P.scenes.indexOf(sc),q=P.scenes[i-1];return stPrevLink(sc)||(q&&q.bg.title&&!sc.bg.title&&q.bg.type==='stick'&&sc.bg.type==='stick'&&(q.bg.bgMedia||'')===(sc.bg.bgMedia||'')&&(q.bg.place||'park')===(sc.bg.place||'park')&&(!sc.trans||sc.trans.type==='none')/* its own trans is the circle that opens the video */?q:null)}
function stEndPose(sc,id){const pv=stLinkPrev(sc),m=pv&&ST_END.get(pv);return m&&m.get(id)||null}
/* a critically damped spring under the drawn arm angles: a motion that starts or stops at full speed (a word gesture setting
   off, a beat, a new line's act) now picks up and settles over ~.1 s instead of in one frame (user: "cử động tay chân vẫn chưa
   mượt mà"). Steady poses are untouched; carried on across lines of one shot, reset at a cut or a jump in time (scrubbing). */
const ST_LIMB=new WeakMap(),ST_LIMB_W=30;/* per line: in a transition both lines are drawn each frame */
function stSpring(sc,id,lt,pose,off){let M=ST_LIMB.get(sc);if(!M)ST_LIMB.set(sc,M=new Map());if(off||pose.crawl)return M.delete(id),pose;/* hands on the floor stay planted; claps must still meet */
 const own=M.get(id),pm=!own&&ST_LIMB.get(stLinkPrev(sc)),s=own||pm&&pm.get(id),dt=!s?-1:own?lt-s.lt:lt+1/30,K=['armL','armR'];
 if(dt===0){for(const k of K)if(pose[k]&&s.x[k])pose[k]=[s.x[k][0],s.x[k][1],...pose[k].slice(2)];return pose}
 const ok=dt>0&&dt<=.1,x={},v={},e=Math.exp(-ST_LIMB_W*dt);
 for(const k of K){const T=pose[k];if(!T)continue;x[k]=[];v[k]=[];for(const j of[0,1]){const tg=+T[j]||0,x0=ok&&s.x[k]?s.x[k][j]:tg,v0=ok&&s.v[k]?s.v[k][j]:0,d=x0-tg,c=v0+ST_LIMB_W*d;
  x[k][j]=tg+(d+c*dt)*e;v[k][j]=(v0-ST_LIMB_W*c*dt)*e}pose[k]=[x[k][0],x[k][1],...T.slice(2)]}
 M.set(id,{lt,x,v});return pose}
function stPrevPose(sc,id,fdir){const a=stPrevAct(sc,id),pv=stPrevLink(sc);return a?stPose(a,pv.dur,fdir):null}

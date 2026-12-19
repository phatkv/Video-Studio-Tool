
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
 return cast.map((c,i)=>{const ch=(P.chars||[]).find(z=>z.id===c.id)||{},x=W*(c.at!=null?c.at:BL&&BL[c.id]?BL[c.id][1]:stSpot(n,i)),FHc=FH*(c.sc||1)*(ch.wrap?ST_NEWBORN_K:1),g=gy+(c.dy||0)*H,a=c.act||'';
  if(ch.species==='dog')return{id:c.id,x,y:g-FHc*.3,r:FHc*.15};
  const AG=ST_AGE[ch.age||(ch.adult?'adult':'kid')]||ST_AGE.kid,Hk=FHc*AG.k,L=AG.L,up=a==='lie'||a==='crawl'?AG.r*1.3:(L.th+L.sh)*(a==='sit'?.3:1)+L.tor+AG.r+.025;
  return{id:c.id,x,y:g-Hk*up,r:Hk*AG.r}})}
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
/* drawn over the scene in picture space (camera z, fx, fy): pops in with a little overshoot, the dashes march round,
   a soft glow under a white dashed line with a warm edge, so it reads on any background */
function stMarkDraw(ctx,sc,lt,W,H,z,fx,fy){const m=stMark(sc);if(!m)return;const u=lt-ST_MARK_T;if(u<0)return;
 const k=Math.min(1,u/.35),q=k-1,pop=1+2.4*q*q*q+1.4*q*q/* ease out with overshoot */,fade=Math.min(1,u/.15)*Math.min(1,Math.max(0,(sc.dur-lt)/.3)),
  cx=(m.x*W-fx)*z+W/2,cy=(m.y*H-fy)*z+H/2,rx=m.r*W*z*1.18*(1.35-.35*pop)*(1+.025*Math.sin(u*5)),ry=rx*.88,lw=Math.max(3,W*.0042);
 ctx.save();ctx.globalAlpha=fade;ctx.lineCap='round';
 ctx.shadowColor='rgba(255,200,60,.85)';ctx.shadowBlur=lw*5;ctx.strokeStyle='rgba(255,160,40,.9)';ctx.lineWidth=lw*2.2;ctx.setLineDash([lw*3.2,lw*2.6]);ctx.lineDashOffset=-u*lw*14;
 ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;
 ctx.strokeStyle='#fff';ctx.lineWidth=lw;ctx.stroke();
 /* three little sparkles around the ring as it lands */if(u<1.2){const s=1-u/1.2;ctx.fillStyle='#fff7c2';for(let i=0;i<3;i++){const a=-.9+i*.75+u*.4,px=cx+Math.cos(a)*rx*1.25,py=cy+Math.sin(a)*ry*1.25-rx*.08,rr=lw*2.2*s*(1+.3*Math.sin(u*12+i));
  ctx.beginPath();for(let j=0;j<8;j++){const aa=j*Math.PI/4,R=j%2?rr*.35:rr;ctx.lineTo(px+Math.cos(aa)*R,py+Math.sin(aa)*R)}ctx.fill()}}
 ctx.restore()}
/* the pose a character ended the previous line in (null when the shot is not continuous) */
function stPrevAct(sc,id){const pv=stPrevLink(sc);if(!pv)return null;const c=(pv.bg.cast||[]).find(x=>x.id===id);if(!c)return null;let a=c.act&&c.act!=='auto'?c.act:pv.bg.who===id?'talk':'idle';
 return a==='walk'||a==='run'?(pv.bg.who===id?'talk':'idle'):a}
function stPrevPose(sc,id,fdir){const a=stPrevAct(sc,id),pv=stPrevLink(sc);return a?stPose(a,pv.dur,fdir):null}

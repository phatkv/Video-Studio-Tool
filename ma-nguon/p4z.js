/* ---------- things held in the hand: a toothbrush (act 'brush') and a spoon (act 'eat') ----------
   Drawn by the cute look after the head, so the hand and what it holds sit in front of the face:
   the brush points from the hand to the mouth, the spoon carries on along the forearm.
   o: {p: pose, hand, elbow, hc: head centre, r: head radius, H, lw, skin, ol} */
function stHeld(x,o){const{p,hand,elbow,hc,r,H,lw,skin,ol}=o;if(!p||!p.hold||!hand)return;x.save();x.lineCap='round';x.lineJoin='round';
 if(p.hold==='brush'){const m=[hc[0],hc[1]+r*.5],dx=m[0]-hand[0],dy=m[1]-hand[1],d=Math.hypot(dx,dy)||1,L=Math.min(d*.95,H*.17),ux=dx/d,uy=dy/d,e=[hand[0]+ux*L,hand[1]+uy*L];
  x.strokeStyle='#c2185b';x.lineWidth=H*.026;x.beginPath();x.moveTo(hand[0],hand[1]);x.lineTo(e[0],e[1]);x.stroke();x.strokeStyle='#ff6fa8';x.lineWidth=H*.018;x.stroke();
  /* bristles across the tip, a blob of toothpaste on them */
  x.save();x.translate(e[0],e[1]);x.rotate(Math.atan2(uy,ux));x.fillStyle='#ffffff';x.strokeStyle='#9fb6c8';x.lineWidth=Math.max(1.5,H*.004);x.beginPath();x.roundRect(-H*.035,-H*.026,H*.04,H*.022,H*.006);x.fill();x.stroke();
  x.fillStyle='#7cc4ef';x.beginPath();x.arc(-H*.016,-H*.032,H*.009,0,7);x.fill();x.restore()}
 if(p.hold==='spoon'){const dx=hand[0]-elbow[0],dy=hand[1]-elbow[1],d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,e=[hand[0]+ux*H*.07,hand[1]+uy*H*.07];
  x.strokeStyle='#90a4ae';x.lineWidth=H*.016;x.beginPath();x.moveTo(hand[0]-ux*H*.02,hand[1]-uy*H*.02);x.lineTo(e[0],e[1]);x.stroke();x.strokeStyle='#e3eaee';x.lineWidth=H*.009;x.stroke();
  x.save();x.translate(e[0]+ux*H*.022,e[1]+uy*H*.022);x.rotate(Math.atan2(uy,ux));x.fillStyle='#e3eaee';x.strokeStyle='#90a4ae';x.lineWidth=Math.max(1.5,H*.005);x.beginPath();x.ellipse(0,0,H*.028,H*.018,0,0,7);x.fill();x.stroke();
  x.fillStyle='#fff3c4';x.beginPath();x.ellipse(H*.003,0,H*.016,H*.01,0,0,7);x.fill();x.restore()}
 /* the hand again, over the handle */
 x.fillStyle=skin;x.strokeStyle=ol;x.lineWidth=Math.max(1.5,lw*.2);x.beginPath();x.ellipse(hand[0],hand[1],lw*.55,lw*.47,0,0,7);x.fill();x.stroke();x.restore()}
/* act 'hug': where a hugger stands — next to the one the line names ("Daddy! Welcome home!" → Dad), else the nearest
   other cast member; both meet halfway when both hug */
function stHugAt(cast,xs,i,x0,lt,FH,txt){let j=-1,bd=1e9;cast.forEach((o,k)=>{const dd=Math.abs(xs[k]-xs[i]);if(k!==i&&dd<bd){bd=dd;j=k}});if(j<0)return{x0,d:0};
 const said=String(txt||'');cast.forEach((o,k)=>{const nm=((P.chars||[]).find(z=>z.id===o.id)||{}).name;if(k!==i&&nm&&new RegExp('(^|[^\\p{L}])'+nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'iu').test(said))j=k});
 const d=Math.sign(xs[j]-xs[i])||1,both=cast[j].act==='hug',meet=both?(xs[i]+xs[j])/2-d*FH*.1:xs[j]-d*FH*.26,q=Math.min(1,lt/.6),e=q*q*(3-2*q);return{x0:x0+(meet-x0)*e,d}}
/* a quilt over a child lying down (drawn in the lying figure's turned frame: feet at gy, head up), from just under the chin past
   the toes, about as thick as the head, rounded over the feet, with a white folded edge; dn: which side ends up underneath
   (shaded). It fades in with the lie so the switch from standing is soft. */
function stBlanket(x,cx,gy,H,r,k,dn){if(!r||!r.head||k<.05)return;const top=r.head[1]+r.r*.92,bot=Math.max(gy+H*.05,top+r.r*4.2)/* a chibi body is shorter than its head: the quilt still reads as a whole child in bed */,w=r.r*.64,fold=r.r*.3;x.save();x.globalAlpha=Math.min(1,k*1.4);x.lineJoin='round';
 const path=()=>{x.beginPath();x.moveTo(cx-w,top);x.lineTo(cx+w,top);x.lineTo(cx+w*1.02,bot-w*.9);x.quadraticCurveTo(cx+w,bot,cx,bot);x.quadraticCurveTo(cx-w,bot,cx-w*1.02,bot-w*.9);x.closePath()};
 x.fillStyle='#f6a6c1';x.strokeStyle='#d9739a';x.lineWidth=Math.max(2,H*.008);path();x.fill();x.stroke();
 x.save();path();x.clip();x.fillStyle='rgba(255,255,255,.8)';for(let yy=top+fold*1.8,j=0;yy<bot-w*.2;yy+=w*.62,j++)for(const i of[-.5,.15,.75]){x.beginPath();x.arc(cx+(i+(j%2)*.3-.15)*w,yy,w*.09,0,7);x.fill()}
 x.fillStyle='rgba(120,30,70,.14)';x.fillRect(dn>0?cx+w*.35:cx-w*1.1,top,w*.75,bot-top);x.strokeStyle='rgba(120,30,70,.18)';x.lineWidth=Math.max(1.5,w*.05);x.beginPath();x.moveTo(cx-dn*w*.1,top+fold*2);x.quadraticCurveTo(cx+dn*w*.15,(top+bot)/2,cx-dn*w*.05,bot-w*.5);x.stroke();x.restore();
 x.fillStyle='#fff';x.strokeStyle='#e7b9c9';x.beginPath();x.roundRect(cx-w*1.06,top-fold*.35,w*2.12,fold,fold*.45);x.fill();x.stroke();x.restore()}
/* ---------- crawling and carrying a baby ---------- */
function stAgeOf(ch){return ST_AGE[ch.age||(ch.adult?'adult':'kid')]||ST_AGE.kid}
/* crawling: turn the figure forward by p.crawl degrees about its hip and drop it so hands, knees and feet rest on the floor */
function stCrawlFit(ctx,x0,gy,FH,ch,p){const AG=stAgeOf(ch),H=FH*AG.k,J=stJoints(x0,gy,H,p,H*AG.r*1.02,AG.L),R=p.crawl*DEG,c=Math.cos(R),s=Math.sin(R),hx=J.hip[0],hy=J.hip[1];
 const yOf=q=>hy+(q[0]-hx)*s+(q[1]-hy)*c;let low=-1e9;for(const q of[J.hL,J.hR,J.kL,J.kR,J.fL,J.fR])low=Math.max(low,yOf(q));
 low=Math.max(low,yOf(J.head)+H*AG.r*.98);/* a chibi head is as big as the body: it must not sink into the floor */
 ctx.translate(0,gy-low-H*.035);ctx.translate(hx,hy);ctx.rotate(R);ctx.translate(-hx,-hy)}
/* map what stCharacter returned (drawn under the extra turn M1 on top of the cast's frame M0) back into the cast's frame */
function stUnturn(r,M0,M1){if(!r)return;const T=M0.inverse().multiply(M1);if(T.isIdentity)return;const mp=q=>{const o=T.transformPoint({x:q[0],y:q[1]});return[o.x,o.y]};
 if(r.head)r.head=mp(r.head);if(r.hold)for(const k of['shL','shR','eL','hL','eR','hR'])r.hold[k]=mp(r.hold[k])}
/* who carries whom: everyone whose act is 'carry' picks up a baby or toddler, the one named in the line first, else the nearest.
   Map childIndex -> {by: carrier index, d: the side of the carrier the child sits on}. */
function stCarryPlan(cast,xs,txt){const out=new Map(),chOf=c=>P.chars.find(z=>z.id===c.id)||{},small=c=>{const ch=chOf(c);return !ch.species&&['baby','toddler'].includes(ch.age)};
 cast.forEach((c,i)=>{if(c.act!=='carry')return;let j=-1,bd=1e9;cast.forEach((o,k)=>{if(k===i||!small(o)||out.has(k))return;const nm=(chOf(o).name||'').trim(),
   named=nm&&new RegExp('(?<!\\p{L})'+nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?!\\p{L})','iu').test(txt||''),dd=Math.abs(xs[k]-xs[i])-(named?1e6:0);if(dd<bd){bd=dd;j=k}});
  if(j>=0){const d=Math.sign(xs[j]-xs[i])||1;out.set(j,{by:i,d});xs[j]=xs[i]+d}});return out}
/* the carrier faces us: the arm on the child's side d holds it up (its hips sit on that hand), the other arm crosses in front */
const stNearArm=d=>d>0?'L':'R',stHoldArm=d=>d>0?'R':'L';
function stCarrySeat(hold,d,FH,ch,p){const h=hold['h'+stHoldArm(d)],m=[h[0]-d*hold.lw*.2,h[1]-hold.lw*.2],
 AG=stAgeOf(ch),H=FH*AG.k,J=stJoints(0,0,H,p,H*AG.r*1.02,AG.L);return{x0:m[0]-J.hip[0],gy:m[1]-J.hip[1]}}
/* the crossing forearm and hand drawn again over the child, so they read as holding it */
function stCarryArm(x,hold,d){const s=stNearArm(d),lw=hold.lw,ol=stShade(hold.skin,.72);x.save();x.lineCap='round';x.lineJoin='round';
 const end=stSoftLimb(x,hold['sh'+s],hold['e'+s],hold['h'+s],lw*.86,lw*.64,hold.skin,ol,.5,1);stMitten(x,end.end,end.ang,lw*.8,hold.skin,ol,1,false);x.restore()}
/* ---------- at the table (a scene whose painted background has a foreground layer bgFg) ----------
   People stand behind the table: arms that would hang down behind it (and show as cut-off stumps at its edge,
   user: "vẫn bị cắt người nhìn thấy") rest their forearms on the tabletop instead, drawn over the table layer. */
/* where the table's back edge is: per column of the layer, the first opaque row; the edge near x is the lowest of those
   within a few percent around it (a glass or a plate stands above the edge, the cloth starts at it). Cached on the media. */
function stTableEdge(m,W,H){if(!m._edge){const el=m.el,mw=m.w||el.naturalWidth,mh=m.h||el.naturalHeight,S=160,T=Math.round(S*mh/mw),c=drC(S,T),x=c.getContext('2d',{willReadFrequently:true});
  x.drawImage(el,0,0,S,T);const d=x.getImageData(0,0,S,T).data,top=new Float32Array(S);for(let i=0;i<S;i++){let y=0;while(y<T&&d[(y*S+i)*4+3]<128)y++;top[i]=y/T}
  const r=Math.round(S*.04),edge=top.map((_,c)=>{let v=0;for(let i=Math.max(0,c-r);i<=Math.min(S-1,c+r);i++)v=Math.max(v,top[i]);return Math.min(v,1)});m._edge={top,edge,mw,mh}}
 const{top,edge,mw,mh}=m._edge,s=Math.max(W/mw,H/mh),ox=(W-mw*s)/2,oy=(H-mh*s)/2,S=top.length,cw=mw*s/S;
 const at=X=>oy+edge[Math.max(0,Math.min(S-1,Math.round((X-ox)/cw)))]*mh*s;
 /* is the stretch x0..x1 free of things standing up from the table (a glass, a pot, a vase)? If not, the hand goes behind them */
 at.clear=(x0,x1)=>{const c0=Math.max(0,Math.floor((Math.min(x0,x1)-ox)/cw)),c1=Math.min(S-1,Math.ceil((Math.max(x0,x1)-ox)/cw));let n=0,k=0;for(let c=c0;c<=c1;c++){n++;if(top[c]>=edge[c]-.012)k++}return!n||k/n>.9};return at}
/* arms at rest fold forward onto the table (both, unless the act moves them: waving, pointing, eating …), and the figure's
   height is set from that resting pose every time, so it does not bob up and down when an arm moves */
const ST_TABLE_GESTURE=['wave','point','cheer','clap','eat','think','shrug','facepalm','hug','surprise','scared','dance','jump','angry','laugh'];
function stTableRest(p,x0,gy,FH,ch,edgeY,act){const rest={...p,armL:[-10,42],armR:[10,-42]},sides=ST_TABLE_GESTURE.includes(act)?[]:['L','R'];
 for(const s of sides)p['arm'+s]=rest['arm'+s];const AG=stAgeOf(ch),H=FH*AG.k,J=stJoints(x0,gy,H,rest,H*AG.r*1.02,AG.L);
 return{sides,gy:gy+(edgeY-AG.L.fa*H*.08-J.eL[1])}}
/* the resting forearms and hands again, over the table layer */
function stTableArms(x,hold,sides,edgeAt){const lw=hold.lw,ol=stShade(hold.skin,.72);x.save();x.lineCap='round';x.lineJoin='round';
 for(const s of sides){const e=hold['e'+s],h=hold['h'+s];if(!edgeAt.clear(Math.min(e[0],h[0])-lw,Math.max(e[0],h[0])+lw))continue;const end=stSoftLimb(x,hold['sh'+s],hold['e'+s],hold['h'+s],lw*.86,lw*.64,hold.skin,ol,.5,1);stMitten(x,end.end,end.ang,lw*.8,hold.skin,ol,s==='L'?-1:1,false)}x.restore()}

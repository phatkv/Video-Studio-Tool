/* ===== Cartoon character limbs: soft, tapered arms and legs that bend smoothly at the elbow and knee
   (instead of two straight sticks meeting at a round cap), sleeves and shorts drawn over the skin, mitten hands
   with a thumb, shoes that follow the shin. ===== */
/* the limb's middle line: straight from a, a rounded corner around the joint b, straight on to c. The corner grows
   with the bend, so a bent elbow reads as an elbow, not a banana (the old single curve bowed the whole limb), and a
   sharp bend stays round. Returns dense points with their arc length, and where along it (0..1) the joint sits. */
function stLimbLine(a,b,c){const u1=[b[0]-a[0],b[1]-a[1]],u2=[c[0]-b[0],c[1]-b[1]],L1=Math.hypot(...u1)||1e-6,L2=Math.hypot(...u2)||1e-6,
  cosB=Math.max(-1,Math.min(1,(u1[0]*u2[0]+u1[1]*u2[1])/(L1*L2))),bend=Math.acos(cosB),d=Math.min(L1,L2)*Math.min(.48,.24+.3*bend/Math.PI),
  b1=[b[0]-u1[0]/L1*d,b[1]-u1[1]/L1*d],b2=[b[0]+u2[0]/L2*d,b[1]+u2[1]/L2*d],P=[];
 const line=(p,q,n,skip)=>{for(let i=skip?1:0;i<=n;i++){const t=i/n;P.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}};
 line(a,b1,6);for(let i=1;i<=10;i++){const t=i/10,v=1-t;P.push([v*v*b1[0]+2*v*t*b[0]+t*t*b2[0],v*v*b1[1]+2*v*t*b[1]+t*t*b2[1]])}line(b2,c,6,1);
 const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const tot=S[S.length-1]||1;
 return{P,S:S.map(s=>s/tot),joint:S[11]/tot/* the middle of the corner */,bend,turn:Math.sign(u1[0]*u2[1]-u1[1]*u2[0])/* +1: it bends toward the + side */}}
/* position and direction at arc fraction t along a stLimbLine */
function stLimbAt(L,t){const{P,S}=L;let i=1;while(i<S.length-1&&S[i]<t)i++;const p=P[i-1],q=P[i],k=Math.max(0,Math.min(1,(t-S[i-1])/((S[i]-S[i-1])||1)));
 return[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,q[0]-p[0],q[1]-p[1]]}
/* width along a limb, as a factor on the plain taper: a little fuller over the upper arm / thigh and the forearm /
   calf, a slight pinch at the elbow / knee, back to exactly 1 at both ends (so the hand, shoe and caps still fit) */
function stLimbBulge(t,j){if(t<=j){const s=t/(j||1);return 1+.08*sn(Math.PI*s)*(1-s*.4)-.05*Math.exp(-(((t-j)/.06)**2))}
 const s=(t-j)/((1-j)||1);return 1+.07*sn(Math.PI*Math.pow(s,.7))-.05*Math.exp(-(((t-j)/.06)**2))}
/* remove a self-crossing loop from a polyline in place (the inside edge of a tightly folded limb): the first two
   segments that cross are joined at their crossing point and everything between is dropped; the count stays the same
   (the dropped points sit on the crossing) so callers can keep pairing the two edges point by point */
function stUnloop(A){for(let i=0;i<A.length-3;i++)for(let j=A.length-2;j>i+1;j--){const p=A[i],q=A[i+1],r=A[j],t=A[j+1],d=(q[0]-p[0])*(t[1]-r[1])-(q[1]-p[1])*(t[0]-r[0]);if(Math.abs(d)<1e-9)continue;
  const u=((r[0]-p[0])*(t[1]-r[1])-(r[1]-p[1])*(t[0]-r[0]))/d,v=((r[0]-p[0])*(q[1]-p[1])-(r[1]-p[1])*(q[0]-p[0]))/d;
  if(u>=0&&u<=1&&v>=0&&v<=1){const X=[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u];for(let k=i+1;k<=j;k++)A[k]=X;return}}}
/* a limb from a (shoulder/hip) through b (elbow/knee) to c (wrist/ankle): a soft shaped tube, width w0 at the root
   narrowing to w1, rounded ends, outlined. t0..t1 draws only part of it, for a sleeve or shorts over the skin.
   (user: "hình dáng tay chân" was the weakest score: straight-taper bananas with no elbow, knee, calf or wrist) */
function stSoftLimb(x,a,b,c,w0,w1,fill,ol,t0=0,t1=1){
 const LN=stLimbLine(a,b,c),N=18,Lf=[],Rt=[];let a0=0,a1=0,e0=null,e1=null,r0=0,r1=0;
 /* on the inside of a tight bend the edge may not sit further out than the bend's own radius, else it folds over itself
    (a sharp elbow drew a crossed edge) */
 const crv=t=>{const e=.02,a=stLimbAt(LN,Math.max(0,t-e)),b=stLimbAt(LN,Math.min(1,t+e)),d=Math.atan2(b[3],b[2])-Math.atan2(a[3],a[2]),ds=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return Math.atan2(Math.sin(d),Math.cos(d))/ds};
 for(let i=0;i<=N;i++){const t=t0+(t1-t0)*i/N,[px,py,dx,dy]=stLimbAt(LN,t),l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,w=(w0+(w1-w0)*t)*stLimbBulge(t,LN.joint)/2,kc=crv(t),wi=Math.abs(kc)>1e-6?Math.min(w,.9/Math.abs(kc)):w;
  const wl=kc>0?wi:w,wr=kc<0?wi:w;Lf.push([px+nx*wl,py+ny*wl]);Rt.push([px-nx*wr,py-ny*wr]);if(i===0){a0=Math.atan2(dy,dx);e0=[px,py];r0=w}if(i===N){a1=Math.atan2(dy,dx);e1=[px,py];r1=w}}
 stUnloop(Lf);stUnloop(Rt);/* a limb folded back on itself: its inner edge would cross over, cut the loop at the crossing */
 x.beginPath();x.moveTo(Lf[0][0],Lf[0][1]);for(const q of Lf)x.lineTo(q[0],q[1]);x.arc(e1[0],e1[1],r1,a1+Math.PI/2,a1-Math.PI/2,true);
 for(let i=Rt.length-1;i>=0;i--)x.lineTo(Rt[i][0],Rt[i][1]);x.arc(e0[0],e0[1],r0,a0-Math.PI/2,a0-Math.PI*1.5,true);x.closePath();
 x.fillStyle=fill;x.fill();x.save();x.clip();x.strokeStyle='rgba(40,20,40,.13)';x.lineWidth=w0*.42;x.beginPath();Rt.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.stroke();
 /* a soft light down the other side, so the limb reads round instead of flat */x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=w0*.22;x.beginPath();Lf.forEach((q,i)=>{const r=Rt[i],k=.28;i?x.lineTo(q[0]+(r[0]-q[0])*k,q[1]+(r[1]-q[1])*k):x.moveTo(q[0]+(r[0]-q[0])*k,q[1]+(r[1]-q[1])*k)});x.stroke();
 /* a fold inside a bent elbow or knee (skin or cloth): a short curved crease that deepens with the bend */
 if(LN.bend>.45&&LN.joint>t0+.04&&LN.joint<t1-.04){const[jx,jy,dx,dy]=stLimbAt(LN,LN.joint),l=Math.hypot(dx,dy)||1,tx=dx/l,ty=dy/l,s=LN.turn,nx=-ty*s,ny=tx*s,wj=(w0+(w1-w0)*LN.joint)/2,c=Math.min(1,(LN.bend-.45)/1.2),L2=wj*(.45+.35*c),bx=jx+nx*wj*.55,by=jy+ny*wj*.55;
  x.strokeStyle=ol;x.globalAlpha=.35+.35*c;x.lineWidth=Math.max(1,w0*.07);x.lineCap='round';x.beginPath();x.moveTo(bx-tx*L2,by-ty*L2);x.quadraticCurveTo(bx-nx*wj*.18*c,by-ny*wj*.18*c,bx+tx*L2,by+ty*L2);x.stroke();x.globalAlpha=1}
 x.restore();/* the inked edge runs along the shaded side, as before the light and the fold were added */x.beginPath();Rt.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.strokeStyle=ol;x.lineWidth=Math.max(1.5,w0*.2);x.lineJoin='round';x.stroke();return{end:e1,ang:a1}}
/* a cartoon hand at the end of the forearm, pointing along it: a rounded palm, four short fingers fanned a little
   (the middle ones longest) and a thumb on the side toward the body (inward); point = the index finger stretched out.
   The fingers are drawn first, so the palm covers their roots and only soft finger tips show (user: the old round
   mitten looked like a ring, "bàn tay … xấu, chưa chân thực") */
/* curl 0..1: a relaxed hand's fingers fold in (shorter, closer together), a gesturing hand's open out */
function stMitten(x,at,ang,s,col,ol,inward,point,curl=0){const w=s*.5,L=s*.62,fl=s*.42*(1-.5*curl),fr=w*.29,lw=Math.max(1,s*.075);
 x.save();x.translate(at[0],at[1]);x.rotate(ang);x.lineCap='round';x.lineJoin='round';
 /* index next to the thumb, then middle, ring, little: each fans out a little from the palm */
 const F=[[.72,.92],[.24,1],[-.24,.94],[-.7,.74]].map(([yy,k],j)=>{const y0=inward*w*yy*.82,len=point?(j?.3:1.75)*fl:fl*k,fan=inward*yy*.14*(1-curl)+inward*.35*curl/* folded fingers bend toward the palm side */;return[L*.5,y0,L+len*cs(fan),y0+len*sn(fan),fr]}),
  T=[L*.2,inward*w*.5,L*.2+fl*.8*cs(.8),inward*(w*.5+fl*.8*sn(.8)),fr*1.1];
 const palm=()=>{x.beginPath();x.moveTo(-s*.04,-w*.62);x.bezierCurveTo(L*.45,-w*1.1,L*1.05,-w,L*1.02,0);x.bezierCurveTo(L*1.05,w,L*.45,w*1.1,-s*.04,w*.62);x.closePath()};
 const caps=(extra,c)=>{x.strokeStyle=c;for(const[x0,y0,x1,y1,r]of[...F,T]){x.lineWidth=r*2+extra;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke()}};
 /* one outline around the whole hand (drawn wide underneath), then the skin over it, so no lines cross inside */
 caps(lw*2,ol);palm();x.lineWidth=lw*2;x.strokeStyle=ol;x.stroke();caps(0,col);palm();x.fillStyle=col;x.fill();
 /* thin creases between the fingers and at the thumb's root */
 x.strokeStyle=stShade(col,.78);x.lineWidth=lw*.9;for(let j=0;j<3;j++){if(point&&j===0)continue;const a0=F[j],a1=F[j+1],my=(a0[1]+a1[1])/2,ex=Math.min(a0[2],a1[2])-fr*.35,ey=(a0[3]+a1[3])/2;
  x.beginPath();x.moveTo(L*.98,my);x.lineTo(ex,ey);x.stroke()}
 x.beginPath();x.moveTo(T[0]+fr*.4,T[1]-inward*fr*.2);x.quadraticCurveTo(L*.55,inward*w*.35,L*.7,inward*w*.55);x.stroke();x.restore()}
/* a shoe under the ankle, tilted a little with the shin and pointing outward (user: "UI nhân vật từ phần thân xuống"):
   a domed upper on a pale sole, a shine on the toe; kind 'strap' adds a Mary Jane strap and button, 'lace' two laces;
   '' (an animal's paw) stays the plain rounded shoe */
function stShoe(x,ankle,knee,s,col,ol,out,kind=''){const tilt=Math.atan2(ankle[0]-knee[0],ankle[1]-knee[1]);x.save();x.translate(ankle[0]+out*s*.25,ankle[1]+s*.12);x.rotate(-tilt*.35);
 const lw=Math.max(2,s*.2);x.lineWidth=lw;x.strokeStyle=ol;
 if(!kind){x.fillStyle=col;x.beginPath();x.ellipse(0,0,s*.64,s*.4,0,0,7);x.fill();x.stroke();
  x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(-s*.2*out,-s*.14,s*.18,s*.1,0,0,7);x.fill();x.restore();return}
 /* sole */x.fillStyle='#fbf3ea';x.beginPath();x.roundRect(-s*.7,s*.1,s*1.4,s*.24,s*.12);x.fill();x.stroke();
 /* upper: high at the toe on the outward side, lower at the heel */x.fillStyle=col;x.beginPath();x.moveTo(-s*.66,s*.16);
 x.bezierCurveTo(-s*.7,-s*.3,-s*.25+out*s*.08,-s*.42,out*s*.05,-s*.42);x.bezierCurveTo(s*.25+out*s*.08,-s*.42,s*.7,-s*.3,s*.66,s*.16);x.closePath();x.fill();x.stroke();
 x.save();x.clip();x.fillStyle='rgba(0,0,0,.1)';x.fillRect(-s*.8,s*.02,s*1.6,s*.2);x.restore();
 x.fillStyle='rgba(255,255,255,.6)';x.beginPath();x.ellipse(out*s*.28,-s*.2,s*.16,s*.08,out*.3,0,7);x.fill();
 if(kind==='strap'){x.strokeStyle=stShade(col,.72);x.lineWidth=s*.13;x.beginPath();x.moveTo(-s*.58,-s*.12);x.quadraticCurveTo(0,-s*.22,s*.58,-s*.12);x.stroke();
  x.fillStyle='#fff7d6';x.strokeStyle=ol;x.lineWidth=Math.max(1,s*.06);x.beginPath();x.arc(-out*s*.36,-s*.14,s*.08,0,7);x.fill();x.stroke()}
 else{x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=Math.max(1.5,s*.07);for(const dy of[-.24,-.08]){x.beginPath();x.moveTo(-s*.2,s*dy);x.lineTo(s*.2,s*(dy+.03));x.stroke()}}
 x.restore()}
/* 3/4 turn of a round head (radius r) by th radians: where a point dx from the middle lands, and how much it narrows there */
function stYawX(dx,r,th){const f=Math.asin(Math.max(-1,Math.min(1,dx/r)));return{x:r*sn(f+th),k:Math.max(.05,cs(f+th)/Math.max(.2,cs(f)))}}
/* set the canvas so the next feature, drawn as if facing front around px, lands at its turned place and narrows */
function stYawAt(x,px,cx,r,th){if(!th)return;const q=stYawX(px-cx,r,th);x.translate(cx+q.x,0);x.scale(q.k,1);x.translate(-px,0)}
/* how far a character on stage is turned (-1 left … 1 right): toward where it walks while moving (easing in and out),
   otherwise a little toward the one it listens or talks to (toward: -1, 0, 1) */
function stTurn(moving,lt,mdur,dir,toward){const tw=moving?Math.max(0,Math.min(1,lt/.25,(mdur-lt)/.35)):0;return dir*.9*tw+.3*toward*(1-tw)}
/* follow-through for hair, bows, skirts, ears and tails: x (-1..1, + = toward the right) trails behind while moving,
   swings past and settles after stopping ('loop' = walking along on the spot); y follows the vertical speed (+ going up) */
function stLag(mode,lt,mdur,dir,run,vy){const k=run?1:.6,y=Math.max(-1,Math.min(1,vy/1.2));let lx=0;
 if(mode==='loop')lx=-dir*k*.8;else if(dir&&lt<mdur)lx=-dir*k*Math.min(1,lt/.3);else if(dir&&lt<mdur+1.6){const u=lt-mdur;lx=-dir*k*Math.exp(-3*u)*cs(10*u)}
 return{x:lx,y}}
/* a backdrop layer slid sideways by o, repeated so the scenery seems to scroll by: every other copy is mirrored,
   so the edges always meet their own reflection and no seam shows */
function stTile(x,img,o,W,H){const j0=Math.floor(-o/W);for(let j=j0;j<=j0+1;j++){const px=Math.round(o+j*W);if(j&1){x.save();x.translate(px+W+1,0);x.scale(-1,1);x.drawImage(img,0,0,W+2,H);x.restore()}else x.drawImage(img,px-1,0,W+2,H)}}
/* a scene where the group walks along on the spot ({dir}) or null */
function stGw(s){const b=s&&s.bg;if(!b||b.type!=='stick'||b.legacy||!(b.stroll||(b.cast||[]).some(c=>c.act==='stroll')))return null;return{dir:b.strollDir||((b.cast||[]).find(c=>c.face)||{}).face||1}}
/* how far the scenery has slid (seconds of walking, signed) at time lt of scene sc: it adds up over the strolling scenes,
   so when the group stops the scenery stays where they got to instead of jumping back */
function stScrollAt(sc,lt){let s=0;for(const e of TL()){const g=stGw(e.s);if(e.s===sc)return s-(g?g.dir*lt:0);if(g)s-=g.dir*(e.end-e.start)}return s}
/* face by age: eye size (e), eye height (ey) and spacing (sp), blush strength, chin length (ch) */
const ST_FACE={baby:{e:1,ey:.3,sp:.4,blush:.42,ch:.9},toddler:{e:1,ey:.3,sp:.4,blush:.42,ch:.9},kid:{e:1,ey:.3,sp:.4,blush:.42,ch:.9},
 teen:{e:.84,ey:.28,sp:.39,blush:.3,ch:.94},adult:{e:.64,ey:.25,sp:.37,blush:.2,ch:1},elder:{e:.55,ey:.25,sp:.37,blush:.16,ch:1}};
/* an elder's face: crow's feet, soft bags under the eyes, smile lines beside the mouth, two lines on the forehead */
function stWrinkles(x,hc,r,FE,ex,cX,skin,brow,specs){x.save();x.strokeStyle=stShade(skin,.7);x.lineWidth=Math.max(1.2,r*.024);x.lineCap='round';const ey=hc[1]+r*FE.ey,ew=r*.2*FE.e,eh=r*.25*FE.e;
 for(const sg of[-1,1]){const e0=cX(sg*r*FE.sp)+ex,ox=e0+sg*(specs?r*.3:ew*1.3);for(const k of[-1,0,1]){x.beginPath();x.moveTo(ox,ey+k*eh*.4);x.lineTo(ox+sg*r*.08,ey+k*eh*.7);x.stroke()}
  x.beginPath();x.arc(e0,ey+eh*.75,ew*.75,.45,Math.PI-.45);x.stroke();
  x.beginPath();x.moveTo(cX(sg*r*.2)+ex*.5,hc[1]+r*.5);x.quadraticCurveTo(cX(sg*r*.31)+ex*.5,hc[1]+r*.64,cX(sg*r*.23)+ex*.5,hc[1]+r*.78);x.stroke()}
 if(brow)for(const k of[0,1]){const y0=hc[1]-r*(.44-k*.11);x.beginPath();x.moveTo(cX(-r*.32),y0);x.quadraticCurveTo(cX(0),y0-r*.05,cX(r*.32),y0);x.stroke()}x.restore()}
/* the grey hair a bald grandpa keeps over the ears */
function stFringe(x,hc,r,col,ol){x.fillStyle=col;x.strokeStyle=ol;x.lineWidth=Math.max(2,r*.04);for(const sg of[-1,1]){x.beginPath();x.moveTo(hc[0]+sg*r*.9,hc[1]-r*.45);
 x.quadraticCurveTo(hc[0]+sg*r*1.18,hc[1]-r*.2,hc[0]+sg*r*1.07,hc[1]+r*.2);x.quadraticCurveTo(hc[0]+sg*r*.99,hc[1]+r*.06,hc[0]+sg*r*.91,hc[1]+r*.1);x.quadraticCurveTo(hc[0]+sg*r*.99,hc[1]-r*.16,hc[0]+sg*r*.9,hc[1]-r*.45);x.closePath();x.fill();x.stroke()}}
/* an elder's upper eyelid, drooping softly over the top of the eye, with its lid line */
function stLid(x,cx,cy,ew,eh,skin,r){x.save();x.beginPath();x.ellipse(cx,cy,ew*1.12,eh*1.12,0,0,7);x.clip();x.fillStyle=skin;x.beginPath();x.moveTo(cx-ew*1.3,cy-eh*1.3);x.lineTo(cx+ew*1.3,cy-eh*1.3);x.lineTo(cx+ew*1.3,cy-eh*.3);x.quadraticCurveTo(cx,cy-eh*.58,cx-ew*1.3,cy-eh*.3);x.closePath();x.fill();x.restore();
 x.strokeStyle='#24141c';x.lineWidth=Math.max(2.5,r*.055);x.beginPath();x.moveTo(cx-ew*1.08,cy-eh*.28);x.quadraticCurveTo(cx,cy-eh*.6,cx+ew*1.08,cy-eh*.28);x.stroke()}

/* ---------- real-life heights for characters drawn from your own pictures ----------
   A picture is otherwise stretched to the full character height, so a dog or a cat stood as tall as the children.
   size: the character's choice in the Cảnh tab, or 'auto' = guessed from its name, library folder or file name
   (cún / chó, mèo, thỏ / gà… → animals of their own size) and its age (bố, mẹ, ông, bà → grown-ups). Drawn characters already
   scale by age themselves. */
const ST_SIZES=[['auto','Tự đoán theo tên'],['adult','Người lớn'],['teen','Thiếu niên'],['kid','Trẻ em'],['toddler','Em bé'],['bigpet','Thú to (chó lớn, gấu)'],['pet','Chó'],['cat','Mèo'],['tiny','Thú nhỏ (thỏ, gà, chuột)']];
const ST_SIZE_K={adult:1.18,teen:1.08,kid:1,toddler:.78,bigpet:.74,pet:.6,cat:.48,tiny:.4};
/* animal words: with their Vietnamese marks ("mèo", "thỏ") they count anywhere; written without marks — usually a file
   name like meo.png — only when the picture is shaped like an animal (as wide as it is tall), because unmarked they
   collide with people's names (Thơ → tho, Bơ → bo, Cao → cao, Miu). A picture clearly taller than wide is a standing
   person or character, never sized as a four-legged animal. */
const ST_SIZE_WORDS=[['tiny','thỏ|gà|gà con|chuột|chim|vịt|ếch|hamster|bunny|rabbit|chick|mouse|bird|duck|frog'],['bigpet','gấu|ngựa|trâu|bear|horse|cow'],
 ['cat','mèo|mèo con|kitty|cat|kitten'],['pet','cún|chó|chó con|cún con|dog|puppy|doggy|heo|lợn|pig|cáo|fox']];
const ST_SIZE_PLAIN=[['tiny','tho|ga|gacon|chuot|vit|ech'],['bigpet','gau|ngua|trau'],['cat','meo|meocon'],['pet','cun|cho|chocon|cuncon|heo|lon']];
function stSprShape(ch){const s=ST_SPR[ch.sprite],m=MEDIA[ch.sprite],w=s&&!s.then?s.w:m&&m.w,h=s&&!s.then?s.h:m&&m.h;return w&&h?h/w:0}
function stSizeGuess(ch){const shape=stSprShape(ch),tall=shape>=1.35,wide=shape>0&&shape<1.15;
 const marked=[ch.name,ch.lib,MEDIA[ch.sprite]&&MEDIA[ch.sprite].name].filter(Boolean).map(s=>String(s).replace(/\.[^.]+$/,'').replace(/[_\-.\/]+/g,' ').toLowerCase().normalize('NFC')).join(' | ');
 if(!tall){for(const[k,w]of ST_SIZE_WORDS)if(w.split('|').some(x=>stWordRe(x).test(marked)))return k;
  if(wide){const toks=marked.split(/[\s|]+/).filter(x=>/^[a-z0-9]+$/.test(x));for(const[k,w]of ST_SIZE_PLAIN)if(toks.some(x=>w.split('|').includes(x)))return k}}
 if(ch.species&&!tall)return 'pet';const a=ch.age||'';if(a==='baby'||a==='toddler')return 'toddler';if(a==='teen')return 'teen';if(a==='adult'||a==='elder'||ch.adult||ST_ADULT.test(ch.name||''))return 'adult';return 'kid'}
const stSizeOf=ch=>ST_SIZE_K[ch.size&&ch.size!=='auto'?ch.size:stSizeGuess(ch)]||1;

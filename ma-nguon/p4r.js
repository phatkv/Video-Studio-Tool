/* ===== direct manipulation on the preview: drag a character to move it, drag a corner of its box to resize it;
   drag a corner of a text box to resize the text and the round knob above it to turn it. Moves snap to the frame
   centre, the safe zone and the other things in the scene (hold Alt to place freely; Shift turns in 15° steps). ===== */
function safeBox(){const p=P.aspect==='9:16';return{l:P.w*.05,r:P.w*(p?.86:.95),t:P.h*(p?.11:.05),b:P.h*(p?.78:.95)}}
/* nearest snap of a box's edges/centre to the targets; fills SNAPL with the lines to show, returns the nudge */
function snapBox(b,others,on){SNAPL.xs=[];SNAPL.ys=[];if(!on)return{dx:0,dy:0};const S=safeBox(),th=P.w*.012,
 tx=[P.w/2,S.l,S.r,...others.flatMap(o=>[o.x,o.x+o.w/2,o.x+o.w])],ty=[P.h/2,S.t,S.b,...others.flatMap(o=>[o.y,o.y+o.h/2,o.y+o.h])],
 best=(cs,vs)=>{let m=null;for(const v of vs)for(const c of cs){const d=c-v;if(Math.abs(d)<th&&(!m||Math.abs(d)<Math.abs(m.d)))m={d,c}}return m},
 mx=best(tx,[b.x,b.x+b.w/2,b.x+b.w]),my=best(ty,[b.y,b.y+b.h/2,b.y+b.h]);if(mx)SNAPL.xs=[mx.c];if(my)SNAPL.ys=[my.c];return{dx:mx?mx.d:0,dy:my?my.d:0}}
/* boxes of everything else in the scene on screen: texts, stickers, characters */
function snapOthers(me){const s0=at(T);if(!s0||s0.b>=0)return[];const sc=P.scenes[s0.a],o=[];
 for(const L of sc.texts)if(L!==me&&hits[L.id])o.push(hits[L.id]);for(const sp of sc.sprites||[])if(sp!==me&&hits['sp:'+sp.id])o.push(hits['sp:'+sp.id]);
 for(const h of ST_HIT[sc.id]||[])if(!me||h.id!==me.id)o.push(h);return o}

const pfHalf=()=>{const r=cv.getBoundingClientRect();return 8*P.w/Math.max(1,r.width)}; // half a handle, in frame px (8 screen px)
// góc của vật to hơn khung (ngựa, bò…) được kéo vào trong khung để vẫn bấm được
const pfIn1=(v,m)=>Math.min(m-pfHalf(),Math.max(pfHalf(),v)),pfHandles=(b,knob)=>({corners:[[b.x,b.y],[b.x+b.w,b.y],[b.x,b.y+b.h],[b.x+b.w,b.y+b.h]].map(([x,y])=>b.rot?[x,y]:[pfIn1(x,P.w),pfIn1(y,P.h)]),knob:knob?[b.x+b.w/2,b.y-pfHalf()*5]:null});
const pfPt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*P.w,(e.clientY-r.top)/r.height*P.h]};
const pfNear=(x,y,p)=>p&&Math.abs(x-p[0])<pfHalf()*1.8&&Math.abs(y-p[1])<pfHalf()*1.8;

/* handles on the box being edited */
{const _ds=drawSnap;drawSnap=function(){_ds();const b=pfBox();if(!b||(PF&&PF.k==='bg'))return;const H=pfHandles(b,tab==='text'),s=pfHalf();
 cx.save();cx.setTransform(PR.scale,0,0,PR.scale,0,0);pfTurn(b);cx.lineWidth=2.5/PR.scale;cx.strokeStyle='#ff3d6e';cx.fillStyle='#fff';
 if(H.knob){cx.beginPath();cx.moveTo(b.x+b.w/2,b.y);cx.lineTo(H.knob[0],H.knob[1]);cx.stroke();cx.beginPath();cx.arc(H.knob[0],H.knob[1],s*1.1,0,7);cx.fill();cx.stroke()}
 for(const[px,py]of H.corners){cx.beginPath();cx.rect(px-s,py-s,s*2,s*2);cx.fill();cx.stroke()}cx.restore()}}

let MANIP=null;
cv.addEventListener('pointerdown',e=>{if(typeof CINE_BRUSH!=='undefined'&&CINE_BRUSH)return;const s0=at(T);if(!s0||s0.b>=0)return;const sc=P.scenes[s0.a],[x,y]=pfPt(e),b=pfBox();MANIP=null;
 if(b&&!(PF&&PF.k==='bg')){const H=pfHandles(b,tab==='text'),[lx,ly]=hitLocal(b,x,y),pfNear=(_x,_y,p)=>p&&Math.abs(lx-p[0])<pfHalf()*1.8&&Math.abs(ly-p[1])<pfHalf()*1.8;
  if(tab==='text'){const L=curT(),h=L&&hits[L.id];if(h){if(pfNear(x,y,H.knob))MANIP={k:'rot',L,cx:h.cx,cy:h.cy};else if(H.corners.some(p=>pfNear(x,y,p)))MANIP={k:'tsize',L,cx:h.cx,cy:h.cy,d0:Math.hypot(x-h.cx,y-h.cy),s0:L.size}}}
  else if(PF&&PF.k==='char'){const c=(sc.bg.cast||[]).find(z=>z.id===PF.id),fx=b.x+b.w/2,fy=b.y+b.h;if(c&&H.corners.some(p=>pfNear(x,y,p)))MANIP={k:'csize',c,fx,fy,d0:Math.hypot(x-fx,y-fy),s0:c.sc||1}}}
 if(!MANIP&&sc.bg.type==='stick'&&!(tab==='scene'&&sc.bg.cine==='path')&&!sc.texts.some(L=>pfIn(hits[L.id],x,y))&&!(sc.sprites||[]).some(sp=>pfIn(hits['sp:'+sp.id],x,y))&&!pfIn(ST_BUB[sc.id],x,y)){
  const Hs=ST_HIT[sc.id]||[];for(let i=Hs.length-1;i>=0;i--)if(pfIn(Hs[i],x,y)){const c=(sc.bg.cast||[])[Hs[i].i];if(c)MANIP={k:'cmove',c,x,y,dx0:c.dx||0,dy0:c.dy||0,z:Hs[i].z||1,h0:{...Hs[i]}};break}}
 if(!MANIP)return;e.stopImmediatePropagation();e.preventDefault();if(playing)pause();cv.setPointerCapture(e.pointerId);MANIP.x=x;MANIP.y=y;MANIP.moved=false;
 if(MANIP.c&&!(PF&&PF.k==='char'&&PF.id===MANIP.c.id&&selS===s0.a&&tab==='scene')){PF={k:'char',sc:sc.id,id:MANIP.c.id};selS=s0.a;selT=0;tab='scene';renderScenes();renderProps()}},{capture:true});
cv.addEventListener('pointermove',e=>{const M=MANIP;if(!M)return;const[x,y]=pfPt(e);if(!M.moved&&Math.hypot(x-M.x,y-M.y)<P.w*.004)return;M.moved=true;
 if(M.k==='cmove'){let ddx=x-M.x,ddy=y-M.y;const sn=snapBox({x:M.h0.x+ddx,y:M.h0.y+ddy,w:M.h0.w,h:M.h0.h},snapOthers(M.c),!e.altKey);ddx+=sn.dx;ddy+=sn.dy;
  M.c.dx=Math.round((M.dx0+ddx/M.z/P.w)*1000)/1000;M.c.dy=Math.round(clamp(M.dy0+ddy/M.z/P.h,-.3,.12)*1000)/1000}
 else if(M.k==='csize')M.c.sc=Math.round(clamp(M.s0*Math.hypot(x-M.fx,y-M.fy)/Math.max(1,M.d0),.35,2.5)*100)/100;
 else if(M.k==='tsize')M.L.size=Math.round(clamp(M.s0*Math.hypot(x-M.cx,y-M.cy)/Math.max(1,M.d0),12,400));
 else if(M.k==='rot'){let a=Math.atan2(y-M.cy,x-M.cx)*180/Math.PI+90;if(a>180)a-=360;const st=e.shiftKey?15:45,r=Math.round(a/st)*st;if(e.shiftKey||Math.abs(a-r)<5)a=r;M.L.rot=Math.round(a)}
 dirty=true});
cv.addEventListener('pointerup',()=>{const M=MANIP;if(!M)return;MANIP=null;SNAPL.xs=[];SNAPL.ys=[];dirty=true;if(M.moved){commit();drawThumbs(selS);renderProps();if(M.c){const sc=P.scenes.find(s=>s.bg&&(s.bg.cast||[]).includes(M.c));if(sc)mvAfterChar(sc,M.c,M.k==='cmove'?M.dx0:M.c.dx,M.k==='cmove'?M.dy0:M.c.dy,M.k==='csize'?M.s0:M.c.sc||1)}}});
/* cursors: resize on corners, turn on the knob, move on a character */
cv.addEventListener('pointermove',e=>{if(e.buttons)return;const[x,y]=pfPt(e),b=pfBox();let c='';
 if(b&&!(PF&&PF.k==='bg')){const H=pfHandles(b,tab==='text'),[lx,ly]=hitLocal(b,x,y),pfNear=(_x,_y,p)=>p&&Math.abs(lx-p[0])<pfHalf()*1.8&&Math.abs(ly-p[1])<pfHalf()*1.8;if(pfNear(x,y,H.knob))c='grab';else{const k=H.corners.findIndex(p=>pfNear(x,y,p));if(k>=0)c=k===0||k===3?'nwse-resize':'nesw-resize'}}
 if(!c){const s0=at(T);if(s0&&s0.b<0){const sc=P.scenes[s0.a];if(sc.bg.type==='stick'&&!sc.texts.some(L=>pfIn(hits[L.id],x,y))&&(ST_HIT[sc.id]||[]).some(h=>pfIn(h,x,y)))c='move'}}
 if(c)cv.style.cursor=c});

/* panel: place and size of the clicked character in this scene */
{const _lg=pfLineGrp;pfLineGrp=function(s){const c=(s.bg.cast||[]).find(z=>z.id===PF.id),set=c&&(c.dx||c.dy||(c.sc&&c.sc!==1));
 return _lg(s)+`<div class="grp" data-pf="char"><h3>📐 Vị trí & cỡ trong cảnh</h3><p class="note">Kéo nhân vật trên khung để dời chỗ, kéo ô vuông ở góc để to / nhỏ (giữ Alt để không bám đường gióng). Cỡ hiện tại: <b>${Math.round((c&&c.sc||1)*100)}%</b>.</p><div class="bar">${set?'<button class="btn sm" data-act="st-pos-reset">↺ Về chỗ & cỡ tự động</button>':''}${P.scenes.length>1?'<button class="btn sm" data-act="st-pos-all">Dùng chỗ & cỡ này cho mọi cảnh</button>':''}</div></div>`}}
$('#pp').addEventListener('click',e=>{const a=e.target.closest('[data-act="st-pos-reset"],[data-act="st-pos-all"]');if(!a||!PF)return;e.stopImmediatePropagation();const s=cur(),c=(s.bg.cast||[]).find(z=>z.id===PF.id);if(!c)return;
 if(a.dataset.act==='st-pos-reset'){delete c.dx;delete c.dy;delete c.sc}
 else{let n=0;for(const x of P.scenes){const d=x!==s&&(x.bg.cast||[]).find(z=>z.id===c.id);if(d){d.dx=c.dx;d.dy=c.dy;d.sc=c.sc;n++}}toast(n?'Đã dùng chỗ & cỡ này ở '+n+' cảnh khác':'Nhân vật không có ở cảnh khác')}
 commit();dirty=true;drawThumbs(selS);renderProps()},true);

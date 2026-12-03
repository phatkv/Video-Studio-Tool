/* ===== click-to-focus panel: click a character in the preview and the panel shows only that character's settings;
   click the background and it shows only the background's. Text and sticker clicks are handled in p2.js. ===== */
let PF=null; // {k:'char'|'bg', sc:scene id, id?:character id}
const pfIn=(h,x,y)=>h&&x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h;
function pfName(){if(!PF)return'';if(PF.k==='bg')return'Nền & bối cảnh';const ch=P.chars.find(c=>c.id===PF.id);return ch?ch.name:'Nhân vật'}

/* the scene tab after a focus click: keep only the groups for what was clicked, opened, with a way back */
function pfApply(){const s=cur(),pp=$('#pp');
 if(PF&&(tab!=='scene'||!s||s.id!==PF.sc||(PF.k==='char'&&!(s.bg.cast||[]).some(c=>c.id===PF.id))))PF=null;
 if(!PF)return;
 pp.querySelectorAll(':scope>.grp').forEach(g=>{const on=(g.dataset.pf||'').split(' ').includes(PF.k);g.hidden=!on;if(on){g.classList.remove('fold');const h=g.querySelector(':scope>h3');if(h)h.setAttribute('aria-expanded','true')}});
 if(PF.k==='char')pp.querySelectorAll('[data-pfc]').forEach(e=>{e.hidden=e.dataset.pfc!==PF.id});
 pp.querySelectorAll(':scope>.grp[data-pf~="char"]').forEach(g=>{if(PF.k==='char'&&g.querySelector('[data-pfc]')&&!g.querySelector(`[data-pfc="${CSS.escape(PF.id)}"]`))g.hidden=true});
 pp.querySelectorAll(':scope>.grp[data-pfl]').forEach(g=>pp.append(g)); // shared bits (bubbles) after the character's own
 pp.insertAdjacentHTML('afterbegin',`<div class="pf-bar" role="status">🎯 Đang chỉnh: <b>${esc(pfName())}</b><button class="btn sm" data-act="pf-x">Hiện mọi cài đặt</button></div>`)}
{const _rp=renderProps;renderProps=function(){_rp();pfApply();dirty=true}}
$('#tabs').addEventListener('click',e=>{if(e.target.closest('[data-tab]'))PF=null},true);
$('#pp').addEventListener('click',e=>{if(e.target.closest('[data-act="pf-x"]')){e.stopImmediatePropagation();PF=null;renderProps()}},true);

/* what is under a point of the preview: a character of a cartoon scene, else the background */
function pfPick(sc,x,y){if(sc.texts.some(L=>pfIn(hits[L.id],x,y))||(sc.sprites||[]).some(sp=>pfIn(hits['sp:'+sp.id],x,y)))return null;
 if(sc.bg.type==='stick'){const H=ST_HIT[sc.id]||[];for(let i=H.length-1;i>=0;i--)if(pfIn(H[i],x,y))return{k:'char',sc:sc.id,id:H[i].id}}
 return{k:'bg',sc:sc.id}}
cv.addEventListener('pointerdown',e=>{const s0=at(T);if(!s0||s0.b>=0)return;const sc=P.scenes[s0.a];if(tab==='scene'&&sc.bg.cine==='path'&&s0.a===selS)return;
 const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*P.w,y=(e.clientY-r.top)/r.height*P.h,f=pfPick(sc,x,y);if(!f)return;
 if(playing)pause();PF=f;selS=s0.a;selT=0;tab='scene';dirty=true;renderScenes();renderProps()});
/* a hand cursor over things that can be clicked to focus */
cv.addEventListener('pointermove',e=>{if(e.buttons)return;const s0=at(T);let c='';if(s0&&s0.b<0){const sc=P.scenes[s0.a],r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*P.w,y=(e.clientY-r.top)/r.height*P.h;
 if(sc.texts.some(L=>pfIn(hits[L.id],x,y))||(sc.bg.type==='stick'&&(ST_HIT[sc.id]||[]).some(h=>pfIn(h,x,y))))c='pointer'}if(cv.style.cursor!==c)cv.style.cursor=c});
/* a dashed outline around the character being edited (preview only, paused) */
/* the box being edited: the clicked character, or the selected text layer in the Chữ tab (paused only) */
function pfBox(){const s0=at(T);if(playing||!s0||s0.b>=0)return null;const sc=P.scenes[s0.a];
 if(PF&&PF.k==='char'&&sc.id===PF.sc)return (ST_HIT[PF.sc]||[]).find(z=>z.id===PF.id)||null;
 if(tab==='text'&&s0.a===selS){const L=curT();const h=L&&hits[L.id];if(h)return{x:h.x-12,y:h.y-10,w:h.w+24,h:h.h+20}}return null}
{const _ds=drawSnap;drawSnap=function(){_ds();const h=pfBox();if(!h)return;
 cx.save();cx.setTransform(PR.scale,0,0,PR.scale,0,0);cx.strokeStyle='#ff3d6e';cx.lineWidth=4/PR.scale;cx.setLineDash([16/PR.scale,10/PR.scale]);cx.beginPath();cx.roundRect(h.x,h.y,h.w,h.h,20);cx.stroke();cx.restore()}}

/* ===== click-to-focus panel: click a character in the preview and the panel shows only that character's settings;
   click the background and it shows only the background's. Text and sticker clicks are handled in p2.js. ===== */
let PF=null; // {k:'char'|'bg', sc:scene id, id?:character id}
const pfIn=hitIn;
function pfName(){if(!PF)return'';if(PF.k==='bg')return'Nền & bối cảnh';const ch=P.chars.find(c=>c.id===PF.id);return ch?ch.name:'Nhân vật'}

/* the scene tab after a focus click: keep only the groups for what was clicked, opened, with a way back */
function pfApply(){const s=cur(),pp=$('#pp');
 if(PF&&((tab!=='scene'&&!(tab==='audio'&&PF.k==='char'))||!s||s.id!==PF.sc||(PF.k==='char'&&!(s.bg.cast||[]).some(c=>c.id===PF.id))))PF=null;
 if(!PF)return;
 /* thẻ Âm thanh: chỉ giọng của nhân vật đang chỉnh — ẩn giọng chung của cả video và giọng của người khác */
 if(tab==='audio'){pp.querySelectorAll(':scope>.grp[data-pfvo]').forEach(g=>g.hidden=true);pp.querySelectorAll('.chr[data-pfc]').forEach(e=>e.hidden=e.dataset.pfc!==PF.id);
  const g=pp.querySelector('.chr[data-pfc]');if(g)pp.prepend(g.closest('.grp'));
  pp.insertAdjacentHTML('afterbegin',`<div class="pf-bar" role="status">🎯 Đang chỉnh giọng: <b>${esc(pfName())}</b> (chỉ người này)<button class="btn sm" data-act="pf-x">Hiện mọi cài đặt</button></div>`);return}
 pp.querySelectorAll(':scope>.grp').forEach(g=>{const on=(g.dataset.pf||'').split(' ').includes(PF.k);g.hidden=!on;if(on){g.classList.remove('fold');const h=g.querySelector(':scope>h3');if(h)h.setAttribute('aria-expanded','true')}});
 if(PF.k==='char')pp.querySelectorAll('[data-pfc]').forEach(e=>{e.hidden=e.dataset.pfc!==PF.id});
 pp.querySelectorAll(':scope>.grp[data-pf~="char"]').forEach(g=>{if(PF.k==='char'&&g.querySelector('[data-pfc]')&&!g.querySelector(`[data-pfc="${CSS.escape(PF.id)}"]`))g.hidden=true});
 pp.querySelectorAll(':scope>.grp[data-pfl]').forEach(g=>pp.append(g)); // shared bits (bubbles) after the character's own
 pp.insertAdjacentHTML('afterbegin',`<div class="pf-bar" role="status">🎯 Đang chỉnh: <b>${esc(pfName())}</b><button class="btn sm" data-act="pf-x">Hiện mọi cài đặt</button></div>`)}
{const _rp=renderProps;renderProps=function(){_rp();pfApply();dirty=true}}
$('#tabs').addEventListener('click',e=>{const t=e.target.closest('[data-tab]');if(t&&!(PF&&PF.k==='char'&&['scene','audio'].includes(t.dataset.tab)))PF=null},true); // giữ nhân vật đang chỉnh khi sang thẻ Âm thanh (giọng riêng)
$('#pp').addEventListener('click',e=>{if(e.target.closest('[data-act="pf-x"]')){e.stopImmediatePropagation();PF=null;renderProps()}},true);

/* what is under a point of the preview: a character of a cartoon scene, else the background */
function pfPick(sc,x,y){if(sc.texts.some(L=>pfIn(hits[L.id],x,y))||(sc.sprites||[]).some(sp=>pfIn(hits['sp:'+sp.id],x,y)))return null;
 if(sc.bg.type==='stick'&&sc.bg.who&&pfIn(ST_BUB[sc.id],x,y))return{k:'char',sc:sc.id,id:sc.bg.who}; // the bubble belongs to the speaker
 if(sc.bg.type==='stick'){const H=ST_HIT[sc.id]||[];for(let i=H.length-1;i>=0;i--)if(pfIn(H[i],x,y))return{k:'char',sc:sc.id,id:H[i].id}}
 return{k:'bg',sc:sc.id}}
cv.addEventListener('pointerdown',e=>{const s0=at(T);if(!s0||s0.b>=0)return;const sc=P.scenes[s0.a];if(tab==='scene'&&sc.bg.cine==='path'&&s0.a===selS)return;
 const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*P.w,y=(e.clientY-r.top)/r.height*P.h,f=pfPick(sc,x,y);if(!f)return;
 if(playing)pause();PF=f;selS=s0.a;selT=0;tab='scene';dirty=true;renderScenes();renderProps()});
/* a hand cursor over things that can be clicked to focus */
cv.addEventListener('pointermove',e=>{if(e.buttons)return;const s0=at(T);let c='';if(s0&&s0.b<0){const sc=P.scenes[s0.a],r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*P.w,y=(e.clientY-r.top)/r.height*P.h;
 if(sc.texts.some(L=>pfIn(hits[L.id],x,y))||(sc.bg.type==='stick'&&(ST_HIT[sc.id]||[]).some(h=>pfIn(h,x,y))))c='pointer'}if(cv.style.cursor!==c)cv.style.cursor=c});
/* a dashed outline around the character being edited (preview only, paused) */
/* draw in a turned box's own frame (turned text) */
const pfTurn=b=>{if(b&&b.rot){cx.translate(b.cx,b.cy);cx.rotate(b.rot*Math.PI/180);cx.translate(-b.cx,-b.cy)}};
/* the box being edited: the clicked character, or the selected text layer in the Chữ tab (paused only) */
function pfBox(){const s0=at(T);if(playing||!s0||s0.b>=0)return null;const sc=P.scenes[s0.a];
 if(PF&&PF.k==='char'&&sc.id===PF.sc)return (ST_HIT[PF.sc]||[]).find(z=>z.id===PF.id)||null;
 if(PF&&PF.k==='bg'&&sc.id===PF.sc)return{x:8,y:8,w:P.w-16,h:P.h-16};
 if(tab==='text'&&s0.a===selS){const L=curT();const h=L&&hits[L.id];if(h)return{x:h.x-12,y:h.y-10,w:h.w+24,h:h.h+20,cx:h.cx,cy:h.cy,rot:h.rot}}return null}
{const _ds=drawSnap;drawSnap=function(){_ds();const h=pfBox();if(!h)return;
 cx.save();cx.setTransform(PR.scale,0,0,PR.scale,0,0);pfTurn(h);cx.strokeStyle='#ff3d6e';cx.lineWidth=4/PR.scale;cx.setLineDash([16/PR.scale,10/PR.scale]);cx.beginPath();cx.roundRect(h.x,h.y,h.w,h.h,20);cx.stroke();cx.restore()}}

/* ---- edit words where they are: the line of the clicked character in the panel, and double-click on the frame ---- */
function pfLineGrp(s){const ch=P.chars.find(c=>c.id===PF.id),sp=s.speaker===PF.id||s.bg.who===PF.id;
 return `<div class="grp" data-pf="char"><h3>✏️ Lời thoại của cảnh</h3><label class="f"><span>Người nói</span><select data-b="s:speaker" data-r><option value="">Người dẫn</option>${P.chars.map(c=>`<option value="${esc(c.id)}"${s.speaker===c.id?' selected':''}>${esc(c.name)}</option>`).join('')}</select></label>
 ${F.txt('s:script','Lời thoại (hiện trong bong bóng)')}${sp?'':`<button class="btn sm" data-act="pf-say">🗣 Cho ${esc(ch?ch.name:'nhân vật này')} nói câu này</button>`}<p class="note">Mẹo: chạm vào chữ, hoặc nhấp đúp vào bong bóng trên khung, để sửa ngay tại chỗ.</p></div>`}
{const _pa=pfApply;pfApply=function(){_pa();if(!PF||PF.k!=='char'||tab!=='scene')return;const s=cur(),g=$('#pp>.grp:not([hidden])');if(s&&g)g.insertAdjacentHTML('beforebegin',pfLineGrp(s))}}
$('#pp').addEventListener('click',e=>{if(!e.target.closest('[data-act="pf-say"]')||!PF)return;e.stopImmediatePropagation();const s=cur();s.speaker=PF.id;s.bg.who=PF.id;commit();dirty=true;drawThumbs(selS);renderProps()},true);

/* a text box laid over the frame; Enter saves (Shift+Enter: new line), Esc cancels */
function pfEdit(box,value,save){const r=cv.getBoundingClientRect(),k=r.width/P.w,ta=document.createElement('textarea');ta.className='pf-edit';ta.value=value;
 const w=Math.max(box.w*k,180),h=Math.max(box.h*k,48);Object.assign(ta.style,{left:Math.max(4,r.left+(box.x+box.w/2)*k-w/2)+'px',top:Math.max(4,r.top+box.y*k)+'px',width:w+'px',height:h+'px'});
 let done=false;const end=ok=>{if(done)return;done=true;if(ok&&ta.value!==value){save(ta.value);commit();dirty=true;renderAll()}ta.remove()};
 ta.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();end(false)}else if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();end(true)}});
 ta.addEventListener('blur',()=>end(true));document.body.append(ta);ta.focus();ta.select()}
cv.addEventListener('dblclick',e=>{const s0=at(T);if(!s0||s0.b>=0)return;const sc=P.scenes[s0.a],r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*P.w,y=(e.clientY-r.top)/r.height*P.h;if(playing)pause();
 for(let k=sc.texts.length-1;k>=0;k--){const L=sc.texts[k],h=hits[L.id];if(pfIn(h,x,y)){pfEdit(h,L.text,v=>{L.text=v});return}}
 const bub=ST_BUB[sc.id],ch=sc.bg.type==='stick'&&(ST_HIT[sc.id]||[]).find(h=>pfIn(h,x,y));
 if(pfIn(bub,x,y)||(ch&&(ch.id===sc.speaker||ch.id===sc.bg.who))){pfEdit(bub||ch,sc.script||'',v=>{sc.script=v});return}});
/* one tap on a text layer (no drag) opens the same box: on phones a double tap is unreliable.
   Opened on 'click', after the touch's late mouse events, so they do not blur the new box at once. */
{let tap=null;
 cv.addEventListener('pointerdown',e=>{tap=null;const s0=at(T);if(!s0||s0.b>=0)return;const sc=P.scenes[s0.a],r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*P.w,y=(e.clientY-r.top)/r.height*P.h;
  for(let k=sc.texts.length-1;k>=0;k--){const L=sc.texts[k];if(pfIn(hits[L.id],x,y)){tap={L,cx:e.clientX,cy:e.clientY,ox:L.x,oy:L.y,size:L.size,rot:L.rot};return}}});
 cv.addEventListener('click',e=>{const t=tap;tap=null;if(!t||document.querySelector('.pf-edit'))return;const L=t.L,h=hits[L.id];
  if(!h||Math.hypot(e.clientX-t.cx,e.clientY-t.cy)>8||L.x!==t.ox||L.y!==t.oy||L.size!==t.size||L.rot!==t.rot)return; // it was a drag, not a tap
  pfEdit(h,L.text,v=>{L.text=v})})}

/* background focus: changing the picture is the first thing offered */
function pfBgGrp(s){const b=s.bg,stick=b.type==='stick',has=stick?b.place==='media'&&b.bgMedia:b.type==='media'&&b.media,m=MEDIA[stick?b.bgMedia:b.media];
 return `<div class="grp" data-pf="bg"><h3>🖼 Đổi nền</h3>${has&&m?`<p class="note">Đang dùng: ${esc(m.name||'ảnh / video của bạn')}</p>`:''}<div class="bar"><button class="btn pri sm" data-act="${stick?'st-bgm':'media'}">🖼 ${has?'Đổi ảnh / video nền khác…':'Chọn ảnh / video làm nền…'}</button>${P.scenes.length>1?'<button class="btn sm" data-act="bg-all">Dùng nền này cho mọi cảnh</button>':''}</div>
 ${stick?'<p class="note">Hoặc chọn bối cảnh vẽ sẵn ở ô <b>Bối cảnh</b> bên dưới.</p>':'<p class="note">Hoặc đổi <b>Loại nền</b> (chuyển sắc, màu trơn) bên dưới.</p>'}</div>`}
{const _pa=pfApply;pfApply=function(){_pa();if(!PF||PF.k!=='bg')return;const s=cur(),g=$('#pp>.grp:not([hidden])');if(s&&g)g.insertAdjacentHTML('beforebegin',pfBgGrp(s))}}

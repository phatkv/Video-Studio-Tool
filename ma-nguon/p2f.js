/* ===== editor chrome: one SVG icon set, waveforms on the voice and music rows, mute and lock per row,
   split the scene at the playhead (S), several scenes selected at once (Shift/Ctrl+click) ===== */
const ICO={undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',redo:'<path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
 keys:'<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',frame:'<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><rect x="7" y="7" width="10" height="10" rx="1"/>',
 full:'<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',cut:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
 type:'<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4"/>',bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
 music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',vol:'<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
 mute:'<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>',lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',unlock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.9-1"/>',
 help:'<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>'};
const ico=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICO[n]||''}</svg>`;
/* header and transport: icons in place of emoji; undo / redo / shortcuts as compact icon buttons */
for(const[id,n,txt]of[['modeBtn','gear',' Nâng cao'],['undo','undo',''],['redo','redo',''],['keysBtn','keys',''],['hdrScript','spark',' Tạo video mới'],['bGuides','frame',' Vùng an toàn'],['bFull','full',' Toàn màn hình']]){const b=$('#'+id);if(b){b.innerHTML=ico(n)+(txt?`<span class="hide-s">${txt}</span>`:'');if(!txt)b.classList.add('ib')}}
{const z=$('.tlzoom');if(z)z.insertAdjacentHTML('beforebegin',`<button class="btn sm" id="tlSplit" title="Cắt cảnh tại đầu đọc (phím S)">${ico('cut')}<span class="hide-s"> Cắt</span></button>`)}

/* ---- rows: mute / lock, waveforms ---- */
const trkOn=k=>!!(P.trk&&P.trk[k]),trkMuted=k=>trkOn('m_'+k),trkLocked=k=>trkOn('l_'+k);
TRK_ROWS.forEach(r=>{r[2]={text:'type',voice:'mic',sfx:'bell',music:'music'}[r[0]]});
const WF={}; // waveform picture per audio media id
function wfURL(id){if(WF[id])return WF[id];const m=MEDIA[id];if(!m||!m.buf)return'';const d=m.buf.getChannelData(0),n=400,step=Math.max(1,Math.floor(d.length/n)),c=document.createElement('canvas');c.width=n;c.height=32;const x=c.getContext('2d'),pk=[];let mx=0;
 for(let i=0;i<n;i++){let p=0;for(let j=i*step,e=Math.min(d.length,j+step);j<e;j+=8){const v=Math.abs(d[j]);if(v>p)p=v}pk.push(p);if(p>mx)mx=p}
 x.fillStyle='rgba(255,255,255,.5)';pk.forEach((p,i)=>{const h=Math.max(1,p/(mx||1)*30);x.fillRect(i,16-h/2,1,h)});return WF[id]=c.toDataURL()}
{const _rt=renderTracks;renderTracks=function(){_rt();const box=$('#tracks');if(!box||box.hidden)return;
 for(const row of box.querySelectorAll('.tk-row')){const k=(row.className.match(/tk-(text|voice|sfx|music)/)||[])[1];if(!k)continue;const lbl=row.querySelector('.tk-lbl');
  if(lbl)lbl.outerHTML=`<span class="tk-ctl">${ico(TRK_ROWS.find(r=>r[0]===k)[2])}${k!=='text'?`<button data-trk="m_${k}" aria-pressed="${trkMuted(k)}" title="${trkMuted(k)?'Bật tiếng lớp này':'Tắt tiếng lớp này (cả khi xuất)'}">${ico(trkMuted(k)?'mute':'vol')}</button>`:''}<button data-trk="l_${k}" aria-pressed="${trkLocked(k)}" title="${trkLocked(k)?'Mở khoá lớp này':'Khoá lớp này (không kéo nhầm)'}">${ico(trkLocked(k)?'lock':'unlock')}</button></span>`;
  row.classList.toggle('muted',trkMuted(k));row.classList.toggle('locked',trkLocked(k))}
 const tot=total()||1;
 box.querySelectorAll('.tk-voice .tk-b').forEach(b=>{const s=P.scenes[+b.dataset.i],u=s&&wfURL(s.voice.media);if(u){b.style.backgroundImage=`url(${u})`;b.style.backgroundSize='100% 100%'}});
 box.querySelectorAll('.tk-music .tk-b').forEach(b=>{const mu=P.music,m=MEDIA[mu.media],u=m&&wfURL(mu.media);if(!u||!m.buf)return;const w=m.buf.duration/tot*100;b.style.backgroundImage=`url(${u})`;b.style.backgroundSize=`${w}% 100%`;b.style.backgroundRepeat=mu.loop?'repeat-x':'no-repeat';b.style.backgroundPosition=`${-(mu.offset||0)/m.buf.duration*100}% 0`})}}
$('#tracks').addEventListener('click',e=>{const b=e.target.closest('[data-trk]');if(!b)return;e.stopPropagation();P.trk=P.trk||{};P.trk[b.dataset.trk]=!P.trk[b.dataset.trk];commit();renderTracks();if(playing){stopAudio();startAudio(T)}});
$('#tracks').addEventListener('pointerdown',e=>{if(e.target.closest('[data-trk]')){e.stopImmediatePropagation();return}const el=e.target.closest('[data-kind]');if(el&&trkLocked(el.dataset.kind)){e.stopImmediatePropagation();e.preventDefault();toast('Lớp này đang khoá · bấm 🔒 ở đầu lớp để mở')}},true);

/* ---- split at the playhead ---- */
function splitAtHead(){const a=at(T);if(!a||a.b>=0){toast('Đưa đầu đọc vào giữa một cảnh (không phải lúc chuyển cảnh) rồi cắt');return}selS=a.a;splitScene(selS)}
$('#tlSplit').addEventListener('click',splitAtHead);
document.addEventListener('keydown',e=>{if(e.key!=='s'&&e.key!=='S'||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable]')||$('#modal').classList.contains('on'))return;e.preventDefault();splitAtHead()});
setTimeout(()=>KEYS.splice(2,0,['S','Cắt cảnh tại đầu đọc'])); // KEYS is made later (p5.js)

/* ---- several scenes at once ---- */
const SELM=new Set(); // ids of the scenes picked with Shift/Ctrl+click
$('#scenes').addEventListener('click',e=>{const sc=e.target.closest('.sc');if(!sc||e.target.closest('[data-op]'))return;const mod=e.shiftKey||e.ctrlKey||e.metaKey;if(!mod&&!SELM.size)return;
 if(!mod){SELM.clear();return}e.stopImmediatePropagation();const i=+sc.dataset.i,s=P.scenes[i];if(!SELM.size&&P.scenes[selS])SELM.add(P.scenes[selS].id);
 if(e.shiftKey&&!e.ctrlKey&&!e.metaKey&&P.scenes[selS]){const[a,b]=[Math.min(selS,i),Math.max(selS,i)];for(let k=a;k<=b;k++)SELM.add(P.scenes[k].id)}else if(SELM.has(s.id))SELM.delete(s.id);else SELM.add(s.id);renderScenes()},true);
function selmDel(){const n=SELM.size;if(n<2||!confirm('Xoá '+n+' cảnh đã chọn?'))return;P.scenes=P.scenes.filter(s=>!SELM.has(s.id));if(!P.scenes.length)P.scenes.push(newScene({texts:[newText({text:'Cảnh mới'})]}));SELM.clear();selS=Math.min(selS,P.scenes.length-1);selT=0;commit();renderAll();toast('Đã xoá '+n+' cảnh · Ctrl+Z để hoàn tác')}
function selmDup(){const out=[];for(const s of P.scenes){out.push(s);if(SELM.has(s.id)){const c=JSON.parse(JSON.stringify(s));c.id=uid();c.texts.forEach(t=>t.id=uid());(c.sprites||[]).forEach(t=>t.id=uid());out.push(c)}}const n=SELM.size;P.scenes=out;SELM.clear();commit();renderAll();toast('Đã nhân bản '+n+' cảnh')}
{const _rs=renderScenes;renderScenes=function(){_rs();for(const id of[...SELM])if(!P.scenes.some(s=>s.id===id))SELM.delete(id);const box=$('#scenes');
 box.querySelectorAll('.sc').forEach(el=>{const s=P.scenes[+el.dataset.i];el.classList.toggle('msel',!!s&&SELM.has(s.id))});
 if(SELM.size>1){const h=box.querySelector('.h');if(h)h.insertAdjacentHTML('afterend',`<div class="selm" role="toolbar" aria-label="Các cảnh đã chọn"><b>Đã chọn ${SELM.size} cảnh</b><button class="btn sm" data-selm="dup">${ico('copy')} Nhân bản</button><button class="btn sm" data-selm="del">${ico('trash')} Xoá</button><button class="btn sm ib" data-selm="x" title="Bỏ chọn">${ico('x')}</button></div>`)}
 const note=box.querySelector(':scope p.note:last-of-type');if(note&&!note.closest('.help')){note.outerHTML=`<details class="help"><summary title="Mẹo">${ico('help')} Mẹo</summary><p class="note">${note.innerHTML}<br>Shift / Ctrl + bấm cảnh để chọn nhiều cảnh.</p></details>`}}}
$('#scenes').addEventListener('click',e=>{const b=e.target.closest('[data-selm]');if(!b)return;e.stopImmediatePropagation();const k=b.dataset.selm;if(k==='del')selmDel();else if(k==='dup')selmDup();else{SELM.clear();renderScenes()}},true);
document.addEventListener('keydown',e=>{if(SELM.size>1&&(e.key==='Delete'||e.key==='Backspace')&&!e.target.closest('input,textarea,select')){e.preventDefault();e.stopImmediatePropagation();selmDel()}},true);

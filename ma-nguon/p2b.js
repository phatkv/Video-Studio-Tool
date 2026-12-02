/* ---------- UI: multi-track timeline under the scene strip ----------
   Rows: Chữ (text layers), Giọng (scene voice), Tiếng (sound effects), Nhạc (background music).
   All times are stored relative to their scene; here they are drawn on the project timeline.
   Drag a block to move it, drag a text block's edge to change when it shows/hides,
   click a block to open its properties. */
const TRK_LANES_MAX=4;
/* collect every block, already in project time; lane packing keeps overlapping text apart */
function trackItems(){const tl=TL(),rows={text:[],voice:[],sfx:[],music:[]};
 tl.forEach(x=>{const s=x.s,i=x.i;
  s.texts.forEach((L,k)=>{if(!String(L.text).trim())return;const en=L.end>0?Math.min(L.end,s.dur):s.dur;
   rows.text.push({kind:'text',i,k,t0:x.start+L.start,t1:x.start+Math.max(L.start+.1,en),label:L.text})});
  const vm=MEDIA[s.voice.media];
  if(vm&&vm.dur){const vo=x.start+voiceOffset(i,tl),who=(P.chars||[]).find(c=>c.id===s.speaker);rows.voice.push({kind:'voice',i,t0:vo,t1:vo+vm.dur,label:(who?who.name+': ':'')+(s.script||'Giọng cảnh '+(i+1))})}
  (s.ksfx||[]).forEach((e,k)=>rows.sfx.push({kind:'sfx',i,k,t0:x.start+e.t,t1:x.start+e.t,label:e.type}))});
 const mm=MEDIA[P.music.media];
 if(mm)rows.music.push({kind:'music',t0:0,t1:total(),label:mm.name||'Nhạc nền'});
 const ends=[];rows.text.sort((a,b)=>a.t0-b.t0).forEach(b=>{let l=ends.findIndex(e=>e<=b.t0+1e-6);if(l<0)l=ends.length<TRK_LANES_MAX?ends.length:ends.indexOf(Math.min(...ends));ends[l]=b.t1;b.lane=l});
 rows.textLanes=Math.max(1,ends.length);return rows}

const TRK_ROWS=[['text','Chữ','T'],['voice','Giọng','🎙'],['sfx','Tiếng hiệu ứng','♪'],['music','Nhạc nền','♫']];
function renderTracks(){const box=$('#tracks');if(!box)return;const tot=total()||1,R=trackItems(),pc=t=>(clamp(t/tot,0,1)*100).toFixed(3)+'%';
 const blk=(b,n)=>{const id=`data-kind="${b.kind}" data-i="${b.i??''}" data-k="${b.k??''}"`,sel=b.i===selS&&(b.kind!=='text'||b.k===selT)?' sel':'';
  if(b.kind==='sfx')return`<span class="tk-dot${sel}" ${id} style="left:${pc(b.t0)}" title="${esc(b.label)} · ${b.t0.toFixed(1)}s · kéo để dời"></span>`;
  const edge=b.kind==='text'?'<i class="tk-e l" data-edge="l"></i><i class="tk-e r" data-edge="r"></i>':'';
  return`<span class="tk-b${sel}" ${id} style="left:${pc(b.t0)};width:calc(${pc(b.t1-b.t0)} - 2px);top:${(b.lane||0)*n}px" title="${esc(b.label)} · ${b.t0.toFixed(1)}–${b.t1.toFixed(1)}s">${esc(b.label)}${edge}</span>`};
 let h='';for(const[key,name,ico]of TRK_ROWS){if(!R[key].length)continue;const lanes=key==='text'?R.textLanes:1,lh=22;
  h+=`<div class="tk-row tk-${key}" style="height:${lanes*lh+4}px"><b class="tk-lbl" title="${name}" aria-hidden="true">${ico}</b>${R[key].map(b=>blk(b,lh)).join('')}</div>`}
 box.innerHTML=h?h+'<i class="ph"></i>':'';box.hidden=!h;
 /* shrink the preview by the rows' height so the controls stay visible */
 document.documentElement.style.setProperty('--tk-h',(h?box.offsetHeight+4:0)+'px');updClock()}

{const box=$('#tracks');let drag=null;
 const secPerPx=()=>(total()||1)/box.getBoundingClientRect().width,r1=v=>Math.round(v*10)/10;
 /* write the dragged time back into the model (scene-relative), clamped to the scene */
 function apply(d,dt){const s=P.scenes[d.i];if(!s)return;
  if(d.kind==='voice'){s.voice.delay=r1(clamp(d.o.delay+dt,0,Math.max(0,s.dur-.2)));return}
  if(d.kind==='sfx'){s.ksfx[d.k].t=r1(clamp(d.o.t+dt,0,s.dur));return}
  const L=s.texts[d.k],en0=d.o.end>0?Math.min(d.o.end,s.dur):s.dur;
  if(d.edge==='l')L.start=r1(clamp(d.o.start+dt,0,en0-.2));
  else if(d.edge==='r'){const en=r1(clamp(en0+dt,d.o.start+.2,s.dur));L.end=en>=s.dur-.05?0:en}
  else{const len=en0-d.o.start,st=r1(clamp(d.o.start+dt,0,s.dur-len));L.start=st;L.end=d.o.end>0||st+len<s.dur-.05?r1(st+len):0}}
 function select(b){selS=b.i;if(b.kind==='text'){selT=b.k;tab='text'}else if(b.kind==='sfx')tab='kids';else tab='audio';renderAll()}
 box.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-kind]');if(!el)return;e.preventDefault();if(playing)pause();
  const kind=el.dataset.kind;if(kind==='music'){tab='audio';renderAll();return}
  const i=+el.dataset.i,k=el.dataset.k===''?-1:+el.dataset.k,s=P.scenes[i];
  const o=kind==='voice'?{delay:s.voice.delay||0}:kind==='sfx'?{t:s.ksfx[k].t}:{start:s.texts[k].start,end:s.texts[k].end};
  drag={kind,i,k,o,edge:e.target.dataset.edge||'',x0:e.clientX,spp:secPerPx(),moved:false};box.setPointerCapture(e.pointerId)});
 box.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x0;if(!drag.moved&&Math.abs(dx)<3)return;drag.moved=true;
  apply(drag,dx*drag.spp);dirty=true;renderTracks();const s=P.scenes[drag.i];
  $('#time').textContent=drag.kind==='voice'?`Giọng cảnh ${drag.i+1}: bắt đầu ${s.voice.delay.toFixed(1)}s`:drag.kind==='sfx'?`Tiếng: ${s.ksfx[drag.k].t.toFixed(1)}s`:`Chữ: ${s.texts[drag.k].start.toFixed(1)}s → ${s.texts[drag.k].end>0?s.texts[drag.k].end.toFixed(1)+'s':'hết cảnh'}`});
 const end=()=>{if(!drag)return;const d=drag;drag=null;const tl=TL()[d.i];
  if(d.moved){commit();renderProps();renderTracks();drawThumbs(d.i)}else{select(d);if(tl)seek(tl.start+.01)}};
 box.addEventListener('pointerup',end);box.addEventListener('pointercancel',()=>{if(drag){drag.moved=true;end()}})}

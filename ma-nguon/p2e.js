
/* ---------- timeline zoom and horizontal scrolling ----------
   The scene bar and the layer rows place everything in % of their width, so widening the box #tlin they sit in
   stretches the whole timeline; #tlscroll scrolls it sideways. TLZ = pixels per second, 0 = automatic: fits the
   frame unless that squeezes scenes below ~56 px each. − / + / "Vừa khung", Ctrl / ⌘ + wheel zooms at the pointer,
   a plain wheel scrolls sideways, and while playing the view follows the playhead. */
let TLZ=0;const TL_MINW=56;
function tlWidth(){const box=$('#tlscroll');if(!box)return 0;const fit=box.clientWidth,tot=total()||1;if(TLZ<0)return fit;if(TLZ>0)return Math.max(fit,tot*TLZ);return Math.max(fit,P.scenes.length*TL_MINW)}
function tlLayout(){const inn=$('#tlin');if(!inn)return;const w=tlWidth();inn.style.width=w+'px'}
function tlZoom(k,atX){const box=$('#tlscroll'),inn=$('#tlin');if(!box||!inn)return;const tot=total()||1,w0=inn.offsetWidth,px=atX==null?box.clientWidth/2:atX,tAt=(box.scrollLeft+px)/w0*tot;
 TLZ=k===0?-1:Math.min(400,Math.max(box.clientWidth/tot,w0/tot*k));tlLayout();box.scrollLeft=tAt/tot*inn.offsetWidth-px}
function tlFollow(){if(!playing)return;const box=$('#tlscroll'),inn=$('#tlin');if(!box||!inn||inn.offsetWidth<=box.clientWidth+2)return;const x=T/(total()||1)*inn.offsetWidth;
 if(x<box.scrollLeft+20||x>box.scrollLeft+box.clientWidth*.85)box.scrollLeft=Math.max(0,x-box.clientWidth*.3)}
/* keep the chosen scene in view when it is picked from the list */
let tlLastSel=-1;function tlShowSel(){if(selS===tlLastSel)return;tlLastSel=selS;const box=$('#tlscroll'),inn=$('#tlin'),x=TL()[selS];if(!box||!inn||!x)return;const tot=total()||1,a=x.start/tot*inn.offsetWidth,b=x.end/tot*inn.offsetWidth;
 if(a<box.scrollLeft||b>box.scrollLeft+box.clientWidth)box.scrollLeft=Math.max(0,a-box.clientWidth*.15)}
$('#tlZi').onclick=()=>tlZoom(1.6);$('#tlZo').onclick=()=>tlZoom(1/1.6);$('#tlZf').onclick=()=>tlZoom(0);
$('#tlscroll').addEventListener('wheel',e=>{const box=$('#tlscroll');if(e.ctrlKey||e.metaKey){e.preventDefault();tlZoom(e.deltaY<0?1.25:1/1.25,e.clientX-box.getBoundingClientRect().left);return}
 if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&box.scrollWidth>box.clientWidth+2){e.preventDefault();box.scrollLeft+=e.deltaY}},{passive:false});
addEventListener('resize',()=>tlLayout());
/* lay the timeline out before it is drawn, show the chosen scene after; follow the playhead with the clock */
{const rt=renderTimeline;renderTimeline=function(){tlLayout();rt();tlShowSel()}}
{const uc=updClock;updClock=function(){uc();tlFollow()}}
/* fold-out parts (<details>: the "Thêm khác ▾" menu, the posting sections…): opening one closes the others that are
   open; a "▾" menu also closes when you click anywhere outside it */
document.addEventListener('toggle',e=>{const d=e.target;if(!(d instanceof HTMLDetailsElement)||!d.open)return;
 for(const o of document.querySelectorAll('details[open]'))if(o!==d&&!o.contains(d)&&!d.contains(o))o.open=false},true);
document.addEventListener('pointerdown',e=>{for(const o of document.querySelectorAll('details[open]')){const s=o.querySelector(':scope>summary');if(s&&s.textContent.includes('▾')&&!o.contains(e.target))o.open=false}});

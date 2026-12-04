// Kéo chữ / nhân vật tới chỗ mới → hỏi có dời luôn những chữ / cảnh khác đang ở đúng chỗ cũ không.
// Chỉ đụng tới cái trùng chỗ cũ; cái ở chỗ khác giữ nguyên.
const MV_TOL=1.5; // sai lệch (%) vẫn coi là "cùng chỗ" (chữ)
let MV=null;      // {list,apply,alive,unit}
function mvSame(L,ox,oy){const out=[];for(const s of P.scenes)for(const t of s.texts||[])if(t!==L&&Math.abs(t.x-ox)<=MV_TOL&&Math.abs(t.y-oy)<=MV_TOL)out.push(t);return out}
function mvClose(){MV=null;const b=document.querySelector('.mvall');if(b)b.remove()}
// ô hỏi dùng chung: list = các vật sẽ dời theo, box = khung (toạ độ canvas) để đặt ô gần đó,
// apply(x) = chép vị trí mới sang x, alive() = vật gốc còn trong dự án (sau hoàn tác thì không)
function mvShow(list,box,msg,apply,alive,unit){
 mvClose();if(!list.length)return;MV={list,apply,alive,unit};
 const b=document.createElement('div');b.className='mvall';b.setAttribute('role','dialog');b.setAttribute('aria-label','Áp dụng vị trí mới');
 b.innerHTML=`<span>${msg}</span><button class="btn sm pri" data-mv="all">Áp dụng tất cả</button><button class="btn sm" data-mv="one">Chỉ ${unit} này</button>`;
 b.style.maxWidth=Math.round(cv.getBoundingClientRect().width-8)+'px';document.body.appendChild(b);
 // đặt ngay dưới vật vừa thả, giữ trong khung xem trước
 const r=cv.getBoundingClientRect(),h=box,k=r.width/P.w,bw=b.offsetWidth,bh=b.offsetHeight;
 let x=r.left+(h?(h.x+h.w/2)*k:r.width/2)-bw/2,y=r.top+(h?(h.y+h.h)*k+8:r.height/2);
 if(y+bh>r.bottom)y=r.top+(h?h.y*k:r.height/2)-bh-8;
 b.style.left=Math.round(clamp(x,r.left+4,Math.max(r.left+4,r.right-bw-4)))+'px';b.style.top=Math.round(clamp(y,r.top+4,Math.max(r.top+4,r.bottom-bh-4)))+'px';
}
function mvApply(){if(!MV)return;const{list,apply,alive,unit}=MV;if(!alive())return mvClose(); // đã hoàn tác/đổi dự án
 list.forEach(apply);mvClose();commit();renderScenes();drawThumbs();dirty=true;toast(`Đã áp dụng vị trí mới cho ${list.length} ${unit} khác`)}
// gọi từ pointerup của p2.js sau khi thả một chữ
function mvAfterDrag(L,ox,oy){if(L.x===ox&&L.y===oy)return;const list=mvSame(L,ox,oy);
 mvShow(list,hits[L.id],`Còn <b>${list.length}</b> chữ khác ở đúng chỗ cũ. Dời luôn sang vị trí mới?`,t=>{t.x=L.x;t.y=L.y},()=>P.scenes.some(s=>(s.texts||[]).includes(L)),'chữ')}
// gọi từ pointerup của p4r.js sau khi kéo / đổi cỡ một nhân vật trong cảnh sc.
// "Cùng chỗ" = cùng nhân vật ở cảnh khác đang có đúng độ lệch & cỡ cũ (thường là chỗ tự động).
const mvEq=(a,b)=>Math.abs((a||0)-(b||0))<=.005;
function mvAfterChar(sc,c,dx0,dy0,s0){
 if(mvEq(c.dx,dx0)&&mvEq(c.dy,dy0)&&mvEq(c.sc||1,s0))return;
 const list=[];for(const s of P.scenes)if(s!==sc&&s.bg&&s.bg.cast)for(const o of s.bg.cast)if(o!==c&&o.id===c.id&&mvEq(o.dx,dx0)&&mvEq(o.dy,dy0)&&mvEq(o.sc||1,s0))list.push(o);
 const ch=(P.chars||[]).find(z=>z.id===c.id),nm=esc(ch&&ch.name||'Nhân vật');
 const set=(o,k)=>{if(c[k]==null)delete o[k];else o[k]=c[k]};
 mvShow(list,(ST_HIT[sc.id]||[]).find(z=>z.id===c.id),`<b>${nm}</b> còn ở đúng chỗ cũ trong <b>${list.length}</b> cảnh khác. Đặt giống vậy cho các cảnh đó?`,o=>{set(o,'dx');set(o,'dy');set(o,'sc')},()=>P.scenes.some(s=>s.bg&&(s.bg.cast||[]).includes(c)),'cảnh')}
// bấm ở bất kỳ đâu ngoài ô hỏi (khung, danh sách cảnh, nút hoàn tác…) hay gõ phím khác = bỏ qua
document.addEventListener('pointerdown',e=>{if(MV&&!e.target.closest('.mvall'))mvClose()},true);
document.addEventListener('click',e=>{const m=e.target.closest('[data-mv]');if(!m)return;if(m.dataset.mv==='all')mvApply();else mvClose()});
document.addEventListener('keydown',e=>{if(!MV)return;if(e.key==='Escape'){e.stopPropagation();return mvClose()}if(!e.target.closest('.mvall')&&!/^(Shift|Control|Alt|Meta)$/.test(e.key))mvClose()},true);

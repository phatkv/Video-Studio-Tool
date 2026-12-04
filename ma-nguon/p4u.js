// Kéo chữ tới chỗ mới → hỏi có dời luôn các chữ khác đang ở đúng chỗ cũ (cùng vai trình bày) không.
// Chỉ đụng tới chữ trùng vị trí cũ; chữ ở chỗ khác giữ nguyên.
const MV_TOL=1.5; // sai lệch (%) vẫn coi là "cùng chỗ"
let MV=null;      // {L,ox,oy,list}
function mvSame(L,ox,oy){const out=[];for(const s of P.scenes)for(const t of s.texts||[])if(t!==L&&Math.abs(t.x-ox)<=MV_TOL&&Math.abs(t.y-oy)<=MV_TOL)out.push(t);return out}
function mvClose(){MV=null;const b=document.querySelector('.mvall');if(b)b.remove()}
function mvShow(L,ox,oy){
 mvClose();const list=mvSame(L,ox,oy);if(!list.length)return;MV={L,ox,oy,list};
 const b=document.createElement('div');b.className='mvall';b.setAttribute('role','dialog');b.setAttribute('aria-label','Áp dụng vị trí mới');
 b.innerHTML=`<span>Còn <b>${list.length}</b> chữ khác ở đúng chỗ cũ. Dời luôn sang vị trí mới?</span><button class="btn sm pri" data-mv="all">Áp dụng tất cả</button><button class="btn sm" data-mv="one">Chỉ chữ này</button>`;
 b.style.maxWidth=Math.round(cv.getBoundingClientRect().width-8)+'px';document.body.appendChild(b);
 // đặt ngay dưới chữ vừa thả, giữ trong khung xem trước
 const r=cv.getBoundingClientRect(),h=hits[L.id],k=r.width/P.w,bw=b.offsetWidth,bh=b.offsetHeight;
 let x=r.left+(h?(h.x+h.w/2)*k:r.width/2)-bw/2,y=r.top+(h?(h.y+h.h)*k+8:r.height/2);
 if(y+bh>r.bottom)y=r.top+(h?h.y*k:r.height/2)-bh-8;
 b.style.left=Math.round(clamp(x,r.left+4,Math.max(r.left+4,r.right-bw-4)))+'px';b.style.top=Math.round(clamp(y,r.top+4,Math.max(r.top+4,r.bottom-bh-4)))+'px';
}
function mvApply(){if(!MV)return;const{L,list}=MV;if(!P.scenes.some(s=>(s.texts||[]).includes(L)))return mvClose(); // đã hoàn tác/đổi dự án
 for(const t of list){t.x=L.x;t.y=L.y}mvClose();commit();renderScenes();drawThumbs();dirty=true;toast(`Đã dời ${list.length} chữ khác sang vị trí mới`)}
// gọi từ pointerup của p2.js sau khi thả một chữ
function mvAfterDrag(L,ox,oy){if(L.x!==ox||L.y!==oy)mvShow(L,ox,oy)}
// bấm ở bất kỳ đâu ngoài ô hỏi (khung, danh sách cảnh, nút hoàn tác…) hay gõ phím khác = bỏ qua
document.addEventListener('pointerdown',e=>{if(MV&&!e.target.closest('.mvall'))mvClose()},true);
document.addEventListener('click',e=>{const m=e.target.closest('[data-mv]');if(!m)return;if(m.dataset.mv==='all')mvApply();else mvClose()});
document.addEventListener('keydown',e=>{if(!MV)return;if(e.key==='Escape'){e.stopPropagation();return mvClose()}if(!e.target.closest('.mvall')&&!/^(Shift|Control|Alt|Meta)$/.test(e.key))mvClose()},true);

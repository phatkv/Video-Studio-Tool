// Kịch bản gốc được giữ trong dự án (P.src = {k:'script'|'stick', text}; ghi ở scriptGo / stickGo) — lưu cùng dự án
// trong trình duyệt (IndexedDB). Nút "📜 Sửa kịch bản" mở lại đúng hộp kịch bản với bài cũ để sửa rồi áp dụng lại.
function srcBtn(){const b=$('#editSrc');if(b)b.hidden=!(P.src&&P.src.text)}
{const _r=renderScenes;renderScenes=function(){_r.apply(this,arguments);srcBtn()}}
// 'stick' = hộp người que (stickDialogLg), 'cast' = hộp Hoạt hình nhân vật (studio), 'script' = Tạo cảnh từ kịch bản
document.addEventListener('click',e=>{if(!e.target.closest('#editSrc')||!P.src)return;const k=P.src.k;
 if(k==='stick')return stickDialogLg();if(k!=='cast')return scriptDialog();
 STU=null;stickDialog();stuLoad(P.src.text);STU.fresh=false;STU.replace=true;STU.textMode=true;STU.text=P.src.text;stuRender()});

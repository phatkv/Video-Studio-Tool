/* ===== template gallery: ready-made short videos (scenes, text styles, transitions, a matching mood song).
   The previews are real frames drawn by the renderer; hovering a card plays it. ===== */
const tT=(text,o={})=>newText({text,shadow:'none',strokeW:0,start:.15,...o});
const tS=(c1,c2,texts,o={})=>newScene({dur:3,manualDur:true,bg:{...newScene().bg,type:'gradient',c1,c2,angle:160,motion:'zoomIn'},trans:{type:'fade',d:.4},texts,...o});
const BIG={font:'Anton',weight:400,size:150,upper:true,anIn:'pop'},MID={font:'Be Vietnam Pro',weight:800,size:76,anIn:'pop',start:.35,maxW:84},SMALL={font:'Be Vietnam Pro',weight:600,size:48,anIn:'fade'};
const TEMPLATES=[
 {k:'meo',name:'3 mẹo nhanh',desc:'Mở đầu gây tò mò, 3 mẹo đánh số, kêu gọi theo dõi',mood:'vui',build:()=>[
  tS('#ff3d6e','#ff9f1c',[tT('3 mẹo',{...BIG,y:40}),tT('giúp bạn quay video đẹp hơn',{...MID,y:58})],{trans:{type:'whip',d:.35}}),
  ...[['Quay ngang tầm mắt','Máy để ngang mắt người xem, hình tự nhiên hơn'],['Ánh sáng từ cửa sổ','Đứng đối diện cửa sổ, mặt sáng đều'],['Giữ máy thật chắc','Tựa khuỷu tay vào người, hình không rung']].map(([a,b],i)=>
   tS(['#7b2ff7','#0f9b8e','#f7971e'][i],['#f107a3','#1d4e89','#ffd200'][i],[tT(String(i+1),{font:'Bungee',weight:400,size:220,y:30,anIn:'bounce'}),tT(a,{...MID,size:84,y:52}),tT(b,{...SMALL,y:66,maxW:80})],{dur:3.4,trans:{type:'pushleft',d:.4}})),
  tS('#111111','#3a3a3a',[tT('Lưu lại kẻo trôi!',{...MID,y:46,color:'#ffd400'}),tT('Theo dõi để xem thêm mẹo',{...SMALL,y:58})],{trans:{type:'none',d:0}})]},
 {k:'sanpham',name:'Giới thiệu sản phẩm',desc:'Tên sản phẩm, 3 lợi ích, giá ưu đãi, nút mua',mood:'hao',build:()=>[
  tS('#141e30','#243b55',[tT('SẢN PHẨM MỚI',{...SMALL,y:36,color:'#ffd400',ls:4}),tT('Tên sản phẩm',{...BIG,size:130,y:48})],{trans:{type:'zoomin',d:.4}}),
  ...['Lợi ích thứ nhất','Lợi ích thứ hai','Lợi ích thứ ba'].map((a,i)=>tS('#141e30','#2c5364',[tT('✓ '+a,{...MID,y:50,box:'line',boxColor:'#ffd400',boxOp:1,color:'#111111',anIn:'pop'})],{dur:2.4,trans:{type:'slideup',d:.35}})),
  tS('#ff512f','#dd2476',[tT('Chỉ còn',{...SMALL,y:38}),tT('199K',{...BIG,size:200,y:50,color:'#ffd400',anIn:'bounce'}),tT('Giảm 30% hôm nay',{...SMALL,y:64})],{trans:{type:'flash',d:.3}}),
  tS('#000000','#1f1f1f',[tT('Mua ngay',{...BIG,size:140,y:46}),tT('Link ở phần mô tả',{...SMALL,y:58})],{trans:{type:'none',d:0}})]},
 {k:'trichdan',name:'Câu nói truyền cảm hứng',desc:'Chữ hiện dần kiểu đánh máy, phông thanh lịch',mood:'camdong',build:()=>[
  tS('#2c3e50','#4ca1af',[tT('“Hành trình vạn dặm bắt đầu từ một bước chân.”',{font:'Playfair Display',weight:700,size:84,y:46,maxW:80,anIn:'typewriter',inD:2.2}),tT('— Lão Tử',{...SMALL,y:64,start:2.6,color:'#e0f7fa'})],{dur:5.5,trans:{type:'fadewhite',d:.6}}),
  tS('#4ca1af','#c4e0e5',[tT('Hôm nay bạn bước bước nào?',{...MID,y:50,color:'#0b2a33'})],{dur:3.2,trans:{type:'none',d:0}})]},
 {k:'truocsau',name:'Trước / Sau',desc:'So sánh hai trạng thái, chuyển cảnh lật nhanh',mood:'hao',build:()=>[
  tS('#232526','#414345',[tT('TRƯỚC',{...BIG,y:30,color:'#ff5252'}),tT('Mô tả lúc trước',{...MID,y:62})],{trans:{type:'wipeleft',d:.45}}),
  tS('#11998e','#38ef7d',[tT('SAU',{...BIG,y:30}),tT('Mô tả lúc sau',{...MID,y:62})],{trans:{type:'fade',d:.4}}),
  tS('#0f0c29','#302b63',[tT('Bạn thấy khác biệt chưa?',{...MID,y:48})],{trans:{type:'none',d:0}})]},
 {k:'top5',name:'Top 5 đếm ngược',desc:'Tiêu đề rồi đếm 5 → 1, chuyển cảnh quất nhanh',mood:'hao',build:()=>[
  tS('#e52d27','#b31217',[tT('Top 5',{...BIG,size:190,y:40}),tT('điều bạn chưa biết',{...MID,y:56})],{trans:{type:'whip',d:.3}}),
  ...[5,4,3,2,1].map((n,i)=>tS(['#1a2a6c','#b21f1f','#fdbb2d','#11998e','#8e2de2'][i],['#2a5298','#ff6a00','#f7971e','#38ef7d','#4a00e0'][i],[tT('#'+n,{font:'Bungee',weight:400,size:200,y:34,anIn:'bounce'}),tT('Điều số '+n,{...MID,y:56})],{dur:2.6,trans:{type:'whip',d:.3}})),
  tS('#000000','#222222',[tT('Bạn biết điều nào rồi?',{...MID,y:48}),tT('Bình luận cho mình nhé',{...SMALL,y:58})],{trans:{type:'none',d:0}})]},
 {k:'sukien',name:'Thông báo sự kiện',desc:'Tên sự kiện, thời gian, địa điểm, đăng ký',mood:'vui',build:()=>[
  tS('#8e2de2','#4a00e0',[tT('Sắp diễn ra',{...SMALL,y:36,color:'#ffd400'}),tT('Tên sự kiện',{...BIG,size:130,y:48})],{trans:{type:'circleopen',d:.5}}),
  tS('#4a00e0','#ff3d6e',[tT('20.12',{...BIG,size:170,y:42}),tT('19:00 · Thứ Bảy',{...MID,y:57})],{trans:{type:'slideleft',d:.4}}),
  tS('#ff3d6e','#ff9f1c',[tT('📍 Địa điểm tổ chức',{...MID,y:48})],{trans:{type:'slideleft',d:.4}}),
  tS('#111111','#333333',[tT('Đăng ký ngay',{...BIG,size:130,y:46,color:'#ffd400'}),tT('Số chỗ có hạn',{...SMALL,y:58})],{trans:{type:'none',d:0}})]},
 {k:'naun',name:'Công thức nấu ăn',desc:'Nguyên liệu, 3 bước làm, thành phẩm',mood:'chill',build:()=>[
  tS('#f12711','#f5af19',[tT('Món ngon 15 phút',{...MID,size:96,y:46,font:'Baloo 2'})],{trans:{type:'zoomin',d:.4}}),
  tS('#fceabb','#f8b500',[tT('Nguyên liệu',{...MID,y:30,color:'#5a3200'}),tT('• Nguyên liệu 1\n• Nguyên liệu 2\n• Nguyên liệu 3',{...SMALL,size:56,y:52,color:'#3b2200',align:'left',maxW:70})],{dur:3.6,trans:{type:'pushleft',d:.4}}),
  ...['Bước 1','Bước 2','Bước 3'].map((a,i)=>tS('#ff9966','#ff5e62',[tT(a,{...BIG,size:120,y:34}),tT('Mô tả '+a.toLowerCase(),{...MID,y:56})],{trans:{type:'pushleft',d:.4}})),
  tS('#56ab2f','#a8e063',[tT('Thành phẩm 😋',{...MID,size:96,y:48})],{trans:{type:'none',d:0}})]},
 {k:'tuvung',name:'Học 3 từ tiếng Anh',desc:'Từ, phiên âm, nghĩa tiếng Việt',mood:'tre',build:()=>[
  tS('#00c6ff','#0072ff',[tT('3 từ tiếng Anh',{...MID,size:96,y:42}),tT('mỗi ngày',{...SMALL,y:54})],{trans:{type:'slideup',d:.4}}),
  ...[['Apple','/ˈæp.əl/','quả táo'],['Happy','/ˈhæp.i/','vui vẻ'],['Friend','/frend/','bạn bè']].map(([w,ph,vi],i)=>tS(['#ff9a9e','#a18cd1','#84fab0'][i],['#fad0c4','#fbc2eb','#8fd3f4'][i],[tT(w,{font:'Baloo 2',weight:800,size:170,y:38,color:'#ffffff',stroke:'#3a1c71',strokeW:10,anIn:'bounce'}),tT(ph,{...SMALL,y:52,color:'#3a1c71'}),tT(vi,{...MID,y:62,color:'#3a1c71'})],{trans:{type:'slideleft',d:.4}})),
  tS('#00c6ff','#0072ff',[tT('Nhắc lại cùng mình nhé!',{...MID,y:48})],{trans:{type:'none',d:0}})]}];

/* draw a template frame with the real renderer (the open project is put back right away) */
function tplDraw(cv2,tp,t){const keep=P;P=tp;try{const R=mkR(cv2.width/tp.w,tp.w,tp.h);renderFrame(cv2.getContext('2d'),R,t,null,false)}catch(e){}finally{P=keep}}
const tplProj=k=>{const t=TEMPLATES.find(x=>x.k===k);return t&&{...sample(),w:1080,h:1920,aspect:'9:16',scenes:t.build(),music:{...sample().music,media:''}}};
let TPL_ANIM=0;
function templateDialog(){modal(`<h2>Mẫu video có sẵn</h2><p class="note">Chọn một mẫu, rồi sửa chữ cho hợp nội dung của bạn. Rê chuột lên mẫu để xem chạy thử.</p>
 <div class="tpl-grid">${TEMPLATES.map(t=>`<button class="tpl" data-tpl="${t.k}"><canvas width="135" height="240"></canvas><b>${esc(t.name)}</b><span>${esc(t.desc)}</span><small>${(MOODS.find(m=>m.k===t.mood)||{}).ico||''} Nhạc ${esc((MOODS.find(m=>m.k===t.mood)||{}).name||'')}</small></button>`).join('')}</div>
 <label class="ck"><input type="checkbox" id="tpl-music" checked> Thêm nhạc nền hợp mẫu (tool tự sáng tác)</label><div class="bar"><button class="btn" data-m="close">Huỷ</button></div>`);$('#dlg').classList.add('wide');
 const cards=[...document.querySelectorAll('#modal .tpl')];for(const b of cards){const tp=tplProj(b.dataset.tpl);const c=b.querySelector('canvas'),pv=()=>tplDraw(c,tp,tp.scenes[0].dur*.8) /* first scene, all text in */;pv();
  document.fonts.ready.then(()=>setTimeout(pv,60));Promise.all(['Anton','Bungee','Playfair Display','Baloo 2'].map(f=>document.fonts.load(`700 40px "${f}"`).catch(()=>0))).then(pv);
  b.addEventListener('pointerenter',()=>{cancelAnimationFrame(TPL_ANIM);const t0=performance.now(),keep=P;P=tp;const tot=total();P=keep;const run=now=>{if(!c.isConnected)return;tplDraw(c,tp,((now-t0)/1000)%tot);TPL_ANIM=requestAnimationFrame(run)};TPL_ANIM=requestAnimationFrame(run)});
  b.addEventListener('pointerleave',()=>{cancelAnimationFrame(TPL_ANIM);pv()})}}
async function useTemplate(k,withMusic){const t=TEMPLATES.find(x=>x.k===k);if(!t)return;cancelAnimationFrame(TPL_ANIM);hideModal();await saveProjectNow();
 const asp=P.aspect,w=P.w,h=P.h,keepVoice={...P.voice};P={...sample(),id:uid(),name:t.name,scenes:t.build(),voice:keepVoice,music:{...sample().music,media:''},aspect:asp,w,h};
 HS=[];HI=-1;selS=0;selT=0;setupPreview();commit();renderAll();seek(0);toast('Đã tạo video từ mẫu “'+t.name+'” · bấm vào chữ trên khung để sửa');
 if(withMusic){try{await moodMusic(t.mood,1)}catch(e){toast('Chưa thêm được nhạc: '+(e.message||e))}}}
$('#modal').addEventListener('click',e=>{const b=e.target.closest('[data-tpl]');if(b){e.stopImmediatePropagation();useTemplate(b.dataset.tpl,!!($('#tpl-music')||{}).checked);return}
 if(e.target.closest('[data-w="tpl"]')){e.stopImmediatePropagation();try{localStorage.setItem('xuong-video-welcomed','1')}catch(z){}templateDialog()}},true);
$('#scenes').addEventListener('click',e=>{if(e.target.closest('#addTpl')){e.stopImmediatePropagation();templateDialog()}},true);

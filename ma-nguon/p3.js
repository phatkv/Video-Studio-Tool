
/* ---------- UI: properties ---------- */
const TABS=[['scene','Cảnh'],['text','Chữ'],['kids','Hoạt hình'],['trans','Chuyển'],['audio','Giọng & nhạc'],['proj','Xuất']];
const cur=()=>P.scenes[selS],curT=()=>cur()?.texts[selT];
function tgt(pre){if(pre==='ck'){const s=cur();return s&&s.bg.keys?s.bg.keys[CK_SEL]||null:null}if(pre==='sp')return curSp();if(pre==='kd')return K();if(pre==='kf'){const s=cur();return s?(s.kfx||(s.kfx={type:'none',burst:-1})):null}if(/^c\d+$/.test(pre))return P.chars[+pre.slice(1)];if(/^d\d+$/.test(pre))return(P.dict||[])[+pre.slice(1)];return pre==='s'?cur():pre==='b'?cur()?.bg:pre==='t'?curT():pre==='tr'?cur()?.trans:pre==='v'?cur()?.voice:pre==='m'?P.music:pre==='vo'?P.voice:P}
function val(b){const[pre,k]=b.split(':'),o=tgt(pre);if(pre==='ck'&&k==='at')return o?+(o.t*cur().dur).toFixed(2):'';if(pre==='ck'&&o&&o[k]==null)return CAM_DEF[k];return o&&o[k]!=null?o[k]:''}
const F={
 rng:(b,l,mn,mx,st,u='')=>`<label class="f"><span>${l}<output>${val(b)}${u}</output></span><input type="range" data-b="${b}" data-u="${u}" min="${mn}" max="${mx}" step="${st}" value="${val(b)}"></label>`,
 num:(b,l,mn,mx,st)=>`<label class="f"><span>${l}</span><input type="number" data-b="${b}" min="${mn}" max="${mx}" step="${st}" value="${val(b)}"></label>`,
 col:(b,l)=>`<label class="f"><span>${l}</span><input type="color" data-b="${b}" value="${val(b)}"></label>`,
 sel:(b,l,opts,r)=>`<label class="f"><span>${l}</span><select data-b="${b}"${r?' data-r':''}>${opts.map(o=>`<option value="${o[0]}"${String(val(b))===String(o[0])?' selected':''}>${esc(o[1])}</option>`).join('')}</select></label>`,
 chk:(b,l,r)=>`<label class="ck"><input type="checkbox" data-b="${b}"${val(b)?' checked':''}${r?' data-r':''}> ${l}</label>`,
 inp:(b,l)=>`<label class="f"><span>${l}</span><input type="text" data-b="${b}" value="${esc(val(b))}"></label>`,
 txt:(b,l)=>`<label class="f"><span>${l}</span><textarea data-b="${b}" rows="3">${esc(val(b))}</textarea></label>`};
const visTabs=()=>TABS.filter(t=>!(UIM==='simple'&&t[0]==='kids')||tab==='kids');
function renderTabs(){$('#tabs').innerHTML=visTabs().map(([k,l])=>`<button role="tab" id="tab-${k}" aria-controls="pp" data-tab="${k}" aria-selected="${tab===k}" tabindex="${tab===k?0:-1}">${l}</button>`).join('');$('#pp').setAttribute('aria-labelledby','tab-'+tab)}
$('#tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b){tab=b.dataset.tab;renderTabs();renderProps();if(tab==='proj')fillProjList()}};
$('#tabs').addEventListener('keydown',e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;const V=visTabs(),i=V.findIndex(t=>t[0]===tab),n=(i+(e.key==='ArrowRight'?1:-1)+V.length)%V.length;tab=V[n][0];renderProps();if(tab==='proj')fillProjList();$('#tab-'+tab)?.focus()});
function fileRow(pre,label,act){const id=val(pre),m=MEDIA[id];return `<div class="file"><button class="btn sm" data-act="${act}">${label}</button>${id?`<small>${m?esc(m.name)+(m.dur?' · '+m.dur.toFixed(1)+'s':''):'Tệp chưa được nạp lại'}</small><button class="btn sm" data-act="${act}-x" aria-label="Bỏ tệp">✕</button>`:'<small>Chưa có tệp</small>'}</div>`}
let REC=null;
function renderProps(){renderTabs();const s=cur(),pp=$('#pp');if(!s){pp.innerHTML='<div class="empty">Chưa có cảnh</div>';return}let h='';
 if(tab==='scene'){const b=s.bg;
  h+=`<div class="grp"><h3>Cảnh ${selS+1}</h3><div class="row">${F.num('s:dur','Thời lượng (giây)',.5,120,.1)}${F.sel('b:type','Loại nền',[['gradient','Chuyển sắc'],['color','Màu trơn'],['media','Ảnh / video'],...(s.bg.type==='sketch'?[['sketch','Vẽ phác thảo']]:[]),...(s.bg.type==='stick'?[['stick','Người que']]:[])],1)}</div>${P.autoDur===false?'<p class="note">Tự căn thời lượng đang tắt (bật ở thẻ Giọng & nhạc).</p>':s.manualDur?'<div class="bar" style="align-items:center"><span class="tag">Đang chỉnh tay</span><button class="btn sm" data-act="dur-auto">Tự căn lại cảnh này</button></div>':`<span class="tag ok">Tự căn: ${MEDIA[s.voice.media]?'theo giọng đọc':'theo chữ trên màn hình'}${selS<P.scenes.length-1&&s.trans.type!=='none'?' + chuyển cảnh':''}</span>`}</div>`;
  {const txt=scriptOf(s),vi=isVi(txt),r=txt.trim()?sceneVoice(s):null,vm=MEDIA[s.voice.media],spc=charOf(s),recOn=REC&&REC.scene===s;
  h+=`<div class="grp"><h3>Giọng đọc của cảnh</h3><label class="f"><span>Người nói</span><select data-b="s:speaker" data-r><option value="">Người dẫn (giọng mặc định)</option>${P.chars.map(c=>`<option value="${c.id}"${s.speaker===c.id?' selected':''}>${esc(c.name)}</option>`).join('')}</select></label>${F.txt('s:script','Lời đọc (để trống thì đọc theo chữ trên cảnh)')}
  ${s.voice.media?`<div class="file"><button class="btn sm" data-act="v-play" aria-label="Nghe giọng của cảnh"${vm?'':' disabled'}>▶</button><small>${vm?esc(vm.name)+' · '+vm.dur.toFixed(1)+'s':'Giọng chưa được nạp lại'}</small><button class="btn sm" data-act="voice-x" aria-label="Bỏ giọng">✕</button></div>`:'<p class="note">Cảnh chưa có giọng trong video.</p>'}
  <div class="bar"><button class="btn sm ${recOn?'rec':''}" data-act="rec">${recOn?'■ Dừng ghi ('+Math.max(0,Math.round((performance.now()-REC.t0)/1000))+'s)':'🎙 Ghi âm giọng'}</button>${r&&r.type==='ai'?`<button class="btn pri sm" data-act="gen-one">${vm&&vm.ai?'Tạo lại giọng AI':'Tạo giọng AI'}</button>`:''}<button class="btn sm" data-act="say">▶ Nghe thử</button><button class="btn sm" data-act="voice">Chèn file mp3</button><button class="btn sm" data-act="fit">Khớp thời lượng</button>${vm?'<button class="btn sm" data-act="asr-one">💬 Phụ đề tự động (AI nghe lời)</button>':''}</div>${s.voice.words&&s.voice.wordsFor===s.voice.media?'<p class="note">✓ Phụ đề khớp '+s.voice.words.length+' từ theo giọng đọc.</p>':''}
  <p class="note">${recOn?'Đang ghi âm… nói lời đọc của cảnh rồi bấm Dừng ghi. Giọng ghi được sẽ có trong video.':vm&&!vm.ai?'Giọng từ tệp / ghi âm của bạn · có trong video. Bấm 🎙 để ghi lại.':!txt.trim()?'Nhập lời đọc để tạo giọng, hoặc bấm Ghi âm để tự đọc.':r&&r.type==='ai'?(spc?esc(spc.name)+' · ':'')+'giọng AI '+esc(r.name)+' · có trong video.':(spc?'Nhân vật '+esc(spc.name)+' đang dùng giọng của máy, chỉ nghe thử. Gán giọng AI cho nhân vật ở thẻ Giọng & nhạc, hoặc ghi âm.':'Giọng '+LNAME(vi)+' đang chọn là giọng của máy, chỉ nghe thử. Bấm 🎙 Ghi âm để tự đọc, chèn file mp3, hoặc thêm giọng AI.')}</p>
  <div class="row">${F.rng('v:vol','Âm lượng giọng',0,2,.05)}${F.num('v:delay','Bắt đầu sau (giây)',0,60,.1)}</div></div>`}
  if(b.type==='sketch'){const ST=DR_ST[drKey(b)];h+=`<div class="grp"><h3>✏️ Bức vẽ phác thảo</h3>${F.sel('b:style','Phong cách',DR_STYLES.map(x=>[x[0],x[1]+' · '+x[2]]),1)}<div class="row">${F.sel('b:ref','Ảnh gốc',[['intro','Hiện to rồi thu vào góc'],['corner','Luôn ở góc'],['none','Không hiện']],1)}${F.num('b:hold','Giữ bức hoàn chỉnh (giây)',0,20,.1)}</div><div class="row">${F.sel('b:bgPat','Nền',[['','Giấy trắng'],['dots','Chấm bi'],['rays','Tia sáng']],0)}${F.col('b:bgCol','Màu hoạ tiết')}</div>${F.col('b:paper','Màu giấy')}<p class="note">${ST?`${ST.strokes.length} nét · ${ST.face?'có khuôn mặt':'không thấy khuôn mặt'} · thời gian vẽ = thời lượng cảnh − giữ bức hoàn chỉnh.`:esc(DR_BUSY[drKey(b)+'!']||'Đang chuẩn bị nét vẽ…')}</p><div class="bar"><button class="btn sm" data-act="dr-img">Đổi ảnh…</button></div></div>`}
  if(b.type==='stick')h+=b.legacy?stickPropsLg(s):stickProps(s);
  if(b.type==='color')h+=`<div class="grp"><h3>Màu nền</h3>${F.col('b:c1','Màu')}</div>`;
  if(b.type==='gradient')h+=`<div class="grp"><h3>Chuyển sắc</h3><div class="sw">${GRADS.map(g=>`<button data-grad="${g}" style="background:linear-gradient(160deg,${g[0]},${g[1]})" aria-label="Mẫu chuyển sắc ${g}"></button>`).join('')}</div><div class="row">${F.col('b:c1','Màu 1')}${F.col('b:c2','Màu 2')}</div>${F.rng('b:angle','Góc',0,360,5,'°')}</div>`;
  if(b.type==='media'){const m=MEDIA[b.media],isV=m&&m.kind==='video';
   h+=`<div class="grp"><h3>Ảnh / video nền</h3>${fileRow('b:media','Chọn ảnh/video','media')}<div class="row">${F.sel('b:fit','Cách lấp khung',[['cover','Lấp đầy (cắt)'],['contain','Vừa khung + nền mờ']])}${F.sel('b:motion','Chuyển động máy',MOTION)}</div>`;
   if(isV)h+=`<div class="row">${F.sel('b:vslow','Quay chậm',[[1,'Tốc độ thường'],[2,'Chậm ×2'],[4,'Chậm ×4']],1)}${F.sel('b:vsmooth','Làm mượt bằng AI (RIFE)',[['ai','Bật'],['off','Tắt']])}</div><p class="note">${(+b.vslow||1)>1?'Xem trước phát chậm bình thường; khi xuất MP4, AI tạo thêm khung hình chen giữa nên chuyển động mượt. Tiếng gốc tắt khi quay chậm.':'AI cũng làm mượt khi xuất 60 fps từ clip 24–30 fps.'}</p>${F.num('b:vin','Bắt đầu từ giây của clip (cắt đầu)',0,Math.max(0,Math.floor(m.dur*10)/10),.1)}<p class="note">Clip dài ${m.dur.toFixed(1)}s. Thời lượng cảnh quyết định điểm cắt cuối.</p>${F.chk('b:keepAudio','Giữ tiếng gốc của video',1)}${b.keepAudio?(m.noAudio?'<span class="tag bad">Clip này không có tiếng hoặc trình duyệt không đọc được</span>':m.abuf?F.rng('b:vvol','Âm lượng tiếng gốc',0,2,.05):'<span class="tag">Đang đọc tiếng của clip…</span>'):''}`;
   if(m&&m.kind==='image')h+=Math.max(m.w,m.h)<1600?`<div class="bar" style="align-items:center"><button class="btn sm" data-act="upscale">✨ Làm nét ảnh (AI ×4)</button><small class="note">Ảnh ${m.w}×${m.h}: nên làm nét trước khi đẩy máy sát.</small></div>`:'';
   h+=`<p class="note">Ảnh ngang trong khung dọc: chọn “Vừa khung + nền mờ”.</p></div>`;
   if(m&&(m.kind==='image'||m.kind==='video'))h+=cineProps(s)}
  h+=`<div class="grp adv"><h3>Màu sắc & lớp phủ</h3>${F.sel('b:filter','Bộ lọc màu',FILTERS)}${F.rng('b:dim','Làm tối nền',0,.85,.05)}${F.chk('b:vig','Viền tối (vignette)')}</div>`}
 else if(tab==='text'){const L=curT();
  h+=`<div class="grp"><h3>Lớp chữ của cảnh ${selS+1}</h3><div class="layers">${s.texts.map((t,i)=>`<div class="ly" data-ly="${i}" aria-current="${i===selT}" tabindex="0" role="button"><span>${esc(t.text||'(trống)')}</span></div>`).join('')||'<div class="empty">Cảnh chưa có chữ</div>'}</div><div class="bar"><button class="btn sm" data-act="t-add">＋ Thêm chữ</button>${L?'<button class="btn sm" data-act="t-dup">Nhân bản</button><button class="btn sm" data-act="t-up">Lên trên</button><button class="btn sm" data-act="t-del">Xoá</button>':''}</div>${L?'<p class="note">Phím mũi tên dịch chữ (Shift: bước lớn) · Delete xoá lớp chữ.</p>':''}</div>`;
  if(L){const fopts=[...FONTS.map(f=>[f[0],f[0]+(f[0]==='Bebas Neue'?' (không dấu)':'')]),...CUSTOM.map(f=>[f,f+' (tải lên)'])];
   h+=`<div class="grp"><h3>Kiểu nhanh</h3><div class="tg">${STYLES.map((s,i)=>`<button data-style="${i}">${s[0]}</button>`).join('')}</div></div>`;
   h+=`<div class="grp"><h3>Nội dung & font</h3>${F.txt('t:text','Chữ (Enter để xuống dòng)')}<div class="row">${F.sel('t:font','Font',fopts)}${F.sel('t:weight','Độ đậm',[[400,'Thường'],[500,'Vừa'],[700,'Đậm'],[800,'Rất đậm'],[900,'Đậm nhất']])}</div><button class="btn sm" data-act="font-up">Tải font riêng (.ttf, .otf, .woff)</button>${F.rng('t:size','Cỡ chữ',16,320,1,'px')}<div class="row">${F.col('t:color','Màu chữ')}${F.sel('t:align','Căn lề',[['center','Giữa'],['left','Trái'],['right','Phải']])}</div><div class="row adv">${F.rng('t:lh','Giãn dòng',.8,2,.05)}${F.rng('t:ls','Giãn chữ',-5,30,1,'px')}</div>${F.chk('t:upper','VIẾT HOA')}</div>`;
   h+=`<div class="grp"><h3>Vị trí</h3><div class="row">${F.rng('t:x','Ngang',0,100,.5,'%')}${F.rng('t:y','Dọc',0,100,.5,'%')}</div>${F.rng('t:maxW','Độ rộng tối đa',20,100,1,'%')}${s.bg.type==='media'&&MEDIA[s.bg.media]&&MEDIA[s.bg.media].kind==='image'?F.chk('t:behind','Đặt chữ phía sau chủ thể (AI tách người/vật ra trước chữ)',1)+(L.behind?`<p class="note">${esc(depthStatus(s.bg.media,s.bg)||'Đang chuẩn bị…')}</p>`:''):''}<div class="bar"><button class="btn sm" data-pos="15">Trên</button><button class="btn sm" data-pos="50">Giữa</button><button class="btn sm" data-pos="72">Dưới (an toàn)</button></div><p class="note">Khi kéo, chữ tự hít vào đường giữa (giữ Alt để tắt).</p></div>`;
   h+=`<div class="grp adv"><h3>Viền, bóng & nền chữ</h3><div class="row">${F.col('t:stroke','Màu viền')}${F.rng('t:strokeW','Độ dày viền',0,24,1)}</div>${F.sel('t:shadow','Đổ bóng',[['none','Không'],['soft','Mềm'],['hard','Cứng'],['glow','Phát sáng (neon)']])}${F.sel('t:box','Nền chữ',[['none','Không'],['box','Hộp bo góc'],['line','Dải theo từng dòng']],1)}${L.box!=='none'?`<div class="row">${F.col('t:boxColor','Màu nền')}${F.rng('t:boxOp','Độ đục',0,1,.05)}</div>`:''}</div>`;
   h+=`<div class="grp"><h3>Hiệu ứng chữ</h3><div class="row">${F.sel('t:anIn','Hiệu ứng vào',TIN,1)}${F.num('t:inD','Thời gian vào (s)',.05,10,.05)}</div>${L.anIn==='chunks'?F.sel('t:chunk','Số từ mỗi cụm',[[1,'1 từ'],[2,'2 từ'],[3,'3 từ'],[4,'4 từ'],[5,'5 từ']])+'<p class="note">Chữ hiện từng cụm theo nhịp giọng đọc (kiểu phụ đề Shorts).</p>':''}<div class="row">${F.sel('t:anOut','Hiệu ứng ra',TOUT)}${F.num('t:outD','Thời gian ra (s)',.05,5,.05)}</div><div class="row">${F.num('t:start','Hiện từ giây',0,120,.1)}${F.num('t:end','Ẩn ở giây (0 = hết cảnh)',0,120,.1)}</div>${L.anIn!=='chunks'?F.chk('t:kar','Tô sáng từng từ (karaoke)',1)+(L.kar?F.col('t:hl','Màu tô sáng'):''):''}<button class="btn sm" data-act="t-replay">▶ Xem lại hiệu ứng</button></div>`}}
 else if(tab==='kids')h+=kidsProps(s);
 else if(tab==='trans'){const last=selS>=P.scenes.length-1;
  h+=`<div class="grp"><h3>Chuyển từ cảnh ${selS+1} sang cảnh ${selS+2}</h3>${last?'<p class="note">Cảnh cuối không có chuyển cảnh. Chọn một cảnh khác ở danh sách.</p>':`<div class="tg">${TRANS.map(t=>`<button data-trans="${t[0]}" aria-pressed="${s.trans.type===t[0]}">${t[1]}</button>`).join('')}</div>${F.rng('tr:d','Thời lượng chuyển',.2,2,.05,'s')}<p class="note">Bấm một kiểu để xem thử ngay.</p>`}</div>`;
  h+=`<div class="grp adv"><h3>Áp dụng hàng loạt</h3><div class="bar"><button class="btn sm" data-act="tr-all">Dùng kiểu này cho mọi cảnh</button><button class="btn sm" data-act="tr-rand">Ngẫu nhiên mỗi cảnh</button></div></div>`}
 else if(tab==='audio'){
  {const lib=Object.values(PIPER.stored),spk=Math.max(1,...lib.map(m=>m.speakers||1)),qVi=Math.max(-1,...vList(1).map(vQ));
  h+=`<div class="grp"><h3>Giọng đọc</h3>${voiceSelect(1)}${voiceSelect(0)}<div class="row">${F.rng('vo:rate','Tốc độ đọc',.7,1.4,.05,'×')}${hasAI()?F.rng('vo:var','Độ biểu cảm (giọng AI)',.3,1.3,.05):''}</div>${spk>1?(()=>{const mm=lib.find(x=>(x.speakers||1)>1),so=mm&&spkOptions(mm.name,mm.speakers);return so?F.sel('vo:spk','Người đọc (giọng AI nhiều người)',so):F.num('vo:spk','Người đọc (giọng AI nhiều người) 0–'+(spk-1),0,spk-1,1)})():''}
  <div class="bar"><button class="btn sm" data-act="say-vi">▶ Nghe thử tiếng Việt</button><button class="btn sm" data-act="say-en">▶ Nghe thử tiếng Anh</button></div>
  ${hasAI()?'<button class="btn pri" data-act="gen-all">Tạo giọng đọc cho mọi cảnh</button><p class="note">Đọc lời của từng cảnh bằng giọng AI đã chọn và đưa vào video. Cảnh có file mp3 hoặc giọng ghi âm được giữ nguyên.</p>':'<p class="note">Giọng của máy chỉ để nghe thử. Muốn giọng đọc có trong video: ghi âm (🎙 ở thẻ Cảnh), chèn file mp3, hoặc thêm giọng AI.</p>'}
  ${F.chk('g:autoDur','Tự căn thời lượng mọi cảnh (theo giọng, chữ, chuyển cảnh)',1)}<div class="row adv">${F.num('g:pauseIn','Nghỉ sau chuyển cảnh, trước khi đọc (giây)',0,3,.05)}${F.num('g:pauseOut','Nghỉ sau khi đọc xong (giây)',0,3,.05)}</div><p class="note">Giọng mỗi cảnh chỉ bắt đầu khi hiệu ứng chuyển cảnh đã chạy xong.</p><button class="btn sm" data-act="dur-all">Căn lại tất cả cảnh</button><button class="btn sm adv" data-act="dur-measure">Đo thời lượng bằng giọng nghe thử</button>${F.chk('vo:preview','Đọc lời khi phát xem trước (cảnh chưa có giọng)')}</div>`;
  h+=`<div class="grp"><h3>Nhân vật · hội thoại</h3>${P.chars.length?P.chars.map(charCard).join(''):'<p class="note">Chưa có nhân vật. Dán kịch bản dạng “Tên: lời thoại” ở ✨ Tạo từ kịch bản là tool tự tạo nhân vật, hoặc thêm thủ công.</p>'}<div class="bar"><button class="btn sm" data-act="ch-add">＋ Thêm nhân vật</button>${P.chars.length?'<button class="btn sm" data-act="ch-auto">Tự gán giọng theo giới tính</button>':''}</div><p class="note">Mỗi nhân vật một giọng riêng. Giọng nam/nữ: nạp thêm giọng AI phù hợp, hoặc dùng giọng AI nhiều người đọc rồi chọn người đọc khác nhau.</p></div>`;
  h+=`<div class="grp adv"><h3>Phát âm</h3>${F.chk('vo:norm','Tự chuẩn hoá tiếng Việt: số, tiền, ngày giờ, đơn vị, viết tắt, chữ in hoa, từ tiếng Anh thông dụng')}
  <p class="note">Từ điển phát âm: chữ ở cột trái sẽ được đọc như cột phải (không đổi chữ hiện trên video).</p>
  <div class="layers">${(P.dict||[]).map((d,i)=>`<div class="row" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;align-items:end">${F.inp('d'+i+':a','Viết')}${F.inp('d'+i+':b','Đọc thành')}<button class="btn sm" data-act="dict-del" data-i="${i}" aria-label="Xoá từ">✕</button></div>`).join('')}</div>
  <button class="btn sm" data-act="dict-add">＋ Thêm từ</button>
  <label class="f"><span>Thử câu</span><input type="text" id="dictTest" value="Giảm 50k, còn 199.000đ tại TP.HCM lúc 7h30"></label>
  <div class="bar"><button class="btn sm" data-act="dict-show">Xem chữ sẽ đọc</button><button class="btn sm" data-act="dict-say">▶ Nghe</button></div><p class="note" id="dictOut"></p></div>`;
  {const rows=[...Object.values(PIPER.stored).map(m=>['piper:'+m.name,m.name,'Giọng AI · '+(m.lang==='vi'?'Việt':'Anh')]),...[...vListAll(1),...vListAll(0)].map(v=>['dev:'+v.name,v.name.replace(/ - .*$/,''),'Giọng máy · '+(v.lang.toLowerCase().startsWith('vi')?'Việt':'Anh')+' · '+vTag(vQ(v))])],nh=rows.filter(r=>isHidden(r[0])).length;
  h+=`<div class="grp adv"><h3>Ẩn / hiện giọng</h3><p class="note">Giọng bị ẩn không xuất hiện trong mọi ô chọn giọng. Giọng của máy không xoá được, chỉ ẩn được.</p><div class="layers">${rows.map(r=>`<div class="ly"><span${isHidden(r[0])?' style="opacity:.45"':''}>${esc(r[1])}<small class="note" style="display:block">${esc(r[2])}${isHidden(r[0])?' · đang ẩn':''}</small></span><button class="btn sm" data-act="v-hide" data-id="${esc(r[0])}">${isHidden(r[0])?'Hiện':'Ẩn'}</button></div>`).join('')||'<p class="note">Chưa có giọng nào.</p>'}</div>${nh?`<button class="btn sm" data-act="v-unhide-all">Hiện lại tất cả (${nh})</button>`:''}</div>`}
  h+=`<div class="grp"><h3>Thư viện giọng AI</h3>${PIPER_OK===false?'<span class="tag bad">Bản này thiếu bộ chạy giọng AI</span><p class="note">Giọng AI cần các thư mục <b>ort/</b> và <b>piper/</b> đặt cạnh file HTML (bản tự host, ví dụ GitHub Pages). Ở đây hãy dùng 🎙 Ghi âm hoặc chèn file mp3 cho từng cảnh.</p>':''}${lib.length?`<div class="layers">${lib.map(m=>`<div class="ly"><span>${esc(m.name)}<small class="note" style="display:block">${m.lang==='vi'?'Tiếng Việt':'Tiếng Anh'}${m.builtin?' · có sẵn trong gói':' · '+(m.size/1048576).toFixed(0)+' MB'}${m.speakers>1?' · '+m.speakers+' người đọc':''}</small></span><button class="btn sm" data-act="pv-play" data-name="${esc(m.name)}" aria-label="Nghe thử">▶</button>${m.builtin?'<span class="tag ok">Có sẵn</span>':`<button class="btn sm" data-act="pv-save" data-name="${esc(m.name)}" title="Tải 2 file .onnx + .onnx.json để cài vào gói offline" aria-label="Tải về giọng ${esc(m.name)}">⬇</button><button class="btn sm" data-act="pv-del" data-name="${esc(m.name)}">Xoá</button>`}</div>`).join('')}</div>`:`<p class="note">Chưa có giọng AI nào.${qVi<2?' Giọng tiếng Việt của máy này là loại '+(qVi<0?'không có':vTag(qVi))+', nên thêm một giọng AI tiếng Việt.':''}</p>`}
  <p class="note">Tool chỉ nhận giọng có giấy phép cho phép dùng thương mại. Các giọng ryan, lessac, vivos, 25hours (dữ liệu phi thương mại hoặc không rõ giấy phép) bị từ chối và tự gỡ.</p>
  <button class="btn" data-act="pv-load"${PIPER_OK===false?' disabled':''}>＋ Thêm giọng AI (.onnx + .onnx.json)</button>
  <details${lib.length?'':' open'}><summary class="note" style="cursor:pointer">Tải giọng AI ở đâu?</summary><p class="note">Mở một link, tải <b>cả 2 file</b> .onnx và .onnx.json, rồi bấm Thêm giọng AI và chọn cả hai. Giọng được lưu trong trình duyệt này.</p>${PIPER_LINKS.map(l=>`<p class="note" style="margin:6px 0"><a href="${l[3]}" target="_blank" rel="noopener" style="color:var(--ac2)">${l[1]}</a> · ${l[2]}</p>`).join('')}</details></div>`}
  h+=`<div class="grp"><h3>💬 Phụ đề tự động</h3><p class="note">AI nghe giọng đọc của từng cảnh (ghi âm, mp3 hoặc giọng AI), thêm lớp phụ đề kiểu Shorts khớp từng từ, và làm tệp .SRT chính xác. Chạy offline.</p><div class="row"><label class="f"><span>Ngôn ngữ của giọng</span><select data-b="g:capLang">${[['auto','Tự nhận theo lời đọc'],['vi','Tiếng Việt'],['en','English']].map(o=>`<option value="${o[0]}"${(P.capLang||'auto')===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select></label></div><button class="btn sm" data-act="asr-all">💬 Phụ đề cho mọi cảnh có giọng</button></div>`;
  h+=`<div class="grp"><h3>Nhạc nền</h3>${fileRow('m:media','Chọn nhạc','music')}${MEDIA[P.music.media]?`<div class="bar" style="align-items:center"><button class="btn sm" data-act="beat">🥁 Cắt cảnh theo nhịp</button><select id="beat-per" aria-label="Số phách mỗi cảnh">${[[2,'2 phách/cảnh'],[4,'4 phách/cảnh'],[8,'8 phách/cảnh']].map(o=>`<option value="${o[0]}"${(P.beatPer||4)==o[0]?' selected':''}>${o[1]}</option>`).join('')}</select>${MEDIA[P.music.media].beatInfo?'<span class="tag">'+MEDIA[P.music.media].beatInfo.bpm+' BPM</span>':''}</div>`:''}${F.rng('m:vol','Âm lượng',0,1.5,.05)}<div class="row">${F.num('m:fadeIn','Tăng dần đầu (s)',0,10,.1)}${F.num('m:fadeOut','Giảm dần cuối (s)',0,10,.1)}</div><div class="row">${F.num('m:offset','Bắt đầu từ giây của bài',0,600,.5)}<div style="align-self:end">${F.chk('m:loop','Lặp lại nếu bài ngắn')}</div></div></div>`;
  h+=`<div class="grp adv"><h3>Hiệu ứng âm thanh</h3>${F.chk('g:sfx','Tiếng “vút” ở mỗi chuyển cảnh')}${F.rng('g:sfxVol','Âm lượng hiệu ứng',0,1,.05)}</div>`}
 else{
  h+=`<div class="grp"><h3>Xuất video</h3><div class="row">${F.sel('g:fps','Khung hình/giây',[[24,'24 fps'],[25,'25 fps'],[30,'30 fps'],[60,'60 fps']])}${F.sel('g:quality','Chất lượng',[['standard','Tiêu chuẩn'],['high','Cao'],['max','Rất cao']])}</div><p class="note">MP4 · H.264 + AAC · ${P.w}×${P.h}. Dùng Chrome hoặc Edge trên máy tính để xuất nhanh nhất.</p><div class="bar"><button class="btn pri" data-act="export">Xuất MP4</button><button class="btn" data-act="thumb">Ảnh thumbnail (PNG)</button></div><p class="note">Thumbnail lấy đúng khung hình đang hiện ở màn hình xem trước.</p></div>`;
  h+=`<div class="grp"><h3>Phụ đề</h3><p class="note">Xuất lời đọc thành file phụ đề, khớp thời gian với video. Tải lên YouTube/TikTok để có phụ đề bật/tắt được và tốt cho tìm kiếm.</p><div class="bar"><button class="btn sm" data-act="subs-srt">Tải .SRT</button><button class="btn sm" data-act="subs-vtt">Tải .VTT</button><button class="btn sm" data-act="subs-copy">Sao chép</button></div></div>`;
  h+=`<div class="grp adv"><h3>Lớp phủ toàn video</h3>${F.chk('g:pb','Thanh tiến trình ở đáy',1)}${P.pb?F.col('g:pbColor','Màu thanh'):''}<label class="f"><span>Chữ watermark (để trống nếu không cần)</span><input type="text" data-b="g:wm" value="${esc(P.wm)}" placeholder="@tenkenh"></label>${F.chk('g:guides','Hiện vùng bị che trên TikTok/Shorts (chỉ khi xem trước)',1)}</div>`;
  h+=`<div class="grp"><h3>📦 Gói mô hình AI</h3><div class="layers">${PACKS.map(([k,l])=>`<div class="ly"><span>${PACK_ST[k]===true?'✓':PACK_ST[k]===false?'✗':'…'} ${k}<small class="note" style="display:block">${esc(l)}</small></span></div>`).join('')}</div><p class="note">Bản nhẹ chỉ có bộ chạy; tải gói cần dùng rồi giải nén vào thư mục công cụ (cạnh index.html) và mở lại. Bản đầy đủ đã có sẵn gói camera và video.</p></div>`;
  if(PACKS.some(([k])=>PACK_ST[k]===undefined))Promise.all(PACKS.map(([k])=>packCheck(k))).then(()=>{if(tab==='proj'){renderProps();fillProjList()}});
  h+=`<div class="grp"><h3>⚖️ Giấy phép mô hình AI</h3><label class="ck"><input type="checkbox" data-act="safe-mode"${SAFE()?' checked':''}> Chỉ dùng mô hình có giấy phép thương mại rõ ràng</label><p class="note">${SAFE()?'Đang bật: tách chủ thể dựa trên chiều sâu (không dùng IS-Net), tắt làm mượt khung hình bằng RIFE, phụ đề chỉ dùng mô hình tiếng Anh (LibriSpeech). Vẫn dùng: Depth Anything V2 Small (Apache-2.0), MI-GAN (MIT), Real-ESRGAN (BSD-3).':'Đang tắt: dùng mọi mô hình. Bật lên nếu video dùng cho mục đích thương mại và bạn chưa tự kiểm tra giấy phép của IS-Net, RIFE và mô hình nhận giọng tiếng Việt (xem GIAY-PHEP.md).'}</p></div>`;
  h+=`<div class="grp"><h3>Dự án của bạn</h3>${F.inp('g:name','Tên dự án đang mở')}<p class="note">Tự lưu trong trình duyệt này, gồm cả ảnh, video, nhạc và giọng đã tạo.</p><div class="layers" id="projList"><p class="note">Đang tải…</p></div><div class="bar"><button class="btn sm" data-act="p-new">＋ Dự án mới</button><button class="btn sm" data-act="p-dup">Nhân bản dự án này</button><button class="btn sm" data-act="p-sample">Dự án mẫu</button></div><div class="bar"><button class="btn sm" data-act="p-save">Xuất dự án (.json)</button><button class="btn sm" data-act="p-save-full">📦 Xuất trọn gói (.json)</button><button class="btn sm" data-act="p-open">Nhập dự án (.json)</button><button class="btn sm" data-act="script">Tạo từ kịch bản</button></div><p class="note">“Xuất dự án” chỉ chứa nội dung (nhẹ). “Xuất trọn gói” kèm ảnh, video, nhạc, giọng và kết quả AI (chiều sâu, vùng chủ thể đã sửa, nền đã vá): mở trên máy khác không phải chèn lại tệp hay chạy lại AI. Nhập dự án nhận cả hai loại.</p></div>`;
  h+=`<div class="grp adv"><h3>Làm hàng loạt</h3><p class="note">Dán bảng (từ Excel hoặc Google Sheets): mỗi dòng thành một video, dùng khung hình, nhạc, giọng và phong cách của dự án đang mở. Tải về một file .zip.</p><button class="btn" data-act="batch">Mở công cụ làm hàng loạt</button></div>`}
 pp.innerHTML=h}
function setVal(el){const[pre,k]=el.dataset.b.split(':'),o=tgt(pre);if(!o)return;if(pre==='ck'&&k==='at'){o.t=clamp((parseFloat(el.value)||0)/cur().dur);cur().bg.keys.sort((a,b)=>a.t-b.t);CK_SEL=cur().bg.keys.indexOf(o);dirty=true;return}if(pre==='s'&&k==='dur')o.manualDur=true;if(/^c\d+$/.test(pre))queueMicrotask(()=>syncCharTags(o));let v=el.type==='checkbox'?el.checked:el.value;if(el.type==='range'||el.type==='number'||typeof o[k]==='number')v=parseFloat(v)||0;o[k]=v;
 if(pre==='b'&&o.type==='sketch'){drTiming(cur());dirty=true}if(pre==='s'&&k==='speaker'&&o.bg&&o.bg.type==='stick'){o.bg.who=v;if(v&&!(o.bg.cast||[]).some(c=>c.id===v))(o.bg.cast=o.bg.cast||[]).push({id:v,act:'auto'})}if(pre==='s'&&k==='dur'&&cur().bg.type==='sketch')drTiming(cur());
 if(el.type==='range'){const out=el.parentElement.querySelector('output');if(out)out.textContent=v+(el.dataset.u||'')}
 if(k==='font'||k==='weight'){const L=curT();if(L)document.fonts.load(`${L.weight} 40px "${L.font}"`,'Tiếng Việt').then(()=>{dirty=true;drawThumbs(selS)}).catch(()=>{})}
 if(k==='aspect')setupPreview();
 if(pre==='g'&&k==='guides')$('#bGuides').setAttribute('aria-pressed',!!v);
 if(pre==='b'&&k==='keepAudio'&&v){const m=MEDIA[o.media];if(m&&m.audioP)m.audioP.then(()=>softRender())}
 dirty=true;hist();drawThumbs(selS);if(['dur','d','vin'].includes(k)||(pre==='tr')){renderTimeline();renderScenes()}
 if(pre==='t'&&k==='text'){const ly=document.querySelector(`[data-ly="${selT}"] span`);if(ly)ly.textContent=v||'(trống)'}}
$('#pp').addEventListener('input',e=>{const el=e.target.closest('[data-b]');if(el)setVal(el)});
$('#pp').addEventListener('change',e=>{const sc2=e.target.closest('[data-stchar]');if(sc2){const ch=P.chars.find(c=>c.id===sc2.dataset.stchar);if(ch){const k=sc2.dataset.k,v=sc2.value;if(k==='preset'){if(v)stApplyPreset(ch,v)}else if(k==='rate')ch.rate=parseFloat(v)||1;else ch[k]=v;if(k==='voice'||k==='rate')toast('Bấm 🔊 Đọc lại lời các cảnh để nghe giọng mới');commit();dirty=true;drawThumbs();renderProps()}return}const sa=e.target.closest('[data-stact]');if(sa){const s=cur();if(s&&s.bg.cast&&s.bg.cast[+sa.dataset.stact]){s.bg.cast[+sa.dataset.stact].act=sa.value;commit();dirty=true;drawThumbs(selS)}return}const el=e.target.closest('[data-b]');if(!el)return;setVal(el);if(el.hasAttribute('data-r')||el.dataset.b==='s:dur'||el.dataset.b==='s:script'){renderProps();renderScenes();renderTimeline()}});
$('#pp').addEventListener('keydown',e=>{const ly=e.target.closest('[data-ly]');if(ly&&(e.key==='Enter'||e.key===' ')){e.preventDefault();ly.click()}});

/* ---------- microphone voice-over ---------- */
async function toggleRec(s){if(REC){const r=REC;REC=null;clearInterval(r.iv);try{r.mr.stop()}catch(e){}return}
 if(!navigator.mediaDevices||!window.MediaRecorder){toast('Trình duyệt này không hỗ trợ ghi âm');return}
 let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){modal(`<h2>Không mở được micro</h2><p>${e&&e.name==='NotAllowedError'?'Bạn chưa cho phép dùng micro, hoặc trang đang chạy trong khung không được cấp quyền micro.':'Không tìm thấy micro trên máy này.'}</p><p class="note">Cách khác: ghi âm bằng điện thoại rồi bấm “Chèn file mp3”.</p><button class="btn" data-m="close">Đóng</button>`);return}
 if(playing)pause();const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
 const mr=new MediaRecorder(stream,mime?{mimeType:mime}:undefined),chunks=[],idx=P.scenes.indexOf(s);
 mr.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
 mr.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());try{const type=mr.mimeType||mime||'audio/webm',blob=new Blob(chunks,{type}),ext=/mp4/.test(type)?'m4a':/ogg/.test(type)?'ogg':'webm';
   if(blob.size<800)throw new Error('Bản ghi quá ngắn');const f=new File([blob],`ghi-am-canh-${idx+1}.${ext}`,{type}),id=await loadAudio(f);const old=MEDIA[s.voice.media];if(old&&old.ai)delete MEDIA[s.voice.media];s.voice.media=id;s.manualDur=false;
   if(P.autoFit)fitVoice(s);commit();renderAll();toast('Đã ghi giọng · '+MEDIA[id].dur.toFixed(1)+' giây')}catch(e){toast('Không lưu được bản ghi: '+(e.message||e));renderProps()}};
 REC={mr,scene:s,t0:performance.now(),iv:setInterval(()=>{const b=document.querySelector('[data-act="rec"]');if(b&&REC)b.textContent='■ Dừng ghi ('+Math.round((performance.now()-REC.t0)/1000)+'s)'},500)};mr.start(250);renderProps()}

/* ---------- subtitles (.srt / .vtt) from each scene's spoken line ---------- */
function subCues(){const tl=TL(),out=[];P.scenes.forEach((s,i)=>{
  {const txt0=(String(s.script||'').trim()||s.texts.filter(L=>L.role==='cap').map(L=>L.text).join(' ')).replace(/\n/g,' ').trim(),ws=txt0.split(/\s+/).filter(Boolean),sw=speechWin(i,tl),WT=ws.length?wordTimes(s,sw,ws.length):null;
   if(WT){const c=charOf(s);let a=0;while(a<ws.length){let b=a+1;while(b<ws.length&&b-a<8&&WT[b][0]-WT[b-1][1]<.45)b++;out.push({a:tl[i].start+WT[a][0],b:tl[i].start+Math.max(WT[b-1][1],WT[a][0]+.5),text:(c&&a===0?c.name+': ':'')+ws.slice(a,b).join(' ')});a=b}return}}let txt=(s.script||'').trim();if(!txt)txt=s.texts.filter(L=>L.role!=='name'&&L.role!=='tr').map(L=>L.text.replace(/\n/g,' ')).join(' ').trim();if(!txt)return;
  const c=charOf(s),sw=speechWin(i,tl),st=tl[i].start,vis=i<tl.length-1?tl[i+1].start:tl[i].end;let a=st+(sw?sw.t0:.1),b=Math.min(vis,st+(sw?sw.t1+.2:s.dur));if(b-a<.6)b=Math.min(tl[i].end,a+.6);
  const words=txt.split(/\s+/).filter(Boolean),parts=[];for(let k=0;k<words.length;k+=12)parts.push(words.slice(k,k+12).join(' '));const wt=parts.map(p=>p.length),all=wt.reduce((x,y)=>x+y,0)||1;let t=a;
  parts.forEach((p,k)=>{const d=(b-a)*wt[k]/all;out.push({a:t,b:t+d,text:(c&&k===0?c.name+': ':'')+p});t+=d})});return out}
const tc=(t,sep)=>{const ms=Math.round(t*1000),h=Math.floor(ms/3600000),m=Math.floor(ms/60000)%60,s=Math.floor(ms/1000)%60,r=ms%1000,p=(n,l=2)=>String(n).padStart(l,'0');return p(h)+':'+p(m)+':'+p(s)+sep+p(r,3)};
const subWrap=t=>{if(t.length<=42)return t;const w=t.split(' ');let best=t,bd=1e9;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),d=Math.abs(a.length-b.length);if(d<bd){bd=d;best=a+'\n'+b}}return best};
function buildSubs(kind){const cs=subCues();if(!cs.length)return'';if(kind==='vtt')return'WEBVTT\n\n'+cs.map((c,i)=>`${i+1}\n${tc(c.a,'.')} --> ${tc(c.b,'.')}\n${subWrap(c.text)}`).join('\n\n')+'\n';return cs.map((c,i)=>`${i+1}\n${tc(c.a,',')} --> ${tc(c.b,',')}\n${subWrap(c.text)}`).join('\n\n')+'\n'}
const baseName=()=>((P.name||'video').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'video');
async function saveSubs(kind){const t=buildSubs(kind);if(!t){toast('Chưa có lời đọc hay chữ nào để làm phụ đề');return}await saveFile(baseName()+'.'+kind,new Blob([t],{type:kind==='vtt'?'text/vtt':'application/x-subrip'}))}

$('#pp').addEventListener('click',async e=>{const s=cur();if(tab==='kids'&&s&&e.target.closest('[data-k]')){await kidsClick(e,s);return}const g=e.target.closest('[data-grad]');if(g){[s.bg.c1,s.bg.c2]=g.dataset.grad.split(',');commit();renderProps();renderScenes();dirty=true;return}
 const ly=e.target.closest('[data-ly]');if(ly){selT=+ly.dataset.ly;renderProps();return}
 const st=e.target.closest('[data-style]');if(st){Object.assign(curT(),STYLES[+st.dataset.style][1]);const L=curT();document.fonts.load(`${L.weight} 40px "${L.font}"`,'Tiếng Việt').finally(()=>{dirty=true;drawThumbs(selS)});commit();renderProps();return}
 const po=e.target.closest('[data-pos]');if(po){curT().y=+po.dataset.pos;curT().x=50;commit();renderProps();dirty=true;return}
 const tr=e.target.closest('[data-trans]');if(tr){s.trans.type=tr.dataset.trans;commit();renderProps();renderScenes();renderTimeline();const tl=TL(),x=tl[selS];if(x.td>0){pause();seek(Math.max(0,tl[selS+1].start-.5));stopAt=tl[selS+1].start+x.td+.5;play()}return}
 const a=e.target.closest('[data-act]')?.dataset.act;if(!a)return;
 try{switch(a){
 case'media':{const[f]=await pick($('#fMedia'));if(!f)return;const id=await loadVisual(f),m=MEDIA[id];s.bg.media=id;s.bg.vin=0;if(m.kind==='video'){s.dur=Math.min(60,Math.max(.5,Math.round(m.dur*10)/10));s.bg.motion='none'}break}
 case'media-x':s.bg.media='';break;
 case'cine-look':{const L=CINE_LOOKS[+e.target.closest('[data-look]').dataset.look];if(L)Object.assign(s.bg,L[1]);break}
 case'cine-all':{const moves=['dolly','orbitR','truckL','pullback','crane','orbitL','float','vertigo','truckR','fpv'];let n=0;P.scenes.forEach((x,i)=>{const mm=MEDIA[x.bg.media];if(x.bg.type==='media'&&mm&&mm.kind==='image'){const L=CINE_LOOKS[s.bg.cine==='none'?1:0];const src=s.bg.cine==='none'?L[1]:Object.fromEntries(Object.keys(CINE_DEF).map(k=>[k,s.bg[k]]));Object.assign(x.bg,src,{cine:moves[n%moves.length]});n++}});toast(n?'Đã bật camera điện ảnh cho '+n+' cảnh ảnh':'Chưa có cảnh nào dùng ảnh');break}
 case'cine-off':s.bg.cine='none';break;
 case'cine-view':CINE_VIEW=e.target.closest('[data-v]').dataset.v;renderProps();dirty=true;return;
 case'cine-retry':{const E=DEPTH[s.bg.media];if(E){E.aiP=null;E.err=''}cineAnalyze(s.bg.media,wantLayers(s.bg));renderProps();return}
 case'cine-model':{const[f]=await pick($('#fDepth'));if(!f)return;const buf=await f.arrayBuffer();await idb.put('depthmodel',{name:f.name,buf});DEPTH_OVR=f.name;AI.loaded={};for(const k in DEPTH){DEPTH[k].ai=null;DEPTH[k].layers=null;DEPTH[k].err='';try{await idb.del('depth:'+k)}catch(z){}}toast('Đã nạp mô hình chiều sâu: '+f.name);break}
 case'cine-ep':aiReset(false);try{localStorage.removeItem('xv-ai-ep')}catch(z){}toast('Lần chạy AI tới sẽ thử lại GPU');return;
 case'brush':{const tool=e.target.closest('[data-tool]').dataset.tool,prev=CINE_BRUSH;
  if(tool==='done'){CINE_BRUSH=null;if(prev&&prev.maskDirty){toast('Đang vá lại nền theo vùng chủ thể mới…');maskCommit(s.bg.media).then(()=>{dirty=true;softRenderCine()})}}
  else{if(playing)pause();CINE_BRUSH={sc:s,tool,r:prev&&prev.r||.06,undo:prev&&prev.undo||[],maskDirty:prev&&prev.maskDirty}}renderProps();dirty=true;return}
 case'subj-undo':{const B=CINE_BRUSH,E=DEPTH[s.bg.media];if(B&&B.undo.length&&E&&E.mask){E.mask.data=B.undo.pop();E.mask.ver++;dirty=true}return}
 case'subj-reset':{const E=DEPTH[s.bg.media];if(E){try{await idb.del(segKey(s.bg.media));await idb.del(bgKey(s.bg.media))}catch(z){}E.mask=null;bgRelease(E);E.bgBlob=null;E.layers=null;E.noLayer=false;E.err='';E.aiP=null;CINE_BRUSH=null;cineAnalyze(s.bg.media,true);toast('Đang để AI tách lại chủ thể…')}renderProps();return}
 case'brush-clear':s.bg.flow=null;break;
 case'safe-mode':{try{localStorage.setItem('xv-safe',e.target.checked?'1':'0')}catch(z){}for(const k in DEPTH){const E=DEPTH[k];bgRelease(E);E.mask=null;E.bgBlob=null;E.layers=null;E.noLayer=false;E.err=''}aiReset(false);toast(SAFE()?'Đã bật chế độ giấy phép thương mại rõ ràng':'Đã tắt chế độ giấy phép thương mại');renderProps();dirty=true;return}
 case'asr-one':{modal(`<h2>AI đang nghe giọng đọc…</h2><p class="note">Lần đầu cần nạp mô hình nhận giọng (khoảng 80 MB), mất vài giây đến nửa phút.</p><div class="prog"><i id="asr-pg" style="width:5%"></i></div>`);try{const n=await captionScene(s,p=>{const e=$('#asr-pg');if(e)e.style.width=(5+p*95)+'%'});toast(n?'Đã thêm phụ đề khớp '+n+' từ':'AI không nghe thấy lời nào')}finally{hideModal()}break}
 case'asr-all':{const list=P.scenes.filter(x=>MEDIA[x.voice.media]&&MEDIA[x.voice.media].buf);if(!list.length){toast('Chưa cảnh nào có giọng đọc');return}modal(`<h2>Đang làm phụ đề cho ${list.length} cảnh…</h2><p class="note" id="asr-st"></p><div class="prog"><i id="asr-pg" style="width:2%"></i></div>`);
  try{let k=0,w=0;for(const x of list){$('#asr-st')&&($('#asr-st').textContent='Cảnh '+(P.scenes.indexOf(x)+1));w+=await captionScene(x,p=>{const e=$('#asr-pg');if(e)e.style.width=((k+p)/list.length*100)+'%'});k++}toast('Đã làm phụ đề '+list.length+' cảnh · '+w+' từ')}finally{hideModal()}break}
 case'st-face':{const ch=P.chars.find(c=>c.id===e.target.closest('[data-act]').dataset.ch);const f=(await pick($('#fMulti'))).find(f=>/^image\//.test(f.type));if(!ch||!f)return;modal('<h2>AI đang cắt đầu từ ảnh…</h2><div class="prog"><i style="width:50%"></i></div>');try{ch.face=await loadVisual(f);await stHead(ch.face)}finally{hideModal()}break}
 case'st-sprite':{const ch=P.chars.find(c=>c.id===e.target.closest('[data-act]').dataset.ch);const f=(await pick($('#fMulti'))).find(f=>/^image\//.test(f.type));if(!ch||!f)return;modal('<h2>AI đang tách nhân vật khỏi ảnh…</h2><div class="prog"><i style="width:50%"></i></div>');try{ch.sprite=await loadVisual(f);await stSprite(ch.sprite)}finally{hideModal()}break}
 case'st-nosprite':{const ch=P.chars.find(c=>c.id===e.target.closest('[data-act]').dataset.ch);if(ch)ch.sprite='';break}
 case'st-regen':{modal('<h2>Đang đọc lại lời các cảnh…</h2><div class="prog"><i style="width:50%"></i></div>');try{await genAll(true);for(const x of P.scenes)if(x.bg.type==='stick'&&MEDIA[x.voice.media]){x.voice.delay=x.voice.delay||.15;fitVoice(x)}}finally{hideModal()}break}
 case'st-noface':{const ch=P.chars.find(c=>c.id===e.target.closest('[data-act]').dataset.ch);if(ch)ch.face='';break}
 case'st-bgm':{const f=(await pick($('#fMulti'))).find(f=>/^(image|video)\//.test(f.type));if(!f)return;s.bg.bgMedia=await loadVisual(f);for(const x of P.scenes)if(x.bg.type==='stick'&&x.bg.place==='media'&&!x.bg.bgMedia)x.bg.bgMedia=s.bg.bgMedia;break}
 case'dr-img':{const f=(await pick($('#fMulti'))).find(f=>/^image\//.test(f.type));if(!f)return;s.bg.media=await loadVisual(f);drTiming(s);toast('Đang chuẩn bị nét vẽ cho ảnh mới…');break}
 case'beat':{const per=+($('#beat-per')&&$('#beat-per').value)||4;P.beatPer=per;const B=beatSync(per);toast('Nhạc '+B.bpm+' BPM · mỗi cảnh '+per+' phách, cắt đúng nhịp');break}
 case'upscale':{modal(`<h2>AI đang làm nét ảnh…</h2><p class="note">Ảnh được phóng ×4 rồi lưu thành ảnh mới cho cảnh. Vùng chủ thể đã sửa tay (nếu có) cần sửa lại.</p><div class="prog"><i id="up-pg" style="width:2%"></i></div>`);try{await upscaleMedia(s.bg.media,p=>{const e=$('#up-pg');if(e)e.style.width=(p*100)+'%'});toast('Ảnh đã được làm nét')}finally{hideModal()}break}
 case'ck-sel':{CK_SEL=+e.target.closest('[data-k]').dataset.k;const k=s.bg.keys[CK_SEL];if(k){pause();seek(TL()[selS].start+k.t*s.dur)}renderProps();return}
 case'ck-add':{const K=s.bg.keys||(s.bg.keys=[]),tl=TL()[selS],q=clamp((T-tl.start)/s.dur);const D=depthFor(s.bg.media,s.bg),c=camPath(s.bg,q);K.push({t:+q.toFixed(3),cx:+c.cx.toFixed(4),cy:+c.cy.toFixed(4),cz:+c.cz.toFixed(3),roll:+c.roll.toFixed(4),k:+c.k.toFixed(3)});K.sort((a,b)=>a.t-b.t);CK_SEL=K.findIndex(x=>Math.abs(x.t-q)<1e-3);break}
 case'ck-del':{if(s.bg.keys&&CK_SEL>=0)s.bg.keys.splice(CK_SEL,1);CK_SEL=Math.min(CK_SEL,(s.bg.keys||[]).length-1);break}
 case'ck-from':{modal(`<h2>Lấy đường máy quay từ kiểu có sẵn</h2><p class="note">Chọn một kiểu; công cụ tạo 3 điểm khoá (đầu, giữa, cuối) để bạn chỉnh tiếp.</p><div class="tg">${CINE.filter(c=>!['none','path'].includes(c[0])).map(c=>`<button data-m="ckf:${c[0]}">${esc(c[1])}</button>`).join('')}</div><div class="bar"><button class="btn" data-m="close">Đóng</button></div>`);return}
 case'brush-undo':{const f=s.bg.flow;if(f){if(f.arrows&&f.arrows.length&&f.lastA)f.arrows.pop();else if(f.strokes&&f.strokes.length){const g=f.groups||[];const n=g.pop()||1;f.strokes.splice(-n)}f.lastA=false}break}
 case'voice':{const[f]=await pick($('#fVoice'));if(!f)return;const old=MEDIA[s.voice.media];if(old&&old.ai)delete MEDIA[s.voice.media];s.voice.media=await loadAudio(f);if(P.autoFit&&fitVoice(s))toast('Cảnh dài '+s.dur.toFixed(1)+' giây cho khớp giọng');break}
 case'voice-x':s.voice.media='';break;
 case'rec':await toggleRec(s);return;
 case'v-play':{const m=MEDIA[s.voice.media];if(m&&m.buf)playBuf(m.buf);return}
 case'fit':case'dur-auto':s.manualDur=false;s.dur=autoDur(s,selS);break;
 case'dur-measure':{pause();modal(`<h2>Đang đo thời lượng</h2><p class="note" id="ms-st"></p><button class="btn" data-m="close">Dừng</button>`);
  for(let i=0;i<P.scenes.length&&$('#modal').classList.contains('on');i++){const sc=P.scenes[i],txt=scriptOf(sc).trim();if(!txt||MEDIA[sc.voice.media])continue;const el=$('#ms-st');if(el)el.textContent=`Cảnh ${i+1}/${P.scenes.length}: ${txt.slice(0,70)}`;
   const r=sceneVoice(sc);let sec=0;if(r&&r.type==='dev')sec=await speakDevice(txt,r.voice,r.rate||1);else if(r){const b=await synth(txt,r.name,r);sec=b.duration}if(sec>.3){sc.mDur=Math.round(sec*100)/100;sc.mText=txt;sc.manualDur=false}}
  stopSpeak();hideModal();toast('Đã đo và căn lại thời lượng');break}
 case'dur-all':P.scenes.forEach((x,i)=>{x.manualDur=false;x.dur=autoDur(x,i)});P.autoDur=true;toast('Đã căn lại '+P.scenes.length+' cảnh');break;
 case'say':{stopSpeak();const b=e.target.closest('[data-act]');b.disabled=true;try{await speakScene(s)}finally{b.disabled=false}return}
 case'v-hide':{const id=e.target.closest('[data-id]').dataset.id;if(isHidden(id)){HID.delete(id);if(id.startsWith('dev:')&&/\blinh\b/i.test(id))HID.delete('pat:linh')}else HID.add(id);saveHid();break}
 case'v-unhide-all':HID.clear();saveHid();break;
 case'dict-add':(P.dict=P.dict||[]).push({a:'',b:''});break;
 case'dict-del':P.dict.splice(+e.target.closest('[data-i]').dataset.i,1);break;
 case'dict-show':{const t=$('#dictTest').value;$('#dictOut').textContent='Sẽ đọc: '+prepText(t,isVi(t)||/\d/.test(t));return}
 case'dict-say':{stopSpeak();const t=$('#dictTest').value,b=e.target.closest('[data-act]');$('#dictOut').textContent='Sẽ đọc: '+prepText(t,isVi(t)||/\d/.test(t));b.disabled=true;try{await speak(t)}finally{b.disabled=false}return}
 case'ch-add':P.chars.push(newChar());assignVoices([P.chars[P.chars.length-1]]);break;
 case'ch-del':{const c=P.chars[+e.target.closest('[data-i]').dataset.i];P.chars=P.chars.filter(x=>x!==c);P.scenes.forEach(x=>{if(x.speaker===c.id)x.speaker=''});break}
 case'ch-auto':assignVoices(P.chars);toast('Đã gán giọng cho '+P.chars.length+' nhân vật');break;
 case'ch-say':{stopSpeak();const c=P.chars[+e.target.closest('[data-i]').dataset.i],r=resolveSel(c.voice)||resolveVoice(c.lang!=='en'),vi=r&&r.type==='ai'?(PIPER.stored[r.name]||{}).lang==='vi':r&&r.voice?/^vi/i.test(r.voice.lang):c.lang!=='en',b=e.target.closest('[data-act]');b.disabled=true;try{await speakR(vi?'Xin chào, mình là '+c.name+'. Rất vui được gặp bạn!':"Hi, I'm "+c.name+'. Nice to meet you!',r?{...r,spk:c.spk|0,rate:c.rate||1}:null)}finally{b.disabled=false}return}
 case'say-vi':case'say-en':{stopSpeak();const b=e.target.closest('[data-act]');b.disabled=true;try{await speak(a==='say-vi'?'Xin chào! Đây là giọng đọc thử cho video của bạn.':'Hello! This is a preview of the voice for your video.')}finally{b.disabled=false}return}
 case'gen-one':{const b=e.target.closest('[data-act]');b.disabled=true;b.textContent='Đang tạo giọng…';const buf=await genVoice(s,selS);playBuf(buf);toast('Đã tạo giọng · '+buf.duration.toFixed(1)+' giây');break}
 case'gen-all':pause();await genAll();return;
 case'script':scriptDialog();return;
 case'pv-load':{if(PIPER_OK===false)throw new Error('Bản này thiếu bộ chạy giọng AI (thư mục ort/ và piper/).');const fs=await pick($('#fModel'));if(!fs.length)return;const m=await piperAddFiles(fs);toast('Đã thêm giọng AI '+m.name+' ('+(m.lang==='vi'?'tiếng Việt':'tiếng Anh')+')');break}
 case'pv-del':await piperDel(e.target.closest('[data-name]').dataset.name);break;
 case'pv-save':{const n=e.target.closest('[data-name]').dataset.name,rec=await idb.get('model:'+n);if(!rec)throw new Error('Không tìm thấy dữ liệu giọng '+n);if(await saveFile(n+'.onnx',new Blob([rec.buf],{type:'application/octet-stream'})))await saveFile(n+'.onnx.json',new Blob([JSON.stringify(rec.cfg,null,1)],{type:'application/json'}));toast('Đã tải giọng. Bỏ 2 file vào thư mục voices/ của gói rồi chạy them-giong.py');return}
 case'pv-play':{const n=e.target.closest('[data-name]').dataset.name,m=PIPER.stored[n],b=e.target.closest('[data-act]');b.disabled=true;try{playBuf(await synth(m.lang==='vi'?'Xin chào! Đây là giọng đọc AI, có trong video của bạn.':'Hello! This AI voice is included in your video.',n))}finally{b.disabled=false}return}
 case'music':{const[f]=await pick($('#fMusic'));if(!f)return;P.music.media=await loadAudio(f);setTimeout(()=>{try{const m=MEDIA[P.music.media];if(m&&m.buf&&!m.beatInfo){m.beatInfo=detectBeats(m.buf);renderTimeline();if(tab==='audio')renderProps()}}catch(z){}},50);break}
 case'music-x':P.music.media='';break;
 case't-add':s.texts.push(newText({text:'Chữ mới',y:clamp(50+s.texts.length*8,10,90)}));selT=s.texts.length-1;break;
 case't-dup':{const c={...curT(),id:uid(),y:clamp(curT().y+8,0,100)};s.texts.splice(selT+1,0,c);selT++;break}
 case't-up':if(selT<s.texts.length-1){[s.texts[selT],s.texts[selT+1]]=[s.texts[selT+1],s.texts[selT]];selT++}break;
 case't-del':s.texts.splice(selT,1);selT=Math.max(0,selT-1);break;
 case't-replay':{const tl=TL();pause();seek(tl[selS].start+Math.max(0,curT().start-.05));stopAt=Math.min(tl[selS].end,tl[selS].start+curT().start+curT().inD+1.2);play();return}
 case'font-up':{const[f]=await pick($('#fFont'));if(!f)return;const name=f.name.replace(/\.[^.]+$/,'');const ff=new FontFace(name,await f.arrayBuffer());await ff.load();document.fonts.add(ff);if(!CUSTOM.includes(name))CUSTOM.push(name);curT().font=name;toast('Đã thêm font '+name);break}
 case'tr-all':P.scenes.forEach(x=>{x.trans={...s.trans}});break;
 case'tr-rand':P.scenes.forEach(x=>{x.trans.type=TRANS[1+Math.floor(Math.random()*(TRANS.length-1))][0]});break;
 case'export':exportMP4();return;
 case'subs-srt':await saveSubs('srt');return;
 case'subs-vtt':await saveSubs('vtt');return;
 case'subs-copy':{const t=buildSubs('srt');if(!t){toast('Chưa có lời đọc để làm phụ đề');return}navigator.clipboard?.writeText(t).then(()=>toast('Đã sao chép phụ đề .SRT'),()=>toast('Không sao chép được'));return}
 case'p-save':{const data=JSON.stringify(P,null,1);const ok=await saveFile(baseName()+'.json',new Blob([data],{type:'application/json'}));if(!ok){navigator.clipboard?.writeText(data).then(()=>toast('Đã chép dự án vào bộ nhớ tạm'),()=>{})}return}
 case'p-save-full':{modal(`<h2>Đang xuất trọn gói…</h2><p class="note" id="ex-full"></p>`);try{await saveProjectNow();const data=await exportFull(t=>{const e=$('#ex-full');if(e)e.textContent=t});hideModal();await saveFile(baseName()+'-tron-goi.json',new Blob([data],{type:'application/json'}));toast('Đã xuất trọn gói · '+(data.length/1048576).toFixed(1)+' MB')}catch(err){hideModal();throw err}return}
 case'p-open':{const[f]=await pick($('#fProj'));if(!f)return;let d=JSON.parse(await f.text());
  if(d&&d.format===FULL_FMT){modal(`<h2>Đang mở dự án trọn gói…</h2><p class="note" id="ex-full"></p>`);try{await saveProjectNow();d=await importFull(d,t=>{const e=$('#ex-full');if(e)e.textContent=t})}finally{hideModal()}}
  if(!Array.isArray(d.scenes))throw new Error('Tệp không hợp lệ');await saveProjectNow();P={...sample(),...d,id:uid(),name:d.name||f.name.replace(/\.json$/i,'')};HS=[];HI=-1;selS=0;selT=0;setupPreview();break}
 case'p-new':await saveProjectNow();P={...sample(),id:uid(),name:'',scenes:[newScene({texts:[newText({text:'Tiêu đề video'})]})]};HS=[];HI=-1;selS=0;selT=0;setupPreview();break;
 case'p-dup':await saveProjectNow();P={...JSON.parse(JSON.stringify(P)),id:uid(),name:(P.name||'Dự án')+' (bản sao)'};HS=[];HI=-1;break;
 case'p-load':await saveProjectNow();await openProject(e.target.closest('[data-id]').dataset.id);return;
 case'p-del':{const b=e.target.closest('[data-act]'),id=b.dataset.id;
  /* two-step delete: first click arms the button, second click within 4 s deletes */
  if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent='Xoá hẳn?';b.classList.add('warn');setTimeout(()=>{if(document.body.contains(b)){b.dataset.armed='';b.textContent='✕';b.classList.remove('warn')}},4000);return}
  const rec=await pdb.get('projects',id);if(!rec)return;await pdb.del('projects',id);const keep=new Set((await pdb.all('projects')).flatMap(r=>r.media||[]));for(const x of rec.media||[])if(!keep.has(x)){try{await pdb.del('media',x)}catch(z){}for(const k of['depth:','seg:','bg:','segd:','bgd:'])try{await idb.del(k+x)}catch(z){}}PROJ_LIST=null;if(id===P.id){P.id=uid()}toast('Đã xoá dự án '+rec.name);fillProjList();return}
 case'thumb':{const c=document.createElement('canvas');c.width=P.w;c.height=P.h;for(const[m,want]of videoTargets(T))await seekVideo(m.el,want);renderFrame(c.getContext('2d'),mkR(1),T,null,false);const blob=await new Promise(r=>c.toBlob(r,'image/png'));await saveFile(baseName()+'-thumbnail.png',blob);return}
 case'batch':batchDialog();return;
 case'p-sample':await saveProjectNow();P={...sample(),id:uid()};HS=[];HI=-1;selS=0;selT=0;setupPreview();break}}catch(err){if(/^(say|gen|pv|ch-say|dict-say)/.test(a))showErr(a==='pv-load'?'Không nạp được giọng':'Không tạo được giọng đọc',err);else toast('Lỗi: '+(err.message||err));renderProps();return}
 commit();renderAll();dirty=true});

function renderAll(){renderAspects();renderScenes();renderProps();renderTimeline();dirty=true;if(tab==='proj')fillProjList()}
function showErr(title,e){const msg=(e&&e.message)||String(e);modal(`<h2>${esc(title)}</h2><p>${esc(msg)}</p><details><summary class="note" style="cursor:pointer">Chi tiết kỹ thuật (chụp màn hình gửi hỗ trợ)</summary><pre style="white-space:pre-wrap;font-size:12px;color:var(--mut)">${esc(String((e&&e.stack)||'').slice(0,1200))}\n${esc(navigator.userAgent)}\nbase: ${esc(document.baseURI)}</pre></details><button class="btn" data-m="close">Đóng</button>`)}
let tt=0;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}

/* ---------- downloads ---------- */
let dl=null;const getDl=async()=>{if(dl)return dl;try{if(window.claude&&window.claude.use)dl=await window.claude.use('downloads')}catch(e){}return dl};setTimeout(getDl,0);
async function saveFile(name,blob){await getDl();if(!dl){/* outside Claude (e.g. GitHub Pages): plain browser download */try{const u=URL.createObjectURL(blob),el=document.createElement('a');el.href=u;el.download=name;document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return true}catch(e){toast('Không lưu được tệp ở chế độ xem này');return false}}try{await dl.save({filename:name,data:blob});return true}catch(e){toast(e&&e.code==='declined'?'Đã huỷ lưu':'Không lưu được: '+(e&&(e.message||e.code)));return false}}

/* ---------- export ---------- */
let cancel=false,exporting=false;
let modalReturn=null;
function modal(html){const m=$('#modal'),d=$('#dlg');if(!m.classList.contains('on'))modalReturn=document.activeElement;d.innerHTML=html;const h=d.querySelector('h2');if(h)h.id='dlgTitle';for(const p of d.querySelectorAll('#ex-st,#pv-st,#ms-st,#bt-row'))p.setAttribute('aria-live','polite');m.classList.add('on');
 const f=d.querySelector('input:not([type=hidden]):not([disabled]),textarea,select,button:not([disabled])');if(f)setTimeout(()=>{if(m.classList.contains('on')&&!d.contains(document.activeElement))f.focus()},30)}
function hideModal(){$('#modal').classList.remove('on');const r=modalReturn;modalReturn=null;if(r&&document.body.contains(r)&&r.focus)try{r.focus()}catch(e){}}
/* keep Tab inside the open dialog */
$('#modal').addEventListener('keydown',e=>{if(e.key!=='Tab')return;const els=[...$('#dlg').querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),video[controls],summary')].filter(x=>x.offsetParent!==null);if(!els.length)return;const a=els[0],z=els[els.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
function closeModal(){hideModal();stopSpeak();if(aiCtl)aiCtl.abort();const v=$('#dlg video');if(v){v.pause();URL.revokeObjectURL(v.src)}}
$('#modal').addEventListener('click',async e=>{const a=e.target.closest('[data-m]')?.dataset.m;if(!a)return;
 if(a==='pd-pick'){PD_FILES=(await pick($('#fMulti'))).filter(f=>/^image\//.test(f.type));const n=$('#pd-n');if(n)n.textContent=PD_FILES.length+' ảnh: '+PD_FILES.map(f=>f.name).slice(0,4).join(', ')+(PD_FILES.length>4?'…':'');return}
 if(a==='dr-pick'){const f=(await pick($('#fMulti'))).find(f=>/^image\//.test(f.type));DR_FILE=f||null;const n=$('#dr-n');if(n)n.textContent=f?f.name:'Chưa chọn ảnh';return}
 if(a==='dr-go'){try{await drawGo()}catch(err){hideModal();toast('Lỗi: '+(err.message||err))}return}
 if(a==='st-cast'){stCastTable();return}
 if(a==='st-vadd'){const fs=await pick($('#fModel'));if(!fs.length)return;const keep={},picks=ST_PICK,faces=ST_FACES,bgm=ST_BGM;document.querySelectorAll('#modal [id]').forEach(el=>{if('value' in el&&el.id!=='st-cast')keep[el.id]=el.type==='checkbox'?el.checked:el.value});
  const r=await stImportVoices(fs);stickDialog();ST_PICK=picks;ST_FACES=faces;ST_BGM=bgm;for(const[id,v]of Object.entries(keep)){const el=$('#'+id);if(el){if(el.type==='checkbox')el.checked=v;else el.value=v}}stCastTable();toast(`Đã thêm ${r.n} giọng`+(r.bad.length?` · bỏ qua: ${r.bad.join(', ')}`:''));return}
 if(a==='st-rnd'){const t=$('#st-txt');if(t)t.value=stRandomScript();return}
 if(a==='st-faces'){ST_FACES=(await pick($('#fMulti'))).filter(f=>/^image\//.test(f.type));const n=$('#st-fn');if(n)n.textContent=ST_FACES.length?ST_FACES.map(f=>f.name).join(', '):'Chưa chọn ảnh';return}
 if(a==='st-bgm'){const f=(await pick($('#fMulti'))).find(f=>/^(image|video)\//.test(f.type));ST_BGM=f||null;const n=$('#st-bgn');if(n)n.textContent=f?f.name:'';return}
 if(a==='stl-go'){try{await stickGoLg()}catch(err){hideModal();toast('Lỗi: '+(err.message||err))}return}
 if(a==='sk-go'){try{await stickGo()}catch(err){hideModal();toast('Lỗi: '+(err.message||err))}return}
 if(a==='pd-go'){try{await productGo()}catch(err){hideModal();toast('Lỗi: '+(err.message||err))}return}
 if(a.startsWith('ckf:')){const s=cur();if(s){const b=s.bg,D=depthFor(b.media,b);b.keys=camKeysFrom({...b,cine:a.slice(4)},D,{W:P.w,H:P.h});b.cine='path';b.pathPin=a.slice(4)!=='truckL'&&a.slice(4)!=='truckR';CK_SEL=0;commit();renderProps();dirty=true}hideModal();return}if(a==='cancel')cancel=true;if(a==='batch-go'){batchRun();return}if(a==='kd-go'){kidsGo();return}if(a==='kd-batch'){kidsBatch();return}if(a==='batch-stop'){batchStop=true;return}if(a==='close'){closeModal()}if(a==='gen-export'){hideModal();await genAll();exportMP4(true);return}if(a==='export-anyway'){exportMP4(true);return}if(a==='save'&&lastBlob)saveFile(lastName,lastBlob);if(a==='srt')saveSubs('srt');if(a==='credit'&&lastCredit)saveFile(lastName.replace(/\.mp4$/,'')+'-ghi-nguon.txt',new Blob([lastCredit],{type:'text/plain'}));if(a==='credit-copy'&&lastCredit){navigator.clipboard?.writeText(lastCredit).then(()=>toast('Đã sao chép phần ghi nguồn'),()=>toast('Không sao chép được, hãy bôi đen và sao chép thủ công'))}if(a==='script-go')scriptGo();if(a==='ai-go'){if(aiCtl)aiCtl.abort();else aiWrite()}if(a==='ai-all'&&!aiCtl){if(await aiWrite())scriptGo()}});
let lastBlob=null,lastName='',lastCredit='';
/* ---------- voice attribution notes (written next to the MP4 when a voice needs credit) ---------- */
const QD_NAMES=/^(giahieu|yennhi|lolem|quockhanh|quynhtrang|tuongvy|baohan|chauanh|chinguyen|mailinh|nguyenhieu|nhat|thanhduy|thuminh)/i;
function voiceLicense(model){const n=String(model);
 if(/vais1000/i.test(n))return{need:true,lic:'CC BY 4.0 (dữ liệu VAIS-1000)',src:'https://huggingface.co/rhasspy/piper-voices/tree/main/vi/vi_VN/vais1000/medium',licUrl:'https://creativecommons.org/licenses/by/4.0/',
  credit:'Giọng đọc AI: Piper TTS, giọng vi_VN-vais1000-medium, huấn luyện trên bộ dữ liệu VAIS-1000 của Quoc Truong Do và Chi Mai Luong (VAIS), giấy phép CC BY 4.0: https://creativecommons.org/licenses/by/4.0/',
  why:'Giấy phép CC BY 4.0 bắt buộc ghi tên tác giả, tên tác phẩm, đường dẫn giấy phép, và nêu nếu đã chỉnh sửa (ở đây: dùng để tổng hợp giọng nói).'};
 if(QD_NAMES.test(n))return{need:true,lic:'MIT (model của quangdung, tinh chỉnh từ vais1000 / VAIS-1000 CC BY 4.0)',src:'https://huggingface.co/quangdung/Piper_checkpoint',licUrl:'https://opensource.org/license/mit',
  credit:'Giọng đọc AI: Piper TTS, model '+n+' của quangdung (Piper_checkpoint, MIT), tinh chỉnh từ giọng vi_VN-vais1000-medium trên dữ liệu VAIS-1000 (CC BY 4.0): https://creativecommons.org/licenses/by/4.0/',
  why:'Bản thân model là MIT, nhưng được tinh chỉnh từ dữ liệu VAIS-1000 (CC BY 4.0) nên nên ghi nguồn cả hai để an toàn.'};
 if(/ljspeech/i.test(n))return{need:false,lic:'Public domain (dữ liệu LJ Speech)',src:'https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/ljspeech/high',licUrl:'',credit:'Giọng đọc AI: Piper TTS, giọng en_US-ljspeech-high (dữ liệu LJ Speech, public domain).',why:'Không bắt buộc ghi nguồn; dòng ghi nguồn là tuỳ chọn, mang tính lịch sự.'};
 return{need:true,unknown:true,lic:'Không xác định',src:'',licUrl:'',credit:'Giọng đọc AI: Piper TTS, giọng '+n+'.',why:'Tool không biết giấy phép của giọng này. Hãy tự kiểm tra trang tải giọng trước khi dùng thương mại; nếu không rõ giấy phép, không nên dùng cho video kiếm tiền.'}}
function buildCredits(videoName){const used=new Map(),files=[];
 P.scenes.forEach((sc,i)=>{const m=MEDIA[sc.voice.media];if(!m)return;if(m.ai){const k=m.model||String(m.name).split(' · ').pop();if(!used.has(k))used.set(k,{scenes:[],chars:new Set()});const u=used.get(k);u.scenes.push(i+1);const c=charOf(sc);if(c)u.chars.add(c.name)}else files.push([i+1,m.name])});
 const mus=MEDIA[P.music.media];const items=[...used].map(([k,u])=>({k,u,L:voiceLicense(k)}));
 if(!items.some(x=>x.L.need))return'';
 const ln=[];ln.push('GHI NGUỒN GIỌNG ĐỌC','Video: '+videoName,'Ngày xuất: '+new Date().toLocaleString('vi-VN'),'');
 ln.push('== DÁN VÀO MÔ TẢ VIDEO (YouTube, TikTok, Facebook…) ==','Hoặc đặt ở khung chữ cuối video. Giữ nguyên các đường dẫn.','');
 for(const x of items)ln.push(x.L.credit);ln.push('');
 ln.push('== CHI TIẾT TỪNG GIỌNG ==');
 for(const x of items){ln.push('','• Giọng: '+x.k,'  Dùng ở cảnh: '+x.u.scenes.join(', ')+(x.u.chars.size?' · Nhân vật: '+[...x.u.chars].join(', '):''),'  Giấy phép: '+x.L.lic+(x.L.need?(x.L.unknown?' (CẦN TỰ KIỂM TRA)':' (CẦN GHI NGUỒN)'):' (không bắt buộc)'));if(x.L.src)ln.push('  Nguồn giọng: '+x.L.src);if(x.L.licUrl)ln.push('  Văn bản giấy phép: '+x.L.licUrl);ln.push('  Vì sao: '+x.L.why)}
 if(files.length||mus){ln.push('','== TỆP BẠN TỰ CHÈN (tool không biết giấy phép) ==');files.forEach(([i,n])=>ln.push('  Cảnh '+i+': giọng/âm thanh từ tệp "'+n+'"'));if(mus)ln.push('  Nhạc nền: "'+mus.name+'"');ln.push('  Hãy đảm bảo bạn có quyền dùng thương mại các tệp này và ghi nguồn nếu giấy phép yêu cầu.')}
 ln.push('','== CÁCH GHI NGUỒN ĐÚNG ==','1. Dán nguyên các dòng ở mục đầu vào mô tả video, hoặc hiện ở cuối video vài giây.','2. Giữ đường dẫn tới giấy phép (CC BY 4.0 yêu cầu có tên tác giả, tên tác phẩm, link giấy phép).','3. Nếu đăng lại video ở nơi khác, mang theo phần ghi nguồn.','4. Không dùng câu chữ khiến người xem hiểu rằng tác giả bộ dữ liệu ủng hộ hay bảo trợ video của bạn.','','Ghi chú: đây là hướng dẫn tham khảo, không phải tư vấn pháp lý.');
 return ln.join('\n')}
$('#exportBtn').onclick=()=>exportMP4();
$('#hdrScript').onclick=()=>scriptDialog();
async function seekVideo(v,t){if(Math.abs(v.currentTime-t)<.001&&v.readyState>=2)return;await new Promise(res=>{const done=()=>{v.removeEventListener('seeked',done);clearTimeout(to);res()};const to=setTimeout(done,3000);v.addEventListener('seeked',done);v.currentTime=t})}
async function exportMP4(force){
 if(REC){toast('Đang ghi âm, hãy dừng ghi trước');return}
 if(!force){const miss=P.scenes.filter(s=>!MEDIA[s.voice.media]&&scriptOf(s).trim()),hasVoice=P.scenes.some(s=>MEDIA[s.voice.media]),scripted=P.scenes.some(s=>(s.script||'').trim());
  if(miss.length&&(hasAI()||hasVoice||scripted)){const canGen=miss.some(s=>{const r=sceneVoice(s);return r&&r.type==='ai'});
   modal(`<h2>${miss.length} cảnh chưa có giọng trong video</h2><p>Giọng bạn nghe khi xem trước là giọng của máy, chỉ để nghe thử, <b>không được ghi vào MP4</b>.</p>${canGen?'<p class="note">Tool sẽ đọc lời của các cảnh này bằng giọng AI đã chọn rồi xuất video.</p>':'<p class="note">Bấm 🎙 Ghi âm ở thẻ Cảnh để tự đọc, chèn file mp3, hoặc thêm giọng AI ở thẻ Giọng & nhạc.</p>'}<div class="bar">${canGen?'<button class="btn pri" data-m="gen-export">Tạo giọng rồi xuất</button>':''}<button class="btn" data-m="export-anyway">Vẫn xuất không có giọng</button><button class="btn" data-m="close">Huỷ</button></div>`);return}}
 if(!('VideoEncoder' in window)||!window.Mp4Muxer){modal(`<h2>Trình duyệt chưa hỗ trợ</h2><p>Hãy mở công cụ bằng Chrome hoặc Edge (bản 94 trở lên) trên máy tính để xuất MP4.</p><button class="btn" data-m="close">Đóng</button>`);return}
 applyAutoDur();pause();cancel=false;exporting=true;
 modal(`<h2>Đang xuất video</h2><p id="ex-st" class="note">Chuẩn bị…</p><div class="prog"><i id="ex-pg"></i></div><button class="btn" data-m="cancel">Huỷ</button>`);
 const st=m=>{const e=$('#ex-st');if(e)e.textContent=m},pg=q=>{const e=$('#ex-pg');if(e)e.style.width=(q*100).toFixed(1)+'%'};
 try{const{blob,acodec,W,H,fps,tot}=await encodeVideo(st,pg);
  lastBlob=blob;lastName=`${baseName()}-${P.aspect.replace(':','x')}-${new Date().toISOString().slice(0,16).replace(/[:T]/g,'')}.mp4`;
  lastCredit=buildCredits(lastName);const mb=(lastBlob.size/1048576).toFixed(1),url=URL.createObjectURL(lastBlob);
  modal(RESULT_TPL(url,W,H,fps,tot,mb,acodec));
 }catch(e){if(String(e&&e.message)==='cancel'){hideModal();toast('Đã huỷ xuất video')}else modal(`<h2>Không xuất được</h2><p>${esc(e&&e.message||e)}</p><button class="btn" data-m="close">Đóng</button>`)}
 finally{exporting=false;dirty=true}}

/* ---------- fast video frames for export: demux with mp4box.js and decode in order with WebCodecs ----------
   Seeking a <video> element for every output frame is slow; a decoder walks the clip once.
   Any failure (unsupported container/codec, offline CDN) falls back to seeking. */
const MP4BOX_URL=window.__BUNDLED?new URL('vendor/mp4box.all.min.js',document.baseURI).href:'https://cdn.jsdelivr.net/npm/mp4box@0.5.2/dist/mp4box.all.min.js';
let mp4boxP=null;const loadMp4box=()=>mp4boxP||(mp4boxP=loadScript(MP4BOX_URL).then(()=>{if(!window.MP4Box)throw new Error('mp4box');return window.MP4Box}).catch(e=>{mp4boxP=null;throw e}));
async function demuxVideo(file){const MP4Box=await loadMp4box(),buf=await file.arrayBuffer();buf.fileStart=0;
 return new Promise((res,rej)=>{const f=MP4Box.createFile(),samples=[];let tr=null;f.onError=e=>rej(new Error(String(e)));
  f.onReady=info=>{tr=info.videoTracks&&info.videoTracks[0];if(!tr){rej(new Error('Không có luồng hình'));return}f.setExtractionOptions(tr.id,null,{nbSamples:1e9});f.start()};
  f.onSamples=(id,u,s)=>{for(const x of s)samples.push(x)};
  try{f.appendBuffer(buf);f.flush()}catch(e){rej(e);return}
  if(!tr){rej(new Error('Không đọc được tệp MP4/MOV'));return}
  let desc=null;const trak=f.getTrackById(tr.id);for(const en of trak.mdia.minf.stbl.stsd.entries){const box=en.avcC||en.hvcC||en.vpcC||en.av1C;if(box){const ds=new DataStream(undefined,0,DataStream.BIG_ENDIAN);box.write(ds);desc=new Uint8Array(ds.buffer,8);break}}
  res({codec:tr.codec,w:tr.video.width,h:tr.video.height,desc,samples})})}
class FrameSource{constructor(d){this.d=d;this.cur=null;this.q=[];const S=d.samples;this.fps=S.length>1?(S.length-1)/Math.max(1e-3,(S[S.length-1].cts-S[0].cts)/S[0].timescale):30;this.open()}
 /* the frame at t and the next one, for in-between frames */
 async pairAt(t){const a=await this.frameAt(t);let guard=0;while(!this.q.length&&this.i<this.d.samples.length&&guard++<50){const n=Math.min(this.d.samples.length,this.i+4);for(;this.i<n;this.i++){const s=this.d.samples[this.i];this.dec.decode(new EncodedVideoChunk({type:s.is_sync?'key':'delta',timestamp:Math.round(s.cts*1e6/s.timescale),duration:Math.round(s.duration*1e6/s.timescale),data:s.data}))}await new Promise(r=>setTimeout(r,0))}
  if(!this.q.length&&!this.flushed&&this.i>=this.d.samples.length){this.flushed=true;await this.dec.flush()}return{a:this.cur||a,b:this.q[0]||null}}
 open(){this.close();this.i=0;this.flushed=false;this.err=null;const cfg={codec:this.d.codec,codedWidth:this.d.w,codedHeight:this.d.h};if(this.d.desc)cfg.description=this.d.desc;this.dec=new VideoDecoder({output:f=>this.q.push(f),error:e=>this.err=e});this.dec.configure(cfg)}
 close(){for(const f of this.q)f.close();this.q=[];if(this.cur){this.cur.close();this.cur=null}if(this.dec){try{this.dec.close()}catch(e){}}this.dec=null}
 /* returns the frame shown at media time t (seconds); t may only go forward, a jump back restarts the decoder */
 async frameAt(t){if(this.cur&&t<this.cur.timestamp/1e6-1e-3)this.open();const S=this.d.samples;let guard=0;
  for(;;){if(this.err)throw this.err;
   while(this.q.length&&this.q[0].timestamp/1e6<=t+1e-4){if(this.cur)this.cur.close();this.cur=this.q.shift()}
   if(this.q.length)return this.cur||this.q[0];
   if(this.i>=S.length){if(!this.flushed){this.flushed=true;await this.dec.flush();continue}return this.cur}
   const n=Math.min(S.length,this.i+12);for(;this.i<n;this.i++){const s=S[this.i];this.dec.decode(new EncodedVideoChunk({type:s.is_sync?'key':'delta',timestamp:Math.round(s.cts*1e6/s.timescale),duration:Math.round(s.duration*1e6/s.timescale),data:s.data}))}
   if(this.dec.decodeQueueSize>8||++guard%4===0)await new Promise(r=>setTimeout(r,0))}}}
async function makeFrameSource(m){if(!('VideoDecoder' in window)||!m.file)return null;try{const d=await demuxVideo(m.file);const cfg={codec:d.codec,codedWidth:d.w,codedHeight:d.h};if(d.desc)cfg.description=d.desc;if(!(await VideoDecoder.isConfigSupported(cfg)).supported)return null;return new FrameSource(d)}catch(e){console.warn('fast video path off:',e);return null}}
/* render the current project to an MP4 blob; st/pg report status and progress */
async function encodeVideo(st,pg){const W=P.w,H=P.h,fps=+P.fps,tot=total(),N=Math.max(1,Math.round(tot*fps));
  const fonts=new Set(P.scenes.flatMap(s=>s.texts.map(t=>`${t.weight} 40px "${t.font}"`)));await Promise.all([...fonts].map(f=>document.fonts.load(f,'Tiếng Việt').catch(()=>{})));await document.fonts.ready;
  /* make sure background-video sound is decoded before mixing */
  await Promise.all(P.scenes.map(s=>{const m=MEDIA[s.bg.media];return s.bg.keepAudio&&m&&m.audioP?m.audioP:null}).filter(Boolean));
  const br=Math.round({standard:6e6,high:10e6,max:16e6}[P.quality]*(fps>30?1.5:1)*Math.max(.35,W*H/(1080*1920)));
  let vcfg=null;for(const codec of['avc1.640033','avc1.64002A','avc1.640028','avc1.4D0033','avc1.42003E','avc1.42E01F']){const c={codec,width:W,height:H,bitrate:br,framerate:fps};try{if((await VideoEncoder.isConfigSupported(c)).supported){vcfg=c;break}}catch(e){}}
  if(!vcfg)throw new Error('Trình duyệt không mã hoá được H.264 ở '+W+'×'+H);
  let acodec=null,acfg=null;if('AudioEncoder' in window)for(const[mc,codec]of[['aac','mp4a.40.2'],['opus','opus']]){const c={codec,sampleRate:48000,numberOfChannels:2,bitrate:192000};try{if((await AudioEncoder.isConfigSupported(c)).supported){acodec=mc;acfg=c;break}}catch(e){}}
  const muxer=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:'avc',width:W,height:H,frameRate:fps},audio:acodec?{codec:acodec,numberOfChannels:2,sampleRate:48000}:undefined,fastStart:'in-memory',firstTimestampBehavior:'offset'});
  let err=null;
  if(acodec){st('Đang trộn âm thanh…');const oc=new OfflineAudioContext(2,Math.max(1,Math.ceil(tot*48000)),48000);buildAudio(oc,0,0);const buf=await oc.startRendering();
   const ae=new AudioEncoder({output:(c,m)=>muxer.addAudioChunk(c,m),error:e=>err=e});ae.configure(acfg);const c0=buf.getChannelData(0),c1=buf.getChannelData(1),CH=4096;
   for(let i=0;i<buf.length;i+=CH){const n=Math.min(CH,buf.length-i),d=new Float32Array(n*2);d.set(c0.subarray(i,i+n),0);d.set(c1.subarray(i,i+n),n);const ad=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(i/48000*1e6),data:d});ae.encode(ad);ad.close()}
   await ae.flush();ae.close()}
  const ve=new VideoEncoder({output:(c,m)=>muxer.addVideoChunk(c,m),error:e=>err=e});ve.configure(vcfg);
  const R=mkR(1),ec=document.createElement('canvas');ec.width=W;ec.height=H;const ex=ec.getContext('2d',{alpha:false});
  for(const m of Object.values(MEDIA))if(m.kind==='video')m.el.pause();
  /* one decoder per background clip that is used in the project */
  const srcs=new Map();for(const s of P.scenes){const m=MEDIA[s.bg.media];if(s.bg.type==='media'&&m&&m.kind==='video'&&!srcs.has(m)){st('Đang chuẩn bị video nền…');srcs.set(m,await makeFrameSource(m))}}
  await stReady();await drReady(st);await cineReady(st);let rifeOK=!SAFE(),nRife=0;
  const t0=performance.now();
  try{
  for(let i=0;i<N;i++){if(cancel)throw new Error('cancel');if(err)throw err;const t=i/fps;await cineFrameReady(t);
   for(const[m,want,sc]of videoTargets(t)){const fs=srcs.get(m);if(fs){try{
     /* slow motion / 60 fps: let RIFE paint the frame between two real ones */
     if(sc.bg.vsmooth!=='off'&&rifeOK&&((+sc.bg.vslow||1)>1||fps>fs.fps*1.2)){const pr=await fs.pairAt(want);if(pr.a&&pr.b){const ta=pr.a.timestamp/1e6,tb=pr.b.timestamp/1e6,al=(want-ta)/Math.max(1e-4,tb-ta);if(al>.04&&al<.96){try{m.exFrame=await rifeFrame(m,pr.a,pr.b,al);nRife++;continue}catch(e){console.warn('RIFE off:',e);rifeOK=false;st('Không làm mượt được bằng AI ('+(e.message||e)+'), xuất tiếp không làm mượt…')}}}m.exFrame=pr.a;continue}
     m.exFrame=await fs.frameAt(want);continue}catch(e){console.warn(e);fs.close();srcs.set(m,null);m.exFrame=null}}await seekVideo(m.el,want)}
   renderFrame(ex,R,t,null,false);const vf=new VideoFrame(ec,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});ve.encode(vf,{keyFrame:i%(fps*2)===0});vf.close();
   while(ve.encodeQueueSize>6)await new Promise(r=>setTimeout(r,1));
   if(i%4===0){pg(i/N);const el=(performance.now()-t0)/1000,eta=el/(i+1)*(N-i-1);st(`Khung ${i+1}/${N}${nRife?' · AI làm mượt '+nRife+' khung':''} · còn khoảng ${Math.ceil(eta)} giây`);await new Promise(r=>setTimeout(r,0))}}
  }finally{for(const[m,fs]of srcs){m.exFrame=null;if(fs)fs.close()}}
  st('Đang hoàn tất tệp…');await ve.flush();ve.close();if(err)throw err;muxer.finalize();
  return{blob:new Blob([muxer.target.buffer],{type:'video/mp4'}),acodec,W,H,fps,tot}}
const RESULT_TPL=(url,W,H,fps,tot,mb,acodec)=>`<h2>Video đã sẵn sàng</h2><video src="${url}" controls playsinline></video><p class="note">${W}×${H} · ${fps} fps · ${fmt(tot)} · ${mb} MB · H.264${acodec?' + '+acodec.toUpperCase():''}${acodec==='opus'?' (trình duyệt không có AAC; một số ứng dụng có thể không nhận âm thanh Opus)':''}</p><div class="bar"><button class="btn pri" data-m="save">Tải về MP4</button>${subCues().length?'<button class="btn" data-m="srt">Tải phụ đề .SRT</button>':''}${lastCredit?'<button class="btn" data-m="credit">Tải file ghi nguồn (.txt)</button>':''}<button class="btn" data-m="close">Đóng</button></div>${lastCredit?`<div class="grp"><h3>Video có dùng giọng cần ghi nguồn</h3><p class="note">Tải file ghi nguồn cùng video, rồi dán phần đầu vào mô tả khi đăng.</p><pre style="white-space:pre-wrap;font-size:12px;max-height:180px;overflow:auto;margin:0;color:var(--mut)">${esc(lastCredit)}</pre><button class="btn sm" data-m="credit-copy">Sao chép</button></div>`:''}${dl?'':'<p class="note">Nếu nút tải không hoạt động: nhấp chuột phải vào video và chọn “Lưu video thành…”.</p>'}`;

/* ---------- script to scenes ---------- */
function scriptDialog(){pause();modal(`<h2>Tạo cảnh từ kịch bản</h2>
<div class="grp"><label class="f"><span>Từ khoá / chủ đề video</span><input type="text" id="sc-kw" value="${esc(P.ai.kw)}" placeholder="Ví dụ: cách pha cà phê muối tại nhà"></label>
<div class="row"><label class="f"><span>Ngôn ngữ</span><select id="sc-lang"><option value="vi"${P.ai.lang==='vi'?' selected':''}>Tiếng Việt</option><option value="en"${P.ai.lang==='en'?' selected':''}>English</option></select></label><label class="f"><span>Độ dài video</span><select id="sc-len">${[[15,'~15 giây'],[30,'~30 giây'],[45,'~45 giây'],[60,'~60 giây']].map(o=>`<option value="${o[0]}"${+P.ai.len===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select></label></div>
<div class="row"><label class="f"><span>Dạng nội dung</span><select id="sc-form">${[['narr','Lời dẫn (1 người đọc)'],['d2','Hội thoại 2 người'],['d3','Hội thoại 3 người'],['d4','Hội thoại 4 người']].map(o=>`<option value="${o[0]}"${P.ai.form===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select></label><label class="f"><span>Phong cách</span><select id="sc-tone">${AITONES.map((t,i)=>`<option value="${i}"${+P.ai.tone===i?' selected':''}>${t[0]}</option>`).join('')}</select></label></div>
<div class="row"><label class="f"><span>Trình độ (khi viết tiếng Anh)</span><select id="sc-lvl">${['A1','A2','B1','B2','C1'].map(l=>`<option${P.ai.lvl===l?' selected':''}>${l}</option>`).join('')}</select></label><label class="ck" style="align-self:end"><input type="checkbox" id="sc-tr"${P.ai.tr?' checked':''}> Kèm bản dịch tiếng Việt</label></div>
<div class="bar"><button class="btn pri" data-m="ai-go" id="ai-btn">✨ Viết kịch bản</button><button class="btn" data-m="ai-all" id="ai-all">✨ Viết & tạo cảnh luôn</button></div><p class="note" id="ai-note">Claude viết kịch bản theo từ khoá vào ô bên dưới; bạn sửa lại thoải mái rồi bấm Tạo cảnh.</p></div>
<p class="note">Hoặc tự dán kịch bản. Hội thoại: mỗi dòng “Tên: lời thoại”, thêm “ | bản dịch” nếu muốn hiện bản dịch.</p><textarea id="sc-txt" rows="9" placeholder="Anna: Hi Tom! Do you want some coffee? | Chào Tom! Cậu uống cà phê không?&#10;Tom: Sure, a latte please. | Có chứ, cho mình latte nhé."></textarea>
<div class="row"><label class="f"><span>Chia cảnh theo</span><select id="sc-split"><option value="auto">Tự nhận diện</option><option value="dialog">Hội thoại (Tên: lời thoại)</option><option value="para">Đoạn (cách 1 dòng trống)</option><option value="line">Mỗi dòng</option><option value="sent">Mỗi câu</option></select></label><label class="f"><span>Kiểu phụ đề</span><select id="sc-style">${STYLES.map((x,i)=>`<option value="${i}"${i===0?' selected':''}>${x[0]}</option>`).join('')}</select></label></div>
<div class="row"><label class="f"><span>Vị trí chữ</span><select id="sc-pos"><option value="70">Dưới (vùng an toàn)</option><option value="50">Giữa</option><option value="22">Trên</option></select></label><label class="f"><span>Cỡ chữ</span><select id="sc-size"><option value="64">Vừa</option><option value="84">Lớn</option><option value="52">Nhỏ</option></select></label></div>
<label class="f"><span>Kiểu hiển thị hội thoại</span><select id="sc-dlay"><option value="bubble">Bong bóng chat trái / phải</option><option value="sub">Phụ đề có tên người nói</option></select></label>
<label class="ck"><input type="checkbox" id="sc-kar" checked> Tô sáng từng từ theo giọng đọc</label>
<label class="ck"><input type="checkbox" id="sc-chunk"> Phụ đề cụm 3 từ kiểu Shorts (thay cho tô sáng)</label>
<label class="ck"><input type="checkbox" id="sc-rep"> Thay các cảnh hiện có (giữ nền, ảnh/video, giọng của từng cảnh)</label>${hasAI()?'<label class="ck"><input type="checkbox" id="sc-ai" checked> Tạo giọng đọc AI cho từng cảnh (có trong video)</label>':''}
<div class="bar"><button class="btn pri" data-m="script-go">Tạo cảnh</button><button class="btn" data-m="close">Huỷ</button></div>`);setTimeout(()=>$('#sc-txt')?.focus(),50)}
const gOf=t=>/nữ|female|woman|girl/i.test(t)?'f':/\bnam\b|male|\bman\b|boy/i.test(t)?'m':'';
function parseDialogue(raw){const cast={},lines=[];let total=0;
 for(const l0 of raw.split('\n')){const l=l0.trim();if(!l)continue;const h=l.match(/^(nhân vật|characters?|cast)\s*:\s*(.+)$/i);
  if(h){h[2].split(/[,;]/).forEach(x=>{const m=x.trim().match(/^(.+?)\s*\(([^)]*)\)\s*$/),name=(m?m[1]:x).trim();if(name)cast[name.toLowerCase()]={name,gender:m?gOf(m[2]):''}});continue}
  total++;const m=l.match(/^([\p{L}][\p{L}\p{N} .'’-]{0,23}?)\s*:\s*(.+)$/u);if(m){const[t,tr]=m[2].split(/\s*\|\s*/);if(t&&t.trim())lines.push({name:m[1].trim(),text:t.trim(),tr:(tr||'').trim()})}}
 return{cast,lines,ratio:total?lines.length/total:0}}
function buildDialogue(d,rep,layout,chunk){const names=[...new Set(d.lines.map(x=>x.name))],fresh=[];
 for(const n of names){let c=P.chars.find(x=>x.name.toLowerCase()===n.toLowerCase());const mine=d.lines.filter(x=>x.name===n).map(x=>x.text).join(' ');
  if(!c){const cs=d.cast[n.toLowerCase()];c=newChar({name:n,gender:(cs&&cs.gender)||genderOfPerson(n)});P.chars.push(c);fresh.push(c)}else if(d.cast[n.toLowerCase()]&&d.cast[n.toLowerCase()].gender)c.gender=d.cast[n.toLowerCase()].gender;
  c.lang=isVi(mine)?'vi':'en';if(!c.voice)fresh.includes(c)||fresh.push(c)}
 assignVoices(fresh);const g=['#141e30','#243b55'];
 return d.lines.map((ln,i)=>{const c=P.chars.find(x=>x.name.toLowerCase()===ln.name.toLowerCase()),old=rep?P.scenes[i]:null,L=c.side!=='right',last=i===d.lines.length-1;
  const sc=old?{...JSON.parse(JSON.stringify(old)),texts:[]}:newScene({bg:{...newScene().bg,c1:g[0],c2:g[1],angle:180,motion:'none'}});
  sc.trans={type:'fade',d:.25};sc.speaker=c.id;sc.script=ln.text;
  const tag=o=>newText({role:'name',char:c.id,text:c.name,size:40,weight:800,color:'#ffffff',box:'box',boxColor:c.color,boxOp:1,shadow:'none',strokeW:0,maxW:60,anIn:'fade',inD:.2,start:0,...o});
  if(layout==='bubble'&&!chunk){sc.texts=[tag({anchor:L?'left':'right',x:L?9:91,y:34}),newText({role:'line',text:ln.text,size:60,weight:600,color:'#111111',box:'box',boxColor:'#ffffff',boxOp:.96,shadow:'soft',strokeW:0,align:'left',anchor:L?'left':'right',vanchor:'top',x:L?9:91,y:38,maxW:74,lh:1.2,anIn:'pop',inD:.35,start:.05})]}
  else sc.texts=[tag({x:50,y:52}),newText({role:'line',text:ln.text,size:chunk?96:66,weight:800,color:'#ffffff',stroke:'#000000',strokeW:chunk?10:7,shadow:'none',vanchor:'top',x:50,y:56,maxW:86,anIn:chunk?'chunks':'words',inD:.6,kar:!chunk,hl:c.color,start:.05,upper:!!chunk})];
  if(ln.tr)sc.texts.push(newText({role:'tr',text:ln.tr,size:42,weight:500,color:'#ffffff',box:'line',boxColor:'#000000',boxOp:.55,shadow:'none',strokeW:0,vanchor:'top',x:50,y:layout==='bubble'&&!chunk?64:72,maxW:84,anIn:'fade',inD:.3,start:.25}));
  sc.dur=estDur(ln.text)+(last?0:.25);return sc})}
/* script text -> scenes; o: {split,style,y,size,dlay,kar,chunk,rep,bg} */
function scriptToScenes(raw,o){const dlg=parseDialogue(raw),isDlg=o.split==='dialog'||(o.split==='auto'&&dlg.lines.length>=2&&dlg.ratio>=.6);
 if(isDlg){if(!dlg.lines.length)throw new Error('Không thấy dòng nào dạng “Tên: lời thoại”');const made=buildDialogue(dlg,o.rep,o.dlay,o.chunk);
  if(o.kar&&!o.chunk)made.forEach(sc=>sc.texts.forEach(L=>{if(L.role==='line'&&!L.kar){L.kar=true;const c=P.chars.find(x=>x.id===sc.speaker);L.hl=L.color==='#111111'?'#d6004c':(c&&c.color)||'#ffd400'}}));
  if(o.bg)made.forEach(sc=>{sc.bg=JSON.parse(JSON.stringify(o.bg))});return{scenes:made,dialog:true,people:new Set(dlg.lines.map(x=>x.name)).size}}
 const mode=o.split==='auto'?(/\n\s*\n/.test(raw)?'para':'line'):o.split==='dialog'?'line':o.split,style=o.chunk?STYLES.find(x=>x[0]==='Shorts cụm từ')[1]:o.style;
 let parts=mode==='para'?raw.split(/\n\s*\n/):mode==='line'?raw.split(/\n/):(raw.replace(/\n+/g,' ').match(/[^.!?…]+[.!?…]*["”']?\s*/g)||[raw]);
 parts=parts.map(x=>x.trim()).filter(Boolean);
 const made=parts.map((txt,i)=>{const old=o.rep?P.scenes[i]:null,g=GRADS[i%GRADS.length];
  const sc=old?{...JSON.parse(JSON.stringify(old)),texts:[]}:newScene({bg:o.bg?JSON.parse(JSON.stringify(o.bg)):{...newScene().bg,c1:g[0],c2:g[1],angle:160+i*25%120,motion:'none'}});
  sc.script=txt;sc.texts=[newText({...style,text:txt,size:style.size||o.size,y:style.y&&style.y!==50?Math.max(style.y,o.y):o.y,maxW:84,start:.1,anIn:style.anIn||'fade',inD:style.anIn==='words'?.9:.4,...(o.kar&&!o.chunk?{kar:true,hl:style.hl||'#ffd400'}:{})})];
  sc.dur=estDur(txt)+(i<parts.length-1?sc.trans.d:0);return sc});
 return{scenes:made,dialog:false}}
const dialogOpts=()=>({split:$('#sc-split').value,style:STYLES[+$('#sc-style').value][1],y:+$('#sc-pos').value,size:+$('#sc-size').value,dlay:$('#sc-dlay').value,kar:!!$('#sc-kar')?.checked,chunk:!!$('#sc-chunk')?.checked,rep:$('#sc-rep').checked});
async function scriptGo(){const raw=$('#sc-txt').value.trim();if(!raw){toast('Chưa có kịch bản');return}
 const o=dialogOpts(),useAi=!!$('#sc-ai')?.checked;let res;try{res=scriptToScenes(raw,o)}catch(e){toast(e.message);return}
 const made=res.scenes;if(o.rep)P.scenes=made;else P.scenes.push(...made);const first=o.rep?0:P.scenes.length-made.length;
 for(const sc of P.scenes)if(MEDIA[sc.voice.media]&&P.autoFit)fitVoice(sc);
 hideModal();selS=first;selT=0;commit();renderAll();
 if(useAi)await genAll();seek(TL()[first].start+.01);toast(res.dialog?`Đã tạo ${made.length} câu thoại · ${res.people} nhân vật`:'Đã tạo '+made.length+' cảnh')}

/* ---------- cinematic camera panel (scene tab, photo backgrounds) ---------- */
function cineProps(s){const b=s.bg,on=b.cine&&b.cine!=='none',E=DEPTH[b.media],br=CINE_BRUSH&&CINE_BRUSH.sc===s,isV=MEDIA[b.media]&&MEDIA[b.media].kind==='video';let h=`<div class="grp cine"><h3>🎬 Camera điện ảnh AI (2.5D)</h3><p class="note">Biến ảnh tĩnh thành cảnh quay có chiều sâu: AI đo khoảng cách từng điểm ảnh, tách chủ thể khỏi nền, vá phần nền phía sau, rồi máy quay ảo di chuyển trong không gian 3D.</p>
 <div class="tg">${CINE_LOOKS.map((l,i)=>`<button data-act="cine-look" data-look="${i}">${esc(l[0])}</button>`).join('')}</div>
 ${F.sel('b:cine','Chuyển động máy quay',CINE,1)}`;
 if(on){h+=`${F.rng('b:cineAmt','Độ mạnh chuyển động',.3,2,.05)}<div class="row">${F.sel('b:cineFx','Không khí',CINE_FX)}${F.sel('b:cineGrade','Tông màu',CINE_GRADE)}</div>
  ${F.rng('b:cineDof','Xoá phông (lấy nét chủ thể)',0,1,.05)}${F.rng('b:cineLife','Cảnh sống động (gió, nước, mây)',0,1,.05)}
  <div class="row adv">${F.rng('b:cineFog','Sương theo chiều sâu',0,1,.05)}${F.rng('b:cineShake','Rung tay máy',0,1,.05)}</div>
  <div class="row adv">${F.rng('b:cineGrain','Hạt phim',0,1,.05)}<div>${F.chk('b:cineLeak','Vệt sáng lướt qua (light leak)')}</div></div>`;
  if(b.cine==='path')h+=pathProps(s)}
 if(isV&&on)h+=`<p class="note">Video: AI đo chiều sâu ở khung đầu của cảnh và dùng cho cả đoạn, nên đẹp nhất với cảnh quay đứng máy hoặc chuyển động chậm. Tách chủ thể, cọ chuyển động và thay bầu trời chỉ dùng cho ảnh.</p>`;
 if(on||cineBehind(s)){h+=`<div class="row">${isV?'':F.sel('b:cineLayer','Tách chủ thể & vá nền',[['on','Bật (hết vệt kéo ở mép)'],['off','Tắt']],1)}${F.sel('b:cineDepth','Bản đồ chiều sâu',CINE_DEPTH,1)}</div>
  <p class="note" aria-live="polite">${esc(depthStatus(b.media,b))}</p>
  <div class="bar" role="group" aria-label="Xem trước">${[['img','Ảnh'],['depth','Chiều sâu'],['mask','Chủ thể'],['bg','Nền đã vá']].map(v=>`<button class="btn sm" data-act="cine-view" data-v="${v[0]}" aria-pressed="${CINE_VIEW===v[0]}">${v[1]}</button>`).join('')}</div>
  <div class="bar">${E&&E.err?'<button class="btn sm" data-act="cine-retry">Thử lại AI</button>':''}${on?'<button class="btn sm" data-act="cine-all">Áp dụng cho mọi cảnh ảnh</button>':''}</div>
  ${wantLayers(b)&&E&&E.mask?`<div class="grp" style="margin:8px 0 0;padding:10px"><h3 style="font-size:14px">✂️ Sửa vùng chủ thể</h3><p class="note">AI tách thiếu hoặc thừa? Tô thêm / bớt trên khung xem trước (vùng xanh là chủ thể). Bấm Xong để vá lại nền.</p>
   <div class="bar"><button class="btn sm" data-act="brush" data-tool="subj-add" aria-pressed="${br&&CINE_BRUSH.tool==='subj-add'}">＋ Thêm vào chủ thể</button><button class="btn sm" data-act="brush" data-tool="subj-del" aria-pressed="${br&&CINE_BRUSH.tool==='subj-del'}">－ Bớt khỏi chủ thể</button>${br&&/^subj/.test(CINE_BRUSH.tool)?'<button class="btn sm" data-act="subj-undo">Hoàn tác</button><button class="btn pri sm" data-act="brush" data-tool="done">✓ Xong, vá lại nền</button>':''}${E.mask.edited?'<button class="btn sm" data-act="subj-reset">Để AI tách lại</button>':''}</div>
   ${br&&/^subj/.test(CINE_BRUSH.tool)?`<label class="f"><span>Cỡ cọ<output>${Math.round(CINE_BRUSH.r*100)}</output></span><input type="range" id="brush-r" min="1" max="20" step="1" value="${Math.round(CINE_BRUSH.r*100)}"></label>`:''}</div>`:''}
  <details class="adv"><summary>Bộ chạy AI</summary><p class="note">Gói kèm sẵn 3 mô hình chạy offline: Depth Anything V2 Small (chiều sâu), IS-Net (tách chủ thể), MI-GAN (vá nền). AI chạy ở luồng nền nên giao diện không bị đứng; máy có GPU sẽ dùng WebGPU.${AI.ep?' Đang dùng: '+aiEPName()+'.':''}</p><div class="bar"><button class="btn sm" data-act="cine-ep">Thử lại GPU</button><button class="btn sm" data-act="cine-model">Nạp mô hình chiều sâu khác (.onnx)</button></div></details>`}
 else h+=`<button class="btn sm" data-act="cine-all">🎬 Bật cho mọi cảnh ảnh (mỗi cảnh một kiểu máy quay)</button>`;
 h+='</div>';if(isV)return h;
 h+=`<div class="grp"><h3>🌅 Bầu trời & ánh sáng</h3><p class="note">AI tìm vùng trời trong ảnh (theo chiều sâu) và thay bằng bầu trời mới có mây trôi; ánh sáng cảnh được chỉnh cho hợp.</p><div class="row">${F.sel('b:skyType','Bầu trời',SKIES,1)}${F.sel('b:relight','Ánh sáng',RELIGHT)}</div>${cineSkyOn(b)?F.rng('b:skyAmt','Độ đậm bầu trời mới',0,1,.05):''}</div>`;
 /* cinemagraph brush */
 const fl=b.flow||{},ns=(fl.strokes||[]).length,na=(fl.arrows||[]).length;
 h+=`<div class="grp"><h3>🌊 Cọ chuyển động (cinemagraph)</h3><p class="note">Tô vùng muốn chuyển động (nước, mây, khói, tóc, vải), rồi vẽ mũi tên chỉ hướng chảy. Vùng đó chuyển động lặp liền mạch; phần còn lại đứng yên.</p>
  <div class="bar"><button class="btn sm" data-act="brush" data-tool="paint" aria-pressed="${br&&CINE_BRUSH.tool==='paint'}">🖌 Tô vùng</button><button class="btn sm" data-act="brush" data-tool="arrow" aria-pressed="${br&&CINE_BRUSH.tool==='arrow'}">➜ Vẽ hướng chảy</button><button class="btn sm" data-act="brush" data-tool="erase" aria-pressed="${br&&CINE_BRUSH.tool==='erase'}">⌫ Tẩy</button>${br&&!/^subj/.test(CINE_BRUSH.tool)?'<button class="btn pri sm" data-act="brush" data-tool="done">✓ Xong, xem thử</button>':''}</div>
  ${br&&!/^subj/.test(CINE_BRUSH.tool)?`<label class="f"><span>Cỡ cọ<output>${Math.round(CINE_BRUSH.r*100)}</output></span><input type="range" id="brush-r" min="2" max="20" step="1" value="${Math.round(CINE_BRUSH.r*100)}"></label><p class="note">Đang ở chế độ cọ: ảnh đứng yên để bạn tô. Kéo trên khung xem trước.</p>`:''}
  <div class="row">${F.rng('b:flowSpeed','Tốc độ chảy',.2,3,.05)}<div>${F.chk('b:cineSky','Mây trời tự trôi',1)}</div></div>
  ${ns||na?`<div class="bar"><span class="tag">${ns} nét tô · ${na} mũi tên</span><button class="btn sm" data-act="brush-undo">Hoàn tác nét</button><button class="btn sm" data-act="brush-clear">Xoá hết</button></div>${ns&&!na?'<p class="note">Vẽ ít nhất 1 mũi tên để vùng tô chuyển động.</p>':''}`:''}</div>`;
 return h}
/* brush on the preview: paint/erase regions, drag arrows (stored in photo uv, so they survive aspect changes) */
{let stroke=null;const P2=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*P.w,(e.clientY-r.top)/r.height*P.h]};
 cv.addEventListener('pointerdown',e=>{const B=CINE_BRUSH;if(!B)return;const s=cur();if(!s||B.sc!==s){CINE_BRUSH=null;return}e.stopImmediatePropagation();e.preventDefault();cv.setPointerCapture(e.pointerId);
  const[x,y]=P2(e),[u,v]=cineUV(s.bg,x,y);if(/^subj/.test(B.tool)){cv.setPointerCapture(e.pointerId)}const fl=/^subj/.test(B.tool)?null:(s.bg.flow||(s.bg.flow={strokes:[],arrows:[],groups:[]}));if(fl){fl.strokes=fl.strokes||[];fl.arrows=fl.arrows||[];fl.groups=fl.groups||[]}
  if(/^subj/.test(B.tool)){const E=DEPTH[s.bg.media];if(E&&E.mask){B.undo.push(E.mask.data.slice());if(B.undo.length>12)B.undo.shift();maskPaint(E,u,v,B.r,B.tool==='subj-add');B.maskDirty=true;stroke={subj:1,last:[u,v]}}dirty=true;return}
  if(B.tool==='arrow'){B.drag={x0:u,y0:v,x1:u,y1:v}}else{stroke={n:0};const pnt={x:+u.toFixed(4),y:+v.toFixed(4),r:B.r};if(B.tool==='erase')pnt.e=1;fl.strokes.push(pnt);stroke.n++;stroke.last=[u,v]}dirty=true},true);
 cv.addEventListener('pointermove',e=>{const B=CINE_BRUSH;if(!B)return;const s=cur();if(!s||B.sc!==s)return;e.stopImmediatePropagation();const[x,y]=P2(e),[u,v]=cineUV(s.bg,x,y);
  if(B.drag){B.drag.x1=u;B.drag.y1=v;dirty=true}else if(stroke&&stroke.subj){const E=DEPTH[s.bg.media],[lu,lv]=stroke.last,dd=Math.hypot(u-lu,v-lv),k=Math.max(1,Math.ceil(dd/(B.r*.3)));for(let i=1;i<=k;i++)maskPaint(E,lu+(u-lu)*i/k,lv+(v-lv)*i/k,B.r,B.tool==='subj-add');stroke.last=[u,v];dirty=true}else if(stroke){const fl=s.bg.flow,[lu,lv]=stroke.last,dd=Math.hypot(u-lu,v-lv);if(dd>B.r*.35){const k=Math.ceil(dd/(B.r*.35));for(let i=1;i<=k;i++){const pnt={x:+(lu+(u-lu)*i/k).toFixed(4),y:+(lv+(v-lv)*i/k).toFixed(4),r:B.r};if(B.tool==='erase')pnt.e=1;fl.strokes.push(pnt);stroke.n++}stroke.last=[u,v];dirty=true}}},true);
 const up=e=>{const B=CINE_BRUSH;if(!B)return;const s=cur();if(!s||B.sc!==s)return;e.stopImmediatePropagation();const fl=s.bg.flow;
  if(B.drag){const d=B.drag;B.drag=null;if(Math.hypot(d.x1-d.x0,d.y1-d.y0)>.01){fl.arrows.push({x0:+d.x0.toFixed(4),y0:+d.y0.toFixed(4),x1:+d.x1.toFixed(4),y1:+d.y1.toFixed(4)});fl.lastA=true}}
  else if(stroke&&stroke.subj){stroke=null;dirty=true;return}
  else if(stroke){fl.groups.push(stroke.n);fl.lastA=false;stroke=null}commit();renderProps();dirty=true};
 cv.addEventListener('pointerup',up,true);cv.addEventListener('pointercancel',up,true);
 $('#pp').addEventListener('input',e=>{if(e.target.id==='brush-r'&&CINE_BRUSH){CINE_BRUSH.r=+e.target.value/100;const o=e.target.previousElementSibling&&e.target.previousElementSibling.querySelector('output');if(o)o.textContent=e.target.value}})}

/* ---------- drawn camera path: keys at moments of the scene ---------- */
function pathProps(s){const b=s.bg,K=(b.keys||[]).slice().sort((x,y)=>x.t-y.t);b.keys=K;if(CK_SEL>=K.length)CK_SEL=K.length-1;const k=K[CK_SEL],lt=clamp(T-(TL()[selS]||{start:0}).start,0,s.dur);
 let h=`<div class="grp" style="margin:8px 0 0;padding:10px"><h3 style="font-size:14px">✏️ Đường máy quay</h3><p class="note">Đặt các điểm khoá: kéo thanh thời gian tới một thời điểm, bấm ＋, rồi chỉnh vị trí máy quay. Máy quay đi mượt qua các điểm. Kéo trên khung xem trước để dời ngang/dọc, giữ Shift để tiến/lùi.</p>
 <div class="layers">${K.map((x,i)=>`<div class="ly" data-act="ck-sel" data-k="${i}" aria-current="${i===CK_SEL}" tabindex="0" role="button"><span>Điểm ${i+1} · ${(x.t*s.dur).toFixed(1)}s</span></div>`).join('')||'<div class="empty">Chưa có điểm khoá</div>'}</div>
 <div class="bar"><button class="btn sm" data-act="ck-add">＋ Điểm khoá tại chỗ đang xem</button>${k?'<button class="btn sm" data-act="ck-del">Xoá điểm</button>':''}<button class="btn sm" data-act="ck-from">Lấy từ kiểu có sẵn…</button></div>`;
 if(k)h+=`<div class="row">${F.rng('ck:cx','Dời ngang',-.25,.25,.005)}${F.rng('ck:cy','Dời dọc',-.2,.2,.005)}</div><div class="row">${F.rng('ck:cz','Tiến (+) / lùi (−)',-.2,.6,.01)}${F.rng('ck:k','Zoom ống kính',.7,1.8,.01)}</div><div class="row">${F.rng('ck:roll','Nghiêng máy',-.2,.2,.005)}${F.num('ck:at','Thời điểm (giây)',0,s.dur,.1)}</div>`;
 h+=`<div class="row">${F.chk('b:pathPin','Giữ chủ thể đứng yên trên khung (xoay quanh chủ thể)',1)}${F.sel('b:pathEase','Kiểu chuyển động',[['smooth','Mượt qua các điểm'],['linear','Đều']])}</div></div>`;return h}
cv.addEventListener('pointerdown',e=>{const s=cur();if(!s||CINE_BRUSH||tab!=='scene'||s.bg.cine!=='path')return;const K=s.bg.keys||[],k=K[CK_SEL];if(!k)return;
 {const rr=cv.getBoundingClientRect(),px=(e.clientX-rr.left)/rr.width*P.w,py=(e.clientY-rr.top)/rr.height*P.h;for(const L of s.texts){const h=hits[L.id];if(h&&px>=h.x&&px<=h.x+h.w&&py>=h.y&&py<=h.y+h.h)return}}
 const r=cv.getBoundingClientRect(),x0=e.clientX,y0=e.clientY,o={cx:+k.cx||0,cy:+k.cy||0,cz:+k.cz||0};e.stopImmediatePropagation();e.preventDefault();cv.setPointerCapture(e.pointerId);
 const mv=ev=>{const dx=(ev.clientX-x0)/r.height,dy=(ev.clientY-y0)/r.height;if(ev.shiftKey)k.cz=+clamp(o.cz-dy*.8,-.2,.6).toFixed(3);else{k.cx=+clamp(o.cx-dx*.5,-.25,.25).toFixed(4);k.cy=+clamp(o.cy-dy*.5,-.2,.2).toFixed(4)}dirty=true};
 const up=()=>{cv.removeEventListener('pointermove',mv,true);cv.removeEventListener('pointerup',up,true);commit();renderProps()};cv.addEventListener('pointermove',mv,true);cv.addEventListener('pointerup',up,true)},true);

/* ---------- subtitles in the shared settings ("Chung" tab), like the speech bubbles
   (user: "Phụ đề cũng cho vào cài đặt chung tương tự bubble") ----------
   A subtitle layer is an auto caption (role 'cap', p4b.js) or the line shown under a cartoon scene (role 'sub').
   Show/hide is for the whole project; style, font, size and position are shared settings a scene can override
   by editing its own subtitle layer. 'auto' = each layer keeps the look it has, so older projects stay as they were. */
const SUB_KEYS=['sstyle','sfont','ssize','spos'],SUB_DEF={sshow:'on',sstyle:'auto',sfont:'',ssize:'auto',spos:'auto'};
const SUB_STYLES=[['auto','Giữ như đang có'],['outline','Chữ trắng viền đen (kiểu Shorts)'],['box','Chữ trắng trên dải đen'],['yellow','Hộp vàng'],['karaoke','Tô sáng từng từ (karaoke)']];
const SUB_LOOK={outline:{weight:900,color:'#ffffff',stroke:'#000000',strokeW:10,shadow:'none',box:'none',kar:false},
 box:{weight:800,color:'#ffffff',strokeW:0,shadow:'none',box:'box',boxColor:'#000000',boxOp:.6,kar:false},
 yellow:{weight:800,color:'#111111',strokeW:0,shadow:'none',box:'line',boxColor:'#ffd400',boxOp:1,kar:false},
 karaoke:{weight:900,color:'#ffffff',stroke:'#000000',strokeW:8,shadow:'none',box:'none',kar:true,hl:'#ffd400'}};
const SUB_SIZES=[['auto','Giữ như đang có'],['44','Nhỏ'],['56','Vừa'],['72','Lớn'],['96','Rất lớn']];
const SUB_POS=[['auto','Giữ như đang có'],['16','Trên cùng'],['55','Giữa khung'],['78','Phía dưới'],['90','Sát đáy']];
function isSub(L){return!!L&&(L.role==='cap'||L.role==='sub')}
/* hidden for the whole project from the shared settings */
function subOff(L){return isSub(L)&&!!P.def&&P.def.sshow==='off'}
/* an older project: fill the new defaults, and recognise the cartoon builder's subtitle lines made before they had a role */
function subEnsure(d){if(d.sstyle!=null)return;Object.assign(d,SUB_DEF);
 for(const s of P.scenes)if(s.bg&&s.bg.type==='stick')for(const L of s.texts)if(!L.role&&L.box==='box'&&L.y===90&&L.size===56&&L.weight===800)L.role='sub'}
function subApplyTo(s,k){const d=P.def;if(s.own&&s.own[k])return;for(const L of s.texts){if(!isSub(L))continue;
 if(k==='sstyle'&&SUB_LOOK[d.sstyle])Object.assign(L,SUB_LOOK[d.sstyle]);else if(k==='sfont'&&d.sfont)L.font=d.sfont;
 else if(k==='ssize'&&d.ssize!=='auto')L.size=+d.ssize;else if(k==='spos'&&d.spos!=='auto')L.y=+d.spos}}
/* a scene that has just got its subtitles (auto captions) takes the shared look */
function subApplyScene(s){if(!P.def)return;subEnsure(P.def);for(const k of SUB_KEYS)subApplyTo(s,k)}
/* editing a subtitle layer by hand makes that part of the look the scene's own */
function subField(field){const L=curT(),k=field.slice(2);if(!field.startsWith('t:')||!isSub(L))return null;return k==='font'?'sfont':k==='size'?'ssize':k==='y'?'spos':['text','start','end','inD','outD','anIn','anOut','chunk','x','align','maxW'].includes(k)?null:'sstyle'}
function subProps(fonts){const n=P.scenes.filter(s=>s.texts.some(isSub)).length;
 return `<div class="grp"><h3>Phụ đề</h3><div class="row">${F.sel('d:sshow','Hiện phụ đề',[['on','Hiện'],['off','Ẩn ở mọi cảnh']])}${F.sel('d:sstyle','Kiểu phụ đề',SUB_STYLES)}</div>
 <div class="row">${F.sel('d:sfont','Font phụ đề',[['','Giữ như đang có'],...fonts])}${F.sel('d:ssize','Cỡ chữ',SUB_SIZES)}${F.sel('d:spos','Vị trí',SUB_POS)}</div>
 <p class="note">${n?`Áp cho phụ đề của ${n} cảnh: phụ đề tự động và lời thoại hiện dưới cảnh hoạt hình.`:'Chưa cảnh nào có phụ đề. Phụ đề làm sau (phụ đề tự động, hay chọn "Phụ đề dưới" khi dựng hoạt hình) sẽ theo cài đặt này.'}</p></div>`}

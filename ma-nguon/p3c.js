
/* ---------- shared settings ("Chung" tab): one place for what every scene reuses ----------
   P.def holds the project's defaults: plain background (type, colours, angle), colour filter, text font, the
   cartoon place, speech bubble style / highlight colour / font, and the transition. Changing one there changes every
   scene that has not been set differently; a scene changed by hand keeps its own value (s.own[key] = 1) until
   "↺ Về cài đặt chung". New scenes take the defaults. An older project starts from its first scene's look, and
   scenes that already differ from it are treated as set by hand, so nothing changes by surprise. */
const DEF_KEYS=['bg','filter','font','place','bstyle','bhl','bfont','trans','sstyle','sfont','ssize','spos'];
const DEF_NAMES={bg:'nền',filter:'bộ lọc màu',font:'font chữ',place:'bối cảnh',bstyle:'kiểu bong bóng',bhl:'màu chữ đang đọc',bfont:'font bong bóng',trans:'chuyển cảnh',sstyle:'kiểu phụ đề',sfont:'font phụ đề',ssize:'cỡ phụ đề',spos:'vị trí phụ đề'};
/* which field of a scene belongs to which shared setting */
const DEF_OF={'b:type':'bg','b:c1':'bg','b:c2':'bg','b:angle':'bg','b:filter':'filter','t:font':'font','b:place':'place','b:bstyle':'bstyle','b:bhl':'bhl','b:bfont':'bfont','tr:d':'trans'};
const defPlain=s=>s.bg.type==='gradient'||s.bg.type==='color',defStick=s=>s.bg.type==='stick';
function defOf(s,k){const b=s.bg;if(SUB_KEYS.includes(k))return null;if(k==='place'&&P.def&&P.def.place==='auto')return defStick(s)?'auto':null;return k==='bg'?(defPlain(s)?[b.type,b.c1,b.c2,b.angle].join('|'):null):k==='filter'?b.filter||'none':k==='font'?(s.texts[0]||{}).font||null:k==='trans'?(s.trans.type+'|'+s.trans.d):defStick(s)?(b[k]||(k==='place'||k==='bfont'?(k==='place'?'auto':''):'auto')):null}
function defVal(k){const d=P.def;return k==='bg'?[d.bgType,d.c1,d.c2,d.angle].join('|'):k==='filter'?d.filter:k==='font'?d.font:k==='trans'?(d.trType+'|'+d.trD):d[k]}
function ensureDef(){if(P.def){subEnsure(P.def);return}const s0=P.scenes.find(defPlain)||P.scenes[0]||newScene(),st=P.scenes.find(defStick),b=s0.bg,sb=st?st.bg:{};
 P.def={bgType:defPlain(s0)?b.type:'gradient',c1:b.c1||'#ff3d6e',c2:b.c2||'#ff9f1c',angle:b.angle??160,filter:b.filter||'none',font:(P.scenes.flatMap(s=>s.texts)[0]||{}).font||'Be Vietnam Pro',
  place:'auto',bstyle:sb.bstyle||'auto',bhl:sb.bhl||'auto',bfont:sb.bfont||'',trType:(P.scenes[0]||{trans:{}}).trans.type||'fade',trD:(P.scenes[0]||{trans:{}}).trans.d||.6,...SUB_DEF};
 for(const s of P.scenes){s.own={};for(const k of DEF_KEYS){const v=defOf(s,k);if(v!=null&&v!==defVal(k))s.own[k]=1}}}
function defApplyTo(s,k){const d=P.def,b=s.bg;if(s.own&&s.own[k])return;if(k==='sshow')return;if(SUB_KEYS.includes(k))return subApplyTo(s,k);
 if(k==='bg'&&defPlain(s)){b.type=d.bgType;b.c1=d.c1;b.c2=d.c2;b.angle=+d.angle}
 else if(k==='filter')b.filter=d.filter;
 else if(k==='font'){for(const L of s.texts)if(!(isSub(L)&&d.sfont))L.font=d.font}
 else if(k==='trans'){s.trans={...s.trans,type:d.trType,d:+d.trD}}
 else if(defStick(s)&&k==='place'){if(d.place&&d.place!=='auto')b.place=d.place}
 else if(defStick(s)&&k!=='bg')b[k]=d[k]}
function defApply(k){ensureDef();for(const s of P.scenes)defApplyTo(s,k);commit();dirty=true;renderAll()}
/* new scenes (no s.own yet) take every shared setting */
function defFill(){ensureDef();for(const s of P.scenes)if(!s.own){s.own={};for(const k of DEF_KEYS)if(k!=='trans')defApplyTo(s,k)}}
function defMark(field){const k=subField(field)||DEF_OF[field],s=cur();if(!k||!s)return;ensureDef();s.own=s.own||{};if(!s.own[k]){s.own[k]=1;renderProps()}}
function defReset(s){s.own={};for(const k of DEF_KEYS)defApplyTo(s,k)}
function defBanner(s){ensureDef();const own=DEF_KEYS.filter(k=>s.own&&s.own[k]);return own.length?`<p class="note">Cảnh này chỉnh riêng: <b>${own.map(k=>DEF_NAMES[k]).join(', ')}</b>. <button class="btn sm" data-act="def-reset">↺ Về cài đặt chung</button></p>`:`<p class="note">Cảnh này dùng <a href="#" data-act="go-def">cài đặt chung</a>; chỉnh ở đây là riêng cho cảnh này.</p>`}
function defProps(){ensureDef();const n=P.scenes.length,mine=P.scenes.filter(s=>!DEF_KEYS.some(k=>s.own&&s.own[k])).length,stick=P.scenes.some(defStick),flat=P.scenes.some(s=>s.bg.type==='gradient'||s.bg.type==='color');
 const fonts=[...FONTS.map(f=>[f[0],f[0]+(f[0]==='Bebas Neue'?' (không dấu)':'')]),...CUSTOM.map(f=>[f,f+' (tải lên)'])];
 return `<div class="grp"><h3>⚙ Cài đặt chung cho mọi cảnh</h3><p class="note">Đổi ở đây là đổi cho mọi cảnh chưa chỉnh riêng (${mine}/${n} cảnh đang dùng hoàn toàn chung). Muốn một cảnh khác đi: chọn cảnh đó và chỉnh ở thẻ Cảnh / Chữ / Chuyển.</p>${mine<n?'<button class="btn sm" data-act="def-all">Dùng cài đặt chung cho mọi cảnh (bỏ chỉnh riêng)</button>':''}</div>
 ${flat?`<div class="grp"><h3>Nền</h3><div class="row">${F.sel('d:bgType','Kiểu nền',[['gradient','Chuyển sắc'],['color','Màu trơn']],1)}${F.col('d:c1','Màu 1')}${P.def.bgType==='gradient'?F.col('d:c2','Màu 2'):''}</div>${P.def.bgType==='gradient'?F.rng('d:angle','Góc',0,360,5,'°'):''}<p class="note">Cho các cảnh nền màu; cảnh dùng ảnh / video hay hoạt hình giữ nền của mình.</p>${F.sel('d:filter','Bộ lọc màu',FILTERS)}</div>`:`<div class="grp"><h3>Màu sắc</h3>${F.sel('d:filter','Bộ lọc màu',FILTERS)}</div>`}
 <div class="grp"><h3>Chữ</h3>${F.sel('d:font','Font chữ trên cảnh (cả lớp chữ thêm sau)',fonts)}</div>
 ${stick?`<div class="grp"><h3>Hoạt hình nhân vật</h3>${F.sel('d:place','Bối cảnh',ST_PLACES.filter(p=>p[0]!=='media').map(p=>p[0]==='auto'?['auto','Theo từng cảnh (tự đoán)']:p))}<div class="row">${F.sel('d:bstyle','Kiểu bong bóng',ST_BSTYLES)}${F.sel('d:bhl','Màu chữ đang đọc',ST_BHL)}</div>${F.sel('d:bfont','Font bong bóng',stBubbleFonts())}${stBubbleAllBtns()}</div>`:''}
 ${subProps(fonts)}
 <div class="grp"><h3>Chuyển cảnh</h3><div class="row">${F.sel('d:trType','Kiểu chuyển',TRANS)}${F.num('d:trD','Thời lượng (giây)',.2,2,.05)}</div></div>`}

/* new scenes pick up the shared settings whenever the screen is redrawn */
{const ra=renderAll;renderAll=function(){if(P&&P.scenes)defFill();ra()}}

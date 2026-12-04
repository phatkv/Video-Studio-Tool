
/* ---------- cartoon studio: the "Hoạt hình nhân vật" dialog laid out in steps ----------
   1 Nhân vật: a gallery of character pictures (pick one or several) and the cast list (name, picture, voice, speed)
   2 Kịch bản: one row per line — who speaks, what they say, what they do (or edit as plain text)
   3 Bối cảnh: picture cards of the places · 4 Nhạc nền · 5 Hình thức (frame, style, speech display)
   It writes the same script text and ST_PICK that stickGo has always read, so building works as before. */
let STU=null;const STU_MAX=6,STU_COLS=['#ff6b8e','#4cc9f0','#ffd166','#7ee0a8','#c3a6ff','#ffb38a'];
const stuCol=nm=>{const i=STU?STU.cast.findIndex(c=>c.name===nm):-1;return i<0?'#e0245e':STU_COLS[i%STU_COLS.length]};
const stuReady=()=>STU.textMode?!!String(STU.text||'').trim():STU.rows.some(r=>r.who!=='_t'&&r.who!=='_d'&&String(r.text).trim());
const STU_GUESS=[[/^(mẹ|má|mommy|mom)(\s|$)/,'mom'],[/^(bố|ba|cha|daddy|dad)(\s|$)/,'dad'],[/^(ông)(\s|$)/,'grandpa'],[/^(bà)(\s|$)/,'grandma'],[/^(cô giáo|cô)(\s|$)/,'teacher'],[/^(thầy)(\s|$)/,'teacherM'],
 [/^(bác sĩ)/,'doctorM'],[/^(y tá)/,'nurse'],[/^(mèo)/,'cat'],[/^(thỏ)/,'bunny'],[/^(gấu trúc)/,'panda'],[/^(gấu)/,'bear'],[/^(cún|chó)/,'dog'],[/^(heo|lợn)/,'pig'],[/^(cáo)/,'fox'],[/^(hổ|cọp)/,'tiger'],[/^(chuột)/,'mouse'],[/^(gà)/,'chick'],
 [/^(em bé|bé sơ sinh)/,'toddlerB'],[/^(anh)(\s|$)/,'man'],[/^(chị)(\s|$)/,'woman'],[/^(chú|bác)(\s|$)/,'dad3'],[/^(dì|cô chủ)(\s|$)/,'mom3']];
const stuPre=id=>ST_PRESETS.find(p=>p[0]===id);
const stuShort=id=>{const p=stuPre(id);return p?p[1].replace(/\s*\(.*\)$/,'').replace(/^Chibi /,''):'Nhân vật'};
/* a fitting picture for a name: family words / animals first, then a child of the right gender not used yet */
function stuGuess(name,g,used){const n=String(name).toLowerCase().trim();for(const[re,id]of STU_GUESS)if(re.test(n)&&!used.includes(id))return id;
 const pool=g==='f'?['girl','girl2','pupilG','aodai','idol']:['boy','boy2','pupilB','coolboy','footballer'];return pool.find(id=>!used.includes(id))||pool[0]}
const stuGender=c=>c.preset&&stuPre(c.preset)?stuPre(c.preset)[2].gender||'':c.gender||genderOfPerson(c.name)||'';
/* character / place pictures, drawn once per look */
const STU_TH={};
function stuThumb(c){if(c.img)return c.url||(c.url=URL.createObjectURL(c.img));if(!c.preset||c.preset.startsWith('lib:'))return'';/* the gallery shows the 2D pictures to pick a role; with the 3D look the preview box shows the 3D models */const look=STU&&STU.look&&STU.look!=='3d'?STU.look:'cute',k=c.preset+'|'+look;if(STU_TH[k])return STU_TH[k];
 try{const cv=document.createElement('canvas');cv.width=120;cv.height=150;const x=cv.getContext('2d'),ch={name:'x',look};stApplyPreset(ch,c.preset);ch.look=look;
  stCharacter(x,{cx:60,gy:146,H:138,ch,look:0,mk:0,blink:0,t:1,boil:0,seed:1,pose:stPose('idle',1,1)});return STU_TH[k]=cv.toDataURL()}catch(e){console.warn('thumb',e);return''}}
function stuPlaceThumb(p){const k='place|'+p;if(STU_TH[k])return STU_TH[k];try{const W=160,H=90,gy=H*.8,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
 x.drawImage(stSetFar(p,W,H,gy),0,0);x.drawImage(stSetNear(p,W,H,gy),0,0);return STU_TH[k]=cv.toDataURL()}catch(e){return''}}

/* script text <-> rows */
const stuActWord=id=>Object.keys(ST_TAG).find(k=>ST_TAG[k]===id)||id;
function stuFromText(raw){const cast=[],rows=[];let place='';const add=(name,g,pre)=>{if(!name||cast.some(c=>c.name.toLowerCase()===name.toLowerCase())||cast.length>=STU_MAX)return;const e=clFind(name);cast.push({name,gender:g||'',preset:e?'lib:'+e.key:pre||''})};
 for(const l0 of stNormScript(raw).split('\n')){const l=l0.trim();if(!l)continue;let m=l.match(/^(nhân vật|characters?|cast)\s*:\s*(.+)$/i);
  if(m){m[2].split(/[,;]/).forEach(x=>{const q=x.trim().match(/^(.+?)\s*\(([^)]*)\)\s*$/);add((q?q[1]:x).trim(),q?(/nữ|gái|female|girl|f\b/i.test(q[2])?'f':/nam|trai|male|boy|m\b/i.test(q[2])?'m':''):'',q?stAnimalOf(q[2]):'')});continue}
  m=l.match(/^(bối cảnh|địa điểm|setting|place)\s*:\s*(.+)$/i);if(m){if(rows.length)rows.push({who:'_p',text:m[2].trim()});else place=stPlaceGuess(m[2])||stPlaceOf(m[2],'');continue}if(/^(tiêu đề|tên tập|title)\s*:/i.test(l)){rows.push({who:'_t',text:l.replace(/^[^:]*:\s*/,'')});continue}
  if(/^\(.*\)$/.test(l)){rows.push({who:'_d',text:l.slice(1,-1).trim()});continue}
  m=l.match(/^([\p{L}][\p{L}\p{N} .'’-]{0,23}?)\s*(\[[^\]]+\])?\s*:\s*(.+)$/u);if(m){const nm=m[1].trim();add(nm);let t=m[2]?stTags(m[2])[0]||'':'',tx=m[3].trim();
   /* a gesture written inside the line ("Chào! [vẫy]") moves to the gesture box */
   if(!t){const it=[...tx.matchAll(/\[[^\]]+\]/g)].find(z=>stTags(z[0]).length);if(it){t=stTags(it[0])[0];tx=tx.replace(it[0],'').replace(/\s{2,}/g,' ').trim()}}
   rows.push({who:(cast.find(c=>c.name.toLowerCase()===nm.toLowerCase())||{name:nm}).name,text:tx,act:t});continue}
  rows.push({who:'_n',text:l})}
 const used=[];for(const c of cast){if(!c.preset){c.preset=stuGuess(c.name,c.gender||genderOfPerson(c.name),used)}used.push(c.preset)}return{cast,rows,place}}
function stuText(){const S=STU,g=c=>{const x=stuGender(c);return x==='f'?' (nữ)':x==='m'?' (nam)':''};let out=S.cast.length?'Nhân vật: '+S.cast.map(c=>c.name+g(c)).join(', ')+'\n':'';
 for(const r of S.rows){const t=String(r.text||'').trim();if(!t)continue;out+=r.who==='_t'?'Tiêu đề: '+t:r.who==='_p'?'Bối cảnh: '+t:r.who==='_n'?t:r.who==='_d'?'('+t+')':r.who+(r.act?' ['+stuActWord(r.act)+']':'')+': '+t;out+='\n'}return out.trim()}
function stuLoad(raw){const d=stuFromText(raw);STU.cast=d.cast;STU.rows=d.rows;STU.place=d.place||'auto';STU.text=raw}

/* ---------- events of the studio dialog ---------- */
const stuName=base=>{let n=base,k=2;while(STU.cast.some(c=>c.name.toLowerCase()===n.toLowerCase()))n=base+' '+k++;return n};
/* a fresh script keeps the pictures / voices already picked for names that are still in it */
function stuMerge(raw){const old=STU.cast;stuLoad(raw);for(const c of STU.cast){const o=old.find(x=>x.name.toLowerCase()===c.name.toLowerCase());if(o)Object.assign(c,{preset:o.preset,voice:o.voice,rate:o.rate,img:o.img,url:o.url})}}
function stuAddRow(who,focus,at){const k=at==null?STU.rows.length:at;STU.rows.splice(k,0,{who,text:'',act:''});stuRender();if(focus){const el=$('#stu').querySelectorAll('.stu-row input')[k];if(el){el.focus();el.scrollIntoView({block:'nearest'})}}}
/* Enter in a line adds the next line right below, for the next character in the cast (a back-and-forth dialogue) */
function stuKey(e){const t=e.target,ri=t.closest&&t.closest('[data-ri]');if(e.key!=='Enter'||e.shiftKey||e.isComposing||!ri||!t.dataset.suRin)return;e.preventDefault();const i=+ri.dataset.ri,w=STU.rows[i].who,names=STU.cast.map(c=>c.name),k=names.indexOf(w);stuAddRow(names.length?names[k<0?0:(k+1)%names.length]:'_n',true,i+1)}
async function stuClick(e){const b=e.target.closest('[data-su]');if(!b)return;const S=STU,a=b.dataset.su,v=b.dataset.v,ri=+(b.closest('[data-ri]')||{dataset:{}}).dataset.ri;
 switch(a){
  case'grp':S.group=v;break;
  case'pick':{const k=S.cast.findIndex(c=>c.preset===v);if(k>=0){S.cast.splice(k,1);break}if(S.cast.length>=STU_MAX){toast('Tối đa '+STU_MAX+' nhân vật trong một video');return}
   const lib=v.startsWith('lib:')?clByKey(v.slice(4)):null,nm=stuName(lib?(lib.name||lib.key):stuShort(v));S.cast.push({name:nm,preset:v});if(!S.textMode&&!S.rows.some(r=>r.who===nm)){stuAddRow(nm,true);return}break}
  case'img':{if(S.cast.length>=STU_MAX){toast('Tối đa '+STU_MAX+' nhân vật');return}const f=(await pick($('#fMulti'))).find(f=>/^image\//.test(f.type));if(!f)return;S.cast.push({name:stuName(f.name.replace(/\.[^.]+$/,'').slice(0,20)||'Nhân vật'),preset:'img',img:f});break}
  case'rm':S.cast.splice(+v,1);break;
  case'say':stuAddRow(S.cast[+v].name,true);return;
  case'add':stuAddRow(v,true);return;
  case'up':if(ri>0)S.rows.splice(ri-1,0,S.rows.splice(ri,1)[0]);break;
  case'down':if(ri<S.rows.length-1)S.rows.splice(ri+1,0,S.rows.splice(ri,1)[0]);break;
  case'del':S.rows.splice(ri,1);break;
  case'rnd':stuMerge(stRandomScript());break;
  case'clear':S.rows=[];break;
  case'reset':if(!confirm('Bỏ hết nhân vật và kịch bản đang soạn để bắt đầu lại?'))return;STU=null;stickDialog();return;
  case'mode':if(S.textMode){stuMerge($('#st-txt').value)}else S.text=stuText();S.textMode=!S.textMode;break;
  case'place':S.place=v;ST_BGM=null;break;
  case'mus':if(v==='file'){const[f]=await pick($('#fMusic'));if(!f)return;S.music.file=f}S.music.mode=v;break;
  case'asp':S.asp=v;break;
  case'bst':S.bstyle=v;break;
  case'bhl':S.bhl=v;break;
  case'play':stuPlay();return;
  case'hear':stuHear(+v,b);return;
  case'go':if(!stuReady())return;return stuGo()}
 stuRender()}
function stuChange(e){const S=STU,t=e.target,k=t.dataset.suCh,ci=t.closest('[data-ci]'),ri=t.closest('[data-ri]');
 if(t.id==='st-txt'){S.text=t.value;return}
 if(ci&&t.dataset.suIn==='name'){const c=S.cast[+ci.dataset.ci],nm=t.value.trim();if(nm&&nm!==c.name){for(const r of S.rows)if(r.who===c.name)r.who=nm;c.name=nm}stuRender();return}
 if(ci&&k){const c=S.cast[+ci.dataset.ci];if(k==='rate')c.rate=parseFloat(t.value)||1;else if(k==='voice')c.voice=t.value;else if(k==='preset'&&t.value!=='img'){c.preset=t.value;c.img=null}stuRender();return}
 if(ri&&t.dataset.suR){S.rows[+ri.dataset.ri][t.dataset.suR]=t.value;stuRender();return}
 if(k==='tpl'){const tp=ST_TEMPLATES.find(x=>x[0]===t.value);if(tp){stuMerge(tp[2]);if(S.textMode)S.text=tp[2]}}
 else if(k==='bfont')S.bfont=t.value;else if(k==='look')S.look=t.value;else if(k==='show')S.show=t.value;else if(k==='style')S.music.style=t.value;else if(k==='voice2')S.voice=t.checked;else if(k==='fresh')S.fresh=t.checked;else if(k==='replace')S.replace=t.checked;else return;
 stuRender()}
function stuInput(e){const t=e.target,ri=t.closest('[data-ri]');if(ri&&t.dataset.suRin){STU.rows[+ri.dataset.ri].text=t.value;stuSum()}else if(t.id==='st-txt')STU.text=t.value}
async function stuGo(){const S=STU;if(S.textMode){stuMerge($('#st-txt').value);S.textMode=false}
 if(!S.rows.some(r=>stuIsChar(r.who)&&String(r.text).trim())&&!S.rows.some(r=>r.who==='_n'&&String(r.text).trim())){toast('Chưa có lời thoại nào — thêm ít nhất một câu');stuRender();return}
 const txt=stuText();ST_PICK={};for(const c of S.cast)ST_PICK[c.name.toLowerCase()]={preset:c.preset,voice:c.voice||'',rate:c.rate||1,img:c.img||null};const mus={...S.music};
 try{const r=await stickGo({text:txt,place:S.place,bstyle:S.bstyle||'auto',bhl:S.bhl||'auto',bfont:S.bfont||'',look:S.look,show:S.show,aspect:S.asp,voice:S.voice,fresh:S.fresh,replace:(()=>{const r=!!S.replace;delete S.replace;return r})()}); // thay cảnh chỉ một lần (mở từ 📜 Sửa kịch bản)if(!r)return;
  if(mus.mode==='none'){P.music.media='';K().music=false}else if(mus.mode==='gen'){K().music=true;K().style=mus.style}else if(mus.mode==='file'&&mus.file){try{P.music.media=await loadAudio(mus.file);K().music=false}catch(err){toast(err.message||String(err))}}
  commit();renderAll()}catch(err){hideModal();toast('Lỗi: '+(err.message||err))}}

/* ===== Character library: pick a folder of character pictures once; it is kept in the browser (IndexedDB) and reused by every
   new video. A character can bring variant pictures (eyes closed, mouth open, poses) that animate it frame by frame:
     Nam.png  Nam_blink.png  Nam_talk.png  Nam_wave.png …   or a sub-folder per character:  Lan/Lan.png  Lan/blink.png  Lan/vay.png …
   Single pictures still come alive with a strip warp (breathing, swaying, nodding while talking). ===== */
const CL_ROLES={blink:['blink','nham','nhammat','chop','chopmat','closed','close'],talk:['talk','noi','ha','hamieng','mouth','open','speak'],base:['','base','normal','thuong','goc','main','chinh','idle']};
const CL_POSE={vay:'wave',chay:'run',di:'walk',nhay:'jump',hoanho:'cheer',mua:'dance',votay:'clap',gatdau:'nod',cuichao:'bow',nghi:'think',chi:'point',buon:'sad',gian:'angry',nhunvai:'shrug',ngacnhien:'surprise',so:'scared',omat:'facepalm',cuoi:'laugh',ngu:'sleep',ngoi:'sit'};
const clFold=t=>String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]/g,'');
/* 'blink' | 'talk' | 'base' | 'pose:<act>' | null for a file-name part like "nham", "Vẫy", "wave" */
function clRole(part){const f=clFold(part);for(const k of['blink','talk','base'])if(CL_ROLES[k].includes(f))return k;if(f!=='auto'&&ST_ACTS.some(a=>a[0]===f))return'pose:'+f;return CL_POSE[f]?'pose:'+CL_POSE[f]:null}
/* group picked files by character: sub-folder name, or "Name_role" in a flat folder */
function clParse(files){const map=new Map();
 for(const f of files){if(!/^image\//.test(f.type))continue;const parts=(f.webkitRelativePath||f.name).split('/'),stem=parts[parts.length-1].replace(/\.[^.]+$/,'');let name,role;
  if(parts.length>=3){name=parts[parts.length-2];const fs=clFold(stem),fn=clFold(name);role=fs===fn?'base':fs.startsWith(fn)?clRole(fs.slice(fn.length)):clRole(stem)}
  else{const m=stem.match(/^(.+?)[_\-\s]+([^_\-\s]+)$/),r=m&&clRole(m[2]);if(r){name=m[1];role=r}else{name=stem;role='base'}}
  if(!role||!clFold(name))continue;const key=clFold(name),e=map.get(key)||{key,name:name.trim(),files:{}};if(!e.gender)e.gender=clGenderOf(parts);if(!e.files[role])e.files[role]=f;map.set(key,e)}
 const out=[];for(const e of map.values()){if(!e.files.base){const k=Object.keys(e.files)[0];e.files.base=e.files[k];delete e.files[k]}out.push(e)}return out}
/* gender from the picture's folders or file name: "nam/", "nu/", "boy", "girl", "Lan_nu.png"…; else from a well-known first name */
const CL_F=['nu','female','girl','woman','gai','cogai','begai','women','girls'],CL_M=['nam','male','boy','man','trai','contrai','betrai','men','boys'];
function clGenderOf(parts){const toks=parts.flatMap(p=>String(p).replace(/\.[^.]+$/,'').split(/[_\-\s.]+/)).map(clFold);return toks.some(t=>CL_F.includes(t))?'f':toks.some(t=>CL_M.includes(t))?'m':''}
const clGender=e=>e&&(e.gender||genderOfPerson(e.name))||'';
let CL=null;
async function clLoad(){if(CL)return CL;try{CL=(await idb.get('charlib'))||[]}catch(e){CL=[]}return CL}
async function clImport(files){const add=clParse(files),L=await clLoad();for(const e of add){const i=L.findIndex(x=>x.key===e.key);if(i>=0)L[i]=e;else L.push(e)}await idb.put('charlib',L);return add}
async function clClear(){CL=[];await idb.del('charlib')}
const clFind=name=>(CL||[]).find(e=>e.key===clFold(name));
const clByKey=key=>(CL||[]).find(e=>e.key===key);
function clInfoHtml(){const L=CL||[];if(!L.length)return'Chưa có. Đặt tên ảnh trùng tên nhân vật trong kịch bản (Nam.png, Nam_blink.png, Nam_talk.png, Nam_vay.png…), chọn thư mục một lần là xong. Để ảnh trong thư mục <b>nam/</b> hoặc <b>nu/</b> (hoặc thêm _nam, _nu vào tên) là tool tự chọn giọng nam/nữ.';
 return `Đã lưu ${L.length} nhân vật: ${L.map(e=>`<b>${esc(e.name)}</b> (${Object.keys(e.files).length} ảnh)`).join(', ')} · tự dùng cho nhân vật trùng tên. <button class="btn sm" data-m="cl-clear">Xoá thư viện</button>`}
/* give a character the pictures of a library entry (the project keeps its own copies, so it still opens if the library changes) */
const CL_IDS={};async function clPic(e,role,f){const k=e.key+'|'+role+'|'+f.size+'|'+(f.lastModified||'');if(CL_IDS[k]&&MEDIA[CL_IDS[k]])return CL_IDS[k];return CL_IDS[k]=await loadVisual(f)}
async function clApply(ch,e){if(!e)return;const id=await clPic(e,'base',e.files.base),frames={poses:{}};await stSprite(id);
 for(const[role,f]of Object.entries(e.files)){if(role==='base')continue;const fid=await clPic(e,role,f);await stSprite(fid,id);if(role.startsWith('pose:'))frames.poses[role.slice(5)]=fid;else frames[role]=fid}
 Object.assign(ch,{sprite:id,face:'',frames,lib:e.key,preset:'lib:'+e.key});const g=clGender(e);if(g&&!ch.genderManual)ch.gender=g;charFitVoice(ch)}
const clFrameIds=c=>c&&c.frames?[c.frames.blink,c.frames.talk,...Object.values(c.frames.poses||{})].filter(Boolean):[];
/* which picture to show now: a pose picture for the scene's action, else eyes closed on a blink, else mouth open with the voice */
function clFrame(ch,o){const F=ch.frames,ok=id=>id&&MEDIA[id]?id:'';if(!F)return ch.sprite;const pose=ok(F.poses&&F.poses[o.act]);if(pose)return pose;
 if(o.blink&&ok(F.blink))return F.blink;if((o.mk||0)>.22&&ok(F.talk))return F.talk;return ch.sprite}
/* draw a picture in thin horizontal strips so it can bend: feet stay put, the body sways and breathes, the head nods */
function clWarpDraw(x,img,w,h,sway,nodX,nodY,breath){const N=28,iw=img.width,ih=img.height,sh=ih/N,dh=h/N;
 for(let i=0;i<N;i++){const t=(i+.5)/N,hb=1-t,head=hb>.62?(hb-.62)/.38:0,dx=sway*hb*hb+nodX*head,dy=nodY*head,k=1+breath*Math.max(0,1-Math.abs(hb-.45)/.25);
  x.drawImage(img,0,i*sh,iw,sh+.5,-w/2*k+dx,-h+i*dh+dy,w*k,dh+.7)}}
clLoad();

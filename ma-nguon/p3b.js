
/* ---------- export options and the "post it" kit ----------
   Size: P.res = short side in pixels ('auto' = the frame's own, 1080). Codec: P.vcodec 'h264' (plays everywhere) or
   'hevc' (about 40% smaller where the computer can encode it; falls back to H.264). Platform presets set size, fps,
   quality. After export, postKit writes a title, description, tags and hashtags for YouTube / TikTok / Facebook from
   the script (offline), each editable, with copy buttons and a button that opens the platform's upload page. */
const EX_PRESETS={tiktok:{label:'TikTok',res:1080,fps:30,quality:'high',vcodec:'h264',asp:'9:16'},shorts:{label:'YouTube Shorts',res:1080,fps:60,quality:'high',vcodec:'h264',asp:'9:16'},
 youtube:{label:'YouTube (ngang)',res:1440,fps:30,quality:'high',vcodec:'h264',asp:'16:9'},reels:{label:'Facebook Reels',res:1080,fps:30,quality:'high',vcodec:'h264',asp:'9:16'}};
const EX_BR={low:3e6,standard:6e6,high:10e6,max:16e6};
function exSize(){const r=+P.res||0,s=Math.min(P.w,P.h),k=r?r/s:1;return[Math.round(P.w*k/2)*2,Math.round(P.h*k/2)*2]}
const exBitrate=(W,H,fps)=>Math.round((EX_BR[P.quality]||EX_BR.standard)*(fps>30?1.5:1)*Math.max(.35,W*H/(1080*1920)));
function exEstimate(){const[W,H]=exSize(),mb=(exBitrate(W,H,+P.fps)*(P.vcodec==='hevc'?.6:1)+192000)*total()/8/1048576;return`${W}×${H} · ${P.fps} fps · khoảng ${mb<10?mb.toFixed(1):Math.round(mb)} MB`}
function exOptsHtml(){const pr=Object.entries(EX_PRESETS).map(([k,v])=>`<button class="chip" data-act="ex-preset" data-v="${k}" aria-pressed="${P.exPreset===k}">${v.label}</button>`).join('');
 const p=EX_PRESETS[P.exPreset],warn=p&&p.asp!==P.aspect?`<p class="tag bad">${p.label} dùng khung ${p.asp}; dự án đang là ${P.aspect}. Đổi khung ở ô trên cùng nếu cần.</p>`:'';
 return `<div class="chips" role="group" aria-label="Mẫu theo nền tảng"><span class="note" style="align-self:center">Mẫu cho:</span>${pr}</div>${warn}
 <div class="row">${F.sel('g:res','Độ phân giải',[['auto','Theo khung (1080p)'],[720,'720p (nhẹ)'],[1080,'1080p'],[1440,'1440p (2K)'],[2160,'2160p (4K)']])}${F.sel('g:vcodec','Định dạng',[['h264','MP4 · H.264 (mọi nơi đều xem được)'],['hevc','MP4 · H.265 / HEVC (nhẹ hơn ~40%)']])}</div>
 <p class="note" id="ex-est">${exEstimate()}</p>`}
/* ---- words for posting ---- */
const PK_STOP=new Set('và là của có cho với những các một này kia đó thì mà nhé nhỉ ạ ơi à ừ không được đi đến từ trong ngoài lên xuống ra vào rồi đã đang sẽ cũng rất quá lắm nào gì ai sao vậy thế khi nếu như để bạn mình tôi chúng ta em anh chị con mẹ bố the a an and or of to in on at for with is are was were be it this that you i we he she they my your our his her its so very just do does did not no yes oh wow hello hi can could will would have has had some any please thanks thank let lets get got make made like want one two all more much what who how why when where there here then than too also about into from out up down off over now well okay ok'.split(' '));
function pkWords(){return P.scenes.flatMap(s=>[s.script||'',s.bg&&s.bg.title||'',...(s.texts||[]).map(t=>t.text||'')]).join(' \n ')}
function pkKeywords(txt,n){const cnt={};for(const w of txt.toLowerCase().match(/[\p{L}][\p{L}\p{N}]{2,}/gu)||[]){if(!PK_STOP.has(w))cnt[w]=(cnt[w]||0)+1}
 const names=(P.chars||[]).map(c=>c.name).filter(Boolean);return[...new Set([...names.map(x=>x.toLowerCase()),...Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(e=>e[0])])].slice(0,n)}
const pkTag=w=>'#'+String(w).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]/g,'');
function postKit(){const txt=pkWords(),vi=isVi(txt),first=P.scenes.find(s=>s.bg&&s.bg.title),title0=(first&&first.bg.title)||P.storyTitle||(P.name&&!/^(Dự án|Hoạt hình nhân vật|Video sản phẩm|Vẽ phác thảo)/.test(P.name)?P.name:'')||(txt.split(/[.!?\n]/).map(x=>x.trim()).find(x=>x.length>8)||'Video mới');
 const sents=txt.replace(/\s+/g,' ').split(/(?<=[.!?])\s+/).filter(x=>x.length>3),summary=sents.slice(0,3).join(' ').slice(0,260),kw=pkKeywords(txt,10),cute=(P.chars||[]).some(c=>(c.look||'cute')==='cute');
 const base=vi?(cute?['hoathinh','thieunhi','beyeu']:['video','hay']):(cute?['kidsanimation','kids','cartoon']:['video']);const tags=[...kw,...base];
 const hs=(extra,n)=>[...extra,...tags].map(pkTag).filter((v,i,a)=>v.length>2&&a.indexOf(v)===i).slice(0,n).join(' ');const credit=lastCredit?'\n\n'+lastCredit:'';const cut=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
 return{youtube:{title:cut(title0,100),desc:summary+'\n\n'+hs(P.aspect==='9:16'?['shorts']:[],5)+credit,tags:cut(tags.join(', '),480),url:'https://www.youtube.com/upload'},
  tiktok:{title:'',desc:cut(title0+' '+hs(vi?['xuhuong','fyp']:['fyp','foryou'],8),2200),tags:'',url:'https://www.tiktok.com/tiktokstudio/upload'},
  facebook:{title:'',desc:cut(title0+'\n'+summary+'\n'+hs(['reels'],5)+credit,5000),tags:'',url:'https://www.facebook.com/reels/create'}}}
let PK=null;
function postKitHtml(){PK=postKit();const sec=(k,name,fields)=>`<details class="grp"${k==='youtube'?' open':''}><summary><b>${name}</b></summary>${fields.map(([f,l,rows])=>`<label class="f"><span>${l} <button class="btn sm" data-m="pk-copy" data-v="${k}.${f}">Sao chép</button></span><textarea id="pk-${k}-${f}" rows="${rows}">${esc(PK[k][f])}</textarea></label>`).join('')}<div class="bar"><button class="btn sm" data-m="pk-open" data-v="${k}">Mở trang đăng ${name} ↗</button></div></details>`;
 return `<div class="grp"><h3>Đăng lên mạng</h3><p class="note">Tool soạn sẵn tiêu đề, mô tả, thẻ, hashtag từ kịch bản (sửa tuỳ ý). Tải video về, bấm “Mở trang đăng”, kéo tệp vào và dán nội dung.</p>
 ${sec('youtube','YouTube',[['title','Tiêu đề',2],['desc','Mô tả',5],['tags','Thẻ (tags)',2]])}${sec('tiktok','TikTok',[['desc','Chú thích + hashtag',4]])}${sec('facebook','Facebook',[['desc','Nội dung bài đăng',5]])}</div>`}

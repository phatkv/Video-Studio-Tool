
/* ---------- understanding scripts written the usual way (as AI chat tools and people write them) ----------
   stNormScript turns them into the tool's own form before parsing:
   - markdown (**Nam**, # headings, bullets, numbered lines) is dropped
   - "NHÂN VẬT:" followed by a list "Nam: cậu bé 6 tuổi" / "- Vàng – chú chó" becomes one cast line
     "Nhân vật: Nam (nam), Vàng (chó)" — gender or animal read from the description
   - scene headings ("CẢNH 2 – Bờ hồ", "Scene 3: Kitchen", "INT. HOUSE - NIGHT", "[Bối cảnh: …]") become
     "Bối cảnh: …" lines, so each scene gets its own place
   - "Lời dẫn: …" / "Narrator: …" become plain narration (not a character named "Lời dẫn")
   - "NAM (vui vẻ): …" / "Nam [cười]: …" become "Nam [cheer]: …" (feeling → gesture), names in capitals → "Nam" */
const ST_EMO={'vui vẻ':'cheer','hào hứng':'cheer','phấn khích':'cheer','reo lên':'cheer','sung sướng':'cheer','mỉm cười':'laugh','cười lớn':'laugh','cười tươi':'laugh','khúc khích':'laugh',
 'lo lắng':'scared','hoảng hốt':'scared','sợ hãi':'scared','run rẩy':'scared','tức giận':'angry','bực bội':'angry','cáu':'angry','buồn bã':'sad','thút thít':'sad','mếu':'sad','ngơ ngác':'surprise','há hốc':'surprise',
 'thì thầm':'talk','gọi to':'wave','hét':'cheer','happy':'cheer','excited':'cheer','laughing':'laugh','smiling':'laugh','sad':'sad','crying':'sad','angry':'angry','scared':'scared','worried':'scared','surprised':'surprise','thinking':'think','waving':'wave','jumping':'jump','running':'run'};
const stWordRe=w=>new RegExp('(?<![\\p{L}\\p{N}])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}\\p{N}])','iu');
const ST_TAG_KEYS=()=>[...Object.keys(ST_EMO),...Object.keys(ST_TAG)].sort((a,b)=>b.length-a.length);
function stTagOf(s){s=String(s||'').toLowerCase();for(const k of ST_TAG_KEYS())if(stWordRe(k).test(s))return ST_EMO[k]||ST_TAG[k];return ''}
const ST_ANIMALS=[['dog','chó|cún|chó con|puppy|dog'],['cat','mèo|mèo con|cat|kitten|kitty'],['bunny','thỏ|rabbit|bunny'],['panda','gấu trúc|panda'],['bear','gấu|bear'],['pig','heo|lợn|pig'],['fox','cáo|fox'],['tiger','hổ|cọp|tiger'],['mouse','chuột|mouse'],['chick','gà|gà con|chick|chicken']];
function stAnimalOf(s){for(const[id,w]of ST_ANIMALS)if(w.split('|').some(x=>stWordRe(x).test(s||'')))return id;return ''}
const ST_FEM='cô bé|bé gái|con gái|cô gái|chị|mẹ|má|bà|cô|dì|thím|mợ|nữ|girl|woman|mother|mom|mum|grandma|grandmother|sister|aunt|lady',ST_MASC='cậu bé|bé trai|con trai|chàng trai|anh|bố|ba|cha|ông|chú|bác|cậu|nam|boy|man|father|dad|grandpa|grandfather|brother|uncle';
const stGenderOfDesc=s=>ST_FEM.split('|').some(x=>stWordRe(x).test(s||''))?'nữ':ST_MASC.split('|').some(x=>stWordRe(x).test(s||''))?'nam':'';
const stTitleCase=n=>n===n.toUpperCase()&&/\p{Lu}/u.test(n)?n.toLowerCase().replace(/(^|\s)(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()):n;
const ST_NARR_RE=/^(lời dẫn|lời kể|người dẫn chuyện|người dẫn truyện|người dẫn|dẫn chuyện|dẫn truyện|người kể chuyện|người kể|kể chuyện|narrator|narration|voice ?over|v\.o\.)\s*(?:\([^)]*\))?\s*[:：]\s*(.*)$/i;
const ST_HEAD_RE=/^(?:phân cảnh|cảnh|màn|scene|shot)\s*\d+\s*(?:[:.\-–—)|]\s*(.*))?$|^(?:phân cảnh|cảnh|màn|scene)\s*[:\-–—]\s*(.+)$/i;
function stNormScript(raw){const sp=stStoryPrompt(raw);if(sp!=null)raw=sp;const L=String(raw||'').replace(/\r/g,'').split('\n'),out=[];
 const clean=s=>s.trim().replace(/^#{1,6}\s*/,'').replace(/^>\s*/,'').replace(/\*\*|__/g,'').replace(/^\*(\S(?:.*\S)?)\*$/,'$1').trim();
 const unbullet=s=>s.replace(/^(?:[-•*+–]|\d{1,2}[.)])\s+/,'');
 for(let i=0;i<L.length;i++){let l=clean(L[i]);if(!l){out.push('');continue}
  /* a cast list under its own heading */
  if(/^(nhân vật|các nhân vật|danh sách nhân vật|characters?|cast)\s*[:：]?\s*$/i.test(l)){const cast=[];let j=i+1;
   for(;j<L.length;j++){const s=unbullet(clean(L[j]));if(!s){if(cast.length)break;continue}const m=s.match(/^([\p{L}][\p{L}\p{N} .'’]{0,23}?)\s*(?:[:：–—]|\s-\s|\()\s*(.*?)\)?$/u);if(!m||ST_HEAD_RE.test(s))break;
    const nm=stTitleCase(m[1].trim()),an=stAnimalOf(m[2]),g=an?'':stGenderOfDesc(m[2]);cast.push(nm+(an?' ('+(ST_ANIMALS.find(a=>a[0]===an)[1].split('|')[0])+')':g?' ('+g+')':''))}
   if(cast.length){out.push('Nhân vật: '+cast.join(', '));i=j-1;continue}}
  l=unbullet(l);let m;
  if((m=l.match(/^[\[(]\s*(?:bối cảnh|địa điểm|setting|place|location)\s*[:：]\s*(.+?)\s*[\])]$/i))){out.push('Bối cảnh: '+m[1]);continue}
  if((m=l.match(/^(?:int|ext|int\/ext)\.?\s+(.+)$/i))){out.push('Bối cảnh: '+m[1]);continue}
  if((m=l.match(ST_HEAD_RE))){const r=(m[1]||m[2]||'').trim();if(r)out.push('Bối cảnh: '+r);continue}
  if((m=l.match(ST_NARR_RE))){if(m[2].trim())out.push(m[2].trim());continue}
  if((m=l.match(/^([\p{L}][\p{L}\p{N} .'’-]{0,23}?)\s*[(\[]([^)\]]*)[)\]]\s*[:：]\s*(.+)$/u))&&!/^(bối cảnh|nhân vật|tiêu đề|title|setting)$/i.test(m[1].trim())){const t=stTagOf(m[2]);out.push(stTitleCase(m[1].trim())+(t?' ['+t+']':'')+': '+m[3].trim());continue}
  if((m=l.match(/^([\p{L}][\p{L}\p{N} .'’-]{0,23}?)\s*[:：]\s*(.+)$/u))){out.push(stTitleCase(m[1].trim())+': '+m[2].trim());continue}
  out.push(l)}
 return out.join('\n')}
/* a place named in a heading or "Bối cảnh:" line, or '' when it names none of the stages */
function stPlaceGuess(text){const r=String(text||'');for(const[p,re]of ST_PLACE_KW)if(re.test(r))return p;return ''}

/* ---------- story prompts written for AI video tools (markdown sections, prose, quoted dialogue) ----------
   e.g. "# TITLE / **Duration:** … / ## MAIN CHARACTERS / - **Tommy:** a 4-year-old boy… / ### Scene 1 – … (0:00–0:25) /
   prose / Tommy smiles and says: / "Wow!" / ## ENDING MESSAGE / Show … text: / "BE KIND" / Narrator: / "…" / ## AUDIO & PRODUCTION …".
   stStoryPrompt turns it into the tool's own lines: the first # heading is the title; production details (duration,
   audience, style, music, audio, notes…) are left out; the character section becomes the cast list; scene headings
   (timecodes dropped) become places, guessed from the heading and the scene's first sentence; prose between lines
   becomes stage directions (acted, not read aloud); a quoted line is said by the one named in "X says:" just before,
   else by the last one named (he / she: the last boy / girl named); "Narrator:" + a quote is narration; quoted words
   after "Show … text:" become a big title card. */
const ST_META_RE=/^(duration|length|runtime|audience|target audience|age|genre|tone|mood|visual style|style|art style|format|aspect ratio|resolution|language|thời lượng|đối tượng|độ tuổi|thể loại|phong cách|phong cách hình ảnh|tỉ lệ|ngôn ngữ)\s*[:：]/i;
const ST_SKIP_SEC=/(audio|production|music|sound|technical|notes?|requirements?|instructions?|camera|lighting|âm thanh|âm nhạc|sản xuất|kỹ thuật|ghi chú|yêu cầu|lưu ý)/i;
const ST_SAY_CUE=/\b(says?|said|asks?|asked|replies|replied|shouts?|shouted|whispers?|whispered|exclaims?|exclaimed|cries|sings?|giggles?)\b[^:]*:\s*$|(nói|hỏi|đáp|reo|hét|thì thầm|thốt lên|bảo)[^:]*:\s*$/i;
function stStoryPrompt(raw){const L=String(raw||'').replace(/\r/g,'').split('\n');
 const isStory=L.some(l=>/^#{1,6}\s/.test(l))&&L.some(l=>/^\s*["“].+["”]\s*$/.test(l));if(!isStory)return null;
 const plain=s=>s.replace(/\*\*|__/g,'').replace(/^\s*(?:[-•*+]|\d{1,2}[.)])\s+/,'').trim(),out=[],cast=[];let title='',skip=false,inCast=false,ending=false,speaker='',narr=false,showText=false,prose=[],lastNamed='',sceneHead='';
 const named=s=>{let best='',at=1e9;for(const c of cast){const m=stWordRe(c.n).exec(s);if(m&&m.index<at){at=m.index;best=c.n}}return best};
 const pron=s=>{const m=String(s).match(/(?<![\p{L}])(he|his|him|she|her|it|its|cậu|bạn ấy|cô ấy|nó)(?![\p{L}])/iu);if(!m)return '';const w=m[1].toLowerCase(),g=/^(he|his|him|cậu)$/.test(w)?'m':/^(she|her|cô ấy)$/.test(w)?'f':'a';
  for(let k=out.length-1;k>=0;k--){const nm=named(out[k]);if(nm){const c=cast.find(x=>x.n===nm);if(!c||(g==='a'?c.k==='a':c.g===g))return nm}}return ''};
 /* a scene heading is written out just before the scene's first line, with that line to help guess the place */
 const head=s=>{if(sceneHead){out.push('Bối cảnh: '+sceneHead+' · '+s);sceneHead=''}};
 const flush=()=>{if(!prose.length)return;const s=prose.join(' ');prose=[];out.push('('+s.replace(/[()]/g,'')+')')};
 for(let i=0;i<L.length;i++){const r=L[i].trim();if(!r){continue}const h=r.match(/^(#{1,6})\s*(.+)$/);
  if(h){flush();const H=plain(h[2]);inCast=false;ending=false;skip=false;showText=false;
   if(h[1].length===1&&!title){title=H;out.push('Tiêu đề: '+H);continue}
   if(/^(main |các |list of )?(characters?|cast|nhân vật)/i.test(H)){inCast=true;continue}
   if(/(ending|outro|kết|lời kết|closing|message)/i.test(H)){ending=true;continue}
   if(ST_SKIP_SEC.test(H)&&!/scene|cảnh/i.test(H)){skip=true;continue}
   if(ST_HEAD_RE.test(H)){sceneHead=H.replace(/\(\s*\d+:\d+\s*[–—-]\s*\d+:\d+\s*\)/g,'').replace(ST_HEAD_RE,(m,a,b)=>(a||b||'')).trim()||' ';continue}
   continue}
  if(skip)continue;const l=plain(r);if(ST_META_RE.test(l))continue;if(!inCast)head(l);
  if(inCast){const m=l.match(/^([\p{L}][\p{L}\p{N} .'’]{0,23}?)\s*(?:[:：–—]|\s-\s)\s*(.*)$/u);if(m){const an=stAnimalOf(m[2]),g=an?'':stGenderOfDesc(m[2]);cast.push({n:m[1].trim(),g:g==='nữ'?'f':g==='nam'?'m':'',k:an?'a':'p',an})}continue}
  const q=l.match(/^["“](.+)["”]$/);
  if(q){flush();const text=q[1].trim();if(narr){out.push(text);narr=false;continue}if(showText||ending&&!speaker&&text===text.toUpperCase()){out.push('([bảng: '+text+'])');showText=false;continue}
   const who=speaker||lastNamed;speaker='';if(who){const t=stTagOf(L[i-1]||'');out.push(who+(t?' ['+t+']':'')+': '+text)}else out.push(text);continue}
  if(/^(narrator|narration|người dẫn chuyện|lời dẫn|dẫn chuyện)\s*[:：]\s*$/i.test(l)){flush();narr=true;continue}
  if(/(show|display|hiện|hiển thị).*(text|chữ|title|tiêu đề)[^:]*:\s*$/i.test(l)){flush();showText=true;continue}
  if(ST_SAY_CUE.test(l)){const nm=named(l)||pron(l);flush();if(nm){speaker=nm;lastNamed=nm}const act=l.replace(ST_SAY_CUE,'').replace(/\s+\p{L}+ly\s*$/u,'').replace(/\s*(,|and|then|và|rồi)\s*$/i,'').trim();if(act&&nm&&act!==nm)out.push('('+act+')');continue}
  /* an ordinary line of the story: acted out; who it is about speaks the next unattributed quote */
  const nm=named(l)||pron(l);if(nm)lastNamed=nm;prose.push(l)}
 flush();
 const castLine=cast.length?['Nhân vật: '+cast.slice(0,6).map(c=>c.n+(c.an?' ('+(ST_ANIMALS.find(a=>a[0]===c.an)[1].split('|')[0])+')':c.g==='f'?' (nữ)':c.g==='m'?' (nam)':'')).join(', ')]:[];
 return [...out.filter(x=>/^Tiêu đề:/.test(x)),...castLine,...out.filter(x=>!/^Tiêu đề:/.test(x))].join('\n')}

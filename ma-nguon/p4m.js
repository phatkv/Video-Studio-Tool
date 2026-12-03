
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
function stNormScript(raw){const L=String(raw||'').replace(/\r/g,'').split('\n'),out=[];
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

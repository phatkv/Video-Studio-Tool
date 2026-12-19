
/* ===== Character animation from a script (bg.type 'stick').
   Each line "Name: text [action]" becomes a scene: the cast stands in an illustrated set, the speaker acts out
   the line (action from a [tag] or from keywords), talks in sync with the AI voice, the line shows in a speech
   bubble, and the camera alternates wide shots and close shots. Characters are cartoon people (clothes, faces)
   or stick figures; any character can get a real photo head (cut out by AI) whose jaw moves with the voice. ===== */
const ST_ACTS=[['auto','Tự chọn theo lời'],['idle','Đứng yên'],['talk','Nói + cử chỉ'],['wave','Vẫy tay'],['walk','Đi vào'],['run','Chạy vào'],['stroll','Vừa đi vừa nói'],['jump','Nhảy lên'],['cheer','Hoan hô'],['dance','Nhảy múa'],['clap','Vỗ tay'],['nod','Gật đầu'],['bow','Cúi chào'],
 ['think','Suy nghĩ'],['point','Chỉ tay'],['sad','Buồn'],['angry','Tức giận'],['shrug','Nhún vai'],['surprise','Ngạc nhiên'],['scared','Sợ hãi'],['facepalm','Ôm mặt'],['laugh','Cười lớn'],['sleep','Ngủ gật'],['sit','Ngồi'],['brush','Đánh răng'],['eat','Ăn'],['lie','Nằm'],['hug','Ôm'],['wash','Tắm cho bé'],['crawl','Bò'],['carry','Bế em bé'],['feed','Bế cho bé bú bình']];
const ST_KW=[['carry',/((?<!\p{L})bế(?!\p{L})|\bcarry\b|pick (you|me|her|him) up|up you go)/iu],['crawl',/(tập bò|bò đi|bò lại|bò tới|bò ra|\bcrawl)/i],['brush',/(đánh răng|brush (my|your|our) teeth|brush, brush)/i],['hug',/((?<!\p{L})ôm(?!\p{L})(?! mặt)|\bhugs?\b|welcome home)/iu],['eat',/(măm|ăn đi|ăn ngon|yummy|ngon quá|\bi eat\b|eat your)/i],['lie',/(nằm xuống|nằm ngủ|lie down|lying in bed)/i],['stroll',/(đi dạo|dạo bộ|vừa đi vừa|cùng đi|đi cùng nhau|walk together|walking along|stroll)/i],['wave',/(xin chào|chào|tạm biệt|hello|\bhi\b|\bbye\b|vẫy)/i],['bow',/(cảm ơn|cám ơn|xin phép|kính chào|thank)/i],['run',/(chạy|nhanh lên|vội|\brun\b|hurry)/i],['walk',/(đi bộ|bước vào|đi vào|đi tới|\bwalk)/i],
 ['dance',/(nhảy múa|quẩy|nhảy đi|\bdance)/i],['jump',/(nhảy lên|nhảy cẫng|\bjump)/i],['clap',/(vỗ tay|hay quá|bravo|clap)/i],['cheer',/(hoan hô|tuyệt vời|tuyệt quá|thắng rồi|yeah|yay|hurray|woohoo|giỏi quá|đỉnh quá|chốt đơn)/i],
 ['laugh',/(haha|hihi|hehe|buồn cười|\blol\b|cười)/i],['facepalm',/(trời ơi|chết rồi|toang|thôi xong|ôi không|oh no)/i],['scared',/((?<!\p{L})sợ(?!\p{L})|(?<!\p{L})ma(?!\p{L})|hãi|scary|help)/iu],['surprise',/(thật á|thật sao|\bwow\b|(?<!\p{L})ối(?!\p{L})|(?<!\p{L})hả(?!\p{L})\?|\bwhat\b|\boh\b|bất ngờ|(?<!\p{L})ồ(?!\p{L}))/iu],
 ['angry',/((?<!lập\s)(?<!\p{L})tức(?!\p{L})(?!\s+(?:là|thì|khắc))|giận|bực|(?<!\p{L})hừ(?!\p{L})|angry|\bmad\b)/iu],['sad',/(buồn|tiếc|khóc|chán|mệt|haiz|\bsad\b|sorry|xin lỗi)/i],['shrug',/(chịu thôi|không biết|ai mà biết|tuỳ|tùy|whatever|dunno)/i],['nod',/(đúng rồi|(?<!\p{L})ừ(?!\p{L})|vâng|(?<!\p{L})dạ(?!\p{L})|\bok\b|được thôi|được rồi|được chứ|được mà|đồng ý|\byes\b)/iu],
 ['sleep',/(buồn ngủ|ngủ gật|ngủ quên|zzz|\bsnor(e|es|ing)\b)/i]/* not English "sleep": "Sleepy time, little Mia" is Mom talking, not Mom asleep with a zzz; the word is acted (ST_WG) */,['sit',/(ngồi|\bsit\b)/i],['point',/(nhìn kìa|ở kia|đây này|cái này|chỗ kia|\blook\b|over there|mẫu này)/i],['think',/(suy nghĩ|nghĩ xem|hmm|ừm|hình như|tại sao|vì sao|\bthink|wonder)/i]]/* a bare "?" is asking someone (open palms in 'talk'), not pondering */;
const ST_TAG={'bò':'crawl','bế':'carry','vẫy':'wave','chào':'wave','đi':'walk','chạy':'run','đi dạo':'stroll','dạo':'stroll','dạo bộ':'stroll','cùng đi':'stroll','vừa đi vừa nói':'stroll','đi dạo sang trái':'stroll','đi dạo sang phải':'stroll','nhảy':'jump','hoan hô':'cheer','vui':'cheer','múa':'dance','nhảy múa':'dance','vỗ tay':'clap','gật':'nod','gật đầu':'nod','cúi chào':'bow','cúi':'bow','nghĩ':'think','suy nghĩ':'think','chỉ':'point',
 'buồn':'sad','khóc':'sad','giận':'angry','tức':'angry','nhún vai':'shrug','ngạc nhiên':'surprise','bất ngờ':'surprise','sợ':'scared','ôm mặt':'facepalm','cười':'laugh','ngủ':'sleep','ngủ gật':'sleep','ngồi':'sit','đứng':'idle','nói':'talk','đánh răng':'brush','ăn':'eat','nằm':'lie','ôm':'hug'};
const ST_PLACES=[['auto','Tự chọn theo kịch bản'],['park','Công viên'],['street','Đường phố'],['home','Phòng khách'],['office','Văn phòng'],['school','Lớp học'],['cafe','Quán cà phê'],['shop','Cửa hàng'],['kitchen','Nhà bếp'],['bedroom','Phòng ngủ'],['bedtime','Phòng ngủ ban đêm'],['bathroom','Phòng tắm'],['forest','Khu rừng'],['beach','Bãi biển'],['night','Phố đêm'],['none','Giấy trắng'],['media','Ảnh / video của bạn']];
const ST_PLACE_KW=[['beach',/(biển|bãi biển|beach)/i],['cafe',/(cà phê|cafe|coffee|trà sữa)/i],['shop',/(cửa hàng|shop|chốt đơn|khách hàng|mua hàng|giá bao nhiêu|sale)/i],['bathroom',/(phòng tắm|nhà tắm|bathroom|bath time)/i],['bedtime',/(giờ đi ngủ|bedtime|bedroom at night)/i],['bedroom',/(phòng ngủ|bedroom)/i],['kitchen',/(bếp|nấu|món ăn|cơm|kitchen|cook)/i],
 ['office',/(văn phòng|công ty|sếp|họp|deadline|office|boss)/i],['school',/(lớp học|trường|cô giáo|thầy giáo|bài tập|kiểm tra|school|teacher)/i],['forest',/(rừng|cổ tích|ngày xửa|forest)/i],['park',/(công viên|ghế đá|hồ|bờ hồ|sông|bờ sông|suối|vườn|bãi cỏ|cánh đồng|lake|river|pond|garden|meadow|field|park)/i],['street',/(đường|phố|xe|street|road)/i],['home',/(nhà|phòng|home|house|bedroom|living room)/i],['night',/(ban đêm|buổi tối|đêm nay|tối nay|night)/i]];
const ST_ACC=['cap','bow','glasses','tie','none','hair'];
const ST_LOOKS=[['cute','Dễ thương (chibi, cho bé)'],['3d','3D (người, thú, robot)'],['cartoon','Hoạt hình thường'],['stick','Người que']];
const ST_HAIR=['short','long','bun','spiky','bald','bob'];
const ST_SKIN=['#f6d2b4','#eebf98','#d99b6c','#b97a50','#8a5a3b'];
const ST_PANTS=['#3b4a6b','#2d2d35','#5b6b3a','#6b4a3b','#1f3a5f'];
const ST_HAIRCOL=['#2b1d16','#4a2f20','#1a1a1a','#7a4a24','#b8862e'];
/* ready-made characters: kids, grown-ups and animals (all drawn in the cute style) */
/* body proportions per age: height factor, head radius, limb lengths */
const ST_AGE={baby:{k:.64,r:.33,L:{tor:.12,ua:.065,fa:.055,th:.05,sh:.045}},toddler:{k:.8,r:.3,L:{tor:.13,ua:.075,fa:.065,th:.06,sh:.055}},kid:{k:1,r:.27,L:{tor:.16,ua:.1,fa:.085,th:.1,sh:.09}},teen:{k:1.06,r:.24,L:{tor:.18,ua:.11,fa:.095,th:.12,sh:.11}},adult:{k:1.2,r:.21,L:{tor:.21,ua:.12,fa:.105,th:.14,sh:.13}},elder:{k:1.2,r:.2,L:{tor:.19,ua:.115,fa:.1,th:.13,sh:.12}}};
const ST_PRESETS=[['boy','Bé trai',{gender:'m',adult:0,hair:'tuft',hairCol:'#2b1d16',acc:'cap',color:'#7ec8ff',pants:'#5b7fd6',skin:'#f6d2b4'}],['girl','Bé gái',{gender:'f',adult:0,hair:'pigtails',hairCol:'#5a3a2a',acc:'bow',color:'#ff8fab',pants:'#7a6bd1',skin:'#f6d2b4'}],
 ['boy2','Bé trai đeo kính',{gender:'m',adult:0,hair:'curly',hairCol:'#4a2f20',acc:'glasses',color:'#ffd166',pants:'#4fb3a5',skin:'#eebf98'}],['girl2','Bé gái tai thỏ',{gender:'f',adult:0,hair:'bangs',hairCol:'#2b1d16',acc:'bunny',color:'#c3a6ff',pants:'#e08aa8',skin:'#f6d2b4'}],
 ['mom','Mẹ',{gender:'f',adult:1,hair:'bun',hairCol:'#3b2418',acc:'none',color:'#ff9fb8',pants:'#6b5bd1',skin:'#f6d2b4'}],['dad','Bố',{gender:'m',adult:1,hair:'short',hairCol:'#2b1d16',acc:'tie',color:'#8fd3ff',pants:'#3b4a6b',skin:'#eebf98'}],
 ['teacher','Cô giáo',{gender:'f',adult:1,hair:'long',hairCol:'#2b1d16',acc:'glasses',color:'#a8e6cf',pants:'#5b7fd6',skin:'#f6d2b4'}],['grandpa','Ông',{age:'elder',gender:'m',adult:1,hair:'bald',hairCol:'#d9d9d9',acc:'glasses',color:'#c9b38a',pants:'#6b5a48',skin:'#eebf98'}],
 ['grandma2','Bà (áo nâu, tóc búi)',{age:'elder',gender:'f',adult:1,hair:'bun',hairCol:'#cfcfcf',acc:'none',color:'#a47148',pants:'#5c4033',shoes:'#3b2a20',skin:'#eebf98'}],['grandpa3','Ông (tóc bạc)',{age:'elder',gender:'m',adult:1,hair:'short',hairCol:'#e6e6e6',acc:'none',color:'#7d8f69',pants:'#5c4f3d',shoes:'#3b2a20',skin:'#d99b6c'}],['grandma','Bà',{age:'elder',gender:'f',adult:1,hair:'bun',hairCol:'#e0e0e0',acc:'glasses',color:'#d7a6ff',pants:'#7a5a8a',skin:'#eebf98'}],
 ['cat','Mèo con',{species:'cat',gender:'',adult:0,skin:'#ffb86b',hairCol:'#e8913a',color:'#ff8fab',pants:'#7a6bd1',acc:'bow'}],['bunny','Thỏ con',{species:'bunny',gender:'',adult:0,skin:'#ffffff',hairCol:'#e6e0ea',color:'#a8e6cf',pants:'#e08aa8',acc:'none'}],
 ['bear','Gấu con',{species:'bear',gender:'',adult:0,skin:'#c58b5a',hairCol:'#9a6a40',color:'#ffd166',pants:'#5b7fd6',acc:'none'}],['dog','Cún con',{species:'dog',gender:'',adult:0,skin:'#f2d3a8',hairCol:'#b07a48',color:'#7ec8ff',pants:'#4fb3a5',acc:'none'}],
 ['pig','Heo con',{species:'pig',gender:'',adult:0,skin:'#ffc4d1',hairCol:'#f59ab0',color:'#ffd166',pants:'#7a6bd1',acc:'none'}],['panda','Gấu trúc',{species:'panda',gender:'',adult:0,skin:'#ffffff',hairCol:'#2b2b33',color:'#8fe3b0',pants:'#5b7fd6',acc:'none'}],
 ['fox','Cáo con',{species:'fox',gender:'',adult:0,skin:'#ff9a4d',hairCol:'#e8762b',color:'#c3a6ff',pants:'#3b4a6b',acc:'none'}],
 ['princess','Chibi công chúa',{gender:'f',adult:0,hair:'long',hairCol:'#f2c14e',acc:'crown',color:'#ff9fd6',pants:'#ff9fd6',skin:'#f6d2b4',outfit:'dress'}],['hero','Chibi siêu nhân',{gender:'m',adult:0,hair:'tuft',hairCol:'#2b1d16',acc:'mask',color:'#4361ee',pants:'#e63946',skin:'#f6d2b4',outfit:'cape'}],
 ['doctor','Chibi bác sĩ',{gender:'f',adult:0,hair:'bun',hairCol:'#3b2418',acc:'none',color:'#ffffff',pants:'#7ec8ff',skin:'#f6d2b4',outfit:'coat'}],['chef','Chibi đầu bếp',{gender:'m',adult:0,hair:'short',hairCol:'#4a2f20',acc:'chefhat',color:'#ffffff',pants:'#2d2d35',skin:'#eebf98',outfit:'apron'}],
 ['police','Chibi cảnh sát',{gender:'m',adult:0,hair:'short',hairCol:'#2b1d16',acc:'policecap',color:'#3a6ea5',pants:'#2b3a55',skin:'#eebf98',outfit:'badge'}],['astro','Chibi phi hành gia',{gender:'m',adult:0,hair:'tuft',hairCol:'#2b1d16',acc:'helmet',color:'#f1f3f5',pants:'#dee2e6',skin:'#f6d2b4',outfit:'suit'}],
 ['ninja','Chibi ninja',{gender:'m',adult:0,hair:'spiky',hairCol:'#1a1a1a',acc:'headband',color:'#2b2b33',pants:'#2b2b33',skin:'#eebf98'}],['fairy','Chibi cô tiên',{gender:'f',adult:0,hair:'pigtails',hairCol:'#b57edc',acc:'tiara',color:'#c3f0ff',pants:'#c3f0ff',skin:'#f6d2b4',outfit:'wings'}],
 ['aodai','Bé gái áo dài Tết',{gender:'f',adult:0,hair:'long',hairCol:'#2b1d16',acc:'flower',color:'#e63946',pants:'#ffffff',skin:'#f6d2b4',outfit:'aodai'}],['coolboy','Bé trai ngầu (hoodie)',{gender:'m',adult:0,hair:'spiky',hairCol:'#2b2b33',acc:'headphones',color:'#6c757d',pants:'#2b3a55',skin:'#eebf98',outfit:'hoodie'}],
 ['idol','Bé idol',{gender:'f',adult:0,hair:'pigtails',hairCol:'#ff8fc7',acc:'starclips',color:'#ffd6f0',pants:'#b388ff',skin:'#f6d2b4',outfit:'idol'}],

 ['newbornB','Bé sơ sinh (trai)',{gender:'m',adult:0,age:'baby',hair:'sprout',hairCol:'#4a2f20',acc:'pacifier',color:'#a8d8ff',pants:'#a8d8ff',shoes:'#ffffff',skin:'#f9dcc4',outfit:'onesie'}],['newbornG','Bé sơ sinh (gái)',{gender:'f',adult:0,age:'baby',hair:'sprout',hairCol:'#5a3a2a',acc:'bonnet',color:'#ffc8dd',pants:'#ffc8dd',shoes:'#ffffff',skin:'#f9dcc4',outfit:'onesie'}],
 ['toddlerB','Em bé trai',{gender:'m',adult:0,age:'toddler',hair:'tuft',hairCol:'#2b1d16',acc:'none',color:'#ffd166',pants:'#7ec8ff',shoes:'#7ec8ff',skin:'#f9dcc4',outfit:'onesie'}],['toddlerG','Em bé gái',{gender:'f',adult:0,age:'toddler',hair:'bun',hairCol:'#5a3a2a',acc:'bow',color:'#ffb3c6',pants:'#ffb3c6',shoes:'#ff8fab',skin:'#f9dcc4',outfit:'dress'}],
 ['pupilB','Bé trai đi học (khăn quàng)',{gender:'m',adult:0,hair:'short',hairCol:'#2b1d16',acc:'none',color:'#ffffff',pants:'#2b3a55',shoes:'#3b2a20',skin:'#eebf98',outfit:'pioneer'}],['pupilG','Bé gái đi học (khăn quàng)',{gender:'f',adult:0,hair:'pigtails',hairCol:'#2b1d16',acc:'bow',color:'#ffffff',pants:'#2b3a55',shoes:'#3b2a20',skin:'#f6d2b4',outfit:'pioneer'}],
 ['footballer','Bé cầu thủ',{gender:'m',adult:0,hair:'spiky',hairCol:'#2b1d16',acc:'none',color:'#e63946',pants:'#ffffff',shoes:'#2b2b33',skin:'#eebf98',outfit:'jersey'}],
 ['teenB','Anh học sinh',{gender:'m',adult:0,age:'teen',hair:'short',hairCol:'#1a1a1a',acc:'none',color:'#ffffff',pants:'#2b3a55',shoes:'#2b2b33',skin:'#eebf98',outfit:'school'}],['teenG','Chị học sinh (áo dài trắng)',{gender:'f',adult:0,age:'teen',hair:'long',hairCol:'#1a1a1a',acc:'none',color:'#ffffff',pants:'#ffffff',shoes:'#ffffff',skin:'#f6d2b4',outfit:'aodai'}],
 ['man','Anh thanh niên',{gender:'m',adult:1,hair:'spiky',hairCol:'#2b1d16',acc:'none',color:'#4cc9f0',pants:'#2b3a55',shoes:'#ffffff',skin:'#eebf98',outfit:'hoodie'}],['woman','Chị thanh niên',{gender:'f',adult:1,hair:'long',hairCol:'#5a3a2a',acc:'flower',color:'#ffafcc',pants:'#ffafcc',shoes:'#ff8fab',skin:'#f6d2b4',outfit:'dress'}],
 ['teacherM','Thầy giáo',{gender:'m',adult:1,hair:'short',hairCol:'#1a1a1a',acc:'glasses',color:'#bde0fe',pants:'#3b4a6b',shoes:'#3b2a20',skin:'#eebf98',outfit:'school'}],['grandpa2','Ông (râu bạc)',{age:'elder',gender:'m',adult:1,hair:'bald',hairCol:'#e0e0e0',acc:'glasses',color:'#a3b18a',pants:'#6b5a48',shoes:'#3b2a20',skin:'#eebf98',beard:1}],
 ['doctorM','Bác sĩ',{gender:'m',adult:1,hair:'short',hairCol:'#2b1d16',acc:'glasses',color:'#ffffff',pants:'#4cc9f0',shoes:'#ffffff',skin:'#eebf98',outfit:'coat'}],['nurse','Cô y tá',{gender:'f',adult:1,hair:'bun',hairCol:'#3b2418',acc:'nursecap',color:'#ffffff',pants:'#ffc8dd',shoes:'#ffffff',skin:'#f6d2b4',outfit:'coat'}],
 ['fireman','Lính cứu hoả',{gender:'m',adult:1,hair:'short',hairCol:'#2b1d16',acc:'firehat',color:'#e85d04',pants:'#e85d04',shoes:'#2b2b33',skin:'#eebf98',outfit:'fire'}],['builder','Chú công nhân',{gender:'m',adult:1,hair:'short',hairCol:'#2b1d16',acc:'hardhat',color:'#4361ee',pants:'#3b4a6b',shoes:'#6b4a3b',skin:'#d99b6c',outfit:'vest'}],
 ['farmer','Cô nông dân (nón lá)',{gender:'f',adult:1,hair:'long',hairCol:'#2b1d16',acc:'nonla',color:'#6a994e',pants:'#3b2a20',shoes:'#6b4a3b',skin:'#eebf98'}],['painter','Hoạ sĩ',{gender:'f',adult:1,hair:'bob',hairCol:'#7a4a24',acc:'beret',color:'#ffd166',pants:'#5b7fd6',shoes:'#ff8fab',skin:'#f6d2b4',outfit:'paint'}],
 ['grad','Tân cử nhân',{gender:'f',adult:1,hair:'long',hairCol:'#2b1d16',acc:'gradcap',color:'#2b2d42',pants:'#2b2d42',shoes:'#2b2b33',skin:'#f6d2b4'}],['santa','Ông già Noel',{age:'elder',gender:'m',adult:1,hair:'short',hairCol:'#f1f1f1',acc:'santahat',color:'#d62828',pants:'#d62828',shoes:'#2b2b33',skin:'#f6d2b4',outfit:'santa',beard:1}],
 ['tiger','Hổ con',{species:'tiger',gender:'',adult:0,skin:'#ffa94d',hairCol:'#3b2a20',color:'#4cc9f0',pants:'#4cc9f0',acc:'none'}],['mouse','Chuột nhắt',{species:'mouse',gender:'',adult:0,skin:'#c9c9d6',hairCol:'#9a9aab',color:'#ff8fab',pants:'#ff8fab',acc:'none'}],['chick','Gà con',{species:'chick',gender:'',adult:0,age:'toddler',skin:'#ffe066',hairCol:'#ffd43b',color:'#ff6b6b',pants:'#ff6b6b',acc:'none'}],
 ['mom2','Mẹ (áo dài)',{gender:'f',adult:1,hair:'long',hairCol:'#2b1d16',acc:'flower',color:'#c77dff',pants:'#ffffff',shoes:'#ffffff',skin:'#f6d2b4',outfit:'aodai'}],['mom3','Mẹ (tạp dề nấu ăn)',{gender:'f',adult:1,hair:'bob',hairCol:'#5a3a2a',acc:'none',color:'#ffb4a2',pants:'#6d597a',shoes:'#ff8fab',skin:'#f6d2b4',outfit:'apron'}],['mom4','Mẹ đi làm (công sở)',{gender:'f',adult:1,hair:'bun',hairCol:'#3b2418',acc:'none',color:'#e07a5f',pants:'#3d405b',shoes:'#2b2b33',skin:'#eebf98',outfit:'jacket',tie:'#ffffff'}],
 ['dad2','Bố đi làm (vest)',{gender:'m',adult:1,hair:'short',hairCol:'#1a1a1a',acc:'glasses',color:'#3d405b',pants:'#3d405b',shoes:'#2b2b33',skin:'#eebf98',outfit:'jacket',tie:'#e63946'}],['dad3','Bố (áo phông, ở nhà)',{gender:'m',adult:1,hair:'spiky',hairCol:'#2b1d16',acc:'none',color:'#90be6d',pants:'#577590',shoes:'#ffffff',skin:'#d99b6c'}],['dad4','Bố (sơ mi trắng, cà vạt)',{gender:'m',adult:1,hair:'short',hairCol:'#3b2418',acc:'tie',color:'#f4f6f8',pants:'#3b4a6b',shoes:'#4a3428',skin:'#eebf98'}],
 ['teacher2','Cô giáo (áo dài)',{gender:'f',adult:1,hair:'long',hairCol:'#1a1a1a',acc:'none',color:'#4895ef',pants:'#ffffff',shoes:'#ffffff',skin:'#f6d2b4',outfit:'aodai'}],['teacher3','Cô giáo mầm non',{gender:'f',adult:1,hair:'pigtails',hairCol:'#5a3a2a',acc:'bow',color:'#ffafcc',pants:'#7a6bd1',shoes:'#ff8fab',skin:'#f6d2b4',outfit:'apron'}],
 ['teacherM2','Thầy giáo (vest)',{gender:'m',adult:1,hair:'short',hairCol:'#2b1d16',acc:'glasses',color:'#264653',pants:'#264653',shoes:'#2b2b33',skin:'#eebf98',outfit:'jacket',tie:'#3a86ff'}],['teacherM3','Thầy giáo lớn tuổi',{age:'elder',gender:'m',adult:1,hair:'short',hairCol:'#bdbdbd',acc:'glasses',color:'#e9edc9',pants:'#6b5a48',shoes:'#3b2a20',skin:'#eebf98',outfit:'school'}],
 ['chipi','Mèo Chipi',{species:'cat',gender:'',adult:0,skin:'#f4e9dc',hairCol:'#cdb79e',color:'#ffd166',pants:'#ff8fab',acc:'none',dancer:1}]];
const ST_PGROUPS=[['Em bé',['newbornB','newbornG','toddlerB','toddlerG']],['Trẻ em',['boy','girl','boy2','girl2','pupilB','pupilG','footballer','aodai','coolboy','idol']],['Thiếu niên',['teenB','teenG']],['Bố mẹ',['mom','mom2','mom3','mom4','dad','dad2','dad3','dad4']],['Thầy cô',['teacher','teacher2','teacher3','teacherM','teacherM2','teacherM3']],['Ông bà',['grandpa','grandpa2','grandpa3','grandma','grandma2']],['Người lớn',['man','woman']],['Nghề nghiệp',['doctorM','nurse','fireman','builder','farmer','painter','grad','santa']],['Chibi theo vai',['princess','hero','doctor','chef','police','astro','ninja','fairy']],['Con vật',['chipi','cat','bunny','bear','dog','pig','panda','fox','tiger','mouse','chick']]];
function stPresetOpts(cur){const lib=(CL||[]).length?`<optgroup label="📁 Thư viện của bạn">${CL.map(e=>`<option value="lib:${esc(e.key)}"${cur==='lib:'+e.key?' selected':''}>${esc(e.name)} (${Object.keys(e.files).length} ảnh)</option>`).join('')}</optgroup>`:'';return lib+stPresetOpts0(cur)}
function stPresetOpts0(cur){const seen=new Set(),og=ST_PGROUPS.map(([g,ids])=>`<optgroup label="${g}">${ids.map(id=>{const p=ST_PRESETS.find(q=>q[0]===id);if(!p)return'';seen.add(id);return`<option value="${id}"${cur===id?' selected':''}>${p[1]}</option>`}).join('')}</optgroup>`).join('');const rest=ST_PRESETS.filter(p=>!seen.has(p[0])).map(p=>`<option value="${p[0]}"${cur===p[0]?' selected':''}>${p[1]}</option>`).join('');return og+rest}
function stApplyPreset(c,id){const p=ST_PRESETS.find(x=>x[0]===id);if(!p)return;for(const k of['species','hair','acc','outfit','dancer','age','beard','shoes','eyeCol','tie'])delete c[k];Object.assign(c,{species:'',...p[2]},{preset:id,look:'cute',hair2:1,cuteCol:1,sprite:'',face:'',frames:null,lib:''});if(p[2].gender&&!c.genderManual)c.gender=p[2].gender;charFitVoice(c)}
const ST_SFX={jump:'boing',surprise:'pop',cheer:'tada',clap:'clap',scared:'boing',laugh:'pop',run:'whoosh',facepalm:'boing',sleep:'tick'};
const ST_LOVE=/(yêu|thương quá|thích quá|dễ thương|❤|♥|\blove)/i;
const stCard=t=>{const m=String(t||'').match(/\[(?:bảng|chữ|thẻ|board|card)\s*:\s*([^\]]+)\]/i);return m?m[1].trim():''};
/* whole-body moves a speaker only does when asked with a [tag], never from a word in the line */
const ST_BODY_MOVES=['run','walk','jump','dance'];
function stAct(text){const t=String(text||'');for(const[a,re]of ST_KW)if(re.test(t))return a;return 'talk'}
function stTags(text){const out=[];String(text||'').replace(/\[([^\]]+)\]/g,(_,x)=>{const k=x.trim().toLowerCase();if(/^(bảng|chữ|thẻ|board|card)\s*:/.test(k))return'';const a=ST_TAG[k]||(ST_ACTS.find(z=>z[0]===k)||[])[0];if(a)out.push(a);return''});return out}
const stClean=t=>String(t||'').replace(/\[[^\]]*\]/g,'').replace(/\s+/g,' ').trim();
const sn=Math.sin,cs=Math.cos;

/* ---------- poses: limb angles in degrees from straight down, positive turns toward +x on screen ---------- */
/* smooth, never-quite-repeating drift in -1..1 (three sines at unrelated speeds): idle life that does not look like a loop */
const stNz=(t,s)=>(sn(t+s)+.6*sn(t*1.618+s*2.3)+.3*sn(t*2.718+s*.7))/1.9;
/* relaxed arm on side s (-1 left, 1 right): out a little from the body, elbow softly bent so the hand comes back toward the thigh
   (user: "chưa mềm mại tay chân, cử chỉ, tư thế": arms hung straight down like logs, legs stood like pillars) */
/* ph: the character's clock; each elbow then softens and straightens on its own slow drift, so the two arms never hang
   as mirror images of each other */
const stRelaxArm=(s,br=0,sw=0,ph=0)=>[s*(15+br)+sw*.4,-s*(22+7*stNz(ph*.23,s>0?11:17))+sw*.6];
/* gestures on particular words, timed to the voice's word marks (sc.voice.words: t0, t1 s from the voice's start):
   "I / me / my" a hand to the chest, "you / your" an open hand out toward the listener, "big / so many" arms wide.
   Returns the strongest at tt: {kind, k}, k rising .18 s before the word (a gesture leads the word it goes with),
   held through it and let go over .35 s (user: "cử chỉ dễ hiểu"). */
const ST_WG=[['peek',/^(peekaboo|peek|boo)$/],['where',/^(where|wheres|where's)$/],['shh',/^(shh+|hush|quiet)$/],['quack',/^(quack|quacks)$/],
 ['sleep',/^(sleep|sleepy|asleep|goodnight|night|nap|bedtime)$/],['hello',/^(hello|hi|bye|goodbye|byebye)$/],['love',/^(love|loves|lovely)$/],
 ['roll',/^(roll|rolls|rolling)$/],['splash',/^(splash|splashing|splashes)$/],['self',/^(i|i'm|im|i'll|me|my|mine|myself)$/],['you',/^(you|your|you're|youre|yours)$/],['big',/^(big|huge|giant|so|many|all|everything|lots)$/]];
/* acted words that also play over a pose other than talking (a [laugh] or [surprise] line) */
const ST_WG_ANY=new Set(['peek','where','shh','quack','sleep','hello','love','roll','splash']);
function stWordGest(sc,tt){const W=sc.voice&&sc.voice.words;if(!W||!W.length||!(tt>-.4))return null;let best=null;
 for(const w of W){if(tt<w.t0-.36||tt>w.t1+1.2)continue;const word=String(w.w||'').toLowerCase().replace(/[^a-z']/g,'');const g=ST_WG.find(([,re])=>re.test(word));if(!g)continue;
  /* a search ("where") goes on looking a while after the word, a peekaboo lets go a little slower than a beat */
  const rl=g[0]==='where'?1.1:g[0]==='peek'||g[0]==='sleep'||g[0]==='hello'?.5:.35,up=Math.min(1,Math.max(0,(tt-w.t0+.34)/.34))/* the arm sets off a third of a second ahead: a 170° reach in .18 s looked like a snap */,down=Math.min(1,Math.max(0,1-(tt-w.t1-.05)/rl)),k0=Math.min(up,down),k=k0*k0*(3-2*k0);
  if(!best||k>best.k)best={kind:g[0],k,u:(tt-w.t0)/Math.max(.2,w.t1-w.t0),s:tt-w.t0,tt}}/* tt: the line's own clock, for motions that repeat over repeated words (roll, roll, roll) without restarting on each */
 return best}
/* lay a word gesture over the talking arms: d = the side toward the listener */
function stWordArms(p,d,g){if(!g||g.k<=0)return;const k=g.k,m=(A,B)=>[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k],nr=d>0?'armR':'armL',fr=d>0?'armL':'armR';
 if(g.kind==='self'){p[nr]=m(p[nr],[d*14,-d*150]);p.nod+=.4*k}
 else if(g.kind==='you'){p[nr]=m(p[nr],[d*62,-d*28]);p.lean+=-1.5*d*k}
 /* peekaboo: both hands come up over the eyes (drawn over the face, p.peek), then on "boo" they spring open wide with
    wide eyes, an open mouth and a little hop (user: "nâng cấp chuyển động": the cry was a plain surprise pose) */
 else if(g.kind==='peek'){const o=Math.max(0,Math.min(1,(g.u-.45)/.35))/* the hands spring open over ~.25 s, not in two frames */,oo=o*o*(3-2*o),T=(A,B)=>[A[0]+(B[0]-A[0])*oo,A[1]+(B[1]-A[1])*oo];
  p.armL=m(p.armL,T([-125,-120],[-150,20]));p.armR=m(p.armR,T([125,120],[150,-20]));p.peek=k*(1-oo);
  if(oo<.5){if(k>.6)p.eyes='closed'}else{p.eyes='wide';p.mouth='open';p.brow=1;p.jump=(p.jump||0)+.03*k*Math.sin(Math.PI*Math.min(1,(g.u-.5)/.5))}}
 /* where: the far hand goes up to the brow to shade the eyes and the head turns side to side, looking (p.shade) */
 /* acted words (a kids' show acts out what it names, which is how a toddler learns the word): shh = a finger to the lips,
    quack = a hand beak at the mouth snapping, sleep = the cheek laid on a hand, eyes shut; drawn over the face (p.fhand) */
 else if(g.kind==='shh'||g.kind==='quack'||g.kind==='sleep'){const sd=-d;p[fr]=m(p[fr],[sd*16,sd*150])/* elbow in at the side, so the forearm rises straight up the chest */;
  p.fhand={sd,k,at:g.kind,curl:g.kind==='quack'?.45+.45*Math.sin(g.tt*16):g.kind==='sleep'?.1:0};
  if(g.kind==='sleep'){p.tilt+=-sd*9*k;if(k>.6)p.eyes='closed'}else if(g.kind==='shh'){p.mouth='flat';p.brow=0}else p.mouth=Math.sin(g.tt*16)>0?'o':''}
 /* hello / bye: the near hand up and waving */
 else if(g.kind==='hello'){p[nr]=m(p[nr],[d*105,d*(25+22*Math.sin(g.tt*14))]);p.tilt+=-3*d*k}
 /* love: both hands on the heart, eyes smiling */
 else if(g.kind==='love'){p.armL=m(p.armL,[-14,150]);p.armR=m(p.armR,[14,-150]);if(k>.5)p.eyes='happy'}
 /* roll: the forearms circle round each other in front of the tummy */
 else if(g.kind==='roll'){const a=g.tt*11;p.armL=m(p.armL,[-22-8*Math.sin(a),120+28*Math.cos(a)]);p.armR=m(p.armR,[22-8*Math.sin(a+Math.PI),-120-28*Math.cos(a+Math.PI)])}
 /* splash: both hands pat the water by turns */
 else if(g.kind==='splash'){const a=g.tt*13;p.armL=m(p.armL,[-30,60+45*Math.max(0,Math.sin(a))]);p.armR=m(p.armR,[30,-60-45*Math.max(0,Math.sin(a+Math.PI))]);p.mouth='open'}
 else if(g.kind==='where'){p[fr]=m(p[fr],[-d*125,-d*120]);p.shade=-d*k;p.yaw=(p.yaw||0)+.38*k*Math.sin(g.tt*4.2);p.brow=k>.5?1:p.brow}
 else{p.armL=m(p.armL,[-78,-20]);p.armR=m(p.armR,[78,20]);p.brow=k>.5?1:p.brow;p.sh-=.008*k}}
/* acts where someone stands still on both feet: only these shift the weight onto one hip (p.cp, see stCute) */
const ST_STAND=new Set(['idle','talk','wave','point','think','shrug','nod','sad','angry','surprise','scared','laugh','facepalm','clap','hug','wash','brush','eat']);
function stPose(act,t,f,ctx){/* ph: this character's own clock (ctx.seed), so the cast does not breathe and sway in step */const ph=t+(ctx&&ctx.seed||0),br=sn(ph*2.2)*1.5,sw=3*stNz(ph*.5,1),w=stNz(ph*.32,5);
 /* weight shifts slowly from one leg to the other: the hips move, the legs lean back so the feet stay planted, and the
    free leg's knee softens a little (the heel lifts a hair) so the legs are not two pillars */
 const p={lean:0,tilt:1.5*stNz(ph*.4,3),armL:stRelaxArm(-1,br,sw,ph),armR:stRelaxArm(1,br,sw,ph),cp:w,legL:[-7-2.5*w-1.5*Math.max(0,w),5*Math.max(0,w)],legR:[7-2.5*w+1.5*Math.max(0,-w),-5*Math.max(0,-w)],jump:0,dx:.004*w,eyes:'open',mouth:'smile',brow:0,sh:-.004*sn(ph*2.2),seat:0,nod:0,hands:''};
 /* a speaker takes a breath before the line: shoulders rise a touch and settle as the first word comes */if(act==='talk'&&t<.45)p.sh-=.01*Math.sin(Math.PI*t/.45);
 const d=f>=0?1:-1,side=(A,O)=>{if(d>0){p.armR=A;p.armL=O}else{p.armL=A;p.armR=O}};
 switch(act){
  case'talk':{/* calm talking (user: "nói chuyện không cần rung cả người"): the arm toward the listener drifts between a hand
   resting in front of the tummy and an open palm out to the side, with small beats on the words; the other arm hangs
   relaxed, the body leans a touch toward the listener */const g=Math.max(0,Math.min(1,(stNz(ph*.55,2)+.6)/1.2)),gg=g*g*(3-2*g);
   const bt=ctx&&ctx.beat||0,ln=ctx&&ctx.line||'',ask=/\?\s*$/.test(ln),ex=!ask&&/!\s*$/.test(ln);
   /* a question (user: "cử chỉ dễ hiểu"): both palms turn up and out as it is asked, shoulders lift, brows go up */
   if(ask){const q=Math.min(1,t/.6),qq=q*q*(3-2*q);p.armL=[-24-5*bt,-(30+40*qq)];p.armR=[24+5*bt,30+40*qq];p.sh=-.012*qq;p.brow=qq>.5?1:0;p.tilt=5*d*qq+1.2*stNz(ph*.45,4);p.nod=.5*bt;p.lean=-1.2*d;stWordArms(p,d,ctx&&ctx.wg);break}
   /* a beat: the hand lifts and opens a little, the head dips with it, on each stressed word; an exclamation beats bigger */
   const B=ex?1.7:1;side([d*(24+10*gg+5*bt*B+(ex?12:0)),d*(-108+150*gg+6*stNz(ph*2.1,7)-20*bt*B)],stRelaxArm(-d,br,sw,ph));p.tilt=1.5*stNz(ph*.45,4);p.nod=.25*sn(ph*1.5)+.7*bt*B;p.lean=-1.2*d-.8*d*bt;if(ex)p.brow=1/* raised for the whole cry: toggled per beat it flickered */;stWordArms(p,d,ctx&&ctx.wg);break}
  case'wave':{/* the arm toward the one greeted, elbow out at shoulder height and the forearm swinging from it, the hand beside
   the head (not behind the hair) */side([d*105,d*(25+22*sn(ph*7))],stRelaxArm(-d,br,sw,ph));p.tilt=-4*d;p.lean=-1.5*d;p.mouth='open';break}
  case'walk':case'run':case'stroll':{const run=act==='run',sp=run?11:7,ph=t*sp,s2=sn(ph),LA=run?.95:.6,lL=LA*Math.max(0,s2)**1.4,lR=LA*Math.max(0,-s2)**1.4;
   const SA=run?38:22,KB=run?62:26;p.legL=[SA*s2*f,-KB*Math.max(0,-cs(ph))*f,.25*lL];p.legR=[-SA*s2*f,-KB*Math.max(0,cs(ph))*f,.25*lR];
   p.armL=[-6-(run?36:18)*s2*f,(run?80:18)*f];p.armR=[6+(run?36:18)*s2*f,(run?80:18)*f];p.jump=(run?.03:.012)*Math.abs(s2);p.lean=-(run?7:2)*f;p.tilt=(run?3:2.5)*sn(ph);p.dx+=(run?.004:.003)*sn(ph);if(run)p.mouth='open';break}
  case'jump':{/* limbs ease in and out of every phase (sin²): no one-frame snap at take-off or landing */const c=(t*1.4)%1,air=c<.55?sn(c/.55*Math.PI):0,a2=air*air,cr=c<.55?0:sn((c-.55)/.45*Math.PI)**2;p.jump=air*.2;p.armL=[-14-118*a2-16*cr,-18*a2+24*cr];p.armR=[14+118*a2+16*cr,18*a2-24*cr];p.legL=[-6*a2-12*cr,12*a2+22*cr,.5*a2+.45*cr];p.legR=[6*a2+12*cr,-12*a2-22*cr,.5*a2+.45*cr];p.lean=0;p.eyes=air>.2?'happy':'open';p.mouth='open';break}
  case'cheer':{const k=sn(t*8);p.armL=[-150+8*k,22];p.armR=[150-8*k,-22];p.jump=.035*Math.abs(sn(t*6));p.eyes='happy';p.mouth='open';break}
  case'dance':{const k=sn(t*5);p.armL=[-120+50*k,-40];p.armR=[120+50*k,40];p.dx=.018*k;p.lean=-5*k;p.sway=sn(t*5-.8);p.legL=[-12+10*k,0];p.legR=[12+10*k,0];p.jump=.015*Math.abs(cs(t*5));p.eyes='happy';p.mouth='open';break}
  case'clap':{const k=Math.abs(sn(t*9));p.armL=[-4,112-34*k];p.armR=[4,-112+34*k];p.eyes='happy';p.mouth='open';p.jump=.006*k;break}
  case'nod':{p.nod=6*sn(t*7);p.eyes='happy';p.mouth='smile';break}
  case'bow':{const k=Math.min(1,t*2.2)*(t<1.6?1:Math.max(0,1-(t-1.6)*2));p.lean=-0;p.bow=k;p.armL=[-6,0];p.armR=[6,0];p.eyes='closed';break}
  case'think':{p.armR=[20,145];p.armL=[-25,95];p.tilt=9;p.eyes='up';p.mouth='flat';p.brow=1;break}
  case'point':{/* ctx.aim: the arm's angle to a spot in the picture (the sun, a tree); otherwise sideways toward the others */
   if(ctx&&ctx.aim!=null){/* at most 120° from straight down: higher, the short chibi arm hides behind the big head */const a=Math.max(-120,Math.min(120,ctx.aim)),d=a>=0?1:-1;if(d>0)p.armR=[Math.max(35,a),-4];else p.armL=[Math.min(-35,a),4];p.hands=d>0?'pointR':'pointL';p.mouth='open';break}
   const d=ctx&&ctx.toward||f;if(d>0)p.armR=[84,-8];else p.armL=[-84,8];p.hands=d>0?'pointR':'pointL';p.mouth='open';break}
  case'sad':{p.tilt=-12;p.sh=.02;p.armL=[-7,14];p.armR=[7,-14];p.eyes='sad';p.mouth='frown';p.brow=-1;p.dx=.004*sn(t*1.2);break}
  case'angry':{p.armL=[-42,100];p.armR=[42,-100];p.dx=.004*sn(t*40);p.eyes='angry';p.mouth='frown';p.brow=2;break}
  case'shrug':{const k=Math.min(1,t*3);p.armL=[-25,-85*k];p.armR=[25,85*k];p.sh=-.025*k;p.tilt=8*k;p.mouth='flat';p.brow=1;break}
  case'surprise':{p.armL=[-155,25];p.armR=[155,-25];p.dx=-.02*Math.min(1,t*6)*f;p.eyes='wide';p.mouth='o';p.brow=1;p.jump=.03*Math.max(0,sn(Math.min(1,t*4)*Math.PI));break}
  case'scared':{p.armL=[-150,40];p.armR=[150,-40];p.dx=.006*sn(t*45);p.eyes='wide';p.mouth='o';p.brow=1;p.sh=-.02;p.legL=[-14,6];p.legR=[14,-6];break}
  case'facepalm':{p.armR=[10,165];p.armL=[-10,0];p.tilt=-10;p.eyes='closed';p.mouth='frown';p.brow=-1;p.hands='face';break}
  case'laugh':{const k=Math.abs(sn(t*9));p.armL=[-25,70];p.armR=[25,-70];p.jump=.012*k;p.lean=-4+3*k;p.eyes='happy';p.mouth='open';break}
  case'sleep':{p.tilt=-14;p.sh=.015;p.armL=[-7,14];p.armR=[7,-14];p.eyes='closed';p.mouth='o';p.nod=3*sn(t*1.3);break}
  case'sit':{p.legL=[-34,30,.92];p.legR=[34,-30,.92];p.armL=[-6,32];p.armR=[6,-32];p.seat=1;break}
  /* brushing teeth: right hand at the mouth scrubbing quickly, a toothbrush in it (stHeld) */
  case'brush':{const k=sn(t*18);p.armR=[58,140+12*k];p.armL=[-10,20];p.hold='brush';p.tilt=-3;p.nod=.4*sn(t*18);break}
  /* eating: the spoon goes from the bowl to the mouth and back; the mouth opens for it, then chews */
  case'eat':{const c=(t*.8)%1,up=c<.45?sn(c/.45*Math.PI):0;p.armR=[40+18*up,70+95*up];p.armL=[-25,-40];p.hold='spoon';p.mouth=up>.6?'open':sn(t*9)>0?'smile':'flat';p.eyes=up>.6?'open':'happy';break}
  /* lying down: the whole figure is turned flat (render), arms and legs straight along the body */
  case'crawl':{/* on hands and knees: the figure turns forward by p.crawl degrees about the hip (stCrawlFit); arms and thighs point
   straight down in the turned frame, shins lie back along the floor, the head turns back up to look ahead */const R=f*50,k=ctx&&ctx.moving?sn(t*7):0;p.crawl=R;p.headRot=-R*DEG*.85;p.armL=[R-6+16*k,0];p.armR=[R+6-16*k,0];p.legL=[R+12*k,-f*95];p.legR=[R-12*k,-f*95];p.dx=0;break}
  case'carry':{/* a newborn is cradled: both forearms across the tummy, head bent toward it */if(ctx&&ctx.cradle){const d=ctx.toward||f;p.armL=[-14,d>0?96:84];p.armR=[14,d>0?-84:-96];if(ctx.feed)p['arm'+(d>0?'L':'R')]=[-d*10,d*125];p.tilt=d*8;p.lean=-d*2;p.nod=.1*sn(t*1.2)/* standing still like Dad (user: "mẹ cứ bị lắc lư trái phải"): no side-to-side rock, only a soft nod to the baby */;break}
   /* a child on the hip: the arm on its side d holds it up under its bottom, the other arm crosses in front around it */const d=(ctx&&ctx.toward)||f,hold=[d*6,d*58],cross=[d*30,d*70];if(d>0){p.armR=hold;p.armL=cross}else{p.armL=hold;p.armR=cross}p.lean=-d*3;p.tilt=d*4;break}
  case'carried':{/* a child sitting on a grown-up's forearm, facing out, legs hanging down below it: thighs thrown far forward
    folded a baby's short legs away under the holding arm, no feet at all (user: "lúc bế em bé, chân em bé không thấy") */p.legL=[f*20,-f*14];p.legR=[f*30,-f*24];p.legK=1.6/* a baby's stubby standing legs read as none at all once they dangle (user: "chân em bé quá ngắn lúc bế") */;p.armL=[-25,15];p.armR=[25,-15];p.jump=0;break}
  case'lie':{p.lie=1;p.armL=[-8,0];p.armR=[8,0];p.legL=[-3,0];p.legR=[3,0];p.dx=0;break}
  /* hugging: both arms reach round the one next to us (the render walks us there, stHugAt) */
  /* bathing a baby: standing behind the tub (its front layer hides the legs), leaning toward the baby on side d, both hands
   forward at chest height in the water, scrubbing softly */
  case'wash':{const k=sn(ph*5);side([d*60,d*(32+12*k)],[d*14,d*(76-12*k)]);p.lean=-7*d;p.tilt=5*d;p.nod=.6*sn(ph*2.5);p.eyes='happy';break}
  case'hug':{const d=ctx&&ctx.toward||f;p.armL=d>0?[35,70]:[-80,-20];p.armR=d>0?[80,20]:[-35,-70];p.lean=4*d;p.tilt=-6*d;p.eyes='happy';p.mouth='smile';break}}
 /* a listener leans a touch toward whoever speaks and nods on their stressed words, a beat after them */
 if(act!=='talk'&&act!=='point'/* pointing at the moon: that arm and those eyes are busy */&&ST_STAND.has(act)&&ctx&&ctx.wg&&ST_WG_ANY.has(ctx.wg.kind))stWordArms(p,f>=0?1:-1,ctx.wg);
 if(act==='idle'&&ctx&&ctx.listen){p.lean+=-1.1*ctx.listen;p.nod+=.55*(ctx.hear||0);
  /* listeners take the line in: a cry lifts their brows with a little start, a question tilts the head as they think of the answer */
  const sd=ctx.said||'',u=Math.max(0,Math.min(1,(t-.35)/.5)),uu=u*u*(3-2*u);
  if(/!\s*$/.test(sd)){p.brow=1;p.sh-=.006*Math.max(0,Math.sin(Math.PI*Math.min(1,t/.5)))}else if(/\?\s*$/.test(sd)){p.tilt+=6*ctx.listen*uu;if(uu>.5)p.brow=1}}
 if(!ST_STAND.has(act))p.cp=0;
 return p}
/* arms ease with a little overshoot; the forearm trails the upper arm a beat (follow-through), so a gesture flows from the
   shoulder out to the hand instead of the whole arm swinging stiff as one stick */
const stKb=k=>{const q=k-1;return 1+2.2*q*q*q+1.2*q*q};
/* anticipation: the upper arm dips back a touch before it swings (k<.3), so a gesture has a wind-up, not a pop */
const stAnt=k=>k<.3?-.07*sn(Math.PI*k/.3):0;
/* how far along a change of pose is, from kT (linear time, 1 = the plain .3 s): up to ~1.8x longer for a big arm move */
function stKSpan(a,b,kT){let D=0;for(const key of['armL','armR'])for(const j of[0,1])D=Math.max(D,Math.abs((b[key][j]||0)-(a[key][j]||0)));D=Math.max(D,3*Math.abs((b.lean||0)-(a.lean||0)));return Math.min(1,kT/Math.max(.85,Math.min(1.8,.85+D/200)))}
/* secondary motion: hair, pigtails and skirt trail the head and settle with a small bounce (a damped spring), whenever
   the body leans, tilts or sways, not only while walking. pAt(tt) gives the pose at tt; the head's sideways place over
   the last .6 s is weighed by the spring's response. Returns an offset in stLag's x units (- = trailing to the left). */
function stSecSwing(pAt,lt){const sx=p=>-(p.lean||0)-.6*(p.tilt||0)+600*(p.dx||0),now=sx(pAt(lt));let y=0;
 for(let k=1;k<=12;k++){const tk=k*.05;if(lt-tk<0)break;y+=(sx(pAt(lt-tk))-now)*Math.exp(-tk/.22)*Math.cos(tk*8.5)*.05/.22}
 return Math.max(-.6,Math.min(.6,y*.2))}
function stMixPose(a,b,k){if(k>=1)return b;if(k<=0)return a;const kb=stKb(k)+stAnt(k),kf=stKb(Math.max(0,(k-.15)/.85));const kh=(q=>q*q*(3-2*q))(Math.max(0,(k-.12)/.88));k=k*k*(3-2*k);const m=(x,y)=>x+(y-x)*k,o={...b};for(const key of['lean','tilt','jump','dx','brow','sh','seat','nod','lie','crawl','headRot','cp'])o[key]=m(a[key]||0,b[key]||0);/* the head settles a beat after the body */for(const key of['tilt','nod'])o[key]=(a[key]||0)+((b[key]||0)-(a[key]||0))*kh;o.bow=m(a.bow||0,b.bow||0);for(const key of['armL','armR'])o[key]=[a[key][0]+(b[key][0]-a[key][0])*kb,a[key][1]+(b[key][1]-a[key][1])*kf];for(const key of['legL','legR'])o[key]=[m(a[key][0],b[key][0]),m(a[key][1],b[key][1]),m(a[key][2]||0,b[key][2]||0)];return o}
/* joint positions for a pose; H = full character height */
function stJoints(cx,gy,H,p,headR,LL){const L=LL||{tor:.3,ua:.15,fa:.14,th:.19,sh:.19},dir=a=>[sn(a*DEG),cs(a*DEG)],add=(P,a,l)=>{const d=dir(a);return[P[0]+d[0]*l*H,P[1]+d[1]*l*H]};
 const K=p.legK||1/* longer legs where they hang free (a baby on an arm) */,fL=add([0,0],p.legL[0],K*L.th*(1-.68*(p.legL[2]||0))),fL2=add(fL,p.legL[0]+p.legL[1],K*L.sh),fR=add([0,0],p.legR[0],K*L.th*(1-.68*(p.legR[2]||0))),fR2=add(fR,p.legR[0]+p.legR[1],K*L.sh),low=Math.max(fL2[1],fR2[1],fL[1],fR[1]);
 const hip=[cx+p.dx*H*3,gy-low-p.jump*H],off=P=>[hip[0]+P[0],hip[1]+P[1]],lean=p.lean,chest=add(hip,180+lean,L.tor*(1-.38*(p.bow||0))),sh=[chest[0],chest[1]+H*(.035+p.sh)],
  head=add(chest,180+lean+p.tilt*.6,(headR/H)+.025-(p.bow||0)*.05),eL=add(sh,p.armL[0],L.ua),hL=add(eL,p.armL[0]+p.armL[1],L.fa),eR=add(sh,p.armR[0],L.ua),hR=add(eR,p.armR[0]+p.armR[1],L.fa);
 return{hip,chest,sh,head,lean,kL:off(fL),fL:off(fL2),kR:off(fR),fR:off(fR2),eL,hL,eR,hR}}

/* ---------- photo heads: cut the head and hair out of a photo, remember where the mouth is ---------- */
const ST_HEAD={};
/* a transparent PNG (chibi / cartoon cut-out) or a picture without a detectable face is a whole character, not a face photo */
function stHasAlpha(m){const S=96,c=drC(S,S),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m.el,0,0,S,S);const d=x.getImageData(0,0,S,S).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]<200)n++;return n>S*S*.03}
/* give a character a picture: a real face photo becomes a talking head, a full-body figure replaces the whole drawn character */
async function stSetPic(ch,id){const hd=await stHead(id);if(hd&&hd.fig){ch.face='';ch.sprite=id;await stSprite(id);return'sprite'}ch.face=id;ch.sprite='';return'face'}
async function stHead(id){if(ST_HEAD[id])return ST_HEAD[id];const m=MEDIA[id];if(!m||m.kind!=='image')return null;
 return ST_HEAD[id]=(async()=>{await 0;/* let the promise land in the cache first, so the result below replaces it */if(stHasAlpha(m))return ST_HEAD[id]={fig:1};const b={type:'media',media:id,cineDepth:'ai',cineLayer:'on'};depthFor(id,b);const E=DEPTH[id];for(let k=0;k<3&&E&&(E.aiP||!E.mask&&!E.noLayer)&&!E.err;k++){try{await(E.aiP||cineAnalyze(id,true))}catch(e){}if(E.aiP&&!E.busy)E.aiP=null}
  let face=null;try{face=await drFace(m.el,m.w,m.h)}catch(e){}if(!face)return ST_HEAD[id]={fig:1};
  const fw=face.x1-face.x0,fh=face.y1-face.y0,x0=face.x0-fw*.55,y0=face.y0-fh*.75,x1=face.x1+fw*.55,y1=face.y1+fh*.12,S=Math.min(3,420/Math.max(x1-x0,y1-y0)),w=Math.round((x1-x0)*S),h=Math.round((y1-y0)*S);
  const c=drC(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m.el,x0,y0,x1-x0,y1-y0,0,0,w,h);const d=x.getImageData(0,0,w,h),M=E&&E.mask,fcx=(face.x0+face.x1)/2,chin=face.y1;let sr=0,sg=0,sb=0,sn2=0;
  for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const sx=x0+(xx+.5)/S,sy=y0+(yy+.5)/S,i=(yy*w+xx)*4;let a=1;if(M)a=Math.min(1,Math.max(0,(drSample(M.data,M.w,M.h,sx/m.w*M.w-.5,sy/m.h*M.h-.5)/255-.3)/.4));
   /* no neck or shoulders: fade out below the chin, rounded */
   const nx=(sx-fcx)/(fw*.62),ny=(sy-chin)/(fh*.14);if(sy>chin-fh*.25){const r=Math.hypot(nx,Math.max(0,ny+1.6)/2.2);a*=Math.min(1,Math.max(0,(1.15-r)/.25))}
   if(sy>face.y0+fh*.55&&sy<chin&&Math.abs(sx-fcx)<fw*.3){sr+=d.data[i];sg+=d.data[i+1];sb+=d.data[i+2];sn2++}d.data[i+3]=Math.round(d.data[i+3]*a)}x.putImageData(d,0,0);
  const skin=sn2?`rgb(${Math.round(sr/sn2)},${Math.round(sg/sn2)},${Math.round(sb/sn2)})`:'#e0b08a';
  return ST_HEAD[id]={c,w,h,fx:(fcx-x0)*S,fy:((face.y0+face.y1)/2-y0)*S,fw:fw*S,fh:fh*S,mouth:(face.y0+fh*.74-y0)*S,skin}})().catch(e=>{delete ST_HEAD[id];return null})}
/* a whole character from any picture: cut out by its alpha or by the AI subject mask, cropped to the figure */
const ST_SPR={};
async function stSprite(id,ref){if(ST_SPR[id])return ST_SPR[id];const m=MEDIA[id];if(!m||m.kind!=='image')return null;
 return ST_SPR[id]=(async()=>{await 0;const R0=ref&&ref!==id?await stSprite(ref):null,RM=R0&&MEDIA[ref];const W0=m.w,H0=m.h,c0=drC(W0,H0),x0=c0.getContext('2d',{willReadFrequently:true});x0.drawImage(m.el,0,0);let d=x0.getImageData(0,0,W0,H0),hasA=false;for(let i=3;i<d.data.length;i+=4*97)if(d.data[i]<200){hasA=true;break}
  if(!hasA){const b={type:'media',media:id,cineDepth:'ai',cineLayer:'on'};depthFor(id,b);const E=DEPTH[id];for(let k=0;k<3&&E&&(E.aiP||!E.mask&&!E.noLayer)&&!E.err;k++){try{await(E.aiP||cineAnalyze(id,true))}catch(e){}if(E.aiP&&!E.busy)E.aiP=null}
   const M=E&&E.mask;if(M){for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const v=drSample(M.data,M.w,M.h,x/W0*M.w-.5,y/H0*M.h-.5)/255;d.data[(y*W0+x)*4+3]=Math.round(Math.min(1,Math.max(0,(v-.3)/.4))*255)}x0.putImageData(d,0,0)}}
  let a=W0,b2=H0,c=0,e=0;for(let y=0;y<H0;y+=2)for(let x=0;x<W0;x+=2)if(d.data[(y*W0+x)*4+3]>60){if(x<a)a=x;if(x>c)c=x;if(y<b2)b2=y;if(y>e)e=y}if(c<=a){a=0;b2=0;c=W0-1;e=H0-1}
  if(R0&&R0.box&&RM.w===W0&&RM.h===H0)[a,b2,c,e]=R0.box;
  const w=c-a+1,h=e-b2+1,S=Math.min(1,700/Math.max(w,h)),o=drC(w*S,h*S);o.getContext('2d').drawImage(c0,a,b2,w,h,0,0,w*S,h*S);return ST_SPR[id]={c:o,w:o.width,h:o.height,box:[a,b2,c,e],dir:stSpriteDir(d.data,W0,a,b2,c,e)}})().catch(()=>{delete ST_SPR[id];return null})}
/* which way a cut-out figure faces: in a 3/4 view the face and hands (skin) sit off-centre of the head and hair, toward the facing side.
   Returns -1 (left), 1 (right) or 0 (can't tell). Pink or brown hair and white clothes are not counted as skin. */
function stSpriteDir(D,W0,a,b,c,e){const top=b+(e-b)*.42;let sa=0,n=0,ss=0,sn=0;for(let y=b;y<top;y+=2)for(let x=a;x<=c;x+=2){const i=(y*W0+x)*4;if(D[i+3]<=60)continue;sa+=x;n++;const R=D[i],G=D[i+1],B=D[i+2];if(R>200&&G>160&&B>130&&R>G&&G>B&&R-B>18&&R-B<110){ss+=x;sn++}}
 if(sn<40||!n)return 0;const k=(ss/sn-sa/n)/Math.max(1,c-a);return Math.abs(k)<.03?0:Math.sign(k)}
function stSpriteDraw(x,o,spr){const{cx,gy,H,pose:p,mk}=o,lt=o.t||0,act=o.act||'idle',k=H*1.02/spr.h,w=spr.w*k,h=spr.h*k;let sx=1,sy=1,rot=0,dy=-p.jump*H;
 const tk=mk>.08?mk:0;sy*=1+.05*tk;sx*=1-.03*tk;rot+=(p.tilt||0)*.4*DEG+(p.lean||0)*.4*DEG;
 if(act==='wave'||act==='dance')rot+=.12*sn(lt*(act==='dance'?6:9));if(act==='sad'||act==='sleep'){sy*=.95;rot-=.08}if(act==='surprise'||act==='scared'){sy*=1.06;sx*=.96}if(act==='angry')rot+=.03*sn(lt*40);if(act==='walk'||act==='run')dy-=Math.abs(sn(lt*(act==='run'?11:7)))*H*.03;
 const soft=act==='idle'||act==='talk';if(soft){sx=1;sy=1}if(act==='bow'||act==='nod')rot+=.1*sn(lt*6);
 x.save();x.translate(cx+p.dx*H*3,gy+dy);x.rotate(rot);const fd=(o.ch||{}).faceDir,nat=fd==='l'?-1:fd==='r'?1:(o.baseDir!=null?o.baseDir:spr.dir)||1,flip=o.want&&o.want!==nat;x.scale(sx*(flip?-1:1),sy);
 if(soft){const tk2=Math.min(1,(mk||0)*1.5);clWarpDraw(x,spr.c,w,h,w*.035*sn(lt*1.3+cx*.01),w*.02*sn(lt*5)*tk2,h*.012*tk2*Math.abs(sn(lt*7)),.018*sn(lt*2.2))}else x.drawImage(spr.c,-w/2,-h,w,h);x.restore();return{head:[cx,gy+dy-h*.88],r:Math.min(w,h)*.18}}
async function stReady(){if((P.chars||[]).some(c=>c.look==='3d'))await st3Ready();for(const c of P.chars||[]){if(c.face&&MEDIA[c.face])await stHead(c.face);if(c.sprite&&MEDIA[c.sprite]){await stSprite(c.sprite);for(const f of clFrameIds(c))if(MEDIA[f])await stSprite(f,c.sprite)}}}

/* ---------- drawing the characters ---------- */
function stWob(x,pts,seed,amp,close){const R=drRng(seed);const J=pts.map(p=>[p[0]+(R()-.5)*amp,p[1]+(R()-.5)*amp]);x.beginPath();x.moveTo(J[0][0],J[0][1]);for(let i=1;i<J.length;i++){const p=J[i],q=J[i+1];if(q)x.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2);else x.lineTo(p[0],p[1])}if(close)x.closePath()}
function stSeg(x,a,b,seed,amp){stWob(x,[a,[(a[0]+b[0])/2,(a[1]+b[1])/2],b],seed,amp);x.stroke()}
function stLimb(x,a,b,c,w,col,ol){x.lineCap='round';x.lineJoin='round';x.strokeStyle=ol;x.lineWidth=w+ol2(w);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);if(c)x.lineTo(c[0],c[1]);x.stroke();x.strokeStyle=col;x.lineWidth=w;x.stroke()}
const ol2=w=>Math.max(2,w*.28);
function stFaceCartoon(x,o){const{hc,r,p,ch,look,mk,blink,ol}=o,skin=ch.skin||ST_SKIN[1],hair=({bangs:'short',tuft:'spiky',pigtails:'long',curly:'bob'})[ch.hair]||ch.hair||'short',hcol=ch.hairCol||ST_HAIRCOL[0];x.lineWidth=ol2(r*.28);x.strokeStyle=ol;
 /* hair behind the head */
 x.fillStyle=hcol;if(hair==='long'){x.beginPath();x.ellipse(hc[0],hc[1]+r*.25,r*1.12,r*1.25,0,Math.PI,2*Math.PI);x.lineTo(hc[0]+r*1.12,hc[1]+r*1.05);x.lineTo(hc[0]-r*1.12,hc[1]+r*1.05);x.closePath();x.fill();x.stroke()}
 if(hair==='bun'){x.beginPath();x.arc(hc[0],hc[1]-r*1.05,r*.42,0,7);x.fill();x.stroke()}
 /* ears + face */
 x.fillStyle=skin;for(const sg of[-1,1]){x.beginPath();x.ellipse(hc[0]+sg*r*.98,hc[1]+r*.08,r*.18,r*.24,0,0,7);x.fill();x.stroke()}x.beginPath();x.ellipse(hc[0],hc[1],r,r*1.05,0,0,7);x.fill();x.stroke();
 /* hair on top */
 x.fillStyle=hcol;if(hair==='short'||hair==='long'||hair==='bun'||hair==='bob'){x.beginPath();x.ellipse(hc[0],hc[1]-r*.18,r*1.04,r*.92,0,Math.PI*1.02,Math.PI*1.98);x.quadraticCurveTo(hc[0]+r*.3,hc[1]-r*.55,hc[0]-r*.2,hc[1]-r*.42);x.quadraticCurveTo(hc[0]-r*.7,hc[1]-r*.35,hc[0]-r*1.02,hc[1]-r*.1);x.closePath();x.fill();x.stroke();
  if(hair==='bob'){for(const sg of[-1,1]){x.beginPath();x.ellipse(hc[0]+sg*r*.86,hc[1]+r*.05,r*.26,r*.6,0,0,7);x.fill();x.stroke()}}}
 else if(hair==='spiky'){x.beginPath();x.moveTo(hc[0]-r*1.02,hc[1]-r*.15);for(let k=0;k<=6;k++){const a=Math.PI*(1.05+k*.15);x.lineTo(hc[0]+cs(a)*r*1.0,hc[1]+sn(a)*r*1.0);const a2=a+Math.PI*.075;x.lineTo(hc[0]+cs(a2)*r*1.45,hc[1]+sn(a2)*r*1.35)}x.lineTo(hc[0]+r*1.02,hc[1]-r*.15);x.closePath();x.fill();x.stroke()}
 /* eyes */
 const ex=look*r*.12,ey=-r*.02,es=r*.2;for(const sg of[-1,1]){const px=hc[0]+sg*r*.38+ex,py=hc[1]+ey;
  if(blink||p.eyes==='closed'){x.lineWidth=ol2(r*.25);x.beginPath();x.arc(px,py-es*.2,es*.8,.2,Math.PI-.2);x.stroke()}
  else if(p.eyes==='happy'){x.lineWidth=ol2(r*.25);x.beginPath();x.arc(px,py+es*.5,es*.8,Math.PI*1.15,Math.PI*1.85);x.stroke()}
  else{const big=p.eyes==='wide'?1.25:1;x.fillStyle='#fff';x.beginPath();x.ellipse(px,py,es*.85*big,es*1.05*big,0,0,7);x.fill();x.lineWidth=ol2(r*.18);x.stroke();x.fillStyle='#231a24';x.beginPath();x.arc(px+look*es*.3,py+(p.eyes==='up'?-es*.45:es*.1),es*.48*big,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(px+look*es*.3-es*.18,py-es*.15,es*.15,0,7);x.fill()}
  const b=p.eyes==='angry'?1:p.eyes==='sad'?-1:0,yy=py-es*1.55-(p.brow>0&&!b?es*.35:0);x.strokeStyle=hcol==='#b8862e'?'#6b4a20':hcol;x.lineWidth=ol2(r*.3);x.beginPath();x.moveTo(px-es*.8,yy+(b*sg>0?es*.55:0));x.lineTo(px+es*.8,yy+(b*sg<0?es*.55:0));x.stroke();x.strokeStyle=ol}
 /* blush + mouth */
 x.fillStyle='rgba(255,110,130,.28)';for(const sg of[-1,1]){x.beginPath();x.ellipse(hc[0]+sg*r*.6,hc[1]+r*.38,r*.17,r*.1,0,0,7);x.fill()}
 const mx=hc[0]+ex*.6,my=hc[1]+r*.5;x.lineWidth=ol2(r*.22);
 if(mk>.08||p.mouth==='o'||p.mouth==='open'){const oh=p.mouth==='o'?r*.2:r*(.06+.26*Math.max(mk,p.mouth==='open'?.6:0)),ow=p.mouth==='o'?r*.15:r*.3;x.fillStyle='#7a1f2b';x.beginPath();x.ellipse(mx,my,ow,oh,0,0,7);x.fill();x.stroke();if(oh>r*.12){x.fillStyle='#ff8a9a';x.beginPath();x.ellipse(mx,my+oh*.5,ow*.6,oh*.35,0,0,7);x.fill()}}
 else if(p.mouth==='frown'){x.beginPath();x.arc(mx,my+r*.2,r*.22,Math.PI+.5,-.5);x.stroke()}
 else if(p.mouth==='flat'){x.beginPath();x.moveTo(mx-r*.18,my);x.lineTo(mx+r*.18,my);x.stroke()}
 else{x.beginPath();x.arc(mx,my-r*.12,r*.25,.4,Math.PI-.4);x.stroke()}}
function stFacePhoto(x,o){const{hc,r,p,mk,tilt,ol}=o,hd=o.photo,k=r*2.15/hd.fw;x.save();x.translate(hc[0],hc[1]);x.rotate(tilt*DEG);x.scale(k,k);x.translate(-hd.fx,-hd.fy);
 const open=Math.min(1,Math.max(mk,p.mouth==='open'?.55:p.mouth==='o'?.5:0)),gap=open*hd.fh*.12,my=hd.mouth;
 x.drawImage(hd.c,0,0,hd.w,my,0,0,hd.w,my);if(gap>.5){x.fillStyle='#3a1218';x.beginPath();x.ellipse(hd.fx,my+gap*.45,hd.fw*.18,gap*.6+1,0,0,7);x.fill()}x.drawImage(hd.c,0,my,hd.w,hd.h-my,0,my+gap,hd.w,hd.h-my);
 if(p.eyes==='happy'||p.mouth==='open'){}x.restore()}
function stCharacter(x,o){const{cx,gy,H,pose:p,ch,boil,look,mk,blink,seed}=o,look2=ch.look||'cartoon',hd=ch.face&&ST_HEAD[ch.face]&&!ST_HEAD[ch.face].then?ST_HEAD[ch.face]:null,photo=hd&&!hd.fig?hd:null;
 if(ch.face&&MEDIA[ch.face]&&!ST_HEAD[ch.face])stHead(ch.face).then(()=>{dirty=true});
 /* full-body picture (also an old project whose chibi PNG was set as a face photo) replaces the drawn character */
 const fig=ch.sprite&&MEDIA[ch.sprite]?ch.sprite:hd&&hd.fig&&MEDIA[ch.face]?ch.face:'';
 if(fig){const base=ST_SPR[fig],ready=v=>v&&!v.then,fid=fig===ch.sprite?clFrame(ch,o):fig;let sp=ST_SPR[fid];if(!sp)stSprite(fid,fig).then(()=>{dirty=true});if(!ready(sp))sp=base;if(ready(sp))return stSpriteDraw(x,{...o,H:o.H*stSizeOf(ch),baseDir:ready(base)?base.dir:null},sp);if(!base)stSprite(fig).then(()=>{dirty=true})}
 if(look2==='3d')return st3Draw(x,o);
 if(look2==='stick')return stStick(x,{...o,photo});
 if(look2==='cute'&&ch.species==='dog'&&!ch.outfit&&!photo)return stCuteDog(x,o);
 if(look2==='cute')return stCute(x,{...o,photo});
 const r=H*(photo?.17:.135),J0=stJoints(cx,gy,H,p,r),ol='#2a2230',skin=photo?photo.skin:ch.skin||ST_SKIN[1],shirt=ch.color||'#ff3d6e',pants=ch.pants||ST_PANTS[0],lw=H*.072;x.save();
 const ang0=Math.atan2(J0.chest[0]-J0.hip[0],-(J0.chest[1]-J0.hip[1])),px=cs(ang0),py=sn(ang0),so=H*.115,ho=H*.05,mv=(P,k)=>[P[0]+px*k,P[1]+py*k];
 const J={...J0,eL:mv(J0.eL,-so),hL:mv(J0.hL,-so),eR:mv(J0.eR,so),hR:mv(J0.hR,so),shL:mv(J0.sh,-so),shR:mv(J0.sh,so),kL:mv(J0.kL,-ho),fL:mv(J0.fL,-ho),kR:mv(J0.kR,ho),fR:mv(J0.fR,ho),hipL:mv(J0.hip,-ho),hipR:mv(J0.hip,ho)};
 if(p.seat){x.fillStyle='#8a6a4a';x.strokeStyle=ol;x.lineWidth=ol2(lw*.4);const sy=J.hip[1]+H*.02,sw=H*.2;x.fillRect(J.hip[0]-sw/2,sy,sw,H*.035);x.strokeRect(J.hip[0]-sw/2,sy,sw,H*.035);x.fillRect(J.hip[0]-sw*.42,sy,H*.025,gy-sy);x.fillRect(J.hip[0]+sw*.42-H*.025,sy,H*.025,gy-sy)}
 /* legs: trousers + shoes */
 for(const[hp,k,f]of[[J.hipL,J.kL,J.fL],[J.hipR,J.kR,J.fR]]){stLimb(x,hp,k,f,lw*1.1,pants,ol);x.fillStyle='#2b2b33';x.strokeStyle=ol;x.lineWidth=ol2(lw*.4);x.beginPath();x.ellipse(f[0]+(f[0]>J.hip[0]?1:-1)*lw*.35,f[1]+lw*.1,lw*.62,lw*.32,0,0,7);x.fill();x.stroke()}
 /* torso: shirt */
 const tw=H*.15,hw=H*.125,ang=Math.atan2(J.chest[0]-J.hip[0],-(J.chest[1]-J.hip[1]));x.save();x.translate(J.hip[0],J.hip[1]);x.rotate(ang);const tl=Math.hypot(J.chest[0]-J.hip[0],J.chest[1]-J.hip[1])+H*.03;
 x.fillStyle=shirt;x.strokeStyle=ol;x.lineWidth=ol2(lw*.4);x.beginPath();x.moveTo(-hw,H*.02);x.lineTo(hw,H*.02);x.quadraticCurveTo(tw*1.08,-tl*.6,tw,-tl);x.quadraticCurveTo(0,-tl-H*.03,-tw,-tl);x.quadraticCurveTo(-tw*1.08,-tl*.6,-hw,H*.02);x.closePath();x.fill();x.stroke();
 x.fillStyle=pants;x.fillRect(-hw*.98,-H*.005,hw*1.96,H*.03);x.beginPath();x.moveTo(-hw,-H*.005);x.lineTo(hw,-H*.005);x.stroke();x.restore();
 if(ch.acc==='tie'){x.fillStyle='#c0392b';x.strokeStyle=ol;x.lineWidth=ol2(lw*.3);const t0=[J.chest[0],J.chest[1]+H*.01];x.beginPath();x.moveTo(t0[0]-H*.018,t0[1]);x.lineTo(t0[0]+H*.018,t0[1]);x.lineTo(t0[0]+H*.014,t0[1]+H*.13);x.lineTo(t0[0],t0[1]+H*.16);x.lineTo(t0[0]-H*.014,t0[1]+H*.13);x.closePath();x.fill();x.stroke()}
 /* neck */
 x.fillStyle=skin;x.strokeStyle=ol;x.lineWidth=ol2(lw*.35);x.fillRect(J.chest[0]-H*.03,J.chest[1]-H*.035,H*.06,H*.05);
 /* arms: short sleeve + skin forearm + hand */
 for(const[sh,e,h]of[[J.shL,J.eL,J.hL],[J.shR,J.eR,J.hR]]){const mid=[sh[0]+(e[0]-sh[0])*.55,sh[1]+(e[1]-sh[1])*.55];stLimb(x,mid,e,h,lw*.8,skin,ol);stLimb(x,sh,mid,null,lw*1.05,shirt,ol);x.fillStyle=skin;x.strokeStyle=ol;x.beginPath();x.arc(h[0],h[1],lw*.52,0,7);x.fill();x.lineWidth=ol2(lw*.35);x.stroke()}
 /* head */
 const hc=J.head,tilt=p.tilt*.8+(p.nod||0)+(p.bow||0)*15,nod=(p.nod||0)*H*.002;x.save();x.translate(hc[0],hc[1]);x.rotate(tilt*DEG*.6);x.translate(-hc[0],-hc[1]+nod);
 if(photo)stFacePhoto(x,{hc,r,p,mk,tilt:0,ol,photo});else stFaceCartoon(x,{hc,r,p,ch,look,mk,blink,ol});
 const acc=photo?'none':ch.acc||'none';x.strokeStyle=ol;x.lineWidth=ol2(lw*.35);
 if(acc==='cap'){x.fillStyle=shirt;x.beginPath();x.arc(hc[0],hc[1]-r*.2,r*1.04,Math.PI*1.03,Math.PI*1.97);x.closePath();x.fill();x.stroke();x.beginPath();x.ellipse(hc[0]+(look>=0?r*.55:-r*.55),hc[1]-r*.28,r*.7,r*.13,0,0,7);x.fill();x.stroke()}
 else if(acc==='bow'){const bx=hc[0]+r*.72,by=hc[1]-r*.82;x.fillStyle='#ff5c8a';x.beginPath();x.moveTo(bx,by);x.lineTo(bx-r*.42,by-r*.28);x.lineTo(bx-r*.42,by+r*.28);x.closePath();x.moveTo(bx,by);x.lineTo(bx+r*.42,by-r*.28);x.lineTo(bx+r*.42,by+r*.28);x.closePath();x.fill();x.stroke()}
 else if(acc==='glasses'){x.lineWidth=ol2(lw*.3);for(const sg of[-1,1]){x.beginPath();x.arc(hc[0]+sg*r*.38+look*r*.12,hc[1]-r*.02,r*.27,0,7);x.stroke()}x.beginPath();x.moveTo(hc[0]-r*.11,hc[1]-r*.02);x.lineTo(hc[0]+r*.11,hc[1]-r*.02);x.stroke()}
 x.restore();
 if(p.hands==='face'){x.fillStyle=skin;x.beginPath();x.arc(hc[0]+r*.15,hc[1]+r*.05,lw*.62,0,7);x.fill();x.strokeStyle=ol;x.lineWidth=ol2(lw*.35);x.stroke()}
 x.restore();return{head:hc,r}}

/* ---------- cute chibi characters for kids: big round head, sparkly eyes, short soft limbs, soft outlines ---------- */
function stShade(hex,k){const c=hex.startsWith('rgb')?hex.match(/\d+/g).map(Number):[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));return`rgb(${c.map(v=>Math.round(Math.max(0,Math.min(255,v*k)))).join(',')})`}
function stCute(x,o){const{cx,gy,ch,look,mk,blink,photo}=o,gzY=o.gazeY||0,ad=ch.adult?1:0,age=ch.age||(ad?'adult':'kid'),AG=ST_AGE[age]||ST_AGE.kid,H=o.H*AG.k,lt=o.t||0,LG=o.lag||{x:0,y:0},bob=1+.015*sn(lt*4+cx),p={...o.pose},r=H*AG.r,LL=AG.L,J0=stJoints(cx,gy,H,p,r*1.02,LL),
 skin=photo?photo.skin:ch.skin||ST_SKIN[0],shirt=ch.species&&!ch.outfit?(ch.skin||ST_SKIN[0]):ch.color||'#ff8fab',pants=ch.species&&!ch.outfit?(ch.skin||ST_SKIN[0]):ch.pants||'#5b7fd6',bowCol=ch.color||'#ff5c8a',girl=(ch.gender||'')==='f',ln=c=>stShade(c,.72),lw=H*(ad?.064:.074);
 const ang=Math.atan2(J0.chest[0]-J0.hip[0],-(J0.chest[1]-J0.hip[1])),px=cs(ang),py=sn(ang),mv=(P,k)=>[P[0]+px*k,P[1]+py*k],yw=p.yaw||0,ay=Math.abs(yw),th=yw*.5,so=H*.1*(1-.3*ay),ho=H*.045*(1-.3*ay);
 /* contrapposto: the weight on one leg (p.cp>0: the right one) lifts that hip and drops that shoulder, the other side the
    other way, so the body makes a soft S instead of standing square (user: "tư thế, trọng tâm" stayed the lowest score).
    The arms ride with their shoulder, the knees go half as far as the hips, the feet stay planted. */
 const cpk=(p.seat||p.lie||p.crawl||p.jump>.01?0:(p.cp||0))*(1-ay),hT=-cpk*ho*.16/* hip line up to ~9 deg */,sT=cpk*so*.09/* shoulders ~5 deg the other way */,up=(P,dy)=>[P[0],P[1]+dy];
 const J={...J0,eL:up(mv(J0.eL,-so),-sT),hL:up(mv(J0.hL,-so),-sT),eR:up(mv(J0.eR,so),sT),hR:up(mv(J0.hR,so),sT),shL:up(mv(J0.sh,-so),-sT),shR:up(mv(J0.sh,so),sT),kL:up(mv(J0.kL,-ho),-hT*.5),fL:mv(J0.fL,-ho),kR:up(mv(J0.kR,ho),hT*.5),fR:mv(J0.fR,ho),hipL:up(mv(J0.hip,-ho),-hT),hipR:up(mv(J0.hip,ho),hT)};
 const spc=ch.species||'';x.save();x.lineCap='round';x.lineJoin='round';
 const cap=(a,b,w,col)=>{x.strokeStyle=ln(col);x.lineWidth=w+Math.max(2,w*.22);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();x.strokeStyle=col;x.lineWidth=w;x.stroke()};
 if(p.seat){x.fillStyle='#f4c27a';x.strokeStyle=ln('#f4c27a');x.lineWidth=3;x.beginPath();x.roundRect(J.hip[0]-H*.17,J.hip[1]-H*.02,H*.34,gy-J.hip[1]+H*.02,H*.03);x.fill();x.stroke()}
 /* capes and wings sit behind the body */
 const outfit=ch.outfit||'',acc0=ch.acc||'';if(outfit==='cape'){x.save();x.translate(J.chest[0],J.chest[1]+H*.01);x.rotate(ang+.08*sn(lt*3)-LG.x*.5);x.fillStyle='#e63946';x.strokeStyle=ln('#e63946');x.lineWidth=Math.max(2,lw*.2);x.beginPath();x.moveTo(-H*.1,0);x.lineTo(H*.1,0);x.quadraticCurveTo(H*.2,H*.16,H*.17+H*.02*sn(lt*4),H*.25);x.lineTo(-H*.17+H*.02*sn(lt*4+1),H*.25);x.quadraticCurveTo(-H*.2,H*.16,-H*.1,0);x.fill();x.stroke();x.restore()}
 if(outfit==='wings'){for(const sg of[-1,1]){x.save();x.translate(J.chest[0]+sg*H*.05,J.chest[1]+H*.05);x.rotate(sg*(.35+.15*sn(lt*8)));x.fillStyle='rgba(200,235,255,.75)';x.strokeStyle='rgba(120,170,220,.9)';x.lineWidth=Math.max(2,lw*.15);x.beginPath();x.ellipse(sg*H*.11,-H*.05,H*.12,H*.07,sg*-.5,0,7);x.fill();x.stroke();x.beginPath();x.ellipse(sg*H*.09,H*.04,H*.08,H*.05,sg*.4,0,7);x.fill();x.stroke();x.restore()}}
 if(outfit==='hoodie'){x.fillStyle=stShade(shirt,.9);x.strokeStyle=ln(shirt);x.lineWidth=Math.max(2,lw*.2);x.beginPath();x.ellipse(J.chest[0],J.chest[1]-H*.03,H*.12,H*.07,0,0,7);x.fill();x.stroke()}
 /* animal tails sit behind everything */
 if(spc){const tb=yw<-.3?-1:1,tx=J.hip[0]-tb*H*.09,ty=J.hip[1]-H*.03,wag=sn(lt*6)*.35,fur=skin,dk=ln(fur);x.save();x.translate(tx,ty);x.scale(tb,1);x.rotate(wag-Math.abs(LG.x)*.35);x.fillStyle=spc==='fox'?'#ff9a4d':fur;x.strokeStyle=dk;x.lineWidth=Math.max(2,lw*.2);x.beginPath();
  if(spc==='cat'||spc==='tiger'){x.lineWidth=lw*.35;x.strokeStyle=fur;x.moveTo(0,0);x.bezierCurveTo(-H*.1,-H*.02,-H*.1,-H*.14,-H*.05,-H*.16);x.stroke()}
  else if(spc==='fox'){x.ellipse(-H*.08,-H*.05,H*.09,H*.045,-.6,0,7);x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.ellipse(-H*.15,-H*.1,H*.03,H*.022,-.6,0,7);x.fill()}
  else if(spc==='pig'){x.strokeStyle=dk;x.lineWidth=lw*.18;x.arc(-H*.03,0,H*.018,0,5.5);x.stroke()}
  else if(spc==='mouse'){x.lineWidth=lw*.12;x.strokeStyle='#ff9fb2';x.moveTo(0,0);x.bezierCurveTo(-H*.12,0,-H*.06,-H*.13,-H*.16,-H*.11);x.stroke()}
  else if(spc==='chick'){x.fillStyle=ch.hairCol||fur;for(const a2 of[-.5,0,.5]){x.beginPath();x.ellipse(-H*.02,-H*.02,H*.045,H*.018,a2-.6,0,7);x.fill()}}
  else if(spc==='dog'){x.lineWidth=lw*.3;x.strokeStyle=ch.hairCol||fur;x.moveTo(0,0);x.quadraticCurveTo(-H*.06,-H*.02,-H*.08,-H*.08);x.stroke()}
  else{x.fillStyle=spc==='panda'?'#2b2b33':fur;x.arc(-H*.01,0,H*.035,0,7);x.fill();x.stroke()}x.restore()}
 /* legs + round shoes */
 /* legs: one soft tapered leg bending at the knee, shorts over the thigh, shoe following the shin */
 for(const[hp,k,f]of yw>0?[[J.hipR,J.kR,J.fR],[J.hipL,J.kL,J.fL]]:[[J.hipL,J.kL,J.fL],[J.hipR,J.kR,J.fR]]){const leg=spc==='panda'?'#2b2b33':skin,shoe=spc?(spc==='panda'?'#2b2b33':spc==='chick'?'#ff9f1c':stShade(skin,.92)):ch.shoes||(ad&&!girl?'#4a3428':'#ff6b8b');
  stSoftLimb(x,hp,k,f,lw*1.02,lw*.84,leg,ln(leg));if(pants!==leg)stSoftLimb(x,hp,k,f,lw*1.14,lw*(ad?.98:1.02),pants,ln(pants),0,ad?.9:.56);stShoe(x,f,k,lw,shoe,ln(shoe),ay>.3?Math.sign(yw):f[0]>J.hip[0]?1:-1,spc?'':girl?'strap':'lace');
  /* a turned-up hem where the trouser leg ends (shorts: above the knee), so the leg is clothes, not a coloured tube */
  if(pants!==leg&&!p.lie&&!p.crawl){const fr=((ad?.9:.56)-.5)*2,cp=[k[0]+(f[0]-k[0])*fr,k[1]+(f[1]-k[1])*fr];x.save();x.translate(cp[0],cp[1]);x.rotate(Math.atan2(f[1]-k[1],f[0]-k[0])-Math.PI/2);
   x.fillStyle=stShade(pants,.86);x.strokeStyle=ln(pants);x.lineWidth=Math.max(1.5,lw*.14);x.beginPath();x.roundRect(-lw*.56,-lw*.34,lw*1.12,lw*.34,lw*.12);x.fill();x.stroke();x.restore()}}
 /* the trousers' seat: one piece joining both legs under the shirt (they read as two posts stuck on), with the shirt's shadow along its top */
 if((!spc||outfit)&&!ch.wrap&&!p.lie&&!p.crawl){const a=J.hipL,b=J.hipR,cxh=(a[0]+b[0])/2,cyh=(a[1]+b[1])/2,ww=Math.abs(b[0]-a[0])/2+lw*.55;x.fillStyle=pants;x.strokeStyle=ln(pants);x.lineWidth=Math.max(2,lw*.2);
  x.beginPath();x.moveTo(cxh-ww,cyh-lw*.6);x.lineTo(cxh+ww,cyh-lw*.6);x.quadraticCurveTo(cxh+ww,cyh+lw*.7,cxh+ww*.4,cyh+lw*.95);x.quadraticCurveTo(cxh,cyh+lw*1.05,cxh-ww*.4,cyh+lw*.95);x.quadraticCurveTo(cxh-ww,cyh+lw*.7,cxh-ww,cyh-lw*.6);x.fill();x.stroke();
  x.fillStyle='rgba(40,20,50,.16)';x.beginPath();x.ellipse(cxh,cyh-lw*.2,ww*.95,lw*.38,0,0,7);x.fill()}
 /* an arm whose forearm is drawn over the face (peekaboo, a hand at the brow) gets only its upper arm here: one forearm,
    joined at the elbow, never two hands on one arm nor a gap (user: "tránh đứt tay, hay tay bị thành nhiều tay") */
 const ovA=sd=>!spc&&(p.peek>.02||p.shade&&Math.sign(p.shade)===sd&&Math.abs(p.shade)>.02||p.fhand&&p.fhand.sd===sd&&p.fhand.k>.02);
 const paw=spc==='panda'?'#2b2b33':skin,arm=({sh,e,h,sd})=>{if(ovA(sd)){const mid=[(sh[0]+e[0])/2,(sh[1]+e[1])/2];stSoftLimb(x,sh,mid,e,lw*.86,lw*.7,paw,ln(paw));
   if(shirt!==paw)stSoftLimb(x,sh,mid,e,lw*1.02,lw*.9,shirt,ln(shirt),0,.94);return}
  const end=stSoftLimb(x,sh,e,h,lw*.86,lw*.64,paw,ln(paw)),
  /* the wrist carries on a third of the elbow's bend, so a hand curls in toward the thigh at rest and turns with a gesture
   instead of sticking straight out of the forearm; a pointing hand stays straight */
  aU=Math.atan2(e[1]-sh[1],e[0]-sh[0]),aF=Math.atan2(h[1]-e[1],h[0]-e[0]),bd=Math.atan2(Math.sin(aF-aU),Math.cos(aF-aU)),wr=p.hands==='point'+(sd<0?'L':'R')?0:Math.max(-.45,Math.min(.45,bd*.33));end.ang+=wr;if(shirt!==paw)stSoftLimb(x,sh,e,h,lw*1.02,lw*.9,shirt,ln(shirt),0,.47);
  stMitten(x,end.end,end.ang,lw*.8,paw,ln(paw),(h[0]-J.hip[0])*sd>0?-1:1,p.hands==='point'+(sd<0?'L':'R'),
   /* the lower the hand hangs, the more its fingers relax and fold; raised to the chest it opens */.7*Math.max(0,Math.min(1,(h[1]-J.chest[1])/((J.hip[1]-J.chest[1])||1)-.2)))},
  arms=[{sh:J.shL,e:J.eL,h:J.hL,sd:-1},{sh:J.shR,e:J.eR,h:J.hR,sd:1}].map(A=>({...A,front:ay>.3?A.sd!==Math.sign(yw):true}));
 for(const A of arms)if(!A.front)arm(A);
 /* body: a soft bean (girls get a little skirt) */
 x.save();x.translate(J.hip[0],J.hip[1]);x.rotate(ang);x.scale(1-.12*ay,1);const bh=Math.hypot(J.chest[0]-J.hip[0],J.chest[1]-J.hip[1])+H*.05,bw=H*.135;
 x.fillStyle=shirt;x.strokeStyle=ln(shirt);x.lineWidth=Math.max(2,lw*.22);x.beginPath();
 /* the bean bends with the hips and shoulders (contrapposto above): each point drops by its x times a slope running from the
    hip line's at the bottom to the shoulder line's at the top */const sH=hT/ho,sS=sT/so,tw=(a,b)=>b+a*(sH+(sS-sH)*Math.max(0,Math.min(1,-b/bh))),M=(a,b)=>x.moveTo(a,tw(a,b)),Q=(a,b,c,d)=>x.quadraticCurveTo(a,tw(a,b),c,tw(c,d));
 if(girl){const sk=LG.x*bw*.22+(p.sway||0)*bw*.2,fl=Math.max(0,-LG.y)*bw*.3;M(-bw*.62,-bh);Q(0,-bh-H*.03,bw*.62,-bh);Q(bw*.8+sk*.25,-bh*.45,bw*1.1+sk+fl,H*.02-fl*.3);Q(bw*1.2+sk+fl,H*.048,bw*.98+sk,H*.056);Q(sk,H*.076,-bw*.98+sk,H*.056);Q(-bw*1.2+sk-fl,H*.048,-bw*1.1+sk-fl,H*.02-fl*.3);Q(-bw*.8+sk*.25,-bh*.45,-bw*.62,-bh);x.closePath()}
 else{M(-bw*.7,-bh);Q(0,-bh-H*.03,bw*.7,-bh);Q(bw*1.08,-bh*.4,bw*.92,H*.02);Q(0,H*.05,-bw*.92,H*.02);Q(-bw*1.08,-bh*.4,-bw*.7,-bh);x.closePath()}
 x.fill();x.stroke();x.save();x.clip();x.fillStyle='rgba(60,30,60,.1)';x.fillRect(bw*.25,-bh*1.2,bw*1.2,bh*1.4);x.fillStyle='rgba(60,30,60,.12)';x.beginPath();x.ellipse(0,-bh,bw*.75,H*.035,0,0,7);x.fill();x.restore();x.fillStyle='rgba(255,255,255,.28)';x.beginPath();x.ellipse(-bw*.35,-bh*.55,bw*.18,bh*.28,-.3,0,7);x.fill();x.translate(yw*bw*.2,0);x.scale(1-.16*ay,1);
 if(spc&&!outfit){x.fillStyle=spc==='panda'?'#fff':'rgba(255,250,240,.85)';x.beginPath();x.ellipse(0,-bh*.4,bw*.55,bh*.48,0,0,7);x.fill();x.fillStyle=bowCol;x.strokeStyle=ln(bowCol);x.lineWidth=Math.max(2,lw*.15);x.beginPath();x.ellipse(-bw*.32,-bh+H*.01,bw*.3,H*.03,-.25,0,7);x.ellipse(bw*.32,-bh+H*.01,bw*.3,H*.03,.25,0,7);x.fill();x.stroke();x.beginPath();x.arc(0,-bh+H*.012,H*.02,0,7);x.fill();x.stroke()}
 else{x.fillStyle='#fff';x.strokeStyle=ln(shirt);x.lineWidth=Math.max(2,lw*.15);for(const sg of[-1,1]){x.beginPath();x.moveTo(0,-bh+H*.005);x.lineTo(sg*bw*.42,-bh-H*.005);x.lineTo(sg*bw*.22,-bh+H*.04);x.closePath();x.fill();x.stroke()}}
 if(acc0==='tie'&&!outfit&&!spc){x.fillStyle='#c0392b';x.strokeStyle='#8e2a1f';x.lineWidth=Math.max(1.5,lw*.12);x.beginPath();x.moveTo(-bw*.09,-bh+H*.028);x.lineTo(bw*.09,-bh+H*.028);x.lineTo(bw*.14,-bh*.3);x.lineTo(0,-bh*.17);x.lineTo(-bw*.14,-bh*.3);x.closePath();x.fill();x.stroke()}
 if(outfit==='aodai'){x.fillStyle=shirt;x.strokeStyle=ln(shirt);x.lineWidth=Math.max(2,lw*.2);for(const sg of[-1,1]){x.beginPath();x.moveTo(sg*bw*.2,H*.01);x.lineTo(sg*bw*.95,H*.01);x.lineTo(sg*bw*.85,H*.11);x.lineTo(sg*bw*.15,H*.11);x.closePath();x.fill();x.stroke()}x.strokeStyle='#ffd166';x.lineWidth=Math.max(2,lw*.12);x.beginPath();x.moveTo(-bw*.1,-bh);x.quadraticCurveTo(bw*.35,-bh*.8,bw*.45,-bh*.45);x.stroke();x.fillStyle='#ffd166';for(const[dx,dy]of[[-.3,-.55],[.1,-.3],[-.15,-.15]]){x.beginPath();x.arc(bw*dx,bh*dy,H*.008,0,7);x.fill()}}
 if(outfit==='hoodie'){x.strokeStyle='#e9ecef';x.lineWidth=Math.max(2,lw*.1);for(const sg of[-1,1]){x.beginPath();x.moveTo(sg*bw*.15,-bh*.95);x.lineTo(sg*bw*.18,-bh*.55);x.stroke()}x.fillStyle=stShade(shirt,.85);x.beginPath();x.roundRect(-bw*.45,-bh*.35,bw*.9,bh*.25,H*.01);x.fill()}
 if(outfit==='idol'){x.fillStyle='#fff59d';for(let i=0;i<5;i++){const a2=-Math.PI/2+i*Math.PI*2/5;x.beginPath();x.arc(cs(a2)*bw*.35,-bh*.5+sn(a2)*bh*.25,H*.007,0,7);x.fill()}}
 if(outfit==='onesie'){x.fillStyle='#fff';x.strokeStyle=ln(shirt);x.lineWidth=Math.max(2,lw*.12);x.beginPath();x.ellipse(0,-bh*.82,bw*.55,bh*.24,0,0,Math.PI);x.fill();x.stroke();x.fillStyle=stShade(shirt,.8);for(const yy of[-.5,-.3,-.1]){x.beginPath();x.arc(0,bh*yy,H*.007,0,7);x.fill()}}
 if(outfit==='pioneer'||outfit==='school'){if(outfit==='pioneer'){x.fillStyle='#e63946';x.strokeStyle='#a4161a';x.lineWidth=Math.max(2,lw*.12);x.beginPath();x.moveTo(-bw*.62,-bh*.98);x.lineTo(bw*.62,-bh*.98);x.lineTo(0,-bh*.72);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(-bw*.05,-bh*.78);x.lineTo(-bw*.3,-bh*.3);x.lineTo(-bw*.05,-bh*.38);x.lineTo(bw*.05,-bh*.78);x.lineTo(bw*.3,-bh*.32);x.lineTo(bw*.08,-bh*.4);x.fill();x.stroke();x.beginPath();x.arc(0,-bh*.76,H*.012,0,7);x.fill();x.stroke()}
  else{x.fillStyle='#3a6ea5';x.strokeStyle='#23476b';x.lineWidth=Math.max(2,lw*.1);x.beginPath();x.moveTo(-bw*.08,-bh*.95);x.lineTo(bw*.08,-bh*.95);x.lineTo(bw*.12,-bh*.35);x.lineTo(0,-bh*.25);x.lineTo(-bw*.12,-bh*.35);x.closePath();x.fill();x.stroke()}
  x.fillStyle='#e9ecef';x.fillRect(bw*.28,-bh*.7,bw*.3,H*.006)}
 if(outfit==='jacket'){x.fillStyle='#fff';x.strokeStyle='#dee2e6';x.lineWidth=Math.max(2,lw*.1);x.beginPath();x.moveTo(-bw*.38,-bh*.99);x.lineTo(bw*.38,-bh*.99);x.lineTo(0,-bh*.35);x.closePath();x.fill();x.stroke();const tc=ch.tie||'#e63946';if(tc!=='#ffffff'){x.fillStyle=tc;x.strokeStyle=ln(tc);x.beginPath();x.moveTo(-bw*.07,-bh*.95);x.lineTo(bw*.07,-bh*.95);x.lineTo(bw*.1,-bh*.5);x.lineTo(0,-bh*.4);x.lineTo(-bw*.1,-bh*.5);x.closePath();x.fill();x.stroke()}x.strokeStyle=ln(shirt);x.lineWidth=Math.max(2,lw*.14);for(const sg of[-1,1]){x.beginPath();x.moveTo(sg*bw*.4,-bh*.98);x.lineTo(sg*bw*.2,-bh*.6);x.lineTo(sg*bw*.05,-bh*.33);x.stroke()}x.fillStyle=stShade(shirt,.75);for(const yy of[-.25,-.08]){x.beginPath();x.arc(bw*.08,bh*yy,H*.008,0,7);x.fill()}x.fillStyle='#fff';x.beginPath();x.moveTo(-bw*.7,-bh*.72);x.lineTo(-bw*.45,-bh*.72);x.lineTo(-bw*.55,-bh*.62);x.closePath();x.fill()}
 if(outfit==='santa'){x.fillStyle='#fff';x.fillRect(-bw*.08,-bh,bw*.16,bh+H*.02);x.beginPath();x.roundRect(-bw*1.0,H*.0,bw*2,H*.03,H*.015);x.fill();x.fillStyle='#2b2b33';x.fillRect(-bw*.95,-bh*.35,bw*1.9,H*.022);x.fillStyle='#ffd166';x.strokeStyle='#e0a100';x.lineWidth=Math.max(2,lw*.08);x.beginPath();x.rect(-H*.018,-bh*.35-H*.004,H*.036,H*.03);x.fill();x.stroke()}
 if(outfit==='fire'){for(const yy of[-.55,-.2]){x.fillStyle='#ffd166';x.fillRect(-bw*.95,bh*yy,bw*1.9,H*.016);x.fillStyle='#dee2e6';x.fillRect(-bw*.95,bh*yy+H*.016,bw*1.9,H*.008)}}
 if(outfit==='vest'){x.fillStyle='#ff9f1c';x.strokeStyle='#c46b00';x.lineWidth=Math.max(2,lw*.1);for(const sg of[-1,1]){x.beginPath();x.moveTo(sg*bw*.15,-bh);x.lineTo(sg*bw*.75,-bh*.95);x.lineTo(sg*bw*.95,H*.02);x.lineTo(sg*bw*.15,H*.02);x.closePath();x.fill();x.stroke()}x.fillStyle='#e9ecef';x.fillRect(-bw*.95,-bh*.45,bw*1.9,H*.012)}
 if(outfit==='jersey'){x.fillStyle='#fff';x.font=`900 ${Math.round(bh*.5)}px system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('10',0,-bh*.45);x.fillRect(-bw*.95,-bh*.98,bw*1.9,H*.008)}
 if(outfit==='paint'){x.fillStyle='#fff';x.strokeStyle='#cfd8dc';x.lineWidth=Math.max(2,lw*.12);x.beginPath();x.roundRect(-bw*.55,-bh*.7,bw*1.1,bh*.75+H*.02,H*.02);x.fill();x.stroke();for(const[dx,dy,c2]of[[-.25,-.5,'#e63946'],[.2,-.35,'#4361ee'],[-.1,-.15,'#2a9d8f'],[.3,-.05,'#ffd166']]){x.fillStyle=c2;x.beginPath();x.arc(bw*dx,bh*dy,H*.012,0,7);x.fill()}}
 if(outfit==='coat'){x.strokeStyle='#cfd8dc';x.lineWidth=Math.max(2,lw*.15);x.beginPath();x.moveTo(0,-bh);x.lineTo(0,H*.03);x.stroke();x.strokeStyle='#37474f';x.lineWidth=Math.max(2,lw*.13);x.beginPath();x.moveTo(-bw*.35,-bh*.92);x.quadraticCurveTo(-bw*.5,-bh*.35,-bw*.05,-bh*.3);x.stroke();x.fillStyle='#90a4ae';x.beginPath();x.arc(-bw*.05,-bh*.3,H*.014,0,7);x.fill();x.fillStyle='#e53935';x.fillRect(bw*.3,-bh*.75,H*.03,H*.01);x.fillRect(bw*.3+H*.01,-bh*.75-H*.01,H*.01,H*.03)}
 if(outfit==='apron'){x.fillStyle='#fff';x.strokeStyle='#cfd8dc';x.lineWidth=Math.max(2,lw*.12);x.beginPath();x.roundRect(-bw*.55,-bh*.7,bw*1.1,bh*.75+H*.02,H*.02);x.fill();x.stroke()}
 if(outfit==='badge'){x.fillStyle='#ffd166';x.beginPath();for(let i=0;i<10;i++){const a2=-Math.PI/2+i*Math.PI/5,rr=i%2?H*.012:H*.026;x.lineTo(bw*.4+cs(a2)*rr,-bh*.7+sn(a2)*rr)}x.closePath();x.fill()}
 if(outfit==='suit'){x.fillStyle='#4cc9f0';x.fillRect(-bw*.3,-bh*.75,bw*.6,H*.05);x.fillStyle='#e63946';x.beginPath();x.arc(bw*.12,-bh*.72+H*.025,H*.01,0,7);x.fill()}
 if(outfit==='dress'){x.fillStyle='rgba(255,255,255,.6)';for(let i=-2;i<=2;i++){x.beginPath();x.arc(i*bw*.4,H*.025,H*.012,0,7);x.fill()}}
 x.fillStyle=stShade(shirt,.85);if(!spc)for(const yy of[-.62,-.3])if(!girl){x.beginPath();x.arc(0,bh*yy,H*.009,0,7);x.fill()}else{x.beginPath();x.arc(0,bh*yy,H*.008,0,7);x.fill()}x.restore();
 /* arms: short soft capsules with round hands */
 /* arms: one soft tapered arm bending at the elbow, a sleeve over the upper arm (none on bare fur), a mitten hand with a thumb */
 for(const A of arms)if(A.front)arm(A);
 /* head */
 const hc=J.head,bw2=p.bow||0,tilt=(p.tilt*.8+(p.nod||0))*DEG*.6;x.save();x.translate(hc[0],hc[1]+(p.nod||0)*H*.002);x.rotate(tilt+(p.headRot||0));x.scale(1/bob,bob*(1-.1*bw2));x.translate(-hc[0],-hc[1]);
 if(photo){stFacePhoto(x,{hc,r:r*.92,p,mk,tilt:0,ol:ln(skin),photo});x.restore();x.restore();return{head:hc,r}}
 const hair=spc?'none':ch.hair||'bangs',hcol=ch.hairCol||'#5a3a2a',acc=ch.acc||'none',hl=ln(hcol);
 /* things behind the head: pigtails, bun, animal ears */
 const ear=(dx,shape)=>{x.save();x.translate(hc[0]+dx*r*.62*(1-.15*ay)+yw*r*.12,hc[1]-r*.78);x.rotate(dx*.35+LG.x*.15-dx*LG.y*.1);x.fillStyle=spc==='panda'?'#2b2b33':spc?(spc==='bunny'?'#fff':skin):shape==='bear'?'#a5754a':shape==='cat'?hcol:'#fff';x.strokeStyle=ln(x.fillStyle);x.lineWidth=Math.max(2,r*.06);x.beginPath();
  if(shape==='bunny')x.ellipse(0,-r*.42,r*.2,r*.55,0,0,7);else if(shape==='bear')x.arc(0,-r*.05,r*.26,0,7);else if(shape==='mouse')x.arc(r*.05,-r*.05,r*.42,0,7);else{x.moveTo(-r*.28,r*.1);x.lineTo(0,-r*.45);x.lineTo(r*.28,r*.1);x.closePath()}x.fill();x.stroke();
  x.fillStyle='#ffb3c6';x.beginPath();if(shape==='bunny')x.ellipse(0,-r*.42,r*.09,r*.38,0,0,7);else if(shape==='bear')x.arc(0,-r*.05,r*.13,0,7);else if(shape==='mouse')x.arc(r*.05,-r*.05,r*.26,0,7);else{x.moveTo(-r*.14,r*.02);x.lineTo(0,-r*.26);x.lineTo(r*.14,r*.02);x.closePath()}x.fill();x.restore()};
 const earK=spc==='tiger'?'cat':spc==='mouse'?'mouse':spc==='cat'||spc==='bunny'||spc==='bear'?spc:spc==='fox'||spc==='pig'?'cat':spc==='panda'?'bear':'';if(earK){ear(-1,earK);ear(1,earK)}
 if(!spc&&(acc==='bunny'||acc==='cat'||acc==='bear')){ear(-1,acc);ear(1,acc)}
 x.fillStyle=hcol;x.strokeStyle=hl;x.lineWidth=Math.max(2,r*.05);
 if(hair==='pigtails')for(const sg of[-1,1]){const sw=-sg*.42+.12*sn(lt*5+sg)-(p.jump||0)*3*sg-LG.x*.6+sg*LG.y*.3;x.save();x.translate(hc[0]+sg*r*.95,hc[1]-r*.12);x.rotate(sw);x.beginPath();x.ellipse(0,r*.42,r*.24,r*.46,0,0,7);x.fill();x.stroke();x.restore()}
 if(hair==='bun'){x.beginPath();x.arc(hc[0],hc[1]-r*1.0,r*.32,0,7);x.fill();x.stroke()}
 if(hair==='long'||hair==='bob'){const lo=hair==='long'?1.15:.62;x.save();x.translate(hc[0],hc[1]);x.transform(1,0,LG.x*.22,1+LG.y*.12,0,0);x.translate(-hc[0],-hc[1]);x.beginPath();x.rect(hc[0]-r*3,hc[1]-r*3,r*6,r*6);x.rect(hc[0]+r*.62,hc[1]+r*.35,-r*1.24,r*3);x.clip('evenodd');
  x.beginPath();x.moveTo(hc[0]-r*1.08,hc[1]);x.bezierCurveTo(hc[0]-r*1.15,hc[1]-r*1.25,hc[0]+r*1.15,hc[1]-r*1.25,hc[0]+r*1.08,hc[1]);x.quadraticCurveTo(hc[0]+r*1.18,hc[1]+r*lo,hc[0]+r*.92,hc[1]+r*(lo+.12));x.lineTo(hc[0]-r*.92,hc[1]+r*(lo+.12));x.quadraticCurveTo(hc[0]-r*1.18,hc[1]+r*lo,hc[0]-r*1.08,hc[1]);x.fill();x.stroke();x.restore()}
 /* chibi head: back hair volume, mochi face, pointed bangs, big glossy eyes */
 const longish=['bangs','pigtails','long','bun','bob'].includes(hair),hasHair=hair!=='none'&&hair!=='bald'&&hair!=='sprout';
 if(hasHair&&hair!=='curly'){x.fillStyle=hcol;x.strokeStyle=hl;x.lineWidth=Math.max(2,r*.05);x.beginPath();if(hair==='long'||hair==='bob')x.ellipse(hc[0],hc[1]-r*.08,r*1.15,r*1.08,0,0,7);else if(longish)x.ellipse(hc[0],hc[1]-r*.18,r*1.12,r*.98,0,0,7);else x.ellipse(hc[0],hc[1]-r*.2,r*1.08,r*.96,0,0,7);x.fill();x.stroke()}
 const g=x.createRadialGradient(hc[0]-r*.3,hc[1]-r*.35,r*.1,hc[0],hc[1],r*1.05);g.addColorStop(0,stShade(skin,1.08));g.addColorStop(1,skin);x.fillStyle=g;x.strokeStyle=ln(skin);x.lineWidth=Math.max(2,r*.05);
 if(!longish&&!spc)for(const sg of[-1,1]){if(ay>.3&&sg===Math.sign(yw))continue;x.beginPath();x.ellipse(hc[0]+sg*r*.97,hc[1]+r*.2,r*.15,r*.19,0,0,7);x.fill();x.stroke()}
 const FE=ST_FACE[age]||ST_FACE.kid,grown=FE.e<.9&&!spc,JW=r*(grown&&!girl?.76:.6),CH=r*(spc?.9:FE.ch),fp=new Path2D();fp.moveTo(hc[0]-r*.98,hc[1]-r*.05);fp.bezierCurveTo(hc[0]-r*1.0,hc[1]-r*1.05,hc[0]+r*1.0,hc[1]-r*1.05,hc[0]+r*.98,hc[1]-r*.05);fp.bezierCurveTo(hc[0]+r*.99,hc[1]+r*.6,hc[0]+JW,hc[1]+CH,hc[0],hc[1]+CH);fp.bezierCurveTo(hc[0]-JW,hc[1]+CH,hc[0]-r*.99,hc[1]+r*.6,hc[0]-r*.98,hc[1]-r*.05);fp.closePath();
 x.fill(fp);x.stroke(fp);
 x.save();x.clip(fp);const sh2=x.createRadialGradient(hc[0]-r*.45,hc[1]-r*.5,r*.6,hc[0]-r*.2,hc[1]-r*.2,r*1.5);sh2.addColorStop(0,'rgba(0,0,0,0)');sh2.addColorStop(1,'rgba(120,60,60,.16)');x.fillStyle=sh2;x.fillRect(hc[0]-r,hc[1]-r,r*2,r*2);x.restore();
 x.save();stYawAt(x,hc[0],hc[0],r,th);if(spc==='panda'){x.fillStyle='#2b2b33';for(const sg of[-1,1]){x.beginPath();x.ellipse(hc[0]+sg*r*.42+look*r*.1,hc[1]+r*.3,r*.28,r*.32,sg*-.5,0,7);x.fill()}}
 if(spc==='dog'||spc==='bear'||spc==='pig'||spc==='fox'||spc==='panda'||spc==='tiger'||spc==='mouse'){x.fillStyle=spc==='pig'?'#ffd6e0':spc==='fox'||spc==='dog'?'#fff6ea':'#f6e3cc';x.beginPath();x.ellipse(hc[0]+look*r*.05,hc[1]+r*.56,r*.36,r*.24,0,0,7);x.fill()}
 x.restore();if(spc==='dog'){x.fillStyle=ch.hairCol||'#b07a48';x.strokeStyle=ln(ch.hairCol||'#b07a48');x.lineWidth=Math.max(2,r*.05);for(const sg of[-1,1]){x.save();x.translate(hc[0]+sg*r*.86,hc[1]-r*.45);x.rotate(sg*(.25+.1*sn(lt*4))-LG.x*.4+sg*LG.y*.3);x.beginPath();x.ellipse(sg*r*.05,r*.38,r*.2,r*.46,0,0,7);x.fill();x.stroke();x.restore()}}
 if(spc==='chick'){x.fillStyle=ch.hairCol||'#ffd43b';x.strokeStyle=ln(x.fillStyle);x.lineWidth=Math.max(2,r*.04);for(const a2 of[-.45,0,.45]){x.save();x.translate(hc[0],hc[1]-r*.82);x.rotate(a2);x.beginPath();x.ellipse(0,-r*.2,r*.09,r*.24,0,0,7);x.fill();x.stroke();x.restore()}}
 if(spc==='tiger'){x.strokeStyle='#3b2a20';x.lineWidth=Math.max(2,r*.06);for(const sg of[-1,1])for(const dy of[0,.14]){x.beginPath();x.moveTo(hc[0]+sg*r*.98,hc[1]+r*(.05+dy));x.lineTo(hc[0]+sg*r*.72,hc[1]+r*(.1+dy));x.stroke()}}
 if(spc==='cat'||spc==='tiger'){x.strokeStyle=spc==='tiger'?'#3b2a20':ch.hairCol||stShade(skin,.8);x.lineWidth=Math.max(2,r*.06);for(const i2 of[-1,0,1]){x.beginPath();x.moveTo(hc[0]+i2*r*.16,hc[1]-r*.8+Math.abs(i2)*r*.05);x.lineTo(hc[0]+i2*r*.13,hc[1]-r*.52+Math.abs(i2)*r*.05);x.stroke()}}
 /* front hair (slides toward the face side when turned) */
 x.save();if(th){x.translate(hc[0]+r*sn(th)*.35,0);x.scale(1-.08*ay,1);x.translate(-hc[0],0)}
 x.fillStyle=hcol;x.strokeStyle=hl;x.lineWidth=Math.max(2,r*.05);
 if(!hasHair){if(hair==='bald'&&age==='elder')stFringe(x,hc,r,hcol,hl)}else if(hair==='curly'){for(let k=0;k<11;k++){const a=Math.PI*(.95+k/10*1.1);x.beginPath();x.arc(hc[0]+cs(a)*r*.9,hc[1]+sn(a)*r*.84-r*.08,r*.28,0,7);x.fill();x.stroke()}x.beginPath();x.ellipse(hc[0],hc[1]-r*.55,r*.85,r*.4,0,0,7);x.fill()}
 else{if(hair==='spiky')for(const[a,l]of[[-.55,.5],[-.15,.6],[.25,.55],[.6,.42]]){const bx=hc[0]+sn(a)*r*.85,by=hc[1]-r*.15-cs(a)*r*.85;x.beginPath();x.moveTo(bx-cs(a)*r*.25,by-sn(a)*r*.25);x.lineTo(bx+sn(a)*r*l,by-cs(a)*r*l);x.lineTo(bx+cs(a)*r*.25,by+sn(a)*r*.25);x.closePath();x.fill();x.stroke()}
  const L0=hc[0]-r*1.04,R0=hc[0]+r*1.04,sy=hc[1]+r*(longish?.3:.02),fh=new Path2D();fh.moveTo(L0,sy);fh.bezierCurveTo(L0-r*.05,hc[1]-r*1.22,R0+r*.05,hc[1]-r*1.22,R0,sy);
  const n=longish?7:6,base=hc[1]-r*(longish?.12:.24),tips=[];for(let k=0;k<=n;k++){const t=k/n,xx=hc[0]+r*(.96-1.92*t),dy=sn(t*Math.PI)*r*.07+(k%2?-r*.05:0)+(Math.abs(t-.5)>.4?r*.12:0);tips.push([xx,base+dy])}
  for(let k=0;k<tips.length;k++){const[tx,ty2]=tips[k];if(!k){fh.quadraticCurveTo(R0-r*.02,(sy+ty2)/2,tx,ty2);continue}const[ox,oy]=tips[k-1],mx2=(ox+tx)/2,ny=hc[1]-r*.52+Math.abs(mx2-hc[0])*.3,sw=(hc[0]-mx2)*.12;fh.quadraticCurveTo(ox+sw-r*.03,oy-r*.14,mx2,ny);fh.quadraticCurveTo(tx+sw+r*.05,ty2-r*.2,tx,ty2)}
  fh.quadraticCurveTo(L0+r*.02,(sy+tips[n][1])/2,L0,sy);fh.closePath();x.fill(fh);x.stroke(fh);
  x.save();x.clip(fh);x.fillStyle='rgba(0,0,0,.12)';x.beginPath();x.ellipse(hc[0]+r*.35,hc[1]-r*.2,r*.9,r*.35,0,0,7);x.fill();x.restore()}
 if(hair==='sprout'){x.strokeStyle=hcol;x.lineWidth=r*.07;x.beginPath();x.moveTo(hc[0],hc[1]-r*.86);x.bezierCurveTo(hc[0]-r*.06,hc[1]-r*1.28,hc[0]+r*.32,hc[1]-r*1.24,hc[0]+r*.2,hc[1]-r*1.04);x.stroke();x.fillStyle=stShade(skin,.96);x.globalAlpha=.25;x.fillStyle=hcol;x.beginPath();x.ellipse(hc[0],hc[1]-r*.62,r*.6,r*.22,0,0,7);x.fill();x.globalAlpha=1}
 if(hair==='tuft'){x.beginPath();x.moveTo(hc[0]-r*.05,hc[1]-r*.95);x.quadraticCurveTo(hc[0]+r*.05,hc[1]-r*1.45,hc[0]+r*.38,hc[1]-r*1.3);x.quadraticCurveTo(hc[0]+r*.12,hc[1]-r*1.2,hc[0]+r*.12,hc[1]-r*.95);x.fill();x.stroke()}
 if(hasHair){x.fillStyle='rgba(255,255,255,.4)';x.beginPath();x.arc(hc[0],hc[1]-r*.1,r*.88,Math.PI*1.2,Math.PI*1.45);x.arc(hc[0]+r*.06,hc[1]-r*.02,r*.86,Math.PI*1.43,Math.PI*1.22,true);x.closePath();x.fill();x.beginPath();x.arc(hc[0],hc[1]-r*.1,r*.88,Math.PI*1.52,Math.PI*1.6);x.arc(hc[0]+r*.04,hc[1]-r*.04,r*.86,Math.PI*1.59,Math.PI*1.53,true);x.closePath();x.fill()}
 if(['bangs','pigtails','long','bun','bob'].includes(hair)){x.fillStyle=hcol;x.strokeStyle=hl;x.lineWidth=Math.max(2,r*.04);for(const sg of[-1,1]){const lo=hair==='long'||hair==='bob'?.78:.62;x.beginPath();x.moveTo(hc[0]+sg*r*.95,hc[1]-r*.35);x.quadraticCurveTo(hc[0]+sg*r*1.08,hc[1]+r*.2,hc[0]+sg*r*.9,hc[1]+r*lo);x.quadraticCurveTo(hc[0]+sg*r*.8,hc[1]+r*.25,hc[0]+sg*r*.7,hc[1]-r*.25);x.closePath();x.fill();x.stroke()}}
 x.restore();
 /* eyes: big glossy irises, pupils, three sparkles, thick upper lash */
 const eyeC=ch.eyeCol||(spc==='cat'?'#3fae6b':spc==='tiger'?'#e09f00':spc==='chick'?'#2a1c24':spc?'#7a5230':girl?'#9b5de5':'#3a86ff'),ex=look*r*.1,FS=spc?ST_FACE.kid:FE,ey=r*FS.ey,ew=r*.2*FS.e,eh=r*.25*FS.e*(grown?.9:1);for(const sg of[-1,1]){const ecx=hc[0]+sg*r*FS.sp+ex,ecy=hc[1]+ey;x.save();if(th){x.clip(fp);stYawAt(x,ecx,hc[0],r,th)}x.strokeStyle='#2a1c24';x.lineWidth=Math.max(2.5,r*.065);
  if(blink||p.eyes==='closed'){x.beginPath();x.arc(ecx,ecy-eh*.2,ew*.9,.3,Math.PI-.3);x.stroke()}
  else if(p.eyes==='happy'){x.beginPath();x.arc(ecx,ecy+eh*.3,ew*.95,Math.PI*1.12,Math.PI*1.88);x.stroke()}
  else{const k=p.eyes==='wide'?1.15:1,yo=(p.eyes==='up'?-eh*.2:0)+gzY*eh*.16/* looking down at the duck, up at the sun */,cy2=ecy+yo;x.fillStyle='#2a1c24';x.beginPath();x.ellipse(ecx,cy2,ew*k,eh*k,0,0,7);x.fill();
   const gg=x.createLinearGradient(0,cy2-eh,0,cy2+eh);gg.addColorStop(0,'#24142e');gg.addColorStop(.55,stShade(eyeC,.8));gg.addColorStop(1,stShade(eyeC,1.35));x.fillStyle=gg;x.beginPath();x.ellipse(ecx,cy2,ew*k*.84,eh*k*.87,0,0,7);x.fill();
   x.fillStyle='rgba(20,10,30,.85)';x.beginPath();x.ellipse(ecx,cy2+eh*.05,ew*.4,eh*.46,0,0,7);x.fill();
   x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(ecx,cy2+eh*.6,ew*.5,eh*.18,0,0,7);x.fill();
   x.fillStyle='#fff';x.beginPath();x.ellipse(ecx-ew*.3,cy2-eh*.36,ew*(grown?.26:.36),eh*(grown?.2:.27),-.3,0,7);x.fill();x.beginPath();x.arc(ecx+ew*.36,cy2+eh*.32,ew*.15,0,7);x.fill();if(!grown){x.beginPath();x.arc(ecx+ew*.1,cy2-eh*.02,ew*.07,0,7);x.fill()}
   x.strokeStyle='#24141c';x.lineWidth=Math.max(2.5,r*.085*Math.sqrt(FS.e));x.beginPath();x.ellipse(ecx,cy2,ew*k*1.04,eh*k*1.03,0,Math.PI*1.05,Math.PI*1.95);x.stroke();
   x.lineWidth=Math.max(2,r*.055);if(girl||!grown){x.beginPath();x.moveTo(ecx+sg*ew*k*.98,cy2-eh*.4);x.quadraticCurveTo(ecx+sg*ew*1.3,cy2-eh*.55,ecx+sg*ew*(girl?1.5:1.3),cy2-eh*(girl?.95:.75));x.stroke()}
   if(girl){x.beginPath();x.moveTo(ecx+sg*ew*.8,cy2-eh*.7);x.lineTo(ecx+sg*ew*1.15,cy2-eh*1.05);x.stroke()}
   if(age==='elder'&&!spc)stLid(x,ecx,cy2,ew*k,eh*k,skin,r);x.lineWidth=Math.max(1.5,r*.03);x.beginPath();x.moveTo(ecx+sg*ew*.55,cy2+eh*k*1.02);x.lineTo(ecx+sg*ew*.75,cy2+eh*k*1.1);x.stroke()}
  const b=p.eyes==='angry'?1:p.eyes==='sad'?-1:0;if(b||p.brow>0||grown){x.strokeStyle=hl;x.lineWidth=Math.max(2,r*(grown?(girl?.042:.068):.055));const yy=ecy-(grown?eh*1.25+r*.1:eh*1.45)-(p.brow>0&&!b?eh*.2:0),bw3=Math.max(ew*.8,r*.15);x.beginPath();x.moveTo(ecx-bw3,yy+(b*sg>0?eh*.4:0));x.quadraticCurveTo(ecx,yy-(b?0:r*.04),ecx+bw3,yy+(b*sg<0?eh*.4:0));x.stroke()}x.restore()}
 /* cheeks, tiny nose, mouth */
 x.save();if(th)x.clip(fp);const cX=dx=>hc[0]+(th?stYawX(dx,r,th).x:dx); x.fillStyle=`rgba(255,120,150,${spc?.42:FE.blush})`;for(const sg of[-1,1]){x.beginPath();x.ellipse(cX(sg*r*.64),hc[1]+r*.58,r*(grown?.13:.17),r*(grown?.075:.1),0,0,7);x.fill()}x.strokeStyle='rgba(230,80,120,.55)';x.lineWidth=Math.max(1.2,r*.022);if(!grown)for(const sg of[-1,1])for(let i=-1;i<=1;i++){const bx=cX(sg*r*.64)+i*r*.07;x.beginPath();x.moveTo(bx+r*.03,hc[1]+r*.53);x.lineTo(bx-r*.02,hc[1]+r*.63);x.stroke()}
 if(age==='elder'&&!spc)stWrinkles(x,hc,r,FE,ex,cX,skin,!hasHair,acc==='glasses');
 x.restore();x.save();stYawAt(x,hc[0],hc[0],r,th);if(spc){x.fillStyle=spc==='pig'?'#f07a98':spc==='cat'||spc==='bunny'||spc==='tiger'||spc==='mouse'?'#ff8fa3':'#3b2a33';x.beginPath();if(spc==='pig'){x.ellipse(hc[0]+ex*.5,hc[1]+r*.52,r*.16,r*.11,0,0,7);x.fill();x.fillStyle='#c94f6d';x.beginPath();x.ellipse(hc[0]+ex*.5-r*.06,hc[1]+r*.52,r*.03,r*.045,0,0,7);x.ellipse(hc[0]+ex*.5+r*.06,hc[1]+r*.52,r*.03,r*.045,0,0,7)}else if(spc==='chick'){x.fillStyle='#ff9f1c';x.moveTo(hc[0]+ex*.5-r*.13,hc[1]+r*.45);x.lineTo(hc[0]+ex*.5+r*.13,hc[1]+r*.45);x.lineTo(hc[0]+ex*.5,hc[1]+r*.6);x.closePath()}else x.ellipse(hc[0]+ex*.5,hc[1]+r*.5,r*.07,r*.05,0,0,7);x.fill();
  if(spc==='cat'||spc==='fox'||spc==='tiger'||spc==='mouse'){x.strokeStyle='rgba(60,40,40,.6)';x.lineWidth=Math.max(1.5,r*.025);for(const sg of[-1,1])for(const dy of[-.04,.06]){x.beginPath();x.moveTo(hc[0]+sg*r*.42,hc[1]+r*(.58+dy));x.lineTo(hc[0]+sg*r*.95,hc[1]+r*(.54+dy*1.8));x.stroke()}}}
 else if(grown){x.strokeStyle=stShade(skin,.66);x.lineWidth=Math.max(1.5,r*.035);x.beginPath();x.moveTo(hc[0]+ex*.5+r*.015,hc[1]+r*.34);x.quadraticCurveTo(hc[0]+ex*.5+r*.08,hc[1]+r*.49,hc[0]+ex*.5-r*.03,hc[1]+r*.5);x.stroke()}else{x.fillStyle=stShade(skin,.82);x.beginPath();x.ellipse(hc[0]+ex*.5,hc[1]+r*.48,r*.03,r*.022,0,0,7);x.fill()}
 if(ch.beard){const bc=ch.hairCol||'#eee';x.fillStyle=bc;x.strokeStyle=stShade(bc,.8);x.lineWidth=Math.max(2,r*.035);const bp=[[-.72,.45,.24],[-.55,.75,.28],[-.28,.95,.3],[0,1.02,.3],[.28,.95,.3],[.55,.75,.28],[.72,.45,.24]];for(const[dx,dy,rr]of bp){x.beginPath();x.arc(hc[0]+dx*r,hc[1]+dy*r,rr*r,0,7);x.fill();x.stroke()}for(const[dx,dy,rr]of bp){x.beginPath();x.arc(hc[0]+dx*r,hc[1]+dy*r,rr*r*.86,0,7);x.fill()}for(const sg of[-1,1]){x.beginPath();x.ellipse(hc[0]+sg*r*.16,hc[1]+r*.56,r*.18,r*.09,sg*.25,0,7);x.fill();x.stroke()}}
 const mx=hc[0]+ex*.5,my=hc[1]+r*(spc==='chick'?.68:spc?.6:.64);x.strokeStyle='#7a3b45';x.lineWidth=Math.max(2,r*.05);
 if(mk>.08||p.mouth==='o'||p.mouth==='open'){const oh=p.mouth==='o'?r*.13:r*(.05+.16*Math.max(mk,p.mouth==='open'?.6:0)),ow=p.mouth==='o'?r*.1:r*.15;x.fillStyle='#b03a4e';x.beginPath();x.ellipse(mx,my+oh*.3,ow,oh,0,0,7);x.fill();x.fillStyle='#ff8fa3';x.beginPath();x.ellipse(mx,my+oh*.75,ow*.62,oh*.42,0,0,7);x.fill()}
 else if(p.mouth==='frown'){x.beginPath();x.arc(mx,my+r*.12,r*.1,Math.PI+.6,-.6);x.stroke()}
 else if(p.mouth==='flat'){x.beginPath();x.moveTo(mx-r*.08,my+r*.02);x.lineTo(mx+r*.08,my+r*.02);x.stroke()}
 else{if(spc==='bunny'){x.fillStyle='#fff';x.strokeStyle='#c9a';x.lineWidth=Math.max(1.5,r*.02);x.fillRect(mx-r*.07,my,r*.14,r*.1);x.strokeRect(mx-r*.07,my,r*.14,r*.1)}x.strokeStyle='#7a3b45';x.lineWidth=Math.max(2,r*.05);x.beginPath();if(grown){if(girl)x.strokeStyle='#b4485e';x.moveTo(mx-r*.15,my);x.quadraticCurveTo(mx,my+r*.11,mx+r*.15,my)}else{x.moveTo(mx-r*.13,my-r*.01);x.quadraticCurveTo(mx-r*.065,my+r*.08,mx,my);x.quadraticCurveTo(mx+r*.065,my+r*.08,mx+r*.13,my-r*.01)}x.stroke();if(grown&&girl){x.fillStyle='rgba(214,90,120,.35)';x.beginPath();x.ellipse(mx,my+r*.075,r*.07,r*.025,0,0,7);x.fill()}}
 x.restore();
 /* hands in front of the face (an arm is otherwise drawn behind the big head): both over the eyes for peekaboo
    (p.peek), one flat at the brow to look for someone (p.shade, its sign the side); the forearm rises from below the chin */
 {const fh=(sg,tx,ty,amt,point=false,curl=.15)=>{const s2=sg<0?'L':'R',e0=J['e'+s2],h0=J['h'+s2],hx=h0[0]+(tx-h0[0])*amt,hy=h0[1]+(ty-h0[1])*amt;
   /* the forearm drawn again, over the face, from the arm's own elbow to the hand */
   const e=stSoftLimb(x,e0,[(e0[0]+hx)/2,(e0[1]+hy)/2],[hx,hy],lw*.64,lw*.62,skin,ln(skin));stMitten(x,e.end,e.ang,lw*.8,skin,ln(skin),sg,point,curl)};
  if(!spc&&p.peek>.02)for(const sg of[-1,1])fh(sg,hc[0]+sg*r*FS.sp*.95+ex,hc[1]+ey+r*.04,p.peek);
  if(!spc&&p.shade&&Math.abs(p.shade)>.02){const sg=Math.sign(p.shade);fh(sg,hc[0]+sg*r*.62+ex,hc[1]-r*.02,Math.abs(p.shade))}
  const F2=p.fhand;if(!spc&&F2&&F2.k>.02){const sg=F2.sd,mxx=hc[0]+ex*.5,myy=hc[1]+r*.64;
   if(F2.at==='shh')fh(sg,mxx+sg*r*.03,myy+r*.3,F2.k,true);else if(F2.at==='quack')fh(sg,mxx+sg*r*.26,myy+r*.18,F2.k,false,F2.curl);else fh(sg,hc[0]+sg*r*.6,hc[1]+r*.92,F2.k,false,F2.curl)}}
 /* accessories on top */
 if(acc==='bow'){const bx=hc[0]+r*.62,by=hc[1]-r*.72;x.save();x.translate(bx,by);x.rotate(LG.x*.3);x.scale(1,1-.15*Math.abs(LG.y));x.translate(-bx,-by);x.fillStyle='#ff5c8a';x.strokeStyle=ln('#ff5c8a');x.lineWidth=Math.max(2,r*.04);x.beginPath();x.ellipse(bx-r*.2,by,r*.22,r*.15,-.3,0,7);x.ellipse(bx+r*.2,by,r*.22,r*.15,.3,0,7);x.fill();x.stroke();x.beginPath();x.arc(bx,by,r*.08,0,7);x.fill();x.stroke();x.restore()}
 if(hair==='pigtails')for(const sg of[-1,1]){x.fillStyle='#ffd166';x.beginPath();x.arc(hc[0]+sg*r*.86,hc[1]-r*.2,r*.08,0,7);x.fill()}
 if(acc==='cap'){x.fillStyle=shirt;x.strokeStyle=ln(shirt);x.lineWidth=Math.max(2,r*.05);x.beginPath();x.ellipse(hc[0],hc[1]-r*.42,r*.98,r*.62,0,Math.PI,0);x.closePath();x.fill();x.stroke();x.beginPath();x.ellipse(hc[0]+((ay>.3?yw:look)>=0?r*.5:-r*.5),hc[1]-r*.42,r*.62,r*.12,0,0,7);x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(hc[0],hc[1]-r*1.02,r*.08,0,7);x.fill()}
 if(acc==='crown'||acc==='tiara'){const cy=hc[1]-r*(acc==='crown'?.92:.8),cw=r*(acc==='crown'?.55:.42);x.fillStyle='#ffd166';x.strokeStyle='#e0a100';x.lineWidth=Math.max(2,r*.04);x.beginPath();x.moveTo(hc[0]-cw,cy);for(let i=0;i<=4;i++){x.lineTo(hc[0]-cw+i*cw/2,cy-(i%2?r*.12:r*.3))}x.lineTo(hc[0]+cw,cy);x.lineTo(hc[0]+cw,cy+r*.1);x.lineTo(hc[0]-cw,cy+r*.1);x.closePath();x.fill();x.stroke();x.fillStyle='#ff5c8a';x.beginPath();x.arc(hc[0],cy-r*.08,r*.06,0,7);x.fill()}
 if(acc==='mask'){x.fillStyle='#e63946';x.beginPath();x.ellipse(hc[0]+ex,hc[1]+ey,r*.75,r*.2,0,0,7);x.fill();x.fillStyle='#fff';for(const sg of[-1,1]){x.beginPath();x.ellipse(hc[0]+sg*r*.42+ex,hc[1]+ey,r*.13,r*.13,0,0,7);x.fill();x.fillStyle='#3b2a33';x.beginPath();x.arc(hc[0]+sg*r*.42+ex+look*r*.03,hc[1]+ey,r*.06,0,7);x.fill();x.fillStyle='#fff'}}
 if(acc==='chefhat'){x.fillStyle='#fff';x.strokeStyle='#cfd8dc';x.lineWidth=Math.max(2,r*.04);x.fillRect(hc[0]-r*.55,hc[1]-r*1.05,r*1.1,r*.3);x.strokeRect(hc[0]-r*.55,hc[1]-r*1.05,r*1.1,r*.3);for(const[dx,dy,rr]of[[-.35,-1.2,.32],[0,-1.38,.38],[.35,-1.2,.32]]){x.beginPath();x.arc(hc[0]+dx*r,hc[1]+dy*r,rr*r,0,7);x.fill();x.stroke()}}
 if(acc==='policecap'){x.fillStyle='#2b3a55';x.strokeStyle='#1b2638';x.lineWidth=Math.max(2,r*.04);x.beginPath();x.ellipse(hc[0],hc[1]-r*.62,r*1.0,r*.42,0,Math.PI,0);x.closePath();x.fill();x.stroke();x.fillStyle='#1b2638';x.beginPath();x.ellipse(hc[0],hc[1]-r*.6,r*.95,r*.12,0,0,7);x.fill();x.fillStyle='#ffd166';x.beginPath();x.arc(hc[0],hc[1]-r*.85,r*.11,0,7);x.fill()}
 if(acc==='headband'){x.fillStyle='#e63946';x.fillRect(hc[0]-r*.98,hc[1]-r*.48,r*1.96,r*.2);x.strokeStyle='#e63946';x.lineWidth=r*.08;x.beginPath();x.moveTo(hc[0]+r*.95,hc[1]-r*.4);x.quadraticCurveTo(hc[0]+r*1.3,hc[1]-r*.3+r*.1*sn(lt*6),hc[0]+r*1.45,hc[1]-r*.15);x.stroke();x.fillStyle='#cfd8dc';x.beginPath();x.arc(hc[0],hc[1]-r*.38,r*.07,0,7);x.fill()}
 if(acc==='headphones'){x.strokeStyle='#2b2b33';x.lineWidth=r*.09;x.beginPath();x.arc(hc[0],hc[1]-r*.05,r*1.05,Math.PI*1.1,Math.PI*1.9);x.stroke();x.fillStyle='#ff5c8a';x.strokeStyle='#2b2b33';x.lineWidth=Math.max(2,r*.04);for(const sg of[-1,1]){x.beginPath();x.ellipse(hc[0]+sg*r*1.0,hc[1]+r*.05,r*.17,r*.25,0,0,7);x.fill();x.stroke()}}
 if(acc==='starclips'){for(const[dx,dy,s2]of[[.62,-.62,.13],[-.68,-.55,.1]]){const cx2=hc[0]+dx*r,cy2=hc[1]+dy*r;x.fillStyle='#ffd166';x.beginPath();for(let i=0;i<10;i++){const a2=-Math.PI/2+i*Math.PI/5,rr=i%2?s2*r*.45:s2*r;x.lineTo(cx2+cs(a2)*rr,cy2+sn(a2)*rr)}x.closePath();x.fill()}x.strokeStyle='#3b2a33';x.lineWidth=Math.max(1.5,r*.03);x.beginPath();x.moveTo(hc[0]+r*.95,hc[1]+r*.1);x.quadraticCurveTo(hc[0]+r*.8,hc[1]+r*.55,hc[0]+r*.35,hc[1]+r*.6);x.stroke();x.fillStyle='#3b2a33';x.beginPath();x.arc(hc[0]+r*.33,hc[1]+r*.6,r*.05,0,7);x.fill()}
 if(acc==='flower'){const fx2=hc[0]-r*.7,fy2=hc[1]-r*.6;for(let i=0;i<5;i++){const a2=i*Math.PI*2/5;x.fillStyle='#ffd166';x.beginPath();x.arc(fx2+cs(a2)*r*.1,fy2+sn(a2)*r*.1,r*.08,0,7);x.fill()}x.fillStyle='#e63946';x.beginPath();x.arc(fx2,fy2,r*.06,0,7);x.fill()}
 if(acc==='pacifier'){x.save();stYawAt(x,hc[0],hc[0],r,th);const pc='#7ec8ff';x.fillStyle=pc;x.strokeStyle=ln(pc);x.lineWidth=Math.max(2,r*.035);x.beginPath();x.ellipse(mx,my+r*.02,r*.2,r*.1,0,0,7);x.fill();x.stroke();x.strokeStyle='#ffd166';x.lineWidth=Math.max(2,r*.045);x.beginPath();x.arc(mx,my+r*.14,r*.09,0,7);x.stroke();x.restore()}
 if(acc==='bonnet'){const bc=stShade(shirt,1.02);x.fillStyle=bc;x.strokeStyle=ln(bc);x.lineWidth=Math.max(2,r*.045);x.beginPath();x.arc(hc[0],hc[1]-r*.02,r*1.14,Math.PI*.88,Math.PI*2.12);x.arc(hc[0],hc[1]+r*.02,r*.88,Math.PI*2.06,Math.PI*.94,true);x.closePath();x.fill();x.stroke();x.fillStyle='#fff';for(let i=0;i<=10;i++){const a2=Math.PI*(.96+i*.108);x.beginPath();x.arc(hc[0]+cs(a2)*r*.9,hc[1]+r*.02+sn(a2)*r*.9,r*.07,0,7);x.fill()}x.fillStyle=bc;x.beginPath();x.ellipse(hc[0]+r*.95,hc[1]+r*.75,r*.12,r*.08,.4,0,7);x.ellipse(hc[0]+r*.78,hc[1]+r*.82,r*.12,r*.08,-.4,0,7);x.fill()}
 if(acc==='nonla'){x.fillStyle='#f1d8a0';x.strokeStyle='#b08850';x.lineWidth=Math.max(2,r*.04);x.beginPath();x.moveTo(hc[0],hc[1]-r*1.85);x.lineTo(hc[0]+r*1.5,hc[1]-r*.52);x.quadraticCurveTo(hc[0],hc[1]-r*.3,hc[0]-r*1.5,hc[1]-r*.52);x.closePath();x.fill();x.stroke();x.lineWidth=Math.max(1.2,r*.02);for(const k2 of[.35,.6,.82]){x.beginPath();x.moveTo(hc[0]-r*1.5*k2,hc[1]-r*1.85+r*1.33*k2);x.quadraticCurveTo(hc[0],hc[1]-r*1.85+r*1.5*k2,hc[0]+r*1.5*k2,hc[1]-r*1.85+r*1.33*k2);x.stroke()}x.strokeStyle='#e63946';x.lineWidth=Math.max(1.5,r*.03);x.beginPath();x.moveTo(hc[0]-r*1.0,hc[1]-r*.45);x.bezierCurveTo(hc[0]-r*1.03,hc[1]+r*.65,hc[0]-r*.6,hc[1]+r*.97,hc[0],hc[1]+r*.97);x.bezierCurveTo(hc[0]+r*.6,hc[1]+r*.97,hc[0]+r*1.03,hc[1]+r*.65,hc[0]+r*1.0,hc[1]-r*.45);x.stroke()}
 if(acc==='santahat'){x.fillStyle='#d62828';x.strokeStyle='#9d0208';x.lineWidth=Math.max(2,r*.045);x.beginPath();x.moveTo(hc[0]-r*1.0,hc[1]-r*.5);x.quadraticCurveTo(hc[0]-r*.4,hc[1]-r*1.7,hc[0]+r*.95,hc[1]-r*1.35+r*.05*sn(lt*3));x.quadraticCurveTo(hc[0]+r*.5,hc[1]-r*1.1,hc[0]+r*1.0,hc[1]-r*.5);x.closePath();x.fill();x.stroke();x.fillStyle='#fff';x.strokeStyle='#dee2e6';x.beginPath();x.roundRect(hc[0]-r*1.1,hc[1]-r*.68,r*2.2,r*.3,r*.15);x.fill();x.stroke();x.beginPath();x.arc(hc[0]+r*.98,hc[1]-r*1.32+r*.05*sn(lt*3),r*.16,0,7);x.fill();x.stroke()}
 if(acc==='firehat'||acc==='hardhat'){const hcl=acc==='firehat'?'#d62828':'#ffd166',hk=ln(hcl);x.fillStyle=hcl;x.strokeStyle=hk;x.lineWidth=Math.max(2,r*.045);x.beginPath();x.ellipse(hc[0],hc[1]-r*.48,r*1.2,r*.18,0,0,7);x.fill();x.stroke();x.beginPath();x.arc(hc[0],hc[1]-r*.5,r*.98,Math.PI,0);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(hc[0],hc[1]-r*1.48);x.lineTo(hc[0],hc[1]-r*.55);x.stroke();if(acc==='firehat'){x.fillStyle='#ffd166';x.beginPath();x.moveTo(hc[0],hc[1]-r*1.25);x.lineTo(hc[0]+r*.22,hc[1]-r*1.0);x.lineTo(hc[0],hc[1]-r*.72);x.lineTo(hc[0]-r*.22,hc[1]-r*1.0);x.closePath();x.fill()}}
 if(acc==='beret'){x.fillStyle='#e63946';x.strokeStyle='#a4161a';x.lineWidth=Math.max(2,r*.045);x.beginPath();x.ellipse(hc[0]-r*.15,hc[1]-r*.85,r*.95,r*.38,-.18,0,7);x.fill();x.stroke();x.beginPath();x.moveTo(hc[0]-r*.1,hc[1]-r*1.2);x.lineTo(hc[0]-r*.05,hc[1]-r*1.38);x.stroke()}
 if(acc==='gradcap'){x.fillStyle='#2b2d42';x.strokeStyle='#14151f';x.lineWidth=Math.max(2,r*.04);x.beginPath();x.ellipse(hc[0],hc[1]-r*.78,r*.62,r*.3,0,0,Math.PI,true);x.lineTo(hc[0]+r*.62,hc[1]-r*.6);x.ellipse(hc[0],hc[1]-r*.6,r*.62,r*.2,0,0,Math.PI);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(hc[0],hc[1]-r*1.32);x.lineTo(hc[0]+r*1.15,hc[1]-r*1.02);x.lineTo(hc[0],hc[1]-r*.72);x.lineTo(hc[0]-r*1.15,hc[1]-r*1.02);x.closePath();x.fill();x.stroke();x.strokeStyle='#ffd166';x.lineWidth=Math.max(2,r*.04);x.beginPath();x.moveTo(hc[0],hc[1]-r*1.02);x.lineTo(hc[0]+r*.85,hc[1]-r*.95);x.lineTo(hc[0]+r*.9,hc[1]-r*.55+r*.04*sn(lt*4));x.stroke();x.fillStyle='#ffd166';x.beginPath();x.arc(hc[0]+r*.9,hc[1]-r*.5+r*.04*sn(lt*4),r*.07,0,7);x.fill()}
 if(acc==='nursecap'){x.fillStyle='#fff';x.strokeStyle='#cfd8dc';x.lineWidth=Math.max(2,r*.04);x.beginPath();x.moveTo(hc[0]-r*.55,hc[1]-r*.78);x.lineTo(hc[0]-r*.42,hc[1]-r*1.22);x.lineTo(hc[0]+r*.42,hc[1]-r*1.22);x.lineTo(hc[0]+r*.55,hc[1]-r*.78);x.closePath();x.fill();x.stroke();x.fillStyle='#e63946';x.fillRect(hc[0]-r*.05,hc[1]-r*1.12,r*.1,r*.26);x.fillRect(hc[0]-r*.13,hc[1]-r*1.04,r*.26,r*.1)}
 if(acc==='glasses'){x.strokeStyle='#3b2a33';x.lineWidth=Math.max(2,r*.04);const gx=dx=>hc[0]+(th?stYawX(dx,r,th).x:dx)+ex;const gs=r*(spc?.42:FE.sp+.03),gr=r*(spc?.27:.27-.04*(1-FE.e));for(const sg of[-1,1]){const q=th?stYawX(sg*gs,r,th).k:1;x.beginPath();x.ellipse(gx(sg*gs),hc[1]+ey,gr*q,gr,0,0,7);x.stroke()}x.beginPath();x.moveTo(gx(-(gs-gr)),hc[1]+ey);x.lineTo(gx(gs-gr),hc[1]+ey);x.stroke()}
 if(acc==='helmet'){x.strokeStyle='rgba(180,200,220,.95)';x.lineWidth=Math.max(3,r*.09);x.fillStyle='rgba(190,230,255,.22)';x.beginPath();x.arc(hc[0],hc[1]-r*.05,r*1.32,0,7);x.fill();x.stroke();x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(hc[0]-r*.6,hc[1]-r*.65,r*.22,r*.1,-.6,0,7);x.fill()}
 x.restore();stHeld(x,{p,hand:J.hR,elbow:J.eR,hc,r,H,lw,skin:paw,ol:ln(paw)});x.restore();return{head:hc,r,hold:{shL:J.shL,shR:J.shR,eL:J.eL,hL:J.hL,eR:J.eR,hR:J.hR,lw,skin:paw}}}
function stStick(x,o){const{cx,gy,H,pose:p,ch,boil,look,mk,blink,seed,photo}=o,lw=H*.032,amp=H*.006,r=H*.11,J=stJoints(cx,gy,H,p,r);x.save();x.lineCap='round';x.lineJoin='round';x.strokeStyle='#1d1d22';x.lineWidth=lw;
 if(p.seat){x.save();x.strokeStyle='#6b5b4b';x.lineWidth=lw*.8;const sy=J.hip[1]+H*.015,sw=H*.17;stWob(x,[[J.hip[0]-sw/2,sy],[J.hip[0]+sw/2,sy]],seed+71,amp);x.stroke();stSeg(x,[J.hip[0]-sw*.4,sy],[J.hip[0]-sw*.45,gy],seed+72,amp);stSeg(x,[J.hip[0]+sw*.4,sy],[J.hip[0]+sw*.45,gy],seed+73,amp);x.restore()}
 const s0=seed*31+boil*7,neck=[J.head[0]-(J.head[0]-J.chest[0])*.45,J.head[1]-(J.head[1]-J.chest[1])*.45];stSeg(x,J.hip,J.kL,s0+1,amp);stSeg(x,J.kL,J.fL,s0+2,amp);stSeg(x,J.hip,J.kR,s0+3,amp);stSeg(x,J.kR,J.fR,s0+4,amp);stSeg(x,J.hip,J.chest,s0+5,amp);stSeg(x,J.chest,neck,s0+6,amp);
 stSeg(x,J.sh,J.eL,s0+7,amp);stSeg(x,J.eL,J.hL,s0+8,amp);stSeg(x,J.sh,J.eR,s0+9,amp);stSeg(x,J.eR,J.hR,s0+10,amp);const hc=J.head;
 if(photo){stFacePhoto(x,{hc,r:r*1.05,p,mk,tilt:p.tilt*.8+(p.nod||0),ol:'#1d1d22',photo});x.restore();return{head:hc,r}}
 x.fillStyle='#fffdf8';const hp=[];for(let k=0;k<=18;k++){const a=k/18*Math.PI*2;hp.push([hc[0]+cs(a)*r,hc[1]+sn(a)*r*1.04])}stWob(x,hp,s0+11,amp*.8,true);x.fill();x.stroke();
 const ex=look*r*.22,ey=-r*.08,es=r*.12;x.fillStyle='#1d1d22';x.lineWidth=lw*.6;
 for(const sg of[-1,1]){const px=hc[0]+sg*r*.36+ex,py=hc[1]+ey;if(blink||p.eyes==='closed'){x.beginPath();x.moveTo(px-es,py);x.lineTo(px+es,py);x.stroke()}else if(p.eyes==='happy'){x.beginPath();x.arc(px,py+es*.4,es*1.1,Math.PI*1.15,Math.PI*1.85);x.stroke()}else{x.beginPath();x.arc(px,py+(p.eyes==='up'?-es*.5:0),p.eyes==='wide'?es*1.25:es*.85,0,7);x.fill()}}
 const mx=hc[0]+ex*.6,my=hc[1]+r*.42;if(mk>.08||p.mouth==='o'){x.beginPath();x.ellipse(mx,my,r*(p.mouth==='o'?.16:.24),r*(p.mouth==='o'?.2:.06+.2*mk),0,0,7);x.fill()}else if(p.mouth==='open'){x.beginPath();x.arc(mx,my-r*.08,r*.28,.15,Math.PI-.15);x.closePath();x.fill()}else if(p.mouth==='frown'){x.beginPath();x.arc(mx,my+r*.22,r*.26,Math.PI+.4,-.4);x.stroke()}else{x.beginPath();x.arc(mx,my-r*.12,r*.26,.35,Math.PI-.35);x.stroke()}
 const col=ch.color||'#ff3d6e',acc=ch.acc||'none';x.fillStyle=col;x.strokeStyle=col;x.lineWidth=lw*.9;
 if(acc==='cap'){x.beginPath();x.arc(hc[0],hc[1]-r*.15,r*1.02,Math.PI*1.05,Math.PI*1.95);x.closePath();x.fill();x.fillRect(hc[0]+(look>=0?0:-r*1.5),hc[1]-r*.32,r*1.5,r*.18)}
 else if(acc==='bow'){const bx=hc[0]+r*.7,by=hc[1]-r*.85;x.beginPath();x.moveTo(bx,by);x.lineTo(bx-r*.45,by-r*.28);x.lineTo(bx-r*.45,by+r*.28);x.closePath();x.moveTo(bx,by);x.lineTo(bx+r*.45,by-r*.28);x.lineTo(bx+r*.45,by+r*.28);x.closePath();x.fill()}
 x.restore();return{head:hc,r}}

/* ---------- illustrated sets (flat vector, a far layer and a near layer for parallax) ---------- */
function stSky(x,W,H,top,bot){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,W,H)}
function stRect(x,a,b,w,h,c,r){x.fillStyle=c;if(r){x.beginPath();x.roundRect(a,b,w,h,r);x.fill()}else x.fillRect(a,b,w,h)}
function stTree(x,tx,gy,s,c1,c2){stRect(x,tx-s*.07,gy-s*.9,s*.14,s*.9,'#7a5236');x.fillStyle=c1;for(const[a,b,r]of[[0,-1.05,.5],[-.32,-.85,.38],[.34,-.88,.4],[0,-1.35,.36]]){x.beginPath();x.arc(tx+a*s,gy+b*s,r*s,0,7);x.fill()}x.fillStyle=c2;x.beginPath();x.arc(tx+.18*s,gy-1.18*s,.2*s,0,7);x.fill()}
function stWindowCity(x,a,b,w,h,night){stRect(x,a,b,w,h,night?'#1d2a44':'#bfe3ff');for(let i=0;i<6;i++){const bw=w/6,bh=h*(.35+((i*37)%5)/10);stRect(x,a+i*bw,b+h-bh,bw*.9,bh,night?'#2f3b5a':'#8fb3cf')}x.strokeStyle='#fff';x.lineWidth=Math.max(3,w*.02);x.strokeRect(a,b,w,h);x.beginPath();x.moveTo(a+w/2,b);x.lineTo(a+w/2,b+h);x.moveTo(a,b+h/2);x.lineTo(a+w,b+h/2);x.stroke()}
function stSetFar(place,W,H,gy){const c=drC(W,H),x=c.getContext('2d'),S=Math.min(W,H);x.lineCap='round';x.lineJoin='round';
 if(ST_ROOMS.includes(place)){stRoomFar(x,place,W,H,gy,S);return c}
 switch(place){
  case'park':{stSky(x,W,H,'#86ceff','#e8f7ff');x.fillStyle='#ffe066';x.beginPath();x.arc(W*.82,H*.12,S*.08,0,7);x.fill();x.fillStyle='#a8dd8c';x.beginPath();x.ellipse(W*.25,gy,W*.6,H*.14,0,Math.PI,0);x.fill();x.fillStyle='#93d07a';x.beginPath();x.ellipse(W*.85,gy,W*.55,H*.11,0,Math.PI,0);x.fill();
   for(const[tx,s]of[[.08,.2],[.92,.22],[.62,.14]])stTree(x,W*tx,gy-H*.01,S*s,'#3fae5a','#5cc271');break}
  case'street':{stSky(x,W,H,'#9fd8ff','#f2fbff');for(let i=0;i<9;i++){const bw=W*.13,bh=H*(.22+((i*53)%7)/30);stRect(x,i*W*.12-W*.02,gy-H*.05-bh,bw,bh,'#b8c8da')}
   const cols=['#ff8a65','#ffd54f','#81c784','#64b5f6','#ba68c8'];for(let i=0;i<5;i++){const bw=W*.22,bh=H*(.2+((i*31)%5)/25),bx=i*W*.21-W*.03;stRect(x,bx,gy-bh,bw,bh,cols[i]);for(let wy=gy-bh+H*.025;wy<gy-H*.05;wy+=H*.045)for(let wx=bx+W*.025;wx<bx+bw-W*.04;wx+=W*.06)stRect(x,wx,wy,W*.035,H*.025,'#fff8e1',3)}break}
  case'night':{stSky(x,W,H,'#0d1330','#33335e');x.fillStyle='#fff6c8';x.beginPath();x.arc(W*.78,H*.11,S*.06,0,7);x.fill();x.fillStyle='#0d1330';x.beginPath();x.arc(W*.81,H*.1,S*.055,0,7);x.fill();
   for(let i=0;i<7;i++){const bw=W*.18,bh=H*(.22+((i*41)%6)/22),bx=i*W*.15-W*.04;stRect(x,bx,gy-bh,bw,bh,'#1f2547');for(let wy=gy-bh+H*.02;wy<gy-H*.03;wy+=H*.04)for(let wx=bx+W*.02;wx<bx+bw-W*.03;wx+=W*.045)if(((wx*7+wy*3)|0)%3)stRect(x,wx,wy,W*.025,H*.02,'#ffd76a')}break}
  case'beach':{stSky(x,W,H,'#6cc7ff','#fff1c9');x.fillStyle='#ffd34d';x.beginPath();x.arc(W*.2,H*.13,S*.07,0,7);x.fill();stRect(x,0,gy-H*.16,W,H*.16,'#2aa7d8');stRect(x,0,gy-H*.16,W,H*.02,'#7fd4f2');break}
  case'forest':{stSky(x,W,H,'#bfe9c8','#eafbe9');for(const[k,col]of[[0,'#9ccfa3'],[1,'#6fb37e']])for(let i=0;i<8;i++){const tx=(i+k*.5)*W*.14,s=S*(.28+k*.06);x.fillStyle=col;x.beginPath();x.moveTo(tx,gy-s*1.3-k*H*.02);x.lineTo(tx-s*.35,gy);x.lineTo(tx+s*.35,gy);x.closePath();x.fill()}
   x.fillStyle='rgba(255,255,220,.35)';for(let i=0;i<3;i++){x.beginPath();x.moveTo(W*(.2+i*.25),0);x.lineTo(W*(.28+i*.25),0);x.lineTo(W*(.4+i*.25),gy);x.lineTo(W*(.3+i*.25),gy);x.closePath();x.fill()}break}
  case'home':{stRect(x,0,0,W,gy,'#f6e7cf');x.fillStyle='rgba(220,190,150,.35)';for(let i=0;i<W;i+=W*.08)x.fillRect(i,0,W*.035,gy);stWindowCity(x,W*.08,H*.12,W*.34,H*.2,false);x.fillStyle='#e57373';x.fillRect(W*.05,H*.1,W*.05,H*.25);x.fillRect(W*.4,H*.1,W*.05,H*.25);
   stRect(x,W*.62,H*.14,W*.22,H*.13,'#fff',6);stRect(x,W*.64,H*.155,W*.18,H*.1,'#90caf9',4);x.fillStyle='#66bb6a';x.beginPath();x.moveTo(W*.64,H*.255);x.lineTo(W*.7,H*.2);x.lineTo(W*.76,H*.24);x.lineTo(W*.82,H*.19);x.lineTo(W*.82,H*.255);x.fill();break}
  case'office':{stRect(x,0,0,W,gy,'#e8eef4');stWindowCity(x,W*.06,H*.08,W*.5,H*.24,false);stRect(x,W*.64,H*.1,W*.3,H*.18,'#fff',8);x.strokeStyle='#e53935';x.lineWidth=S*.008;x.beginPath();x.moveTo(W*.67,H*.25);x.lineTo(W*.74,H*.2);x.lineTo(W*.8,H*.22);x.lineTo(W*.9,H*.13);x.stroke();
   x.fillStyle='#fff';x.beginPath();x.arc(W*.86,H*.36,S*.04,0,7);x.fill();x.strokeStyle='#455a64';x.lineWidth=S*.006;x.stroke();x.beginPath();x.moveTo(W*.86,H*.36);x.lineTo(W*.86,H*.345);x.moveTo(W*.86,H*.36);x.lineTo(W*.875,H*.36);x.stroke();break}
  case'school':{stRect(x,0,0,W,gy,'#f7efd9');stRect(x,W*.08,H*.08,W*.84,H*.24,'#8d6e63',10);stRect(x,W*.1,H*.095,W*.8,H*.21,'#2e6b4f',6);x.fillStyle='#f1f8e9';x.font=`600 ${S*.042}px "Be Vietnam Pro",sans-serif`;x.textAlign='center';x.fillText('Hôm nay học gì nhỉ?',W*.5,H*.19);x.font=`600 ${S*.032}px "Be Vietnam Pro",sans-serif`;x.fillText('2 + 2 = ?   ★ ★ ★',W*.5,H*.25);
   for(const px of[.15,.8]){stRect(x,W*px,H*.36,W*.08,H*.1,['#ffcc80','#90caf9'][px>.5?1:0],4)}break}
  case'cafe':{stRect(x,0,0,W,gy,'#c97b5a');x.fillStyle='rgba(120,60,40,.35)';for(let y=0;y<gy;y+=H*.03)for(let i=((y/(H*.03))%2)*W*.05;i<W;i+=W*.1)x.fillRect(i,y,W*.095,H*.027);stRect(x,W*.1,H*.08,W*.4,H*.2,'#2f2f2f',8);x.fillStyle='#fff';x.font=`600 ${S*.036}px "Be Vietnam Pro",sans-serif`;x.textAlign='left';
   ['MENU','Cà phê sữa  25k','Trà đào  30k','Bánh ngọt  20k'].forEach((t,i)=>x.fillText(t,W*.13,H*(.12+i*.045)));for(const lx of[.62,.8]){x.strokeStyle='#333';x.lineWidth=3;x.beginPath();x.moveTo(W*lx,0);x.lineTo(W*lx,H*.12);x.stroke();x.fillStyle='#ffca28';x.beginPath();x.arc(W*lx,H*.14,S*.035,Math.PI,0);x.fill()}break}
  case'shop':{stRect(x,0,0,W,gy,'#fdf1f5');const cols=['#ff7043','#42a5f5','#66bb6a','#ffca28','#ab47bc','#26c6da'];for(let r2=0;r2<3;r2++){const sy=H*(.12+r2*.11);stRect(x,W*.05,sy+H*.08,W*.9,H*.012,'#8d6e63');for(let i=0;i<9;i++)stRect(x,W*(.07+i*.098),sy+H*(.02+((i*r2)%3)*.01),W*.07,H*(.06-((i*r2)%3)*.01),cols[(i+r2)%6],4)}
   stRect(x,W*.62,H*.02,W*.3,H*.075,'#e53935',10);x.fillStyle='#fff';x.font=`900 ${S*.05}px "Be Vietnam Pro",sans-serif`;x.textAlign='center';x.fillText('SALE 50%',W*.77,H*.073);break}
  case'kitchen':{stRect(x,0,0,W,gy,'#e3f2fd');x.strokeStyle='rgba(150,180,210,.6)';x.lineWidth=2;for(let y=0;y<gy;y+=H*.04){x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()}for(let i=0;i<W;i+=W*.07){x.beginPath();x.moveTo(i,0);x.lineTo(i,gy);x.stroke()}
   stRect(x,W*.05,H*.06,W*.55,H*.13,'#a1887f',8);stRect(x,W*.72,H*.18,W*.22,gy-H*.18,'#eceff1',12);x.strokeStyle='#90a4ae';x.lineWidth=4;x.strokeRect(W*.72,H*.18,W*.22,gy-H*.18);break}
  case'none':{x.fillStyle='#fbfaf6';x.fillRect(0,0,W,H);break}
  default:{stSky(x,W,H,'#9fd8ff','#f2fbff')}}
 return c}
function stSetNear(place,W,H,gy){const c=drC(W,H),x=c.getContext('2d'),S=Math.min(W,H);
 if(ST_ROOMS.includes(place)){stRoomNear(x,place,W,H,gy,S);return c}
 const ground={park:['#7cc96b','#6ab85a'],street:['#b0b7c3','#9aa3b1'],night:['#3a3f5c','#2c304a'],beach:['#f6dfa8','#ecd08f'],forest:['#6fb36f','#5ea35e'],home:['#c08a5a','#a8764a'],office:['#cfd8dc','#b0bec5'],school:['#d7b48a','#c49f74'],cafe:['#8d5a3b','#7a4b30'],shop:['#e0e0e0','#cfcfcf'],kitchen:['#eceff1','#cfd8dc'],none:['#fbfaf6','#fbfaf6']}[place]||['#7cc96b','#6ab85a'];
 stRect(x,0,gy,W,H-gy,ground[0]);stRect(x,0,gy,W,H*.012,ground[1]);
 if(place==='home'||place==='school'||place==='cafe'||place==='office')for(let i=0;i<W;i+=W*.12){x.fillStyle='rgba(0,0,0,.05)';x.fillRect(i,gy,2,H-gy)}
 if(place==='street'){stRect(x,0,gy+H*.04,W,H*.05,'#5f6670');x.fillStyle='#fff';for(let i=0;i<W;i+=W*.16)x.fillRect(i,gy+H*.062,W*.08,H*.006);for(const lx of[.04,.96]){stRect(x,W*lx-3,gy-H*.32,6,H*.32,'#455a64');stRect(x,W*lx-S*.03,gy-H*.33,S*.06,H*.02,'#455a64',4);x.fillStyle='#fff59d';x.beginPath();x.arc(W*lx,gy-H*.305,S*.018,0,7);x.fill()}}
 if(place==='park'){stRect(x,W*.36,gy-H*.06,W*.28,H*.018,'#a1887f',6);stRect(x,W*.38,gy-H*.045,W*.02,H*.045,'#795548');stRect(x,W*.6,gy-H*.045,W*.02,H*.045,'#795548');stRect(x,W*.36,gy-H*.1,W*.28,H*.015,'#a1887f',6);
  for(let i=0;i<14;i++){const fx=((i*97)%100)/100*W,fy=gy+H*(.03+((i*31)%10)/100);x.fillStyle=['#ff7aa2','#ffd54f','#fff'][i%3];x.beginPath();x.arc(fx,fy,S*.008,0,7);x.fill()}}
 if(place==='night'){for(const lx of[.05,.95]){stRect(x,W*lx-3,gy-H*.33,6,H*.33,'#9aa0b8');const g=x.createRadialGradient(W*lx,gy-H*.32,0,W*lx,gy-H*.32,S*.25);g.addColorStop(0,'rgba(255,230,140,.55)');g.addColorStop(1,'rgba(255,230,140,0)');x.fillStyle=g;x.fillRect(W*lx-S*.25,gy-H*.57,S*.5,S*.5);x.fillStyle='#fff3b0';x.beginPath();x.arc(W*lx,gy-H*.32,S*.017,0,7);x.fill()}}
 if(place==='beach'){x.fillStyle='#8d6e63';x.save();x.translate(W*.9,gy);x.rotate(-.12);x.fillRect(-S*.015,-H*.33,S*.03,H*.33);x.restore();x.fillStyle='#43a047';for(let i=0;i<5;i++){x.save();x.translate(W*.86,gy-H*.33);x.rotate(-1.2+i*.6);x.beginPath();x.ellipse(S*.09,0,S*.1,S*.025,0,0,7);x.fill();x.restore()}
  x.fillStyle='#ef5350';x.beginPath();x.moveTo(W*.06,gy-H*.2);x.lineTo(W*.26,gy-H*.15);x.lineTo(W*-.1,gy-H*.15);x.closePath();x.fill();stRect(x,W*.07,gy-H*.2,4,H*.2,'#6d4c41')}
 if(place==='home'){stRect(x,W*.62,gy-H*.12,W*.36,H*.1,'#5c6bc0',18);stRect(x,W*.6,gy-H*.17,W*.08,H*.15,'#3f51b5',14);stRect(x,W*.92,gy-H*.17,W*.08,H*.15,'#3f51b5',14);stRect(x,W*.02,gy-H*.3,W*.012,H*.3,'#616161');x.fillStyle='#ffe082';x.beginPath();x.moveTo(W*-.02,gy-H*.3);x.lineTo(W*.06,gy-H*.3);x.lineTo(W*.045,gy-H*.36);x.lineTo(W*-.005,gy-H*.36);x.closePath();x.fill()}
 if(place==='office'){stRect(x,W*.6,gy-H*.12,W*.38,H*.02,'#8d6e63');stRect(x,W*.62,gy-H*.1,W*.02,H*.1,'#6d4c41');stRect(x,W*.94,gy-H*.1,W*.02,H*.1,'#6d4c41');stRect(x,W*.7,gy-H*.2,W*.16,H*.08,'#263238',6);stRect(x,W*.71,gy-H*.192,W*.14,H*.064,'#4fc3f7',4);stRect(x,W*.77,gy-H*.12,W*.02,H*.01,'#263238');
  stRect(x,W*.03,gy-H*.12,W*.08,H*.12,'#a1887f',8);x.fillStyle='#43a047';for(let i=0;i<5;i++){x.beginPath();x.ellipse(W*.07+(i-2)*W*.018,gy-H*.15,W*.016,H*.05,(i-2)*.3,0,7);x.fill()}}
 if(place==='school'){for(const dx of[.04,.78]){stRect(x,W*dx,gy-H*.09,W*.18,H*.02,'#8d6e63');stRect(x,W*dx+W*.01,gy-H*.07,W*.015,H*.07,'#6d4c41');stRect(x,W*dx+W*.155,gy-H*.07,W*.015,H*.07,'#6d4c41')}}
 if(place==='cafe'){stRect(x,W*.6,gy-H*.13,W*.4,H*.13,'#6d4c41');stRect(x,W*.6,gy-H*.14,W*.4,H*.015,'#a1887f');stRect(x,W*.7,gy-H*.19,W*.05,H*.05,'#fff',4);stRect(x,W*.82,gy-H*.2,W*.1,H*.06,'#455a64',6)}
 if(place==='shop'){stRect(x,W*.58,gy-H*.15,W*.42,H*.15,'#8d6e63');stRect(x,W*.58,gy-H*.16,W*.42,H*.015,'#bcaaa4');stRect(x,W*.75,gy-H*.23,W*.12,H*.07,'#37474f',6);stRect(x,W*.77,gy-H*.22,W*.08,H*.03,'#a5d6a7',3)}
 if(place==='kitchen'){stRect(x,W*.02,gy-H*.13,W*.5,H*.13,'#8d6e63');stRect(x,W*.02,gy-H*.14,W*.5,H*.015,'#bdbdbd');stRect(x,W*.12,gy-H*.19,W*.14,H*.05,'#616161',8);stRect(x,W*.1,gy-H*.2,W*.18,H*.012,'#424242')}
 if(place==='forest'){for(let i=0;i<6;i++){const mx=W*((i*.19+.05)%1),my=gy+H*(.03+(i%3)*.02);stRect(x,mx-S*.006,my-S*.025,S*.012,S*.025,'#fff8e1');x.fillStyle='#e53935';x.beginPath();x.arc(mx,my-S*.025,S*.022,Math.PI,0);x.fill()}}
 return c}
function stSetLive(x,place,W,H,gy,t){const S=Math.min(W,H);
 if(ST_ROOMS.includes(place)){stRoomLive(x,place,W,H,gy,t);return}
 {const kind={park:'petal',forest:'leaf',beach:'bubble',home:'dust',office:'dust',school:'dust',cafe:'dust',shop:'dust',kitchen:'dust',street:'petal'}[place];if(kind){for(let i=0;i<14;i++){const R=drRng(i*13+5),sp=.04+R()*.05,ph=(t*sp+R())%1;let px,py;
  if(kind==='bubble'){px=R()*W+sn(t*1.5+i)*S*.02;py=gy-ph*H*.7;x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=S*.003;x.beginPath();x.arc(px,py,S*(.008+R()*.01),0,7);x.stroke();continue}
  px=((R()*W+t*S*(kind==='dust'?.01:.06)*(.5+R()))%(W*1.1))-W*.05;py=kind==='dust'?H*(.15+R()*.6)+sn(t*.8+i)*H*.02:ph*gy*1.05;
  if(kind==='dust'){x.fillStyle=`rgba(255,250,220,${.25+.35*Math.abs(sn(t*1.3+i))})`;x.beginPath();x.arc(px,py,S*.004,0,7);x.fill();continue}
  x.save();x.translate(px,py);x.rotate(t*1.5+i);x.fillStyle=kind==='leaf'?['#f4a259','#e76f51','#f6bd60'][i%3]:['#ffc8dd','#ffafcc','#fff'][i%3];x.beginPath();x.ellipse(0,0,S*.011,S*.006,0,0,7);x.fill();x.restore()}}}
 if(place==='park'||place==='street'||place==='beach'){x.fillStyle='rgba(255,255,255,.92)';for(const[k,cy,s]of[[0,.12,1],[.45,.07,.7],[.8,.2,.8]]){const cx=((t*.015+k)%1.3)*W*1.1-W*.15;for(const[a,b,r]of[[0,0,.06],[.05,-.02,.07],[.11,0,.055]]){x.beginPath();x.arc(cx+a*S*s*1.6,H*cy+b*S*s,r*S*s,0,7);x.fill()}}}
 if(place==='beach'){x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=S*.006;for(let r2=0;r2<3;r2++){x.beginPath();for(let i=0;i<=24;i++){const xx=i/24*W,yy=gy-H*(.03+r2*.045)+sn(i*1.4+t*2+r2)*H*.005;i?x.lineTo(xx,yy):x.moveTo(xx,yy)}x.stroke()}}
 if(place==='night'){x.fillStyle='#fff';for(let i=0;i<30;i++){const R=drRng(i+3);const a=.3+.7*Math.abs(sn(t*1.7+i));x.globalAlpha=a;const s=S*.004*(1+R());x.fillRect(R()*W,R()*H*.45,s,s)}x.globalAlpha=1}
 if(place==='kitchen'||place==='cafe'){x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=S*.006;const bx=place==='kitchen'?W*.19:W*.725,by=place==='kitchen'?gy-H*.2:gy-H*.2;for(let k=0;k<3;k++){x.beginPath();for(let i=0;i<=12;i++){const yy=by-i*H*.008,xx=bx+(k-1)*S*.02+sn(i*.8+t*3+k)*S*.01;i?x.lineTo(xx,yy):x.moveTo(xx,yy)}x.stroke()}}
 if(place==='forest'){x.fillStyle='rgba(255,250,200,.8)';for(let i=0;i<8;i++){const R=drRng(i+40);x.beginPath();x.arc((R()*W+t*20*R())%W,H*(.3+R()*.4)+sn(t*2+i)*H*.01,S*.005,0,7);x.fill()}}}

/* ---------- speech bubble ---------- */
/* speech bubbles: p4n.js */
/* how much the voice is stressing a word at tt s (0..1): a quick rise on a loud syllable that fades over ~.3 s, above the
   line's recent level, so a steady voice does not hold the arm up and only the punches show */
function stBeat(m,tt){if(!(tt>=0))return 0;const e=stEnv(m),f=Math.floor(tt*30);if(f>=e.length)return 0;let pk=0,av=0,n=0;/* the voice is read ahead: the hand starts up ~.13 s before the stressed syllable, as a real gesture leads the word, and rises over those frames instead of popping up in one */for(let k=-4;k<10;k++){const v=e[f-k];if(v==null){if(k<0)continue;break}pk=Math.max(pk,v*(k<0?1+k/5:Math.pow(.82,k)))}
 for(let k=0;k<24;k++){const v=e[f-k];if(v==null)break;av+=v;n++}av=n?av/n:0;const b=Math.max(0,Math.min(1,(pk-av*.85)*2.2));return b*b*(3-2*b)}
function stEnv(m){if(m.env30)return m.env30;const b=m.buf,ch=b.getChannelData(0),fps=30,n=Math.ceil(b.duration*fps),e=new Float32Array(n),step=Math.floor(b.sampleRate/fps);let mx=1e-6;for(let i=0;i<n;i++){let s=0;for(let j=0;j<step;j++){const v=ch[i*step+j]||0;s+=v*v}e[i]=Math.sqrt(s/step);mx=Math.max(mx,e[i])}for(let i=0;i<n;i++)e[i]=Math.min(1,e[i]/mx*1.6);return m.env30=e}

/* ---------- the scene ---------- */
const stEase=t=>{t=Math.max(0,Math.min(1,t));const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
/* floating emotion effects around a head (world space) */
function stFx(x,kind,hc,r,lt,H,seed){if(!kind)return;const R=drRng(seed),S=r;x.save();x.lineCap='round';x.lineJoin='round';
 const heart=(cx,cy,s,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(cx,cy+s*.35);x.bezierCurveTo(cx-s*1.1,cy-s*.35,cx-s*.45,cy-s*1.05,cx,cy-s*.45);x.bezierCurveTo(cx+s*.45,cy-s*1.05,cx+s*1.1,cy-s*.35,cx,cy+s*.35);x.fill()};
 const star=(cx,cy,s,col,rot)=>{x.fillStyle=col;x.beginPath();for(let i=0;i<10;i++){const a=rot-Math.PI/2+i*Math.PI/5,rr=i%2?s*.45:s;x.lineTo(cx+cs(a)*rr,cy+sn(a)*rr)}x.closePath();x.fill()};
 const txt=(t,cx,cy,sz,col,al)=>{x.globalAlpha=al;x.font=`900 ${sz}px "Be Vietnam Pro",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=sz*.18;x.strokeStyle='#fff';x.strokeText(t,cx,cy);x.fillStyle=col;x.fillText(t,cx,cy);x.globalAlpha=1};
 if(kind==='cheer'||kind==='clap'||kind==='confetti'){const cols=['#ff5c8a','#ffd166','#4cc9f0','#80ed99','#b388ff','#ff9f1c'];for(let i=0;i<26;i++){const t=lt-.15-R()*.4;if(t<0)continue;const a=-Math.PI/2+(R()-.5)*2.2,v=S*(5+R()*5),px=hc[0]+cs(a)*v*t,py=hc[1]-S*.6+sn(a)*v*t+S*6*t*t;if(t>2.6)continue;x.save();x.translate(px,py);x.rotate(t*8+i);x.globalAlpha=Math.max(0,1-t/2.6);x.fillStyle=cols[i%cols.length];x.fillRect(-S*.07,-S*.04,S*.14,S*.08);x.restore()}
  for(let i=0;i<3;i++){const tw=.6+.4*sn(lt*6+i*2);star(hc[0]+(i-1)*S*1.1,hc[1]-S*1.45-Math.abs(i-1)*-S*.2,S*.16*tw,'#ffd166',lt)}}
 else if(kind==='love'){for(let i=0;i<4;i++){const t=((lt*.6+i/4)%1),al=Math.sin(t*Math.PI);x.globalAlpha=al;heart(hc[0]+(i%2?1:-1)*S*(.7+.25*sn(lt*3+i)),hc[1]-S*.8-t*S*1.4,S*(.16+.06*i%2),'#ff5c8a')}x.globalAlpha=1}
 else if(kind==='laugh'){const t=(lt*.8)%1;txt('Haha!',hc[0]+S*1.15,hc[1]-S*.9-t*S*.6,S*.36,'#ff8c42',Math.sin(t*Math.PI))}
 else if(kind==='surprise'){const k=stEase((lt-.15)/.3);if(k>0){txt('!',hc[0]+S*1.05,hc[1]-S*1.05,S*.75*k,'#ffb703',1);x.strokeStyle='#ffb703';x.lineWidth=S*.06;for(let i=0;i<5;i++){const a=-Math.PI*.95+i*.22;x.beginPath();x.moveTo(hc[0]+cs(a)*S*1.25,hc[1]+sn(a)*S*1.25);x.lineTo(hc[0]+cs(a)*S*(1.25+.3*k),hc[1]+sn(a)*S*(1.25+.3*k));x.stroke()}}}
 else if(kind==='sad'){x.fillStyle='rgba(90,170,255,.9)';for(const sg of[-1,1]){const t=((lt*.9+(sg>0?.5:0))%1),ty=hc[1]+S*.3+t*S*.7;x.globalAlpha=1-t;x.beginPath();x.moveTo(hc[0]+sg*S*.42,ty-S*.12);x.quadraticCurveTo(hc[0]+sg*S*.42+S*.08,ty,hc[0]+sg*S*.42,ty+S*.06);x.quadraticCurveTo(hc[0]+sg*S*.42-S*.08,ty,hc[0]+sg*S*.42,ty-S*.12);x.fill()}x.globalAlpha=.5;x.strokeStyle='#5aa9ff';x.lineWidth=S*.04;for(let i=-2;i<=2;i++){x.beginPath();x.moveTo(hc[0]+i*S*.18,hc[1]-S*.75);x.lineTo(hc[0]+i*S*.18,hc[1]-S*.45);x.stroke()}x.globalAlpha=1}
 else if(kind==='angry'){const k=1+.15*sn(lt*12);x.strokeStyle='#e63946';x.lineWidth=S*.07;const ax=hc[0]+S*.85,ay=hc[1]-S*.85;for(const[dx,dy]of[[1,1],[-1,1],[1,-1],[-1,-1]]){x.beginPath();x.moveTo(ax+dx*S*.06*k,ay+dy*S*.2*k);x.quadraticCurveTo(ax+dx*S*.06*k,ay+dy*S*.06*k,ax+dx*S*.2*k,ay+dy*S*.06*k);x.stroke()}
  for(let i=0;i<2;i++){const t=(lt*1.2+i*.5)%1;x.globalAlpha=1-t;x.fillStyle='#ddd';x.beginPath();x.arc(hc[0]+(i?1:-1)*S*.7,hc[1]-S*1.1-t*S*.6,S*(.1+.12*t),0,7);x.fill()}x.globalAlpha=1}
 else if(kind==='scared'||kind==='facepalm'||kind==='shrug'){const t=(lt*.5)%1;x.globalAlpha=1-t*.6;x.fillStyle='#7fd1ff';x.strokeStyle='#3a9bd9';x.lineWidth=S*.03;const dx=hc[0]-S*.95,dy=hc[1]-S*.45+t*S*.35;x.beginPath();x.moveTo(dx,dy-S*.18);x.quadraticCurveTo(dx+S*.13,dy,dx,dy+S*.08);x.quadraticCurveTo(dx-S*.13,dy,dx,dy-S*.18);x.fill();x.stroke();x.globalAlpha=1}
 else if(kind==='dance'){for(let i=0;i<3;i++){const t=(lt*.7+i/3)%1,px=hc[0]+(i-1)*S*1.0+sn(t*6)*S*.15,py=hc[1]-S*.9-t*S*1.2;x.globalAlpha=Math.sin(t*Math.PI);x.fillStyle=['#b388ff','#ff5c8a','#4cc9f0'][i];x.font=`900 ${S*.42}px "Be Vietnam Pro",sans-serif`;x.textAlign='center';x.fillText(i%2?'♫':'♪',px,py)}x.globalAlpha=1}
 else if(kind==='sleep'){for(let i=0;i<3;i++){const t=(lt*.45+i/3)%1;txt('Z',hc[0]+S*.9+t*S*.6,hc[1]-S*.8-t*S*1.1,S*(.22+.2*t),'#7a8cff',Math.sin(t*Math.PI))}}
 else if(kind==='think'){const t=(lt*.6)%1;txt('?',hc[0]+S*1.05,hc[1]-S*1.0-t*S*.2,S*.5,'#7b61ff',.6+.4*Math.sin(t*Math.PI))}
 else if(kind==='jump'||kind==='wave'||kind==='nod'||kind==='bow'){for(let i=0;i<2;i++){const tw=Math.max(0,sn(lt*5+i*2.2));star(hc[0]+(i?1.15:-1.15)*S,hc[1]-S*(.9+.3*i),S*.14*tw,'#ffd166',lt*2)}}
 x.restore()}
/* big pop-up teaching card ([bảng: ...]) */
function stCardDraw(x,text,W,H,lt){const k=stEase((lt-.25)/.45);if(k<=0)return 0;const fs=Math.min(W,H)*.1,cw=W*.86;x.save();x.font=`900 ${fs}px "Be Vietnam Pro",sans-serif`;let f=fs;while(x.measureText(text).width>cw-fs&&f>fs*.45){f*=.92;x.font=`900 ${f}px "Be Vietnam Pro",sans-serif`}
 const ch=f*2,cx=W/2,cy=H*.06+ch/2;x.translate(cx,cy);x.scale(k,k);x.rotate(-.02+.01*sn(lt*2));x.shadowColor='rgba(0,0,0,.2)';x.shadowBlur=f*.4;x.shadowOffsetY=f*.12;x.fillStyle='#fff';x.strokeStyle='#ffb703';x.lineWidth=f*.12;x.beginPath();x.roundRect(-cw/2,-ch/2,cw,ch,f*.45);x.fill();x.shadowColor='transparent';x.stroke();
 x.strokeStyle='rgba(255,183,3,.35)';x.lineWidth=f*.05;x.setLineDash([f*.18,f*.14]);x.beginPath();x.roundRect(-cw/2+f*.22,-ch/2+f*.22,cw-f*.44,ch-f*.44,f*.3);x.stroke();x.setLineDash([]);
 const cols=['#ff5c8a','#4361ee','#2ec27e','#ff9f1c','#7b61ff'];let wx=0;const parts=[...text],tw=x.measureText(text).width;x.textBaseline='middle';x.textAlign='left';let px=-tw/2;parts.forEach((c,i)=>{const w=x.measureText(c).width;x.fillStyle=cols[i%cols.length];x.fillText(c,px,f*.05+sn(lt*5+i*.6)*f*.06);px+=w});x.restore();return H*.06+ch}
/* the episode title or the goodbye, letters bouncing in */
function stBigTitle(x,text,W,H,lt,col2){const fs=Math.min(W,H)*.11;x.save();x.font=`900 ${fs}px "Be Vietnam Pro",sans-serif`;const words=String(text).split(/\s+/),lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(x.measureText(t).width>W*.86&&cur){lines.push(cur);cur=w}else cur=t}if(cur)lines.push(cur);
 const cols=['#ff5c8a','#ffb703','#4cc9f0','#80ed99','#b388ff','#ff9f1c'];let n=0;lines.forEach((l,li)=>{const tw=x.measureText(l).width;let px=W/2-tw/2;const py=H*.2+li*fs*1.2;for(const c of l){const w=x.measureText(c).width,k=stEase((lt-.15-n*.04)/.4);if(k>0){x.save();x.translate(px+w/2,py+sn(lt*4+n*.5)*fs*.06);x.scale(k,k);x.textAlign='center';x.textBaseline='middle';x.lineWidth=fs*.22;x.strokeStyle='#fff';x.lineJoin='round';x.strokeText(c,0,0);x.fillStyle=cols[n%cols.length];x.fillText(c,0,0);x.restore()}px+=w;n++}});x.restore()}
/* where character i of n stands (0..1 of the frame width): grouped around the centre, close enough to read as a conversation */
function stSpot(n,i){if(n<=1)return .5;const gap=n===2?.34:n===3?.28:.25,span=Math.min(.76,gap*(n-1));return .5-span/2+span*i/(n-1)}
/* wide frames: while the same people are on stage everyone keeps their spot
   (no stepping back and forth between lines, so nobody turns away mid-conversation); only a changed line-up re-spaces,
   and newcomers with walk/run enter from the frame edge. Returns per scene {id:[from,to]}. */
function stBlocking(){const out=new Map();let pos={},prevIds='';const hold=stWaitOffstage();for(const s of P.scenes){const b=s.bg;if(b.type!=='stick'||b.legacy)continue;const cast=b.cast||[],m={},ids=cast.map(c=>c.id).join('|'),same=ids===prevIds,next={},wt=hold.get(s)||{},vis=cast.filter(c=>wt[c.id]==null);
  /* spacing counts only the characters on stage, not those still waiting to enter */
  const base=i=>stSpot(vis.length,Math.max(0,vis.indexOf(cast[i])));
  const tos={},crowd=[];cast.forEach((c,i)=>{tos[c.id]=same&&pos[c.id]!=null?pos[c.id]:base(i)});
  cast.forEach((c,i)=>{let to=tos[c.id];const act=c.act&&c.act!=='auto'?c.act:'',mv=c.mv;let from=pos[c.id]!=null?pos[c.id]:to;if(pos[c.id]==null&&(act==='walk'||act==='run'))from=to<.5?-.12:1.12;
   const wait=hold.get(s)&&hold.get(s)[c.id];
   if(wait!=null){from=to=wait}
   else if(mv&&mv.kind==='in'){if(pos[c.id]==null||stOff(pos[c.id])){if(stOff(to))to=stFreeSpot(tos,c.id,mv.side);from=mv.side==='l'?-.15:mv.side==='r'?1.15:(to<.5?-.15:1.15)}}
   else if(mv){const t2=stMoveTo(mv,from,to,tos,c.id);if(t2==null)crowd.push([c.id,mv.to,from]);else to=t2}else if(stOff(to)&&c.id===b.who){to=stFreeSpot(tos,c.id,from<.5?'l':'r')}
   tos[c.id]=to;
   if(b.title)from=to;m[c.id]=[from,to];next[c.id]=to});
  for(const[id,target,from]of crowd)stMakeRoom(m,next,cast.map(c=>c.id),id,target,from);pos=next;prevIds=ids;out.set(s,m)}return out}
/* direction from character i toward the middle of everyone else on stage (0 when alone) */
function stTowardOthers(xs,i){let s=0,n=0;xs.forEach((v,j)=>{if(j!==i){s+=v;n++}});return n?Math.sign(s/n-xs[i]):0}
/* screen boxes of the characters drawn last in each scene (logical px), for click-to-select in the preview */
const ST_HIT={},ST_BUB={}; // ST_BUB: the speech bubble box of each scene
function stickDraw(ctx,R,sc,lt){if(sc.bg.legacy)return stickDrawLg(ctx,R,sc,lt);const b=sc.bg,W=R.W,H=R.H,port=H>W*1.2,place=b.place||'park',k=Math.min(2,R.scale||1),stick=(P.chars||[]).every(c=>(c.look||'cute')==='stick'),gy=H*(port?.84:.88),cast=b.cast||[],nC=cast.length,FH=stick?Math.min(H*(port?.44:.6),W*.5):Math.min(H*(port?.5:.62),W*(nC>=4?.47:nC===3?.56:.66)),boil=stick?Math.floor(lt*8):0;
 const n=cast.length,BL=stBlocking().get(sc)||null,xs=cast.map((c,i)=>W*(c.at!=null?c.at/* placed by hand: 0..1 of the width, e.g. on the bed */:BL&&BL[c.id]?BL[c.id][1]:stSpot(n,i))),sp=cast.findIndex(c=>c.id===b.who),vm=MEDIA[sc.voice&&sc.voice.media],tl=(TL().find(x=>x.s===sc)||{start:0}).start+lt;
 cast.forEach((c,i)=>{if(c.dx)xs[i]+=c.dx*W}); // moved by hand on the frame
 /* camera: wide shot or a slow push on the speaker */
 const gw=stGw(sc);if(!port&&sp>=0&&BL&&BL[cast[sp].id]&&cast[sp].at==null){const[fr,to]=BL[cast[sp].id];xs[sp]=W*drMix(fr,to,Math.min(1,lt/1.2))+(cast[sp].dx||0)*W}let{z,fx,fy}=stCam(sc,lt,W,H);/* p4o.js: the shot for this line, cut or glided from the last */
 /* one continuous shot with the line before: glide the camera from its last framing */

 ctx.save();ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-fx,-fy);
 if(place==='media'&&MEDIA[b.bgMedia]){const m=MEDIA[b.bgMedia],el=m.el,mw=m.w||el.videoWidth,mh=m.h||el.videoHeight,s=Math.max(W/mw,H/mh);if(z>1.2)ctx.filter=`blur(${3*(R.scale||1)}px)`;ctx.drawImage(m.exFrame||el,(W-mw*s)/2,(H-mh*s)/2,mw*s,mh*s);ctx.filter='none'}
 else{const kw=Math.max(8,Math.round(W*Math.min(k,.75))),kh=Math.max(8,Math.round(H*Math.min(k,.75))),blur=z>1.2&&place!=='none',far=bkCacheSt(`far|${place}|${kw}|${kh}|${blur}`,()=>{const c=stSetFar(place,kw,kh,gy*kh/H);if(!blur)return c;const o=drC(kw,kh),ox=o.getContext('2d');ox.filter=`blur(${Math.max(2,kw*.006)}px)`;ox.drawImage(c,0,0);return o}),near=bkCacheSt(`near|${place}|${kw}|${kh}`,()=>stSetNear(place,kw,kh,gy*kh/H)),par=(fx-W/2)*.35;
  const scr=stScrollAt(sc,lt)*W*.07;stTile(ctx,far,par+scr*.45,W,H);stSetLive(ctx,place,W,H,gy,tl);stTile(ctx,near,scr,W,H)}
 /* the cast: pop in on the first scene, soft ground shadows, effects above heads */
 const heads=[],fxList=[],tableArms=[];let edgeAt=null;const RE=stReactOf(sc);const carry=stCarryPlan(cast,xs,sc.script),carryD=new Map([...carry.values()].map(v=>[v.by,v.d])),cradleBy=new Set([...carry.values()].filter(v=>v.cradle).map(v=>v.by)),feedBy=new Set([...carry.values()].filter(v=>v.feed).map(v=>v.by)),
  /* the newborn in the scene, if any: the others dote on it */wrapI=cast.findIndex(c=>(P.chars.find(z=>z.id===c.id)||{}).wrap);
 const drawOne=(c,i)=>{const ch=P.chars.find(z=>z.id===c.id)||{color:'#888',acc:'none'},isSp=i===sp,act=c.act&&c.act!=='auto'?c.act:isSp?'talk':'idle',f=c.face||(sp>=0&&sp!==i?Math.sign(xs[sp]-xs[i])||1:stTowardOthers(xs,i)||1);
  const FHc=FH*(c.sc||1)*(ch.wrap?ST_NEWBORN_K:1);let gyc=gy+(c.dy||0)*H; // size and place set by hand
  let x0=xs[i],moving=false,mdur=act==='run'?1.1:act==='crawl'?3:2.2,fdir=f,mvd=0;
  if(BL&&BL[c.id]&&c.at==null/* placed by hand: stays put */){const[fr,to]=BL[c.id],dist=Math.abs(to-fr)*W,spd=W*(act==='run'?.75:.32);mdur=Math.min(act==='run'?1.6:2.4,Math.max(.01,dist/spd));const q=Math.min(1,lt/mdur),e=q*q*(3-2*q);x0=W*drMix(fr,to,e)+(c.dx||0)*W;moving=dist>W*.02&&lt<mdur;if(moving)fdir=Math.sign(to-fr)||f;if(dist>W*.02)mvd=Math.sign(to-fr)}
  else{const go=act==='walk'||act==='run'||act==='crawl';if(go){const q=Math.min(1,lt/mdur),from=x0-f*W*(act==='run'?.55:act==='crawl'?.12:.3);x0=drMix(from,x0,q<1?q*(2-q):1)}moving=go&&lt<mdur;if(go)mvd=f}
  let a=moving?(act==='run'?'run':act==='crawl'?'crawl':'walk'):act==='walk'||act==='run'?(isSp?'talk':'idle'):act;if(ch.dancer&&a==='idle')a='dance';if(gw&&!moving&&['stroll','idle','talk'].includes(a)&&(!c.act||['auto','idle','talk','stroll'].includes(c.act))&&!stOff(x0/W)){a='stroll';fdir=gw.dir}
  if(a==='feed')a='carry';/* feeding is carrying, with the bottle (stCarryPlan) */let kT=lt/.3,kSl=1/.3/* kT per second */,kk=Math.min(1,kT);if(RE&&!isSp&&!moving&&a==='idle'&&(!c.act||c.act==='auto')&&lt>=RE.t0){a=RE.act;kT=(lt-RE.t0)/.35;kSl=1/.35;kk=Math.min(1,kT)}
  const cr=carry.get(i);if(cr){a=cr.cradle?'lie':'carried';fdir=cr.d;moving=false;kk=1;kT=1e9;kSl=0} // held in someone's arms (stCarryPlan)
  /* c.aim {x,y} (0..1 of the frame): point at that spot, e.g. the sun in the window, and turn toward it */
  let hugD=0;if(a==='hug'){const hg=stHugAt(cast,xs,i,x0,lt,FHc,sc.script);x0=hg.x0;hugD=hg.d;if(hugD)fdir=hugD}
  const aimA=c.aim&&a==='point'?Math.atan2(c.aim.x*W-x0,c.aim.y*H-(gyc-FHc*.55))*180/Math.PI:null;if(aimA!=null)fdir=aimA>=0?1:-1;
  /* the speaker's arm beats on the stressed words (stBeat); a big change of pose takes longer than a small one (stKSpan) */
  const vb=sp>=0&&vm&&vm.buf,PC={seed:i,listen:!isSp&&sp>=0&&!moving?Math.sign(xs[sp]-xs[i]):0,line:isSp?stClean(sc.script||''):'',said:stClean(sc.script||''),moving,toward:carryD.get(i)||hugD||(sp>=0&&sp!==i?Math.sign(xs[sp]-xs[i]):f),aim:aimA,cradle:cradleBy.has(i),feed:feedBy.has(i)},
   /* the pose at any moment tt of this line (the blend from the last line included): sampled back in time for the hair's swing */
   pAt=tt=>{const A=(tt<.7&&(stEndPose(sc,c.id)||stPrevPose(sc,c.id,fdir)))||stPose('idle',tt+i,fdir),B=stPose(a,tt,fdir,{...PC,wg:isSp?stWordGest(sc,tt-voStart(sc)):null,beat:isSp&&vb?stBeat(vm,tt-voStart(sc)):0,hear:!isSp&&vb?stBeat(vm,tt-voStart(sc)-.2):0});return stMixPose(A,B,stKSpan(A,B,kT+(tt-lt)*kSl))},
   pose=stEndKeep(sc,c.id,lt,pAt(lt)),swing=stSecSwing(pAt,lt);
  let doteDir=0;if(wrapI>=0&&wrapI!==i&&!cr&&!ch.species&&(ch.age||(ch.adult?'adult':'kid'))!=='baby'&&['idle','talk'].includes(a)&&!moving){const wx=carry.has(wrapI)?xs[carry.get(wrapI).by]:xs[wrapI];doteDir=Math.sign(wx-x0)||1;if(Math.abs(wx-x0)<W*.45)stDote(pose,doteDir,Math.abs(wx-x0)<W*.22)}
  if(cradleBy.has(i)){doteDir=carryD.get(i);pose.eyes='happy'}
  let rest=null;if(place==='media'&&MEDIA[b.bgMedia]&&MEDIA[b.bgFg]&&!b.bgFgFront/* a front object (a bathtub): nobody sits at it */&&!cr&&!pose.lie&&!pose.crawl&&a!=='carry'&&ch.species!=='dog'&&(ch.look||'cute')==='cute'){pose.jump=0;if(!edgeAt)edgeAt=stTableEdge(MEDIA[b.bgFg],W,H);rest=stTableRest(pose,x0,gyc,FHc,ch,edgeAt(x0),a);gyc=rest.gy}else if(place==='media'&&MEDIA[b.bgFg])pose.jump=0;pose.yaw=aimA!=null?fdir*.45:a==='stroll'?gw.dir*.75:stTurn(moving,lt,mdur,fdir,isSp?stTowardOthers(xs,i):sp>=0?Math.sign(xs[sp]-xs[i]):0);if(pose.crawl)pose.yaw=fdir*.5;if(a==='carry'&&carryD.has(i))pose.yaw=0;if(a==='carried')pose.yaw=fdir*.4;const hold=cr&&heads[cr.by]&&heads[cr.by].hold;let cradleTh=null;if(hold&&cr.cradle){const q=stCradleSeat(hold,cr.d,FHc,ch,pose,FHc*.17);x0=q.x0;gyc=q.gy;cradleTh=q.th}else if(hold){const q=stCarrySeat(hold,cr.d,FHc,ch,pose);x0=q.x0;gyc=q.gy}
  let mk=0;if(isSp&&vm&&vm.buf){const tt=lt-voStart(sc);if(tt>=0&&tt<vm.dur){const e=stEnv(vm);mk=e[Math.min(e.length-1,Math.floor(tt*30))]||0}}else if(isSp&&!vm){const tt=lt-.2,ed=Math.max(.5,estDur(sc.script||'')-.6);if(tt>0&&tt<ed)mk=Math.max(0,sn(tt*13))*.8}
  const look0=doteDir?doteDir*.6:aimA!=null?fdir:sp>=0&&sp!==i?Math.sign(xs[sp]-xs[i]):a==='think'?.3:0,gz=doteDir?{x:look0,y:0}:stGaze(sc,lt,look0,xs[i],W,i*13+5,sp===i)/* p4o.js: saccades, a look to the viewer, all eyes on the thing a line marks */,look=gz.x,gazeY=gz.y,blink=stBlink(lt+i*.7,i*29+3),pop=b.enter?stEase((lt-(cr?cr.by:i)*.18)/.5):1;/* a carried child pops in with whoever holds it */if(pop<=0)return;
  ctx.save();const M0=ctx.getTransform();if(pop<1){ctx.translate(x0,gyc);ctx.scale(pop,pop);ctx.translate(-x0,-gyc)}
  /* lying down: turn the whole figure flat about the feet, head toward where it faces, resting on its back */
  let lieA=0,lieUp=0;if(pose.lie&&!(ch.species==='dog'&&(ch.look||'cute')==='cute')){/* the cute puppy lies down on its own (stCuteDog) */const k=pose.lie;lieA=cradleTh!=null?cradleTh:fdir*k*(c.rot!=null?c.rot:90)*DEG;/* c.rot: lying angle set by hand, e.g. 78 to follow a bed seen at a slant */lieUp=FHc*.17*k;ctx.translate(x0,gyc-lieUp);ctx.rotate(lieA);ctx.translate(-x0,-gyc);pose.headRot=-lieA*.85;if(!isSp)pose.eyes='closed'}
  if(!stick&&place!=='none'&&!hold){ctx.fillStyle='rgba(0,0,0,.16)';ctx.beginPath();ctx.ellipse(x0,gyc+FHc*.01,FHc*.2*(1-pose.jump*1.5),FHc*.03,0,0,7);ctx.fill()}
  stSpring(sc,c.id,lt,pose,a==='clap');/* p4o.js: no one-frame starts or stops in the arms */
  if(pose.crawl&&ch.species!=='dog')stCrawlFit(ctx,x0,gyc,FHc,ch,pose);const M1=ctx.getTransform();const r=stCharacter(ctx,{cx:x0,gy:gyc,H:FHc,pose,dir:fdir,face:c.face,lag:(L=>({...L,x:Math.max(-1.2,Math.min(1.2,L.x+swing))}))(stLag(a==='stroll'?'loop':'',lt,mdur,a==='stroll'?gw.dir:mvd,a==='run',(pose.jump-stPose(a,Math.max(0,lt-.08),fdir,{toward:1}).jump)/.08)),ch,boil,look,mk,blink,gazeY,seed:i*101+7,t:lt+i*.7,act:a,prev3:(lt<.4&&stPrevAct(sc,c.id))||'idle',k3:kk,want:moving?fdir:sp>=0&&sp!==i?Math.sign(xs[sp]-xs[i]):stTowardOthers(xs,i)});if(ch.wrap)stSwaddle(ctx,x0,r,lieA?Math.sign(lieA):fdir,lieA?2.25:1.55);else if(lieA)stBlanket(ctx,x0,gyc,FHc,r,pose.lie,Math.sign(lieA));stUnturn(r,M0,M1);/* a lying, crawling or popping figure: its head (and hands) back in scene space, so bubbles, effects and a carried child find them */r.x0=x0;r.gy=gyc;r.fh=FHc;heads[i]=r;if(rest&&rest.sides.length&&r.hold)tableArms.push([r.hold,rest.sides]);ctx.restore();if(hold&&cr.feed)stFeedArms(ctx,hold,cr.d,r);else if(hold&&cr.cradle)stCradleArms(ctx,hold);else if(hold)stCarryArm(ctx,hold,cr.d);
  const fxk=b.ending?'confetti':b.title?(i%2?'wave':'jump'):isSp&&b.mood==='love'?'love':['cheer','clap','laugh','surprise','sad','angry','scared','facepalm','dance','sleep','jump','shrug'].includes(a)?a:isSp&&a==='think'?'think':'';if(fxk&&!(b.calm&&/^(cheer|clap|confetti)$/.test(fxk))/* calm (the Mia cartoons): no confetti bursts (user: "vẫn có bắn pháo hoa lúc bà nói (bỏ đi)") */)fxList.push([fxk,r,i])};
 cast.map((_,i)=>i).sort((m,n)=>(carry.has(m)?1:0)-(carry.has(n)?1:0)).forEach(i=>drawOne(cast[i],i));
 /* a painted background can have a foreground layer (bgFg: the same picture cut out to the table and what stands on it,
    transparent elsewhere), drawn over the cast so people sit behind the table along its real outline
    (user: a straight cut left bodies "bị cắt… lơ lửng") */
 if(place==='media'&&MEDIA[b.bgMedia]&&MEDIA[b.bgFg]){const m=MEDIA[b.bgFg],el=m.el,mw=m.w||el.naturalWidth,mh=m.h||el.naturalHeight,s=Math.max(W/mw,H/mh);if(z>1.2)ctx.filter=`blur(${3*(R.scale||1)}px)`;ctx.drawImage(el,(W-mw*s)/2,(H-mh*s)/2,mw*s,mh*s);ctx.filter='none';for(const[h,sd]of tableArms)stTableArms(ctx,h,sd,edgeAt)}
 for(const[kd,r,i]of fxList)stFx(ctx,kd,r.head,r.r,lt,FH,i*31+7);
 ctx.restore();
 /* soft vignette */
 if(place!=='none'){const g=ctx.createRadialGradient(W/2,H*.45,Math.min(W,H)*.45,W/2,H*.5,Math.hypot(W,H)*.62);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(40,20,60,.18)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 /* teaching card, title, goodbye */
 let topY=0;if(b.card)topY=stCardDraw(ctx,b.card,W,H,lt);if(b.title)stBigTitle(ctx,b.title,W,H,lt);if(b.ending)stBigTitle(ctx,b.ending,W,H,lt);
 stMarkDraw(ctx,sc,lt,W,H,z,fx,fy);/* p4o.js: the dashed ring round what the line talks about */
 /* speech bubble in screen space with read-along highlight (or a narration card) */
 const txt=stClean(sc.script||''),kk=Math.max(0,Math.min(1,(lt-.1)/.25)),scr=p=>[(p[0]-fx)*z+W/2,(p[1]-fy)*z+H/2];
 ST_HIT[sc.id]=heads.map((r,i)=>{if(!r||!r.head)return null;if(r.box){const a=scr([r.box.x0,r.box.y0]),b2=scr([r.box.x1,r.box.y1]);return{id:cast[i].id,i,z,x:a[0],y:a[1],w:b2[0]-a[0],h:b2[1]-a[1]}}const fh=r.fh||FH,g0=r.gy||gy,cx0=r.x0!=null?r.x0:r.head[0],hw=Math.max(r.r*1.08,fh*.3),a=scr([Math.min(cx0,r.head[0])-hw,Math.min(r.head[1]-r.r*1.3,g0-fh*1.04)]),b2=scr([Math.max(cx0,r.head[0])+hw,g0+fh*.04]);return{id:cast[i].id,i,z,x:a[0],y:a[1],w:b2[0]-a[0],h:b2[1]-a[1]}}).filter(Boolean);
 let prog=1;if(txt){if(vm){const d0=voStart(sc);prog=(lt-d0)/Math.max(.3,vm.dur*.95)}else prog=(lt-.25)/Math.max(.5,estDur(txt)-.5)}
 ST_BUB[sc.id]=null;if(txt&&b.bubble!==false){const hs=sp>=0&&heads[sp];if(hs){const hp=scr(hs.head);ST_BUB[sc.id]=stBubble(ctx,txt,hp[0],hp[1]-hs.r*z,W,H,kk,(cast[sp]&&cast[sp].act)==='think',prog,topY,stBubbleFor(b,cast[sp]),stBubbleOpt(b))}
  else{ctx.save();ctx.globalAlpha=kk;const fs=Math.min(W,H)*.05;ctx.font=`600 ${fs}px "Be Vietnam Pro",sans-serif`;const words=txt.split(/\s+/),lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(ctx.measureText(t).width>W*.78&&cur){lines.push(cur);cur=w}else cur=t}if(cur)lines.push(cur);
   const by=Math.max(H*.05,topY+H*.015),bh=lines.length*fs*1.3+fs,bw=W*.86;ctx.fillStyle='rgba(255,244,194,.96)';ctx.strokeStyle='#2a2230';ctx.lineWidth=Math.min(W,H)*.005;ctx.beginPath();ctx.roundRect(W*.07,by,bw,bh,fs*.5);ctx.fill();ctx.stroke();
   ctx.fillStyle='#2a2230';ctx.textAlign='center';ctx.textBaseline='middle';lines.forEach((l,i)=>ctx.fillText(l,W/2,by+fs*.5+fs*1.3*(i+.5)));ctx.restore()}}}
const ST_CACHE=new Map();
function bkCacheSt(k,make){let c=ST_CACHE.get(k);if(c){ST_CACHE.delete(k);ST_CACHE.set(k,c);return c}c=make();ST_CACHE.set(k,c);while(ST_CACHE.size>8)ST_CACHE.delete(ST_CACHE.keys().next().value);return c}

/* ---------- script → scenes ---------- */
function stParse(raw){const lines=[];let cast=null,place='',title='';for(const l0 of stNormScript(raw).split('\n')){const l=l0.trim();if(!l)continue;let m=l.match(/^(nhân vật|characters?|cast)\s*:\s*(.+)$/i);if(m){cast=m[2];continue}m=l.match(/^(bối cảnh|địa điểm|setting|place)\s*:\s*(.+)$/i);if(m){if(lines.length)lines.push({kind:'place',text:m[2]});else place=m[2];continue}m=l.match(/^(tiêu đề|tên tập|title)\s*:\s*(.+)$/i);if(m){title=m[2];continue}
 if(/^\(.*\)$/.test(l)){lines.push({kind:'dir',text:stClean(l.slice(1,-1).trim()),card:stCard(l)});continue}
 m=l.match(/^([\p{L}][\p{L}\p{N} .'’-]{0,23}?)\s*(\[[^\]]+\])?\s*:\s*(.+)$/u);if(m){const tags=stTags((m[2]||'')+' '+m[3]);lines.push({kind:'say',name:m[1].trim(),text:stClean(m[3]),tags,raw:m[3],card:stCard(m[3])});continue}
 lines.push({kind:'narr',text:stClean(l),tags:stTags(l),card:stCard(l)})}return{lines,cast,place,title}}
function stPlaceOf(raw,sel){if(sel&&sel!=='auto')return sel;const r=String(raw||'');for(const[p,re]of ST_PLACE_KW)if(re.test(r))return p;return 'park'}
const ST_ADULT=/^(mẹ|má|bố|ba|cha|cô|thầy|bác|ông|bà|sếp|chị|anh|chú|dì|thím|mợ|cậu|phóng viên|giáo viên|bác sĩ|cô giáo|thầy giáo|chị chủ|khách|mom|mommy|mum|mummy|mother|dad|daddy|father|grandma|grandpa|granny|grandmother|grandfather|teacher|doctor|aunt|uncle|mr|mrs|ms)(\s|$|\.)/i; // English names too: an English family cartoon drew Mom and Dad as kids
function stLookFor(c,i,R){const g=c.gender||'';if(c.age==null&&!c.preset){const nm=(c.name||'').toLowerCase();if(/^(bé sơ sinh|sơ sinh|em bé|baby|bé bi|bé na)(\s|$)/.test(nm))c.age='toddler';else if(/^(ông|bà|cụ|grandma|grandpa|granny|grandmother|grandfather)(\s|$)/.test(nm))c.age='elder';else if(/^(anh|chị)(\s|$)/.test(nm)&&!ST_ADULT.test(nm))c.age='teen'}if(c.adult==null)c.adult=ST_ADULT.test(c.name||'')?1:0;if(!c.skin)c.skin=ST_SKIN[Math.floor(R()*3)];if(!c.hair)c.hair=g==='f'?['long','bun','bob'][Math.floor(R()*3)]:g==='m'?['short','spiky','short','bald'][Math.floor(R()*4)]:ST_HAIR[Math.floor(R()*ST_HAIR.length)];
 if(!c.hairCol)c.hairCol=c.age==='elder'?['#e0e0e0','#cfcfcf','#f1f1f1'][Math.floor(R()*3)]:ST_HAIRCOL[Math.floor(R()*ST_HAIRCOL.length)];if(!c.pants)c.pants=ST_PANTS[i%ST_PANTS.length];if(!c.look)c.look='cute';if(!c.acc)c.acc=c.look==='cute'?(g==='f'?['bow','bunny','cat','none'][i%4]:['cap','bear','none','cat'][i%4]):g==='f'?['bow','none','glasses'][i%3]:['cap','glasses','tie','none'][i%4];if(c.look==='cute'&&!c.hair2)c.hair=c.age==='elder'?(g==='f'?'bun':['short','bald'][Math.floor(R()*2)]):c.adult?(g==='f'?['bun','long','bob'][Math.floor(R()*3)]:['short','tuft','short'][Math.floor(R()*3)]):g==='f'?['pigtails','bangs','bun','curly'][Math.floor(R()*4)]:['tuft','bangs','curly','tuft'][Math.floor(R()*4)];if(c.adult&&c.look==='cute'&&['bunny','cat','bear'].includes(c.acc))c.acc=g==='f'?'none':'glasses';c.hair2=1;if(c.look==='cute'&&!c.cuteCol){c.color=['#ff8fab','#7ec8ff','#ffd166','#8fe3b0','#c3a6ff','#ffb38a'][i%6];c.pants=['#5b7fd6','#7a6bd1','#4fb3a5','#e08aa8'][i%4];c.cuteCol=1}}
function stickBuild(raw,o={}){const d=stParse(raw);if(!d.lines.some(l=>l.kind!=='place'))throw new Error('Kịch bản trống');const names=[],castInfo={},castKind={},R=drRng(o.seed||Date.now()&0xffff);
 if(d.cast)d.cast.split(/[,;]/).forEach(x=>{const m=x.trim().match(/^(.+?)\s*\(([^)]*)\)\s*$/),name=(m?m[1]:x).trim();if(name){names.push(name);castInfo[name.toLowerCase()]=m?gOf(m[2]):'';if(m&&stAnimalOf(m[2]))castKind[name.toLowerCase()]=stAnimalOf(m[2])}});
 for(const ln of d.lines)if(ln.kind==='say'&&!names.some(n=>n.toLowerCase()===ln.name.toLowerCase()))names.push(ln.name);
 const fresh=[];const chars=names.slice(0,6).map((n,i)=>{let c=P.chars.find(x=>x.name.toLowerCase()===n.toLowerCase());if(!c){c=newChar({name:n,gender:castInfo[n.toLowerCase()]||genderOfPerson(n),genderManual:castInfo[n.toLowerCase()]?1:0});P.chars.push(c);fresh.push(c)}
  if(castKind[n.toLowerCase()]&&fresh.includes(c)&&!c.sprite&&!c.preset)stApplyPreset(c,castKind[n.toLowerCase()]);if(o.look&&!c.look)c.look=o.look;stLookFor(c,i,R);if(o.look)c.look=o.look;const mine=d.lines.filter(x=>x.kind==='say'&&x.name===n).map(x=>x.text).join(' ');if(mine)c.lang=isVi(mine)?'vi':'en';if(!c.voice&&!fresh.includes(c))fresh.push(c);return c});try{assignVoices(fresh)}catch(e){console.warn('assignVoices',e);toast('Không tự chọn được giọng cho nhân vật: '+(e.message||e))}
 let strolling=false,sdir=1;const fixedPlace=o.legacy||o.bgMedia||(o.place&&o.place!=='auto'),firstP=d.lines.find(l=>l.kind==='place'),place=o.legacy?stPlaceOfLg(d.place+' '+raw,o.place):fixedPlace?stPlaceOf('',o.place):stPlaceGuess(d.place)||(firstP&&stPlaceGuess(firstP.text))||stPlaceOf(raw,''),shown=chars.slice(0,4),scenes=[];let curPlace=place;
 /* with scene headings, each scene shows only who is in it: who speaks there, or is named in its narration / directions */
 const seg=[];let nSeg=0;d.lines.forEach(l=>{if(l.kind==='place')nSeg++;seg.push(nSeg)});const inSeg={};
 if(nSeg)chars.forEach(c=>{const re=stWordRe(c.name);d.lines.forEach((l,k)=>{if(l.kind==='say'?l.name.toLowerCase()===c.name.toLowerCase():l.kind!=='place'&&re.test(l.text))(inSeg[seg[k]]=inSeg[seg[k]]||new Set()).add(c.id)})});
 d.lines.forEach((ln,i)=>{if(ln.kind==='place'){if(!fixedPlace)curPlace=stPlaceGuess(ln.text)||curPlace;return}const who=ln.kind==='say'?(chars.find(c=>c.name.toLowerCase()===ln.name.toLowerCase())||{}).id||'':'';const here=inSeg[seg[i]];let cast=(here&&here.size?chars.filter(c=>here.has(c.id)).slice(0,4):shown).map(c=>({id:c.id,act:'auto'}));if(who&&!cast.some(c=>c.id===who))cast=[...cast.slice(0,3),{id:who,act:'auto'}];
  let main='';if(ln.kind==='say'&&cast.some(c=>c.id===who)){const k=cast.find(c=>c.id===who),kw=stAct(ln.raw);k.act=ln.tags[0]||(ST_BODY_MOVES.includes(kw)?'talk':kw);main=k.act}
  else{const act=(ln.tags&&ln.tags[0])||stAct(ln.text);const named=cast.filter(c=>{const ch=P.chars.find(z=>z.id===c.id);return ch&&new RegExp('(^|\\s)'+ch.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(\\s|$|,)','i').test(ln.text)});(named.length?named:ln.kind==='dir'?cast:[]).forEach(c=>c.act=act==='talk'?'idle':act);main=act}
  {const mvs=stLineMoves(ln,chars,who);for(const c of cast){const mv=mvs[c.id];if(mv){c.mv=mv;c.act=stMoveAct(mv);if(mv.run)main='run'}}}
  {const t=ln.raw||ln.text||'';if(/(sang|về phía|về bên|qua|đi về)\s*(bên\s*)?(trái|left)|to the left|leftwards?/i.test(t))sdir=-1;else if(/(sang|về phía|về bên|qua|đi về)\s*(bên\s*)?(phải|right)|to the right|rightwards?/i.test(t))sdir=1;else if(!strolling)sdir=1}
  if(cast.some(c=>c.act==='stroll'))strolling=true;else if(strolling&&(cast.some(c=>c.mv)||/(dừng lại|đứng lại|dừng chân|\bstop)/i.test(ln.raw||ln.text||'')))strolling=false;
  const text=ln.kind==='dir'?'':ln.text,s=newScene({dur:ln.kind==='dir'?2.2:estDur(text)+.4,trans:{type:'none',d:0},bg:{...newScene().bg,type:'stick',place:curPlace,cast,who,bubble:o.bubble!==false,bstyle:o.bstyle||'auto',bhl:o.bhl||'auto',bfont:o.bfont||'',shot:'auto',motion:'none',bgMedia:o.bgMedia||'',...(o.legacy?{legacy:1}:{stroll:strolling?1:0,...(strolling?{strollDir:sdir}:{}),card:ln.card||'',mood:ST_LOVE.test(ln.raw||ln.text||'')?'love':'',enter:i===0?1:0})},texts:[]});s.script=text;s.speaker=who;
  const fx=ST_SFX[main];if(fx)s.ksfx=[{t:main==='run'?.05:.25,type:fx}];
  if(ln.card&&!text)s.dur=Math.max(s.dur,2.6);
  if(o.captions&&text)s.texts.push(newText({role:'sub',text,font:'Be Vietnam Pro',weight:800,size:56,color:'#ffffff',y:90,maxW:88,box:'box',boxColor:'#000000',boxOp:.6,shadow:'none',anIn:'fade',start:.1,inD:.25}));
  /* a new place (a new scene of the story): dissolve into it instead of cutting */
  {const pv=scenes[scenes.length-1];if(pv&&pv.bg.place!==s.bg.place&&pv.trans.type==='none')pv.trans={type:'whip',d:.45}/* a quick whip pan to the next place: livelier than a slow dissolve */}
  scenes.push(s)});
  if(o.bookends!==false&&!o.legacy){const all=shown.map(c=>({id:c.id,act:'cheer'})),title=o.title||d.title||'';
  if(title){const t0=newScene({dur:3,manualDur:true,trans:{type:'circleopen',d:.6},bg:{...newScene().bg,type:'stick',place,cast:shown.map((c,i)=>({id:c.id,act:i%2?'wave':'jump'})),who:'',bubble:false,shot:'wide',motion:'none',bgMedia:o.bgMedia||'',title,enter:1},texts:[]});t0.script='';t0.ksfx=[{t:.3,type:'tada'}];scenes[0].bg.enter=0;scenes.unshift(t0)}
  /* the closing line follows the language of the dialogue (an English script must not end in Vietnamese), and only speaks to
     "các bé" / "kids" when the characters are drawn in the cute style for children */
  const spoken=d.lines.filter(l=>l.kind!=='dir').map(l=>l.text).join(' '),vi=!spoken.trim()||isVi(spoken),kid=(o.look||'cute')==='cute',
   endT=o.endText!=null?o.endText:vi?(kid?'Hẹn gặp lại các bé!':'Hẹn gặp lại nhé!'):(kid?'See you next time, kids!':'See you next time!');if(endT){const e=newScene({dur:3.2,manualDur:true,trans:{type:'none',d:0},bg:{...newScene().bg,type:'stick',place:curPlace,cast:all,who:'',bubble:false,shot:'wide',motion:'none',bgMedia:o.bgMedia||'',ending:endT},texts:[]});e.script='';e.ksfx=[{t:.2,type:'tada'}];scenes[scenes.length-1].trans={type:'circleopen',d:.6};scenes.push(e)}}
 return{scenes,chars,place}}

/* ---------- ready-made scripts + a random script maker ---------- */
const ST_TEMPLATES=[
 ['gap','Gặp lại bạn cũ',`Nhân vật: Nam (nam), Lan (nữ)
Bối cảnh: công viên
Nam: Chào Lan! Lâu quá không gặp! [vẫy]
Lan: Ồ, Nam! Dạo này cậu đi đâu vậy?
Nam [chạy]: Mình vừa chạy xong năm cây số đấy!
Lan: Thật á? Giỏi quá trời luôn! [vỗ tay]
Nam: Hôm nay trời đẹp, mình đi dạo đi? [chỉ]
Lan: Hừm, để mình nghĩ đã.
Lan: Đi thôi! Yeah!
(Nam và Lan nhảy múa)`],
 ['ban','Bán hàng: khách hỏi giá',`Nhân vật: Chị chủ (nữ), Khách (nam)
Bối cảnh: cửa hàng
Khách: Chào chị, mẫu này giá bao nhiêu ạ? [chỉ]
Chị chủ: Dạ chào em! Mẫu này đang giảm năm mươi phần trăm luôn đó! [vẫy]
Khách: Thật á? Rẻ vậy sao chị?
Chị chủ: Hàng mới về, chất lượng xịn, bảo hành một năm nha em.
Khách: Hmm… để em nghĩ chút.
Chị chủ: Hôm nay mua hai tặng một đó em ơi!
Khách: Vậy chốt đơn luôn chị ơi! [hoan hô]
Chị chủ: Cảm ơn em nhiều nha! [cúi chào]`],
 ['review','Review sản phẩm',`Nhân vật: Mai (nữ)
Bối cảnh: phòng khách
Mai: Xin chào cả nhà! Hôm nay Mai review món đồ mới nè! [vẫy]
Mai: Nhìn nè, thiết kế nhỏ gọn, cầm rất vừa tay. [chỉ]
Mai: Ưu điểm thứ nhất: dùng cực kỳ dễ.
Mai: Nhược điểm hả? Hmm… chắc là hơi dễ nghiện thôi! [cười]
Mai: Chấm mười điểm! Nhớ theo dõi Mai nha! [hoan hô]`],
 ['phongvan','Phỏng vấn đường phố',`Nhân vật: Phóng viên (nữ), Bác Ba (nam), Bé Bin (nam)
Bối cảnh: đường phố
Phóng viên: Xin chào! Cho em hỏi một câu được không ạ? [vẫy]
Bác Ba: Ừ, hỏi đi cháu. [gật đầu]
Phóng viên: Bác thấy điều gì làm bác vui nhất mỗi ngày?
Bác Ba: Hmm… chắc là ly cà phê sáng!
Phóng viên: Còn em thì sao?
Bé Bin: Được nghỉ học ạ! Yeah! [nhảy]
Bác Ba: Haha, thằng bé này! [cười]`],
 ['vanphong','Văn phòng: deadline',`Nhân vật: Sếp (nam), Hùng (nam), Linh (nữ)
Bối cảnh: văn phòng
Sếp: Báo cáo tháng này đâu rồi Hùng? [giận]
Hùng: Dạ… em đang làm ạ. [nhún vai]
Sếp: Deadline là hôm nay đó!
Hùng: Trời ơi, thôi xong rồi! [ôm mặt]
Linh: Bình tĩnh! Mình làm xong giúp cậu rồi nè. [chỉ]
Hùng: Linh là nhất! Cảm ơn nha! [hoan hô]
Sếp: Tốt lắm! Cả nhóm được thưởng! [vỗ tay]`],
 ['lophoc','Lớp học vui',`Nhân vật: Cô giáo (nữ), Tí (nam), Na (nữ)
Bối cảnh: lớp học
Cô giáo: Chào các em! Hôm nay chúng ta học phép cộng nhé. [vẫy]
Cô giáo: Hai cộng hai bằng mấy nào?
Tí: Hmm… bằng năm ạ? [nghĩ]
Na: Không phải! Bằng bốn chứ! [chỉ]
Cô giáo: Đúng rồi, Na giỏi quá! [vỗ tay]
Tí: Trời ơi, em nhầm mất rồi! [ôm mặt]
Cô giáo: Không sao, lần sau cố lên nhé Tí! [gật đầu]`],
 ['cotich','Truyện cổ tích ngắn',`Nhân vật: Thỏ (nữ), Rùa (nam)
Bối cảnh: khu rừng
Ngày xửa ngày xưa, trong một khu rừng xanh…
Thỏ: Rùa ơi, thi chạy với tớ không? Tớ nhanh nhất rừng đấy! [nhảy]
Rùa: Được thôi, mình thi nào! [gật đầu]
(Thỏ chạy)
Thỏ: Haha, còn xa lắm, ngủ một giấc đã! [cười]
(Rùa đi bộ)
Rùa: Chậm mà chắc, mình về đích rồi! [hoan hô]
Thỏ: Trời ơi, mình ngủ quên mất! [ôm mặt]`],
 ['bep','Vào bếp',`Nhân vật: Mẹ (nữ), Bin (nam)
Bối cảnh: nhà bếp
Mẹ: Bin ơi, vào phụ mẹ nấu cơm nào! [vẫy]
Bin: Dạ! Hôm nay ăn gì vậy mẹ?
Mẹ: Món trứng chiên con thích nhất đó! [chỉ]
Bin: Yeah! Con đập trứng nha! [nhảy]
(Bin ngạc nhiên)
Bin: Ôi không, rơi mất quả trứng rồi! [ôm mặt]
Mẹ: Haha, không sao, mình làm lại! [cười]`],
 ['cafe','Hẹn ở quán cà phê',`Nhân vật: Tuấn (nam), Hoa (nữ)
Bối cảnh: quán cà phê
Tuấn: Hoa ơi, ở đây nè! [vẫy]
Hoa: Xin lỗi nha, mình đến trễ. [cúi chào]
Tuấn: Không sao! Cậu uống gì?
Hoa: Hmm… trà đào nha!
Tuấn: Mình có chuyện muốn nói… [nhún vai]
Hoa: Chuyện gì vậy? [ngạc nhiên]
Tuấn: Hôm nay… mình quên mang ví! [ôm mặt]
Hoa: Haha! Để mình mời cho! [cười]`],
 ['dem','Đi dạo phố đêm',`Nhân vật: Khoa (nam), Vy (nữ)
Bối cảnh: phố đêm
Vy: Phố đêm đẹp quá đi! [hoan hô]
Khoa: Nhìn kìa, có sao băng! [chỉ]
Vy: Thật á? Ước nhanh lên! [ngạc nhiên]
Khoa: Mình ước… được ăn bánh tráng nướng!
Vy: Haha, ước gì kỳ vậy! [cười]
(Khoa và Vy nhảy múa)`]];
const ST_RND={names:{m:['Nam','Tuấn','Hùng','Bin','Khoa','Minh','Tí','Long'],f:['Lan','Mai','Linh','Vy','Hoa','Na','Thảo','Bông']},
 places:[['công viên','park'],['quán cà phê','cafe'],['văn phòng','office'],['lớp học','school'],['cửa hàng','shop'],['nhà bếp','kitchen'],['đường phố','street'],['bãi biển','beach'],['phố đêm','night'],['phòng khách','home']],
 news:['mình vừa học nấu ăn','mình mới nuôi một con mèo','mình vừa trúng thưởng','mình mới mua xe đạp','mình đang tập nhảy','mình vừa nhận việc mới','mình đang học tiếng Anh','mình vừa làm bánh lần đầu'],
 twists:['nhưng con mèo thích ngủ trên bàn phím của mình','nhưng bánh cháy đen như than','nhưng phần thưởng là… một cái bút bi','nhưng mình chưa biết đi xe','nhưng mình nhảy toàn giẫm chân người khác','nhưng mình đi nhầm công ty','nhưng mình chỉ nhớ mỗi chữ hello'],
 reacts:['Thật á? Kể nghe đi!','Wow, giỏi vậy!','Ồ, rồi sao nữa?','Trời ơi, hay quá!'],
 ends:['Haha, đúng là chỉ có cậu!','Thôi, để mình giúp cho!','Trời ơi, cười đau bụng mất!','Lần sau rủ mình với nha!'],
 acts:['[vẫy]','[nhảy]','[chỉ]','[vỗ tay]','[ngạc nhiên]','[cười]','[ôm mặt]','[hoan hô]','[nhún vai]','[nghĩ]']};
function stRandomScript(seed){const R=drRng(seed||((Date.now()*7)&0x7fffffff)),pick=a=>a[Math.floor(R()*a.length)],a=pick(ST_RND.names.m),b=pick(ST_RND.names.f),pl=pick(ST_RND.places),nw=pick(ST_RND.news),tw=pick(ST_RND.twists);
 const lines=[`Nhân vật: ${a} (nam), ${b} (nữ)`,`Bối cảnh: ${pl[0]}`,`${a}: Chào ${b}! ${pick(['Đoán xem có chuyện gì nào!','Có tin vui nè!','Lại đây mình kể cái này!'])} [vẫy]`,`${b}: ${pick(['Chuyện gì vậy?','Kể nhanh đi!','Hả? Gì thế?'])} [ngạc nhiên]`,`${a}: ${nw[0].toUpperCase()+nw.slice(1)}! ${pick(ST_RND.acts)}`,
  `${b}: ${pick(ST_RND.reacts)} ${pick(['[vỗ tay]','[hoan hô]','[nghĩ]'])}`,`${a}: ${tw[0].toUpperCase()+tw.slice(1)}… [ôm mặt]`,`${b}: ${pick(ST_RND.ends)} [cười]`];
 if(R()<.6)lines.push(`(${a} và ${b} ${pick(['nhảy múa','nhảy lên','hoan hô'])})`);return lines.join('\n')}

/* ---------- dialog ---------- */
let ST_FACES=[];
let ST_PICK={};
/* the dialog itself is in p4j.js / p4k.js */
let ST_BGM=null;
/* add many Piper voices at once: files are paired by name (voice.onnx + voice.onnx.json) */
async function stImportVoices(files){const groups={};for(const f of files){const k=f.name.replace(/\.onnx\.json$/i,'').replace(/\.json$/i,'').replace(/\.onnx$/i,'');(groups[k]=groups[k]||[]).push(f)}let n=0;const bad=[];
 for(const[k,g]of Object.entries(groups)){if(!g.some(f=>/\.onnx$/i.test(f.name))){bad.push(k);continue}try{await piperAddFiles(g);n++}catch(e){bad.push(k)}}return{n,bad}}
/* the per-character table in the dialog: picture + voice + speed */
function stCastTable(){const box=$('#st-cast');if(!box)return;const d=stParse($('#st-txt').value),names=[];if(d.cast)d.cast.split(/[,;]/).forEach(x=>{const n=x.trim().replace(/\s*\([^)]*\)\s*$/,'');if(n&&!names.includes(n))names.push(n)});for(const l of d.lines)if(l.kind==='say'&&!names.includes(l.name))names.push(l.name);
 const rows=names.slice(0,6).map(n=>{const k=n.toLowerCase(),pk=ST_PICK[k]||(ST_PICK[k]={});if(pk.preset==null){const e=clFind(n);pk.preset=e?'lib:'+e.key:''}return `<div class="row" style="align-items:flex-end" data-stp="${esc(k)}"><label class="f"><span><b>${esc(n)}</b> · hình</span><select data-k="preset"><option value="">Tự chọn</option>${stPresetOpts(pk.preset)}<option value="img"${pk.preset==='img'?' selected':''}>🖼 Ảnh nhân vật của bạn…</option></select></label>
  <label class="f"><span>Giọng</span><select data-k="voice">${voiceOptsAll(pk.voice||'')}</select></label><label class="f"><span>Tốc độ</span><select data-k="rate">${[.8,.9,1,1.1,1.2,1.3].map(v=>`<option value="${v}"${(pk.rate||1)==v?' selected':''}>${v}×</option>`).join('')}</select></label><small class="note">${pk.img?esc(pk.img.name):''}</small></div>`}).join('');
 const nv=Object.keys(PIPER.stored||{}).length;box.innerHTML=(names.length?`<div class="grp">${rows}</div>`:'<p class="note">Chưa thấy nhân vật nào (viết dòng "Tên: lời").</p>')+`<div class="row"><button class="btn sm" data-m="st-vadd">➕ Thêm giọng AI (.onnx + .onnx.json, chọn nhiều)</button> <small class="note">Đang có ${nv} giọng AI. Nhân vật để “Theo giọng mặc định” sẽ tự được chia giọng như trước.</small></div>`;
 box.onchange=async e=>{const row=e.target.closest('[data-stp]');if(!row)return;const pk=ST_PICK[row.dataset.stp]||(ST_PICK[row.dataset.stp]={}),k=e.target.dataset.k,v=e.target.value;if(k==='rate')pk.rate=parseFloat(v);else pk[k]=v;
  if(k==='preset'&&v==='img'){const f=(await pick($('#fMulti'))).find(f=>/^image\//.test(f.type));if(f){pk.img=f;stCastTable()}else{pk.preset='';stCastTable()}}}}
async function stickGo(o){o=o||{};const rep0=o.replace!=null?o.replace:!!($('#st-rep')&&$('#st-rep').checked);const raw=o.text!=null?o.text:($('#st-txt')?$('#st-txt').value:'');if(!raw.trim()){toast('Chưa có kịch bản');return}const show=o.show||($('#st-show')&&$('#st-show').value)||'bubble',voice=o.voice!=null?o.voice:$('#st-voice')&&$('#st-voice').checked,fresh=o.fresh!=null?o.fresh:!$('#st-new')||$('#st-new').checked,
 look=o.look||($('#st-look')&&$('#st-look').value)||'cute',faces=o.faces||ST_FACES,bgFile=o.bgFile||ST_BGM,asp=o.aspect||($('#st-asp')&&$('#st-asp').value)||'',bstyle=o.bstyle||($('#st-bst')&&$('#st-bst').value)||'auto',bhl=o.bhl||($('#st-bhl')&&$('#st-bhl').value)||'auto',bfont=o.bfont!=null?o.bfont:($('#st-bfont')&&$('#st-bfont').value)||'';let place=o.place||($('#st-place')&&$('#st-place').value)||'auto';
 if(!o.quiet)modal(`<h2>Đang dựng hoạt hình…</h2><p class="note" id="st-st">Đang đọc kịch bản…</p><div class="prog"><i style="width:30%"></i></div>`);const say=t=>{const a=$('#st-st');if(a)a.textContent=t};
 try{let bgMedia='';if(bgFile){bgMedia=bgFile._mediaId&&MEDIA[bgFile._mediaId]?bgFile._mediaId:await loadVisual(bgFile);place='media'}
  if(!fresh&&rep0)P.scenes=[]; // sửa kịch bản rồi áp dụng lại: thay cảnh của video đang mở
  if(fresh){await saveProjectNow();const keepMusic={...P.music},keepVoice={...P.voice};P={...sample(),id:uid(),name:'Hoạt hình nhân vật',scenes:[],autoDur:true,autoFit:true,music:keepMusic,voice:keepVoice,chars:[]};if(asp&&ASPECTS[asp]){P.aspect=asp;P.w=ASPECTS[asp][0];P.h=ASPECTS[asp][1]}HS=[];HI=-1;selS=0;selT=0;setupPreview()}
  else if(asp&&ASPECTS[asp]&&asp!==P.aspect){P.aspect=asp;P.w=ASPECTS[asp][0];P.h=ASPECTS[asp][1];setupPreview()}
  P.src={k:o.legacy?'stick':'cast',text:raw}; // giữ kịch bản để mở lại sửa (p4v.js)
  P.storyTitle=stParse(raw).title||P.storyTitle||'';const r=stickBuild(raw,{place,bstyle,bhl,bfont,bubble:show!=='cap',captions:show!=='bubble',look,bgMedia,legacy:o.legacy,bookends:o.bookends,title:o.title,endText:o.endText});
  /* photo heads: match by file name, otherwise in order of appearance */
  await clLoad();for(const c of r.chars){const pk=ST_PICK[c.name.toLowerCase()]||{preset:clFind(c.name)?'lib:'+clFind(c.name).key:''};if(pk.preset&&pk.preset.startsWith('lib:')){say('Đang nạp ảnh nhân vật từ thư viện…');await clApply(c,clByKey(pk.preset.slice(4)))}else if(pk.preset&&pk.preset!=='img')stApplyPreset(c,pk.preset);if(pk.preset==='img'&&pk.img){say('AI đang tách nhân vật khỏi ảnh…');c.sprite=await loadVisual(pk.img);await stSprite(c.sprite)}if(pk.voice){c.voice=pk.voice;c.voiceManual=1}if(pk.rate)c.rate=pk.rate;/* the drawing style chosen in the dialog wins over the picture's own (pictures are cute chibis) */if(look)c.look=look}
  if(faces&&faces.length){say('AI đang cắt đầu từ ảnh…');const left=[...faces],fold=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]/g,'');const named=left.some(f=>r.chars.some(c=>fold(f.name.replace(/\.[^.]+$/,'')).includes(fold(c.name))));for(const c of r.chars){let k=left.findIndex(f=>fold(f.name.replace(/\.[^.]+$/,'')).includes(fold(c.name)));if(k<0){if(named)continue;k=0}const f=left.splice(k,1)[0];if(!f)break;await stSetPic(c,await loadVisual(f))}}
  const first=P.scenes.length;P.scenes.push(...r.scenes);selS=first;commit();renderAll();
  if(voice){say('Đang tạo giọng AI…');try{await genAll(true)}catch(e){console.warn('genAll',e);toast('Không tạo được giọng AI: '+(e.message||e))}for(const s of r.scenes)if(MEDIA[s.voice.media]){s.voice.delay=.15;fitVoice(s)}commit();renderAll()}
  if(!o.quiet)hideModal();toast(`Đã dựng ${r.scenes.length} cảnh · ${r.chars.length} nhân vật`);return r}catch(e){if(!o.quiet)hideModal();throw e}}
function stickProps(s){const b=s.bg,cast=b.cast||[];return `<div class="grp" data-pf="bg"><h3>🎬 Hoạt hình nhân vật</h3>${b.ending!=null?F.inp('b:ending','Chữ ở cảnh kết'):''}${b.title?F.inp('b:title','Tiêu đề mở đầu'):''}<div class="row">${F.sel('b:place','Bối cảnh',ST_PLACES.filter(p=>p[0]!=='auto'),0)}${F.sel('b:shot','Góc máy',[['auto','Tự đổi'],['wide','Toàn cảnh'],['close','Cận người nói']],0)}</div><div class="bar"><button class="btn sm" data-act="st-bgm">🖼 ${b.place==='media'&&b.bgMedia?'Đổi ảnh / video nền…':'Dùng ảnh / video của bạn làm nền…'}</button></div></div>
 <div class="grp" data-pf="char" data-pfl><h3>💬 Bong bóng thoại</h3>${F.chk('b:bubble','Hiện bong bóng thoại')}${stBubbleAllBtns()}${b.bubble!==false?`<div class="bar" style="align-items:flex-end">${F.sel('b:bstyle','Kiểu bong bóng',ST_BSTYLES)}${F.sel('b:bhl','Màu chữ đang đọc',ST_BHL)}${F.sel('b:bfont','Font chữ',stBubbleFonts())}</div><div class="bar"><button class="btn sm" data-act="bst-all">Dùng kiểu, màu, font bong bóng này cho mọi cảnh</button></div>`:''}
</div>
 ${cast.length?`<div class="grp" data-pf="char"><h3>🕺 Động tác trong cảnh</h3>`:''}${cast.map((c,i)=>{const ch=P.chars.find(z=>z.id===c.id);return `<label class="f" data-pfc="${esc(c.id)}"><span>${esc(ch?ch.name:'Nhân vật')}${c.id===b.who?' (đang nói)':''}</span><select data-stact="${i}">${ST_ACTS.map(a=>`<option value="${a[0]}"${(c.act||'auto')===a[0]?' selected':''}>${a[1]}</option>`).join('')}</select></label>`}).join('')}${cast.length?'</div>':''}
 <div class="grp" data-pf="char"><h3>Ngoại hình & giọng nhân vật (áp dụng cho mọi cảnh)</h3><div class="bar"><button class="btn sm" data-act="st-regen">🔊 Đọc lại lời các cảnh (sau khi đổi giọng)</button></div>${cast.map(c=>{const ch=P.chars.find(z=>z.id===c.id);if(!ch)return'';return `<div class="row" data-pfc="${esc(ch.id)}" style="align-items:flex-end"><label class="f"><span>${esc(ch.name)}</span><select data-stchar="${ch.id}" data-k="look">${ST_LOOKS.map(l=>`<option value="${l[0]}"${(ch.look||'cartoon')===l[0]?' selected':''}>${l[1]}</option>`).join('')}</select></label>
  ${ch.look==='3d'?`<label class="f"><span>Mô hình 3D</span><select data-stchar="${ch.id}" data-k="model3dSel">${st3Options(ch)}</select></label><button class="btn sm" data-act="m3d-pick" data-ch="${ch.id}" title="Tệp .glb có khung xương và chuyển động (Quaternius, Meshy, Mixamo…)">📦 Nhập .glb…</button><label class="ck"><input type="checkbox" data-stchar="${ch.id}" data-k="model3dTurn"${ch.model3dTurn?' checked':''}> Quay mặt lại</label>`:''}
  ${ch.sprite?`<label class="f"><span>Chiều cao</span><select data-stchar="${ch.id}" data-k="size">${ST_SIZES.map(s=>`<option value="${s[0]}"${(ch.size||'auto')===s[0]?' selected':''}>${s[0]==='auto'?s[1]+' ('+(ST_SIZES.find(z=>z[0]===stSizeGuess(ch))||[,''])[1]+')':s[1]}</option>`).join('')}</select></label>`:''}
  <label class="f"><span>Tóc</span><select data-stchar="${ch.id}" data-k="hair">${[['bangs','Mái bằng'],['pigtails','Hai chỏm'],['bun','Búi'],['curly','Xoăn'],['tuft','Chỏm dựng'],['short','Ngắn'],['long','Dài'],['bob','Bob'],['spiky','Dựng'],['bald','Trọc'],['sprout','Chỏm sơ sinh']].map(h=>`<option value="${h[0]}"${ch.hair===h[0]?' selected':''}>${h[1]}</option>`).join('')}</select></label>
  <label class="f"><span>Phụ kiện</span><select data-stchar="${ch.id}" data-k="acc">${[['none','Không'],['cap','Mũ'],['bow','Nơ'],['glasses','Kính'],['tie','Cà vạt'],['cat','Tai mèo'],['bunny','Tai thỏ'],['bear','Tai gấu'],['crown','Vương miện'],['tiara','Vương miện nhỏ'],['mask','Mặt nạ'],['chefhat','Mũ đầu bếp'],['policecap','Mũ cảnh sát'],['helmet','Mũ phi hành gia'],['headband','Khăn ninja'],['headphones','Tai nghe'],['starclips','Kẹp sao + micro'],['flower','Hoa cài tóc'],['pacifier','Ti giả'],['bonnet','Mũ sơ sinh'],['nonla','Nón lá'],['santahat','Mũ Noel'],['firehat','Mũ cứu hoả'],['hardhat','Mũ bảo hộ'],['beret','Mũ nồi hoạ sĩ'],['gradcap','Mũ tốt nghiệp'],['nursecap','Mũ y tá']].map(h=>`<option value="${h[0]}"${ch.acc===h[0]?' selected':''}>${h[1]}</option>`).join('')}</select></label>
  <label class="f"><span>Áo</span><input type="color" data-stchar="${ch.id}" data-k="color" value="${esc(ch.color||'#ff3d6e')}"></label><label class="f"><span>Da</span><input type="color" data-stchar="${ch.id}" data-k="skin" value="${esc(ch.skin||'#eebf98')}"></label>
  ${ch.sprite||ch.face?`<label class="f"><span>Ảnh quay về</span><select data-stchar="${ch.id}" data-k="faceDir">${[['','Tự nhận'],['l','Bên trái'],['r','Bên phải']].map(v=>`<option value="${v[0]}"${(ch.faceDir||'')===v[0]?' selected':''}>${v[1]}</option>`).join('')}</select></label>`:''}<label class="f"><span>Mẫu</span><select data-stchar="${ch.id}" data-k="preset"><option value="">—</option>${stPresetOpts(ch.preset)}</select></label>
  <label class="f"><span>Giọng</span><select data-stchar="${ch.id}" data-k="voice">${voiceOptsAll(ch.voice||'')}</select></label><label class="f"><span>Tốc độ</span><select data-stchar="${ch.id}" data-k="rate">${[.8,.9,1,1.1,1.2,1.3].map(v=>`<option value="${v}"${(ch.rate||1)==v?' selected':''}>${v}×</option>`).join('')}</select></label>
  <button class="btn sm" data-act="st-sprite" data-ch="${ch.id}">${ch.sprite?'🖼 Đổi ảnh nhân vật':'🖼 Ảnh nhân vật'}</button>${ch.sprite?`<button class="btn sm" data-act="st-nosprite" data-ch="${ch.id}">Bỏ ảnh NV</button>`:''}
  <button class="btn sm" data-act="st-face" data-ch="${ch.id}">${ch.face?'📷 Đổi ảnh mặt':'📷 Ảnh mặt thật'}</button>${ch.face?`<button class="btn sm" data-act="st-noface" data-ch="${ch.id}">Bỏ ảnh</button>`:''}</div>`}).join('')}</div>`}

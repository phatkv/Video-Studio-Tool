/* ===== Đồng dao, vè & bài hát thiếu nhi KHÔNG LỜI, tổng hợp ngay trong trình duyệt (offline, không tệp, không bản quyền) =====
   Bài hát quốc tế: giai điệu dân gian đã hết bản quyền, chép tay sang ký hiệu "C4 G4/2 R/.5" (nốt[/số phách], R = nghỉ),
   lấy nguyên từ scripts/generate-rhymes.py của Baby says.
   Đồng dao & vè: không có giai điệu chuẩn (vốn được đọc theo nhịp vỗ tay), nên tool tự viết giai điệu ĐI THEO DẤU THANH
   của lời (như cách người Việt ngân đồng dao): thanh sắc/ngã lên cao, huyền/nặng xuống thấp, trên ngũ cung Đô-Rê-Pha-Son-La.
   Thằng Bờm, Bà Còng đi chợ cố ý không có: bản phổ nhạc quen thuộc của chúng còn bản quyền (Phạm Duy, Phạm Tuyên). */
const RHYMES=[
 /* --- đồng dao (lời dân gian) --- */
 {k:'chichi',kind:'dd',name:'Chi chi chành chành',ico:'✋',bpm:138,lyrics:'Chi chi chành chành/Cái đanh thổi lửa/Con ngựa đứt cương/Ba vương ngũ đế/Bắt dế đi tìm/Ù à ù ập/Đóng sập cửa vào'},
 {k:'nuna',kind:'dd',name:'Nu na nu nống',ico:'🦶',bpm:138,lyrics:'Nu na nu nống/Cái cống nằm trong/Cái ong nằm ngoài/Củ khoai chấm mật/Phật ngồi phật khóc/Con cóc nhảy ra/Con gà ú ụ/Nhà mụ thổi xôi/Nhà tôi nấu chè/Tò vò chín khúc/Khúc nào được/Khúc nào thua/Thu chân nào vào'},
 {k:'keocua',kind:'dd',name:'Kéo cưa lừa xẻ',ico:'🪚',bpm:126,lyrics:'Kéo cưa lừa xẻ/Ông thợ nào khỏe/Về ăn cơm vua/Ông thợ nào thua/Về bú tí mẹ'},
 {k:'dungdang',kind:'dd',name:'Dung dăng dung dẻ',ico:'🚶',bpm:132,lyrics:'Dung dăng dung dẻ/Dắt trẻ đi chơi/Đến cửa nhà trời/Lạy cậu lạy mợ/Cho cháu về quê/Cho dê đi học/Cho cóc ở nhà/Cho gà bới bếp/Ù à ù ập/Ngồi sập xuống đây'},
 {k:'taptam',kind:'dd',name:'Tập tầm vông',ico:'🤲',bpm:120,lyrics:'Tập tầm vông/Tay không tay có/Tập tầm vó/Tay có tay không/Tay nào có/Tay nào không/Tay nào không/Tay nào có'},
 {k:'thadia',kind:'dd',name:'Thả đỉa ba ba',ico:'🐢',bpm:138,lyrics:'Thả đỉa ba ba/Chớ bắt đàn bà/Phải tội đàn ông/Cơm trắng như bông/Gạo tiền như nước/Đổ mắm đổ muối/Đổ chuối hạt tiêu/Đổ niêu nước chè/Đổ phải nhà nào/Nhà ấy phải chịu'},
 {k:'convoi',kind:'dd',name:'Con vỏi con voi',ico:'🐘',bpm:126,lyrics:'Con vỏi con voi/Cái vòi đi trước/Hai chân trước đi trước/Hai chân sau đi sau/Còn cái đuôi đi sau rốt/Tôi xin kể nốt/Cái chuyện con voi'},
 {k:'conmeo',kind:'dd',name:'Con mèo mà trèo cây cau',ico:'🐈',bpm:120,lyrics:'Con mèo mà trèo cây cau/Hỏi thăm chú chuột đi đâu vắng nhà/Chú chuột đi chợ đường xa/Mua mắm mua muối giỗ cha con mèo'},
 {k:'conga',kind:'dd',name:'Con gà cục tác lá chanh',ico:'🐔',bpm:120,lyrics:'Con gà cục tác lá chanh/Con lợn ủn ỉn mua hành cho tôi/Con chó khóc đứng khóc ngồi/Mẹ ơi đi chợ mua tôi đồng riềng'},
 {k:'bocac',kind:'dd',name:'Bồ các là bác chim ri',ico:'🐦',bpm:126,lyrics:'Bồ các là bác chim ri/Chim ri là dì sáo sậu/Sáo sậu là cậu sáo đen/Sáo đen là em tu hú/Tu hú là chú bồ các'},
 {k:'luango',kind:'dd',name:'Lúa ngô là cô đậu nành',ico:'🌽',bpm:126,lyrics:'Lúa ngô là cô đậu nành/Đậu nành là anh dưa chuột/Dưa chuột là ruột dưa gang/Dưa gang là nàng dưa hấu/Dưa hấu là cậu lúa ngô/Lúa ngô là cô đậu nành'},
 /* --- vè --- */
 {k:'vechim',kind:'ve',name:'Vè chim',ico:'🪶',bpm:144,lyrics:'Hay chạy lon xon/Là gà mới nở/Vừa đi vừa nhảy/Là em sáo xinh/Hay nói linh tinh/Là con liếu điếu/Hay nghịch hay tếu/Là cậu chìa vôi/Hay chao đớp mồi/Là chim chèo bẻo/Tính hay mách lẻo/Thím khách trước nhà/Hay nhặt lân la/Là bà chim sẻ/Có tình có nghĩa/Là mẹ chim sâu/Giục hè đến mau/Là cô tu hú/Nhấp nhem buồn ngủ/Là bác cú mèo'},
 {k:'venguoc',kind:'ve',name:'Vè nói ngược',ico:'🙃',bpm:132,lyrics:'Bao giờ cho đến tháng ba/Ếch cắn cổ rắn tha ra ngoài đồng/Hùm nằm cho lợn liếm lông/Một chục quả hồng nuốt lão tám mươi/Nắm xôi nuốt trẻ lên mười/Con gà be rượu nuốt người lao đao/Lươn nằm cho trúm bò vào/Một đàn cào cào đuổi bắt cá rô'},
 {k:'vecon',kind:'ve',name:'Vè con vật (lời mới)',ico:'🐷',bpm:144,lyrics:'Ve vẻ vè ve/Nghe vè con vật/Gáy vang ò ó/Là anh gà trống/Ủn ỉn đòi ăn/Là chú heo con/Gâu gâu lon ton/Là em cún nhỏ/Meo meo rình chuột/Là chị mèo mun/Ộp ộp nhảy tưng/Là chàng ếch cốm/Quạc quạc lom khom/Là đàn vịt bầu/Ve vẻ vè ve/Nghe vè con vật'},
 {k:'vequa',kind:'ve',name:'Vè trái cây (lời mới)',ico:'🍉',bpm:144,lyrics:'Ve vẻ vè ve/Nghe vè trái cây/Tròn tròn đỏ au/Là quả cà chua/Vỏ vàng cong cong/Là quả chuối tiêu/Gai góc thật nhiều/Là quả sầu riêng/Mắt mọc liền liền/Là quả dứa thơm/Ruột đỏ như son/Là quả dưa hấu/Ve vẻ vè ve/Nghe vè trái cây'},
 /* --- bài hát thiếu nhi quốc tế (giai điệu dân gian, hết bản quyền; chép từ Baby says) --- */
 {k:'buomvang',kind:'qt',name:'Kìa con bướm vàng',ico:'🦋',bpm:112,notes:'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4/2 E4 F4 G4/2 G4/.5 A4/.5 G4/.5 F4/.5 E4 C4 G4/.5 A4/.5 G4/.5 F4/.5 E4 C4 C4 G3 C4/2 C4 G3 C4/2'},
 {k:'twinkle',kind:'qt',name:'Ngôi sao lấp lánh',ico:'⭐',bpm:104,notes:'C4 C4 G4 G4 A4 A4 G4/2 F4 F4 E4 E4 D4 D4 C4/2 G4 G4 F4 F4 E4 E4 D4/2 G4 G4 F4 F4 E4 E4 D4/2 C4 C4 G4 G4 A4 A4 G4/2 F4 F4 E4 E4 D4 D4 C4/4'},
 {k:'chocho',kind:'qt',name:'Hans bé nhỏ (Hänschen klein)',ico:'🌼',bpm:112,tr:2,notes:'G4 E4 E4/2 F4 D4 D4/2 C4 D4 E4 F4 G4 G4 G4/2 G4 E4 E4/2 F4 D4 D4/2 C4 E4 G4 G4 C4/4'},
 {k:'rowboat',kind:'qt',name:'Chèo thuyền nhẹ nhàng',ico:'🚣',bpm:100,notes:'C4 C4 C4/.67 D4/.33 E4 E4/.67 D4/.33 E4/.67 F4/.33 G4/2 C5/.33 C5/.33 C5/.33 G4/.33 G4/.33 G4/.33 E4/.33 E4/.33 E4/.33 C4/.33 C4/.33 C4/.33 G4/.67 F4/.33 E4/.67 D4/.33 C4/2'},
 {k:'marylamb',kind:'qt',name:'Mary có chú cừu con',ico:'🐑',bpm:108,notes:'E4 D4 C4 D4 E4 E4 E4/2 D4 D4 D4/2 E4 G4 G4/2 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4/4'},
 {k:'macdonald',kind:'qt',name:'Ông McDonald có trang trại',ico:'🚜',bpm:112,notes:'C4 C4 C4 G3 A3 A3 G3/2 E4 E4 D4 D4 C4/2 C4 C4 C4 G3 A3 A3 G3/2 E4 E4 D4 D4 C4/2 G4/.5 G4/.5 C4/.5 C4/.5 C4/.5 C4/.5 R/.5 G4/.5 G4/.5 C4/.5 C4/.5 C4/.5 C4/.5 R/.5 C4/.5 C4/.5 C4/.5 C4/.5 C4/.5 C4/.5 C4/.5 C4/.5 C4 C4 C4 C4 G3 A3 A3 G3/2 E4 E4 D4 D4 C4/4'},
 {k:'spider',kind:'qt',name:'Chú nhện nhỏ',ico:'🕷',bpm:104,notes:'C4 C4 C4 D4 E4 E4 E4 D4 C4 D4 E4 C4/2 E4 E4 F4 G4/2 G4 F4 E4 F4 G4 E4/2 C4 C4 C4 D4 E4 E4 E4 D4 C4 D4 E4 C4/2 C4 C4 C4 D4 E4 E4 E4 D4 C4 D4 E4 C4/4'},
 {k:'rain',kind:'qt',name:'Mưa ơi đi đi',ico:'🌧',bpm:100,notes:'G4 E4 G4 E4/2 A4 A4 G4 G4 E4/2 G4 E4 G4 E4/2 A4 A4 G4 G4 E4/4'},
 {k:'london',kind:'qt',name:'Cầu London',ico:'🌉',bpm:112,notes:'G4/.5 A4/.5 G4/.5 F4/.5 E4/.5 F4/.5 G4 D4/.5 E4/.5 F4 E4/.5 F4/.5 G4 G4/.5 A4/.5 G4/.5 F4/.5 E4/.5 F4/.5 G4 D4 G4 E4 C4/4'},
 {k:'buns',kind:'qt',name:'Bánh nóng đây',ico:'🥯',bpm:100,notes:'E4 D4 C4/2 E4 D4 C4/2 C4/.5 C4/.5 C4/.5 C4/.5 D4/.5 D4/.5 D4/.5 D4/.5 E4 D4 C4/2'},
 {k:'jingle',kind:'qt',name:'Jingle Bells',ico:'🔔',bpm:126,notes:'E4 E4 E4/2 E4 E4 E4/2 E4 G4 C4 D4 E4/4 F4 F4 F4 F4 F4 E4 E4 E4 E4 D4 D4 E4 D4/2 G4/2 E4 E4 E4/2 E4 E4 E4/2 E4 G4 C4 D4 E4/4 F4 F4 F4 F4 F4 E4 E4 E4 G4 G4 F4 D4 C4/4'}];
const RH_KIND=[['dd','👐 Đồng dao'],['ve','📣 Vè'],['qt','🌍 Bài hát thiếu nhi quốc tế']];
const RH_STEP={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const rhMidi=n=>12*(+n.slice(n[1]==='#'||n[1]==='b'?2:1)+1)+RH_STEP[n[0]]+(n[1]==='#'?1:n[1]==='b'?-1:0);
/* dấu thanh của một tiếng: 0 ngang, 1 huyền, 2 sắc, 3 hỏi, 4 ngã, 5 nặng */
const rhTone=w=>{const d=w.normalize('NFD');return d.includes('̀')?1:d.includes('́')?2:d.includes('̉')?3:d.includes('̃')?4:d.includes('̣')?5:0};
/* lời → giai điệu theo dấu thanh: mỗi tiếng một phách, tiếng cuối câu ngân dài cho tròn câu (số phách chẵn), kết về Đô */
function rhChant(lyrics){const PITCH=[67,62,69,65,72,60],out=[],lines=lyrics.split('/');let run=0;
 lines.forEach((ln,li)=>{const ws=ln.trim().split(/\s+/),n=ws.length,len=Math.ceil((n+1)/2)*2;
  ws.forEach((w,i)=>{const tn=rhTone(w);let m=PITCH[tn];if(tn===0){run++;if(run>=3){m=69;run=0}}else run=0;
   if(li===lines.length-1&&i===n-1)m=60;out.push([m,i===n-1?len-n+1:1])})});return out}
const rhParse=s=>s.split(/\s+/).map(t=>{const[n,b]=t.split('/');return[n==='R'?null:rhMidi(n),+(b||1)]});
/* hợp âm I/IV/V cho từng ô nhịp theo các nốt trong ô (giống Baby says) */
function rhChords(mel,bar){const W=[],CH=[[0,4,7],[5,9,0],[7,11,2]],ROOT=[48,53,43];let at=0;
 for(const[m,b]of mel){if(m!=null){const i=Math.floor(at/bar);W[i]=W[i]||{};W[i][m%12]=(W[i][m%12]||0)+b}at+=b}
 return[...Array(Math.ceil(at/bar))].map((_,i)=>{const w=W[i]||{};let best=0,bs=-1;CH.forEach((c,k)=>{const s=c.reduce((a,pc)=>a+(w[pc]||0),0);if(s>bs){bs=s;best=k}});return CH[best].map(pc=>ROOT[best]+((pc-ROOT[best]%12+12)%12))})}
async function rhCompose(key){const R=RHYMES.find(x=>x.k===key);if(!R)throw new Error('Không có bài này');
 const sr=44100,beat=60/R.bpm,chant=R.kind!=='qt',mel=chant?rhChant(R.lyrics):rhParse(R.notes),tr=R.tr||0,bar=chant?2:4,
  beats=mel.reduce((a,x)=>a+x[1],0),dur=(Math.ceil(beats/bar)*bar+(chant?2:4))*beat,c=new OfflineAudioContext(2,Math.ceil(dur*sr),sr),
  out=c.createDynamicsCompressor();out.threshold.value=-12;out.ratio.value=3;out.connect(c.destination);
 /* vang nhẹ: vài nhịp dội */const wet=c.createGain(),dly=[];wet.gain.value=.45;wet.connect(out);for(const[ms,lv]of[[37,.3],[61,.22],[89,.16],[127,.11],[173,.08]]){const d=c.createDelay(1),g=c.createGain();d.delayTime.value=ms/1000;g.gain.value=lv;d.connect(g).connect(wet);dly.push(d)}
 const send=n=>{n.connect(out);dly.forEach(d=>n.connect(d))},hz=m=>440*Math.pow(2,(m+tr-69)/12),
  sine=(f,t,len,vol,att,dec,pan)=>{const o=c.createOscillator(),g=c.createGain(),p=c.createStereoPanner();o.frequency.value=f;p.pan.value=pan||0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);
   if(dec)g.gain.setTargetAtTime(0,t+att,1/dec);else g.gain.setTargetAtTime(0,t+Math.max(att,len-.18),.06);o.connect(g).connect(p);send(p);o.start(t);o.stop(t+len+(dec?5/dec:.4))},
  /* hộp nhạc: các họa âm lệch, mỗi họa âm tắt một tốc độ */
  box=(f,t,len)=>{for(const[r,l,d]of[[1,1,3.2],[2,.42,4.6],[3,.18,6.5],[4.2,.1,8.5],[5.4,.06,11]])if(f*r<16000)sine(f*r,t,len,.17*l,.004,d,.1);sine(f*8.3,t,.02,.05,.002,90,.1)},
  /* mõ gỗ cho đồng dao, vè */
  mo=(t,v)=>{sine(780,t,.05,v,.002,38,-.25);sine(1180,t,.03,v*.4,.002,60,-.25)};
 let at=0;for(const[m,b]of mel){if(m!=null)box(hz(m),at*beat,b*beat);at+=b}
 rhChords(mel,bar).forEach((ch,i)=>ch.forEach(m=>{sine(hz(m),i*bar*beat,bar*beat,.03,.1,0,-.1);sine(hz(m)*2,i*bar*beat,bar*beat,.008,.1,0,-.1)}));
 if(chant)for(let q=0;q<Math.ceil(beats);q++)mo(q*beat,q%2?.08:.16);
 const buf=await c.startRendering();let pk=0;for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);for(let i=0;i<d.length;i+=2)pk=Math.max(pk,Math.abs(d[i]))}
 const k=pk>0?.89/pk:1,fd=Math.floor(sr*.03);for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);for(let i=0;i<d.length;i++)d[i]*=k;for(let i=0;i<fd;i++){d[i]*=i/fd;d[d.length-1-i]*=i/fd}}
 return{buf,bpm:R.bpm,name:R.name}}
/* đặt bài vào hàng nhạc nền của dự án (lặp lại cho hết video) */
async function rhymeMusic(key){const R=RHYMES.find(x=>x.k===key),r=await rhCompose(key),id=await loadAudio(mzWav(r.buf,`${R.name} (không lời).wav`));
 P.music.media=id;P.music.loop=true;P.music.offset=0;P.music.mood=null;P.music.rhyme={k:R.k,id};if(!(P.music.vol>0))P.music.vol=.35;try{MEDIA[id].beatInfo=detectBeats(MEDIA[id].buf)}catch(e){}
 commit();renderTimeline();if(tab==='audio')renderProps();if(playing){stopAudio();startAudio(T)}return id}
const rhymePanel=()=>{const cur=P.music.rhyme&&P.music.rhyme.id===P.music.media&&MEDIA[P.music.media]&&P.music.rhyme,R=cur&&RHYMES.find(x=>x.k===cur.k);
 return `<details class="mood rhymes"${cur?' open':''}><summary class="note" style="cursor:pointer">🎶 <b>Đồng dao, vè &amp; bài hát thiếu nhi không lời</b> (${RHYMES.length} bài, dùng thoải mái)</summary>${RH_KIND.map(([kd,lb])=>`<p class="note" style="margin:8px 0 2px">${lb}</p><div class="tg">${RHYMES.filter(x=>x.kind===kd).map(x=>`<button data-rhyme="${x.k}" aria-pressed="${!!cur&&cur.k===x.k}"${x.lyrics?` title="${esc(x.lyrics.split('/').slice(0,4).join(', '))}…"`:''}>${x.ico} ${esc(x.name)}</button>`).join('')}</div>`).join('')}<p class="note">Đồng dao và vè không có giai điệu cố định: tool tự viết giai điệu theo dấu thanh của lời, kèm tiếng mõ giữ nhịp.</p>${R?`<div class="bar"><span class="tag">Đang dùng: ${esc(R.name)}</span></div>`:''}</details>`};
let RH_BUSY=false;
$('#pp').addEventListener('click',async e=>{const b=e.target.closest('[data-rhyme]');if(!b)return;e.stopImmediatePropagation();if(RH_BUSY)return;RH_BUSY=true;b.disabled=true;toast('Đang tạo nhạc…');
 try{await rhymeMusic(b.dataset.rhyme);toast('Đã thêm nhạc nền · bấm ▶ để nghe')}catch(z){toast('Không tạo được nhạc: '+(z.message||z))}finally{b.disabled=false;RH_BUSY=false}},true);


/* ---------- photo / video framing and cutting ----------
   Framing (per media scene, on bg): zoom 1–3×, px / py pick which part stays in frame (-1 = left/top edge, 1 = right/bottom
   edge; only moves when the picture is larger than the frame), rot 0/90/180/270, flip (mirror). drawMedia applies them.
   splitScene cuts a scene in two at the playhead; for a video the second half continues the clip where the first stopped. */
const FR_DEF={zoom:1,px:0,py:0,rot:0,flip:false};
const frIsSet=b=>(+b.zoom||1)!==1||+b.px||+b.py||+b.rot||!!b.flip;
function frameProps(s,m){const b=s.bg;for(const k in FR_DEF)if(b[k]==null)b[k]=FR_DEF[k];const ci=cineOn(b,m);
 return `<div class="row">${F.rng('b:zoom','Phóng to',1,3,.05,'×')}${F.sel('b:rot','Xoay',[[0,'Không xoay'],[90,'Xoay phải 90°'],[180,'Lộn ngược 180°'],[270,'Xoay trái 90°']])}</div>
 <div class="row">${F.rng('b:px','Phần giữ lại: trái ↔ phải',-1,1,.05)}${F.rng('b:py','Phần giữ lại: trên ↔ dưới',-1,1,.05)}</div>
 <div class="bar" style="align-items:center">${F.chk('b:flip','Lật gương')}${frIsSet(b)?'<button class="btn sm" data-act="fr-reset">Đặt lại khung</button>':''}<button class="btn sm" data-act="split" title="Kéo vạch thời gian tới chỗ muốn cắt rồi bấm">✂ Tách cảnh tại vạch đang xem</button></div>
 <p class="note">${ci?'Đang bật “Chuyển động máy quay” AI: phóng to / chọn phần / xoay chỉ áp dụng khi tắt chuyển động đó.':'Phóng to rồi kéo “Phần giữ lại” để cắt khung (ví dụ giữ khuôn mặt trong ảnh ngang). Tách cảnh để cắt bỏ một đoạn giữa clip: tách hai lần rồi xoá cảnh ở giữa.'}</p>`}
function splitScene(i){const s=P.scenes[i],x=TL()[i];if(!s||!x)return;const lt=Math.round((T-x.start)*10)/10;
 if(!(lt>=.3&&lt<=s.dur-.3)){toast('Kéo vạch thời gian vào giữa cảnh '+(i+1)+' (tới chỗ muốn cắt) rồi bấm lại');return}
 const c=JSON.parse(JSON.stringify(s)),m=MEDIA[s.bg.media];c.id=uid();c.dur=Math.round((s.dur-lt)*10)/10;s.dur=lt;s.manualDur=c.manualDur=true;
 if(m&&m.kind==='video')c.bg.vin=Math.round(((+s.bg.vin||0)+lt/(+s.bg.vslow||1))*100)/100;
 /* words, voice and stickers stay on the first part; the cut itself is seamless, the old transition moves to the second part */
 c.texts=[];c.sprites=[];c.script='';c.voice={...c.voice,media:''};s.trans={...s.trans,type:'none'};
 P.scenes.splice(i+1,0,c);selS=i+1;selT=0;commit();renderAll();seek(TL()[selS].start+.01);toast(`Đã tách: cảnh ${i+1} dài ${s.dur.toFixed(1)}s, cảnh ${i+2} dài ${c.dur.toFixed(1)}s`)}

/* the still picture shown before anything is played: a moment of the first scene where its words are already in
   (texts usually animate in from 0, which would show an empty frame); playing still starts from 0 */
function posterT(){const s=P.scenes[0];if(!s)return 0;/* a cartoon's first scene: the characters have walked in */if(s.bg&&s.bg.type==='stick')return Math.min(s.dur-.05,1.4);const st=(s.texts||[]).map(L=>+L.start||0);if(!st.length||!Math.max(...st))return 0;return Math.min(s.dur-.05,Math.max(...st)+.7)}

/* ---------- sound checks ---------- */
/* iPhone: let the page's sound play even when the ring/silent switch is on silent (Safari 16.4+) */
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
const VIS_ERR=(f,why)=>`Không mở được “${f.name}”${/\.(heic|heif)$/i.test(f.name)||/heic|heif/i.test(f.type||'')?' (ảnh HEIC của iPhone: '+(why&&/HEVC|WebCodecs/.test(why.message||'')?'máy chưa có bộ giải mã HEVC — trên Windows cài “HEVC Video Extensions” từ Microsoft Store rồi mở lại':'không chuyển được')+')':''}. Hãy dùng ảnh JPG, PNG, WEBP hoặc video MP4. Trên iPhone: Cài đặt → Camera → Định dạng → Tương thích nhất, hoặc gửi ảnh qua Zalo/Messenger rồi tải về (ảnh sẽ thành JPG).`;
/* choose one picture or clip and check right away that it opens: returns its media id, or null after saying why */
async function pickVisual(){const f=(await pick($('#fMulti'))).find(f=>/^(image|video)\//.test(f.type)||/\.(jpe?g|png|webp|gif|bmp|avif|heic|heif|mp4|m4v|mov|webm)$/i.test(f.name));if(!f)return null;try{const id=await loadVisual(f);f._mediaId=id;return f}catch(e){toast(e.message||String(e));return null}}
const AUDIO_ERR=f=>`Không đọc được tệp âm thanh “${f.name}”. Hãy dùng MP3, M4A, AAC, WAV hoặc OGG (tệp ghi âm của Zalo/iPhone dạng .amr, .caf, .wma: đổi sang MP3 trước).`;
const bufPeak=b=>{let p=0;for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let i=0;i<d.length;i+=4){const v=Math.abs(d[i]);if(v>p)p=v}}return p};
const projHasSound=()=>!!(MEDIA[P.music.media]||P.scenes.some(s=>MEDIA[s.voice.media]||s.bg.keepAudio)||(P.kids&&P.kids.music));

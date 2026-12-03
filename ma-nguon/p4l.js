
/* ---------- cartoon studio: live preview and voice audition ----------
   stuStage draws one moment of the preview (place, cast, who is speaking, the line); stuPlay runs through the script
   lines in that box — speaker turned to the others, mouth moving, gesture as chosen or guessed — and lights up the line
   being played. stuHear plays a character's own first line in the voice the build will give them. */
const STU_BG={};let STU_RUN=null;
const stuBgOf=(p,W,H,gy)=>{const k=p+'|'+W+'|'+H;return STU_BG[k]||(STU_BG[k]=(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');try{x.drawImage(stSetFar(p,W,H,gy),0,0);x.drawImage(stSetNear(p,W,H,gy),0,0)}catch(e){}return c})())};
const stuGuessAct=t=>{for(const[a,re]of ST_KW)if(re.test(t))return a;return'talk'};
const stuSecs=r=>Math.max(1.8,String(r.text).trim().split(/\s+/).length/2.6+.8);
/* fr: {i: line index, t: seconds into it} or null for the still picture of the first line */
function stuStage(fr){const cv=$('#stu-stage');if(!cv)return;const S=STU,[W,H]=S.asp==='16:9'?[300,169]:S.asp==='1:1'?[210,210]:[150,266],gy=H*.84,x=cv.getContext('2d');
 if(cv.width!==W*2||cv.height!==H*2){cv.width=W*2;cv.height=H*2;cv.style.width=W+'px';cv.style.height=H+'px'}x.setTransform(2,0,0,2,0,0);x.clearRect(0,0,W,H);
 if(ST_BGM){const m=MEDIA[ST_BGM._mediaId];if(m&&m.el&&m.w){const k=Math.max(W/m.w,H/m.h);x.drawImage(m.el,(W-m.w*k)/2,(H-m.h*k)/2,m.w*k,m.h*k)}else{x.fillStyle='#3a3a4c';x.fillRect(0,0,W,H);x.fillStyle='#ccc';x.font='11px sans-serif';x.textAlign='center';x.fillText('🖼 '+ST_BGM.name.slice(0,28),W/2,16)}}
 else{let pl=S.place==='auto'?stPlaceOf(stuText(),''):S.place;if(S.place==='auto'){const live=S.rows.filter(r=>String(r.text).trim()&&r.who!=='_t'&&r.who!=='_p'),row=fr?live[fr.i]:live[0],k=S.rows.indexOf(row),ps=S.rows.slice(0,k<0?0:k).filter(r=>r.who==='_p'),pf=S.rows.find(r=>r.who==='_p');pl=(ps.length?stPlaceGuess(ps[ps.length-1].text):pf&&k<S.rows.indexOf(pf)?stPlaceGuess(pf.text):'')||pl}x.drawImage(stuBgOf(pl,W,H,gy),0,0,W,H)}
 const live=S.rows.filter(r=>String(r.text).trim()&&r.who!=='_t'&&r.who!=='_p'),row=fr?live[fr.i]:live.find(r=>stuIsChar(r.who)),t=fr?fr.t:1,n=S.cast.length,slot=W*.9/Math.max(1,n),ch=Math.min(H*(S.asp==='9:16'?.34:.5),slot*1.15),pos=S.cast.map((c,i)=>W*.05+slot*(i+.5));
 const spk=row&&stuIsChar(row.who)?S.cast.findIndex(c=>c.name===row.who):-1;
 S.cast.forEach((c,i)=>{const cx=pos[i],chH=ch;
  if(c.img){const im=c._im||(c._im=Object.assign(new Image(),{src:stuThumb(c)}));if(!im.complete){im.onload=()=>stuStage(fr);return}const ch=chH*stSizeOf({name:c.name,lib:c.img.name}),w=ch*im.naturalWidth/Math.max(1,im.naturalHeight),b=i===spk&&fr?Math.abs(Math.sin(t*9))*ch*.02:0;x.drawImage(im,cx-w/2,gy-ch-b,w,ch);return}
  if(!c.preset||c.preset.startsWith('lib:'))return;
  const me=i===spk,act=me?(row.act||stuGuessAct(row.text)):'idle',side=spk>=0&&!me?Math.sign(pos[spk]-cx):n>1?Math.sign(W/2-cx):0,yaw=me&&n>1?.45*Math.sign(W/2-cx||1):.35*side;
  try{const q={name:c.name,look:S.look};stApplyPreset(q,c.preset);q.look=S.look;stCharacter(x,{cx,gy,H:ch,ch:q,look:0,mk:me&&fr?.25+.35*Math.abs(Math.sin(t*13)):0,blink:fr&&(t*1.3+i)%3.2<.12?1:0,t:t+i,boil:0,seed:i+1,pose:{...stPose(act,t,1,{toward:side}),yaw}})}catch(e){}});
 if(!row)return;const txt=String(row.text).trim();x.font='600 10px "Be Vietnam Pro",sans-serif';x.textBaseline='middle';x.textAlign='center';
 const fit=(s,mw)=>{if(x.measureText(s).width<=mw)return s;while(s.length>3&&x.measureText(s+'…').width>mw)s=s.slice(0,-1);return s+'…'};
 const cap=s=>{const q=fit(s,W*.92);x.fillStyle='rgba(0,0,0,.62)';x.fillRect(0,H-22,W,22);x.fillStyle='#fff';x.fillText(q,W/2,H-11)};
 if(spk<0){cap((row.who==='_d'?'🎬 ':'')+txt);return}
 if(S.show!=='cap'){const s=fit(txt,W*.62),w=x.measureText(s).width+14,bx=clamp(pos[spk]-w/2,4,W-w-4),by=Math.max(4,gy-ch-30);x.fillStyle='#fff';x.strokeStyle='#333';x.lineWidth=1;x.beginPath();x.roundRect(bx,by,w,20,9);x.fill();x.stroke();x.fillStyle='#222';x.fillText(s,bx+w/2,by+10)}
 if(S.show!=='bubble')cap(txt)}
/* ▶ play the script in the preview box (silent, at about speaking speed); any change to the dialog stops it */
function stuPlay(){if(STU_RUN){stuStop();return}const live=STU.rows.filter(r=>String(r.text).trim()&&r.who!=='_t'&&r.who!=='_p');if(!live.length){toast('Chưa có lời để chạy thử');return}
 const all=STU.rows,ends=[];let acc=0;for(const r of live){acc+=stuSecs(r);ends.push(acc)}const t0=performance.now(),btn=$('#stu-play');if(btn)btn.textContent='■ Dừng';
 const mark=i=>{document.querySelectorAll('#stu .stu-row.playing').forEach(e=>e.classList.remove('playing'));const el=document.querySelector(`#stu .stu-row[data-ri="${all.indexOf(live[i])}"]`);if(el){el.classList.add('playing');el.scrollIntoView({block:'nearest'})}};
 let cur=-1;const step=()=>{if(!STU_RUN||!$('#stu-stage'))return stuStop();const s=(performance.now()-t0)/1000,i=ends.findIndex(e=>s<e);if(i<0)return stuStop();if(i!==cur){cur=i;mark(i)}stuStage({i,t:s-(i?ends[i-1]:0)});STU_RUN.raf=requestAnimationFrame(step)};
 STU_RUN={raf:requestAnimationFrame(step)}}
function stuStop(){if(STU_RUN){cancelAnimationFrame(STU_RUN.raf);STU_RUN=null}const b=$('#stu-play');if(b)b.textContent='▶ Chạy thử';document.querySelectorAll('#stu .stu-row.playing').forEach(e=>e.classList.remove('playing'));stuStage()}
/* 🔊 a character's first line (or a greeting) in the voice the build will pick for them */
async function stuHear(i,btn){const c=STU.cast[i];if(!c)return;stopSpeak();const line=STU.rows.find(r=>r.who===c.name&&String(r.text).trim()),vi=line?isVi(line.text):true,
 t={name:c.name,gender:stuGender(c),lang:vi?'vi':'en',voice:c.voice||'',spk:0};if(!t.voice)assignVoices([t]);const r=resolveSel(t.voice)||resolveVoice(vi);
 const text=line?String(line.text).replace(/\[[^\]]*\]/g,'').trim():vi?'Xin chào, mình là '+c.name+'!':"Hi, I'm "+c.name+'!';
 if(btn)btn.disabled=true;try{await speakR(text,r?{...r,spk:t.spk|0,rate:c.rate||1}:null)}catch(e){toast('Không phát được giọng: '+(e.message||e))}finally{if(btn)btn.disabled=false}}
/* draw the gallery pictures (first group + places) while the page is idle, so opening the dialog the first time is instant */
(window.requestIdleCallback||setTimeout)(async()=>{try{const ids=(ST_PGROUPS[1]||[])[1]||[],look='cute';for(const id of ids){const k=id+'|'+look;if(!STU_TH[k]){const was=STU;STU={look};try{stuThumb({preset:id})}finally{STU=was}}await new Promise(r=>setTimeout(r,30))}
 for(const[p]of ST_PLACES){if(p!=='auto'&&p!=='media'){stuPlaceThumb(p);await new Promise(r=>setTimeout(r,30))}}}catch(e){}},{timeout:6000});

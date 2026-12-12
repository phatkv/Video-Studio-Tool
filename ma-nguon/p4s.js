/* ===== background music by mood, composed in the browser (offline, no files, free to use):
   chords + bass + an instrument + drums, rendered with an OfflineAudioContext into a loopable WAV ===== */
const MOODS=[
 {k:'vui',name:'Vui tươi',ico:'🌞',bpm:116,minor:0,prog:[0,4,5,3],lead:'pluck',pad:.10,drums:'pop',swing:0},
 {k:'nhe',name:'Nhẹ nhàng',ico:'🍃',bpm:78,minor:0,prog:[0,5,3,4],lead:'piano',pad:.16,drums:'shaker',swing:0},
 {k:'hao',name:'Năng động',ico:'⚡',bpm:126,minor:1,prog:[0,5,2,6],lead:'saw',pad:.08,drums:'edm',swing:0},
 {k:'camdong',name:'Cảm động',ico:'💗',bpm:68,minor:1,prog:[0,5,2,6],lead:'piano',pad:.2,drums:'none',swing:0},
 {k:'hoihop',name:'Hồi hộp',ico:'🕵',bpm:96,minor:1,prog:[0,0,5,4],lead:'ostinato',pad:.12,drums:'tension',swing:0},
 {k:'tre',name:'Trẻ em',ico:'🧸',bpm:132,minor:0,prog:[0,3,4,0],lead:'bell',pad:.06,drums:'kids',swing:0},
 {k:'chill',name:'Lo-fi thư giãn',ico:'☕',bpm:82,minor:0,prog:[0,5,1,4],lead:'piano',pad:.12,drums:'lofi',swing:.12}];
/* deterministic random, so "the same mood, variant 2" is always the same song */
const mzRng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mzHz=m=>440*Math.pow(2,(m-69)/12);
async function mzCompose(mood,variant,secs){const M=MOODS.find(x=>x.k===mood)||MOODS[0],R=mzRng(mood.length*977+variant*7919+M.bpm),sr=44100,beat=60/M.bpm,bar=beat*4,
 bars=Math.max(4,Math.round(Math.min(120,Math.max(16,secs||30))/bar/4)*4),dur=bars*bar,c=new OfflineAudioContext(2,Math.ceil(dur*sr),sr),
 out=c.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=3;out.connect(c.destination);
 const key=[0,2,5,7,-3,-5][Math.floor(R()*6)]+(M.minor?57:60),scale=M.minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],deg=(d,o=0)=>key+scale[((d%7)+7)%7]+12*(Math.floor(d/7)+o),
 noise=(()=>{const b=c.createBuffer(1,sr,sr),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b})(),
 tone=(type,f,t,len,vol,att=.01,rel=.25,cut=0,pan=0)=>{const o=c.createOscillator(),g=c.createGain(),p=c.createStereoPanner();o.type=type;o.frequency.value=f;p.pan.value=pan;let n=o;
  if(cut){const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=cut;o.connect(fl);n=fl}n.connect(g).connect(p).connect(out);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.setTargetAtTime(0,t+Math.max(att,len),rel/3);o.start(t);o.stop(t+len+rel+.05)},
 hit=(t,kind,vol)=>{if(kind==='kick'){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.14);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(out);o.start(t);o.stop(t+.32);return}
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=noise;const hat=kind==='hat'||kind==='shaker';f.type=hat?'highpass':'bandpass';f.frequency.value=hat?(kind==='shaker'?6000:8000):kind==='clap'?1500:1800;
  const len=hat?.05:kind==='clap'?.12:.18;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f).connect(g).connect(out);s.start(t,R()*.5);s.stop(t+len+.02)};
 const sw=i=>i%2?beat*.5*M.swing:0;let mel=2;
 for(let b=0;b<bars;b++){const t0=b*bar,root=M.prog[b%M.prog.length],ch=[deg(root),deg(root+2),deg(root+4)];
  /* pad */for(const[k,n]of ch.entries())tone(M.lead==='saw'?'sawtooth':'triangle',mzHz(n),t0,bar*.95,M.pad/(k?1.4:1),.25,.6,1400,(k-1)*.3);
  /* bass */const bp=M.drums==='edm'||M.drums==='pop'?[0,1.5,2,3.5]:M.drums==='none'?[0]:[0,2];for(const q of bp)tone('triangle',mzHz(deg(root,-2)),t0+q*beat,beat*(M.drums==='none'?3.5:.9),.32,.01,.15,600);
  /* lead */const steps=M.lead==='piano'?(M.bpm<80?4:8):8;
  for(let s=0;s<steps;s++){const t=t0+s*bar/steps+sw(s);if(M.lead==='ostinato'){tone('square',mzHz(deg(root+(s%2?4:0),1)),t,bar/steps*.5,.05,.005,.08,1800,.2);continue}
   if(M.lead==='piano'&&s%2&&R()<.35)continue;const arp=M.lead==='pluck'||M.lead==='bell';mel=arp?[root,root+2,root+4,root+7][s%4]:Math.max(root-2,Math.min(root+9,mel+[-2,-1,1,2,0][Math.floor(R()*5)]));
   const f=mzHz(deg(mel,M.lead==='bell'?2:1)),v=M.lead==='bell'?.09:M.lead==='saw'?.05:.11;
   if(M.lead==='bell'){tone('sine',f,t,.05,v,.003,.5,0,.15);tone('sine',f*2.01,t,.03,v*.4,.003,.3,0,.15)}else tone(M.lead==='saw'?'sawtooth':'triangle',f,t,bar/steps*(M.lead==='piano'?1.6:.45),v,.005,M.lead==='piano'?.6:.18,M.lead==='saw'?2400:3200,.15)}
  /* drums (lighter on the first bar, a fill on every 4th) */if(M.drums==='none')continue;const intro=b===0,fill=b%4===3;
  for(let q=0;q<8;q++){const t=t0+q*beat/2+sw(q);const D=M.drums;
   if((D==='edm'||D==='pop'||D==='kids')&&q%2===0&&!intro)hit(t,'kick',D==='edm'?.9:.7);
   if((D==='lofi'||D==='tension')&&(q===0||q===5)&&!intro)hit(t,'kick',.6);
   if((D==='pop'||D==='edm'||D==='lofi')&&(q===2||q===6)&&!intro)hit(t,'snare',D==='lofi'?.25:.35);
   if(D==='kids'&&(q===2||q===6))hit(t,'clap',.35);if(D==='tension'&&q===4)hit(t,'snare',.18);
   if(D!=='tension')hit(t,D==='shaker'||D==='lofi'?'shaker':'hat',D==='shaker'?.07:.1);
   if(fill&&q>=6&&D!=='shaker')hit(t+beat/4,'snare',.2)}
}
 const buf=await c.startRendering();
 /* even level: peak at -1 dB */{let pk=0;for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);for(let i=0;i<d.length;i+=2){const v=Math.abs(d[i]);if(v>pk)pk=v}}const k=pk>0?.89/pk:1;for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);for(let i=0;i<d.length;i++)d[i]*=k}}
 /* soften the joins so the loop is seamless */const fd=Math.floor(sr*.03);for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);for(let i=0;i<fd;i++){d[i]*=i/fd;d[d.length-1-i]*=i/fd}}
 return{buf,bpm:M.bpm,name:M.name}}
/* AudioBuffer → 16-bit WAV file */
function mzWav(buf,name){const n=buf.length,ch=buf.numberOfChannels,dv=new DataView(new ArrayBuffer(44+n*ch*2)),w=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i))};
 w(0,'RIFF');dv.setUint32(4,36+n*ch*2,true);w(8,'WAVEfmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,ch,true);dv.setUint32(24,buf.sampleRate,true);dv.setUint32(28,buf.sampleRate*ch*2,true);dv.setUint16(32,ch*2,true);dv.setUint16(34,16,true);w(36,'data');dv.setUint32(40,n*ch*2,true);
 const C=[...Array(ch)].map((_,k)=>buf.getChannelData(k));let o=44;for(let i=0;i<n;i++)for(let k=0;k<ch;k++){const v=Math.max(-1,Math.min(1,C[k][i]));dv.setInt16(o,v<0?v*0x8000:v*0x7fff,true);o+=2}
 return new File([dv.buffer],name,{type:'audio/wav'})}
/* make a song for the project and put it on the music row (looped, beats known) */
async function moodMusic(mood,variant){const v=variant||1,M=MOODS.find(x=>x.k===mood)||MOODS[0],r=await mzCompose(M.k,v,total()+2),id=await loadAudio(mzWav(r.buf,`Nhạc ${M.name} ${v}.wav`));
 P.music.media=id;P.music.loop=true;P.music.offset=0;P.music.mood={k:M.k,v};P.music.rhyme=null;if(!(P.music.vol>0))P.music.vol=.35;try{MEDIA[id].beatInfo=detectBeats(MEDIA[id].buf)}catch(e){}
 commit();renderTimeline();if(tab==='audio')renderProps();if(playing){stopAudio();startAudio(T)}return id}
const moodPanel=()=>{const cur=P.music.mood&&MEDIA[P.music.media]&&P.music.mood;return `<div class="mood"><p class="note">🎵 <b>Nhạc có sẵn theo tâm trạng</b> (tool tự sáng tác, dùng thoải mái, không lo bản quyền):</p><div class="tg">${MOODS.map(m=>`<button data-mood="${m.k}" aria-pressed="${!!cur&&cur.k===m.k}">${m.ico} ${m.name}</button>`).join('')}</div>${cur?`<div class="bar"><span class="tag">Đang dùng: ${esc((MOODS.find(m=>m.k===cur.k)||{}).name||'')} · bài ${cur.v}</span><button class="btn sm" data-mood="${cur.k}" data-next="1">🔀 Đổi bài khác</button></div>`:''}</div>`};
let MZ_BUSY=false;
$('#pp').addEventListener('click',async e=>{const b=e.target.closest('[data-mood]');if(!b)return;e.stopImmediatePropagation();if(MZ_BUSY)return;MZ_BUSY=true;const k=b.dataset.mood,v=b.dataset.next?((P.music.mood&&P.music.mood.v)||1)+1:1;
 b.disabled=true;toast('Đang sáng tác nhạc…');try{await moodMusic(k,v);toast('Đã thêm nhạc nền · bấm ▶ để nghe')}catch(z){toast('Không tạo được nhạc: '+(z.message||z))}finally{b.disabled=false;MZ_BUSY=false}},true);

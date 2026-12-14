const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,9);
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const ease=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
const eOut=p=>1-Math.pow(1-p,3), eIn=p=>p*p*p;
const backOut=p=>1+2.70158*Math.pow(p-1,3)+1.70158*Math.pow(p-1,2);
const bounceOut=x=>{const n=7.5625,d=2.75;if(x<1/d)return n*x*x;if(x<2/d)return n*(x-=1.5/d)*x+.75;if(x<2.5/d)return n*(x-=2.25/d)*x+.9375;return n*(x-=2.625/d)*x+.984375};
const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=t=>{t=Math.max(0,t);const m=Math.floor(t/60);return m+':'+(t-m*60).toFixed(1).padStart(4,'0')};

/* ---------- catalogues ---------- */
const FONTS=[['Be Vietnam Pro','400;700;900'],['Montserrat','400;700;900'],['Roboto','400;700;900'],['Inter','400;700;900'],['Lexend','400;700;900'],['Nunito','400;700;900'],['Oswald','400;700'],['Anton',''],['Paytone One',''],['Baloo 2','400;700;800'],['Quicksand','400;700'],['Comfortaa','400;700'],['Josefin Sans','400;700'],['Chakra Petch','400;700'],['Playfair Display','400;700;900'],['Merriweather','400;700;900'],['Lobster',''],['Pacifico',''],['Dancing Script','400;700'],['Charm','400;700'],['Patrick Hand',''],['Mali','400;700'],['Itim',''],['Bungee',''],['Bebas Neue','']];
const CUSTOM=[];
$('#gf').href=window.__BUNDLED?'fonts/fonts.css':'https://fonts.googleapis.com/css2?'+FONTS.map(([n,w])=>'family='+n.replace(/ /g,'+')+(w?':wght@'+w:'')).join('&')+'&display=swap';
const ASPECTS={'9:16':[1080,1920,'Shorts/TikTok'],'16:9':[1920,1080,'YouTube'],'1:1':[1080,1080,'Vuông'],'4:5':[1080,1350,'Feed']};
const TRANS=[['none','Cắt thẳng'],['fly','Bay xuyên 3D (theo chiều sâu)'],['fade','Hòa tan'],['fadeblack','Mờ qua đen'],['fadewhite','Mờ qua trắng'],['flash','Lóe sáng'],['slideleft','Trượt ← trái'],['slideright','Trượt → phải'],['slideup','Trượt ↑ lên'],['slidedown','Trượt ↓ xuống'],['pushleft','Đẩy ← trái'],['pushright','Đẩy → phải'],['pushup','Đẩy ↑ lên'],['pushdown','Đẩy ↓ xuống'],['wipeleft','Quét ← trái'],['wiperight','Quét → phải'],['wipeup','Quét ↑ lên'],['wipedown','Quét ↓ xuống'],['diagonal','Quét chéo'],['circleopen','Vòng tròn mở'],['circleclose','Vòng tròn đóng'],['blinds','Rèm ngang'],['doors','Mở cửa'],['zoomin','Phóng xuyên'],['zoomout','Thu nhỏ'],['whip','Lia nhanh'],['spin','Xoay'],['blur','Nhòe'],['pixelate','Vỡ điểm ảnh'],['glitch','Glitch']];
const TIN=[['none','Không'],['fade','Hiện dần'],['slideUp','Trồi lên'],['slideDown','Rơi xuống'],['slideLeft','Lướt từ phải'],['slideRight','Lướt từ trái'],['zoomIn','Phóng vào'],['pop','Bật nảy'],['bounce','Rơi nảy'],['blurIn','Hết nhòe'],['wipe','Quét hiện'],['typewriter','Đánh máy'],['words','Từng từ'],['letters','Từng chữ cái'],['rise','Từng dòng'],['chunks','Cụm từ kiểu Shorts'],['glitch','Glitch']];
const REVEAL=['typewriter','words','letters','rise','chunks'];
const TOUT=[['none','Không'],['fade','Mờ dần'],['slideUp','Bay lên'],['slideDown','Rơi xuống'],['zoomOut','Thu nhỏ'],['blurOut','Nhòe đi']];
const MOTION=[['none','Đứng yên'],['zoomIn','Zoom vào chậm'],['zoomOut','Zoom ra chậm'],['panLeft','Lia sang trái'],['panRight','Lia sang phải'],['panUp','Lia lên'],['panDown','Lia xuống']];
const FILTERS=[['none','Gốc',''],['vivid','Rực rỡ','saturate(1.5) contrast(1.08)'],['warm','Ấm','sepia(.25) saturate(1.3) hue-rotate(-8deg)'],['cool','Lạnh','saturate(1.05) hue-rotate(12deg) brightness(1.03)'],['vintage','Cổ điển','sepia(.4) contrast(1.1) saturate(.8) brightness(1.05)'],['bw','Đen trắng','grayscale(1) contrast(1.15)'],['fade','Phai màu','contrast(.85) brightness(1.08) saturate(.75)'],['dramatic','Kịch tính','contrast(1.35) saturate(1.15) brightness(.9)']];
const FILT=Object.fromEntries(FILTERS.map(f=>[f[0],f[2]]));
const GRADS=[['#ff3d6e','#ff9f1c'],['#6a2cff','#00c2ff'],['#0f2027','#2c5364'],['#11998e','#38ef7d'],['#fc466b','#3f5efb'],['#f7971e','#ffd200'],['#141414','#3a3a3a'],['#ee9ca7','#ffdde1']];
/* a preset is 'on' when every look key it sets still matches (position and size don't count) */
const styleOn=(o,st)=>!!o&&Object.keys(st).every(k=>k==='x'||k==='y'||k==='size'||o[k]===st[k]);
const STYLES=[
 ['TikTok viền đen',{font:'Be Vietnam Pro',weight:900,color:'#ffffff',stroke:'#000000',strokeW:9,shadow:'none',box:'none',upper:false}],
 ['Hộp vàng',{font:'Be Vietnam Pro',weight:800,color:'#111111',strokeW:0,shadow:'none',box:'line',boxColor:'#ffd400',boxOp:1}],
 ['Phụ đề',{font:'Be Vietnam Pro',weight:700,size:56,color:'#ffffff',strokeW:0,shadow:'none',box:'line',boxColor:'#000000',boxOp:.65,y:78}],
 ['Tiêu đề lớn',{font:'Anton',weight:400,color:'#ffffff',strokeW:0,shadow:'hard',box:'none',upper:true,ls:2}],
 ['Neon',{font:'Lexend',weight:700,color:'#7cf7ff',strokeW:0,shadow:'glow',box:'none'}],
 ['Thanh lịch',{font:'Playfair Display',weight:700,color:'#ffffff',strokeW:0,shadow:'soft',box:'none',ls:1}],
 ['Viết tay',{font:'Dancing Script',weight:700,color:'#ffffff',strokeW:0,shadow:'soft',box:'none'}],
 ['Karaoke',{font:'Be Vietnam Pro',weight:900,color:'#ffffff',stroke:'#000000',strokeW:8,shadow:'none',box:'none',kar:true,hl:'#ffd400',anIn:'words'}],
 ['Shorts cụm từ',{font:'Be Vietnam Pro',weight:900,size:104,color:'#ffffff',stroke:'#000000',strokeW:10,shadow:'none',box:'none',upper:true,kar:false,anIn:'chunks',chunk:3}]];

/* ---------- project state ---------- */
const newText=(o={})=>({id:uid(),text:'Nội dung chữ',font:'Be Vietnam Pro',weight:900,size:96,color:'#ffffff',stroke:'#000000',strokeW:0,shadow:'soft',box:'none',boxColor:'#000000',boxOp:.6,align:'center',x:50,y:50,maxW:86,lh:1.15,ls:0,upper:false,kar:false,hl:'#ffd400',anIn:'pop',anOut:'fade',start:.2,end:0,inD:.6,outD:.4,chunk:3,...o});
const newScene=(o={})=>({id:uid(),dur:3.5,bg:{type:'gradient',c1:'#ff3d6e',c2:'#ff9f1c',angle:160,media:'',fit:'cover',motion:'zoomIn',filter:'none',dim:0,vig:false,vin:0,keepAudio:false,vvol:1,cine:'none',cineAmt:1,cineFx:'none',cineGrade:'none',cineDof:0,cineLife:.3,cineFog:0,cineShake:0,cineLeak:false,cineGrain:0,cineDepth:'ai',cineLayer:'on',cineSky:false,flowSpeed:1,flow:null,keys:null,skyType:'none',skyAmt:1,relight:'auto',pathPin:true,pathEase:'smooth',vslow:1,vsmooth:'ai'},trans:{type:'fade',d:.6},voice:{media:'',vol:1,delay:0},script:'',speaker:'',texts:[],sprites:[],kfx:{type:'none',burst:-1},ksfx:[],...o});
function sample(){return{w:1080,h:1920,aspect:'9:16',fps:30,quality:'high',pb:false,pbColor:'#ff3d6e',wm:'',guides:false,sfx:true,sfxVol:.5,
 autoFit:true,autoDur:true,pauseIn:.3,pauseOut:.45,ai:{kw:'',lang:'vi',len:30,tone:0,form:'narr',tr:true,lvl:'A2'},voice:{vi:'',en:'',rate:1,var:1,spk:8,preview:true,norm:true},chars:[],dict:[],assets:[],
 music:{media:'',vol:.6,fadeIn:1,fadeOut:1.5,loop:true,offset:0},
 scenes:[
  newScene({dur:3.2,bg:{...newScene().bg,c1:'#ff3d6e',c2:'#ff9f1c'},trans:{type:'zoomin',d:.6},texts:[newText({text:'3 mẹo quay video dọc cực đẹp',size:118,y:44,anIn:'pop'}),newText({text:'Lưu lại kẻo trôi',size:52,weight:700,y:62,start:.8,anIn:'slideUp',box:'line',boxColor:'#000000',boxOp:.5,shadow:'none'})]}),
  newScene({dur:3.6,bg:{...newScene().bg,c1:'#6a2cff',c2:'#00c2ff',angle:200,motion:'none'},trans:{type:'pushup',d:.5},texts:[newText({text:'1',font:'Anton',weight:400,size:300,y:34,anIn:'zoomIn',shadow:'hard'}),newText({text:'Giữ máy ngang tầm mắt, quay theo khung dọc 9:16',size:74,y:58,anIn:'words',stroke:'#000000',strokeW:8,shadow:'none',kar:true,hl:'#ffd400',start:.3,inD:1.2})]}),
  newScene({dur:3.6,bg:{...newScene().bg,c1:'#141414',c2:'#3a3a3a',angle:180,vig:true},trans:{type:'circleopen',d:.7},texts:[newText({text:'2',font:'Anton',weight:400,size:300,y:34,anIn:'blurIn',color:'#ffd400'}),newText({text:'Dùng ánh sáng tự nhiên từ cửa sổ',size:76,y:58,anIn:'typewriter',inD:1.4,shadow:'soft'})]}),
  newScene({dur:3,bg:{...newScene().bg,type:'color',c1:'#ffd400'},trans:{type:'fade',d:.6},texts:[newText({text:'Theo dõi để xem mẹo số 3',size:100,y:48,color:'#111111',anIn:'bounce',inD:.9,shadow:'none'})]})]}}
let P=sample();
const MEDIA={};
let selS=0, selT=0, tab='scene';
/* interface mode: 'simple' hides rarely used settings; first-time visitors start simple */
let UIM='pro';try{UIM=localStorage.getItem('xuong-video-ui')||(localStorage.getItem('xuong-video-last')?'pro':'simple')}catch(e){}
let decoder=null;
const getDecoder=()=>decoder||(decoder=new OfflineAudioContext(2,1,48000));

/* ---------- timeline maths ---------- */
function TL(){const out=[];let t=0;P.scenes.forEach((s,i)=>{const nx=P.scenes[i+1];const td=nx&&s.trans.type!=='none'?Math.min(s.trans.d,s.dur*.5,nx.dur*.5):0;out.push({s,i,start:t,end:t+s.dur,td});t+=s.dur-td});return out}
const total=()=>{const t=TL();return t.length?t[t.length-1].end:0};
function at(t,tl=TL()){if(!tl.length)return null;let j=0;for(let k=0;k<tl.length;k++)if(tl[k].start<=t+1e-9)j=k;if(j>0&&t<tl[j-1].end&&tl[j-1].td>0)return{a:j-1,b:j,p:clamp((t-tl[j].start)/tl[j-1].td)};return{a:j,b:-1,p:0}}

/* ---------- rendering ---------- */
function mkR(scale,w=P.w,h=P.h){const c=()=>{const k=document.createElement('canvas');k.width=Math.max(2,Math.round(w*scale));k.height=Math.max(2,Math.round(h*scale));return k};return{scale,W:w,H:h,a:c(),b:c(),tmp:document.createElement('canvas')}}
function rr(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function wrap(ctx,text,maxW){const out=[];for(const para of String(text).split('\n')){const ws=para.split(/ +/);let line='';for(const w of ws){const tr=line?line+' '+w:w;if(line&&ctx.measureText(tr).width>maxW){out.push(line);line=w}else line=tr}out.push(line)}return out}
/* fr (optional, the scene's bg): zoom, px/py = which part stays in frame, rot (degrees), flip — see p2c.js */
function drawMedia(ctx,R,m,mode,k,ox,oy,fr){const W=R.W,H=R.H,rt=fr?((+fr.rot||0)%360+360)%360:0,sw=rt%180?m.h:m.w,sh=rt%180?m.w:m.h,z=fr?Math.max(1,+fr.zoom||1):1;
 const base=mode==='cover'?Math.max(W/sw,H/sh):Math.min(W/sw,H/sh),s=base*k*z,dw=sw*s,dh=sh*s,ovx=Math.max(0,(dw-W)/2),ovy=Math.max(0,(dh-H)/2);
 let dx=ox*W-(fr?(+fr.px||0)*ovx:0),dy=oy*H-(fr?(+fr.py||0)*ovy:0);if(fr&&mode==='cover'){dx=clamp(dx,-ovx,ovx);dy=clamp(dy,-ovy,ovy)}
 const ef=m.exFrame,src=ef&&(ef.format||ef.getContext)?ef:m.el;if(!rt&&!(fr&&fr.flip)){ctx.drawImage(src,(W-dw)/2+dx,(H-dh)/2+dy,dw,dh);return}
 ctx.save();ctx.translate(W/2+dx,H/2+dy);ctx.rotate(rt*Math.PI/180);if(fr.flip)ctx.scale(-1,1);ctx.drawImage(src,-m.w*s/2,-m.h*s/2,m.w*s,m.h*s);ctx.restore()}
function drawBg(ctx,R,sc,lt){const b=sc.bg,W=R.W,H=R.H;ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
 if(b.type==='color'){ctx.fillStyle=b.c1;ctx.fillRect(0,0,W,H)}
 else if(b.type==='gradient'){const a=b.angle*Math.PI/180,r=Math.hypot(W,H)/2,dx=Math.sin(a)*r,dy=-Math.cos(a)*r;const g=ctx.createLinearGradient(W/2-dx,H/2-dy,W/2+dx,H/2+dy);g.addColorStop(0,b.c1);g.addColorStop(1,b.c2);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 else if(b.type==='sketch')sketchDraw(ctx,R,sc,lt);
 else if(b.type==='stick')stickDraw(ctx,R,sc,lt);
 else{const m=MEDIA[b.media];if(!m||!m.w){ctx.fillStyle='#24242c';ctx.fillRect(0,0,W,H);ctx.fillStyle='#8a8a99';ctx.font=`600 ${Math.min(W,H)*.045}px "Be Vietnam Pro",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(b.media?'Hãy chèn lại ảnh/video':'Chưa chọn ảnh/video',W/2,H/2)}
  else{const q=clamp(lt/sc.dur),qe=.5-Math.cos(Math.PI*q)/2;let k=1,ox=0,oy=0;
   switch(b.motion){case'zoomIn':k=1+.15*qe;break;case'zoomOut':k=1.15-.15*qe;break;case'panLeft':k=1.16;ox=.06-.12*qe;break;case'panRight':k=1.16;ox=-.06+.12*qe;break;case'panUp':k=1.16;oy=.06-.12*qe;break;case'panDown':k=1.16;oy=-.06+.12*qe;break}
   const f=FILT[b.filter]||'';
   if(b.fit==='contain'){ctx.filter=`blur(${40*R.scale}px) brightness(.55) ${f}`;drawMedia(ctx,R,m,'cover',1.15,0,0,{rot:b.rot,flip:b.flip});ctx.filter='none'}
   if(!((cineOn(b,m)||cineBehind(sc)||(cineFlowOn(b)||cineSkyOn(b)||b.relight&&b.relight!=='auto'&&b.relight!=='none')&&m.kind==='image')&&cineDraw(ctx,R,sc,lt,m,f,!exporting))){if(f)ctx.filter=f;drawMedia(ctx,R,m,b.fit,k,ox,oy,b);ctx.filter='none'}}}
 if(b.dim>0){ctx.fillStyle=`rgba(0,0,0,${b.dim})`;ctx.fillRect(0,0,W,H)}
 if(b.vig){const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.hypot(W,H)*.6);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 ctx.restore()}
/* Shorts-style captions: split the text into groups of N words and show the group being spoken */
function chunkOf(L,txt,lt,st,en,sw,spoken,scn){const words=String(txt).replace(/\n/g,' ').split(/\s+/).filter(Boolean),n=Math.max(1,L.chunk|0||3),G=[];for(let i=0;i<words.length;i+=n)G.push(words.slice(i,i+n));if(!G.length)return{txt:'',k:1};
 {const WT=spoken&&scn?wordTimes(scn,sw,words.length):null;if(WT){let gi=-1;for(let g=0;g<G.length;g++)if(WT[g*n][0]<=lt+.05)gi=g;if(gi<0)return{txt:'',k:1};const g0=WT[gi*n][0],ge=WT[Math.min(words.length-1,gi*n+n-1)][1];if(gi===G.length-1&&lt>ge+.6)return{txt:'',k:1};return{txt:G[gi].join(' '),k:Math.max(.01,backOut(clamp((lt-g0)/.18)))}}}
 let p;if(spoken){const wt=G.map(g=>g.join('').replace(/[^\p{L}\p{N}]/gu,'').length+1),all=wt.reduce((a,b)=>a+b,0);p=clamp((lt-sw.t0)/Math.max(.1,sw.t1-sw.t0));let acc=0,gi=G.length-1;for(let i=0;i<G.length;i++){if((acc+wt[i])/all>=p){gi=i;break}acc+=wt[i]}const loc=clamp((p*all-acc)/Math.max(1,wt[gi])*(sw.t1-sw.t0)*wt[gi]/all/.18);return{txt:G[gi].join(' '),k:Math.max(.01,backOut(loc))}}
 p=clamp((lt-st)/Math.max(.1,en-st));const gi=Math.min(G.length-1,Math.floor(p*G.length)),loc=clamp((p*G.length-gi)*(en-st)/G.length/.18);return{txt:G[gi].join(' '),k:Math.max(.01,backOut(loc))}}
/* a point in a hit box's own (unturned) frame, and the hit test that uses it */
const hitLocal=(h,x,y)=>{if(!h||!h.rot)return[x,y];const a=-h.rot*Math.PI/180,dx=x-h.cx,dy=y-h.cy;return[h.cx+dx*Math.cos(a)-dy*Math.sin(a),h.cy+dx*Math.sin(a)+dy*Math.cos(a)]};
const hitIn=(h,x,y)=>{if(!h)return false;[x,y]=hitLocal(h,x,y);return x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h};
function drawText(ctx,R,L,lt,dur,rec,scn,sw=null){
 const spoken=sw&&L.role!=='name'&&L.role!=='tr'&&L.sync!==false,reveal=spoken&&REVEAL.includes(L.anIn);let st=L.start,inD=L.inD;if(reveal){st=Math.max(0,sw.t0-.05);inD=Math.max(.3,sw.t1-st)}
 const en=L.end>0?Math.min(L.end,dur):dur;if(lt<st||lt>en+1e-6||!String(L.text).trim())return;
 const W=R.W,H=R.H,sc=Math.min(W,H)/1080,fs=L.size*sc;let txt=L.upper?L.text.toLocaleUpperCase('vi'):L.text,ck=1;
 if(L.anIn==='chunks'){const c=chunkOf(L,txt,lt,st,en,sw,spoken,scn);txt=c.txt;ck=c.k;if(!txt)return}
 ctx.save();ctx.font=`${L.weight} ${fs}px "${L.font}", "Be Vietnam Pro", sans-serif`;if('letterSpacing' in ctx)ctx.letterSpacing=(L.ls*sc)+'px';
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.miterLimit=2;
 const lines=wrap(ctx,txt,L.maxW/100*W),lh=fs*L.lh,ws=lines.map(l=>ctx.measureText(l).width),bw=Math.max(1,...ws),bh=lines.length*lh;
 let cx=L.x/100*W,cy=L.y/100*H;if(L.anchor==='left')cx+=bw/2;else if(L.anchor==='right')cx-=bw/2;if(L.vanchor==='top')cy+=bh/2;const left=cx-bw/2,top=cy-bh/2,pad=fs*.28;
 const lx=i=>L.align==='left'?left:L.align==='right'?left+bw-ws[i]:cx-ws[i]/2, ly=i=>top+lh*(i+.5);
 if(rec)rec[L.id]={x:left-pad*1.6,y:top-pad,w:bw+pad*3.2,h:bh+pad*2,cx,cy,rot:L.rot||0};
 const a=clamp((lt-st)/Math.max(.01,inD)),e=eOut(a),o=L.anOut==='none'?1:clamp((en-lt)/Math.max(.01,L.outD));
 let al=1,dx=0,dy=0,k=1,bl=0,wipe=1;
 switch(L.anIn){case'fade':al=e;break;case'slideUp':dy=(1-e)*110*sc;al=e;break;case'slideDown':dy=-(1-e)*110*sc;al=e;break;case'slideLeft':dx=(1-e)*160*sc;al=e;break;case'slideRight':dx=-(1-e)*160*sc;al=e;break;
  case'zoomIn':k=.4+.6*e;al=e;break;case'pop':k=Math.max(.01,backOut(a));al=clamp(a*4);break;case'bounce':dy=-(1-bounceOut(a))*H*.3;break;case'blurIn':bl=(1-e)*26*sc;al=e;break;case'wipe':wipe=ease(a);break;case'chunks':k=ck;break}
 if(o<1){const q=eIn(1-o);switch(L.anOut){case'fade':al*=1-q;break;case'slideUp':dy-=q*120*sc;al*=1-q;break;case'slideDown':dy+=q*120*sc;al*=1-q;break;case'zoomOut':k*=1-q*.7;al*=1-q;break;case'blurOut':bl+=q*26*sc;al*=1-q;break}}
 if(al<=.002){ctx.restore();return}
 ctx.globalAlpha=al;ctx.translate(cx+dx,cy+dy);if(L.rot)ctx.rotate(L.rot*Math.PI/180);ctx.scale(k,k);ctx.translate(-cx,-cy);
 if(bl>.3)ctx.filter=`blur(${bl*R.scale}px)`;
 if(wipe<1){ctx.beginPath();ctx.rect(left-fs,top-fs,(bw+2*fs)*wipe,bh+2*fs);ctx.clip()}
 if(L.box==='box'){ctx.save();ctx.globalAlpha=al*L.boxOp;ctx.fillStyle=L.boxColor;rr(ctx,left-pad*1.6,top-pad,bw+pad*3.2,bh+pad*2,pad*1.3);ctx.fill();ctx.restore()}
 if(L.box==='line'){ctx.save();ctx.globalAlpha=al*L.boxOp;ctx.fillStyle=L.boxColor;lines.forEach((l,i)=>{if(!l)return;const hh=Math.min(lh,fs*1.32);rr(ctx,lx(i)-pad,ly(i)-hh/2,ws[i]+pad*2,hh,pad*.6);ctx.fill()});ctx.restore()}
 // build tokens
 let T=[];const lineTok=i=>({s:lines[i],x:lx(i),y:ly(i),al:1,dx:0,dy:0,col:L.color,wi:-1,li:i});
 const wordsOf=(tok,startIdx)=>{const parts=tok.s.split(' ');let pre='',out=[];parts.forEach((w,n)=>{if(w)out.push({...tok,s:w,x:tok.x+ctx.measureText(pre).width,wi:startIdx+out.length});pre+=w+' '});return out};
 const stag=(a,j,n,span)=>clamp((a-j/(n+span-1))*(n+span-1)/span);
 let nW=0;const lineWords=lines.map((l,i)=>{const w=wordsOf(lineTok(i),nW);nW+=w.length;return w});
 const mode=L.anIn;
 if(mode==='typewriter'){const N=lines.reduce((s,l)=>s+l.length,0);let left2=Math.floor(clamp((lt-st)/Math.max(.01,inD))*N+.0001);lines.forEach((l,i)=>{const t=lineTok(i);t.s=l.slice(0,Math.max(0,left2));left2-=l.length;if(t.s)T.push(t)})}
 else if(mode==='words'){T=lineWords.flat().map(t=>{const p=stag(a,t.wi,nW,2.2),q=eOut(p);return{...t,al:p,dy:(1-q)*40*sc}})}
 else if(mode==='letters'){let n=0;const ch=[];lines.forEach((l,i)=>{const b=lineTok(i);let pre='',wi=lineWords.slice(0,i).reduce((s,w)=>s+w.length,0)-1,prevSp=true;for(const c of l){if(c!==' '&&prevSp)wi++;prevSp=c===' ';if(c!==' ')ch.push({...b,s:c,x:b.x+ctx.measureText(pre).width,wi,ci:n++});pre+=c}});T=ch.map(t=>{const p=stag(a,t.ci,n,4),q=eOut(p);return{...t,al:p,dy:(1-q)*30*sc}})}
 else if(mode==='rise'){T=lines.map((l,i)=>{const p=stag(a,i,lines.length,1.6),q=eOut(p);return{...lineTok(i),al:p,dy:(1-q)*lh*.8}})}
 else if(mode==='glitch'&&a<1){const amp=1-a,fr=Math.floor(lt*24);lines.forEach((l,i)=>{const base=lineTok(i),j=(rnd(fr+i*7)-.5)*60*sc*amp;base.dx=j;base.al=rnd(fr*3+i)>.25*amp?1:.2;T.push({...base,dx:j-10*sc*amp,col:'#ff2a6d',ns:1,al:.7},{...base,dx:j+10*sc*amp,col:'#05d9e8',ns:1,al:.7},base)})}
 else T=lines.map((l,i)=>lineTok(i));
 const noKar=mode==='typewriter'||mode==='chunks';
 if(L.kar&&!noKar&&mode!=='letters'&&mode!=='words'&&!(mode==='glitch'&&a<1))T=T.flatMap(t=>wordsOf(t,lineWords.slice(0,t.li).reduce((s,w)=>s+w.length,0)));
 if(L.kar&&!noKar){let cur;const vm=spoken&&sw.media&&MEDIA[scn.voice.media];
  const WT=vm&&vm.dur?wordTimes(scn,sw,lineWords.flat().length):null;
  if(WT){const ws=lineWords.flat();cur=-1;for(let k=0;k<ws.length;k++)if(WT[k][0]<=lt)cur=ws[k].wi;if(lt>WT[WT.length-1][1]+.4)cur=-1}
  else if(vm&&vm.dur){/* follow the voice: spoken-time fraction mapped onto words weighted by their length */const vt=lt-sw.vo,sg=vm.segs&&vm.segs.length?vm.segs:[{t0:0,t1:vm.dur}];let tot=0,done=0;for(const g of sg){tot+=g.t1-g.t0;done+=clamp(vt-g.t0,0,g.t1-g.t0)}
   if(vt<sg[0].t0||vt>sg[sg.length-1].t1+.15)cur=-1;else{const ws=lineWords.flat(),wt=ws.map(w=>w.s.replace(/[^\p{L}\p{N}]/gu,'').length+1),all=wt.reduce((a,b)=>a+b,0)||1,goal=done/(tot||1)*all;let acc=0;cur=ws.length-1;for(let k=0;k<ws.length;k++){acc+=wt[k];if(acc>=goal){cur=ws[k].wi;break}}}}
  else if(spoken){if(lt<sw.t0||lt>sw.t1+.15)cur=-1;else{const ws=lineWords.flat(),wt=ws.map(w=>w.s.replace(/[^\p{L}\p{N}]/gu,'').length+1),all=wt.reduce((x,y)=>x+y,0)||1,goal=clamp((lt-sw.t0)/Math.max(.1,sw.t1-sw.t0))*all;let acc=0;cur=ws.length-1;for(let k=0;k<ws.length;k++){acc+=wt[k];if(acc>=goal){cur=ws[k].wi;break}}}}
  else cur=Math.min(nW-1,Math.floor((lt-st)/Math.max(.05,en-st)*nW));T.forEach(t=>{if(t.wi===cur)t.col=L.hl})}
 const shadow=on=>{if(!on||L.shadow==='none'){ctx.shadowColor='transparent';return}const f=R.scale*sc;if(L.shadow==='soft'){ctx.shadowColor='rgba(0,0,0,.55)';ctx.shadowBlur=18*f;ctx.shadowOffsetX=0;ctx.shadowOffsetY=6*f}else if(L.shadow==='hard'){ctx.shadowColor='rgba(0,0,0,.85)';ctx.shadowBlur=0;ctx.shadowOffsetX=7*f;ctx.shadowOffsetY=7*f}else{ctx.shadowColor=L.color;ctx.shadowBlur=30*f;ctx.shadowOffsetX=0;ctx.shadowOffsetY=0}};
 const ga=ctx.globalAlpha;
 if(L.strokeW>0){shadow(true);ctx.strokeStyle=L.stroke;ctx.lineWidth=L.strokeW*2*sc;for(const t of T){if(t.ns||t.al<=0)continue;ctx.globalAlpha=ga*t.al;ctx.strokeText(t.s,t.x+t.dx,t.y+t.dy)}}
 shadow(!(L.strokeW>0));for(const t of T){if(t.al<=0)continue;ctx.globalAlpha=ga*t.al;ctx.fillStyle=t.col;ctx.fillText(t.s,t.x+t.dx,t.y+t.dy)}
 ctx.restore()}
function drawScene(ctx,R,idx,lt,rec){const sc=P.scenes[idx];if(!sc)return;
 /* text behind the subject: background, then those texts, then the subject layer again on top */
 const beh=cineBehind(sc)&&layersReady(sc.bg,DEPTH[sc.bg.media]);CINE_DEFER=beh;try{drawBg(ctx,R,sc,lt)}finally{CINE_DEFER=false}const sw=speechWin(idx,TL());
 if(beh){for(const L of sc.texts)if(L.behind)drawText(ctx,R,L,lt,sc.dur,rec,sc,sw);cineOverlay(ctx,R,sc,lt);cineParticlesFor(ctx,R,sc,lt)}
 drawSprites(ctx,R,sc,lt,sw,rec);for(const L of sc.texts)if(!(beh&&L.behind)&&!subOff(L))drawText(ctx,R,L,lt,sc.dur,rec,sc,sw);drawParticles(ctx,R,sc,lt)}
const DIR={left:[1,0],right:[-1,0],up:[0,1],down:[0,-1]};
function comp(ctx,R,A,B,p,type){const W=R.W,H=R.H,e=ease(p),d=(c,x=0,y=0)=>ctx.drawImage(c,x,y,W,H);
 const dz=(c,k,al,rot=0)=>{ctx.save();ctx.globalAlpha=al;ctx.translate(W/2,H/2);ctx.rotate(rot);ctx.scale(k,k);ctx.drawImage(c,-W/2,-H/2,W,H);ctx.restore()};
 ctx.save();const m=type.match(/^(slide|push|wipe)(left|right|up|down)$/);
 if(m){const[vx,vy]=DIR[m[2]];if(m[1]==='slide'){d(A);d(B,vx*(1-e)*W,vy*(1-e)*H)}else if(m[1]==='push'){d(A,-vx*e*W,-vy*e*H);d(B,vx*(1-e)*W,vy*(1-e)*H)}else{d(A);ctx.beginPath();if(m[2]==='left')ctx.rect(W*(1-e),0,W*e,H);else if(m[2]==='right')ctx.rect(0,0,W*e,H);else if(m[2]==='up')ctx.rect(0,H*(1-e),W,H*e);else ctx.rect(0,0,W,H*e);ctx.clip();d(B)}}
 else switch(type){
 case'fade':d(A);ctx.globalAlpha=e;d(B);break;
 case'fadeblack':case'fadewhite':d(p<.5?A:B);ctx.fillStyle=type==='fadeblack'?'#000':'#fff';ctx.globalAlpha=1-Math.abs(1-2*p);ctx.fillRect(0,0,W,H);break;
 case'flash':d(A);ctx.globalAlpha=e;d(B);ctx.globalAlpha=Math.pow(Math.sin(Math.PI*p),2)*.9;ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);break;
 case'diagonal':{d(A);const s=e*(W+H);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(s,0);ctx.lineTo(0,s);ctx.closePath();ctx.clip();d(B);break}
 case'circleopen':d(A);ctx.beginPath();ctx.arc(W/2,H/2,e*Math.hypot(W,H)/2+.5,0,7);ctx.clip();d(B);break;
 case'circleclose':d(B);ctx.beginPath();ctx.arc(W/2,H/2,(1-e)*Math.hypot(W,H)/2,0,7);ctx.clip();d(A);break;
 case'blinds':{d(A);const n=9,bh=H/n;ctx.beginPath();for(let i=0;i<n;i++){const q=clamp(e*1.5-i*.5/n);ctx.rect(0,i*bh,W,bh*q)}ctx.clip();d(B);break}
 case'doors':d(B);ctx.drawImage(A,0,0,A.width/2,A.height,-e*W/2,0,W/2,H);ctx.drawImage(A,A.width/2,0,A.width/2,A.height,W/2+e*W/2,0,W/2,H);break;
 case'zoomin':dz(B,1.3-.3*e,1);dz(A,1+e*.8,1-e);break;
 case'zoomout':dz(B,1.25-.25*e,1);dz(A,1-.6*e,1-e);break;
 case'whip':ctx.filter=`blur(${Math.sin(Math.PI*p)*36*R.scale}px)`;d(A,-e*W,0);d(B,(1-e)*W,0);break;
 case'spin':ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);if(p<.5){const q=ease(p*2);dz(A,1-q*.95,1-q*.5,q*Math.PI)}else{const q=ease((p-.5)*2);dz(B,.05+q*.95,.5+q*.5,(q-1)*Math.PI)}break;
 case'blur':ctx.filter=`blur(${Math.sin(Math.PI*p)*44*R.scale}px)`;d(A);ctx.globalAlpha=e;d(B);break;
 case'pixelate':{const src=p<.5?A:B,ps=1+Math.round(Math.sin(Math.PI*p)*70),t=R.tmp;t.width=Math.max(1,Math.round(W/ps));t.height=Math.max(1,Math.round(H/ps));const tc=t.getContext('2d');tc.imageSmoothingEnabled=true;tc.drawImage(src,0,0,t.width,t.height);ctx.imageSmoothingEnabled=false;ctx.drawImage(t,0,0,t.width,t.height,0,0,W,H);break}
 case'glitch':{const src=p<.5?A:B,amp=Math.sin(Math.PI*p),n=14,fr=Math.floor(p*24);for(let i=0;i<n;i++){const off=(rnd(i*13+fr*7)-.5)*amp*W*.3;ctx.drawImage(src,0,i*src.height/n,src.width,src.height/n,off,i*H/n,W,H/n+1)}ctx.globalCompositeOperation='screen';ctx.globalAlpha=.25*amp;ctx.fillStyle=rnd(fr)>.5?'#ff2a6d':'#05d9e8';ctx.fillRect(0,0,W,H);break}
 default:d(B)}
 ctx.restore()}
/* fly-through composite: scenes that were not drawn in 3D get a 2D push instead; a zoom blur hides the cut */
function flyComp(ctx,R,A,B,p,used){const W=R.W,H=R.H,e=ease(p),bl=Math.sin(Math.PI*p),dz=(c,k,al)=>{ctx.save();ctx.globalAlpha=al;ctx.translate(W/2,H/2);ctx.scale(k,k);ctx.drawImage(c,-W/2,-H/2,W,H);ctx.restore()};
 const wa=1-clamp((p-.35)/.3),wb=1-wa;ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
 dz(A,used[0]?1:1+e*.9,1);if(wb>0)dz(B,used[1]?1:1.6-.6*e,wb);
 if(bl>.05){const t=R.tmp;t.width=A.width;t.height=A.height;const tx=t.getContext('2d');tx.drawImage(ctx.canvas,0,0,t.width,t.height);for(let i=1;i<=4;i++)dz(t,1+bl*.035*i,.22*bl)}
 ctx.restore()}
function renderFrame(ctx,R,t,rec,guides){const tl=TL(),W=R.W,H=R.H;ctx.setTransform(R.scale,0,0,R.scale,0,0);ctx.clearRect(0,0,W,H);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
 const s=at(t,tl);if(!s)return;
 if(s.b<0)drawScene(ctx,R,s.a,t-tl[s.a].start,rec);
 else{const ty=P.scenes[s.a].trans.type,fe=ease(s.p),used=[];
  for(const[c,i,dz]of[[R.a,s.a,fe*.55],[R.b,s.b,(1-fe)*.4]]){const x=c.getContext('2d');x.setTransform(R.scale,0,0,R.scale,0,0);x.clearRect(0,0,W,H);
   /* fly-through: the camera keeps pushing into scene A, and scene B arrives from close up, both through their depth */
   CINE_XCAM=ty==='fly'?{dz,used:false}:null;try{drawScene(x,R,i,t-tl[i].start,null)}finally{used.push(CINE_XCAM&&CINE_XCAM.used);CINE_XCAM=null}}
  if(ty==='fly')flyComp(ctx,R,R.a,R.b,s.p,used);else compSmooth(ctx,R,R.a,R.b,s.p,ty,tl[s.a].td)}
 const sc=Math.min(W,H)/1080,tot=total();
 if(P.wm){ctx.save();ctx.globalAlpha=.75;ctx.fillStyle='#fff';ctx.font=`700 ${34*sc}px "Be Vietnam Pro",sans-serif`;ctx.textAlign='right';ctx.textBaseline='top';ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=8*R.scale;ctx.fillText(P.wm,W-40*sc,H*(P.aspect==='9:16'?.085:.04));ctx.restore()}
 if(P.pb&&tot>0){ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(0,H-12*sc,W,12*sc);ctx.fillStyle=P.pbColor;ctx.fillRect(0,H-12*sc,W*clamp(t/tot),12*sc)}
 if(guides&&P.aspect==='9:16'){ctx.save();ctx.fillStyle='rgba(255,61,110,.16)';ctx.fillRect(0,0,W,H*.11);ctx.fillRect(0,H*.78,W,H*.22);ctx.fillRect(W*.86,H*.11,W*.14,H*.67);ctx.fillStyle='rgba(255,255,255,.8)';ctx.font=`600 ${26*sc}px "Be Vietnam Pro",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Vùng bị giao diện TikTok/Shorts che',W/2,H*.89);ctx.restore()}}

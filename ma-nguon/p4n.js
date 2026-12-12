
/* ---------- speech bubble styles ----------
   stBubble draws one speech bubble: words wrapped to fit, karaoke-style colouring as the line is read (prog 0..1),
   a pop-in by k, a tail toward the speaker's head (hx, hy) and, under it, nothing drawn over topY (a card above).
   sty: 'round' (default), 'cloud' (scalloped, thought-dot tail), 'shout' (yellow burst), 'comic' (square, thick
   ink), 'pill' (soft pink), 'dark' (see-through dark, white words), or 'auto' = cloud when thinking, burst when
   shouting ("!!", a word in capitals, "cứu"/"help"), round otherwise. */
const ST_BSTYLES=[['auto','Tự chọn theo lời'],['round','Tròn'],['cloud','Đám mây'],['shout','Hét (nổ)'],['comic','Truyện tranh'],['pill','Kẹo ngọt'],['dark','Tối, chữ trắng'],
 ['bunny','Tai thỏ 🐰'],['cat','Tai mèo 🐱'],['heart','Trái tim 💕'],['sparkle','Lấp lánh ✨'],['sticker','Sticker']];
/* colour of the word being read (karaoke): the bubble style's own, a chosen one, or none (the whole line in ink) */
const ST_BHL=[['auto','Theo kiểu bong bóng'],['#ff4f8b','Hồng'],['#ffb300','Vàng'],['#1e88e5','Xanh dương'],['#43a047','Xanh lá'],['#e53935','Đỏ'],['#8e24aa','Tím'],['none','Không tô (hiện cả câu)']];
const stBubbleFonts=()=>[['','Be Vietnam Pro (mặc định)'],...FONTS.filter(f=>f[0]!=='Be Vietnam Pro').map(f=>[f[0],f[0]+(f[0]==='Bebas Neue'?' (không dấu)':'')]),...CUSTOM.map(f=>[f,f+' (tải lên)'])];
const ST_FONT_ASKED=new Set();const stFontReady=(wt,fam)=>{const k=wt+' '+fam;if(fam&&!ST_FONT_ASKED.has(k)){ST_FONT_ASKED.add(k);document.fonts.load(`${wt} 40px "${fam}"`,'Tiếng Việt').then(()=>{dirty=true}).catch(()=>{})}};
const stBubbleOpt=b=>({font:b.bfont||'',hl:b.bhl||'auto'});
/* cute ones: soft pastel fill, rounder corners, a curly tail and a little decoration (ears, hearts, sparkles) */
const ST_BCUTE=new Set(['bunny','cat','heart','sparkle','sticker','pill']);
const ST_BCOL={round:['#ffffff','#2a2230','#2a2230','#a89aa8','#ff4f8b'],cloud:['#ffffff','#2a2230','#2a2230','#a89aa8','#ff4f8b'],shout:['#fff36b','#2a2230','#2a2230','#8f8346','#e0245e'],
 comic:['#ffffff','#111111','#111111','#9a9a9a','#e0245e'],pill:['#ffe3ee','#ff8fb3','#5a2a40','#c59bb0','#e0367a'],dark:['rgba(22,20,32,.8)','','#ffffff','rgba(255,255,255,.5)','#ffd166'],
 bunny:['#fff0f6','#f48fb1','#5a2a40','#d3a3b8','#e0367a'],cat:['#f3ecff','#b39ddb','#3e2a5a','#b5a6cf','#7c4dff'],heart:['#fffafc','#ff7aa8','#5a2a40','#d3a3b8','#ff3d7f'],
 sparkle:['#eaf7ff','#7cc4ef','#1f3b57','#9bb7cc','#ff4f8b'],sticker:['#d9fbe8','#ffffff','#1b3a2a','#86a896','#ff4f8b']};
function stBubbleStyle(sty,text,think){if(sty&&sty!=='auto'&&sty!=='autocute'&&ST_BCOL[sty])return sty;if(think||/^\s*(\.\.\.|…)|(\.\.\.|…)\s*$/.test(text))return 'cloud';
 if(/!!|(?<!\p{L})\p{Lu}{3,}(?!\p{L})|(?<!\p{L})(cứu|cứu tôi|cứu với|help|aaa+)(?!\p{L})/u.test(text))return 'shout';if(ST_LOVE.test(text))return 'heart';return sty==='autocute'?'sparkle':'round'}
/* the style for a scene's bubble: "Tự chọn" turns cute when the one speaking is drawn in the cute style */
const stBubbleFor=(b,c)=>{const s=b.bstyle||'auto';if(s!=='auto')return s;const ch=c&&(P.chars||[]).find(z=>z.id===c.id);return ch&&(ch.look||'cute')==='cute'?'autocute':'auto'};
/* little drawings for the cute bubbles */
function stHeartPath(x,cx,cy,s){x.moveTo(cx,cy+s*.35);x.bezierCurveTo(cx-s*1.05,cy-s*.35,cx-s*.45,cy-s*1.05,cx,cy-s*.45);x.bezierCurveTo(cx+s*.45,cy-s*1.05,cx+s*1.05,cy-s*.35,cx,cy+s*.35);x.closePath()}
function stStar4(x,cx,cy,s){x.moveTo(cx,cy-s);x.quadraticCurveTo(cx,cy,cx+s,cy);x.quadraticCurveTo(cx,cy,cx,cy+s);x.quadraticCurveTo(cx,cy,cx-s,cy);x.quadraticCurveTo(cx,cy,cx,cy-s);x.closePath()}
function stBubbleDeco(x,sty,bx,by,bw,bh,f,lw,back){const[fill,ink]=ST_BCOL[sty];
 if(back&&sty==='bunny'){for(const[ex,a]of[[bx+bw*.3,-.2],[bx+bw*.7,.2]]){x.save();x.translate(ex,by+f*.35);x.rotate(a);x.beginPath();x.ellipse(0,-f*1.35,f*.66,f*1.55,0,0,7);x.fillStyle=fill;x.fill();x.strokeStyle=ink;x.lineWidth=lw;x.stroke();x.beginPath();x.ellipse(0,-f*1.3,f*.32,f*1.12,0,0,7);x.fillStyle='#ffc2da';x.fill();x.restore()}}
 if(back&&sty==='cat'){for(const[ex,d]of[[bx+bw*.22,-1],[bx+bw*.78,1]]){x.beginPath();x.moveTo(ex-f*1.05,by+f*.45);x.quadraticCurveTo(ex+d*f*.25,by-f*2.6,ex+f*1.05,by+f*.45);x.closePath();x.fillStyle=fill;x.fill();x.strokeStyle=ink;x.lineWidth=lw;x.lineJoin='round';x.stroke();
  x.beginPath();x.moveTo(ex-f*.55,by+f*.15);x.quadraticCurveTo(ex+d*f*.12,by-f*1.55,ex+f*.55,by+f*.15);x.closePath();x.fillStyle='#f8c8e0';x.fill()}}
 if(!back&&sty==='heart'){for(const[hx2,hy2,s,c]of[[bx+bw-f*.15,by+f*.15,f*.85,'#ff7aa8'],[bx+bw+f*.7,by-f*.55,f*.55,'#ffb3cd'],[bx+f*.1,by+bh-f*.05,f*.5,'#ffb3cd']]){x.beginPath();stHeartPath(x,hx2,hy2,s);x.fillStyle=c;x.fill()}}
 if(!back&&sty==='sparkle'){for(const[sx,sy,s,c]of[[bx+bw-f*.1,by+f*.05,f*.85,'#ffcf3f'],[bx+bw+f*.65,by+f*.85,f*.45,'#ffe68a'],[bx+f*.05,by+bh-f*.05,f*.6,'#ffcf3f'],[bx-f*.5,by+bh*.3,f*.35,'#9fdcff']]){x.beginPath();stStar4(x,sx,sy,s);x.fillStyle=c;x.fill()}}
 if(!back&&sty==='cat'){x.fillStyle='#f8a5c2';for(const dx of[-1,1]){x.beginPath();x.ellipse(bx+bw/2+dx*f*.55,by+bh-f*.32,f*.2,f*.12,0,0,7);x.globalAlpha*=.8;x.fill();x.globalAlpha/=.8}}}
function stBubbleShape(x,sty,bx,by,bw,bh,f,hx,hy,W,H,lw){const soft=ST_BCUTE.has(sty)||sty==='round'||sty==='dark';
 /* the tail always points down from the bubble. A card above can push the bubble down past the speaker's head
    (user: "mũi tên bị cong lên" — the tail curled back up into the words); then it is a short stub toward the head. */
 const low=hy-H*.035<by+bh+f*1.2;
 const tail=(w0,len)=>{const tx=Math.min(bx+bw-f,Math.max(bx+f,hx)),ex=low?tx+(hx<tx?-f*.35:hx>tx?f*.35:0):hx+(hx<tx?-f*.2:f*.2)*len,ey=low?by+bh+f*1.1:hy-H*.035;x.moveTo(tx-f*w0,by+bh-1);
  if(soft){/* a gently curved tail toward the speaker */const mx=(tx+ex)/2,my=(by+bh+ey)/2,bend=(hx<tx?-1:1)*f*Math.min(.3,(ey-by-bh)/(f*8));x.quadraticCurveTo(mx-f*w0*.4+bend,my,ex,ey);x.quadraticCurveTo(mx+f*w0*.6+bend,my,tx+f*w0,by+bh-1)}
  else{x.lineTo(ex,ey);x.lineTo(tx+f*w0,by+bh-1)}};
 x.lineJoin='round';x.lineCap='round';if(sty==='bunny'||sty==='cat')stBubbleDeco(x,sty,bx,by,bw,bh,f,lw*1.2,true);
 if(sty==='heart'&&hy-H*.035>by+bh+f){/* the tail is a little heart toward the speaker */const tx=Math.min(bx+bw-f,Math.max(bx+f,hx)),ex=(tx+hx)/2,ey=by+bh+(hy-H*.035-by-bh)*.55;
  x.save();x.beginPath();stHeartPath(x,ex,ey,f*.8);x.fillStyle='#ff7aa8';x.fill();x.restore();x.save();x.beginPath();stHeartPath(x,(ex+hx)/2,(ey+hy-H*.035)/2+f*.25,f*.45);x.fillStyle='#ffb3cd';x.fill();x.restore()}
 const S=Math.min(W,H),[fill,ink]=ST_BCOL[sty];x.fillStyle=fill;x.strokeStyle=ink||'transparent';x.lineWidth=lw*(sty==='comic'?1.7:sty==='pill'?1.2:1);
 if(sty==='cloud'){/* bumps all round: outline them, then fill them and the middle so only the outer edge shows */
  const bumps=[],r=f*.62,nx=Math.max(3,Math.round(bw/(r*1.5))),ny=Math.max(2,Math.round(bh/(r*1.5)));
  for(let i=0;i<=nx;i++){bumps.push([bx+bw*i/nx,by]);bumps.push([bx+bw*i/nx,by+bh])}for(let j=1;j<ny;j++){bumps.push([bx,by+bh*j/ny]);bumps.push([bx+bw,by+bh*j/ny])}
  x.save();x.shadowColor='rgba(0,0,0,.16)';x.shadowBlur=f*.5;x.shadowOffsetY=f*.15;x.beginPath();x.roundRect(bx,by,bw,bh,f*.4);x.fill();x.restore();
  for(const[cx,cy]of bumps){x.beginPath();x.arc(cx,cy,r,0,7);x.stroke()}for(const[cx,cy]of bumps){x.beginPath();x.arc(cx,cy,r-x.lineWidth*.6,0,7);x.fill()}x.beginPath();x.roundRect(bx,by,bw,bh,f*.4);x.fill();
  for(const[k2,rr]of[[.3,.02],[.58,.013],[.8,.008]]){x.beginPath();x.arc(bx+bw/2+(hx-bx-bw/2)*(k2+.1),by+bh+r+Math.max(f*2.2,hy-H*.02-by-bh-r)*k2,S*rr,0,7);x.fill();x.stroke()}return}
 if(sty==='shout'){/* a burst round the words with one long spike toward the speaker */
  /* the spike ends at the speaker's head (at least a little below the burst) */
  const cx=bx+bw/2,cy=by+bh/2,rx=bw/2*1.16,ry=bh/2*1.45,n=22,ty=Math.max(hy-H*.03,cy+ry*1.3),aim=Math.atan2(ty-cy,hx-cx);x.beginPath();let used=false;
  for(let i=0;i<n*2;i++){const a=Math.PI*i/n,d=Math.abs(Math.atan2(Math.sin(a-aim),Math.cos(a-aim)));
   if(i%2===0&&!used&&d<Math.PI/n*1.1){used=true;x.lineTo(hx,ty);continue}const R=i%2?.84:1+(i*37%7)/60;x.lineTo(cx+rx*R*Math.cos(a),cy+ry*R*Math.sin(a))}x.closePath();
  x.save();x.shadowColor='rgba(0,0,0,.18)';x.shadowBlur=f*.5;x.shadowOffsetY=f*.15;x.fill();x.restore();x.stroke();return}
const rad=sty==='pill'?bh/2:sty==='comic'?f*.12:sty==='dark'?f*.5:ST_BCUTE.has(sty)?Math.min(bh*.48,f*1.1):f*.7;if(ST_BCUTE.has(sty))x.lineWidth=lw*1.35;
 if(sty==='sticker'){/* a sticker: thick white edge, soft drop shadow */x.save();x.shadowColor='rgba(0,0,0,.25)';x.shadowBlur=f*.2;x.shadowOffsetY=f*.28;x.beginPath();x.roundRect(bx,by,bw,bh,rad);x.lineWidth=lw*5;x.strokeStyle='#ffffff';x.stroke();x.restore();
  x.beginPath();x.roundRect(bx,by,bw,bh,rad);x.fill();x.beginPath();tail(.4,1);x.lineWidth=lw*3;x.strokeStyle='#ffffff';x.stroke();x.fill();x.fillRect(Math.min(bx+bw-f,Math.max(bx+f,hx))-f*.4,by+bh-lw*3,f*.8,lw*4);return}
 x.beginPath();x.roundRect(bx,by,bw,bh,rad);x.save();if(sty!=='dark'){x.shadowColor=ST_BCUTE.has(sty)?'rgba(200,80,140,.18)':'rgba(0,0,0,.18)';x.shadowBlur=f*.6;x.shadowOffsetY=f*.18}x.fill();x.restore();if(ink)x.stroke();
 if(!(sty==='heart'&&hy-H*.035>by+bh+f)){x.beginPath();tail(sty==='comic'?.3:.45,sty==='comic'?1.6:1);x.fill();if(ink)x.stroke();x.fillRect(Math.min(bx+bw-f,Math.max(bx+f,hx))-f*.42,by+bh-x.lineWidth*1.5,f*.84,x.lineWidth*2.5)}
 stBubbleDeco(x,sty,bx,by,bw,bh,f,lw,false)}
function stBubble(x,text,hx,hy,W,H,k,think,prog,topY,sty,opt){if(!text||k<=0)return;if(prog==null)prog=1;sty=stBubbleStyle(sty,text,think);opt=opt||{};const fam=opt.font||'Be Vietnam Pro';
 const big=sty==='shout',fs=Math.min(W,H)*(big?.062:.058),mw=W*(big?.8:.86),wt=big||sty==='comic'?800:600;stFontReady(wt,opt.font);x.save();x.font=`${wt} ${fs}px "${fam}","Be Vietnam Pro",sans-serif`;const words=String(text).split(/\s+/),lines=[];let cur='';
 for(const w of words){const t=cur?cur+' '+w:w;if(x.measureText(t).width>mw-fs*1.4&&cur){lines.push(cur);cur=w}else cur=t}if(cur)lines.push(cur);let f=fs;if(lines.length>5)f=fs*5/lines.length;
 x.font=`${wt} ${f}px "${fam}","Be Vietnam Pro",sans-serif`;const lh=f*1.25,bw=Math.min(mw,Math.max(...lines.map(l=>x.measureText(l).width))+f*1.4),bh=lines.length*lh+f*.9,pad=big?bh*.3:sty==='cloud'?f*.6:0,top=pad+(sty==='bunny'?f*2.5:sty==='cat'?f*1.8:0),
  bx=Math.min(W-bw-W*.04-pad,Math.max(W*.04+pad,hx-bw/2)),by=Math.max(H*.04+top,(topY||0)+H*.015+top,hy-bh-H*.07-pad);
 const s=.6+.4*Math.min(1,k*1.3)+.08*sn(Math.min(1,k)*Math.PI);x.translate(hx,hy-H*.05);x.scale(s,s);x.translate(-hx,-(hy-H*.05));x.globalAlpha=Math.min(1,k*2);
 stBubbleShape(x,sty,bx,by,bw,bh,f,hx,hy,W,H,Math.min(W,H)*.006);
 const[, ,txt,dim,hi0]=ST_BCOL[sty],hi=opt.hl&&opt.hl!=='auto'&&opt.hl!=='none'?opt.hl:hi0;if(opt.hl==='none')prog=1;x.textAlign='left';x.textBaseline='middle';const total=lines.reduce((a,l)=>a+l.length+1,0),upto=Math.max(0,Math.min(1,prog))*total;let acc=0;
 lines.forEach((l,i)=>{const lw2=x.measureText(l).width;let px=bx+bw/2-lw2/2;const py=by+f*.45+lh*(i+.5);for(const w of l.split(' ')){const ww=x.measureText(w).width,done=acc+w.length<=upto,curw=!done&&acc<=upto;x.fillStyle=prog>=1||done?txt:curw?hi:dim;x.fillText(w,px,py);px+=ww+x.measureText(' ').width;acc+=w.length+1}});x.restore();return{x:bx,y:by,w:bw,h:bh}}

/* show or hide the speech bubbles in every talking cartoon scene; returns how many scenes changed */
const stTalkScenes=()=>P.scenes.filter(s=>s.bg.type==='stick'&&!s.bg.title&&s.bg.ending==null);
function stBubbleAll(on){let k=0;stTalkScenes().forEach(s=>{if((s.bg.bubble!==false)!==on){s.bg.bubble=on;k++}});return k}
const stBubbleAllBtns=()=>stTalkScenes().length>1?`<div class="bar"><button class="btn sm" data-act="bub-all" data-on="0">🙈 Ẩn bong bóng mọi cảnh</button><button class="btn sm" data-act="bub-all" data-on="1">💬 Hiện bong bóng mọi cảnh</button></div>`:'';

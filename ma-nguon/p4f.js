/* ===== Classic stick-figure animation (as in Đợt 9): hand-drawn sets on paper, boiling lines, plain bubbles.
   Scenes built from this dialog carry bg.legacy and are drawn here; the shared parts (poses, script parsing)
   live in p4e.js. ===== */
const ST_PLACES_LG=[['auto','Tự chọn theo kịch bản'],['none','Giấy trắng'],['park','Công viên'],['home','Trong nhà'],['office','Văn phòng'],['school','Lớp học'],['street','Đường phố'],['beach','Bãi biển'],['night','Ban đêm']];
const ST_PLACE_KW_LG=[['beach',/(biển|bãi biển|beach)/i],['night',/(ban đêm|buổi tối|đêm nay|night)/i],['office',/(văn phòng|công ty|sếp|họp|office|boss)/i],['school',/(lớp học|trường|cô giáo|thầy giáo|bài tập|school|teacher)/i],['park',/(công viên|cây|ghế đá|park)/i],['street',/(đường|phố|xe|street|road)/i],['home',/(nhà|phòng|bếp|home|kitchen)/i]];
function stFigureLg(x,o){const{cx,gy,H,pose:p,ch,boil,look,mouthK,blink}=o,lw=H*.032,amp=H*.006,r=H*.11,L={tor:.31,ua:.15,fa:.14,th:.19,sh:.19};x.save();x.lineCap='round';x.lineJoin='round';x.strokeStyle='#1d1d22';x.lineWidth=lw;
 const dir=a=>[sn(a*DEG),cs(a*DEG)],add=(P,a,l)=>{const d=dir(a);return[P[0]+d[0]*l*H,P[1]+d[1]*l*H]};
 const fL=add([0,0],p.legL[0],L.th),fL2=add(fL,p.legL[0]+p.legL[1],L.sh),fR=add([0,0],p.legR[0],L.th),fR2=add(fR,p.legR[0]+p.legR[1],L.sh),low=Math.max(fL2[1],fR2[1],fL[1],fR[1]);
 const hip=[cx+p.dx*H*3,gy-low-p.jump*H],off=(P)=>[hip[0]+P[0],hip[1]+P[1]];
 const chest=add(hip,180+p.lean,L.tor),sh=[chest[0],chest[1]+H*(.035+p.sh)],head=add(chest,180+p.lean+p.tilt*.6,.035+.11);
 if(p.seat){x.save();x.strokeStyle='#6b5b4b';x.lineWidth=lw*.8;const sy=hip[1]+H*.015,sw=H*.17;stWob(x,[[hip[0]-sw/2,sy],[hip[0]+sw/2,sy]],o.seed+71,amp);x.stroke();stSeg(x,[hip[0]-sw*.4,sy],[hip[0]-sw*.45,gy],o.seed+72,amp);stSeg(x,[hip[0]+sw*.4,sy],[hip[0]+sw*.45,gy],o.seed+73,amp);x.restore()}
 const s0=o.seed*31+boil*7;stSeg(x,off([0,0]),off(fL),s0+1,amp);stSeg(x,off(fL),off(fL2),s0+2,amp);stSeg(x,off([0,0]),off(fR),s0+3,amp);stSeg(x,off(fR),off(fR2),s0+4,amp);stSeg(x,hip,chest,s0+5,amp);stSeg(x,chest,[head[0]-(head[0]-chest[0])*.45,head[1]-(head[1]-chest[1])*.45],s0+6,amp);
 const eL=add(sh,p.armL[0],L.ua),hL=add(eL,p.armL[0]+p.armL[1],L.fa),eR=add(sh,p.armR[0],L.ua),hR=add(eR,p.armR[0]+p.armR[1],L.fa);stSeg(x,sh,eL,s0+7,amp);stSeg(x,eL,hL,s0+8,amp);stSeg(x,sh,eR,s0+9,amp);stSeg(x,eR,hR,s0+10,amp);
 /* head */
 x.fillStyle='#fffdf8';const hp=[];for(let k=0;k<=18;k++){const a=k/18*Math.PI*2;hp.push([head[0]+cs(a)*r,head[1]+sn(a)*r*1.04])}stWob(x,hp,s0+11,amp*.8,true);x.fill();x.stroke();
 const ex=look*r*.22,ey=-r*.08,es=r*.12;x.fillStyle='#1d1d22';x.lineWidth=lw*.6;
 for(const sgn of[-1,1]){const px=head[0]+sgn*r*.36+ex,py=head[1]+ey;if(blink||p.eyes==='closed'){x.beginPath();x.moveTo(px-es,py);x.lineTo(px+es,py);x.stroke()}
  else if(p.eyes==='happy'){x.beginPath();x.arc(px,py+es*.4,es*1.1,Math.PI*1.15,Math.PI*1.85);x.stroke()}
  else{x.beginPath();x.arc(px,py+(p.eyes==='up'?-es*.5:0),p.eyes==='wide'?es*1.25:es*.85,0,7);x.fill()}
  if(p.brow||p.eyes==='sad'||p.eyes==='angry'){const b=p.eyes==='angry'?1:p.eyes==='sad'?-1:0,yy=py-es*2.6-(p.brow>0&&!b?es*.6:0);x.beginPath();x.moveTo(px-es*1.4,yy+(b*sgn>0?es*1.1:0)*1);x.lineTo(px+es*1.4,yy+(b*sgn<0?es*1.1:0)*1);x.stroke()}}
 const mx=head[0]+ex*.6,my=head[1]+r*.42;x.lineWidth=lw*.6;const mk=mouthK||0;
 if(mk>.08||p.mouth==='o'){x.beginPath();x.ellipse(mx,my,r*(p.mouth==='o'?.16:.24),r*(p.mouth==='o'?.2:.06+.2*mk),0,0,7);x.fill()}
 else if(p.mouth==='open'){x.beginPath();x.arc(mx,my-r*.08,r*.28,.15,Math.PI-.15);x.closePath();x.fill()}
 else if(p.mouth==='frown'){x.beginPath();x.arc(mx,my+r*.22,r*.26,Math.PI+.4,-.4);x.stroke()}
 else if(p.mouth==='flat'){x.beginPath();x.moveTo(mx-r*.2,my);x.lineTo(mx+r*.2,my);x.stroke()}
 else{x.beginPath();x.arc(mx,my-r*.12,r*.26,.35,Math.PI-.35);x.stroke()}
 /* accessory in the character colour */
 const col=ch.color||'#ff3d6e',acc=ch.acc||'none';x.fillStyle=col;x.strokeStyle=col;x.lineWidth=lw*.9;
 if(acc==='cap'){x.beginPath();x.arc(head[0],head[1]-r*.15,r*1.02,Math.PI*1.05,Math.PI*1.95);x.closePath();x.fill();x.fillRect(head[0]+(look>=0?0:-r*1.5),head[1]-r*.32,r*1.5,r*.18)}
 else if(acc==='bow'){const bx=head[0]+r*.7,by=head[1]-r*.85;x.beginPath();x.moveTo(bx,by);x.lineTo(bx-r*.45,by-r*.28);x.lineTo(bx-r*.45,by+r*.28);x.closePath();x.moveTo(bx,by);x.lineTo(bx+r*.45,by-r*.28);x.lineTo(bx+r*.45,by+r*.28);x.closePath();x.fill()}
 else if(acc==='glasses'){x.lineWidth=lw*.45;x.strokeStyle='#1d1d22';for(const sgn of[-1,1]){x.beginPath();x.arc(head[0]+sgn*r*.36+ex,head[1]+ey,r*.24,0,7);x.stroke()}x.beginPath();x.moveTo(head[0]-r*.12+ex,head[1]+ey);x.lineTo(head[0]+r*.12+ex,head[1]+ey);x.stroke()}
 else if(acc==='tie'){const t0=[chest[0],chest[1]+H*.045];x.beginPath();x.moveTo(t0[0]-H*.018,t0[1]);x.lineTo(t0[0]+H*.018,t0[1]);x.lineTo(t0[0]+H*.012,t0[1]+H*.1);x.lineTo(t0[0],t0[1]+H*.13);x.lineTo(t0[0]-H*.012,t0[1]+H*.1);x.closePath();x.fill()}
 else if(acc==='hair'){x.lineWidth=lw*.7;for(let k=-2;k<=2;k++){const a=-Math.PI/2+k*.32;stSeg(x,[head[0]+cs(a)*r,head[1]+sn(a)*r],[head[0]+cs(a)*r*1.45,head[1]+sn(a)*r*1.4-r*.1],s0+20+k,amp)}}
 x.restore();return{head,r,hand:hR}}
function stBubbleLg(x,text,hx,hy,W,H,k,think){if(!text||k<=0)return;const fs=Math.min(W,H)*.062,mw=W*.86;x.save();x.font=`600 ${fs}px "Be Vietnam Pro",sans-serif`;const words=String(text).split(/\s+/),lines=[];let cur='';
 for(const w of words){const t=cur?cur+' '+w:w;if(x.measureText(t).width>mw-fs*1.4&&cur){lines.push(cur);cur=w}else cur=t}if(cur)lines.push(cur);let f=fs;if(lines.length>5){f=fs*5/lines.length}
 const lh=f*1.22,bw=Math.min(mw,Math.max(...lines.map(l=>x.measureText(l).width))*f/fs+f*1.4),bh=lines.length*lh+f*.9,bx=Math.min(W-bw-W*.04,Math.max(W*.04,hx-bw/2)),by=Math.max(H*.05,hy-bh-H*.07);
 const s=.6+.4*Math.min(1,k*1.3)+.08*sn(Math.min(1,k)*Math.PI);x.translate(hx,hy-H*.05);x.scale(s,s);x.translate(-hx,-(hy-H*.05));x.globalAlpha=Math.min(1,k*2);
 x.fillStyle='#ffffff';x.strokeStyle='#1d1d22';x.lineWidth=Math.min(W,H)*.006;x.beginPath();x.roundRect?x.roundRect(bx,by,bw,bh,f*.7):x.rect(bx,by,bw,bh);x.fill();x.stroke();
 if(think){for(const[k2,rr]of[[.35,.018],[.6,.011]]){x.beginPath();x.arc(drMix(bx+bw/2,hx,k2+.2),drMix(by+bh,hy-H*.02,k2+.2),Math.min(W,H)*rr,0,7);x.fill();x.stroke()}}
 else{const tx=Math.min(bx+bw-f,Math.max(bx+f,hx));x.beginPath();x.moveTo(tx-f*.45,by+bh-1);x.lineTo(hx+(hx<tx?-f*.2:f*.2),hy-H*.035);x.lineTo(tx+f*.45,by+bh-1);x.fill();x.stroke();x.fillRect(tx-f*.42,by+bh-x.lineWidth*1.5,f*.84,x.lineWidth*2.5)}
 x.fillStyle='#1d1d22';x.textAlign='center';x.textBaseline='middle';x.font=`600 ${f}px "Be Vietnam Pro",sans-serif`;lines.forEach((l,i)=>x.fillText(l,bx+bw/2,by+f*.45+lh*(i+.5)));x.restore()}
function stSetLg(x,place,W,H,gy,boil,t){const lw=Math.min(W,H)*.006,amp=lw*.9,S=Math.min(W,H),sd=boil*13+5,ln=(pts,col,seed,close,fill)=>{x.strokeStyle=col;x.lineWidth=lw;stWob(x,pts,seed,amp,close);if(fill){x.fillStyle=fill;x.fill()}x.stroke()};
 const night=place==='night';x.fillStyle=night?'#1e2235':place==='beach'?'#fbf6e9':'#fbfaf6';x.fillRect(0,0,W,H);
 if(night){x.fillStyle='#f4f1d0';x.beginPath();x.arc(W*.8,H*.12,S*.06,0,7);x.fill();x.fillStyle=x.strokeStyle='#1e2235';x.beginPath();x.arc(W*.83,H*.11,S*.055,0,7);x.fill();x.fillStyle='#fff';for(let i=0;i<24;i++){const R=drRng(i+3),a=.4+.6*Math.abs(sn(t*2+i));x.globalAlpha=a;x.fillRect(R()*W,R()*H*.5,S*.004,S*.004)}x.globalAlpha=1}
 const ink=night?'#c9cbe0':'#2b2b30',soft=night?'#8b8fae':'#9a9a9f';
 ln([[-W*.05,gy],[W*.3,gy+lw],[W*.7,gy-lw],[W*1.05,gy]],ink,sd+1);
 if(place==='park'||place==='street'||place==='beach'||place==='none'||place==='auto'){if(!night&&place!=='none'){x.globalAlpha=.9;ln((()=>{const p=[];for(let k=0;k<=12;k++){const a=k/12*6.28;p.push([W*.15+cs(a)*S*.05,H*.1+sn(a)*S*.05])}return p})(),'#f0b400',sd+2,true,'rgba(255,214,0,.55)');x.globalAlpha=1}
  if(place!=='none'){const cx0=((t*.012+.3)%1.3)*W-W*.15;for(const[k,cy]of[[0,.15],[.5,.09]]){const ccx=(cx0+k*W)%(W*1.2)-W*.1,p=[];for(let i=0;i<=16;i++){const a=i/16*6.28;p.push([ccx+cs(a)*S*.09*(1+.25*sn(a*3)),H*cy+sn(a)*S*.035*(1+.3*cs(a*3))])}ln(p,soft,sd+3+k*7,true,night?'#2a2f47':'#ffffff')}}}
 if(place==='park'){for(const tx of[.03,.97]){const bx=W*tx;ln([[bx,gy],[bx,gy-H*.16]],'#6b4f3a',sd+11);const p=[];for(let i=0;i<=16;i++){const a=i/16*6.28;p.push([bx+cs(a)*S*.09*(1+.15*sn(a*5)),gy-H*.22+sn(a)*S*.1*(1+.15*cs(a*4))])}ln(p,'#2f9e44',sd+12+tx*10,true,'rgba(80,190,90,.35)')}}
 if(place==='home'){ln([[W*.08,H*.14],[W*.34,H*.14],[W*.34,H*.32],[W*.08,H*.32]],ink,sd+21,true,'rgba(150,200,255,.25)');ln([[W*.21,H*.14],[W*.21,H*.32]],ink,sd+22);ln([[W*.08,H*.23],[W*.34,H*.23]],ink,sd+23);ln([[W*.72,gy],[W*.72,gy-H*.1],[W*.96,gy-H*.1],[W*.96,gy]],'#8a6a4a',sd+24);ln([[W*.82,gy-H*.1],[W*.8,gy-H*.15],[W*.86,gy-H*.15],[W*.84,gy-H*.1]],'#c0563a',sd+25,true,'rgba(230,120,80,.4)')}
 if(place==='office'||place==='school'){if(place==='school'){ln([[W*.12,H*.1],[W*.88,H*.1],[W*.88,H*.3],[W*.12,H*.3]],'#2b6a4a',sd+31,true,'rgba(40,110,80,.85)');x.fillStyle='#f4f4ef';x.font=`${S*.04}px "Patrick Hand",cursive`;x.textAlign='center';x.fillText('1 + 1 = ?',W*.5,H*.21)}
  else{ln([[W*.66,gy-H*.09],[W*.98,gy-H*.09]],ink,sd+32);ln([[W*.7,gy-H*.09],[W*.7,gy]],ink,sd+33);ln([[W*.94,gy-H*.09],[W*.94,gy]],ink,sd+34);ln([[W*.76,gy-H*.09],[W*.74,gy-H*.17],[W*.88,gy-H*.17],[W*.88,gy-H*.09]],ink,sd+35,true,'rgba(120,170,255,.35)');ln([[W*.1,H*.12],[W*.3,H*.12],[W*.3,H*.26],[W*.1,H*.26]],ink,sd+36,true,'rgba(255,255,255,.6)');ln([[W*.12,H*.22],[W*.17,H*.17],[W*.22,H*.2],[W*.28,H*.14]],'#e63946',sd+37)}}
 if(place==='street'){for(const[bx,bw,bh]of[[.02,.16,.3],[.2,.12,.22],[.75,.2,.34]]){ln([[W*bx,gy],[W*bx,gy-H*bh],[W*(bx+bw),gy-H*bh],[W*(bx+bw),gy]],soft,sd+41+bx*10,false);for(let wy=gy-H*bh+H*.03;wy<gy-H*.04;wy+=H*.05)for(let wx=W*bx+W*.025;wx<W*(bx+bw)-W*.03;wx+=W*.05)ln([[wx,wy],[wx+W*.025,wy],[wx+W*.025,wy+H*.025],[wx,wy+H*.025]],soft,sd+wx+wy,true)}}
 if(place==='beach'){x.fillStyle='rgba(90,170,230,.35)';x.fillRect(0,gy-H*.1,W,H*.1);ln((()=>{const p=[];for(let k=0;k<=20;k++)p.push([k/20*W,gy-H*.1+sn(k*1.3+t*2)*H*.006]);return p})(),'#3b82c4',sd+51);x.fillStyle='rgba(240,210,150,.45)';x.fillRect(0,gy,W,H-gy)}}
function stickDrawLg(ctx,R,sc,lt){const b=sc.bg,W=R.W,H=R.H,port=H>W*1.2,gy=H*(port?.84:.88),FH=Math.min(H*(port?.44:.58),W*.5),boil=Math.floor(lt*8),cast=b.cast||[];let place=b.place||'none';
 stSetLg(ctx,place,W,H,gy,boil,(TL().find(x=>x.s===sc)||{start:0}).start+lt);
 const n=cast.length,xs=cast.map((c,i)=>W*(n===1?.5:n===2?(i?.73:.27):.15+(.7*i/Math.max(1,n-1)))),sp=cast.findIndex(c=>c.id===b.who),vm=MEDIA[sc.voice&&sc.voice.media];let speakHead=null;
 cast.forEach((c,i)=>{const ch=P.chars.find(z=>z.id===c.id)||{color:'#888',acc:'none'},isSp=i===sp,act=c.act&&c.act!=='auto'?c.act:isSp?'talk':'idle',f=c.face||(sp>=0&&sp!==i?Math.sign(xs[sp]-xs[i])||1:1);
  let x0=xs[i];if(act==='walk'||act==='run'){const dur=act==='run'?1.1:2.2,q=Math.min(1,lt/dur),from=x0-f*W*(act==='run'?.55:.3);x0=drMix(from,x0,q<1?q*(2-q):1)}
  const moving=(act==='walk'||act==='run')&&lt<(act==='run'?1.1:2.2),a=moving?act:act==='walk'||act==='run'?(isSp?'talk':'idle'):act;
  const pose=stMixPose(stPose('idle',lt+i,f),stPose(a,lt,f,{toward:sp>=0&&sp!==i?Math.sign(xs[sp]-xs[i]):f}),Math.min(1,lt/.3));
  let mk=0;if(isSp&&vm&&vm.buf){const tt=lt-voStart(sc);if(tt>=0&&tt<vm.dur){const e=stEnv(vm);mk=e[Math.min(e.length-1,Math.floor(tt*30))]||0}}else if(isSp&&!vm){const tt=lt-.2,ed=Math.max(.5,estDur(sc.script||'')-.6);if(tt>0&&tt<ed)mk=Math.max(0,sn(tt*13))*.8}
  const look=sp>=0&&sp!==i?Math.sign(xs[sp]-xs[i]):a==='think'?.3:0,blink=((lt+i*1.7)%3.4)<.12;
  const r=stFigureLg(ctx,{cx:x0,gy,H:FH,pose,ch,boil,look,mouthK:mk,blink,seed:i*101+7});if(isSp)speakHead=r});
 /* speech bubble (or narration card) */
 const txt=stClean(sc.script||'');const k=Math.max(0,Math.min(1,(lt-.1)/.25));
 if(txt&&b.bubble!==false){if(speakHead)stBubbleLg(ctx,txt,speakHead.head[0],speakHead.head[1]-speakHead.r,W,H,k,(cast[sp]&&cast[sp].act)==='think');
  else{ctx.save();ctx.globalAlpha=k;const fs=Math.min(W,H)*.048;ctx.font=`600 ${fs}px "Be Vietnam Pro",sans-serif`;const words=txt.split(/\s+/),lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(ctx.measureText(t).width>W*.78&&cur){lines.push(cur);cur=w}else cur=t}if(cur)lines.push(cur);
   const bh=lines.length*fs*1.25+fs,bw=W*.86;ctx.fillStyle='#fff4c2';ctx.strokeStyle='#1d1d22';ctx.lineWidth=Math.min(W,H)*.005;ctx.save();ctx.translate(W/2,H*.07+bh/2);ctx.rotate(-.012);stWob(ctx,[[-bw/2,-bh/2],[bw/2,-bh/2],[bw/2,bh/2],[-bw/2,bh/2]],boil+3,ctx.lineWidth,true);ctx.fill();ctx.stroke();ctx.restore();
   ctx.fillStyle='#1d1d22';ctx.textAlign='center';ctx.textBaseline='middle';lines.forEach((l,i)=>ctx.fillText(l,W/2,H*.07+fs*.5+fs*1.25*(i+.5)));ctx.restore()}}}

function stPlaceOfLg(raw,sel){if(sel&&sel!=='auto')return sel;for(const[p,re]of ST_PLACE_KW_LG)if(re.test(raw))return p;return 'park'}
const ST_SAMPLE_LG=`Nhân vật: Nam (nam), Lan (nữ)
Bối cảnh: công viên
Nam: Chào Lan! Lâu quá không gặp! [vẫy]
Lan: Ồ, Nam! Dạo này cậu đi đâu vậy?
Nam: Mình vừa chạy xong 5 cây số đấy!
Lan: Thật á? Giỏi quá trời luôn!
Nam: Hôm nay trời đẹp, mình đi dạo đi? [chỉ]
Lan: Hmm… để mình nghĩ đã.
Lan: Đi thôi! Yeah!`;
function stickDialogLg(){pause();modal(`<h2>🕴 Hoạt hình người que từ kịch bản</h2><p class="note">Mỗi dòng <b>Tên: lời thoại</b> là một cảnh: người que nói bằng giọng AI, miệng mấp máy theo giọng, lời hiện trong bong bóng thoại, cử chỉ tự chọn theo lời. Thêm hành động bằng ngoặc vuông: [vẫy] [chạy] [nhảy] [hoan hô] [múa] [nghĩ] [chỉ] [buồn] [giận] [nhún vai] [ngạc nhiên] [cười] [ngồi]. Dòng không có tên là lời dẫn; dòng trong ngoặc tròn là chỉ dẫn hành động, ví dụ (Nam nhảy lên).</p>
 <div class="grp"><label class="f"><span>Kịch bản</span><textarea id="st-txt" rows="10">${esc(P.src&&P.src.k==='stick'?P.src.text:ST_SAMPLE_LG)}</textarea></label>
 <div class="row"><label class="f"><span>Bối cảnh</span><select id="st-place">${ST_PLACES_LG.map(p=>`<option value="${p[0]}">${p[1]}</option>`).join('')}</select></label><label class="f"><span>Hiện lời thoại</span><select id="st-show"><option value="bubble">Bong bóng thoại</option><option value="cap">Phụ đề dưới</option><option value="both">Cả hai</option></select></label></div>
 <div class="row"><label class="f"><span>Khung hình</span><select id="st-asp"><option value="9:16">Shorts dọc 9:16</option><option value="16:9">Video dài ngang 16:9</option><option value="1:1">Vuông 1:1</option></select></label></div>
 <label class="ck"><input type="checkbox" id="st-voice" checked> Tạo giọng AI cho từng nhân vật (cần giọng AI ở thẻ Âm thanh)</label>
 ${P.src&&P.src.k==='stick'&&P.scenes.length?'<label class="ck"><input type="checkbox" id="st-rep" checked> Thay các cảnh của video đang mở bằng kịch bản đã sửa (giữ nhân vật, giọng, nhạc)</label><label class="ck"><input type="checkbox" id="st-new"> Làm dự án mới (bỏ chọn để thêm vào cuối dự án đang mở)</label>':'<label class="ck"><input type="checkbox" id="st-new" checked> Làm dự án mới (bỏ chọn để thêm vào cuối dự án đang mở)</label>'}</div>
 <div class="bar"><button class="btn pri" data-m="stl-go">Dựng hoạt hình</button><button class="btn" data-m="close">Huỷ</button></div>`)}
function stickPropsLg(s){const b=s.bg,cast=b.cast||[];return `<div class="grp"><h3>🕴 Người que</h3>${F.sel('b:place','Bối cảnh',ST_PLACES_LG.filter(p=>p[0]!=='auto'),0)}${F.chk('b:bubble','Hiện bong bóng thoại')}${stBubbleAllBtns()}
 ${cast.map((c,i)=>{const ch=P.chars.find(z=>z.id===c.id);return `<label class="f"><span>${esc(ch?ch.name:'Nhân vật')}${c.id===b.who?' (đang nói)':''}</span><select data-stact="${i}">${ST_ACTS.map(a=>`<option value="${a[0]}"${(c.act||'auto')===a[0]?' selected':''}>${a[1]}</option>`).join('')}</select></label>`}).join('')}
 <p class="note">Lời thoại và người nói sửa ở nhóm Giọng đọc của cảnh. Đổi phụ kiện / màu nhân vật ở thẻ Âm thanh → Nhân vật.</p></div>`}

async function stickGoLg(){ST_BGM=null;const raw=$('#st-txt')?$('#st-txt').value:'';return stickGo({aspect:$('#st-asp')&&$('#st-asp').value,text:raw,look:'stick',legacy:true,bookends:false,place:$('#st-place')&&$('#st-place').value,show:$('#st-show')&&$('#st-show').value,voice:$('#st-voice')&&$('#st-voice').checked,fresh:!$('#st-new')||$('#st-new').checked,faces:[]})}

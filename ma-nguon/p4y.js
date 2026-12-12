/* ---------- chibi puppy: a real four-legged dog for the "cute" look ----------
   The shared chibi body stands every animal up like a child; a dog drawn that way read as a bear in a bow tie.
   This one stands on four stubby legs in a 3/4 view, faces whoever it looks at, wags, trots, hops and opens its
   mouth when it talks. Returns {head, r} like stCute, so speech bubbles and effects anchor to its head. */
function stCuteDog(x,o){const{cx,gy,ch,look,mk,blink}=o,p=o.pose||{},lt=o.t||0,act=o.act||'idle',H=o.H,u=H*.1,
 f=(look||0)<-.05?-1:1,fur=ch.skin||'#f2d3a8',patch=ch.hairCol||'#b07a48',collar=ch.color||'#7ec8ff',ln=c=>stShade(c,.72),lw=Math.max(2,u*.09),
 moving=['walk','run','stroll','dance'].includes(act),run=act==='run',air=Math.min(1,(p.jump||0)/.12),happy=p.eyes==='happy'||['cheer','jump','laugh','dance','clap'].includes(act);
 const lie=p.lie||0,lift=(p.jump||0)*H*.75,bx=cx+(p.dx||0)*H*3,by=gy-lift-u*1.75+u*.95*lie,bob=moving?Math.abs(sn(lt*(run?14:9)))*u*.12:sn(lt*2.4)*u*.03;
 const body=[bx,by-bob],hc=[bx+f*u*1.35,by-bob-u*1.55+(p.nod||0)*u*.04],hr=u*1.42;
 const blob=(cxx,cyy,rx,ry,rot,fill)=>{x.fillStyle=fill;x.strokeStyle=ln(fill);x.lineWidth=lw;x.beginPath();x.ellipse(cxx,cyy,rx,ry,rot,0,7);x.fill();x.stroke()};
 x.save();x.lineCap='round';x.lineJoin='round';
 /* tail: wags faster when happy, curls up */
 const wag=sn(lt*(happy?16:8))*(happy?.55:.35);x.save();x.translate(body[0]-f*u*1.45,body[1]-u*.35);x.scale(f,1);x.rotate(-.5+wag);
 x.strokeStyle=ln(fur);x.lineWidth=u*.42;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(-u*.55,-u*.25,-u*.55,-u*.85);x.stroke();x.strokeStyle=fur;x.lineWidth=u*.3;x.stroke();x.restore();
 /* legs: far pair darker and behind the body, near pair in front; trot swing, stretch out in the air, tucked under when lying */
 const leg=(lx,ph,near)=>{const sw=moving?sn(lt*(run?14:9)+ph)*(run?.45:.3):0,front=(lx-body[0])*f>0,st=air*(front?.55:-.55),a=(sw+st)*f,
  top=[lx,body[1]+u*.35],len=u*1.15*(1-.8*lie),foot=[lx+sn(a)*len,top[1]+cs(a)*len*(1-.15*air)],col=near?fur:stShade(fur,.86);
  x.strokeStyle=ln(col);x.lineWidth=u*.62;x.beginPath();x.moveTo(top[0],top[1]);x.lineTo(foot[0],foot[1]);x.stroke();x.strokeStyle=col;x.lineWidth=u*.46;x.stroke();
  blob(foot[0]+f*u*.08,foot[1]+u*.06,u*.3,u*.17,0,near?stShade(fur,1.04):stShade(fur,.86))};
 leg(body[0]+f*u*.95,0,false);leg(body[0]-f*u*.7,Math.PI,false);
 /* body: a soft round loaf with a cream belly and a brown patch on the back */
 blob(body[0],body[1],u*1.55,u*.95,0,fur);
 x.save();x.beginPath();x.ellipse(body[0],body[1],u*1.55,u*.95,0,0,7);x.clip();
 x.fillStyle='#fff6ea';x.beginPath();x.ellipse(body[0]+f*u*.35,body[1]+u*.55,u*1.05,u*.5,0,0,7);x.fill();
 x.fillStyle=patch;x.beginPath();x.ellipse(body[0]-f*u*.45,body[1]-u*.75,u*.7,u*.45,f*.2,0,7);x.fill();
 x.fillStyle='rgba(255,255,255,.28)';x.beginPath();x.ellipse(body[0]-f*u*.2,body[1]-u*.45,u*.55,u*.18,0,0,7);x.fill();x.restore();
 leg(body[0]+f*u*.6,Math.PI,true);leg(body[0]-f*u*1.0,0,true);
 /* far ear behind the head */
 const flop=sn(lt*5)*.08-air*.5;
 const ear=(sx,near)=>{x.save();x.translate(hc[0]+sx*hr,hc[1]-hr*.5);x.scale(f,1);x.rotate((near?.35:-.35)+(near?flop:-flop));blob(0,hr*.42,hr*.26,hr*.52,0,near?patch:stShade(patch,.85));x.restore()};
 ear(f*.55,false);
 /* collar with a gold tag */
 x.strokeStyle=ln(collar);x.lineWidth=u*.32;x.beginPath();x.arc(hc[0]-f*u*.25,hc[1]+hr*.55,hr*.62,Math.PI*.2,Math.PI*.8);x.stroke();x.strokeStyle=collar;x.lineWidth=u*.22;x.stroke();
 blob(hc[0]-f*u*.25,hc[1]+hr*1.25,u*.13,u*.13,0,'#ffd166');
 /* head: a big round puppy head, muzzle toward the facing side */
 const g=x.createRadialGradient(hc[0]-hr*.3,hc[1]-hr*.35,hr*.1,hc[0],hc[1],hr*1.05);g.addColorStop(0,stShade(fur,1.08));g.addColorStop(1,fur);
 x.fillStyle=g;x.strokeStyle=ln(fur);x.lineWidth=lw;x.beginPath();x.ellipse(hc[0],hc[1],hr*1.02,hr*.92,0,0,7);x.fill();x.stroke();
 x.fillStyle=patch;x.globalAlpha=.85;x.beginPath();x.ellipse(hc[0]-f*hr*.45,hc[1]-hr*.4,hr*.35,hr*.3,f*.4,0,7);x.fill();x.globalAlpha=1;
 const mz=[hc[0]+f*hr*.38,hc[1]+hr*.32];blob(mz[0],mz[1],hr*.46,hr*.33,0,'#fff6ea');
 /* eyes: big and glossy, the far one a little smaller and closer to the muzzle */
 for(const[ex,k]of[[-.08,1],[.46,.82]]){const ecx=hc[0]+f*hr*ex,ecy=hc[1]-hr*.12,ew=hr*.15*k,eh=hr*.2*k;x.strokeStyle='#2a1c24';x.lineWidth=Math.max(2.5,hr*.06);
  if(blink||p.eyes==='closed'){x.beginPath();x.arc(ecx,ecy-eh*.2,ew*.9,.3,Math.PI-.3);x.stroke();continue}
  if(happy){x.beginPath();x.arc(ecx,ecy+eh*.25,ew*.95,Math.PI+.35,-.35);x.stroke();continue}
  x.fillStyle='#2a1c24';x.beginPath();x.ellipse(ecx,ecy,ew,eh,0,0,7);x.fill();x.fillStyle='#6b4226';x.beginPath();x.ellipse(ecx,ecy+eh*.3,ew*.7,eh*.5,0,0,7);x.fill();
  x.fillStyle='#fff';x.beginPath();x.arc(ecx-ew*.3+f*ew*.1,ecy-eh*.38,ew*.38,0,7);x.fill();x.beginPath();x.arc(ecx+ew*.3,ecy+eh*.3,ew*.16,0,7);x.fill()}
 /* cheeks, nose, mouth: a little "w", wide open with a tongue when it barks */
 x.fillStyle='rgba(255,120,140,.35)';x.beginPath();x.ellipse(hc[0]-f*hr*.45,hc[1]+hr*.22,hr*.14,hr*.08,0,0,7);x.fill();
 const nose=[mz[0]+f*hr*.22,mz[1]-hr*.14];x.fillStyle='#2a1c24';x.beginPath();x.ellipse(nose[0],nose[1],hr*.13,hr*.09,0,0,7);x.fill();x.fillStyle='rgba(255,255,255,.6)';x.beginPath();x.ellipse(nose[0]-hr*.04,nose[1]-hr*.03,hr*.04,hr*.02,0,0,7);x.fill();
 const open=Math.max(mk||0,p.mouth==='open'?.6:p.mouth==='o'?.5:0),my=nose[1]+hr*.14;x.strokeStyle='#2a1c24';x.lineWidth=Math.max(2,hr*.045);
 if(open>.08){const oh=hr*(.06+.18*open),ow=hr*.15;x.fillStyle='#b03a4e';x.beginPath();x.ellipse(nose[0]-f*hr*.02,my+oh*.55,ow,oh,0,0,7);x.fill();x.stroke();x.fillStyle='#ff8fa3';x.beginPath();x.ellipse(nose[0]-f*hr*.02,my+oh*1.05,ow*.62,oh*.45,0,0,7);x.fill()}
 else{x.beginPath();x.moveTo(nose[0],nose[1]+hr*.06);x.lineTo(nose[0],my);x.moveTo(nose[0]-hr*.13,my-hr*.02);x.quadraticCurveTo(nose[0]-hr*.07,my+hr*.07,nose[0],my);x.quadraticCurveTo(nose[0]+hr*.07,my+hr*.07,nose[0]+hr*.13,my-hr*.02);x.stroke()}
 /* near ear over the head side */
 ear(-f*.62,true);
 x.restore();return{head:hc,r:hr}}

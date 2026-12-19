/* ---------- chibi puppy: a real four-legged dog for the "cute" look ----------
   The shared chibi body stands every animal up like a child; a dog drawn that way read as a bear in a bow tie.
   This one stands on four stubby legs in a 3/4 view, faces whoever it looks at, wags, trots, hops and opens its
   mouth when it talks. Returns {head, r} like stCute, so speech bubbles and effects anchor to its head. */
function stCuteDog(x,o){const{cx,gy,ch,look,mk,blink}=o,p=o.pose||{},lt=o.t||0,act=o.act||'idle',H=o.H,u=H*.1,
 /* facing: where it runs while moving, else toward whoever it watches, else its own way (o.dir: set by hand, or toward the
  others): the speaking or running puppy used to face right always (user: "con chó quay sai hướng") */f=['walk','run','stroll'].includes(act)&&o.dir?Math.sign(o.dir):o.face?Math.sign(o.face):(look||0)<-.05?-1:(look||0)>.05?1:(o.dir||1)<0?-1:1,fur=ch.skin||'#f2d3a8',patch=ch.hairCol||'#b07a48',collar=ch.color||'#7ec8ff',ln=c=>stShade(c,.72),lw=Math.max(2,u*.09),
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
 /* long floppy ears hanging from the top of the head: the far one peeks out behind it, the near one falls over the back of the head */
 const flop=sn(lt*5)*.08-air*.5;
 const ear=(sx,near)=>{const col=near?patch:stShade(patch,.85);x.save();x.translate(hc[0]+sx*hr,hc[1]-hr*.62);x.scale(f,1);x.rotate((near?.28:-.42)+(near?flop:-flop));
  x.fillStyle=col;x.strokeStyle=ln(col);x.lineWidth=lw;x.beginPath();x.moveTo(-hr*.2,0);x.bezierCurveTo(-hr*.46,hr*.32,-hr*.36,hr*1.0,-hr*.02,hr*1.02);x.bezierCurveTo(hr*.3,hr*1.02,hr*.34,hr*.3,hr*.2,0);x.closePath();x.fill();x.stroke();
  if(near){x.strokeStyle=stShade(col,.82);x.lineWidth=lw*.8;x.beginPath();x.moveTo(-hr*.05,hr*.2);x.quadraticCurveTo(-hr*.14,hr*.6,-hr*.04,hr*.86);x.stroke()}x.restore()};
 ear(f*.38,false);
 /* collar with a gold tag */
 x.strokeStyle=ln(collar);x.lineWidth=u*.32;x.beginPath();x.arc(hc[0]-f*u*.25,hc[1]+hr*.55,hr*.62,Math.PI*.2,Math.PI*.8);x.stroke();x.strokeStyle=collar;x.lineWidth=u*.22;x.stroke();
 blob(hc[0]-f*u*.25,hc[1]+hr*1.25,u*.13,u*.13,0,'#ffd166');
 /* head in 3/4 view: a round skull and a real snout sticking out toward the facing side (a flat disc read as a teddy bear) */
 const g=x.createRadialGradient(hc[0]-hr*.3,hc[1]-hr*.35,hr*.1,hc[0],hc[1],hr*1.05);g.addColorStop(0,stShade(fur,1.08));g.addColorStop(1,fur);
 x.fillStyle=g;x.strokeStyle=ln(fur);x.lineWidth=lw;x.beginPath();x.ellipse(hc[0],hc[1],hr*.94,hr*.86,0,0,7);x.fill();x.stroke();
 x.save();x.beginPath();x.ellipse(hc[0],hc[1],hr*.94,hr*.86,0,0,7);x.clip();x.fillStyle=patch;x.globalAlpha=.85;x.beginPath();x.ellipse(hc[0]-f*hr*.42,hc[1]-hr*.42,hr*.42,hr*.34,f*.4,0,7);x.fill();x.restore();x.globalAlpha=1;
 const cream='#fff6ea',mz=[hc[0]+f*hr*.66,hc[1]+hr*.3],srx=hr*.5,sry=hr*.33,a0=f>0?-Math.PI*.62:Math.PI*.38,a1=a0+Math.PI*1.24;
 x.fillStyle=stShade(cream,.93);x.beginPath();x.ellipse(mz[0]-f*hr*.1,mz[1]+hr*.26,hr*.3,hr*.13,0,0,7);x.fill();x.strokeStyle=ln(fur);x.lineWidth=lw;x.beginPath();x.ellipse(mz[0]-f*hr*.1,mz[1]+hr*.26,hr*.3,hr*.13,0,f>0?-.4:Math.PI*.2,f>0?Math.PI*.8:Math.PI*1.4);x.stroke();
 x.fillStyle=cream;x.beginPath();x.ellipse(mz[0],mz[1],srx,sry,0,0,7);x.fill();x.beginPath();x.ellipse(mz[0],mz[1],srx,sry,0,a0,a1);x.stroke();
 x.fillStyle=cream;x.beginPath();x.ellipse(hc[0]+f*hr*.3,hc[1]+hr*.06,hr*.12,hr*.2,f*.5,0,7);x.fill();/* white stripe up between the eyes */
 /* eyes above the snout, the far one smaller; soft brows */
 for(const[ex,k]of[[.05,1],[.56,.8]]){const ecx=hc[0]+f*hr*ex,ecy=hc[1]-hr*.16,ew=hr*.14*k,eh=hr*.18*k;x.strokeStyle='#2a1c24';x.lineWidth=Math.max(2.5,hr*.06);
  x.save();x.strokeStyle=stShade(patch,.8);x.lineWidth=Math.max(2,hr*.05);x.beginPath();x.arc(ecx,ecy-eh*1.55,ew*1.05,Math.PI*1.2,Math.PI*1.8);x.stroke();x.restore();
  if(blink||p.eyes==='closed'){x.beginPath();x.arc(ecx,ecy-eh*.2,ew*.9,.3,Math.PI-.3);x.stroke();continue}
  if(happy){x.beginPath();x.arc(ecx,ecy+eh*.25,ew*.95,Math.PI+.35,-.35);x.stroke();continue}
  x.fillStyle='#2a1c24';x.beginPath();x.ellipse(ecx,ecy,ew,eh,0,0,7);x.fill();x.fillStyle='#6b4226';x.beginPath();x.ellipse(ecx,ecy+eh*.3,ew*.7,eh*.5,0,0,7);x.fill();
  x.fillStyle='#fff';x.beginPath();x.arc(ecx-ew*.3+f*ew*.1,ecy-eh*.38,ew*.38,0,7);x.fill();x.beginPath();x.arc(ecx+ew*.3,ecy+eh*.3,ew*.16,0,7);x.fill()}
 x.fillStyle='rgba(255,120,140,.3)';x.beginPath();x.ellipse(hc[0]-f*hr*.22,hc[1]+hr*.3,hr*.14,hr*.08,0,0,7);x.fill();
 /* a big shiny nose on the tip of the snout, a line down from it and the mouth curving back along the snout; wide open with a tongue when it barks */
 const nose=[mz[0]+f*hr*.36,mz[1]-hr*.12],nw=hr*.16,nh=hr*.12;x.fillStyle='#2a1c24';x.beginPath();x.moveTo(nose[0]-nw,nose[1]-nh*.5);x.quadraticCurveTo(nose[0],nose[1]-nh*1.2,nose[0]+nw,nose[1]-nh*.5);x.quadraticCurveTo(nose[0]+nw*.9,nose[1]+nh*.9,nose[0],nose[1]+nh);x.quadraticCurveTo(nose[0]-nw*.9,nose[1]+nh*.9,nose[0]-nw,nose[1]-nh*.5);x.fill();
 x.fillStyle='rgba(255,255,255,.65)';x.beginPath();x.ellipse(nose[0]-f*nw*.25,nose[1]-nh*.4,nw*.3,nh*.22,0,0,7);x.fill();
 const open=Math.max(mk||0,p.mouth==='open'?.6:p.mouth==='o'?.5:0),my=nose[1]+hr*.2,back=mz[0]-f*hr*.3;x.strokeStyle='#2a1c24';x.lineWidth=Math.max(2,hr*.045);
 if(open>.08){const oh=hr*(.05+.2*open);x.fillStyle='#8f2d3f';x.beginPath();x.moveTo(nose[0],my-hr*.03);x.quadraticCurveTo(nose[0]+f*hr*.02,my+oh*1.6,back,my+oh*.4);x.quadraticCurveTo((back+nose[0])/2,my-hr*.02,nose[0],my-hr*.03);x.fill();x.stroke();
  x.fillStyle='#ff8fa3';x.beginPath();x.ellipse((back+nose[0])/2+f*hr*.03,my+oh*.95,hr*.12,oh*.42,0,0,7);x.fill()}
 else{x.beginPath();x.moveTo(nose[0],nose[1]+nh);x.lineTo(nose[0],my);x.quadraticCurveTo((back+nose[0])/2,my+hr*.08,back,my-hr*.03);x.stroke()}
 /* near ear over the back of the head */
 ear(-f*.42,true);
 x.restore();return{head:hc,r:hr}}

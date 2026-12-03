
/* ---------- smoother transitions ----------
   Motion blur: transitions that move the picture (slide, push, whip, zoom, spin, doors) are drawn as the average of a
   few moments within one frame's exposure (a 180° shutter), the way a real camera smears fast motion, instead of a
   sharp picture jumping a long way each frame. Only during a transition. */
const TR_MOVES=/^(slide|push)(left|right|up|down)$|^(whip|zoomin|zoomout|spin|doors)$/;
function compSmooth(ctx,R,A,B,p,type,td){if(!TR_MOVES.test(type)||!td)return comp(ctx,R,A,B,p,type);
 const W=R.W,H=R.H,mk=()=>{const c=document.createElement('canvas');c.width=A.width;c.height=A.height;return c};if(!R.m1||R.m1.width!==A.width||R.m1.height!==A.height){R.m1=mk();R.m2=mk()}
 /* exposure: half a frame at 30 fps, as a share of the transition; stronger where the transition moves fastest */
 const dp=clamp(.5/(30*td),.008,.07),
  /* enough samples that neighbouring copies are at most ~3 pixels apart, so the smear is continuous, not ghosts */
  dist=W*R.scale*Math.abs(ease(clamp(p+dp/2))-ease(clamp(p-dp/2)))*(type==='spin'?1.6:1),n=Math.max(3,Math.min(24,Math.ceil(dist/3)+1)),acc=R.m1.getContext('2d'),one=R.m2.getContext('2d');acc.setTransform(1,0,0,1,0,0);acc.clearRect(0,0,R.m1.width,R.m1.height);
 for(let k=0;k<n;k++){const q=clamp(p+(k/(n-1)-.5)*dp);one.setTransform(R.scale,0,0,R.scale,0,0);one.clearRect(0,0,W,H);one.fillStyle='#000';one.fillRect(0,0,W,H);comp(one,R,A,B,q,type);
  acc.globalAlpha=1/(k+1);acc.drawImage(R.m2,0,0)}
 acc.globalAlpha=1;ctx.drawImage(R.m1,0,0,W,H)}

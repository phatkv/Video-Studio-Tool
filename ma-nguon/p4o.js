
/* ---------- cartoon continuity between lines ----------
   Each spoken line is its own scene. Two lines in a row on the same set with no transition are one continuous shot:
   the camera glides from where it was to the new framing (wide ↔ close on the speaker) instead of jumping, and every
   character moves on from the pose it ended in instead of snapping back to standing first. */
function stPrevLink(sc){const i=P.scenes.indexOf(sc),pv=P.scenes[i-1];if(!pv||sc.bg.enter||sc.bg.title||sc.bg.ending)return null;const a=pv.bg,b=sc.bg;
 return a.type==='stick'&&b.type==='stick'&&!a.legacy&&!a.title&&!a.ending&&(a.place||'park')===(b.place||'park')&&(a.bgMedia||'')===(b.bgMedia||'')&&(!pv.trans||pv.trans.type==='none')?pv:null}
/* the framing a cartoon scene has at time lt (the same rules stickDraw uses) */
function stCamFor(sc,lt,W,H){const b=sc.bg,port=H>W*1.2,gy=H*(port?.84:.88),cast=b.cast||[],n=cast.length,stick=(P.chars||[]).every(c=>(c.look||'cute')==='stick'),
 FH=stick?Math.min(H*(port?.44:.6),W*.5):Math.min(H*(port?.5:.62),W*(n>=4?.47:n===3?.56:.66)),BL=stBlocking().get(sc)||null,xs=cast.map((c,i)=>W*(BL&&BL[c.id]?BL[c.id][1]:stSpot(n,i))),sp=cast.findIndex(c=>c.id===b.who),shot=stShot(sc);
 if(!port&&sp>=0&&BL&&BL[cast[sp].id]){const[fr,to]=BL[cast[sp].id];xs[sp]=W*drMix(fr,to,Math.min(1,lt/1.2))}
 let z=1+.03*Math.min(1,lt/Math.max(1,sc.dur)),fx=W/2,fy=H/2;if(shot==='close'&&sp>=0){z=(port?1.6:1.3)+.06*Math.min(1,lt/Math.max(1,sc.dur));fx=xs[sp];fy=gy-FH*.62}
 fx=Math.min(W-W/(2*z),Math.max(W/(2*z),fx));fy=Math.min(H-H/(2*z),Math.max(H/(2*z),fy));return{z,fx,fy}}
const ST_GLIDE=.9;
function stCamGlide(sc,lt,W,H,cam){const pv=stPrevLink(sc);if(!pv||lt>=ST_GLIDE)return cam;const c0=stCamFor(pv,pv.dur,W,H),c1=stCamFor(sc,0,W,H);
 /* only when the framing really changes (wide ↔ close, another speaker), not for the slow push within a line */
 if(Math.abs(c0.z-c1.z)<.08&&Math.abs(c0.fx-c1.fx)<W*.03&&Math.abs(c0.fy-c1.fy)<H*.03)return cam;const k=ease(clamp(lt/ST_GLIDE)); /* ease in and out, like a camera operator */
 return{z:c0.z+(cam.z-c0.z)*k,fx:c0.fx+(cam.fx-c0.fx)*k,fy:c0.fy+(cam.fy-c0.fy)*k}}
/* the pose a character ended the previous line in (null when the shot is not continuous) */
function stPrevAct(sc,id){const pv=stPrevLink(sc);if(!pv)return null;const c=(pv.bg.cast||[]).find(x=>x.id===id);if(!c)return null;let a=c.act&&c.act!=='auto'?c.act:pv.bg.who===id?'talk':'idle';
 return a==='walk'||a==='run'?(pv.bg.who===id?'talk':'idle'):a}
function stPrevPose(sc,id,fdir){const a=stPrevAct(sc,id),pv=stPrevLink(sc);return a?stPose(a,pv.dur,fdir):null}

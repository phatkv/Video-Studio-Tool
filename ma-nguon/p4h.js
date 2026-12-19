/* ===== Character animation: purposeful moves inside a scene and listener reactions =====
   Moves come from a tag in a spoken line or from a stage-direction line:
     Lan: Chờ mình với! [chạy tới Nam]        (Lan chạy tới chỗ Nam)
     Bi: Thôi mình về đây. [đi ra]            (Bi bỏ đi)
     Mai: Chào cả nhà! [vào từ trái]          (Mai bước vào)
   The mover walks or runs there, then stays put for the following lines. Listeners react to what is said. */
const ST_MV_TO=/^(đi|chạy|bước|tiến|lại|walk|run|go)\s*(tới|đến|lại gần|về phía|sang|to|over to|towards?)\s+(?:chỗ\s+|bên\s+|cạnh\s+|gần\s+)?(.+)$/i;
const ST_MV_OUT=/^((đi|chạy|bước)\s*ra(\s*ngoài)?|bỏ đi|ra về|đi mất|chạy mất|đi về|exit|leaves?|walks? (out|away)|runs? (out|away))$/i;
const ST_MV_IN=/^((đi|chạy|bước)\s*vào|vào|xuất hiện|enters?|comes? in|walks? in|runs? in)(\s+(từ|from)\s+(bên\s+)?(trái|phải|left|right))?$/i;
/* one move phrase ("chạy tới Nam", "đi ra", "vào từ trái") → {kind:'to'|'out'|'in', to?, run, side?} or null */
function stMoveOf(phrase,chars){const t=String(phrase).trim().replace(/[.!,]+$/,''),run=/chạy|run/i.test(t);let m=t.match(ST_MV_TO);
 if(m){const n=clFold(m[3]),c=chars.find(c=>clFold(c.name)===n)||chars.find(c=>n.startsWith(clFold(c.name)));return c?{kind:'to',to:c.id,run}:null}
 if(ST_MV_OUT.test(t))return{kind:'out',run};m=t.match(ST_MV_IN);if(m){const s=m[6]||'';return{kind:'in',run,side:/trái|left/i.test(s)?'l':/phải|right/i.test(s)?'r':''}}return null}
/* moves of one script line: tags apply to the speaker, a direction line moves the characters it names ("Lan chạy tới chỗ Nam") */
function stLineMoves(ln,chars,who){const out={};
 if(ln.kind==='say'){String(ln.raw||'').replace(/\[([^\]]+)\]/g,(_,x)=>{const mv=stMoveOf(x,chars);if(mv&&who&&mv.to!==who)out[who]=mv;return''});return out}
 const txt=String(ln.raw||ln.text||'').replace(/^\(|\)$/g,'');
 for(const c of chars){const re=new RegExp('(?:^|[\\s,;])'+c.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s+(.+?)(?=$|[,;.]|\\s+(?:và|rồi|còn|and|then)\\s)','iu'),m=txt.match(re);if(!m)continue;const mv=stMoveOf(m[1],chars);if(mv&&mv.to!==c.id)out[c.id]=mv}
 return out}
/* a move makes the mover walk or run; after arriving they idle (or talk, if speaking) */
const stMoveAct=mv=>mv.run?'run':'walk';
/* where a move ends (0..1 of the width, off-stage below 0 or above 1), given where everyone else stands this scene */
function stMoveTo(mv,from,to,tos,self){if(mv.kind==='out')return from<.5?-.2:1.2;if(mv.kind==='in')return to;
 const tx=tos[mv.to];if(tx==null||stOff(tx))return to;const side=Math.sign(from-tx)||-1,
  room=x=>Math.min(1,...Object.entries(tos).filter(([id,v])=>id!==self&&id!==mv.to&&!stOff(v)).map(([,v])=>Math.abs(v-x)));
 /* stand a little over a fifth of the frame beside the target, on the side you come from, else the other side; null = no room */
 for(const d of[side,-side]){const x=tx+d*.22;if(x>=.08&&x<=.92&&room(x)>=.22)return Math.round(x*100)/100}return null}
/* no room beside the target: the line-up re-spaces with the mover next to the target, the others step aside to make room */
function stMakeRoom(m,next,ids,self,target,from){const order=ids.filter(id=>id!==self&&m[id]&&!stOff(m[id][1])).sort((a,b)=>m[a][1]-m[b][1]),k=order.indexOf(target);if(k<0)return;
 order.splice(from<m[target][1]?k:k+1,0,self);order.forEach((id,n)=>{const x=stSpot(order.length,n);m[id][1]=x;next[id]=x})}
const stOff=x=>x<0||x>1;

/* ---------- listeners react to the line being said ---------- */
const ST_REACT={laugh:'laugh',cheer:'clap',clap:'clap',surprise:'surprise',sad:'sad',scared:'scared',angry:'surprise',facepalm:'shrug',wave:'wave',bow:'nod',nod:'nod',dance:'clap',jump:'surprise'};
/* how the people listening react to a scene's line ('' = keep listening), and from when (seconds into the scene) */
function stReactOf(sc){const txt=String(sc.script||'').trim();if(!txt||!sc.bg.who)return null;let a=ST_REACT[stAct(txt)]||'';/* a question is asked with open palms ('talk'), no thinking pose halfway through */if(!a)return null;
 const i=P.scenes.indexOf(sc),sw=i>=0?speechWin(i,TL()):null,t0=sw?sw.t0+(sw.t1-sw.t0)*(a==='wave'?.15:.55):sc.dur*.45;return{act:a,t0}}
/* characters whose first appearance is an entrance ("[vào]", "(Mai bước vào)") wait off stage, on the side they enter from,
   in every scene before it, as long as they do nothing earlier. Returns Map(scene → {id: off-stage x}). */
function stWaitOffstage(){const st=P.scenes.filter(s=>s.bg.type==='stick'&&!s.bg.legacy),first={},busy={};
 st.forEach((s,k)=>{for(const c of s.bg.cast||[]){if(c.mv&&c.mv.kind==='in'&&first[c.id]==null&&busy[c.id]==null)first[c.id]={k,side:c.mv.side};if(c.id===s.bg.who||c.mv&&c.mv.kind!=='in'||c.act&&!['auto','idle','talk'].includes(c.act))if(busy[c.id]==null)busy[c.id]=k}});
 const out=new Map();st.forEach((s,k)=>{const m={};for(const id in first){const f=first[id];if(k<f.k&&!(busy[id]<f.k))m[id]=f.side==='r'?1.2:-.2}out.set(s,m)});return out}
/* the emptiest place on stage for someone walking on (0.1..0.9): about a third of the frame from the nearest person at most, so they join the group, nearer the centre on ties */
function stFreeSpot(tos,self,side){const others=Object.entries(tos).filter(([id,v])=>id!==self&&!stOff(v)).map(([,v])=>v);if(!others.length)return .5;let best=.5,bs=-1;
 for(let k=10;k<=90;k++){const x=k/100,sc=Math.min(.28,...others.map(v=>Math.abs(v-x)))-Math.abs(x-.5)/1000;if(sc>bs){bs=sc;best=x}}return best}

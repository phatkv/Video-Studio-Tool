
/* ---------- 3D characters (three.js) ----------
   A character whose look is '3d' is drawn from a rigged glTF model instead of the 2D chibi: everything else about the
   cartoon stays the same (who stands where, walking, camera, bubbles, places). Each character is rendered alone into a
   small transparent frame by one shared WebGL renderer and pasted at its spot, so order, shadows and zoom work as for
   2D characters.
   Models: the built-in ones (ST3_BUILTIN, embedded so they work offline) or a .glb you import for a character
   (ch.model3d = a media id, saved with the project). Animations are found by name, whatever the model calls them
   ("Walk", "HumanArmature|Man_Walk", "Rabbit_Run"…); faces use the model's shape keys when it has them (sad / angry /
   surprised, and a mouth-open key for speech). Each model is measured once so every character stands at its height. */
const ST3={ready:null,R:null,scene:null,cam:null,pool:{},models:{},loading:{}};
const ST3_BUILTIN={robot:{label:'Robot',embed:'robot-expressive.glb',tint:{Main:'color'}}};
/* the people pack (Quaternius, CC0): shirt and trousers take the character's colours */
for(const[k,l]of[['casualM','Anh / bố (áo thun)'],['casualF','Chị / mẹ (áo thun)'],['casual2M','Bé trai / anh (áo khoác)'],['casual2F','Bé gái / chị (áo khoác)'],['casual3F','Cô gái (váy)'],['suitM','Bố đi làm (vest)'],['suitF','Mẹ đi làm (công sở)'],
 ['oldM','Ông'],['oldF','Bà'],['docF','Cô bác sĩ / y tá'],['chefM','Chú đầu bếp'],['workerM','Chú công nhân'],['pug','Cún Pug']])ST3_BUILTIN[k]={label:l,embed:'3d-'+k+'.glb',tint:{Shirt:'color',Pants:'pants',Skin:'skin',Hair:'hairCol'},pack:1};
/* the animal pack (Quaternius, CC0): own colours, own size next to the people, standing a little sideways */
for(const[k,l,h]of[['shiba','Chó Shiba',.5],['husky','Chó Husky',.55],['fox','Cáo',.45],['horse','Ngựa',1],['cow','Bò sữa',.78]])ST3_BUILTIN[k]={label:l,embed:'3d-'+k+'.glb',pack:1,h,side:.85};
/* a fitting model for a character when none is chosen: by kind, age and gender */
function st3Auto(ch){const sp=ch.species||'',g=ch.gender,a=ch.age||(ch.adult?'adult':'kid');if(sp==='dog')return 'shiba';if(sp==='fox')return 'fox';if(sp)return 'robot';
 if(a==='elder')return g==='f'?'oldF':'oldM';if(a==='adult')return ch.acc==='tie'?'suitM':g==='f'?'casualF':'casualM';return g==='f'?'casual2F':'casual2M'}
/* children are drawn from the grown-up models, a little smaller */
const st3Kid=ch=>{const a=ch.age||(ch.adult?'adult':'kid');return a==='elder'||a==='adult'||ch.species?1:a==='teen'?.92:a==='baby'||a==='toddler'?.62:.78};
/* gesture → names an animation may have, in order of preference */
const ST3_WANT={idle:['idle','stand','breath'],talk:['talk','idle','stand'],wave:['wave','hello','greet','victory'],walk:['walk(?!.*jump)','walking'],stroll:['walk(?!.*jump)'],run:['run','sprint','gallop(?!_jump)','trot'],
 jump:['gallop_jump','jump(?!.*walk)','hop','jump'],cheer:['thumb','cheer','victory','celebrat','clap','yes','jump'],clap:['clap','thumb','cheer'],dance:['dance','victory'],nod:['yes','nod'],bow:['bow','yes','nod','pickup'],
 shrug:['no\\b','shake','shrug','defeat'],scared:['no\\b','scare','fear','recievehit','receivehit'],facepalm:['no\\b','defeat'],laugh:['laugh','victory','jump','yes'],sit:['sit'],sleep:['sleep','lie','idle'],point:['point','wave'],
 sad:['sad','cry','defeat','headlow','idle'],angry:['angry','punch','attack','idle'],surprise:['surpris','recievehit','receivehit','hitreact','idle'],think:['think','idle'],eat:['eat','idle']};ST3_WANT.scared.push('hitreact');ST3_WANT.cheer.push('gallop_jump');
const ST3_FACE={sad:'sad',angry:'angry',surprise:'surpris',scared:'surpris',facepalm:'sad',shrug:'sad'};
function st3Setup(){if(ST3.R)return;const{THREE}=THREE3,c=document.createElement('canvas');ST3.R=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:true});
 ST3.R.setClearColor(0x000000,0);ST3.R.outputColorSpace=THREE.SRGBColorSpace;ST3.R.toneMapping=THREE.ACESFilmicToneMapping;ST3.R.toneMappingExposure=1.05;
 const s=ST3.scene=new THREE.Scene();s.add(new THREE.HemisphereLight('#ffffff','#9db4d0',1.7));const sun=new THREE.DirectionalLight('#fff2dc',2.2);sun.position.set(-3,6,8);s.add(sun);const rim=new THREE.DirectionalLight('#cfe4ff',.9);rim.position.set(4,3,-5);s.add(rim);
 ST3.cam=new THREE.OrthographicCamera(-1,1,1,0,-50,50);ST3.cam.position.set(0,0,10)}
const st3Lib=()=>ST3.lib||(ST3.lib=loadScript(new URL('vendor/three-bundle.js',document.baseURI).href));
/* which model a character uses */
const st3Key=ch=>{if(ch.model3d&&MEDIA[ch.model3d])return 'm:'+ch.model3d;const b=ST3_BUILTIN[ch.model3dB]?ch.model3dB:st3Auto(ch);return 'b:'+(ST3.failed&&ST3.failed['b:'+b]?'robot':b)};
/* load + measure a model once: its scene, clips by name, height, the material to tint */
function st3Load(key){if(ST3.models[key])return Promise.resolve(ST3.models[key]);return ST3.loading[key]||(ST3.loading[key]=(async()=>{await st3Lib();
 const b=key.startsWith('b:')?ST3_BUILTIN[key.slice(2)]:null,buf=b?(await embedBuf(b.embed)).slice(0):await MEDIA[key.slice(2)].file.arrayBuffer(),g=await new THREE3.GLTFLoader().parseAsync(buf,'');
 const{THREE}=THREE3,box=new THREE.Box3().setFromObject(g.scene),size=box.getSize(new THREE.Vector3());
 /* matte, not metal: glTF materials default to fully metallic, which renders black without reflections around */
 g.scene.traverse(o=>{if(o.isMesh)for(const m of[].concat(o.material)){if(m&&'metalness'in m){m.metalness=Math.min(m.metalness,.05);m.roughness=Math.max(m.roughness??1,.6)}}});
 ST3.models[key]={g,H:size.y||1,y0:box.min.y,bb:[box.min.x,box.max.x,box.min.z,box.max.z],tint:b&&b.tint||null,h:b&&b.h||0,side:b&&b.side||0,clips:g.animations.map(a=>({a,n:a.name.toLowerCase().replace(/^.*[|:]/,'')}))};dirty=true;if(document.querySelector('#stu-stage'))stuStage();return ST3.models[key]})().catch(e=>{console.warn('3D model',key,e);delete ST3.loading[key];(ST3.failed=ST3.failed||{})[key]=1;dirty=true;throw e}))}
function st3Ready(){const keys=new Set(['b:robot',...(P.chars||[]).filter(c=>c.look==='3d').map(st3Key)]);return Promise.all([...keys].map(k=>st3Load(k).catch(()=>null)))}
function st3Clip(M,act){for(const w of ST3_WANT[act]||['idle']){const re=new RegExp(w,'i'),c=M.clips.find(x=>re.test(x.n));if(c)return c.a.name}const i=M.clips.find(x=>/idle|stand/.test(x.n))||M.clips[0];return i?i.a.name:''}
/* one model instance per character: its own skeleton, animation mixer and tinted body material */
function st3Inst(ch,key,M){const id=ch.id+'|'+key;if(ST3.pool[id])return ST3.pool[id];const{THREE,SkeletonUtils}=THREE3,root=SkeletonUtils.clone(M.g.scene),mixer=new THREE.AnimationMixer(root),acts={},faces=[],tint=[];
 for(const c of M.g.animations){acts[c.name]=mixer.clipAction(c);if(/sit/i.test(c.name)&&c.duration<1){acts[c.name].setLoop(THREE.LoopOnce);acts[c.name].clampWhenFinished=true}}
 root.traverse(o=>{if(o.isMesh){const mm=Array.isArray(o.material)?o.material:[o.material];o.material=mm.map(m=>{const f=M.tint&&m&&M.tint[m.name];if(!f)return m;const c=m.clone();tint.push([c,f]);return c});if(o.material.length===1)o.material=o.material[0];if(o.morphTargetDictionary)faces.push(o)}});
 return ST3.pool[id]={root,mixer,acts,faces,tint,M}}
function st3Draw(x,o){const{cx,gy,H,pose:p,ch,mk}=o,key=st3Key(ch),M=ST3.models[key];if(!M||!window.THREE3){st3Load(key).catch(()=>{});return stCute(x,{...o,ch:{...ch,look:'cute'}})}st3Setup();
 const I=st3Inst(ch,key,M),want=st3Clip(M,o.act),from=st3Clip(M,o.prev3||'idle'),k3=o.k3==null?1:Math.max(0,Math.min(1,o.k3)),w=k3*k3*(3-2*k3);
 /* animation: the gesture's clip at this moment, blended in from the line before (deterministic, so export frames match the preview) */
 for(const[n,a]of Object.entries(I.acts)){const wt=n===want?(from===want?1:w):n===from?1-w:0;if(wt>0){a.enabled=true;a.setEffectiveWeight(wt);if(!a.isRunning())a.play()}else a.stop()}I.mixer.setTime(Math.max(0,o.t||0));
 /* face: mood, and the mouth opening with the voice (a mouth key, else the robot's "Surprised" face) */
 const mood=ST3_FACE[o.act]||'';for(const m of I.faces){const d=m.morphTargetDictionary,inf=m.morphTargetInfluences;let mouth=null;for(const k in d){inf[d[k]]=0;if(/jaw.?open|mouth.?open|^aa$|v_aa/i.test(k))mouth=k}
  if(mood)for(const k in d)if(k.toLowerCase().startsWith(mood))inf[d[k]]=.85;if(mk){const mk2=mouth||Object.keys(d).find(k=>/^surpris/i.test(k));if(mk2)inf[d[mk2]]=Math.max(inf[d[mk2]],Math.min(1,mk*(mouth?1:.9)))}}
 for(const[m,f]of I.tint){const c=ch[f];if(c)m.color.set(c)}
 /* size and turn: feet on the ground at cx, as tall as the 2D character would be, turned 3/4 with the pose */
 const mh=H*(M.h||.88*st3Kid(ch)),k=mh/M.H;
 I.root.scale.setScalar(k);I.root.rotation.y=(p&&p.yaw||0)*1.25+(ch.model3dTurn||0)*Math.PI+(M.side?M.side*(o.want<0?-1:1):0); /* four-legged animals stand side-on, facing the way they look */I.root.position.set(0,-M.y0*k,0);ST3.scene.add(I.root);
 /* the model's real width at this turn: long animals (horse, cow) need a wider drawing area, else they are cut off */
 let ext=null;if(M.bb){const[a0,a1,z0,z1]=M.bb,ry=I.root.rotation.y,c=Math.cos(ry),s=Math.sin(ry),xs=[];for(const X of[a0,a1])for(const Z of[z0,z1])xs.push(X*c+Z*s);ext=[Math.min(...xs)*k,Math.max(...xs)*k]}
 const bw=Math.max(H*1.25,ext?2*Math.max(-ext[0],ext[1])*1.1:0),bh=Math.max(H*1.22,mh*1.12),sc=Math.min(2.4,Math.max(.25,Math.abs(x.getTransform().a))),pw=Math.min(1600,Math.max(96,Math.round(bw*sc/32)*32)),ph=Math.round(pw*bh/bw);
 const cam=ST3.cam;cam.left=-bw/2;cam.right=bw/2;cam.top=bh;cam.bottom=0;cam.near=-bh*6;cam.far=bh*6;cam.updateProjectionMatrix();if(ST3.R.domElement.width!==pw||ST3.R.domElement.height!==ph)ST3.R.setSize(pw,ph,false);
 ST3.R.render(ST3.scene,cam);ST3.scene.remove(I.root);
 const lift=p&&p.jump&&!/jump/i.test(want)?p.jump*H:0;x.drawImage(ST3.R.domElement,cx-bw/2,gy-bh-lift,bw,bh);const top=gy-H*(M.h||.88*st3Kid(ch))-lift;
 /* khung thật của mô hình (để viền, bấm chọn, kéo, đổi cỡ): bề ngang theo hộp bao của mô hình khi đang xoay */
 let box=null;if(ext){const pad=H*.03,px=H*.06;box={x0:cx+ext[0]-px,x1:cx+ext[1]+px,y0:top-pad,y1:gy-lift+pad}}
 return{head:[cx,top],r:H*.13,box}}
/* importing a .glb for a character: kept in the project like pictures and sounds */
async function loadModel3D(file,fixedId){const id=fixedId||uid();MEDIA[id]={kind:'model',name:file.name,file,w:0};return id}
function st3Options(ch){const cur=ch.model3d&&MEDIA[ch.model3d]?'m:'+ch.model3d:ch.model3dB?'b:'+ch.model3dB:'';return [['','Tự chọn theo nhân vật ('+(ST3_BUILTIN[st3Auto(ch)]||{label:''}).label+')'],...Object.entries(ST3_BUILTIN).map(([k,v])=>['b:'+k,v.label]),...(ch.model3d&&MEDIA[ch.model3d]?[['m:'+ch.model3d,'📦 '+MEDIA[ch.model3d].name]]:[])].map(([v,l])=>`<option value="${esc(v)}"${v===cur?' selected':''}>${esc(l)}</option>`).join('')}

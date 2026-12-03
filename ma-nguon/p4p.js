
/* ---------- 3D characters (three.js) ----------
   A character whose look is '3d' is drawn from a rigged glTF model instead of the 2D chibi: everything else about the
   cartoon stays the same (who stands where, walking, camera, bubbles, places). Each character is rendered alone into a
   small transparent frame by one shared WebGL renderer and pasted at its spot, so order, shadows and zoom work as for
   2D characters. The gesture picks the model's animation (walk → Walking, wave → Wave, nod → Yes…), the mood sets
   its face (sad / angry / surprised), the mouth opens with the voice, the body turns with the 3/4 turn, and each
   character gets its own colour. The sample model is RobotExpressive (CC0); loading three.js and the model happens
   the first time a 3D character is drawn, and before export. */
const ST3={ready:null,gltf:null,R:null,scene:null,cam:null,pool:{},H:4.6};
const ST3_CLIP={idle:'Idle',talk:'Idle',wave:'Wave',walk:'Walking',stroll:'Walking',run:'Running',jump:'Jump',cheer:'ThumbsUp',dance:'Dance',clap:'ThumbsUp',nod:'Yes',bow:'Yes',
 think:'Idle',point:'Wave',sad:'Idle',angry:'Idle',shrug:'No',surprise:'Idle',scared:'No',facepalm:'No',laugh:'Jump',sleep:'Idle',sit:'Sitting'};
const ST3_FACE={sad:'Sad',angry:'Angry',surprise:'Surprised',scared:'Surprised',facepalm:'Sad',shrug:'Sad'};
function st3Ready(){if(ST3.gltf)return Promise.resolve();return ST3.ready||(ST3.ready=(async()=>{await loadScript(new URL('vendor/three-bundle.js',document.baseURI).href);
 const buf=await embedBuf('robot-expressive.glb');ST3.gltf=await new THREE3.GLTFLoader().parseAsync(buf.slice(0),'');dirty=true})().catch(e=>{console.warn('3D:',e);ST3.ready=null;throw e}))}
function st3Setup(){if(ST3.R)return;const{THREE}=THREE3,c=document.createElement('canvas');ST3.R=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:true});
 ST3.R.setClearColor(0x000000,0);ST3.R.outputColorSpace=THREE.SRGBColorSpace;ST3.R.toneMapping=THREE.ACESFilmicToneMapping;ST3.R.toneMappingExposure=1.05;
 const s=ST3.scene=new THREE.Scene();s.add(new THREE.HemisphereLight('#ffffff','#9db4d0',1.7));const sun=new THREE.DirectionalLight('#fff2dc',2.2);sun.position.set(-3,6,8);s.add(sun);const rim=new THREE.DirectionalLight('#cfe4ff',.9);rim.position.set(4,3,-5);s.add(rim);
 ST3.cam=new THREE.OrthographicCamera(-1,1,1,0,-50,50);ST3.cam.position.set(0,0,10)}
/* one model instance per character: its own skeleton, animation mixer and tinted body material */
function st3Inst(id){if(ST3.pool[id])return ST3.pool[id];const{THREE,SkeletonUtils}=THREE3,root=SkeletonUtils.clone(ST3.gltf.scene),mixer=new THREE.AnimationMixer(root),acts={},faces=[],tint=[];
 for(const c of ST3.gltf.animations)acts[c.name]=mixer.clipAction(c);if(acts.Sitting){acts.Sitting.setLoop(THREE.LoopOnce);acts.Sitting.clampWhenFinished=true}
 root.traverse(o=>{if(o.isMesh){if(o.material&&o.material.name==='Main'){o.material=o.material.clone();tint.push(o.material)}if(o.morphTargetDictionary)faces.push(o)}});
 return ST3.pool[id]={root,mixer,acts,faces,tint,cur:''}}
function st3Draw(x,o){const{cx,gy,H,pose:p,ch,mk}=o;if(!ST3.gltf){st3Ready().catch(()=>{});return stCute(x,{...o,ch:{...ch,look:'cute'}})}st3Setup();
 const{THREE}=THREE3,I=st3Inst(ch.id),want=ST3_CLIP[o.act]||'Idle';
 /* animation: the gesture's clip at this moment (deterministic, so export frames match the preview) */
 /* blend in from the clip of the line before / standing, over the same short time the 2D characters use */
 const from=ST3_CLIP[o.prev3]||'Idle',k3=o.k3==null?1:Math.max(0,Math.min(1,o.k3)),w=k3*k3*(3-2*k3);
 for(const[n,a]of Object.entries(I.acts)){const wt=n===want?(from===want?1:w):n===from?1-w:0;if(wt>0){a.enabled=true;a.setEffectiveWeight(wt);if(!a.isRunning())a.play()}else a.stop()}I.mixer.setTime(Math.max(0,o.t||0));
 /* face: mood, and the mouth opening with the voice (the "Surprised" face opens the mouth) */
 const mood=ST3_FACE[o.act]||'';for(const m of I.faces){const d=m.morphTargetDictionary,inf=m.morphTargetInfluences;for(const k in d)inf[d[k]]=0;if(mood&&d[mood]!=null)inf[d[mood]]=.85;if(mk&&d.Surprised!=null)inf[d.Surprised]=Math.max(inf[d.Surprised],Math.min(1,mk*.9))}
 for(const m of I.tint)m.color.set(ch.color||'#ca9337');
 /* size and turn: feet on the ground at cx, as tall as the 2D character would be, turned 3/4 with the pose */
 const k=H*.88/ST3.H,bw=H*1.25,bh=H*1.22,sc=Math.min(2.4,Math.max(.25,Math.abs(x.getTransform().a))),pw=Math.min(1600,Math.max(96,Math.round(bw*sc/32)*32)),ph=Math.round(pw*bh/bw);
 I.root.scale.setScalar(k);I.root.rotation.y=(p&&p.yaw||0)*1.25;I.root.position.set(0,0,0);ST3.scene.add(I.root);
 const cam=ST3.cam;cam.left=-bw/2;cam.right=bw/2;cam.top=bh;cam.bottom=0;cam.near=-bh*6;cam.far=bh*6;cam.updateProjectionMatrix();/* depth range as big as the model (the model is in pixel units) */if(ST3.R.domElement.width!==pw||ST3.R.domElement.height!==ph)ST3.R.setSize(pw,ph,false);
 ST3.R.render(ST3.scene,cam);ST3.scene.remove(I.root);
 const lift=p&&p.jump&&ST3_CLIP[o.act]!=='Jump'?p.jump*H:0;x.drawImage(ST3.R.domElement,cx-bw/2,gy-bh-lift,bw,bh);return{head:[cx,gy-H*.88-lift],r:H*.13}}

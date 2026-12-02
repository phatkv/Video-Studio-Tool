
/* ===== Drawing video: an offline "artist" redraws a photo stroke by stroke.
   The photo is analysed once (subject mask, depth, face box), turned into a list of strokes for a style
   (construction lines, outline, details, hatching, then a blended tone or colour wash), and a scene with
   bg.type 'sketch' replays those strokes over time with a moving pencil and the reference photo in a corner. ===== */
const DR_STYLES=[['pencil','Chì chân dung','Nét chì xám, gạch bóng chéo như tranh hoạ sĩ'],['caricature','Biếm hoạ đầu to','Đầu phóng to, người thu nhỏ, gạch bóng dày'],['ink','Bút mực','Bút kim đen, gạch chéo, không tô xám'],
 ['ballpoint','Bút bi xanh','Nét bút bi xanh, gạch mảnh'],['charcoal','Chì than','Nét than đậm, miết bóng mềm'],['cpencil','Chì màu','Gạch màu lấy từ ảnh, viền nâu'],['comic','Truyện tranh','Viền đậm, đổ bóng đen, tô màu phẳng'],
 ['chibi','Chibi đầu siêu to','Đầu thật to, người tí hon, má hồng, màu pastel'],['sticker','Sticker viền trắng','Như hình dán: viền trắng dày, nền màu chấm bi'],['popart','Pop-art','Chấm tram màu, viền đậm, nền tia sáng'],['doodle','Chì + vẽ nghịch','Chì chân dung kèm sao, tim, lấp lánh, chữ quanh người'],
 ['line','Nét đơn tối giản','Chỉ nét viền, sạch và hiện đại'],['sanguine','Phấn nâu đỏ','Phấn sanguine trên giấy kem'],['water','Màu nước + chì','Phác chì rồi loang màu nước']];
const DR_BY=Object.fromEntries(DR_STYLES.map(s=>[s[0],s]));
const DEG=Math.PI/180;
/* hatch layer: [angle, spacing, tone threshold, alpha, offset] */
const DR_H=(k=1)=>[[-60*DEG,9*k,.8,.32,0],[-18*DEG,9*k,.55,.32,0],[-60*DEG,9*k,.33,.38,.5],[48*DEG,5*k,.17,.42,0]];
const DR_CFG={
 pencil:{ink:[48,48,54],paper:'#f3f2ef',ol:[2,.72,2],dt:[1.3,.58],hw:1.15,hatch:DR_H(),tone:.16,cons:1,grain:.55,tool:'pencil'},
 caricature:{ink:[34,34,40],paper:'#f6f5f2',ol:[2.7,.92,2],dt:[1.6,.8],hw:1.2,hatch:DR_H(.72).map(h=>[h[0],h[1],h[2]+.06,.46,h[4]]),tone:.24,cons:1,grain:.5,tool:'pencil',warp:'cari',dense:1},
 ink:{ink:[14,14,20],paper:'#f7f6f2',ol:[2.2,.95,1],dt:[1.35,.9],hw:.95,hatch:DR_H(1.05).map(h=>[h[0],h[1],h[2],.85,h[4]]),tone:0,cons:0,grain:.1,tool:'pen'},
 ballpoint:{ink:[28,52,150],paper:'#f6f5f0',ol:[1.7,.85,2],dt:[1.15,.7],hw:.95,hatch:DR_H(.95).map(h=>[h[0],h[1],h[2],.5,h[4]]),tone:.1,cons:0,grain:.2,tool:'pen'},
 charcoal:{ink:[22,22,24],paper:'#ecebe6',ol:[3.4,.8,2],dt:[2.1,.6],hw:2.4,hatch:DR_H(1.35).slice(0,3).map(h=>[h[0],h[1],h[2],.36,h[4]]),tone:.36,cons:1,grain:.95,tool:'charcoal'},
 cpencil:{ink:[78,54,40],paper:'#f5f2ea',ol:[1.7,.7,1],dt:[1.2,.5],hw:1.5,hatch:DR_H(.9).map(h=>[h[0],h[1],h[2],.55,h[4]]),color:1,tone:.35,wash:'soft',cons:1,grain:.6,tool:'pencil'},
 comic:{dense:1,ink:[10,10,12],paper:'#fbfaf7',ol:[4.2,1,2],dt:[2,.95],hw:4.5,hatch:[[-45*DEG,3.2,.12,1,0]],smooth:1,tone:0,wash:'flat',cons:0,grain:0,tool:'pen'},
 chibi:{ink:[40,30,32],paper:'#fbfaf7',ol:[3.6,1,2],dt:[1.9,.92],hw:1.1,hatch:DR_H(.85).slice(0,3).map(h=>[h[0],h[1],h[2],.42,h[4]]),smooth:1,tone:0,wash:'pastel',cons:0,grain:.1,tool:'pen',warp:'chibi',blush:1,dense:1,bgCol:'#ffd9e3'},
 sticker:{ink:[16,16,20],paper:'#fbfaf7',ol:[3.6,1,2],dt:[1.8,.92],hw:1.1,hatch:[...DR_H(.85).slice(0,3).map(h=>[h[0],h[1],h[2],.55,h[4]]),[-45*DEG,3,.1,1,0]],smooth:1,tone:0,wash:'flat',under:'sticker',cons:0,grain:.05,tool:'pen',warp:'cari',dense:1,bgCol:'#ffc21a'},
 popart:{ink:[12,12,16],paper:'#fbfaf7',ol:[4,1,2],dt:[2,.95],hw:1.2,hatch:DR_H(.9).slice(0,2).map(h=>[h[0],h[1],h[2]-.1,.6,h[4]]),smooth:1,tone:0,wash:'halftone',under:'sticker',cons:0,grain:0,tool:'pen',dense:1,bgCol:'#ff4f8b'},
 doodle:{ink:[34,34,40],paper:'#fbfaf7',ol:[2.6,.9,2],dt:[1.55,.78],hw:1.2,hatch:DR_H(.75).map(h=>[h[0],h[1],h[2]+.05,.44,h[4]]),tone:.2,cons:1,grain:.5,tool:'pencil',warp:'cari',deco:1,dense:1},
 line:{ink:[20,20,26],paper:'#f7f7f5',ol:[2.3,.9,1],dt:[1.6,.85],hw:0,hatch:[],smooth:1,tone:0,cons:0,grain:.05,tool:'pen',few:1},
 sanguine:{ink:[152,62,42],paper:'#efe3cf',ol:[2.3,.75,2],dt:[1.5,.6],hw:1.6,hatch:DR_H(1.1).slice(0,3).map(h=>[h[0],h[1],h[2],.34,h[4]]),tone:.32,toneCol:[152,62,42],cons:1,grain:.8,tool:'charcoal'},
 water:{ink:[70,70,76],paper:'#f8f6f0',ol:[1.5,.5,1],dt:[1.1,.38],hw:0,hatch:[],tone:0,wash:'water',cons:1,grain:.3,tool:'brush'}};
const DR_PHASE={construct:.05,outline:.2,detail:.25,hatch:.38,tone:.12};

/* ---------- small pixel toolkit ---------- */
const drC=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
function drRng(seed){let a=(seed>>>0)||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function drBox(s,t,w,h,r,hz){const k=1/(2*r+1);if(hz){for(let y=0;y<h;y++){const o=y*w;let a=0;for(let x=-r;x<=r;x++)a+=s[o+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){t[o+x]=a*k;a+=s[o+Math.min(w-1,x+r+1)]-s[o+Math.max(0,x-r)]}}}
 else{for(let x=0;x<w;x++){let a=0;for(let y=-r;y<=r;y++)a+=s[Math.min(h-1,Math.max(0,y))*w+x];for(let y=0;y<h;y++){t[y*w+x]=a*k;a+=s[Math.min(h-1,y+r+1)*w+x]-s[Math.max(0,y-r)*w+x]}}}}
function drBlur(a,w,h,sig){if(sig<.4)return Float32Array.from(a);const r=Math.max(1,Math.round(Math.sqrt(sig*sig+.25)-.5));let s=Float32Array.from(a),t=new Float32Array(a.length);for(let p=0;p<3;p++){drBox(s,t,w,h,r,true);drBox(t,s,w,h,r,false)}return s}
function drNoise(w,h,s,seed){const gw=Math.ceil(w/s)+2,gh=Math.ceil(h/s)+2,g=new Float32Array(gw*gh),R=drRng(seed);for(let i=0;i<g.length;i++)g[i]=R();const o=new Float32Array(w*h);
 for(let y=0;y<h;y++){const fy=y/s,iy=fy|0,ty=fy-iy,sy=ty*ty*(3-2*ty);for(let x=0;x<w;x++){const fx=x/s,ix=fx|0,tx=fx-ix,sx=tx*tx*(3-2*tx),i=iy*gw+ix;o[y*w+x]=(g[i]*(1-sx)+g[i+1]*sx)*(1-sy)+(g[i+gw]*(1-sx)+g[i+gw+1]*sx)*sy}}return o}
function drSample(a,w,h,x,y){x=Math.min(w-1.001,Math.max(0,x));y=Math.min(h-1.001,Math.max(0,y));const ix=x|0,iy=y|0,tx=x-ix,ty=y-iy,i=iy*w+ix;return(a[i]*(1-tx)+a[i+1]*tx)*(1-ty)+(a[i+w]*(1-tx)+a[i+w+1]*tx)*ty}
function drPct(a,m,ps){const v=[];for(let i=0;i<a.length;i+=2)if(!m||m[i]>.3)v.push(a[i]);v.sort((x,y)=>x-y);return ps.map(p=>v.length?v[Math.min(v.length-1,Math.floor(p*v.length))]:0)}
const drMix=(a,b,t)=>a+(b-a)*t;

/* Canny edges: thin, connected lines. Thresholds are percentiles of edge strength inside the subject. */
function drCanny(l,w,h,sig,m,pHi,pLo,face,faceK){const b=drBlur(l,w,h,sig),n=w*h,mag=new Float32Array(n),dir=new Uint8Array(n);
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,gx=(b[i-w+1]+2*b[i+1]+b[i+w+1])-(b[i-w-1]+2*b[i-1]+b[i+w-1]),gy=(b[i+w-1]+2*b[i+w]+b[i+w+1])-(b[i-w-1]+2*b[i-w]+b[i-w+1]);mag[i]=Math.hypot(gx,gy);let a=Math.atan2(gy,gx);if(a<0)a+=Math.PI;dir[i]=Math.round(a/(Math.PI/4))%4}
 const nms=new Float32Array(n);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,v=mag[i],d=dir[i],o=d===0?1:d===1?w+1:d===2?w:w-1;if(v>=mag[i+o]&&v>=mag[i-o])nms[i]=v}
 const vals=[];for(let i=0;i<n;i+=1)if(nms[i]>0&&(!m||m[i]>.3))vals.push(nms[i]);vals.sort((a,c)=>a-c);const q=p=>vals.length?vals[Math.min(vals.length-1,Math.floor(p*vals.length))]:1e9,hi=q(pHi),lo=q(pLo);
 const inF=(x,y)=>face&&x>=face.x0&&x<=face.x1&&y>=face.y0&&y<=face.y1,E=new Uint8Array(n),st=[];
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(m&&m[i]<=.3)continue;const k=inF(x,y)?faceK:1;if(nms[i]>=hi*k){E[i]=2;st.push(i)}else if(nms[i]>=lo*k)E[i]=1}
 while(st.length){const i=st.pop();for(const o of[1,-1,w,-w,w+1,w-1,-w+1,-w-1]){const j=i+o;if(E[j]===1){E[j]=2;st.push(j)}}}for(let i=0;i<n;i++)E[i]=E[i]===2?1:0;return E}
/* follow thin pixel lines into polylines */
function drTrace(B,w,h,minLen){const seen=new Uint8Array(w*h),out=[],nb=[1,w,-1,-w,w+1,w-1,-w+1,-w-1],deg=i=>{let c=0;for(const o of nb)if(B[i+o])c++;return c};
 const walk=s=>{const pts=[];let c=s;for(;;){seen[c]=1;pts.push([c%w,(c/w)|0]);let nx=-1;for(const o of nb){const k=c+o;if(k>=0&&k<w*h&&B[k]&&!seen[k]&&Math.abs((k%w)-(c%w))<=1){nx=k;break}}if(nx<0)break;c=nx}return pts};
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(B[i]&&!seen[i]&&deg(i)===1){const p=walk(i);if(p.length>=minLen)out.push(p)}}
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(B[i]&&!seen[i]){const p=walk(i);if(p.length>=minLen)out.push(p)}}return out}
function drRdp(p,eps){if(p.length<3)return p;const keep=new Uint8Array(p.length);keep[0]=keep[p.length-1]=1;const st=[[0,p.length-1]];
 while(st.length){const[a,b]=st.pop();let md=0,mi=-1;const ax=p[a][0],ay=p[a][1],dx=p[b][0]-ax,dy=p[b][1]-ay,L=Math.hypot(dx,dy)||1;for(let i=a+1;i<b;i++){const d=Math.abs((p[i][0]-ax)*dy-(p[i][1]-ay)*dx)/L;if(d>md){md=d;mi=i}}if(md>eps){keep[mi]=1;st.push([a,mi],[mi,b])}}return p.filter((_,i)=>keep[i])}
function drChaikin(p){if(p.length<3)return p;const o=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}o.push(p[p.length-1]);return o}
const drLen=p=>{let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L};
function drChop(p,maxL){const out=[];let cur=[p[0]],L=0;for(let i=1;i<p.length;i++){const d=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);cur.push(p[i]);L+=d;if(L>=maxL&&i<p.length-1){out.push(cur);cur=[p[i]];L=0}}if(cur.length>1)out.push(cur);return out}
/* nearest-neighbour ordering so the pencil travels like a hand */
function drOrder(list,start){const out=[],left=list.slice();let cx=start[0],cy=start[1];while(left.length){let bi=0,bd=1e18,rev=false;for(let i=0;i<left.length;i++){const p=left[i].p,a=(p[0][0]-cx)**2+(p[0][1]-cy)**2,b=(p[p.length-1][0]-cx)**2+(p[p.length-1][1]-cy)**2;if(a<bd){bd=a;bi=i;rev=false}if(b<bd){bd=b;bi=i;rev=true}}
 const s=left.splice(bi,1)[0];if(rev)s.p=s.p.slice().reverse();out.push(s);const e=s.p[s.p.length-1];cx=e[0];cy=e[1]}return out}

/* ---------- face box (tiny MIT model, ships with the camera pack) ---------- */
async function drFace(src,w,h){try{const c=drC(320,240),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0,320,240);const d=x.getImageData(0,0,320,240).data,N=76800,t=new Float32Array(3*N);
 for(let i=0;i<N;i++){t[i]=(d[i*4]-127)/128;t[N+i]=(d[i*4+1]-127)/128;t[2*N+i]=(d[i*4+2]-127)/128}const sc=await aiRun('face',{$0:{data:t.slice(),dims:[1,3,240,320]}}),bx=await aiExec('face',{$0:{data:t,dims:[1,3,240,320]}},'boxes');
 let best=0,bi=-1;for(let i=0;i<sc.dims[1];i++){const v=sc.data[i*2+1];if(v>best){best=v;bi=i}}if(best<.7)return null;const b=bx.data;return{x0:b[bi*4]*w,y0:b[bi*4+1]*h,x1:b[bi*4+2]*w,y1:b[bi*4+3]*h,p:best}}catch(e){return null}}

/* ---------- analysis: crop around the subject, mask, face; optional caricature warp ---------- */
const DR_AN={};
async function drAnalyze(id,say){const m=MEDIA[id];if(!m||m.kind!=='image')throw new Error('Cần một ảnh (không phải video)');if(DR_AN[id])return DR_AN[id];
 return DR_AN[id]=(async()=>{const b={type:'media',media:id,cineDepth:'ai',cineLayer:'on'};depthFor(id,b);const E=DEPTH[id];say&&say('AI đang tìm người / vật chính trong ảnh…');
  for(let k=0;k<3&&E&&(E.aiP||!E.mask&&!E.noLayer)&&!E.err;k++){try{await(E.aiP||cineAnalyze(id,true))}catch(e){}if(E.aiP&&!E.busy)E.aiP=null}
  const M=E&&E.mask;let bx0=0,by0=0,bx1=1,by1=1;if(M){let a=0,x0=1e9,y0=1e9,x1=-1,y1=-1;for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++)if(M.data[y*M.w+x]>127){a++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
   if(a>M.w*M.h*.01){bx0=x0/M.w;by0=y0/M.h;bx1=(x1+1)/M.w;by1=(y1+1)/M.h}}
  const pad=.08;bx0=Math.max(0,bx0-pad);by0=Math.max(0,by0-pad);bx1=Math.min(1,bx1+pad);by1=Math.min(1,by1+pad*.6);
  const cw=(bx1-bx0)*m.w,ch=(by1-by0)*m.h,L=1100,s=Math.min(2.5,L/Math.max(cw,ch)),w=Math.max(64,Math.round(cw*s)),h=Math.max(64,Math.round(ch*s));
  const c=drC(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m.el,bx0*m.w,by0*m.h,cw,ch,0,0,w,h);const D=x.getImageData(0,0,w,h).data,n=w*h,r=new Float32Array(n),g=new Float32Array(n),bb=new Float32Array(n),l=new Float32Array(n);
  for(let i=0,j=0;i<n;i++,j+=4){r[i]=D[j]/255;g[i]=D[j+1]/255;bb[i]=D[j+2]/255;l[i]=.299*r[i]+.587*g[i]+.114*bb[i]}
  let mk=null;if(M){mk=new Float32Array(n);for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++)mk[y*w+xx]=drSample(M.data,M.w,M.h,(bx0+(xx+.5)/w*(bx1-bx0))*M.w-.5,(by0+(y+.5)/h*(by1-by0))*M.h-.5)/255}
  say&&say('AI đang tìm khuôn mặt…');const face=await drFace(c,w,h);
  /* reference cut-out (photo with the background removed) */
  const cut=drC(w,h),cx=cut.getContext('2d');cx.drawImage(c,0,0);if(mk){const d2=cx.getImageData(0,0,w,h);for(let i=0;i<n;i++)d2.data[i*4+3]=Math.round(Math.min(1,Math.max(0,(mk[i]-.25)/.5))*255);cx.putImageData(d2,0,0)}
  return{id,w,h,r,g,b:bb,l,m:mk,face,cut,seed:[...String(id)].reduce((a,ch2)=>a*31+ch2.charCodeAt(0)|0,7)}})().catch(e=>{delete DR_AN[id];throw e})}
/* raised hands: the highest subject point on each side of the face, if it is near head height */
function drHands(A){const{w,h,m,face}=A;if(!m||!face)return[];const fw=face.x1-face.x0,fh=face.y1-face.y0,out=[];for(const side of[-1,1]){let best=null;for(let y=0;y<h&&!best;y+=2)for(let x=0;x<w;x+=2){if(side<0?x>face.x0-fw*.35:x<face.x1+fw*.35)continue;if(m[y*w+x]>.5){best=[x,y];break}}
 if(best&&best[1]<face.y1+fh*1.2){let sx=0,c=0;for(let x=best[0]-fw;x<best[0]+fw;x++){const y=Math.min(h-1,Math.round(best[1]+fh*.55));if(x>=0&&x<w&&m[y*w+x]>.5){sx+=x;c++}}out.push([c?sx/c:best[0],best[1]+fh*.55,fh*.7])}}return out}
/* caricature / chibi: big head (and raised hands), smaller body, then re-crop around the result */
function drWarp(A,mode){const{w,h,face}=A;if(!face)return A;const chibi=mode==='chibi',fw=face.x1-face.x0,fh=face.y1-face.y0,cx=(face.x0+face.x1)/2,cy=(face.y0+face.y1)/2-fh*.08,R0=Math.max(fw,fh)*1.25,K=chibi?2.5:2.05,R2=R0*(chibi?1.7:1.6),chin=face.y1+fh*.12,hands=drHands(A),HK=chibi?1.35:1.5,bx=chibi?1.3:1.25,by=chibi?1.22:1;
 const bul=(x,y,c0,c1,R,k)=>{const dx=x-c0,dy=y-c1,d=Math.hypot(dx,dy);if(d>=R)return null;const t=d/R,f=1/k+(1-1/k)*t*t*(3-2*t);return[c0+dx*f,c1+dy*f]};
 /* torso half-width at chest height: only the torso gets narrower, arms keep their shape and just move in */
 let T=fw*1.1;if(A.m){const yy=Math.min(h-1,Math.round(face.y1+fh*1.2));let l=-1,r=-1;for(let x=Math.round(cx);x>=0;x--){if(A.m[yy*w+x]<=.5){l=x;break}}for(let x=Math.round(cx);x<w;x++){if(A.m[yy*w+x]<=.5){r=x;break}}if(l>=0&&r>=0)T=Math.max(fw*.8,Math.min(fw*2.2,(r-l)/2*.62))}
 const bodyX=dx=>{const a=Math.abs(dx),sgn=dx<0?-1:1;return a<T?dx*bx:sgn*(T*bx+(a-T))};
 const map=(x,y)=>{let r=bul(x,y,cx,cy,R2,K);if(r)return r;for(const hd of hands){r=bul(x,y,hd[0],hd[1],hd[2]*1.7,HK);if(r)return r}if(y>chin){const k=Math.min(1,(y-chin)/(fh*.6));return[cx+drMix(x-cx,bodyX(x-cx),k),chin+(y-chin)*by]}return[x,y]};
 const pl=['r','g','b','l','m'],M=Math.round(R2*.9),W2=w+2*M,H2=h+2*M,o={...A,w:W2,h:H2};for(const k of pl)if(A[k])o[k]=new Float32Array(W2*H2);
 for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){const[u,v]=map(x-M,y-M),i=y*W2+x,out=u<0||v<0||u>w-1||v>h-1;for(const k of pl)if(A[k])o[k][i]=out?(k==='m'?0:1):drSample(A[k],w,h,u,v)}
 const ff=K*.9;o.face={x0:cx+M-(cx-face.x0)*ff,x1:cx+M+(face.x1-cx)*ff,y0:cy+M-(cy-face.y0)*ff,y1:cy+M+(face.y1-cy)*ff,p:face.p};
 /* the head grew past the old crop edges in places; re-crop around what is left of the subject */
 if(!o.m)return o;let x0=W2,x1=0,y0=H2,y1=0;for(let y=0;y<H2;y+=2)for(let x=0;x<W2;x+=2)if(o.m[y*W2+x]>.5){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<=x0)return o;
 const pd=Math.round(Math.max(w,h)*.05);x0=Math.max(0,x0-pd);y0=Math.max(0,y0-pd);x1=Math.min(W2,x1+pd);y1=Math.min(H2,y1+pd);const nw=x1-x0,nh=y1-y0,c={...o,w:nw,h:nh,face:{...o.face,x0:o.face.x0-x0,x1:o.face.x1-x0,y0:o.face.y0-y0,y1:o.face.y1-y0}};
 for(const k of pl)if(o[k]){const a=new Float32Array(nw*nh);for(let y=0;y<nh;y++)a.set(o[k].subarray((y+y0)*W2+x0,(y+y0)*W2+x0+nw),y*nw);c[k]=a}return c}

/* ---------- build the stroke list for a style ---------- */
const DR_ST={};
function drStrokes(A0,style){const key=A0.id+'|'+style;if(DR_ST[key])return DR_ST[key];const C=DR_CFG[style]||DR_CFG.pencil,A=C.warp?drWarp(A0,C.warp):A0,{w,h,l}=A,m=A.m,R=drRng(A0.seed^style.length*977),S=Math.max(w,h)/1100,strokes=[],face=A.face;
 const add=(ph,p,lw,a,col,jit)=>{if(p.length<2)return;if(jit){p=p.map(q=>[q[0]+(R()-.5)*jit,q[1]+(R()-.5)*jit])}strokes.push({ph,p,lw:lw*S,a,col:col||null,L:drLen(p)})};
 const fx=face?(face.x0+face.x1)/2:w/2,fy=face?(face.y0+face.y1)/2:h*.25;
 /* construction: head oval, centre line, eye line, shoulder line, light body box */
 if(C.cons){const c=[C.ink[0],C.ink[1],C.ink[2]];if(face){const rx=(face.x1-face.x0)*.62,ry=(face.y1-face.y0)*.72,pts=[];for(let k=0;k<=36;k++){const a=k/36*Math.PI*2.05;pts.push([fx+Math.cos(a)*rx,fy-ry*.08+Math.sin(a)*ry])}add('construct',pts,1,.16,c,1.5);
   add('construct',[[fx,face.y0-ry*.3],[fx,face.y1+ry*.2]],.9,.13,c,1);add('construct',[[fx-rx*1.1,fy-ry*.05],[fx+rx*1.1,fy-ry*.05]],.9,.13,c,1);add('construct',[[fx-rx*2.8,face.y1+ry*.75],[fx+rx*2.8,face.y1+ry*.75]],.9,.12,c,2)}
}
 /* outline: subject silhouette + strong edges */
 const ol=[],dt=[];
 if(m){const B=new Uint8Array(w*h);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(m[i]>.5&&(m[i-1]<=.5||m[i+1]<=.5||m[i-w]<=.5||m[i+w]<=.5))B[i]=1}for(const p of drTrace(B,w,h,8))ol.push(p)}
 const few=C.few?1:0,lo=C.dense?(C.warp==='chibi'?-.12:-.07):0,E1=drCanny(l,w,h,2.2*S,m,(few?.93:.86)+lo,(few?.8:.66)+lo,face,.75);for(const p of drTrace(E1,w,h,Math.round(10*S)))ol.push(p);
 if(!few||face){const E2=drCanny(l,w,h,(C.warp==='chibi'?1.8:1.1)*S,m,(few?.97:.92)+lo,(few?.9:.8)+lo,face,few?.6:.7);for(let i=0;i<E2.length;i++)if(E1[i]||E1[i+1]||E1[i-1]||E1[i+w]||E1[i-w])E2[i]=0;
  for(const p of drTrace(E2,w,h,Math.round(6*S))){if(few&&face){const q=p[0];if(q[0]<face.x0||q[0]>face.x1||q[1]<face.y0||q[1]>face.y1)continue}dt.push(p)}}
 const prep=(p,eps)=>{let q=drRdp(p,eps);if(q.length>2)q=drChaikin(q);return q};
 const passes=C.ol[2]||1;for(const p0 of ol){const p=prep(p0,.9*S);for(const piece of drChop(p,150*S))for(let k=0;k<passes;k++)add('outline',piece,C.ol[0]*(k?.75:1),C.ol[1]*(k?.55:1),null,C.smooth?0:(k?2.2:1)*S)}
 for(const p0 of dt){const p=prep(p0,.7*S);for(const piece of drChop(p,90*S))add('detail',piece,C.dt[0],C.dt[1],null,C.smooth?0:.8*S)}
 /* hatching: straight strokes in tone zones, laid in small patches like a hand would */
 if(C.hatch.length){const tb=drBlur(l,w,h,1.6*S),[lo,hi]=drPct(tb,m,[.03,.97]),T=new Float32Array(w*h);for(let i=0;i<T.length;i++)T[i]=(m&&m[i]<.5)?1:Math.min(1,Math.max(0,(tb[i]-lo)/Math.max(.05,hi-lo)));
  const col=C.color?[drBlur(A.r,w,h,3*S),drBlur(A.g,w,h,3*S),drBlur(A.b,w,h,3*S)]:null;
  C.hatch.forEach(([ang,sp0,th,al,off],li)=>{const sp=sp0*S,dx=Math.cos(ang),dy=Math.sin(ang),nx=-dy,ny=dx,diag=Math.hypot(w,h),cell=110*S,buckets=new Map();
   const push=(c2,a,b)=>{if(b-a<5*S)return;const j=()=>(R()-.5)*1.6*S,x0=w/2+dx*a+nx*c2+j(),y0=h/2+dy*a+ny*c2+j(),x1=w/2+dx*b+nx*c2+j(),y1=h/2+dy*b+ny*c2+j(),mx=(x0+x1)/2+nx*(R()-.5)*2*S,my=(y0+y1)/2+ny*(R()-.5)*2*S;
     let cc=null;if(col){const i=(my|0)*w+(mx|0);const v=[col[0][i],col[1][i],col[2][i]],lu=(v[0]+v[1]+v[2])/3;cc=v.map(q=>Math.round(Math.min(255,Math.max(0,(lu+(q-lu)*1.5)*(.92-li*.12))*255)))}
     const key=((my/cell)|0)*1000+((mx/cell)|0);if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push({ph:'hatch',p:[[x0,y0],[mx,my],[x1,y1]],lw:C.hw*S*(.85+R()*.3),a:al*(.75+R()*.5),col:cc,L:Math.hypot(x1-x0,y1-y0),layer:li})}
   for(let c=-diag;c<diag;c+=sp){const c2=c+off*sp;let run=null;const st=1.5*S;
    for(let s=-diag;s<diag;s+=st){const x=w/2+dx*s+nx*c2,y=h/2+dy*s+ny*c2,inside=x>=1&&y>=1&&x<w-1&&y<h-1&&T[(y|0)*w+(x|0)]<th;
     if(inside){if(!run)run={s0:s,lim:(16+R()*42)*S};else if(s-run.s0>run.lim){push(c2,run.s0,s);run={s0:s+(2+R()*4)*S,lim:(16+R()*42)*S}}}else if(run){push(c2,run.s0,s);run=null}}
    if(run)push(c2,run.s0,diag);
}
   const keys=[...buckets.keys()].sort((a,b)=>{const ra=Math.floor(a/1000),rb=Math.floor(b/1000);if(ra!==rb)return ra-rb;return ra%2?(b%1000)-(a%1000):(a%1000)-(b%1000)});for(const k of keys)strokes.push(...buckets.get(k))})}
 /* order: construction → outline (from the head down) → details (face first) → hatching per layer */
 const by=ph=>strokes.filter(s=>s.ph===ph);const start=[fx,face?face.y0:0];let out=[...by('construct'),...drOrder(by('outline'),start)];
 const det=by('detail'),inF=s=>face&&s.p[0][0]>face.x0&&s.p[0][0]<face.x1&&s.p[0][1]>face.y0&&s.p[0][1]<face.y1;out.push(...drOrder(det.filter(inF),[fx,fy]),...drOrder(det.filter(s=>!inF(s)),[fx,face?face.y1:h*.3]));
 const ht=by('hatch');ht.sort((a,b)=>a.layer-b.layer);out.push(...ht);
 /* doodles around the drawing need room: pad the page */
 let ox=0;if(C.deco){ox=Math.round(Math.max(w,h)*.2);for(const s of out)s.p=s.p.map(q=>[q[0]+ox,q[1]+ox]);out.push(...drDeco(w+2*ox,h+2*ox,ox,face?{x0:face.x0+ox,x1:face.x1+ox,y0:face.y0+ox,y1:face.y1+ox}:null,R,S))}
 /* timing: each phase gets a share of the drawing time, each stroke a slot proportional to its length */
 const has=ph=>out.some(s=>s.ph===ph),W={...DR_PHASE};if(!C.cons)W.construct=0;if(!has('hatch'))W.hatch=0;const lay=C.tone||C.wash?1:0;if(!lay)W.tone=0;if(C.wash==='water'){W.tone=.45;W.hatch=0}if(C.wash==='flat'||C.wash==='pastel'||C.wash==='halftone')W.tone=.22;W.deco=C.deco?.12:0;if(C.few){W.outline=.45;W.detail=.55}
 let sum=0;for(const k in W)sum+=W[k];let t=0;const phases={};for(const ph of['construct','outline','detail','hatch','deco']){const list=out.filter(s=>s.ph===ph),share=W[ph]/sum;let tot=0;for(const s of list)tot+=Math.pow(s.L+6*S,.85);for(const s of list){const d=share*Math.pow(s.L+6*S,.85)/Math.max(1e-6,tot);s.t0=t;s.t1=t+d;t+=d}phases[ph]=t}
 const padC=c=>{if(!c||!ox)return c;const o=drC(w+2*ox,h+2*ox);o.getContext('2d').drawImage(c,ox,ox);return o};
 const tone=lay?padC(drTone(A,C,style)):null,dabs=lay?drDabs(A,R).map(d=>[d[0]+ox,d[1]+ox,d[2],d[3]]):null,under=C.under?padC(drUnder(A)):null;
 return DR_ST[key]={w:w+2*ox,h:h+2*ox,ox,strokes:out,toneT0:t,tone,dabs,under,face,cut:A0.cut,style,C}}
/* white sticker border with a soft drop shadow */
function drUnder(A){const{w,h,m}=A;if(!m)return null;const S=Math.max(w,h),r=S*.024,bl=drBlur(m,w,h,r*.55),c=drC(w,h),x=c.getContext('2d'),d=x.createImageData(w,h);for(let i=0;i<w*h;i++){const v=Math.min(1,Math.max(0,(bl[i]-.04)/.06));d.data[i*4]=255;d.data[i*4+1]=255;d.data[i*4+2]=255;d.data[i*4+3]=v*255}x.putImageData(d,0,0);
 const o=drC(w,h),ox2=o.getContext('2d');ox2.filter=`blur(${r*.5}px)`;ox2.globalAlpha=.35;ox2.drawImage(c,r*.35,r*.55);ox2.filter='none';ox2.globalAlpha=1;ox2.globalCompositeOperation='source-atop';ox2.fillStyle='#000';ox2.fillRect(0,0,w,h);ox2.globalCompositeOperation='source-over';ox2.drawImage(c,0,0);return o}
/* playful doodles: stars, hearts, sparkles, swirls, motion marks and a shout word */
function drDeco(w,h,ox,face,R,S){const cols=[[255,79,139],[255,176,0],[46,194,126],[61,139,255],[163,93,255]],out=[],add=(p,col,lw)=>out.push({ph:'deco',p,lw:(lw||3.2)*S,a:1,col,L:drLen(p)});
 const spots=[];for(let k=0;k<40&&spots.length<9;k++){const side=k%4,x=side===0?R()*ox*.8+ox*.1:side===1?w-ox*.9+R()*ox*.8:R()*w,y=side<2?R()*h*.85+h*.05:side===2?R()*ox*.8+ox*.1:h*.55+R()*h*.35;if(side===3&&x>ox&&x<w-ox)continue;if(spots.some(q=>Math.hypot(q[0]-x,q[1]-y)<ox*.9))continue;spots.push([x,y])}
 const star=(x,y,r)=>{const p=[];for(let i=0;i<=10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;p.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr])}return p},
  heart=(x,y,r)=>{const p=[];for(let i=0;i<=40;i++){const t=i/40*Math.PI*2;p.push([x+r*.06*16*Math.pow(Math.sin(t),3),y-r*.06*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))])}return p},
  spark=(x,y,r)=>{const p=[];for(let i=0;i<=8;i++){const a=i*Math.PI/4,rr=i%2?r*.22:r;p.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr])}return p},
  swirl=(x,y,r)=>{const p=[];for(let i=0;i<=50;i++){const t=i/50*Math.PI*5;p.push([x+Math.cos(t)*r*t/16,y+Math.sin(t)*r*t/16])}return p};
 spots.forEach(([x,y],i)=>{const r=(40+R()*30)*S*1.6,col=cols[i%cols.length],k=i%4;add(k===0?star(x,y,r):k===1?heart(x,y,r*.9):k===2?spark(x,y,r):swirl(x,y,r*.8),col,k===2?4:5.5);if(k===2)add(spark(x+r*1.1,y-r*.9,r*.45),col,2.2)});
 if(face){const fx=(face.x0+face.x1)/2,fw=face.x1-face.x0;for(const sd of[-1,1])for(let j=0;j<3;j++){const a=-Math.PI/2+sd*(.55+j*.28),r0=fw*1.25,r1=fw*1.55;add([[fx+Math.cos(a)*r0,face.y0+fw*.35+Math.sin(a)*r0],[fx+Math.cos(a)*r1,face.y0+fw*.35+Math.sin(a)*r1]],[30,30,36],3)}}
 const words=['WOW!','ĐỈNH!','COOL!','10/10'],wd=words[(R()*words.length)|0],fs=Math.min(ox*.6,w*.4/(wd.length*.62)),tx=ox*.15,ty=h-ox*.45;out.push({ph:'deco',text:wd,x:tx,y:ty,size:fs,col:[255,79,139],p:[[tx,ty],[tx+fs*wd.length*.62,ty]],L:fs*wd.length*.62,lw:1,a:1});return out}
/* the blended layer that finishes a drawing: graphite smudge, colour wash or flat comic colour */
function drTone(A,C,style){const{w,h,l,m}=A,c=drC(w,h),x=c.getContext('2d'),d=x.createImageData(w,h),D=d.data,S=Math.max(w,h)/1100,tb=drBlur(l,w,h,(C.wash==='flat'?2.5:C.wash==='pastel'?6:3.5)*S),[lo,hi]=drPct(tb,m,[.03,.97]);
 const wsig=(C.wash==='pastel'?7:2.5)*S,rb=C.wash?drBlur(A.r,w,h,wsig):null,gb=C.wash?drBlur(A.g,w,h,wsig):null,bb2=C.wash?drBlur(A.b,w,h,wsig):null,G=drNoise(w,h,1.4,A.seed+3),Nw=C.wash==='water'?drNoise(w,h,60*S,A.seed+4):null;
 for(let i=0,j=0;i<w*h;i++,j+=4){const mk=m?Math.min(1,Math.max(0,(m[i]-.3)/.4)):1,t=Math.min(1,Math.max(0,(tb[i]-lo)/Math.max(.05,hi-lo)));let r=255,g=255,b=255,a=0;
  if(C.wash==='halftone'){let col=[rb[i],gb[i],bb2[i]];const lu=(col[0]+col[1]+col[2])/3;col=col.map(v=>Math.round(Math.min(1,Math.max(0,lu+(v-lu)*1.9))*2)/2*.75+.25);const gg=8*S,xx=i%w,yy=(i/w)|0,u=(xx+yy)/1.414/gg,v=(xx-yy)/1.414/gg,du=u-Math.round(u),dv=v-Math.round(v),rad=Math.sqrt(Math.max(0,.82-t))*.62;if(du*du+dv*dv<rad*rad)col=col.map(q=>q*.28);r=col[0]*255;g=col[1]*255;b=col[2]*255;a=mk*.95}
  else if(C.wash==='pastel'){let col=[rb[i],gb[i],bb2[i]];const lu=(col[0]+col[1]+col[2])/3;const lq=Math.max(.15,Math.round(lu*3)/3+.12),kk=lq/Math.max(.05,lu);col=col.map(v=>Math.min(1,Math.max(0,lu+(v-lu)*1.3)*kk*.72+.28));if(t<.22)col=col.map(v=>v*.85);r=col[0]*255;g=col[1]*255;b=col[2]*255;a=mk*.95}
  else if(C.wash==='water'||C.wash==='soft'||C.wash==='flat'){let col=[rb[i],gb[i],bb2[i]];const lu=(col[0]+col[1]+col[2])/3;col=col.map(v=>Math.min(1,Math.max(0,lu+(v-lu)*(C.wash==='flat'?1.45:1.25))));
   if(C.wash==='flat'){col=col.map(v=>Math.round(v*3)/3*.8+.2)}if(C.wash==='water'){col=col.map(v=>Math.round(v*6)/6);const e=Math.min(1,Math.abs(t-.5)*2);col=col.map(v=>v*(.9+.1*G[i]))}
   r=col[0]*255;g=col[1]*255;b=col[2]*255;const me=C.wash==='water'&&m?Math.min(1,Math.max(0,(m[i]-.5+(Nw[i]-.5)*.7)/.18)):mk;a=me*(C.wash==='soft'?.32:C.wash==='flat'?.92:.8)}
  else{const v=Math.pow(Math.max(0,.78-t)/.78,1.2)*C.tone*(.85+.3*G[i]),tc=C.toneCol||C.ink;r=tc[0];g=tc[1];b=tc[2];a=mk*v}
  D[j]=r;D[j+1]=g;D[j+2]=b;D[j+3]=Math.round(Math.min(1,a)*255)}x.putImageData(d,0,0);
 if(C.blush&&A.face){const f=A.face,fw=f.x1-f.x0,fh=f.y1-f.y0;x.filter=`blur(${fw*.05}px)`;x.fillStyle='rgba(255,105,135,.55)';for(const sd of[-1,1]){x.beginPath();x.ellipse((f.x0+f.x1)/2+sd*fw*.3,f.y0+fh*.68,fw*.12,fh*.07,0,0,7);x.fill()}x.filter='none'}return c}
/* blending-stump dabs that reveal the tone layer, top to bottom */
function drDabs(A,R){const{w,h,m}=A,S=Math.max(w,h)/1100,out=[];for(let k=0;k<420;k++){let x=R()*w,y=R()*h;if(m){let ok=false;for(let t=0;t<8&&!ok;t++){x=R()*w;y=R()*h;ok=m[(y|0)*w+(x|0)]>.4}if(!ok)continue}out.push([x,y,(38+R()*55)*S,y/h+R()*.25])}return out.sort((a,b)=>a[3]-b[3])}

/* ===== the drawing scene (bg.type 'sketch') ===== */
const DR_CACHE=new Map();
function drCache(k,make){let c=DR_CACHE.get(k);if(c){DR_CACHE.delete(k);DR_CACHE.set(k,c);return c}c=make();DR_CACHE.set(k,c);while(DR_CACHE.size>10)DR_CACHE.delete(DR_CACHE.keys().next().value);return c}
function drPaper(col,w,h){return drCache(`paper|${col}|${w}|${h}`,()=>{const c=drC(w,h),x=c.getContext('2d'),d=x.createImageData(w,h),D=d.data,N=drNoise(w,h,Math.max(2,w/70),9),R=drRng(4),cc=[parseInt(col.slice(1,3),16),parseInt(col.slice(3,5),16),parseInt(col.slice(5,7),16)];
 for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++){const i=y*w+xx,j=i*4,v=(R()-.5)*7+(N[i]-.5)*8-10*Math.pow(Math.hypot(xx/w-.5,y/h-.5)*1.3,2.5);D[j]=cc[0]+v;D[j+1]=cc[1]+v;D[j+2]=cc[2]+v;D[j+3]=255}x.putImageData(d,0,0);return c})}
/* grainy pencil ink as a repeating pattern */
function drPat(ctx,C){const k=`pat|${C.ink}|${C.grain}`;const tile=drCache(k,()=>{const c=drC(96,96),x=c.getContext('2d'),d=x.createImageData(96,96),R=drRng(11);for(let i=0;i<96*96;i++){d.data[i*4]=C.ink[0];d.data[i*4+1]=C.ink[1];d.data[i*4+2]=C.ink[2];d.data[i*4+3]=Math.round(255*(1-C.grain*Math.pow(R(),1.6)*.85))}x.putImageData(d,0,0);return c});return ctx.createPattern(tile,'repeat')}
function drPath(x,p,frac){const L=frac>=1?Infinity:frac*drLen(p);x.beginPath();x.moveTo(p[0][0],p[0][1]);let acc=0,tip=p[0];for(let i=1;i<p.length;i++){const d=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(acc+d>=L){const t=(L-acc)/Math.max(1e-6,d);tip=[p[i-1][0]+(p[i][0]-p[i-1][0])*t,p[i-1][1]+(p[i][1]-p[i-1][1])*t];x.lineTo(tip[0],tip[1]);return tip}acc+=d;x.lineTo(p[i][0],p[i][1]);tip=p[i]}return tip}
function drStroke(x,s,frac,pat){if(s.text){x.save();x.globalAlpha=1;x.font=`700 ${s.size}px "Patrick Hand","Be Vietnam Pro",cursive`;x.textBaseline='middle';x.beginPath();x.rect(s.x-s.size*.2,s.y-s.size,(s.L+s.size*.4)*Math.min(1,frac),s.size*2);x.clip();x.globalCompositeOperation='source-over';x.lineWidth=s.size*.14;x.strokeStyle='#ffffff';x.lineJoin='round';x.strokeText(s.text,s.x,s.y);x.fillStyle=`rgb(${s.col[0]},${s.col[1]},${s.col[2]})`;x.fillText(s.text,s.x,s.y);x.restore();return[s.x+s.L*Math.min(1,frac),s.y]}x.globalAlpha=Math.min(1,s.a);x.lineWidth=s.lw;x.strokeStyle=s.col?`rgb(${s.col[0]},${s.col[1]},${s.col[2]})`:pat;const tip=drPath(x,s.p,frac);x.stroke();return tip}
/* index of the first stroke that is not finished at time u */
function drIdx(ST,u){const a=ST.strokes;let lo=0,hi=a.length;while(lo<hi){const m=(lo+hi)>>1;if(a[m].t1<=u)lo=m+1;else hi=m}return lo}
function drTip(ST,u){if(u>=ST.toneT0&&ST.tone&&ST.dabs.length){const p=Math.min(1,(u-ST.toneT0)/Math.max(1e-6,1-ST.toneT0)),d=ST.dabs[Math.min(ST.dabs.length-1,Math.floor(p*ST.dabs.length))];return[d[0],d[1]]}
 const i=drIdx(ST,u),s=ST.strokes[Math.min(i,ST.strokes.length-1)];if(!s)return null;const f=Math.min(1,Math.max(0,(u-s.t0)/Math.max(1e-6,s.t1-s.t0)));const L=f*s.L;let acc=0;for(let k=1;k<s.p.length;k++){const d=Math.hypot(s.p[k][0]-s.p[k-1][0],s.p[k][1]-s.p[k-1][1]);if(acc+d>=L){const t=(L-acc)/Math.max(1e-6,d);return[s.p[k-1][0]+(s.p[k][0]-s.p[k-1][0])*t,s.p[k-1][1]+(s.p[k][1]-s.p[k-1][1])*t]}acc+=d}return s.p[s.p.length-1]}
function drTimes(sc){const b=sc.bg,ds=b.ref==='intro'?1.2:.35,de=Math.max(ds+1,sc.dur-(b.hold!=null?+b.hold:1.6));return{ds,de}}
function drGeo(W,H,b,ST){const port=H>W*1.2,ref=b.ref||'intro';let box,rb=null;
 if(ref==='none')box=[W*.06,H*.06,W*.88,H*.86];else if(port){box=[W*.05,H*.07,W*.9,H*.72];rb=[W*.03,H*.77,W*.36,H*.21]}else{box=[W*.3,H*.04,W*.66,H*.92];rb=[W*.03,H*.5,W*.25,H*.47]}
 const k=Math.min(box[2]/ST.w,box[3]/ST.h),dw=ST.w*k,dh=ST.h*k;const g={k,x:box[0]+(box[2]-dw)/2,y:box[1]+(box[3]-dh)/2,dw,dh};if(rb){const cw=ST.cut.width,ch=ST.cut.height,kr=Math.min(rb[2]/cw,rb[3]/ch);g.ref={k:kr,x:rb[0],y:rb[1]+rb[3]-ch*kr};const kb=Math.min(box[2]/cw,box[3]/ch);g.big={k:kb,x:box[0]+(box[2]-cw*kb)/2,y:box[1]+(box[3]-ch*kb)/2}}return g}
const DR_RT={},DR_BUSY={};
function drKey(b){return b.media+'|'+(b.style||'pencil')}
function drEnsure(b){const k=drKey(b);if(DR_ST[k]||DR_BUSY[k]||!MEDIA[b.media])return DR_ST[k];DR_BUSY[k]=(async()=>{try{const A=await drAnalyze(b.media);await new Promise(r=>setTimeout(r,0));drStrokes(A,b.style||'pencil')}catch(e){DR_BUSY[k+'!']=e.message||String(e)}finally{delete DR_BUSY[k];dirty=true;try{drawThumbs()}catch(e){}}})();return null}
async function drReady(onp){for(const s of P.scenes){if(s.bg.type!=='sketch'||!MEDIA[s.bg.media])continue;onp&&onp('Đang chuẩn bị nét vẽ…');drEnsure(s.bg);const k=drKey(s.bg);if(DR_BUSY[k])await DR_BUSY[k]}}
function drTool(ctx,kind,tip,W,a){if(!tip||a<=0)return;const L=W*.42,w=L*.075;ctx.save();ctx.globalAlpha=a;ctx.translate(tip[0],tip[1]);ctx.rotate(-1.05);ctx.shadowColor='rgba(0,0,0,.3)';ctx.shadowBlur=w*.8;ctx.shadowOffsetX=w*.6;ctx.shadowOffsetY=w*1.1;
 if(kind==='pencil'){ctx.fillStyle='#e9c79a';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(L*.12,-w/2);ctx.lineTo(L*.12,w/2);ctx.closePath();ctx.fill();ctx.shadowColor='transparent';ctx.fillStyle='#333';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(L*.04,-w*.17);ctx.lineTo(L*.04,w*.17);ctx.closePath();ctx.fill();
  const g=ctx.createLinearGradient(0,-w/2,0,w/2);g.addColorStop(0,'#f7c531');g.addColorStop(.5,'#ffd95a');g.addColorStop(1,'#d9a313');ctx.fillStyle=g;ctx.fillRect(L*.12,-w/2,L*.74,w);ctx.fillStyle='#c0c4c8';ctx.fillRect(L*.86,-w/2,L*.05,w);ctx.fillStyle='#f29aa4';ctx.fillRect(L*.91,-w/2,L*.09,w)}
 else if(kind==='charcoal'){ctx.fillStyle='#1d1d1f';ctx.beginPath();ctx.moveTo(0,-w*.1);ctx.lineTo(L*.08,-w*.55);ctx.lineTo(L*.55,-w*.5);ctx.lineTo(L*.55,w*.5);ctx.lineTo(L*.08,w*.55);ctx.lineTo(0,w*.1);ctx.closePath();ctx.fill()}
 else if(kind==='brush'){ctx.fillStyle='#3b2a1a';ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(L*.08,-w*.6,L*.16,-w*.35);ctx.lineTo(L*.16,w*.35);ctx.quadraticCurveTo(L*.08,w*.6,0,0);ctx.fill();ctx.shadowColor='transparent';ctx.fillStyle='#b8bcc2';ctx.fillRect(L*.16,-w*.4,L*.1,w*.8);ctx.fillStyle='#b5302a';ctx.fillRect(L*.26,-w*.32,L*.74,w*.64)}
 else{ctx.fillStyle='#222';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(L*.07,-w*.28);ctx.lineTo(L*.07,w*.28);ctx.closePath();ctx.fill();ctx.shadowColor='transparent';ctx.fillStyle='#2c2f35';ctx.fillRect(L*.07,-w*.42,L*.1,w*.84);const g=ctx.createLinearGradient(0,-w/2,0,w/2);g.addColorStop(0,'#3a3d44');g.addColorStop(.4,'#6b707a');g.addColorStop(1,'#25272b');ctx.fillStyle=g;ctx.fillRect(L*.17,-w/2,L*.83,w)}
 ctx.restore()}
function sketchDraw(ctx,R,sc,lt){const b=sc.bg,W=R.W,H=R.H,C=DR_CFG[b.style||'pencil']||DR_CFG.pencil,paper=b.paper||C.paper,k=Math.min(2,R.scale||1);
 ctx.drawImage(drPaper(paper,Math.max(8,Math.round(W*Math.min(k,.5))),Math.max(8,Math.round(H*Math.min(k,.5)))),0,0,W,H);
 const bgp=b.bgPat||'';if(bgp)ctx.drawImage(drBgPat({bgPat:bgp,bgCol:b.bgCol||C.bgCol||'#ffc21a'},paper,Math.max(8,Math.round(W*Math.min(k,.5))),Math.max(8,Math.round(H*Math.min(k,.5)))),0,0,W,H);
 const ST=drEnsure(b);
 if(!ST){const m=MEDIA[b.media];ctx.fillStyle='#8a8580';ctx.font=`600 ${W*.035}px "Be Vietnam Pro",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(DR_BUSY[drKey(b)+'!']||(m?'Đang chuẩn bị nét vẽ…':'Chưa chọn ảnh'),W/2,H/2);
  if(m){const s=Math.min(W*.5/m.w,H*.3/m.h);ctx.globalAlpha=.5;ctx.drawImage(m.el,(W-m.w*s)/2,H*.6,m.w*s,m.h*s);ctx.globalAlpha=1}return}
 const G=drGeo(W,H,b,ST),{ds,de}=drTimes(sc),u=Math.min(1,Math.max(0,(lt-ds)/(de-ds))),q=Math.min(1,lt/Math.max(.1,sc.dur)),zm=1+.025*q,cx=G.x+G.dw/2,cy=G.y+G.dh/2;
 ctx.save();ctx.translate(cx,cy);ctx.scale(zm,zm);ctx.translate(-cx,-cy);
 /* reference photo: big at first (intro), then in the corner */
 const ref=b.ref||'intro';if(ref!=='none'&&G.ref){let x=G.ref.x,y=G.ref.y,kk=G.ref.k,al=Math.min(1,lt/.25);if(ref==='intro'){const t=Math.min(1,Math.max(0,(lt-.45)/.65)),e=t*t*(3-2*t);x=drMix(G.big.x,G.ref.x,e);y=drMix(G.big.y,G.ref.y,e);kk=drMix(G.big.k,G.ref.k,e)}
  ctx.save();ctx.globalAlpha=al;ctx.shadowColor='rgba(0,0,0,.18)';ctx.shadowBlur=W*.012;ctx.shadowOffsetY=W*.006;ctx.drawImage(ST.cut,x,y,ST.cut.width*kk,ST.cut.height*kk);ctx.restore()}
 /* committed strokes live on their own canvas and only grow while time moves forward */
 let rt=DR_RT[sc.id];const key=drKey(b);if(!rt||rt.key!==key||rt.u>u+1e-6){const cv=drC(ST.w,ST.h);rt=DR_RT[sc.id]={key,cv,x:cv.getContext('2d'),n:0,u:0};rt.x.lineCap='round';rt.x.lineJoin='round';rt.x.globalCompositeOperation='multiply';rt.pat=drPat(rt.x,ST.C)}
 const n=drIdx(ST,u);for(let i=rt.n;i<n;i++)drStroke(rt.x,ST.strokes[i],1,rt.pat);rt.n=Math.max(rt.n,n);rt.u=u;
 ctx.save();ctx.globalCompositeOperation='multiply';
 const tone=ST.tone&&u>ST.toneT0?Math.min(1,(u-ST.toneT0)/Math.max(1e-6,1-ST.toneT0)):0;
 const drawTone=()=>{if(tone<=0)return;ctx.save();if(tone<1){const nd=Math.ceil(tone*ST.dabs.length);ctx.beginPath();for(let i=0;i<nd;i++){const d=ST.dabs[i];ctx.moveTo(G.x+(d[0]+d[2])*G.k,G.y+d[1]*G.k);ctx.arc(G.x+d[0]*G.k,G.y+d[1]*G.k,d[2]*G.k,0,7)}ctx.clip()}ctx.drawImage(ST.tone,G.x,G.y,G.dw,G.dh);ctx.restore()};
 if(ST.under){ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=Math.min(1,u/.06);ctx.drawImage(ST.under,G.x,G.y,G.dw,G.dh);ctx.restore()}
 if(ST.C.wash)drawTone();ctx.drawImage(rt.cv,G.x,G.y,G.dw,G.dh);
 /* strokes being drawn right now */
 const pat=drPat(ctx,ST.C);ctx.save();ctx.translate(G.x,G.y);ctx.scale(G.k,G.k);ctx.lineCap='round';ctx.lineJoin='round';for(let i=n;i<ST.strokes.length;i++){const s=ST.strokes[i];if(s.t0>=u)break;drStroke(ctx,s,(u-s.t0)/Math.max(1e-6,s.t1-s.t0),pat)}ctx.restore();
 if(!ST.C.wash)drawTone();ctx.restore();
 /* the drawing tool follows a smoothed path of the stroke tips */
 if(u>0&&u<1||lt>ds-.4&&lt<de+.5){let sx=0,sy=0,c=0;for(let j=0;j<5;j++){const t=drTip(ST,Math.max(0,Math.min(1,u-j*.003)));if(t){sx+=t[0];sy+=t[1];c++}}if(c){let px=G.x+sx/c*G.k,py=G.y+sy/c*G.k;const away=[W*1.15,H*.95];
  if(lt<ds){const e=Math.min(1,Math.max(0,(lt-ds+.4)/.4));px=drMix(away[0],px,e);py=drMix(away[1],py,e)}else if(lt>de){const e=Math.min(1,(lt-de)/.5);px=drMix(px,away[0],e);py=drMix(py,away[1],e)}drTool(ctx,ST.C.tool,[px,py],W,1)}}
 ctx.restore()}
function drBgPat(C,paper,w,h){return drCache(`bg|${C.bgPat}|${paper}|${C.bgCol}|${w}|${h}`,()=>{const c=drC(w,h),x=c.getContext('2d');x.fillStyle=paper;x.fillRect(0,0,w,h);x.fillStyle=C.bgCol;
 if(C.bgPat==='rays'){const cx=w/2,cy=h*.42,R=Math.hypot(w,h);for(let i=0;i<28;i+=2){const a0=i/28*Math.PI*2,a1=(i+1)/28*Math.PI*2;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a0)*R,cy+Math.sin(a0)*R);x.lineTo(cx+Math.cos(a1)*R,cy+Math.sin(a1)*R);x.closePath();x.fill()}}
 else{const g=w*.07,r=w*.014;for(let yy=0,row=0;yy<h+g;yy+=g*.866,row++)for(let xx=(row%2)*g/2;xx<w+g;xx+=g){x.beginPath();x.arc(xx,yy,r,0,7);x.fill()}}return c})}
/* pencil sound across the drawing time */
function drTiming(s){const{ds,de}=drTimes(s);s.ksfx=[{t:ds,type:DR_CFG[s.bg.style]&&DR_CFG[s.bg.style].tool==='brush'?'brushsfx':'pencil',d:de-ds}];s.manualDur=true}

/* ---------- dialog + builder ---------- */
let DR_FILE=null;
function drawDialog(){pause();DR_FILE=null;modal(`<h2>✏️ Video vẽ phác thảo từ ảnh</h2><p class="note">Chọn 1 ảnh có người hoặc vật rõ ràng. Công cụ tự vẽ lại ảnh từng nét như hoạ sĩ (dựng khung → nét viền → chi tiết → gạch bóng → miết bóng / tô màu), ảnh gốc đặt ở góc. Chạy offline trên máy.</p>
 <div class="grp"><button class="btn" data-m="dr-pick">Chọn ảnh…</button> <small id="dr-n" class="note">Chưa chọn ảnh</small>
 <p class="note" style="margin:.6em 0 .2em">Phong cách (chọn nhiều để làm video "1 ảnh – nhiều phong cách"):</p><div class="drst">${DR_STYLES.map((s,i)=>`<label class="ck"><input type="checkbox" class="dr-st" value="${s[0]}"${i===0?' checked':''}> <b>${s[1]}</b> <small class="note">${s[2]}</small></label>`).join('')}</div>
 <div class="row"><label class="f"><span>Thời gian vẽ mỗi bức (giây)</span><input type="number" id="dr-dur" value="14" min="4" max="60" step="1"></label><label class="f"><span>Ảnh gốc</span><select id="dr-ref"><option value="intro">Hiện to rồi thu vào góc</option><option value="corner">Luôn ở góc</option><option value="none">Không hiện</option></select></label></div>
 <div class="row"><label class="f"><span>Nền</span><select id="dr-bg"><option value="">Giấy trắng</option><option value="dots">Chấm bi</option><option value="rays">Tia sáng</option></select></label><label class="f"><span>Màu hoạ tiết / giấy</span><input type="color" id="dr-bgcol" value="#ffc21a"></label></div>
 <label class="f"><span>Chữ trên video (bỏ trống nếu không cần)</span><input type="text" id="dr-title" value=""></label>
 <div class="row"><label class="f"><span>Khung hình</span><select id="dr-asp"><option value="9:16">Shorts dọc 9:16</option><option value="16:9">Video dài ngang 16:9</option><option value="1:1">Vuông 1:1</option></select></label></div>
 <label class="ck"><input type="checkbox" id="dr-new" checked> Làm dự án mới (bỏ chọn để thêm vào cuối dự án đang mở)</label></div>
 <div class="bar"><button class="btn pri" data-m="dr-go">Vẽ và dựng video</button><button class="btn" data-m="close">Huỷ</button></div>`)}
async function drawGo(o){o=o||{};const file=o.file||DR_FILE;if(!file&&!o.id){toast('Chưa chọn ảnh');return}const styles=o.styles||[...document.querySelectorAll('.dr-st:checked')].map(x=>x.value);if(!styles.length)styles.push('pencil');
 const dur=Math.max(4,Math.min(60,+(o.dur||($('#dr-dur')&&$('#dr-dur').value)||14))),ref=o.ref||($('#dr-ref')&&$('#dr-ref').value)||'intro',title=o.title!=null?o.title:($('#dr-title')?$('#dr-title').value.trim():''),fresh=o.fresh!=null?o.fresh:!$('#dr-new')||$('#dr-new').checked,bgPat=o.bgPat!=null?o.bgPat:($('#dr-bg')?$('#dr-bg').value:''),bgCol=o.bgCol||($('#dr-bgcol')?$('#dr-bgcol').value:'#ffc21a');
 const ui=!o.quiet;if(ui)modal(`<h2>Đang chuẩn bị nét vẽ…</h2><p class="note" id="dr-st">Đang nạp ảnh…</p><div class="prog"><i id="dr-pg" style="width:3%"></i></div>`);const say=(t,p)=>{const a=$('#dr-st'),b=$('#dr-pg');if(a)a.textContent=t;if(b&&p!=null)b.style.width=(p*100)+'%';if(o.log)o.log(t)};
 try{let id=o.id||await loadVisual(file);{const m=MEDIA[id];if(m&&Math.max(m.w,m.h)<900&&o.upscale!==false){say('Ảnh nhỏ: AI làm nét ảnh ×4 để nét vẽ rõ hơn…',.08);try{id=await upscaleMedia(id)}catch(e){}}}const A=await drAnalyze(id,t=>say(t,.15));const scenes=[];
  for(let i=0;i<styles.length;i++){const st=styles[i];say(`Đang tính nét: ${DR_BY[st][1]}`,.3+.65*i/styles.length);await new Promise(r=>setTimeout(r,0));const ST=drStrokes(A,st);
   const texts=[];if(title&&i===0)texts.push(newText({text:title,font:'Be Vietnam Pro',weight:900,size:64,color:'#1c1c1c',y:4.5,maxW:92,shadow:'none',anIn:'pop',start:.1,inD:.4}));
   if(styles.length>1)texts.push(newText({text:DR_BY[st][1],font:'Be Vietnam Pro',weight:800,size:50,color:'#ffffff',y:title&&i===0?10:4.5,maxW:90,box:'box',boxColor:'#1c1c1c',boxOp:.85,shadow:'none',anIn:'pop',start:.15,inD:.35}));
   const s=newScene({dur:(ref==='intro'?1.2:.35)+dur+1.8,manualDur:true,trans:{type:i<styles.length-1?'fade':'none',d:.5},bg:{...newScene().bg,type:'sketch',media:id,style:st,ref:i===0?ref:'corner',hold:1.6,motion:'none',paper:'',bgPat,bgCol},texts});drTiming(s);scenes.push(s)}
  if(fresh){await saveProjectNow();const keepMusic={...P.music},keepVoice={...P.voice},keepChars=P.chars;P={...sample(),id:uid(),name:'Vẽ phác thảo',scenes,autoDur:false,music:keepMusic,voice:keepVoice,chars:keepChars};{const asp=o.aspect||($('#dr-asp')&&$('#dr-asp').value)||'';if(asp&&ASPECTS[asp]){P.aspect=asp;P.w=ASPECTS[asp][0];P.h=ASPECTS[asp][1]}}HS=[];HI=-1;selS=0;selT=0;setupPreview()}else{P.scenes.push(...scenes);selS=P.scenes.length-scenes.length}
  commit();renderAll();if(ui)hideModal();toast(`Đã chuẩn bị ${scenes.length} bức vẽ · ${A.face?'đã thấy khuôn mặt':'không thấy khuôn mặt (vẫn vẽ được)'}`);return scenes}
 catch(e){if(ui)hideModal();throw e}}

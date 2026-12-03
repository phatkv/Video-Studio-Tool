
/* ---------- iPhone HEIC photos ----------
   Chrome / Edge / Firefox cannot show HEIC pictures (they are HEVC-coded, a patent-licensed format), but most
   computers have an HEVC decoder that WebCodecs can use. heicToJpeg reads the HEIF container (ISO-BMFF boxes: the
   primary item, its tiles, their positions, size and rotation), decodes each tile with VideoDecoder, puts the grid
   together, turns it as the photo says and returns a JPEG File. No codec is bundled: where the computer has no HEVC
   decoder it throws and the caller explains what to do. */
const isHeic=f=>/\.(heic|heif)$/i.test(f.name||'')||/heic|heif/i.test(f.type||'');
function heifParse(buf){const dv=new DataView(buf),u8=new Uint8Array(buf),T=o=>String.fromCharCode(u8[o],u8[o+1],u8[o+2],u8[o+3]);
 const boxes=(s,e)=>{const out=[];let o=s;while(o+8<=e){let sz=dv.getUint32(o),h=8;const t=T(o+4);if(sz===1){sz=Number(dv.getBigUint64(o+8));h=16}else if(sz===0)sz=e-o;if(sz<h)break;out.push({t,s:o+h,e:o+sz});o+=sz}return out};
 const meta=boxes(0,u8.length).find(b=>b.t==='meta');if(!meta)throw new Error('không thấy meta');const M=boxes(meta.s+4,meta.e),get=t=>M.find(b=>b.t===t);
 const rd=(o,n)=>n===0?0:n===1?u8[o]:n===2?dv.getUint16(o):n===4?dv.getUint32(o):Number(dv.getBigUint64(o));
 const pitm=get('pitm'),pv=u8[pitm.s],primary=pv?dv.getUint32(pitm.s+4):dv.getUint16(pitm.s+4);
 /* item types */
 const types={},iinf=get('iinf'),iv=u8[iinf.s];let o=iinf.s+4+(iv?4:2);for(const b of boxes(o,iinf.e)){if(b.t!=='infe')continue;const v=u8[b.s];let p=b.s+4;const id=v>=3?dv.getUint32(p):dv.getUint16(p);p+=(v>=3?4:2)+2;types[id]=T(p)}
 /* where each item's bytes are */
 const loc={},il=get('iloc'),lv=u8[il.s];o=il.s+4;const os=u8[o]>>4,ls=u8[o]&15,bs=u8[o+1]>>4,is=lv?u8[o+1]&15:0;o+=2;const n=lv<2?dv.getUint16(o):dv.getUint32(o);o+=lv<2?2:4;
 const idat=get('idat');
 for(let k=0;k<n;k++){const id=lv<2?dv.getUint16(o):dv.getUint32(o);o+=lv<2?2:4;let cm=0;if(lv){cm=dv.getUint16(o)&15;o+=2}o+=2;const base=rd(o,bs);o+=bs;const ec=dv.getUint16(o);o+=2;const ex=[];
  for(let x=0;x<ec;x++){if(lv&&is)o+=is;const off=rd(o,os);o+=os;const len=rd(o,ls);o+=ls;ex.push([(cm===1&&idat?idat.s:0)+base+off,len])}loc[id]=ex}
 const data=id=>{const ex=loc[id]||[],tot=ex.reduce((a,e)=>a+e[1],0),out=new Uint8Array(tot);let p=0;for(const[s,l]of ex){out.set(u8.subarray(s,s+l),p);p+=l}return out};
 /* which tiles make the picture */
 const dimg={},iref=get('iref');if(iref){const rv=u8[iref.s],w=rv?4:2;for(const b of boxes(iref.s+4,iref.e)){if(b.t!=='dimg')continue;let p=b.s;const from=rd(p,w);p+=w;const c=dv.getUint16(p);p+=2;const to=[];for(let k=0;k<c;k++){to.push(rd(p,w));p+=w}dimg[from]=to}}
 /* properties: decoder setup, size, rotation, mirror */
 const iprp=get('iprp'),PB=boxes(iprp.s,iprp.e),props=boxes(PB.find(b=>b.t==='ipco').s,PB.find(b=>b.t==='ipco').e),ipma=PB.find(b=>b.t==='ipma'),assoc={};
 {const v=u8[ipma.s],fl=u8[ipma.s+3];let p=ipma.s+4;const c=dv.getUint32(p);p+=4;for(let k=0;k<c;k++){const id=v<1?dv.getUint16(p):dv.getUint32(p);p+=v<1?2:4;const m=u8[p++],L=[];for(let j=0;j<m;j++){const ix=fl&1?dv.getUint16(p)&0x7fff:u8[p]&0x7f;p+=fl&1?2:1;if(ix)L.push(props[ix-1])}assoc[id]=L}}
 const prop=(id,t)=>(assoc[id]||[]).find(b=>b.t===t);
 return{primary,types,data,dimg,prop,u8,dv}}
const hevcCodec=c=>{const sp=c[1]>>6,tier=(c[1]>>5)&1,pi=c[1]&31;let cf=(c[2]<<24|c[3]<<16|c[4]<<8|c[5])>>>0,r=0;for(let i=0;i<32;i++){r=(r<<1)|(cf&1);cf>>>=1}
 const cons=[...c.slice(6,12)];while(cons.length&&!cons[cons.length-1])cons.pop();return 'hvc1.'+['','A','B','C'][sp]+pi+'.'+(r>>>0).toString(16)+'.'+(tier?'H':'L')+c[12]+(cons.length?'.'+cons.map(x=>x.toString(16)).join('.'):'')};
async function heicToJpeg(file){if(!('VideoDecoder' in window))throw new Error('trình duyệt không có WebCodecs');
 const H=heifParse(await file.arrayBuffer()),id=H.primary,grid=H.types[id]==='grid',tiles=grid?H.dimg[id]||[]:[id];if(!tiles.length)throw new Error('không thấy ảnh trong tệp');
 const hb=H.prop(tiles[0],'hvcC');if(!hb)throw new Error('không thấy cấu hình HEVC');const desc=H.u8.slice(hb.s,hb.e),cfg={codec:hevcCodec(desc),description:desc,hardwareAcceleration:'no-preference'};
 if(!(await VideoDecoder.isConfigSupported(cfg)).supported)throw new Error('máy không có bộ giải mã HEVC');
 let rows=1,cols=1,W,Ht;if(grid){const g=H.data(id),big=g[1]&1;rows=g[2]+1;cols=g[3]+1;const dv=new DataView(g.buffer,g.byteOffset);W=big?dv.getUint32(4):dv.getUint16(4);Ht=big?dv.getUint32(big?8:6):dv.getUint16(6)}
 const frames=[];let err=null;const dec=new VideoDecoder({output:f=>frames.push(f),error:e=>err=e});dec.configure(cfg);
 tiles.forEach((t,i)=>dec.decode(new EncodedVideoChunk({type:'key',timestamp:i*1000,data:H.data(t)})));await dec.flush();dec.close();if(err)throw err;
 frames.sort((a,b)=>a.timestamp-b.timestamp);if(frames.length!==tiles.length){frames.forEach(f=>f.close());throw new Error('giải mã thiếu ô ảnh')}
 const tw=frames[0].displayWidth,th=frames[0].displayHeight;if(!grid){W=tw;Ht=th}
 const c=document.createElement('canvas');c.width=W;c.height=Ht;const x=c.getContext('2d');frames.forEach((f,i)=>{x.drawImage(f,(i%cols)*tw,Math.floor(i/cols)*th);f.close()});
 /* turn (irot: quarter turns anticlockwise) and mirror (imir) as the photo says */
 const ir=H.prop(id,'irot'),rot=ir?(H.u8[ir.s]&3):0,im=H.prop(id,'imir'),mir=im?(H.u8[im.s]&1):-1;let out=c;
 if(rot||mir>=0){out=document.createElement('canvas');const sw=rot%2;out.width=sw?Ht:W;out.height=sw?W:Ht;const y=out.getContext('2d');y.translate(out.width/2,out.height/2);/* turn first, then mirror (imir axis 0 = left-right flip) */if(mir===0)y.scale(-1,1);else if(mir===1)y.scale(1,-1);y.rotate(-rot*Math.PI/2);y.drawImage(c,-W/2,-Ht/2)}
 const blob=await new Promise(r=>out.toBlob(r,'image/jpeg',.92));return new File([blob],file.name.replace(/\.(heic|heif)$/i,'')+'.jpg',{type:'image/jpeg'})}

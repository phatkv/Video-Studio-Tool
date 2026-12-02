"""Weight-only int8 (per output channel) for Conv/ConvTranspose/Gemm/MatMul weights: int8 initializer -> DequantizeLinear -> fp32.
ONNX Runtime folds the DequantizeLinear chains at load (session option session.disable_quant_qdq=1), so inference stays fp32."""
import onnx, numpy as np, sys
from onnx import numpy_helper, helper
src,dst=sys.argv[1],sys.argv[2]
m=onnx.load(src);g=m.graph;inits={i.name:i for i in g.initializer}
uses={}
for n in g.node:
  for k,x in enumerate(n.input):uses.setdefault(x,[]).append((n,k))
new_nodes=[];cnt=0
for name,init in list(inits.items()):
  us=uses.get(name,[])
  if not us or any(not((n.op_type in('Conv','ConvTranspose','Gemm','MatMul') and k==1)) for n,k in us):continue
  W=numpy_helper.to_array(init)
  if W.dtype!=np.float32 or W.size<4096 or W.ndim<2:continue
  op=us[0][0].op_type
  if len({n.op_type for n,k in us})>1:continue
  if op=='ConvTranspose':ax=1
  elif op=='Conv':ax=0
  elif op=='Gemm':ax=0 if any(a.name=='transB' and a.i==1 for a in us[0][0].attribute) else 1
  else:
    if W.ndim!=2:continue
    ax=1
  red=tuple(i for i in range(W.ndim) if i!=ax)
  s=np.abs(W).max(axis=red)/127.0;s[s==0]=1e-8
  shp=[1]*W.ndim;shp[ax]=-1
  q=np.clip(np.round(W/s.reshape(shp)),-127,127).astype(np.int8)
  g.initializer.remove(init)
  g.initializer.extend([numpy_helper.from_array(q,name+'_q'),numpy_helper.from_array(s.astype(np.float32),name+'_s'),numpy_helper.from_array(np.zeros_like(s,dtype=np.int8),name+'_z')])
  new_nodes.append(helper.make_node('DequantizeLinear',[name+'_q',name+'_s',name+'_z'],[name],axis=ax,name=name+'_dq'));cnt+=1
for n in reversed(new_nodes):g.node.insert(0,n)
if all(o.version<13 for o in m.opset_import if o.domain in('','ai.onnx')):
  for o in m.opset_import:
    if o.domain in('','ai.onnx'):o.version=13
onnx.save(m,dst);print('quantized',cnt)

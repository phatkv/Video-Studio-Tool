"""(Đợt 4 recipe, dynamic int8.) Đợt 5 ships the weight-only int8 version made with luong-tu-hoa-trong-so.py from tmp-model/opt.onnx.
Build embed/depth-anything-v2-s.onnx.js: Depth Anything V2 Small (Apache-2.0), int8, for ONNX Runtime Web 1.17.
Needs: pip install onnx onnxruntime. Run from the bundle root: python3 ma-nguon/tao-mo-hinh-chieu-sau.py"""
import base64, os, urllib.request
import onnx, onnxruntime as ort
from onnx import inliner
from onnxruntime.quantization import quantize_dynamic, QuantType
URL = 'https://github.com/fabio-sim/Depth-Anything-ONNX/releases/download/v2.0.0/depth_anything_v2_vits.onnx'
os.makedirs('tmp-model', exist_ok=True)
src = 'tmp-model/vits.onnx'
if not os.path.exists(src):
    print('Downloading', URL); urllib.request.urlretrieve(URL, src)
m = inliner.inline_local_functions(onnx.load(src)); onnx.save(m, 'tmp-model/inl.onnx')
so = ort.SessionOptions(); so.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_BASIC
so.optimized_model_filepath = 'tmp-model/opt.onnx'
ort.InferenceSession('tmp-model/inl.onnx', so, providers=['CPUExecutionProvider'])
quantize_dynamic('tmp-model/opt.onnx', 'tmp-model/q8.onnx', weight_type=QuantType.QUInt8, op_types_to_quantize=['MatMul', 'Gemm'])
m = onnx.load('tmp-model/q8.onnx'); used = {n.domain for n in m.graph.node}
keep = [o for o in m.opset_import if o.domain in used or o.domain == '']
del m.opset_import[:]; m.opset_import.extend(keep); onnx.save(m, 'tmp-model/q8.onnx')
data = open('tmp-model/q8.onnx', 'rb').read()
os.makedirs('embed', exist_ok=True)
with open('embed/depth-anything-v2-s.onnx.js', 'w') as f:
    f.write('window.__EMBED=window.__EMBED||{};window.__EMBED["depth-anything-v2-s.onnx"]="' + base64.b64encode(data).decode() + '";\n')
print('ok', len(data) // 1048576, 'MB')

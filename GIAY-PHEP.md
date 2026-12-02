# Thành phần của bên thứ ba trong gói

| Thành phần | Thư mục | Giấy phép | Nguồn |
|---|---|---|---|
| mp4-muxer 5.2.2 (nhúng trong index.html) | — | MIT | npmjs.com/package/mp4-muxer |
| mp4box.js 0.5.2 | `vendor/` | BSD-3-Clause | github.com/gpac/mp4box.js |
| ONNX Runtime Web 1.31.1 (giọng AI và Camera điện ảnh AI) | `embed/ort.all.min.js.js`, `embed/ort-wasm-simd-threaded.jsep.*` | MIT | github.com/microsoft/onnxruntime |
| piper-phonemize (bản wasm @diffusionstudio/piper-wasm 1.0.0) | `piper/`, `embed/piper_phonemize.wasm.js` | MIT | github.com/diffusion-studio/piper-wasm |
| Dữ liệu phát âm espeak-ng | `embed/espeak-data.wasm.js` | GPL-3.0 | github.com/rhasspy/espeak-ng |
| Depth Anything V2 Small (bản ONNX lượng tử hoá int8) | `embed/depth-anything-v2-s.onnx.js` | Apache-2.0 (`giay-phep/depth-anything-v2-LICENSE.txt`) | github.com/DepthAnything/Depth-Anything-V2 · bản ONNX: github.com/fabio-sim/Depth-Anything-ONNX |
| IS-Net (DIS) general-use, trọng số int8 — tách chủ thể | `embed/isnet-general.onnx.js` | Mã nguồn Apache-2.0 (`giay-phep/is-net-DIS-LICENSE.txt`); trọng số huấn luyện trên bộ dữ liệu DIS5K, xem lưu ý bên dưới | github.com/xuebinqin/DIS · bản ONNX: github.com/danielgatis/rembg |
| MI-GAN 512 Places2, trọng số int8 — vá nền | `embed/migan-512.onnx.js` | MIT, cả trọng số (`giay-phep/mi-gan-LICENSE.txt`) | github.com/Picsart-AI-Research/MI-GAN |
| axe-core 4.14 (chỉ dùng trong bài kiểm thử) | `ma-nguon/kiem-thu/du-lieu/` | MPL-2.0 | github.com/dequelabs/axe-core |
| RIFE v4.6 (nội suy khung hình) | `embed/rife-v4.6.onnx.js` | Trọng số RIFE: MIT (Practical-RIFE). Bản ONNX lấy từ dự án vs-mlrt (mã nguồn GPL-3.0) | github.com/hzwer/Practical-RIFE · github.com/AmusementClub/vs-mlrt |
| Real-ESRGAN general x4v3 (làm nét ảnh) | `embed/realesr-general-x4v3.onnx.js` | BSD-3-Clause (`giay-phep/real-esrgan-LICENSE.txt`) | github.com/xinntao/Real-ESRGAN |
| Nhận giọng tiếng Việt Zipformer (VietASR), trong gói phụ đề AI tách riêng | `embed/asr-vi-*.js` | Apache-2.0 (`giay-phep/vietasr-LICENSE.txt`); mô hình được huấn luyện thêm trên dữ liệu gán nhãn tự động | github.com/zzasdf/VietASR · bản ONNX: github.com/k2-fsa/sherpa-onnx |
| Nhận giọng tiếng Anh Zipformer small (icefall, LibriSpeech), trong gói phụ đề AI | `embed/asr-en-*.js` | Apache-2.0; dữ liệu LibriSpeech CC BY 4.0 (ghi nguồn: Panayotov và cộng sự, 2015) | github.com/k2-fsa/icefall · bản ONNX: github.com/k2-fsa/sherpa-onnx |
| Dò khuôn mặt Ultra-Light-Fast-Generic-Face-Detector-1MB (RFB-320), trong gói camera AI | `embed/face-rfb320.onnx.js` | MIT (Linzai, 2019) | github.com/Linzaer/Ultra-Light-Fast-Generic-Face-Detector-1MB |
| Giọng AI tiếng Anh Piper `en_US-ljspeech-high` (trọng số lưu fp16) | `embed/en_US-ljspeech-high.onnx.js` | Dữ liệu LJ Speech: public domain | huggingface.co/rhasspy/piper-voices (en/en_US/ljspeech/high) |
| 25 font (Fontsource) | `fonts/` | SIL Open Font License 1.1 / Apache 2.0 | fontsource.org |

Dữ liệu espeak-ng theo GPL-3.0: mã nguồn có tại địa chỉ trên. Nếu bạn phân phối lại gói này, hãy giữ file này đi kèm.

Giọng AI bạn tự thêm vào `voices/` có giấy phép riêng. Công cụ tự tạo file ghi nguồn khi xuất video; xem HUONG-DAN.md.

**Lưu ý về IS-Net:** mã nguồn và tệp mô hình được phát hành theo Apache-2.0, nhưng mô hình được huấn luyện trên bộ dữ liệu DIS5K, mà điều khoản của bộ dữ liệu có thể giới hạn mục đích sử dụng. Nếu bạn bán sản phẩm có kèm mô hình này, nên tự kiểm tra lại; có thể tắt tính năng tách chủ thể trong thẻ Cảnh.

**Chế độ giấy phép thương mại rõ ràng** (thẻ Xuất) tắt các mô hình có điểm cần tự kiểm tra (IS-Net, RIFE, nhận giọng tiếng Việt) và chỉ dùng các mô hình còn lại.

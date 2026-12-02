# Kịch bản video demo

Thư mục này chứa kịch bản của 2 video demo và một script dựng lại video tự động.

| Tệp | Nội dung |
|---|---|
| `kich-ban-dot-4.json` | Demo Đợt 4: 5 cảnh camera điện ảnh AI (đẩy máy, xoay quanh, chuyển nét, trượt ngang, bay FPV) |
| `kich-ban-dot-5.json` | Demo Đợt 5: chữ sau chủ thể, cọ chuyển động (nước + mây), vá nền, cẩu máy, FPV |
| `kich-ban-dot-6.json` | Demo Đợt 6: đường máy quay tự vẽ (3 điểm khoá) và chuyển cảnh bay xuyên 3D, cùng 5 ảnh như Đợt 5 |
| `dung-video-demo.py` | Dựng video MP4 từ một kịch bản + 5 ảnh, bằng chính công cụ |

Kịch bản là tệp dự án bình thường: mọi thiết lập máy quay, không khí, tông màu, chữ, chuyển cảnh và vùng tô cọ chuyển động đều nằm trong đó. **Ảnh không đi kèm.** Mục `"demo"` trong tệp ghi cảnh nào cần ảnh gì.

## Ảnh dùng trong demo
Là ảnh ví dụ của Depth Anything V2, tại github.com/DepthAnything/Depth-Anything-V2 → `assets/examples`:
- Đợt 4: `demo02.jpg`, `demo04.jpg`, `demo12.jpg`, `demo16.jpg`, `demo06.jpg`
- Đợt 5 và Đợt 6: `demo16.jpg`, `demo09.jpg`, `demo04.jpg`, `demo02.jpg`, `demo06.jpg`

Chỉ nên dùng để thử. Nguồn gốc bản quyền của các ảnh này không rõ, nên đừng đăng video demo lên mạng. Khi làm thật, hãy dùng ảnh của bạn.

## Cách 1: mở trong công cụ (không cần cài gì)
1. Mở `index.html` của gói → thẻ **Xuất** → **Nhập dự án (.json)** → chọn tệp kịch bản.
2. Ở từng cảnh: thẻ **Cảnh** → **Chọn ảnh/video** → chèn ảnh.
3. Đợi AI phân tích ảnh (dòng trạng thái trong nhóm Camera điện ảnh AI), rồi **Xuất MP4**.

Cảnh 2 của Đợt 5 có vùng tô cọ chuyển động vẽ sẵn cho mặt hồ của `demo09.jpg`. Nếu dùng ảnh khác, bấm **Xoá hết** trong nhóm 🌊 Cọ chuyển động rồi tô lại.

## Cách 2: dựng tự động bằng script
Cần Python 3 và Chrome hoặc Edge đã cài sẵn:
```
pip install playwright
python3 dung-video-demo.py kich-ban-dot-5.json --anh ~/Downloads/anh-demo
```
- `--anh`: thư mục ảnh, hoặc liệt kê 5 tệp. Nếu tên tệp trùng với tên ghi trong kịch bản, ảnh được xếp đúng cảnh. Nếu không trùng, ảnh được xếp theo thứ tự tên.
- `--do-phan-giai 720`: dựng nhanh hơn. Mặc định là 1080.
- `--khung`: chỉ lưu 3 khung hình xem trước cho mỗi cảnh, không xuất MP4.
- `--an`: chạy ẩn cửa sổ. Trên Mac nên để hiện cửa sổ (mặc định) để Chrome dùng được GPU.
- `--phan-mem`: dùng GPU giả lập, cho máy chủ không có card đồ hoạ.

Script in ra AI đang chạy bằng **GPU (WebGPU)** hay **CPU (WebAssembly)**, thời gian phân tích ảnh và thời gian xuất video. Đây cũng là cách nhanh để đo xem máy bạn chạy mượt tới đâu.

## Demo Đợt 8 (kich-ban-dot-8.json)
Camera 2.5D trên video nền, giọng AI tiếng Anh, phụ đề tiếng Anh tự động, cắt cảnh đúng phách nhạc.
Cần: 2 video + 2 ảnh (tên tệp trong mục "demo" của kịch bản), một giọng Piper tiếng Anh (.onnx + .onnx.json, ví dụ en_US-ljspeech-medium, dữ liệu LJ Speech public domain) và một tệp nhạc.

    python3 dung-video-demo.py kich-ban-dot-8.json --anh ~/demo8 --giong ~/giong/en_US-ljspeech-medium --nhac nhac.wav

Mỗi cảnh mặc định 4 phách và tự kéo dài thêm từng 4 phách cho tới khi đủ giọng đọc (`--phach N` để đổi).

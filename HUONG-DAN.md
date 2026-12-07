# Xưởng Video Shorts — bản chạy offline

Công cụ dựng video dọc (Shorts/TikTok/Reels) chạy hoàn toàn trong trình duyệt. Không cần cài đặt, không cần mạng sau khi giải nén. Riêng tính năng ✨ Claude viết kịch bản chỉ chạy khi mở trong Claude.

## Chọn bản tải về
| Tệp | Dùng khi |
|---|---|
| `xuong-video-shorts-day-du.zip` | Muốn dùng ngay mọi tính năng camera và video (đã có sẵn gói camera + video) |
| `xuong-video-shorts-nhe.zip` | Chỉ cần dựng video cơ bản, giọng AI; tải thêm gói khi cần |
| `goi-camera-AI.zip` | Camera điện ảnh AI: chiều sâu, tách chủ thể, vá nền |
| `goi-video-AI.zip` | Quay chậm mượt (RIFE), làm nét ảnh (Real-ESRGAN) |
| `goi-phu-de-AI.zip` | Phụ đề tự động tiếng Việt + tiếng Anh |

Mỗi gói giải nén **vào cùng chỗ** với thư mục công cụ (các tệp vào `embed/`). Thẻ **Xuất → 📦 Gói mô hình AI** cho biết gói nào đã có.

## Mở công cụ
1. Giải nén file .zip, **giữ nguyên cấu trúc thư mục**.
2. Mở `index.html` bằng **Chrome hoặc Edge** trên máy tính (nhấp đúp, hoặc kéo file vào trình duyệt).
3. Lần đầu mở, chọn một trong 8 cách làm video (từ chủ đề, từ ảnh/video, dán kịch bản, hoạt hình nhân vật, video học cho bé, bán hàng, vẽ phác thảo, người que). Muốn làm video khác lúc nào cũng được: nút **✨ Tạo video mới** trên cùng.
4. Dự án tự lưu trong trình duyệt, kèm cả ảnh, video, nhạc và giọng đã tạo. Muốn mang sang máy khác: thẻ **Xuất → Xuất dự án (.json)**. File .json chỉ có nội dung, không kèm ảnh/video.

> Dữ liệu lưu theo từng “nơi mở”. Mở `index.html` ở thư mục khác, hoặc ở trình duyệt khác, sẽ là một kho dự án riêng.

## Có sẵn trong gói
| Thư mục | Nội dung |
|---|---|
| `index.html` | Toàn bộ công cụ |
| `embed/asr-vi-*.js` | (không có sẵn) Gói phụ đề AI tách riêng, giải nén `goi-phu-de-AI.zip` vào đây |
| `piper/`, `embed/` | Bộ chạy AI offline: ONNX Runtime 1.31 (WebGPU/WebAssembly, chạy ở luồng nền), giọng Piper + dữ liệu phát âm espeak-ng, mô hình chiều sâu Depth Anything V2 |
| `vendor/` | mp4box.js, giúp xuất video có video nền nhanh hơn khoảng 16 lần |
| `fonts/` | 25 font có dấu tiếng Việt, dùng khi không có mạng |
| `voices/` | Nơi đặt giọng AI để cài sẵn vào gói |
| `them-giong.py` | Lệnh cài giọng AI vào gói |
| `ma-nguon/` | Mã nguồn từng phần, lệnh build và các bài kiểm thử |
| `ma-nguon/kiem-thu/` | Bộ kiểm thử: `python3 chay-tat-ca.py` (cần `pip install playwright`, Chrome/Edge, ffmpeg). Ảnh demo đặt ở `ma-nguon/demo/anh` hoặc biến `ANH_DEMO`; giọng thử ở `du-lieu/giong` hoặc biến `GIONG_THU` |
| `ma-nguon/demo/` | Kịch bản 2 video demo (.json, mở bằng Xuất → Nhập dự án) và script dựng lại video demo tự động; xem `DOC-TRUOC.md` |

## Giọng AI (có trong video xuất ra)
Giọng của máy (Windows/macOS) chỉ để nghe thử. Muốn giọng có trong MP4, có 3 cách:

**Cách 1 — cài sẵn vào gói (khuyên dùng, mở lên là có).**
1. Tải giọng: mỗi giọng gồm 2 file `<tên>.onnx` và `<tên>.onnx.json`. Gợi ý giọng cho phép dùng thương mại:
   - Tiếng Việt: `vi_VN-vais1000-medium` (CC BY 4.0, cần ghi nguồn), tại huggingface.co/rhasspy/piper-voices → vi/vi_VN/vais1000/medium
   - Tiếng Việt nhiều giọng: huggingface.co/quangdung/Piper_checkpoint (MIT, cần đăng nhập)
   - Tiếng Anh: `en_US-ljspeech-high` (public domain), tại huggingface.co/rhasspy/piper-voices → en/en_US/ljspeech/high
2. Chép cả 2 file vào thư mục `voices/`.
3. Chạy `python3 them-giong.py` (Windows: `py them-giong.py`).
4. Mở lại `index.html`. Giọng hiện trong thẻ **Âm thanh** với nhãn “Có sẵn”.

**Cách 2 — nạp trong công cụ:** thẻ Âm thanh → **＋ Thêm giọng AI**, chọn cả 2 file. Giọng được nhớ trong trình duyệt đó.

**Cách 3 — mang giọng đã nạp sang gói:** ở bản công cụ đã nạp giọng, bấm **⬇** cạnh giọng trong Thư viện giọng AI để tải 2 file. Sau đó làm theo Cách 1.

Giọng ryan, lessac, vivos, 25hours bị từ chối vì dữ liệu huấn luyện không cho phép dùng thương mại. Khi xuất video, công cụ tự tạo file **ghi nguồn** cho giọng cần ghi nguồn.

## 🎬 Camera điện ảnh AI (biến ảnh tĩnh thành cảnh quay)
1. Tạo cảnh có **ảnh** làm nền (thẻ Cảnh → Loại nền: Ảnh / video).
2. Ở nhóm **Camera điện ảnh AI**, bấm một kiểu dựng sẵn (Quảng cáo sản phẩm, Du lịch, Kịch tính…) hoặc chọn **Chuyển động máy quay**.
3. Lần đầu, AI đo chiều sâu ảnh (5–20 giây, chỉ một lần cho mỗi ảnh). Trong lúc chờ, xem trước dùng bản ước lượng nhanh.
4. Tinh chỉnh: độ mạnh, không khí (bụi, tuyết, mưa, cánh hoa…), tông màu, xoá phông, sương, rung tay máy, vệt sáng, hạt phim.
5. Bấm **👁 Xem bản đồ chiều sâu** để kiểm tra: trắng là gần, đen là xa.

### Tách chủ thể, chữ sau chủ thể, cọ chuyển động (Đợt 5)
- **Tách chủ thể & vá nền** (mặc định Bật): lần đầu AI cần thêm vài giây để tách và vá nền. Bấm **Chủ thể** / **Nền đã vá** để xem kết quả.
- **Sửa vùng chủ thể:** trong nhóm Camera điện ảnh AI → ✂️ Sửa vùng chủ thể → ＋ Thêm / － Bớt, tô trên khung xem trước (vùng xanh là chủ thể) → ✓ Xong, vá lại nền.
- **Chữ sau chủ thể:** chọn lớp chữ ở thẻ Chữ → tick "Đặt chữ phía sau chủ thể". Đặt chữ to ở phía trên, chỗ đầu người/vật chồng lên chữ là đẹp nhất.
- **Cọ chuyển động:** thẻ Cảnh → 🌊 Cọ chuyển động → 🖌 Tô vùng (kéo trên khung xem trước) → ➜ Vẽ hướng chảy (kéo theo hướng nước/mây đi) → ✓ Xong, xem thử. Mũi tên dài = chảy xa hơn mỗi vòng; chỉnh "Tốc độ chảy".
- **Máy chạy AI:** mục "Bộ chạy AI" cho biết đang dùng GPU (WebGPU) hay CPU. Trên Mac chip M, Chrome/Edge dùng GPU, nhanh hơn nhiều.

### Đường máy quay, bay xuyên 3D, quay chậm (Đợt 6)
- **Tự vẽ đường máy quay:** Chuyển động máy quay → "✏️ Tự vẽ đường máy quay". Kéo thanh thời gian tới chỗ cần, bấm ＋ Điểm khoá, rồi chỉnh thanh trượt hoặc kéo trên khung xem trước (Shift + kéo lên/xuống = tiến/lùi). Bấm một điểm trong danh sách để nhảy tới và sửa nó. Muốn nhanh: "Lấy từ kiểu có sẵn…".
- **Bay xuyên 3D:** thẻ Chuyển → "Bay xuyên 3D (theo chiều sâu)". Đẹp nhất giữa hai cảnh ảnh có bật Camera điện ảnh AI; đặt thời gian chuyển khoảng 0,8–1 giây.
- **Quay chậm mượt:** cảnh dùng video nền → Quay chậm ×2 hoặc ×4, Làm mượt bằng AI: Bật. AI tạo khung chen giữa khi xuất MP4 (mỗi khung mất một chút, xem tiến độ trong hộp xuất).

### Công cụ video bán hàng (Đợt 7)
- **Phụ đề tự động:** cần **gói phụ đề AI**: giải nén `goi-phu-de-AI.zip` vào thư mục công cụ (các tệp vào `embed/`). Sau đó ở thẻ Cảnh, cảnh có giọng → **💬 Phụ đề tự động**; hoặc thẻ Âm thanh → **Phụ đề cho mọi cảnh có giọng**. Sửa chữ của lớp phụ đề thoải mái: thời điểm từng cụm vẫn theo giọng. **Gỡ phụ đề:** thẻ Cảnh → **🗑 Gỡ phụ đề tự động** (chỉ cảnh đó), hoặc thẻ Âm thanh → **🗑 Gỡ phụ đề tự động ở mọi cảnh**. Chỉ lớp phụ đề tự động bị gỡ, các lớp chữ khác giữ nguyên; Ctrl+Z để hoàn tác. Ở thẻ Chữ, lớp phụ đề tự động có nhãn 💬 *phụ đề tự động*, xoá riêng bằng nút Xoá như lớp chữ thường.
- **Cắt theo nhịp:** thẻ Âm thanh → chọn nhạc nền → **🥁 Cắt cảnh theo nhịp**, chọn số phách mỗi cảnh.
- **Video từ ảnh sản phẩm:** cột cảnh → **🛍 Từ ảnh sản phẩm**.
- **Làm nét ảnh:** thẻ Cảnh → Ảnh / video nền → **✨ Làm nét ảnh (AI ×4)** (hiện với ảnh nhỏ hơn 1600 px).
- **Bầu trời & ánh sáng:** thẻ Cảnh, nhóm 🌅 dưới Camera điện ảnh AI.

### Bổ sung (Đợt 8)
- **Mang dự án sang máy khác:** thẻ Xuất → **📦 Xuất trọn gói (.zip)**; máy kia: **Nhập dự án (.json / .zip)**. Tệp lớn hơn (chứa ảnh, video, âm thanh) nhưng mở ra là dùng được ngay. Tệp trọn gói .json của bản cũ vẫn mở được.
- **Phụ đề tiếng Anh:** thẻ Âm thanh → Ngôn ngữ của giọng → English (hoặc Tự nhận).
- **Camera điện ảnh cho video nền:** chọn cảnh dùng video → nhóm Camera điện ảnh AI → chọn chuyển động máy quay.
- **Phách nhạc:** sau khi chọn nhạc nền, dòng thời gian hiện vạch phách; kéo mép cảnh sẽ hít vào phách (giữ Alt để tắt).
- **Giấy phép:** nếu làm video bán hàng mà chưa tự kiểm tra giấy phép của IS-Net, RIFE và mô hình nhận giọng tiếng Việt, bật **⚖️ Chỉ dùng mô hình có giấy phép thương mại rõ ràng** ở thẻ Xuất.

### Video vẽ phác thảo (Đợt 9)
1. Ô **Kiểu video** (đầu cột cảnh bên trái) → **✏️ Video vẽ phác thảo từ ảnh**.
2. **Chọn ảnh…** — ảnh có một người / vật rõ ràng, càng nét càng tốt.
3. Tick một hay nhiều phong cách, chọn thời gian vẽ mỗi bức và cách hiện ảnh gốc → **Vẽ và dựng video**.
4. Đổi phong cách, màu giấy, thời gian giữ bức hoàn chỉnh ở thẻ **Cảnh** → nhóm **✏️ Bức vẽ phác thảo**. Thời gian vẽ = thời lượng cảnh − thời gian giữ.

### Hoạt hình nhân vật dễ thương cho bé (Đợt 10–13)
**Mở chỗ chọn nhân vật:** bấm **✨ Tạo video mới** (góc trên bên phải) → chọn **🎬 Hoạt hình nhân vật** → bấm vào hình để chọn nhân vật. Hoặc dùng ô **Kiểu video** ở cột trái → **🎬 Hoạt hình nhân vật dễ thương (cho bé)**.

![Ba bước mở chỗ chọn nhân vật](anh-huong-dan/chon-nhan-vat.png)

Hộp thoại chia 5 bước, nhìn là hiểu:
- **1 · Chọn nhân vật:** bấm nhóm (Em bé, Trẻ em, Bố mẹ, Ông bà, Con vật…) rồi bấm **hình** nhân vật để thêm (bấm lại để bỏ), tối đa 6. Mỗi nhân vật đã chọn có số thứ tự, và hiện ở danh sách bên dưới để đổi **tên, hình, giọng, tốc độ**; bấm **🔊 Nghe** để nghe câu đầu của nhân vật bằng đúng giọng sẽ dùng khi dựng. **＋ Ảnh của bạn** dùng ảnh nhân vật riêng.
- **2 · Kịch bản:** mỗi dòng là một cảnh — chọn **ai nói**, gõ **lời**, chọn **cử chỉ** (để “Tự chọn” thì tool đoán theo lời). Nút **＋ Nam nói / ＋ Lời dẫn / ＋ Hành động** thêm dòng; gõ xong một câu bấm **Enter** là có ngay dòng cho người nói tiếp theo; ↑ ↓ đổi thứ tự. Mỗi nhân vật có một màu riêng, dòng của ai mang màu và hình người đó. Chọn **kịch bản mẫu** thì tool tự chọn hình hợp tên (Mẹ → mẹ, Ông → ông, Mèo → mèo…). Quen gõ chữ thì bấm **✏️ Sửa dạng văn bản**.
- **3 · Bối cảnh:** bấm hình bối cảnh; “Tự chọn” cho biết tool đoán bối cảnh nào theo lời thoại. **🖼 Ảnh / video của bạn** để dùng nền thật.
- **Nhạc nền:** nhạc vui tự tạo (không bản quyền), nhạc của bạn (MP3, M4A, WAV…), giữ nhạc đang có, hoặc không nhạc.
- **4 · Xem trước & hình thức:** khung hình xem trước ghép nhân vật, bối cảnh và câu đầu tiên đúng tỉ lệ dọc / ngang / vuông, đổi gì thấy ngay. Bấm **▶ Chạy thử** để xem cả kịch bản diễn trong khung (người nói quay sang người nghe, miệng cử động, làm cử chỉ; dòng đang chạy được tô sáng). Chọn kiểu vẽ, bong bóng thoại hay phụ đề. **Kiểu bong bóng:** Tròn, Đám mây, Hét (nổ), Truyện tranh, Kẹo ngọt, Tối chữ trắng, các kiểu dễ thương **Tai thỏ 🐰, Tai mèo 🐱, Trái tim 💕, Lấp lánh ✨, Sticker**, hoặc **Tự chọn theo lời** (đang suy nghĩ / câu bỏ lửng “…” → đám mây; câu hét “!!”, chữ VIẾT HOA, “Cứu với” → hình nổ; câu yêu thương → trái tim; nhân vật vẽ kiểu dễ thương → lấp lánh; còn lại → tròn). Đổi cho từng cảnh ở thẻ Cảnh → 🎬 Hoạt hình nhân vật → Kiểu bong bóng, chọn thêm **Màu chữ đang đọc** (màu theo kiểu bong bóng, hồng, vàng, xanh dương, xanh lá, đỏ, tím, hoặc **Không tô** để hiện cả câu một màu) và **Font chữ** (25 font có sẵn + font bạn tải lên ở thẻ Chữ); nút **Dùng kiểu, màu, font bong bóng này cho mọi cảnh** để áp cho cả video. **Ẩn / hiện bong bóng:** tích **Hiện bong bóng thoại** cho từng cảnh, hoặc bấm **🙈 Ẩn bong bóng mọi cảnh** / **💬 Hiện bong bóng mọi cảnh** (thẻ Cảnh → 🎬 Hoạt hình nhân vật, hoặc thẻ Chung). Cảnh tiêu đề và cảnh kết không đổi.

![Các kiểu bong bóng thoại](anh-huong-dan/kieu-bong-bong.png)

- **5 · Nhạc nền** (như trên).
Dòng cuối hộp thoại cho biết số nhân vật, số cảnh, độ dài ước tính và nhắc khi còn thiếu (chưa có câu nào, nhân vật chưa nói câu nào); nút **Dựng hoạt hình** chỉ bấm được khi đã có lời. Đóng hộp thoại không mất bản đang soạn — mở lại là còn nguyên; **↺ Bắt đầu lại** để làm từ đầu.
Mẹo cho video học: thêm dòng `Tiêu đề: Bé học đếm` ở đầu kịch bản, chèn `[bảng: 1 2 3]` vào lời thoại để hiện thẻ chữ to; chữ trong bong bóng sẽ sáng dần theo giọng đọc. Muốn người que như cũ thì chọn **🕴 Hoạt hình người que từ kịch bản**.

1. Ô **Kiểu video** → **🎬 Hoạt hình nhân vật dễ thương (cho bé)**. Các nút thêm ở cuối bước 1:
   - **Kiểu nhân vật:** Hoạt hình (có áo quần, mặt biểu cảm) hoặc Người que.
   - **📷 Ảnh mặt thật:** chọn mỗi nhân vật 1 ảnh chân dung (đặt tên tệp trùng tên nhân vật, ví dụ `Nam.jpg`, hoặc chọn theo thứ tự xuất hiện). Ảnh nhìn thẳng, rõ mặt cho kết quả đẹp nhất.
   - **📁 Thư viện nhân vật:** chọn **một lần** thư mục chứa ảnh nhân vật (PNG nền trong suốt). Ảnh được lưu trong trình duyệt; lần sau nhân vật nào trùng tên trong kịch bản sẽ tự dùng ảnh đó, không phải chọn lại. Đặt tên ảnh như sau (hoặc mỗi nhân vật một thư mục con `Lan/` chứa `Lan.png`, `nham.png`, `noi.png`…):
     - `Nam.png` — ảnh chính (bắt buộc)
     - `Nam_blink.png` (hoặc `_nham`) — nhắm mắt → nhân vật chớp mắt
     - `Nam_talk.png` (hoặc `_noi`) — há miệng → mấp máy miệng theo giọng
     - `Nam_vay.png`, `Nam_nhay.png`, `Nam_buon.png`… (hoặc tên tiếng Anh `_wave`, `_jump`, `_sad`) — tư thế dùng khi cảnh có hành động đó
     **Chiều cao thật:** tool tự đoán theo tên nhân vật / tên tệp — trẻ em cao chuẩn, người lớn (Bố, Mẹ, Ông, Bà…) cao hơn, chó (Cún, Chó…) khoảng 6/10, mèo (Mèo…) khoảng một nửa, thú nhỏ (Thỏ, Gà, Chuột…) nhỏ hơn nữa. Tên không nói lên loài (ví dụ “Lu”) thì chọn ở thẻ **Cảnh → Ngoại hình & giọng nhân vật → Chiều cao**.
     Ảnh biến thể nên cùng kích thước khung với ảnh chính để không bị lệch. Chọn lại thư mục để cập nhật; **Xoá thư viện** để làm lại từ đầu.
   - **🖼 Nền là ảnh / video của bạn:** thay bối cảnh vẽ sẵn bằng ảnh / video thật.
2. Ở chế độ **Sửa dạng văn bản**: viết mỗi dòng dạng `Tên: lời thoại`, thêm hành động bằng `[vẫy]`, `[chạy]`, `[nhảy]`, `[hoan hô]`, `[múa]`, `[nghĩ]`, `[chỉ]`, `[buồn]`, `[giận]`, `[nhún vai]`, `[ngạc nhiên]`, `[cười]`, `[ngồi]`. Dòng `Nhân vật: Nam (nam), Lan (nữ)` khai báo giới tính để chọn giọng; dòng `Bối cảnh: công viên` chọn sân khấu.
   - **Di chuyển trong cảnh:** thêm vào lời thoại `[đi tới Lan]`, `[chạy tới Nam]`, `[đi ra]`, `[chạy ra]`, `[vào từ trái]`, `[vào từ phải]` (tiếng Anh: `[walk to Lan]`, `[run to Nam]`, `[exit]`, `[enter from left]`), hoặc viết dòng chỉ dẫn `(Lan chạy tới chỗ Nam)`, `(Bi bỏ đi)`, `(Mai bước vào)`. Nhân vật đi/chạy tới rồi đứng lại ở đó cho các câu sau; nếu không còn chỗ, cả nhóm dịch ra nhường chỗ. Nhân vật có `[vào]` lần đầu xuất hiện sẽ đứng ngoài khung cho tới lúc bước vào.
   - **Vừa đi vừa nói:** viết dòng chỉ dẫn `(Nam và Lan vừa đi vừa nói chuyện)` hoặc thêm `[đi dạo]` vào lời thoại (các từ "đi dạo", "dạo bộ", "cùng đi" cũng được nhận ra). Cả nhóm bước tại chỗ, quay người theo hướng đi, phong cảnh trôi ngược lại; việc đi dạo kéo dài qua các câu sau cho tới khi có câu "dừng lại" / "đứng lại" hoặc có người di chuyển đi chỗ khác. Mặc định cả nhóm đi về bên phải khung hình; viết "đi dạo sang trái" (hoặc "về phía bên trái") để đi sang trái.
   - **Người nghe phản ứng:** câu đùa (haha, hihi) làm người nghe cười, câu khen/hoan hô làm họ vỗ tay, câu bất ngờ làm họ ngạc nhiên, câu buồn làm họ buồn, câu chào làm họ vẫy lại, câu hỏi làm họ suy nghĩ. Phản ứng bắt đầu khoảng giữa câu nói, không cần ghi gì thêm.
3. Bật "Tạo giọng AI" (cần giọng AI ở thẻ Âm thanh) để người que nói và mấp máy miệng theo giọng.
   - **Giọng riêng cho từng nhân vật:** trong bảng 👥, bấm **➕ Thêm giọng AI** rồi chọn cùng lúc nhiều cặp `.onnx` + `.onnx.json`. Sau đó chọn giọng ở cột Giọng của nhân vật muốn đổi; nhân vật để "Tự chọn giọng hợp vai" thì công cụ tự gán giọng hợp giới tính.
4. Sửa hành động, bối cảnh, góc máy ở thẻ **Cảnh** → nhóm **🎬 Hoạt hình nhân vật**; đổi tóc, phụ kiện, màu áo, ảnh mặt ở nhóm **Ngoại hình nhân vật**.

Mẹo: ảnh có chủ thể rõ ở tiền cảnh và hậu cảnh xa (người, đồ vật, phong cảnh có lớp lang) cho hiệu ứng đẹp nhất. Độ mạnh quá cao có thể làm rách mép vật thể; giảm "Độ mạnh" nếu thấy vệt kéo dài. Đây là chuyển động máy quay trên ảnh có sẵn, không tạo ra hành động mới như mô hình tạo video (Seedance, Veo…).

## Ghi âm giọng của bạn
Thẻ **Cảnh → nhóm Giọng đọc của cảnh → 🎙 Ghi âm giọng**, nói xong bấm **■ Dừng ghi**, rồi bấm **▶** để nghe lại. Trình duyệt sẽ hỏi quyền micro lần đầu. Trong Claude, micro bị chặn: hãy dùng bản này hoặc chèn file mp3.
- Nếu bản ghi im lặng, tool báo **“Bản ghi gần như không có tiếng”**: kiểm tra micro không bị tắt tiếng, trình duyệt đang dùng đúng micro, và không có ứng dụng khác (Zalo, cuộc gọi) đang giữ micro.
- iPhone: tool vẫn phát tiếng khi máy gạt sang chế độ im lặng (Safari 16.4 trở lên).
- Video xuất ra không có tiếng? Một số trình duyệt không ghi được âm thanh vào MP4; tool sẽ cảnh báo ngay ở hộp “Video đã sẵn sàng”. Hãy xuất bằng Chrome hoặc Edge bản mới.

## Ảnh HEIC chụp từ iPhone
Chrome / Edge không tự mở được ảnh HEIC (định dạng mặc định của iPhone, nén bằng chuẩn HEVC có bản quyền). Tool tự chuyển HEIC sang JPG bằng bộ giải mã HEVC có sẵn trong máy, nên cứ chọn hoặc kéo thả ảnh HEIC như ảnh thường (làm cảnh, làm nền hoạt hình…), ảnh chụp dọc được xoay đúng chiều. Máy Mac và đa số máy Windows đời mới có sẵn bộ giải mã; nếu tool báo "máy chưa có bộ giải mã HEVC": trên Windows cài **HEVC Video Extensions** từ Microsoft Store, hoặc đổi ảnh sang JPG (iPhone: Cài đặt → Camera → Định dạng → Tương thích nhất).

## Mẫu video có sẵn
**✨ Tạo video mới → 🧩 Từ mẫu có sẵn** (hoặc cột trái → ＋ Thêm khác → Từ mẫu có sẵn). Rê chuột lên một mẫu để xem chạy thử, bấm để dùng. Sau đó chạm (bấm một lần) vào chữ trên khung: ô **Chữ** bên bảng setup được mở sẵn để bạn gõ nội dung của mình. Tích "Thêm nhạc nền hợp mẫu" để có sẵn nhạc.

## Nhạc nền
- **Nhạc theo tâm trạng:** thẻ Âm thanh → Nhạc nền → bấm một tâm trạng (Vui tươi, Nhẹ nhàng, Năng động, Cảm động, Hồi hộp, Trẻ em, Lo-fi). Tool tự sáng tác bài nhạc trong vài giây, dùng thoải mái không lo bản quyền. **🔀 Đổi bài khác** để nghe bài mới cùng tâm trạng.
- **Đồng dao, vè & bài hát thiếu nhi không lời:** ngay dưới các tâm trạng, mở **🎶 Đồng dao, vè & bài hát thiếu nhi không lời** rồi bấm một bài: 11 bài đồng dao (Chi chi chành chành, Nu na nu nống, Kéo cưa lừa xẻ…), 4 bài vè (Vè chim, Vè nói ngược, Vè con vật, Vè trái cây) và 11 bài thiếu nhi quốc tế (Kìa con bướm vàng, Ngôi sao lấp lánh, Jingle Bells…). Nhạc hộp nhạc, tự lặp cho hết video. Đồng dao và vè không có giai điệu cố định nên tool viết giai điệu theo dấu thanh của lời, kèm tiếng mõ giữ nhịp. Rê chuột lên nút để xem mấy câu đầu.
Thẻ **Âm thanh → Nhạc nền → Chọn nhạc**, hoặc **kéo thả** tệp nhạc vào danh sách cảnh bên trái. Dùng MP3, M4A, AAC, WAV hoặc OGG; tệp ghi âm dạng .amr, .caf, .wma (Zalo, iPhone) cần đổi sang MP3 trước, tool sẽ báo rõ nếu không đọc được.

## Cắt, xoay, phóng ảnh / video
Chọn cảnh có ảnh / video → thẻ **Cảnh → Ảnh / video nền**:
- **Phóng to** rồi kéo **Phần giữ lại (trái ↔ phải, trên ↔ dưới)** để chọn phần ảnh hiện trong khung — ví dụ giữ khuôn mặt khi đặt ảnh ngang vào khung dọc.
- **Xoay** 90° / 180°, **Lật gương**; **Đặt lại khung** để về như cũ.
- **Cắt đầu clip:** “Bắt đầu từ giây…”; **cắt cuối:** thời lượng cảnh.
- **✂ Tách cảnh tại vạch đang xem:** kéo vạch thời gian tới chỗ muốn cắt rồi bấm — cảnh tách làm hai, nửa sau của video nối tiếp đúng chỗ. Muốn bỏ một đoạn giữa clip: tách hai lần rồi xoá cảnh ở giữa.
- Ghép nhiều ảnh / video: kéo thả nhiều tệp vào danh sách cảnh, kéo cảnh để sắp xếp, chọn chuyển cảnh ở thẻ **Chuyển**.

## Hoạt hình 3D

![Các bước tạo hoạt hình 3D](anh-huong-dan/tao-hoat-hinh-3d.png)

Trong hộp thoại Hoạt hình nhân vật → bước 4 → **Kiểu vẽ nhân vật: 3D** (hoặc thẻ Cảnh → Ngoại hình nhân vật). Mỗi nhân vật tự nhận mô hình hợp vai: bố / mẹ / anh / chị → người lớn, ông / bà → người già, bé → mô hình nhỏ hơn, chó → chó Shiba, cáo → cáo; da, tóc, áo, quần theo màu của nhân vật. Nhân vật đi, chạy, vẫy, nhảy, ngồi… theo cử chỉ trong kịch bản; thú vật đi, phi, nhảy, ăn, cúi đầu theo kiểu của chúng. Đổi mô hình ở thẻ Cảnh → Ngoại hình nhân vật → **Mô hình 3D** (13 người, 5 thú, robot), hoặc **📦 Nhập .glb…** để dùng mô hình của bạn (Quaternius, Meshy, Mixamo… có khung xương và chuyển động; tool tự nhận chuyển động theo tên). Mô hình người và thú nằm trong gói **goi-nhan-vat-3D** (Quaternius, CC0); thiếu gói thì dùng robot mẫu.

## Bấm vào khung xem trước để chỉnh đúng thứ cần chỉnh
- **Bấm vào một nhân vật** (cảnh hoạt hình): bảng bên phải chỉ còn phần của nhân vật đó: ngoại hình, giọng, động tác trong cảnh, bong bóng thoại. Nhân vật được viền nét đứt hồng trên khung xem trước.
- **Bấm vào nền** (chỗ trống): cả khung có viền nét đứt; bảng chỉ còn phần nền. Nhóm **🖼 Đổi nền** ở đầu: **Chọn / Đổi ảnh / video nền…** để dùng ảnh hay video của bạn làm nền (cả với cảnh hoạt hình), **Dùng nền này cho mọi cảnh** để áp cho cả video; bên dưới là loại nền, bối cảnh vẽ sẵn, góc máy, màu sắc & lớp phủ.
- **Bấm vào chữ:** mở thẻ Chữ của lớp chữ đó (kéo để dời chỗ); lớp chữ đang chọn có viền nét đứt.
- Ở các nhóm nút chọn kiểu (Kiểu nhanh của chữ, chuyển cảnh, phong cách quay), nút đang dùng có nền hồng đậm, chữ trắng.
- **Sửa lời:** chạm (bấm một lần) vào chữ, hoặc nhấp đúp vào bong bóng thoại trên khung → con trỏ nhảy vào đúng ô chữ / lời thoại bên bảng setup, chữ cũ được bôi chọn sẵn → gõ lời mới (Enter xuống dòng). Bấm vào nhân vật thì nhóm **✏️ Lời thoại của cảnh** ở đầu bảng cho đổi người nói và sửa lời.
- **Kéo, đổi cỡ, xoay:** kéo nhân vật để dời chỗ, kéo ô vuông ở góc để to / nhỏ (nút **↺ Về chỗ & cỡ tự động** để bỏ). Với chữ: kéo ô góc để đổi cỡ, kéo nút tròn phía trên để xoay (Shift: từng 15°). Khi kéo, vật tự bám vào giữa khung, mép vùng an toàn và các vật khác (đường gióng xanh); giữ **Alt** để đặt tự do.
- **Giọng riêng của một nhân vật:** bấm vào nhân vật trên khung rồi mở thẻ **Âm thanh**: chỉ còn ô giọng của người đó, chọn giọng là chỉ người đó đổi.
- **Sửa kịch bản:** nút **📜 Sửa kịch bản** ở cột cảnh mở lại kịch bản đã dùng (lưu cùng dự án). Sửa rồi dựng lại là thay các cảnh của video đang mở; Ctrl+Z để quay lại.
- **Áp dụng vị trí cho chữ cùng chỗ:** thả chữ ở chỗ mới, nếu các cảnh khác có chữ nằm đúng chỗ cũ, tool hỏi **Áp dụng tất cả** (dời hết sang chỗ mới) hay **Chỉ chữ này**. Chữ ở chỗ khác không bị đụng tới. Kéo / đổi cỡ nhân vật cũng hỏi tương tự cho các cảnh mà nhân vật đó còn đứng đúng chỗ cũ.
- Thanh **🎯 Đang chỉnh** ở đầu bảng cho biết đang xem gì; bấm **Hiện mọi cài đặt** hoặc bấm một thẻ khác để thấy lại đầy đủ.

## Dòng thời gian và chọn nhiều cảnh
- Khối giọng và nhạc có sóng âm. Rê chuột lên đầu một lớp: nút loa để **tắt tiếng** lớp đó (không có trong video xuất), nút khoá để **khoá** (không kéo nhầm).
- **S** (hoặc nút ✂ Cắt): cắt cảnh làm hai tại đầu đọc.
- **Shift + bấm** cảnh: chọn một dải; **Cmd/Ctrl + bấm**: chọn từng cảnh. Thanh "Đã chọn N cảnh" cho **Nhân bản** / **Xoá** cùng lúc.

## Cài đặt chung (thẻ Chung)
Những thứ dùng lại cho cả video đặt một lần ở thẻ **Chung**: nền, bộ lọc màu, font chữ, bối cảnh hoạt hình, kiểu / màu / font bong bóng, chuyển cảnh. Mọi cảnh tự theo. Muốn một cảnh khác đi thì chọn cảnh đó và chỉnh ở thẻ Cảnh / Chữ / Chuyển — cảnh đó giữ cái riêng (thẻ Cảnh ghi rõ đã chỉnh riêng gì), bấm **↺ Về cài đặt chung** để nó theo lại.

## Xuất video và đăng lên mạng
Thẻ **Xuất**: bấm **Mẫu cho TikTok / YouTube Shorts / YouTube / Facebook Reels** để chọn sẵn cấu hình chuẩn, hoặc tự chọn **Độ phân giải** (720p → 4K), **Khung hình/giây**, **Chất lượng**, **Định dạng** (H.264 xem được mọi nơi; H.265 nhẹ hơn ~40%). Dòng dưới cho biết dung lượng ước tính. Xuất xong, mục **Đăng lên mạng** có sẵn tiêu đề, mô tả, thẻ và hashtag cho từng nền tảng: sửa nếu muốn, bấm **Sao chép**, **Tải về MP4**, rồi **Mở trang đăng** và kéo tệp vào.

## Dòng thời gian
Dòng thời gian dưới khung xem trước cuộn ngang được khi video có nhiều cảnh: cuộn chuột (hoặc kéo thanh cuộn) để đi dọc video, nút **− / +** để thu nhỏ / phóng to, **Vừa khung** để thấy cả video; Ctrl (⌘ trên Mac) + cuộn chuột để phóng to đúng chỗ con trỏ. Chọn một cảnh ở danh sách bên trái thì dòng thời gian tự cuộn tới cảnh đó.

## Phím tắt
Bấm nút ⌨ trên thanh trên cùng. Các phím chính: `Space`/`K` phát, `J`/`L` tua, `Ctrl+D` nhân bản cảnh, `Ctrl+S` lưu, mũi tên dịch chữ, `Esc` đóng hộp thoại.

## Lỗi thường gặp
- **Không xuất được MP4:** dùng Chrome/Edge bản mới trên máy tính. Safari và Firefox chưa đủ WebCodecs.
- **Giọng AI báo lỗi:** kiểm tra đủ 2 file .onnx và .onnx.json cùng tên, rồi chạy lại `them-giong.py`.
- **Font hiển thị khác:** đảm bảo thư mục `fonts/` nằm cạnh `index.html`.

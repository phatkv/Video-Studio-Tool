# Những gì đã thay đổi so với bản gốc

## Đợt 1 — sửa lỗi
- Header xuống dòng không còn làm vỡ bố cục (bố cục dạng cột flex).
- Xoá dự án cần bấm 2 lần ("Xoá hẳn?").
- Kéo dòng thời gian không còn tự đổi cảnh đang sửa; nhấp đúp vào khối để chọn cảnh.
- Bỏ lưu trùng: chỉ lưu IndexedDB; localStorage chỉ còn là bản dự phòng khi lỗi. Lịch sử hoàn tác giảm từ 100 xuống 60 bản.
- Khi gõ chỉ vẽ lại thumbnail của cảnh đang sửa.
- Báo rõ khi thiếu bộ chạy giọng AI.
- Thẻ cảnh, tab, lớp chữ dùng được bằng bàn phím.

## Đợt 1 — tính năng mới
- Dòng thời gian: kéo mép khối để đổi thời lượng.
- Kéo thả để sắp xếp cảnh; Alt+↑/↓ bằng bàn phím.
- 🎙 Ghi âm giọng cho từng cảnh.
- Xuất phụ đề .SRT/.VTT; làm hàng loạt có kèm .SRT.
- Kiểu chữ "Shorts cụm từ": hiện từng cụm 1–5 từ theo nhịp giọng.
- Video nền: cắt đầu clip, giữ tiếng gốc và chỉnh âm lượng.
- Trạng thái lưu trên header, Ctrl+S; nút vùng an toàn, toàn màn hình; chữ tự hít vào đường giữa khi kéo.
- Phím tắt J/K/L, Ctrl+D, mũi tên, Delete, Esc; nút ⌨ liệt kê phím tắt.

## Đợt 2 — nâng phần điểm thấp
- **Hiệu năng:** xuất video có video nền bằng WebCodecs + mp4box.js. Clip 720p dài 11 giây: từ 126 giây còn 7,5 giây (~16 lần). Tự quay về cách cũ nếu trình duyệt không hỗ trợ.
- **Khả năng tiếp cận:** 0 lỗi WCAG 2 A/AA theo axe-core trên cả 6 thẻ. Gồm: tương phản màu đạt chuẩn; hộp thoại giữ Tab bên trong và trả con trỏ về chỗ cũ; dòng thời gian là thanh trượt dùng phím mũi tên; link "Tới bảng thuộc tính"; nhãn cho trình đọc màn hình; chữ ghi chú tối thiểu 13px.
- **Giao diện:** nút ⚙ Nâng cao (chế độ Cơ bản ẩn thẻ Hoạt hình và nhóm ít dùng); màn hình chào lần đầu với 4 cách bắt đầu.

## Đợt 3 — gói offline
- Kèm ONNX Runtime 1.17.3, Piper phonemize (wasm) và dữ liệu espeak-ng, nhúng dạng embed/*.js để chạy khi mở thẳng từ ổ đĩa.
- Kèm 25 font tiếng Việt (Fontsource) và mp4box.js.
- `them-giong.py` cài giọng AI vào gói; giọng cài sẵn tự hiện trong công cụ.
- Nút ⬇ tải giọng đã nạp (.onnx + .onnx.json) để mang sang gói hoặc máy khác.

## Đợt 4 — 🎬 Camera điện ảnh AI (2.5D)
Biến ảnh tĩnh thành cảnh quay có chiều sâu, chạy offline hoàn toàn trong trình duyệt.
- **Bản đồ chiều sâu bằng AI:** kèm sẵn Depth Anything V2 Small (int8, ~35 MB) chạy bằng ONNX Runtime. Mỗi ảnh phân tích 1 lần (khoảng 5–20 giây), kết quả được nhớ trong trình duyệt. Có chế độ "Ước lượng nhanh" không cần mô hình.
- **Máy quay ảo 3D (WebGL):** 11 kiểu: đẩy máy vào, kéo lùi, xoay quanh chủ thể (2 chiều), trượt ngang (2 chiều), cẩu máy lên, dolly zoom kiểu Hitchcock, bay xuyên cảnh FPV, chuyển nét gần → xa, lơ lửng. Vật gần di chuyển nhanh hơn vật xa (thị sai thật), có che khuất.
- **Không khí trong không gian 3D:** bụi nắng, bokeh, tuyết, mưa, tàn lửa, cánh hoa, đom đóm; hạt di chuyển cùng máy quay.
- **Hiệu ứng ống kính:** xoá phông theo chiều sâu, sương theo chiều sâu, cảnh sống động (gió/nước/mây ở vùng xa), rung tay máy, vệt sáng light leak, hạt phim, 5 tông màu điện ảnh.
- **6 kiểu dựng sẵn một chạm** và nút "Áp dụng cho mọi cảnh ảnh" (mỗi cảnh một kiểu máy quay).
- Xem trước và video xuất ra giống nhau từng khung; trước khi xuất, công cụ tự chờ phân tích chiều sâu xong.

## Đợt 5 — Tách lớp chủ thể, chữ sau chủ thể, cọ chuyển động
- **AI chạy ở luồng nền:** ONNX Runtime 1.31 trong Web Worker, giao diện không đứng khi AI đang chạy. Dùng **WebGPU** (GPU của máy, Mac Apple Silicon dùng Metal) khi có, tự quay về WebAssembly nếu GPU lỗi hoặc treo.
- **Tách chủ thể + vá nền:** IS-Net tách người/vật chính khỏi nền, MI-GAN vẽ lại phần nền phía sau. Ảnh được dựng thành 2 lớp 3D (nền đã vá + chủ thể có mép mềm) nên khi máy quay di chuyển, phần nền lộ ra trông tự nhiên, hết vệt kéo dài ở mép. Lấy nét và xoay quanh đúng chủ thể AI tìm được.
- **Chữ phía sau chủ thể:** thẻ Chữ → "Đặt chữ phía sau chủ thể". Chạy cả khi không bật camera điện ảnh (khi đó giữ chuyển động zoom/lia thường).
- **Cọ chuyển động (cinemagraph):** tô vùng (nước, mây, khói, tóc), vẽ mũi tên chỉ hướng, vùng đó chảy lặp liền mạch. Có "Mây trời tự trôi" dùng bản đồ chiều sâu để tìm bầu trời.
- **Xem trước theo lớp:** Ảnh / Chiều sâu / Chủ thể / Nền đã vá.
- Mô hình chiều sâu đổi sang bản lượng tử hoá trọng số int8 (27 MB, chạy được trên GPU). Kết quả phân tích mỗi ảnh lưu trong trình duyệt, mở lại không phải chạy lại.
- Sửa: ảnh bị mờ nhẹ do chọn sai mức mipmap khi lấy mẫu trong nhánh rẽ của shader.
- Thêm `ma-nguon/demo/`: kịch bản 2 video demo (Đợt 4, Đợt 5) dạng tệp dự án, và `dung-video-demo.py` để dựng lại video demo trên máy bạn, có báo AI chạy bằng GPU hay CPU.

## Đợt 5.1 — Sửa chỗ còn yếu của Đợt 5
- **Vùng chủ thể chính xác hơn:** sau khi AI tách, công cụ tự bỏ đốm lẻ, lấp lỗ bên trong chủ thể, và nối thêm phần cùng độ sâu mà AI chỉ thấy mờ (ví dụ nhuỵ hoa hướng dương). Hết lỗi một nửa chủ thể bị vá mất.
- **✂️ Sửa vùng chủ thể bằng cọ:** tô Thêm / Bớt trên khung xem trước (vùng xanh), có Hoàn tác; bấm Xong là AI vá lại nền theo vùng mới. Vùng đã sửa được nhớ theo từng ảnh; có nút "Để AI tách lại".
- **Vá nền nét hơn:** MI-GAN vá vùng quanh chủ thể ở độ phân giải cao nhất (cắt sát chủ thể) thay vì cả ảnh.
- **Cọ chuyển động bớt nhoè:** trộn 3 pha lệch nhau thay cho 2, không còn nhịp mờ giữa mỗi vòng.
- **Một bộ chạy AI duy nhất:** giọng AI (Piper) chuyển sang ONNX Runtime 1.31 trong luồng nền, cùng với Camera điện ảnh. Bỏ ONNX Runtime 1.17 (thư mục `ort/`, khoảng 14 MB). Đã thử giọng tiếng Việt vi_VN-vais1000-medium.
- **Bộ kiểm thử chạy lại được:** `ma-nguon/kiem-thu/chay-tat-ca.py` chạy toàn bộ bài thử trên mọi máy (tự tìm Chrome/Edge, tự tạo video mẫu bằng ffmpeg). Thêm bài t12 cho vùng chủ thể.

## Đợt 6 — Đường máy quay, chuyển cảnh bay xuyên 3D, quay chậm mượt bằng AI
- **✏️ Tự vẽ đường máy quay:** chọn "Tự vẽ đường máy quay" trong Camera điện ảnh AI. Đặt điểm khoá ở các thời điểm, chỉnh Dời ngang/dọc, Tiến/lùi, Zoom, Nghiêng; kéo trên khung xem trước để dời máy (giữ Shift để tiến/lùi). Máy quay đi mượt qua các điểm (đường cong Catmull-Rom). "Lấy từ kiểu có sẵn…" chuyển 11 kiểu máy quay thành 3 điểm khoá để chỉnh tiếp. Có tuỳ chọn giữ chủ thể đứng yên trên khung.
- **Chuyển cảnh "Bay xuyên 3D":** máy quay lao sâu vào cảnh trước theo bản đồ chiều sâu (vật gần lao qua nhanh hơn), cảnh sau hiện ra từ cận cảnh rồi lùi về, kèm nhoè chuyển động. Cảnh không phải ảnh (màu, video) dùng phóng to 2D tương đương.
- **Quay chậm ×2 / ×4 cho video nền, làm mượt bằng AI (RIFE v4.6):** khi xuất MP4, AI tạo khung hình chen giữa 2 khung thật nên chuyển động mượt, không giật. Cũng làm mượt khi xuất 60 fps từ clip 24–30 fps. Xem trước phát chậm thường; tiếng gốc tắt khi quay chậm.
- Kịch bản demo mới `ma-nguon/demo/kich-ban-dot-6.json`; bài kiểm thử t13.

## Đợt 7 — Công cụ làm video bán hàng
- **💬 Phụ đề tự động (AI nghe lời, offline):** nhận giọng tiếng Việt (mô hình Zipformer của VietASR) từ ghi âm, mp3 hoặc giọng AI, lấy thời điểm từng từ. Thêm lớp phụ đề kiểu Shorts (từng cụm từ, nảy theo đúng lúc nói), chữ karaoke và tệp .SRT khớp từng từ. Nút ở thẻ Cảnh (từng cảnh) và thẻ Giọng & nhạc (mọi cảnh). Mô hình nằm trong **gói phụ đề AI** tách riêng (`goi-phu-de-AI.zip`, ~105 MB) để gói chính không quá nặng.
- **🥁 Cắt cảnh theo nhịp nhạc:** dò nhịp bài nhạc nền (BPM và vị trí từng phách), đặt mỗi điểm cắt (hoặc giữa mỗi chuyển cảnh) đúng phách, 2/4/8 phách mỗi cảnh; cảnh có lời đọc được giữ đủ dài.
- **🛍 Dựng video từ ảnh sản phẩm:** chọn 3–30 ảnh, nhập "Tên | Giá" mỗi dòng, tên shop và lời kêu gọi. Mỗi ảnh thành một cảnh với kiểu máy quay khác nhau, tên + giá, tên shop nằm sau sản phẩm ở cảnh đầu, lời kêu gọi ở cảnh cuối. 3 phong cách: Sang trọng, Tươi tắn, Tối giản. Có thể cắt theo nhịp nhạc luôn.
- **✨ Làm nét ảnh (Real-ESRGAN ×4):** cho ảnh nhỏ hơn 1600 px; ảnh mới thay cho mọi cảnh dùng ảnh cũ.
- **🌅 Bầu trời & ánh sáng:** thay vùng trời (AI tìm theo bản đồ chiều sâu) bằng trời xanh, hoàng hôn, giờ vàng, đêm đầy sao hoặc mây giông, có mây trôi; ánh sáng cảnh chỉnh theo bầu trời (hoặc chọn riêng: nắng vàng chiều, giờ xanh, ban đêm).
- Bài kiểm thử t14.

## Đợt 7.1 — Sửa lỗi sau đợt rà soát
- **Bớt tốn bộ nhớ:** mỗi mô hình AI chỉ còn một bản (trong luồng nền), trang không giữ bản sao sau khi nạp. Nền đã vá lưu dạng JPEG, chỉ giải nén tối đa 6 ảnh cùng lúc; GPU giữ tối đa 6 ảnh lớn, ảnh khác nạp lại khi cần. Ảnh không còn dùng trong dự án được giải phóng. Dựng 20–30 ảnh sản phẩm không còn phình RAM theo số ảnh.
- **Xuất video chờ đủ AI:** cảnh chỉ thay bầu trời, chỉ dùng cọ chuyển động hoặc chỉ đổi ánh sáng cũng được chờ AI phân tích xong trước khi xuất; mỗi khung chờ lớp nền cần dùng được giải nén xong.
- **Phụ đề tự động không còn hỏng trên GPU:** nếu WebGPU không chạy được mô hình nhận giọng, công cụ tự chạy lại bằng CPU.
- **Dựng từ ảnh sản phẩm giữ nhạc nền** (và cài đặt giọng đọc) khi làm dự án mới, nên "Cắt theo nhịp" chạy đúng.
- **Xoá dự án xoá luôn kết quả phân tích ảnh** (chiều sâu, vùng chủ thể, nền đã vá) trong trình duyệt.
- **Cảnh dùng đường máy quay tự vẽ:** bấm trúng chữ trên khung xem trước thì kéo chữ, không dời máy quay.
- Bài kiểm thử t15 (bộ nhớ, xuất video, nhạc, xoá dự án); t13 thêm phần kéo chữ; t14 thêm phần phụ đề chạy lại bằng CPU.

## Đợt 8 — Bổ sung còn thiếu
- **📦 Xuất trọn gói (.json):** kèm ảnh, video, nhạc, giọng (cả giọng AI) và kết quả AI của từng ảnh (chiều sâu, vùng chủ thể đã sửa tay, nền đã vá). Mở trên máy khác không phải chèn lại tệp, AI không phải chạy lại. "Nhập dự án" nhận cả tệp thường lẫn tệp trọn gói.
- **Phụ đề tiếng Anh:** thêm mô hình Zipformer tiếng Anh (LibriSpeech). Chọn "Ngôn ngữ của giọng" ở thẻ Giọng & nhạc (Tự nhận / Tiếng Việt / English).
- **Camera điện ảnh 2.5D cho video nền:** AI đo chiều sâu ở khung đầu của cảnh và dùng cho cả đoạn; máy quay ảo, xoá phông, sương, tông màu, hạt phim chạy trên video (kể cả khi quay chậm). Đẹp nhất với cảnh đứng máy hoặc chuyển động chậm.
- **Phách nhạc trên dòng thời gian:** vạch trắng cho mỗi phách, vạch vàng mỗi 4 phách; kéo mép cảnh tự hít vào phách gần nhất (giữ Alt để kéo tự do).
- **Gói nhẹ + gói mô hình tách riêng:** `xuong-video-shorts-nhe.zip` chỉ có bộ chạy; các mô hình nằm trong `goi-camera-AI`, `goi-video-AI`, `goi-phu-de-AI` (giải nén vào thư mục công cụ). Bản `day-du` có sẵn gói camera và video. Thẻ Xuất hiện gói nào đã cài; thiếu gói thì công cụ báo đúng tên gói cần tải.
- **⚖️ Chế độ "chỉ dùng mô hình có giấy phép thương mại rõ ràng"** (thẻ Xuất): tách chủ thể dựa trên chiều sâu thay cho IS-Net, tắt RIFE, phụ đề chỉ tiếng Anh. Vẫn dùng Depth Anything V2 Small (Apache-2.0), MI-GAN (MIT), Real-ESRGAN (BSD-3), mô hình tiếng Anh (Apache-2.0, dữ liệu LibriSpeech CC BY 4.0).
- Sửa: lần đầu mở thẻ Xuất, danh sách dự án có thể đứng ở "Đang tải…".
- Bài kiểm thử t16.

## Đợt 9 — Video vẽ phác thảo + Hoạt hình người que (làm trên nền Đợt 8)
- **Ô "Kiểu video"** ở đầu cột cảnh: Tự dựng từng cảnh · ✏️ Video vẽ phác thảo từ ảnh · 🕴 Hoạt hình người que từ kịch bản · 🛍 Bán hàng từ ảnh sản phẩm · 📝 Từ kịch bản · 🧸 Video học cho bé.
- **✏️ Video vẽ phác thảo từ ảnh:** công cụ vẽ lại ảnh từng nét như hoạ sĩ: dựng khung đầu → nét viền → chi tiết mặt → gạch bóng → miết bóng / tô màu, có cây bút chạy theo nét và tiếng bút. Ảnh gốc (đã tách nền) hiện to rồi thu vào góc. Chạy offline.
  - 14 phong cách: Chì chân dung, Biếm hoạ đầu to (đầu và bàn tay giơ lên được phóng to), Bút mực, Bút bi xanh, Chì than, Chì màu, Truyện tranh, Chibi đầu siêu to, Sticker viền trắng, Pop-art, Chì + vẽ nghịch (sao, tim, lấp lánh, chữ), Nét đơn tối giản, Phấn nâu đỏ, Màu nước + chì.
  - Chọn nhiều phong cách cùng lúc để làm video "1 ảnh – nhiều phong cách".
  - Ảnh nhỏ (dưới 900 px) được AI làm nét ×4 trước khi vẽ để nét rõ hơn (cần gói video AI).
  - Thêm mô hình dò khuôn mặt rất nhỏ (Ultra-Light Face Detector, ~1,2 MB, MIT) vào gói camera AI để biết đầu nằm đâu.
- **🕴 Hoạt hình người que từ kịch bản:** mỗi dòng "Tên: lời" thành một cảnh; người que đứng trên sân khấu vẽ tay (công viên, trong nhà, văn phòng, lớp học, đường phố, bãi biển, ban đêm — tự chọn theo kịch bản), nét "rung" như hoạt hình vẽ tay, miệng mấp máy theo giọng AI, lời trong bong bóng thoại (hoặc phụ đề).
  - 16 hành động: đứng, nói + cử chỉ, vẫy tay, đi vào, chạy vào, nhảy, hoan hô, nhảy múa, suy nghĩ (bong bóng ý nghĩ), chỉ tay, buồn, tức giận, nhún vai, ngạc nhiên, cười lớn, ngồi. Tự chọn theo lời thoại hoặc ghi [vẫy] [chạy]…
  - Dòng không tên là lời dẫn; dòng trong ngoặc tròn là chỉ dẫn hành động, ví dụ (Minh nhảy lên).
  - Mỗi nhân vật có phụ kiện màu riêng (mũ, nơ, kính, cà vạt, tóc dựng).
- Bài kiểm thử t17, t18.

## Đợt 10 — Hoạt hình nhân vật đẹp hơn
- **Nhân vật dễ thương kiểu chibi cho bé** (mặc định): đầu tròn to, mắt to long lanh có đốm sáng, lông mi cho bé gái, má hồng, miệng nhỏ xinh (khi nói há tròn có lưỡi hồng), tay chân ngắn mũm mĩm, viền mềm cùng tông, màu pastel, dáng nhún nhảy; tóc mái bằng, hai chỏm buộc nơ, búi, xoăn, chỏm dựng; tai mèo / thỏ / gấu. Người lớn (mẹ, bố, cô giáo, thầy, bác, sếp…) tự cao hơn các bé.
- **Nhân vật hoạt hình thường:** áo theo màu nhân vật, quần, giày, tay chân tròn, mặt biểu cảm (mắt có tròng, mày, má hồng, miệng mở theo giọng), 6 kiểu tóc, mũ / nơ / kính / cà vạt. Kiểu **người que** vẫn còn, chọn được cho từng nhân vật.
- **📷 Đầu ảnh thật:** chọn ảnh cho nhân vật, AI cắt đầu + tóc khỏi nền và gắn lên thân hoạt hình; hàm dưới mở ra theo giọng nói, đầu gật / nghiêng theo cử chỉ. Màu da cổ tay lấy theo ảnh. Cần gói camera AI.
- **12 bối cảnh minh hoạ:** công viên, đường phố, phòng khách, văn phòng, lớp học, quán cà phê, cửa hàng, nhà bếp, khu rừng, bãi biển, phố đêm, giấy trắng; có mây trôi, sóng biển, sao lấp lánh, khói bốc, đom đóm. Hoặc dùng **ảnh / video của bạn** làm nền. Tự chọn bối cảnh theo từ khoá trong kịch bản.
- **Máy quay tự đổi góc:** toàn cảnh xen kẽ cận người đang nói, có đẩy máy chậm và hậu cảnh trôi nhẹ (parallax). Chỉnh từng cảnh: Tự đổi / Toàn cảnh / Cận người nói.
- **Hành động mới:** vỗ tay, gật đầu, cúi chào, sợ hãi, ôm mặt (tổng 21), kèm âm thanh: nhảy → boing, ngạc nhiên → pop, hoan hô → tada, vỗ tay, chạy → vút.
- **10 kịch bản mẫu** (gặp bạn cũ, bán hàng, review sản phẩm, phỏng vấn đường phố, văn phòng, lớp học, cổ tích, vào bếp, quán cà phê, phố đêm) và nút **🎲 Kịch bản ngẫu nhiên** (ghép ngẫu nhiên nhân vật, bối cảnh, tình huống, cú twist, câu kết).
- Thẻ Cảnh → nhóm "Ngoại hình nhân vật": đổi kiểu (hoạt hình / người que), tóc, phụ kiện, màu áo, màu da, ảnh mặt.

## Đợt 11 — Hoạt hình dễ thương cho bé: đẹp và cuốn hơn
- Ô "Kiểu video" có hai mục riêng: **🎬 Hoạt hình nhân vật dễ thương (cho bé)** (mới) và **🕴 Hoạt hình người que từ kịch bản** (giữ nguyên như Đợt 9: giấy trắng, nét rung vẽ tay, bong bóng đơn giản).
- **Hiệu ứng cảm xúc trên đầu:** pháo giấy + sao khi hoan hô / vỗ tay, tim bay khi nói "yêu / thương / thích quá", chữ "Haha!", dấu "!" bật ra khi ngạc nhiên, nước mắt khi buồn, dấu giận + hơi nước, giọt mồ hôi khi sợ / ôm mặt / nhún vai, nốt nhạc khi nhảy múa, "Zzz" khi ngủ, dấu "?" khi suy nghĩ, sao lấp lánh khi nhảy / vẫy / gật / cúi chào. Thêm hành động **[ngủ]**.
- **Chữ trong bong bóng sáng dần theo giọng đọc** (từ đang đọc tô hồng, từ chưa đọc màu nhạt) để bé vừa nghe vừa tập đọc.
- **Thẻ học:** viết `[bảng: 2 + 2 = 4]` trong lời thoại để hiện một tấm bảng chữ to nhiều màu bật lên phía trên.
- **Mở đầu và kết thúc:** dòng `Tiêu đề: …` (hoặc ô Tiêu đề) tạo cảnh mở đầu với chữ nhảy nhót từng chữ; cảnh kết "Hẹn gặp lại các bé!" với pháo giấy; chuyển cảnh khép vòng tròn kiểu phim hoạt hình.
- **Chuyển động:** nhân vật bật vào cảnh đầu, tóc hai chỏm đung đưa, bóng dưới chân co lại khi nhảy.
- **Hình ảnh:** nền mờ khi quay cận, viền tối nhẹ quanh khung, hạt bay trong không khí (cánh hoa ở công viên / phố, lá ở rừng, bong bóng ở biển, bụi nắng trong nhà), bóng đổ mềm trên mặt và áo, cổ áo trắng.

## Đợt 12 — Chọn giọng, chọn hình nhân vật, khung ngang 16:9
- **Khung hình ngay trong hộp thoại:** Shorts dọc 9:16 · Video dài ngang 16:9 · Vuông 1:1 (cả hoạt hình dễ thương, người que và vẽ phác thảo). Khung nào cũng lấp đầy, không có viền đen.
- **Khung ngang dùng hết bề rộng:** nhân vật dàn ra cả khung và di chuyển thật: người nói bước lên về phía người nghe, vị trí nối tiếp giữa các cảnh, [đi] / [chạy] đi vào từ mép khung, máy quay đi theo người nói và cận nhẹ hơn để giữ cảm giác rộng. Khung dọc giữ như cũ.
- **👥 Nhân vật, hình & giọng** (trong hộp thoại): mỗi nhân vật chọn hình, giọng và tốc độ đọc; bỏ trống thì dùng mặc định như trước.
- **16 nhân vật mẫu:** bé trai, bé gái, bé trai đeo kính, bé gái tai thỏ, mẹ, bố, cô giáo, ông, bà, mèo con, thỏ con, gấu con, cún con, heo con, gấu trúc, cáo con (con vật có tai, mõm, râu, đuôi vẫy).
- **9 chibi theo vai:** công chúa (vương miện, váy), siêu nhân (áo choàng bay, mặt nạ), bác sĩ (áo blouse, ống nghe), đầu bếp (mũ đầu bếp, tạp dề), cảnh sát (mũ có huy hiệu, sao), phi hành gia (mũ kính), ninja (khăn buộc đầu bay), cô tiên (cánh vỗ), **mèo Chipi** (rảnh là nhảy múa). Tổng 25 nhân vật mẫu.
- **🖼 Ảnh nhân vật của bạn:** linh vật, đồ chơi, nhân vật vẽ sẵn… (PNG nền trong dùng luôn, ảnh thường thì AI tách nền); nhân vật nhún nhảy, phồng nhẹ khi nói, lắc lư, nhảy theo hành động.
- Thẻ Cảnh → "Ngoại hình & giọng nhân vật": đổi mẫu, giọng, tốc độ, ảnh nhân vật, ảnh mặt; nút **🔊 Đọc lại lời các cảnh** sau khi đổi giọng.

## Đợt 13 — Nhiều giọng cho từng nhân vật, chibi dễ thương hơn
- **➕ Thêm giọng AI ngay trong bảng nhân vật:** chọn một lần nhiều file `.onnx` + `.onnx.json` (nhiều giọng cùng lúc). Công cụ tự ghép theo tên, báo giọng nào thiếu file. Bảng nhân vật mở lại đúng như cũ (kịch bản, khung hình, ảnh đã chọn vẫn giữ).
- Mỗi nhân vật có danh sách đủ các giọng đã nhập để chọn. Nhân vật để "Theo giọng mặc định" thì vẫn tự gán giọng như trước.
- **Chibi kiểu hình nền chibi:** đầu rất to, thân tròn ngắn, tay chân mũm mĩm. Mặt hình bánh mochi (má phúng phính), tóc có khối phía sau, mái tóc tỉa nhọn từng lọn che trán, lọn tóc hai bên má, vệt bóng trên tóc. Mắt to đặt thấp, tròng màu chuyển sắc (tím, xanh, xanh lá cho mèo), con ngươi, 3 đốm sáng, viền mi dày, mi cong cho bé gái. Má hồng có vạch ửng.
- **Con vật mặc lông thật:** thân, tay, chân cùng màu lông, bụng sáng màu, nơ ở cổ (màu chọn được). Mèo có vằn trên trán, mắt xanh lá, ria. Mèo Chipi trắng kem, nơ vàng.
- **3 nhân vật mẫu mới:** bé gái áo dài Tết (hoa cài tóc, họa tiết vàng), bé trai ngầu (áo hoodie, tai nghe), bé idol (tóc hồng, kẹp sao, micro). Tổng 28 nhân vật mẫu.
- Phụ kiện mới chọn được cho mọi nhân vật: tai nghe, kẹp sao + micro, hoa cài tóc.
- **52 nhân vật chibi, xếp theo nhóm** trong ô chọn hình:
  - Em bé: bé sơ sinh trai (ti giả), bé sơ sinh gái (mũ sơ sinh viền ren), em bé trai, em bé gái. Em bé có tỉ lệ riêng: đầu rất to, tay chân ngắn.
  - Trẻ em: thêm bé trai / bé gái đi học (khăn quàng đỏ), bé cầu thủ (áo số 10).
  - Thiếu niên: anh học sinh (áo trắng, cà vạt), chị học sinh (áo dài trắng).
  - Gia đình & người lớn: thêm anh thanh niên, chị thanh niên, ông râu bạc.
  - Nghề nghiệp: thầy giáo, bác sĩ, cô y tá, lính cứu hoả, chú công nhân (mũ bảo hộ, áo phản quang), cô nông dân (nón lá), hoạ sĩ (mũ nồi, tạp dề dính màu), tân cử nhân (mũ tốt nghiệp), ông già Noel.
  - Con vật: thêm hổ con, chuột nhắt, gà con.
- Người lớn và thiếu niên cũng theo tỉ lệ chibi (đầu to, chân ngắn) thay vì cao gầy.
- Nhân vật không chọn mẫu: tên bắt đầu bằng "em bé", "bé sơ sinh", "baby" tự thành em bé; "anh", "chị" thành thiếu niên.
- Phụ kiện mới: ti giả, mũ sơ sinh, nón lá, mũ Noel, mũ cứu hoả, mũ bảo hộ, mũ nồi, mũ tốt nghiệp, mũ y tá; kiểu tóc "chỏm sơ sinh".
- **Thêm bố mẹ, thầy cô (tổng 62 nhân vật)**, mỗi nhóm có ô riêng trong danh sách:
  - Bố mẹ: mẹ (áo dài), mẹ (tạp dề nấu ăn), mẹ đi làm (công sở), bố đi làm (vest, cà vạt), bố (áo phông, ở nhà), bố (sơ mi trắng, cà vạt), cùng mẹ và bố như cũ.
  - Thầy cô: cô giáo (áo dài), cô giáo mầm non (tạp dề, nơ), thầy giáo (vest), thầy giáo lớn tuổi (tóc bạc), cùng cô giáo và thầy giáo như cũ.
  - Trang phục mới: áo vest có sơ mi trắng, cà vạt, khăn túi ngực.

## Đợt 14 — Ảnh nhân vật chibi, thư viện nhân vật, ảnh biến thể
- Sửa: ảnh chibi PNG nền trong suốt chọn ở "📷 Ảnh mặt thật" không còn bị cắt đôi ở miệng; ảnh nguyên thân tự dùng làm ảnh nhân vật.
- Sửa: ảnh nhân vật PNG đôi khi không hiện (bộ nhớ đệm giữ lời hứa thay vì ảnh).
- Sửa: chọn 16:9 trong hộp thoại nhưng dự án vẫn ra 9:16.
- Sửa: ảnh nền chọn ở lần mở hộp thoại trước bị dùng ngầm cho video sau (ảnh nhân vật thành nền).
- Mới: nhân vật bằng ảnh tự quay mặt về phía người đang nói; ô "Ảnh quay về" để chỉnh tay.
- Mới: 📁 Thư viện nhân vật — chọn thư mục ảnh một lần, lưu trong trình duyệt, nhân vật trùng tên tự dùng ảnh ở mọi video sau.
- Mới: ảnh biến thể `_blink` (nhắm mắt), `_talk` (há miệng), `_vay`/`_wave`… (tư thế) → nhân vật chớp mắt, mấp máy miệng theo giọng, đổi tư thế theo hành động.
- Mới: ảnh đơn được uốn theo dải: thở, đung đưa, gật đầu khi nói (chân đứng yên).
- Mới: gói sẵn 7 giọng AI, dùng được trên mọi trình duyệt/host không cần import: tiếng Việt `minhkhang`, `giahieu` (nam), `lolem`, `tuongvy`, `yennhi` (nữ) — model của quangdung (MIT, tinh chỉnh từ VAIS-1000 CC BY 4.0); tiếng Anh `en_US-joe-medium` (nam, CC0), `en_US-kristin-medium` (nữ, public domain).
- Sửa: bấm Xuất MP4 khi các cảnh chỉ có giọng của máy (nghe thử) → tự đọc lại bằng giọng AI rồi xuất, video luôn có giọng; giọng máy đang chọn được đổi sang giọng AI.
- Sửa: `them-giong.py` không còn xoá nhầm các mô hình AI của app trong `embed/` (chỉ dọn giọng cũ ghi trong manifest).
- Sửa: giọng AI bạn tự import luôn được ưu tiên hơn giọng gói sẵn (giọng mặc định và khi chia giọng cho nhân vật).
- Sửa: xuất video khi các nhân vật chỉ có giọng của máy → mỗi nhân vật được chia một giọng AI riêng theo giới tính (trước đây cả hai dùng chung 1 giọng).
- Mới: nhân vật phải dùng chung một giọng AI được đổi cao độ để phân biệt (bé trai dùng giọng nữ → trầm hơn; cùng giới → lệch nhẹ). Cao độ bạn tự chỉnh được giữ nguyên.
- Sửa: khi xuất, giọng AI bạn đã chọn cho từng nhân vật luôn được giữ; chỉ nhân vật chưa có giọng / dùng giọng máy / giọng không có trong trình duyệt mới được chia lại (có thông báo).
- Mới: nhận biết giới tính các giọng Việt quangdung (minhkhang, giahieu… nam; lolem, tuongvy, yennhi… nữ) để chia giọng đúng cho nhân vật.

## Đợt 15 — Timeline nhiều lớp, sửa lỗi mất dữ liệu, ổn định
- Mới: dưới hàng cảnh có thêm các lớp Chữ, Giọng, Tiếng hiệu ứng, Nhạc nền. Kéo khối để dời, kéo mép khối chữ để đổi lúc hiện/ẩn, nhấp để mở thuộc tính; mỗi lần kéo hoàn tác được.
- Sửa (mất dữ liệu): ảnh/video không mở được trên trình duyệt này không còn bị xoá khỏi kho khi tự lưu; hoàn tác sau khi xoá cảnh không còn làm mất ảnh; xoá dự án đang mở không còn làm mất media của nó; chuyển dự án lúc đang lưu video lớn không còn ghi lẫn hai dự án.
- Sửa: miệng nhân vật và tô sáng bong bóng khớp đúng lúc giọng phát (trước đây sớm khoảng 0,3 giây).
- Sửa: cảnh nhân vật đặt trên video của bạn không còn giật/đứng hình trong MP4 xuất ra.
- Sửa: mở tệp dự án của người khác không thể chạy mã ẩn trong tệp.
- Sửa: hoàn tác sau "Tạo lại giọng AI" lấy lại được giọng cũ; báo rõ khi tạo giọng / cắt theo nhịp không được thay vì im lặng.
- Đổi: 📦 Xuất trọn gói giờ là tệp .zip (không còn giới hạn ~380 MB video); tệp .json trọn gói cũ vẫn mở được.
- Nhanh hơn, nhẹ hơn: phân tích phát âm cả đoạn trong một lần (nhanh hơn 3–5 lần); giải phóng mô hình AI, ảnh/video của dự án cũ khi chuyển dự án; không vẽ lại liên tục khi tạm dừng ở cảnh video; dùng lại ảnh thư viện nhân vật thay vì nạp lại.

## Đợt 16 — sửa lỗi đổi giọng
- Đổi giọng (giọng mặc định của ngôn ngữ, giọng hoặc người đọc của nhân vật) sau khi đã tạo giọng AI: các cảnh đã đọc bằng giọng cũ được bỏ clip cũ và đọc lại bằng giọng mới khi xuất video hoặc bấm Tạo giọng. Trước đây clip cũ (ví dụ giọng nam `en_US-joe-medium`) vẫn được dùng dù đã chọn giọng nữ `en_US-kristin-medium`. Hoàn tác vẫn lấy lại được clip cũ. Kiểm thử: `t26_doi_giong_doc_lai.py`.
- Hội thoại người que/hoạt hình: nhân vật đứng yên tại chỗ giữa các câu thoại (trước đây người nói bước tới người nghe rồi câu sau đi về chỗ cũ, nên quay lưng lại); người nói quay mặt về phía người nghe; chữ như "chạy", "nhảy" trong lời thoại không còn làm người nói chạy/nhảy (vẫn dùng được thẻ `[chạy]`, `[nhảy]`). Kiểm thử: `t27_nguoi_noi_dung_yen.py`.
- Nhân vật đứng gần nhau ở giữa khung (2 người cách nhau 1/3 khung, 3–4 người dàn đều quanh giữa) thay vì dạt ra hai mép.
- Đọc tự nhiên hơn (cả tiếng Việt và tiếng Anh, tắt được bằng tuỳ chọn chuẩn hoá): "haha/hahaha/hihi/hehe/kkk/lol" và emoji cười đọc thành tiếng cười "ha ha!", "hì hì!"; "hmm, uh, ờm" có ngắt nghỉ; bỏ emoji, gộp "!!!", "?!"; tiếng Anh: viết tắt (omg, btw, w/, e.g., pls, thx…), $5, 20%, 50k, &, #hashtag, chữ IN HOA hét to đọc như từ thường.
- Danh sách giọng của máy bỏ các giọng đồ chơi/robot của macOS (Bubbles, Zarvox, Bad News, Fred, Grandpa…). Giọng AI tiếng Anh có sẵn giữ `en_US-kristin-medium` (nữ) và `en_US-joe-medium` (nam). Kiểm thử: `t28_doc_tu_nhien_dung_gan.py`.
- Nhúng thêm giọng AI tiếng Anh `en_US-ljspeech-high` (nữ, chất lượng cao, dữ liệu LJ Speech public domain) và đặt làm giọng tiếng Anh tự động (giọng "high" được ưu tiên trước "medium"). Trọng số lưu dạng fp16 để file nhúng còn 77 MB (dưới giới hạn 100 MB của GitHub); phổ âm lệch so với bản gốc chỉ 0,06–0,17 dB. Kiểm thử: `t29_giong_ljspeech_high.py`.
- Giọng theo giới tính: đổi ô Giới tính của nhân vật, chọn mẫu nhân vật (Mẹ, Bố, công chúa…) hay ảnh từ thư viện nhân vật thì giọng tự đổi sang giọng hợp giới tính (và các cảnh của nhân vật được đọc lại). Giọng bạn tự chọn thì giữ nguyên. Thư viện nhân vật đọc giới tính từ tên thư mục/ảnh (`nam/`, `nu/`, `boy`, `girl`, `Lan_nu.png`…), không có thì đoán theo tên. Giới tính ghi trong kịch bản (`Lan (nữ)`) được coi là bạn đã chọn. Kiểm thử: `t30_giong_theo_gioi_tinh.py`.

## Đợt 17 — khung làm việc gọn hơn
- Mọi nhóm trong khung bên phải thu gọn / mở ra được (bấm tiêu đề, hoặc Enter); tool nhớ nhóm nào đang mở theo từng thẻ. Lần đầu mọi nhóm đều thu gọn (từ đợt 20). Nút **Mở hết / Thu gọn hết** ở đầu thẻ. Thẻ Giọng & nhạc từ ~5.100px còn ~2.200px, thẻ Xuất từ ~2.000px còn ~770px.
- Khung hình (9:16, 16:9, 1:1, 4:5) chuyển thành một ô chọn trên thanh trên cùng.
- Nút thêm cảnh: giữ **＋ Từ ảnh/video**, các nút còn lại (cảnh trống, từ kịch bản, từ ảnh sản phẩm) gộp vào menu **＋ Thêm khác ▾**.
- Hàng thẻ (Cảnh · Chữ · Hoạt hình · Chuyển · Giọng & nhạc · Xuất) co vừa khung, không còn bị cắt chữ "Xuất".

## Đợt 18 — hoạt hình sống động hơn: di chuyển trong cảnh, người nghe phản ứng
- Di chuyển có chủ đích: `[đi tới Lan]`, `[chạy tới Nam]`, `[đi ra]`, `[vào từ trái/phải]` trong lời thoại, hoặc dòng chỉ dẫn `(Lan chạy tới chỗ Nam)`, `(Bi bỏ đi)`, `(Mai bước vào)`. Nhân vật đi/chạy tới rồi đứng lại cho các câu sau; nếu cạnh người được tới không còn chỗ thì cả nhóm dàn lại hàng để nhường chỗ. Nhân vật vào sau đứng ngoài khung cho tới lúc vào, nhóm trên sân khấu dàn đều theo số người đang có mặt; người nói đã đi ra mà nói tiếp thì tự đi vào lại.
- Người nghe phản ứng theo câu đang nói (cười, vỗ tay, ngạc nhiên, buồn, sợ, vẫy lại, suy nghĩ khi bị hỏi), bắt đầu khoảng giữa câu; hành động bạn tự chọn cho nhân vật thì giữ nguyên.
- Bố trí vị trí nhân vật giờ áp dụng cả khung dọc 9:16 (trước chỉ khung ngang). Kiểm thử: `t31_di_chuyen_va_phan_ung.py`.

## Đợt 19 — nhân vật hoạt hình đẹp hơn, cử động mềm hơn
- Tay chân không còn là hai "que" thẳng nối nhau ở khớp: mỗi chi là một nét cong liền, thon dần từ vai/hông xuống cổ tay/cổ chân, khuỷu tay và đầu gối uốn mềm, có viền.
- Có ống tay áo và ống quần vẽ đè lên da; bàn tay thành hình găng có ngón cái; giày tròn, nghiêng theo ống chân, có vệt sáng. Mèo/thú lông cùng màu thì không vẽ ống tay để khỏi lộ đường nối.
- Khi đứng yên khuỷu tay hơi chùng tự nhiên, người dồn trọng tâm qua lại nhẹ. Đi/chạy có lắc người theo bước chân. Chuyển giữa các tư thế có tăng tốc rồi giảm tốc thay vì đều đều như robot. Vỗ tay thì hai bàn tay chạm nhau thật.
- Tay buông hay dang sang bên được vẽ sau thân áo nên vai liền mạch, không còn như ống dán vào; tay đưa ra trước bụng (vỗ tay, suy nghĩ) vẫn vẽ phía trước. Tay và chân có bóng đổ nhẹ một bên, áo có bóng của đầu.
- Đi/chạy: gối nhấc lên khi bước (đùi ngắn lại khi đưa về phía máy quay), không còn vung chân sang ngang kiểu kéo cắt.
- Nhảy có nhún lấy đà và khuỵu gối khi tiếp đất; tay về tư thế có chút vượt rồi lắng lại. Vẫy tay, cổ vũ giơ tay chữ V không còn bị đầu che; chỉ tay có ngón trỏ; ngồi co gối trên ghế đẩu; cúi chào gập người về phía trước thay vì ngả nghiêng sang bên.
- Quay người 3/4: khi đi/chạy nhân vật quay hẳn theo hướng di chuyển (quay vào và quay ra mượt), khi đứng nghe hoặc nói thì hơi quay về phía người kia. Mắt, má, mũi, miệng nằm trên khuôn mặt tròn nên dịch theo hướng quay (mắt xa hẹp lại và khuất sau má), tóc mái lệch theo, tai phía xa ẩn; vai và hông hẹp lại, chi tiết áo lệch theo; tay chân phía xa vẽ sau thân; giày mũi theo hướng đi; đuôi thú ra phía sau. Lúc quay người, bước đi thành sải chân trước–sau, gối gập ra sau, tay đánh ngược chân. Kiểm thử: `t32_quay_nguoi_3_4.py`.
- Vừa đi vừa nói: hành động mới "Vừa đi vừa nói" (`[đi dạo]`, "(Nam và Lan vừa đi vừa nói chuyện)", "dạo bộ", "cùng đi"). Cả nhóm bước tại chỗ, quay người theo hướng đi, phong cảnh trôi ngược lại (các bản nền ghép xen kẽ bản lật gương nên không lộ đường nối); kéo dài qua các câu sau tới khi có "dừng lại"/"đứng lại" hoặc ai đó di chuyển, và phong cảnh dừng đúng chỗ đã đi tới chứ không giật về. "Đi dạo" trước đây hiểu là "đi vào" nay chuyển sang hành động này.
- Chuyển động phụ: tóc dài, bím tóc, nơ, váy, tai thú, tai chó, đuôi, áo choàng lắc theo đà — bay ra sau khi đang đi/chạy, đưa tới trước rồi lắng lại khi vừa dừng, xoè ra khi rơi xuống lúc nhảy. Kiểm thử: `t33_di_dao_va_chuyen_dong_phu.py`.
- Hướng đi dạo: "đi dạo sang trái" / "về phía bên trái" cho cả nhóm đi sang trái (mặc định sang phải), giữ nguyên hướng suốt đoạn đi dạo.
- Sửa lỗi có từ trước: tóc bím của nhân vật hoạt hình bị xoay vào trong nên khuất sau đầu (chỉ thấy hai kẹp tóc); nay bím buông ra hai bên và lắc theo đà.

## Đợt 20 — gương mặt người lớn, ông bà, khung cài đặt gọn
- Người lớn không còn mặt "em bé": mắt nhỏ hơn và đặt cao hơn, lông mày luôn có, mũi, miệng một nét (phụ nữ có màu môi), má hồng nhạt hơn, mặt dài hơn; đàn ông cằm rộng hơn, không có mi cong.
- Ông bà có tuổi riêng: mí mắt hơi sụp, nếp nhăn đuôi mắt, bọng mắt, rãnh cười, nếp trán (chỉ khi không có tóc mái), ông hói có tóc bạc hai bên. Tên bắt đầu bằng "Ông / Bà / Cụ" tự thành người già tóc bạc.
- Mẫu mới: "Bà (áo nâu, tóc búi)", "Ông (tóc bạc)"; nhóm mẫu "Ông bà" và "Người lớn". Mẫu "Bố (râu quai nón)" thay bằng "Bố (sơ mi trắng, cà vạt)" — không râu. Đàn ông mặc định giày nâu sẫm.
- Khung cài đặt bên phải: mọi nhóm mặc định thu gọn (trước đây mở sẵn 2 nhóm đầu); bấm tiêu đề để mở, tool vẫn nhớ nhóm bạn đã mở.

## Đợt 21 — góp ý người dùng: nhạc, ghi âm, cắt ảnh/video, hộp thoại hoạt hình
- “Thêm nhạc không được”: kéo thả tệp nhạc vào danh sách cảnh giờ đặt làm nhạc nền (trước đây bị bỏ qua không báo gì); tệp không đọc được (.amr, .caf, .wma…) báo rõ bằng tiếng Việt kèm định dạng nên dùng, thay cho lỗi tiếng Anh "Unable to decode audio data".
- “Ghi âm xong không có tiếng”: bản ghi im lặng (micro tắt tiếng / sai micro) trước đây bị báo nhầm là "Bản ghi quá ngắn" và bị bỏ; nay được giữ lại và hiện hướng dẫn kiểm tra micro. Ghi âm lưu một tệp liền khi dừng (bản cắt từng đoạn có thể hỏng trên Safari). iPhone vẫn phát tiếng khi gạt im lặng. Video xuất từ trình duyệt không ghi được âm thanh vào MP4 nay có cảnh báo rõ thay vì im lặng xuất ra video câm.
- Cắt ghép ảnh / video: phóng to + chọn phần giữ lại (cắt khung), xoay 90/180°, lật gương, đặt lại khung; tách cảnh tại vạch đang xem (video nối tiếp đúng chỗ, lời và chữ giữ ở nửa đầu).
- Hộp thoại **Hoạt hình nhân vật** làm lại theo 5 bước: thư viện hình nhân vật để bấm chọn một hoặc nhiều (có số thứ tự), danh sách nhân vật đổi tên / hình / giọng / tốc độ; kịch bản theo từng dòng (ai nói · lời · cử chỉ) với nút thêm nhanh cho từng nhân vật, vẫn sửa được dạng văn bản; kịch bản mẫu tự chọn hình hợp tên; bối cảnh và nhạc nền chọn bằng thẻ có hình; dòng tóm tắt số cảnh, độ dài ước tính và nhắc khi còn thiếu.
- Hộp thoại hoạt hình (rà soát UI/UX): khung xem trước ghép nhân vật + bối cảnh + câu đầu đúng tỉ lệ khung; mỗi nhân vật một màu, dòng thoại có hình người nói; Enter thêm câu cho người nói tiếp theo; bản soạn dở được giữ khi đóng / mở lại (có nút Bắt đầu lại); nút Dựng chỉ bật khi đã có lời; danh sách nhân vật gọn hơn.
- Nghe thử giọng từng nhân vật ngay trong hộp thoại (🔊, đúng giọng tool sẽ chọn theo giới tính); **▶ Chạy thử** diễn cả kịch bản trong khung xem trước, tô sáng dòng đang chạy.

## Đợt 22 — rà soát UI/UX toàn bộ app
- Một chỗ duy nhất để bắt đầu: nút **✨ Tạo video mới** trên cùng (trước là "Tạo từ kịch bản") mở bảng chọn 8 cách làm video — từ chủ đề, từ ảnh/video, dán kịch bản, hoạt hình nhân vật, video học cho bé, bán hàng, vẽ phác thảo, người que; màn chào lần đầu dùng chung bảng này (trước thiếu hoạt hình nhân vật, bán hàng, vẽ phác thảo).
- Khung xem trước lúc chưa phát không còn trống trơn: hiện khoảnh khắc chữ của cảnh đầu đã lên (bấm phát vẫn chạy từ 0).
- Nút phím tắt hiện chữ "Phím tắt" (trước chỉ là một ô vuông khó hiểu), ẩn trên điện thoại.
- Điện thoại / máy tính bảng: ô "Kiểu video" và nút thêm ảnh/video đưa lên đầu dải cảnh (trước phải cuộn ngang mới thấy, và để lại khoảng trống lớn phía dưới dải cảnh).
- Thẻ Chuyển: ghi rõ bấm một kiểu là xem thử ngay trên khung hình.
- Ảnh hướng dẫn 3 bước mở chỗ chọn nhân vật (`anh-huong-dan/chon-nhan-vat.png`): có trong HUONG-DAN.md và có link ngay dưới nút thêm ảnh/video ở cột trái.

## Đợt 23 — dừng xuất video ngay lập tức
- Bấm **Huỷ** khi đang xuất video, hoặc **Dừng** khi tool đang tạo giọng AI trước lúc xuất, giờ dừng ngay (dưới 0,1 giây). Trước đây nút chỉ được xét giữa hai khung hình / giữa hai cảnh, nên trong các bước dài (tạo giọng một cảnh, trộn âm thanh, nạp mô hình AI, chuẩn bị video nền, AI làm mượt từng khung) hộp thoại đứng yên tới vài chục giây.
- Dừng lúc đang tạo giọng trước khi xuất là dừng hẳn việc xuất (trước đây vẫn đi tiếp sang hỏi "cảnh chưa có giọng"). Giọng đã tạo xong cho các cảnh trước đó được giữ lại.

## Đợt 24 — ô chọn gọn hơn, mượt hơn
- Chữ trong các ô chọn (dropdown) nhỏ hơn trên máy tính (12,5px, lề phải hẹp hơn) nên hiện đủ nội dung; điện thoại giữ 16px để iPhone không tự phóng to khi chạm. Lựa chọn giọng "Theo giọng mặc định của ngôn ngữ" đổi thành "Tự chọn giọng hợp vai" cho vừa ô.
- Bấm ▶ lần đầu không còn khựng ~0,24 giây: bộ âm thanh của trình duyệt được tạo sẵn lúc trang rảnh.
- Nạp giọng AI / mô hình AI (hàng chục MB) không còn làm đứng trang: giải mã theo từng đoạn nhỏ xen kẽ (đứng hình dài nhất từ ~0,17 giây xuống 0).
- Hộp thoại Hoạt hình nhân vật mở lần đầu từ ~0,26 giây xuống ~0,03 giây: hình nhân vật và bối cảnh được vẽ sẵn lúc trang rảnh.
- Đo trên dự án 20 cảnh: gõ chữ, chọn cảnh, đổi thẻ, bấm phát đều không có lần đứng hình nào quá 50 ms; vẽ một khung xem trước mất 2–5 ms.

## Đợt 25 — câu kết đúng ngôn ngữ
- Hoạt hình kịch bản tiếng Anh không còn kết bằng "Hẹn gặp lại các bé!": câu kết theo ngôn ngữ lời thoại — "See you next time, kids!" / "Hẹn gặp lại các bé!" khi nhân vật vẽ kiểu dễ thương cho bé, "See you next time!" / "Hẹn gặp lại nhé!" với kiểu vẽ khác.
- Video bán hàng: lời kêu gọi mặc định "Đặt ngay ở giỏ hàng 🛒" thành "Order now from the cart 🛒" khi tên sản phẩm viết tiếng Anh (tự gõ lời kêu gọi khác thì giữ nguyên).
- Rà soát mọi cách làm video bằng nội dung tiếng Anh (hoạt hình dễ thương / thường + phụ đề, người que, kịch bản lời dẫn và hội thoại, 4 mẫu video học cho bé, bán hàng): không còn chữ tiếng Việt nào trên hình, trong lời đọc hay phụ đề (bài kiểm tra t39).
- Sửa được chữ ở cảnh kết và tiêu đề mở đầu: chọn cảnh đó → thẻ Cảnh → nhóm 🎬 Hoạt hình nhân vật (dùng cho cả video đã dựng trước đây).

## Đợt 26 — chiều cao thật cho nhân vật dùng ảnh
- Nhân vật dùng ảnh của bạn (thư viện nhân vật, ảnh riêng) trước đây đều cao bằng nhau nên chó, mèo đứng cao ngang trẻ con. Nay có chiều cao theo loại: trẻ em 1, thiếu niên 1,08, người lớn 1,18, em bé 0,78, chó 0,6, mèo 0,48, thú nhỏ (thỏ, gà, chuột) 0,4, thú to (gấu) 0,74.
- Tự đoán theo tên nhân vật, tên thư mục thư viện và tên tệp (Cún, Chó, Mèo Mun, Thỏ, Bố, Mẹ…); chọn tay ở thẻ Cảnh → Ngoại hình & giọng nhân vật → **Chiều cao** (chỉ hiện với nhân vật dùng ảnh). Khung xem trước của hộp thoại hoạt hình cũng theo tỉ lệ này. Nhân vật vẽ sẵn vẫn theo tuổi như trước.

## Đợt 27 — hiểu kịch bản viết theo kiểu thông thường
- Dán kịch bản viết kiểu ChatGPT / kịch bản phim vào hoạt hình giờ được hiểu đúng: bỏ chữ đậm (**Nam**), tiêu đề #, gạch đầu dòng; danh sách "NHÂN VẬT:" có mô tả thành dòng nhân vật (đọc giới tính và loài từ mô tả: "chú chó" → chó, "cô bé" → nữ); "Lời dẫn: / Narrator:" là lời dẫn (không còn thành nhân vật tên "Lời dẫn"); tên viết HOA "NAM:" → Nam; cảm xúc trong ngoặc "Nam (vui vẻ):" thành cử chỉ.
- Mỗi tiêu đề cảnh ("CẢNH 2 – Bờ hồ", "SCENE 2 - INT. BEDROOM - NIGHT", "[Bối cảnh: …]") đổi bối cảnh cho các cảnh sau; mỗi cảnh chỉ có những nhân vật thật sự xuất hiện trong cảnh đó (người nói hoặc được nhắc trong lời dẫn). Trước đây cả video một bối cảnh và mọi nhân vật đứng ở mọi cảnh.
- Đoán bối cảnh ưu tiên nơi chốn hơn thời gian ("Trong nhà, buổi tối" → trong nhà, không phải phố đêm); hồ, sông, vườn, bãi cỏ → công viên.
- Hộp thoại Hoạt hình nhân vật: kịch bản dán vào cũng được hiểu như trên; thêm loại dòng "🏞 Đổi bối cảnh" và khung xem trước đổi nền theo dòng đang chạy.
- Sửa đoán cử chỉ khớp nhầm giữa chữ: "rồi", "tối" không còn thành ngạc nhiên ("ồ", "ối"); "lập tức", "tức là" không còn thành tức giận; "dạy" không còn thành gật đầu; "không được" không còn thành gật đầu; "Ừ, …" nay được nhận là gật đầu.

## Đợt 28 — thêm nền là ảnh / video của bạn
- Ảnh HEIC của iPhone (trình duyệt Chrome chưa mở được) làm nền hoạt hình: trước đây hộp thoại vẫn nhận, bấm Dựng thì báo lỗi tiếng Anh "The source image cannot be decoded" và để lại một dự án trống 0 cảnh. Nay tệp được kiểm tra ngay lúc chọn: không mở được thì báo bằng tiếng Việt kèm cách khắc phục (dùng JPG/PNG/WEBP/MP4; iPhone: Cài đặt → Camera → Định dạng → Tương thích nhất); nền được nạp trước khi tạo dự án mới nên lỗi không còn làm mất gì.
- Khung xem trước của hộp thoại hiện đúng ảnh nền bạn chọn (trước chỉ là ô xám ghi tên tệp, dễ tưởng là chưa thêm được).
- Ảnh / video mà trình duyệt không báo loại tệp (hay gặp trên Windows, Android) vẫn được nhận theo đuôi tệp, cả khi kéo thả vào danh sách cảnh; ảnh không mở được báo rõ lý do thay vì "Lỗi tệp".

## Đợt 29 — mở được ảnh HEIC của iPhone
- Ảnh HEIC (iPhone) giờ dùng được ở mọi chỗ chọn / kéo thả ảnh: tool đọc tệp HEIF (các ô ảnh 512×512, vị trí, cỡ, góc xoay, lật gương), giải mã từng ô bằng bộ giải mã HEVC có sẵn trong máy qua WebCodecs, ghép lại và lưu thành JPG. Không nhúng thêm bộ giải mã nào (HEVC là chuẩn có bản quyền — lý do Chrome / Edge không tự mở HEIC). Ảnh 12 MP chuyển trong khoảng 0,3 giây.
- Máy không có bộ giải mã HEVC: báo rõ cách khắc phục (Windows: cài HEVC Video Extensions; hoặc dùng JPG).

## Đợt 30 — không đoán nhầm người thành con vật
- Chiều cao nhân vật dùng ảnh: tên người trùng chữ con vật khi bỏ dấu (Miu, Thơ → "thỏ", Bơ → "bò", Cao → "cáo") bị đoán thành mèo / thú nhỏ nên vẽ bé xíu cạnh bạn. Nay chữ con vật phải có đúng dấu ("mèo", "thỏ"); chữ không dấu (thường là tên tệp, vd. meo.png) chỉ tính khi ảnh có dáng thú (ngang / gần vuông); ảnh cao hẹp (người hoặc nhân vật đứng thẳng) không bao giờ bị thu nhỏ thành thú.

## Đợt 31 — chọn kiểu bong bóng thoại
- 6 kiểu bong bóng: Tròn, Đám mây (viền gợn, đuôi chấm tròn), Hét (hình nổ vàng, mũi nhọn chỉ vào người nói), Truyện tranh (khung vuông nét đậm), Kẹo ngọt (bo tròn, nền hồng), Tối (nền tối trong, chữ trắng) và Tự chọn theo lời (đang nghĩ / câu bỏ lửng → đám mây; "!!", chữ viết hoa, "cứu" → hét; còn lại → tròn, mặc định).
- Chọn ở bước 4 hộp thoại Hoạt hình nhân vật (khung xem trước hiện đúng kiểu); đổi từng cảnh ở thẻ Cảnh, nút "Áp dụng cho mọi cảnh".
- Bong bóng dễ thương: thêm Tai thỏ 🐰 (đôi tai hồng phấn), Tai mèo 🐱 (lavender, tai mèo, má hồng), Trái tim 💕 (tim trang trí, đuôi là trái tim), Lấp lánh ✨ (xanh pastel, sao lấp lánh), Sticker (viền trắng dày, bóng đổ như hình dán). Mọi bong bóng mềm mại hơn: đuôi cong uốn về phía người nói, nét bo tròn, bóng đổ hồng nhạt. "Tự chọn theo lời" nay: câu yêu thương → trái tim; nhân vật vẽ kiểu dễ thương (cho bé) → lấp lánh.
- Bong bóng: bỏ gạch chân dưới chữ đang đọc; chọn được **màu chữ đang đọc** (theo kiểu bong bóng, hồng, vàng, xanh dương, xanh lá, đỏ, tím, hoặc không tô — hiện cả câu) và **font chữ bong bóng** (25 font có sẵn + font tải lên). Có ở bước 4 hộp thoại (xem trước ngay) và thẻ Cảnh; nút áp cả kiểu, màu, font cho mọi cảnh. Font bong bóng được nạp sẵn khi xuất MP4.

## Đợt 32 — dòng thời gian cuộn ngang, phóng to được
- Dòng thời gian (dải cảnh + các dòng chữ, giọng, tiếng, nhạc) không còn bị nén vừa khung: mỗi cảnh rộng tối thiểu ~56 px, cuộn ngang để xem hết; nút − / + / **Vừa khung** để thu phóng, Ctrl (⌘) + cuộn chuột để phóng tại chỗ con trỏ, cuộn chuột thường để cuộn ngang. Chọn cảnh ở danh sách thì dòng thời gian tự cuộn tới cảnh đó; khi phát, vạch phát luôn nằm trong tầm nhìn. Kéo thả, kéo mép khối, bấm để tua vẫn đúng khi đã cuộn.
- Khung xem trước lúc chưa phát của video hoạt hình không còn trống: hiện lúc nhân vật cảnh đầu đã bước vào.

## Đợt 33 — hiểu prompt truyện viết cho công cụ AI làm video
- Dán prompt kiểu "# TIÊU ĐỀ / **Duration:** … / ## MAIN CHARACTERS / ### Scene 1 – … (0:00–0:25) / đoạn văn + lời thoại trong ngoặc kép / ## ENDING MESSAGE / ## AUDIO & PRODUCTION" vào hoạt hình: trước đây tool báo lỗi không dựng được (các dòng Duration, Genre… bị coi là nhân vật). Nay: bỏ qua thông tin sản xuất (thời lượng, đối tượng, phong cách, âm nhạc, ghi chú); mục nhân vật thành danh sách (Bunny là thỏ, Mom là nữ…); mỗi Scene đổi bối cảnh, đoán theo tên cảnh và câu đầu (bỏ mốc thời gian); đoạn văn thành chỉ dẫn diễn xuất (nhân vật làm theo, không đọc to); lời trong ngoặc kép do người được nhắc ở câu "X says:" ngay trước nói, nếu không thì người được nhắc gần nhất (he / she theo giới tính); "Narrator:" + lời là lời dẫn; chữ sau "Show … text:" thành thẻ chữ lớn.
- Sửa lỗi dựng hỏng khi kịch bản có hơn 6 người nói.

## Đợt 34 — tuỳ chọn xuất và soạn sẵn bài đăng
- Thẻ Xuất: mẫu theo nền tảng (TikTok, YouTube Shorts, YouTube ngang, Facebook Reels — chọn sẵn độ phân giải, khung hình/giây, chất lượng; cảnh báo khi khung dự án khác nền tảng), độ phân giải 720p / 1080p / 1440p / 4K, chất lượng thêm mức Thấp, định dạng MP4 H.264 hoặc H.265 (HEVC, nhẹ hơn ~40% nếu máy hỗ trợ, tự lùi về H.264), ước tính dung lượng trước khi xuất.
- Hộp "Video đã sẵn sàng" có mục **Đăng lên mạng**: tiêu đề, mô tả, thẻ (tags), hashtag tự soạn từ kịch bản cho YouTube, TikTok, Facebook (đúng giới hạn ký tự từng nơi, kèm ghi nguồn giọng nếu có), sửa được, nút Sao chép và nút Mở trang đăng. Chạy hoàn toàn offline; đăng tự động qua API để đợt sau.

## Đợt 35 — cài đặt chung cho mọi cảnh
- Thẻ mới **Chung** (đầu tiên): nền (kiểu, màu, góc), bộ lọc màu, font chữ, bối cảnh hoạt hình, kiểu / màu chữ đang đọc / font bong bóng, chuyển cảnh (kiểu, thời lượng). Đổi ở đây là đổi cho mọi cảnh chưa chỉnh riêng; chỉnh một mục ngay trong một cảnh thì cảnh đó giữ cái riêng — thẻ Cảnh ghi rõ "Cảnh này chỉnh riêng: …" kèm nút **↺ Về cài đặt chung**. Cảnh mới thêm tự dùng cài đặt chung. Dự án cũ bắt đầu từ giao diện cảnh đầu, cảnh nào đã khác thì coi là chỉnh riêng (không bị đổi bất ngờ); nút **Dùng cài đặt chung cho mọi cảnh** để đồng bộ tất cả.

## Đợt 36 — chuyển cảnh mượt
- Hoạt hình: các câu thoại liền nhau cùng bối cảnh giờ là một cú máy liền mạch — máy quay lướt êm (chậm–nhanh–chậm, 0,9 giây) từ khung cũ sang khung mới (toàn cảnh ↔ cận người nói) thay vì cắt thẳng; nhân vật tiếp tục từ tư thế cuối câu trước (không còn bật về tư thế đứng rồi mới chuyển). Đo: chỗ nối trước đây thay đổi ~160 trong một khung, nay tăng dần, cao nhất ~35.
- Hoạt hình: sang bối cảnh mới (tiêu đề cảnh trong kịch bản) thì hoà tan 0,6 giây thay vì cắt thẳng.
- Chuyển cảnh có chuyển động (trượt, đẩy, lướt nhanh, phóng to/nhỏ, xoay, mở cửa) có nhoè chuyển động như máy quay thật (trộn nhiều thời điểm trong một khung, số lần tự tăng theo tốc độ để vệt nhoè liền mạch).

## Đợt 37 — hoạt hình 3D (đợt 1)
- Kiểu vẽ mới **3D** cho hoạt hình nhân vật: nhân vật là mô hình 3D có khung xương (mẫu RobotExpressive, CC0) dựng bằng three.js ngay trong trình duyệt, offline. Mọi thứ khác giữ nguyên: hiểu kịch bản, vị trí đứng, đi lại, máy quay lướt, bong bóng thoại, bối cảnh, xuất MP4.
- Cử chỉ chọn chuyển động của mô hình (vẫy → Wave, đi → Walking, chạy → Running, nhảy → Jump, hoan hô / vỗ tay → giơ ngón cái, nhảy múa → Dance, gật đầu → Yes, lắc / sợ → No, ngồi → Sitting); tâm trạng đổi khuôn mặt (buồn, giận, ngạc nhiên); miệng mở theo giọng đọc; quay người 3/4 về phía người nói; mỗi nhân vật một màu; sang câu mới thì trộn dần từ chuyển động cũ.
- Nhanh: một khung đầy đủ có hai nhân vật 3D khoảng 13 ms (máy có GPU). three.js và mô hình chỉ nạp khi dùng tới.

## Đợt 38 — 3D: người, thú vật, nhập mô hình của bạn
- Gói **goi-nhan-vat-3D** (Quaternius, CC0, khoảng 32 MB): 13 người (áo thun, áo khoác, váy, vest, công sở, ông, bà, bác sĩ, đầu bếp, công nhân, Pug) và 5 thú (chó Shiba, chó Husky, cáo, ngựa, bò sữa). Mỗi nhân vật 3D tự nhận mô hình theo vai (bố mẹ → người lớn, ông bà → người già, bé → mô hình nhỏ hơn, chó → Shiba); da, tóc, áo, quần theo màu nhân vật; thú vật đúng cỡ (chó cao khoảng nửa người lớn), đứng nghiêng thấy thân, dùng chuyển động riêng (phi, nhảy, ăn, cúi đầu, giật mình).
- Thẻ Cảnh → Ngoại hình nhân vật → **Mô hình 3D** để đổi mô hình; **📦 Nhập .glb…** dùng mô hình của bạn (tự nhận chuyển động theo tên: Walk, Run, Wave, Idle, Jump…), lưu cùng dự án; ô **Quay mặt lại** cho mô hình xoay ngược.
- Sửa: vật liệu kim loại / da mặc định đen của mô hình glTF được hiển thị đúng.

## Đợt 39 — mở một, đóng cái khác
- Khung cài đặt bên phải: mở một nhóm thì nhóm đang mở tự đóng (chỉ một nhóm mở một lúc, khung luôn gọn); nút "Mở hết" vẫn mở tất cả. Các mục bấm-mở khác (menu "Thêm khác ▾", các mục YouTube / TikTok / Facebook khi đăng…) cũng vậy; menu "▾" còn tự đóng khi bấm ra ngoài.
- Sửa: chọn Kiểu vẽ **3D** trong hộp thoại Hoạt hình nhân vật làm trang vẽ lại không dừng (đơ), và video dựng ra vẫn là nhân vật 2D (mẫu nhân vật đè mất kiểu vẽ đã chọn). Thêm ảnh hướng dẫn `anh-huong-dan/tao-hoat-hinh-3d.png`.

## Đợt 40 — gỡ phụ đề tự động, ẩn / hiện bong bóng
- **Gỡ phụ đề tự động:** thẻ Cảnh có nút **🗑 Gỡ phụ đề tự động** cho cảnh đang chọn; thẻ Giọng & nhạc có nút **🗑 Gỡ phụ đề tự động ở mọi cảnh** (hỏi lại trước khi gỡ). Chỉ gỡ lớp phụ đề AI và phần khớp từng từ, các lớp chữ khác giữ nguyên; Ctrl+Z hoàn tác. Ở thẻ Chữ, lớp phụ đề tự động có nhãn 💬 để dễ nhận ra và xoá riêng.
- **Ẩn / hiện bong bóng thoại cho cả video:** nút **🙈 Ẩn bong bóng mọi cảnh** / **💬 Hiện bong bóng mọi cảnh** ở thẻ Cảnh → 🎬 Hoạt hình nhân vật và ở thẻ Chung. Cảnh tiêu đề và cảnh kết giữ nguyên.

## Đợt 41 — bấm vào nhân vật hoặc nền để chỉnh
- Bấm vào một nhân vật trên khung xem trước: bảng cài đặt chỉ hiện phần của nhân vật đó (ngoại hình & giọng, động tác trong cảnh, bong bóng thoại), nhân vật được viền nét đứt. Bấm vào nền: chỉ hiện phần nền & bối cảnh. Thanh "🎯 Đang chỉnh" + nút "Hiện mọi cài đặt" để quay lại; đổi thẻ cũng quay lại. Rê chuột lên nhân vật / chữ có con trỏ bàn tay.
- Nhóm "Hoạt hình nhân vật" ở thẻ Cảnh tách gọn thành: 🎬 Hoạt hình nhân vật (bối cảnh, góc máy), 💬 Bong bóng thoại, 🕺 Động tác trong cảnh, Ngoại hình & giọng nhân vật.
- Nút đang được chọn đổi màu rõ (nền hồng đậm, chữ trắng): Kiểu nhanh của chữ, Kiểu chuyển cảnh, Phong cách quay điện ảnh; ô màu chuyển sắc đang dùng có viền trắng.
- Lớp chữ đang chọn ở thẻ Chữ có viền nét đứt trên khung xem trước, giống nhân vật.
- Viền nhân vật bao trọn cả người (tai, mũ, tay giơ, chân) với mọi kiểu vẽ: dễ thương, hoạt hình, người que, 3D.
- Sửa lời ngay: bấm vào nhân vật (hoặc bong bóng của người đang nói) → nhóm **✏️ Lời thoại của cảnh** đứng đầu bảng: đổi người nói, sửa lời thoại, nút "Cho … nói câu này". **Nhấp đúp** vào bong bóng thoại hoặc vào chữ trên khung xem trước → ô sửa hiện ngay tại chỗ; Enter lưu, Shift+Enter xuống dòng, Esc huỷ.
- Bấm vào nền: khung xem trước có viền nét đứt quanh cả khung; nhóm **🖼 Đổi nền** đứng đầu bảng với nút **Chọn / Đổi ảnh / video nền…** (cảnh hoạt hình dùng ảnh của bạn thay bối cảnh vẽ sẵn) và **Dùng nền này cho mọi cảnh**. Ở thẻ Cảnh → 🎬 Hoạt hình nhân vật, nút "Dùng ảnh / video của bạn làm nền…" luôn hiện (trước chỉ hiện khi Bối cảnh = ảnh của bạn).

## Đợt 42 — kéo, đổi cỡ, xoay ngay trên khung; bám đường gióng thông minh
- **Nhân vật:** kéo nhân vật trên khung xem trước để dời chỗ (cả lên / xuống); kéo ô vuông ở góc khung viền để to / nhỏ (35%–250%). Mỗi cảnh nhớ chỗ & cỡ riêng; nhóm **📐 Vị trí & cỡ trong cảnh** có nút **↺ Về chỗ & cỡ tự động** và **Dùng chỗ & cỡ này cho mọi cảnh**.
- **Chữ:** kéo ô vuông ở góc để đổi cỡ chữ, kéo nút tròn phía trên để xoay (tự bám 0° / 45° / 90°…, giữ Shift để xoay từng 15°). Thẻ Chữ có thêm thanh **Xoay**. Khung viền và các nút xoay theo chữ; bấm vào chữ đã xoay vẫn trúng.
- **Bám đường gióng thông minh:** khi kéo chữ, sticker hay nhân vật, mép và tâm tự bám vào giữa khung, mép vùng an toàn và mép / tâm của các vật khác trong cảnh; hiện đường gióng xanh. Giữ Alt để đặt tự do.
- **Bảng chỉ hiện cái dùng được:** thẻ Chung không còn hiện "Nền chuyển sắc / màu" khi không cảnh nào dùng nền màu (chỉ còn Bộ lọc màu); nhóm "Chữ" chỉ hiện khi có chữ trên cảnh. Thẻ "Hoạt hình" (sticker & hiệu ứng cho video của bé) đổi tên thành **Sticker** để không nhầm với hoạt hình nhân vật.

## Đợt 43 — dòng thời gian, biểu tượng, thanh trên gọn hơn
- **Dòng thời gian:** khối giọng và nhạc hiện **sóng âm**. Rê chuột lên đầu mỗi lớp có nút **tắt tiếng** (giọng, tiếng hiệu ứng, nhạc: tắt cả khi xem và khi xuất) và **khoá** (không kéo nhầm khối của lớp đó). Phím **S** hoặc nút **✂ Cắt** cắt cảnh tại đầu đọc.
- **Chọn nhiều cảnh:** Shift + bấm để chọn một dải cảnh, Cmd/Ctrl + bấm để chọn từng cảnh; thanh "Đã chọn N cảnh" có **Nhân bản** và **Xoá** (Delete cũng xoá), Ctrl+Z hoàn tác.
- **Thanh trên cùng gọn:** Hoàn tác, Làm lại, Phím tắt thành nút biểu tượng (rê chuột để xem tên). Bộ biểu tượng SVG thống nhất thay emoji ở thanh trên, nút Vùng an toàn, Toàn màn hình, Cắt và đầu các lớp dòng thời gian.
- Chữ các thẻ bên phải to hơn; thẻ "Giọng & nhạc" đổi tên ngắn gọn thành **Âm thanh**.
- Đoạn chữ hướng dẫn dài ở cột trái thu vào nút **Mẹo** (bấm để mở).

## Đợt 44 — mẫu video có sẵn, nhạc nền theo tâm trạng
- **Mẫu video có sẵn** (✨ Tạo video mới → 🧩 Từ mẫu có sẵn, hoặc ＋ Thêm khác → Từ mẫu có sẵn): 8 mẫu — 3 mẹo nhanh, Giới thiệu sản phẩm, Câu nói truyền cảm hứng, Trước / Sau, Top 5 đếm ngược, Thông báo sự kiện, Công thức nấu ăn, Học 3 từ tiếng Anh. Mỗi mẫu có ảnh xem trước vẽ thật; rê chuột lên để xem chạy thử. Dùng mẫu tạo dự án mới (dự án cũ được lưu), sửa chữ bằng cách nhấp đúp lên khung.
- **Nhạc nền theo tâm trạng** (thẻ Âm thanh → Nhạc nền): Vui tươi, Nhẹ nhàng, Năng động, Cảm động, Hồi hộp, Trẻ em, Lo-fi thư giãn. Tool tự sáng tác ngay trong trình duyệt (hợp âm, bass, giai điệu, trống), chạy offline, không lo bản quyền; nhạc tự lặp vừa độ dài video, có nhịp để cắt cảnh theo nhịp. Nút **🔀 Đổi bài khác** cho bài mới cùng tâm trạng. Dùng mẫu video thì có sẵn nhạc hợp mẫu (bỏ tích nếu không muốn).

## Đợt 45 — kéo chữ rồi áp dụng cho chữ cùng chỗ
- Kéo một lớp chữ sang chỗ mới rồi thả chuột: nếu ở các cảnh khác còn chữ nằm đúng chỗ cũ (lệch không quá 1,5%), một ô nhỏ hiện ngay dưới chữ hỏi **Áp dụng tất cả** hay **Chỉ chữ này**. Chỉ những chữ đúng chỗ cũ mới dời theo; chữ ở chỗ khác giữ nguyên. Bấm chỗ khác, gõ phím khác hoặc Esc là bỏ qua (ô hỏi không chiếm bàn phím nên Space vẫn là phát); Ctrl+Z hoàn tác riêng bước áp dụng.
- **Nhân vật cũng vậy:** kéo hoặc đổi cỡ một nhân vật trong cảnh, nếu ở các cảnh khác nhân vật đó vẫn đứng đúng chỗ cũ (cùng độ lệch và cỡ, thường là chỗ tự động), ô hỏi đề nghị **Áp dụng tất cả** hay **Chỉ cảnh này**. Cảnh mà nhân vật đã được dời đi chỗ khác thì giữ nguyên.
- **Sửa:** áp dụng vị trí cho chữ kịch bản bỏ sót cảnh. Kịch bản hội thoại đặt lời của người bên trái ở x=9% neo trái, người bên phải ở x=91% neo phải, nên các câu của phía kia không được coi là "cùng chỗ". Giờ chữ do kịch bản tạo được nhận theo loại (lời thoại / tên người nói / dòng dịch / chữ trùng nội dung kịch bản của cảnh) và được chép cả cách neo, nên mọi câu về đúng một chỗ.
- **Sửa:** ô hỏi chỉ hiện một lần. Bấm "Chỉ chữ này / Chỉ cảnh này" rồi kéo tiếp thì tool vẫn nhớ nhóm cùng chỗ ban đầu và hỏi lại.

## Đợt 46 — lưu kịch bản để sửa và áp dụng lại
- Kịch bản dùng để dựng video (Tạo cảnh từ kịch bản, Hoạt hình nhân vật, Hoạt hình người que) được lưu cùng dự án trong trình duyệt.
- Nút **📜 Sửa kịch bản** ở cột cảnh mở lại đúng hộp đã dùng, điền sẵn kịch bản và tích sẵn **Thay các cảnh của video đang mở** (giữ nhân vật, giọng, nhạc; không tạo dự án mới). Sửa rồi bấm dựng là áp dụng lại; Ctrl+Z quay về các cảnh cũ.
- **Sửa lỗi Hoàn tác bị kẹt:** khi vẽ lại sau khi hoàn tác, tool có thể tự điền vài giá trị mặc định khiến lần Hoàn tác sau lại lưu thêm một bước và đứng yên tại chỗ. Giờ bước vừa khôi phục được cập nhật luôn nên bấm Hoàn tác lùi đúng từng bước.
- **3D:** khung viền nét đứt quanh nhân vật 3D giờ ôm đúng mô hình (đo theo hộp bao thật của mô hình khi đang xoay), không còn kéo dài lên tận bong bóng thoại hay tràn ra ngoài khung. Bấm chọn, kéo dời, kéo ô góc để đổi cỡ và hỏi áp dụng cho các cảnh khác đều chạy với nhân vật 3D.
- **Thú 3D:** đã kiểm kéo / đổi cỡ với chó, cáo, ngựa, bò sữa. Sửa: ngựa và bò bị cắt mất đầu / đuôi thành mép vuông (vùng vẽ 3D giờ rộng theo con vật); thú to hơn khung hình vẫn có ô góc để đổi cỡ (ô góc được giữ trong khung); ngựa và bò thu về cỡ hợp lý so với người (ngựa ≈ cao hơn người một chút, bò thấp hơn).
- **Sửa: chọn giọng khi đang chỉnh một nhân vật bị áp dụng cho mọi người.** Bấm nhân vật rồi sang thẻ Âm thanh trước đây mất chế độ "Đang chỉnh" và hiện ô **Giọng tiếng Việt** của cả video lên đầu. Giờ thẻ Âm thanh giữ "🎯 Đang chỉnh giọng: <tên> (chỉ người này)", chỉ hiện ô giọng của nhân vật đó (ẩn giọng chung và giọng người khác); **Hiện mọi cài đặt** để thấy lại tất cả.

## Đợt 47 — rà soát, sửa lỗi
- Sửa: dự án đã lưu kịch bản, mở **Tạo cảnh từ kịch bản** từ menu (để thêm cảnh) thì ô **Thay các cảnh hiện có** bị tích sẵn — bấm tạo là mất các cảnh đang có. Giờ chỉ nút **📜 Sửa kịch bản** mới điền sẵn kịch bản và tích ô thay cảnh; mở từ chỗ khác thì hộp như cũ.
- Sửa: ô hỏi "Áp dụng tất cả" còn treo trên màn hình sau khi hoàn tác hoặc đổi dự án; giờ tự đóng.

- **Chạm vào chữ để sửa (bên bảng setup):** bấm (hoặc chạm trên điện thoại) **một lần** vào chữ trên khung → bảng setup mở ô **Chữ**, cuộn tới và bôi chọn sẵn để gõ. Nhấp đúp vào bong bóng thoại thì con trỏ vào ô **Lời thoại**. Bỏ hẳn ô sửa nổi đè lên video. Kéo chữ vẫn chỉ dời chỗ.

## Đợt 48 — đồng dao, vè & bài hát thiếu nhi không lời
- Thẻ Âm thanh → Nhạc nền có thêm nhóm **🎶 Đồng dao, vè & bài hát thiếu nhi không lời** (26 bài), tạo ngay trong trình duyệt bằng tiếng hộp nhạc, không cần tệp, không vướng bản quyền.
- 11 bài thiếu nhi quốc tế lấy đúng giai điệu dân gian đã chép tay trong Baby says (Kìa con bướm vàng, Ngôi sao lấp lánh, Jingle Bells…).
- Bổ sung 11 bài đồng dao và 4 bài vè (Vè con vật, Vè trái cây là lời mới). Vì không có giai điệu chuẩn, tool viết giai điệu theo dấu thanh của lời trên ngũ cung, thêm tiếng mõ giữ nhịp.
- Cố ý không có Thằng Bờm, Bà Còng đi chợ: bản nhạc quen thuộc của hai bài này còn bản quyền.

## Đợt 49 — phim hoạt hình gia đình: ảnh nền vẽ sẵn, chỉ tay đúng chỗ, chó con, bong bóng
- **Chó con 4 chân** ở kiểu dễ thương: Max đứng bốn chân, có mõm, mũi, vòng cổ, vẫy đuôi, sủa thì há miệng và quay theo hướng nhìn (trước đây giống con gấu đứng thẳng).
- **Nhảy lên** trông thật hơn: chuẩn bị thì nhún gối và vung tay, lúc bay thì co chân gọn và giơ tay hình chữ V mềm (trước đây ống chân đá ngang như ếch).
- **Phòng mới:** phòng ngủ, phòng ngủ ban đêm, phòng tắm. Tên tiếng Anh (Mom, Dad, Grandma…) được vẽ thành người lớn, và người lớn chibi cao hơn hẳn trẻ em.
- **Ảnh nền có tiền cảnh** (`bgFg`): một ảnh trong suốt cắt từ chính ảnh nền (bàn ăn và đồ trên bàn) được vẽ đè lên nhân vật, nên cả nhà ngồi sau bàn theo đúng đường viền của bàn thay vì đứng trên bàn.
- **Chỉ tay vào một điểm trên khung** (`aim` của nhân vật trong cảnh): tay và mặt hướng về mặt trời, cái cây, con chim… thay vì luôn chỉ ngang vào người hoặc con vật đứng cạnh. Góc giơ tay tối đa 120° để đầu chibi không che mất tay.
- Sửa: đuôi bong bóng thoại cong ngược lên chui vào chữ khi có thẻ chữ to phía trên đẩy bong bóng xuống. Giờ đuôi luôn chĩa xuống, chỉ là mẩu ngắn khi bong bóng nằm thấp hơn đầu người nói. Chấm của bong bóng mây cũng vậy.

## Đợt 50 — động tác mới: đánh răng, ăn, nằm, ôm
- **Đánh răng** (`[brush]`, "đánh răng", "brush my teeth"): tay phải đưa bàn chải hồng lên miệng chải nhanh.
- **Ăn** (`[eat]`, "măm măm", "yummy"): tay cầm thìa đưa từ bát lên miệng rồi xuống, miệng há ra khi thìa tới rồi nhai.
- **Nằm** (`[lie]`, "nằm xuống"): cả người nằm ngang, đầu quay theo hướng nhìn. Chó con thì nằm phục, co chân.
- **Ôm** (`[hug]`, "ôm", "welcome home"): bước tới người đứng gần nhất và vòng hai tay ôm. Nếu cả hai cùng ôm thì gặp nhau ở giữa.
- Bàn chải và thìa vẽ cho kiểu nhân vật dễ thương; ở các kiểu khác chỉ có động tác tay.
- **Ôm đúng người:** nếu câu thoại gọi tên ai ("Daddy! Welcome home!") thì ôm người đó, không thì ôm người đứng gần nhất.
- **Đặt chỗ bằng tay** (`at` của nhân vật trong cảnh, 0..1 bề ngang): nhân vật đứng yên ở đó, không bị xếp lại theo các cảnh trước. Dùng để đặt nhân vật nằm đúng trên cái giường của ảnh nền.
- Khi nằm, bong bóng thoại và hiệu ứng chỉ đúng vào cái đầu đã nằm ngang.

## Đợt 51 — mở phim mẫu bằng đường dẫn
- **`?mau=<tên>`** trên địa chỉ trang mở thẳng dự án trọn gói `mau/<tên>.zip` đi kèm trang web (vd. `?mau=mia-busy-day` mở phim hoạt hình "Mia's Busy Day": 131 cảnh, 8:42, đủ tranh nền, giọng đọc, nhạc). Mở xong địa chỉ trở về bình thường, tải lại trang sẽ mở tiếp dự án vừa mở, không tạo bản sao mới. Tên sai hoặc không có tệp thì báo lỗi và giữ dự án cũ.
- Mở tệp dự án (menu **Mở**) và mở phim mẫu dùng chung một đường mở (`openProjectFile`).

## Đợt 52 — vẽ lại tay chân, đầu chó con, cảnh nằm ngủ
- **Tay chân người** (kiểu dễ thương): tay chân dài và thon hơn, gần dáng thật hơn (em bé vẫn giữ dáng mũm mĩm). Tay buông vẽ phía trước thân nên thấy rõ tay áo, cẳng tay và bàn tay (trước đây tay nấp sau thân, chỉ lòi ra một cục tròn ở hông). Bàn tay nhỏ lại. Người lớn mặc quần dài, trẻ em quần soóc.
- **Đầu chó con**: có mõm nhô ra hẳn phía trước, mũi to bóng ở đầu mõm, miệng chạy dọc theo mõm, hai tai dài cụp xuống từ đỉnh đầu, có lông mày. Trước đây mõm chỉ là một đĩa trắng dán lên mặt, trông như gấu bông.
- **Nằm ngủ trên giường**: người nằm thì đầu xoay lại gần thẳng, mặt nhìn ra như đang gối đầu lên gối. Có chăn đắp từ cằm tới chân, viền gấp màu trắng. Ai không nói thì nhắm mắt. Thêm `rot` cho người đặt tay: góc nằm (90 là nằm phẳng, nhỏ hơn để theo chiếc giường vẽ chéo).
- Sửa lỗi: lớp cận cảnh (`bgFg`, bàn ăn che người) bị mất khi lưu dự án hoặc xuất trọn gói. Giờ lớp này được giữ cùng tranh nền.
- **Nhảy múa mượt hơn**: hông lắc qua lại, ngực giữ yên hơn (trước đây cả người nghiêng theo một khối). Váy bé gái có thân cong và gấu váy tròn, gấu lắc chậm hơn hông một nhịp, không còn trông như hình tam giác lắc lư.
- **Ngồi ở bàn ăn** (cảnh có lớp cận cảnh): không ai nhảy khỏi mặt đất nữa, nên không còn cảnh cả nhà như nhảy lên bàn.

## Đợt 53 — động tác bò và bế em bé
- **Bò** (`crawl`, tag `[bò]`/`[crawl]`, lời thoại có "tập bò", "bò tới", "crawl"): cả người nghiêng về trước, chống tay và đầu gối xuống sàn, đầu ngẩng lên nhìn tới trước, bò chậm tới trước rồi dừng ở tư thế bò. Studio tự hạ người cho tay, gối chạm sàn. Với em bé đầu to, studio giữ đầu không chìm xuống sàn.
- **Bế em bé** (`carry`, tag `[bế]`/`[carry]`, lời thoại có "bế", "carry", "pick you up", "up you go"): người lớn bế lên hông một em bé (`baby` hoặc `toddler`) trong cảnh. Ưu tiên bé được gọi tên trong câu, không thì bế bé đứng gần nhất. Tay bên em bé đỡ mông, tay kia vòng trước người, vẽ đè lên em bé nên nhìn rõ là đang ôm. Bé được bế vẫn nói và nhép môi, bong bóng thoại theo đầu bé.
- Bong bóng thoại và hiệu ứng tìm đúng đầu nhân vật dù đang nằm, đang bò hay đang được bế (một cách tính chung thay cho cách tính riêng của động tác nằm).

## Đợt 54 — gom việc làm video về một chỗ
- Mọi script và kịch bản làm video chuyển từ `babys_say` sang thư mục `san-xuat-video/` trong studio, giữ nguyên bố cục: `scripts/cartoon` (kịch bản Mia, ảnh nền dùng chung `art/shared`), `scripts/promo_video` cùng `make-promo-videos.py`, `make-youtube-meta.py`, `record-app-preview.py`, `edit-app-preview.py`, `record-game-shorts.py`; thành phẩm ở `youtobe videos/`, file dựng tạm ở `build/`.
- Ảnh chụp màn hình, âm thanh, font, truyện và bài test Flutter vẫn là của app nên script đọc thẳng từ `~/Desktop/babys_say` (đổi bằng biến `BABYS_SAY_APP`). Lệnh chạy giữ như cũ, chỉ chạy từ `san-xuat-video`.
- Video mp4/mov và thư mục `build/` không đưa lên git (nặng vài GB).

## Đợt 55 — người ngồi bàn ăn không còn bị cắt, bàn tay vẽ lại
- **Bàn tay mới** (`stMitten`, p4i.js): lòng bàn tay tròn, bốn ngón ngắn hơi xòe (ngón giữa dài nhất), ngón cái bên phía thân người, một đường viền mảnh bao quanh cả bàn tay và nét kẻ nhẹ giữa các ngón. Thay cho bàn tay hình elip có viền dày trước đây, nhìn như cái vòng (người dùng: "bàn tay … xấu, chưa chân thực").
- **Cảnh có lớp bàn ăn** (nền vẽ có `bgFg`): studio tìm mép sau của mặt bàn trong lớp bàn. Mỗi người được đặt sao cho mép bàn ngang khuỷu tay, tức là ngồi sau bàn như ngồi ăn thật, không bị cắt ngang hông với hai cánh tay cụt lòi ra ở mép bàn (người dùng: "vẫn bị cắt người nhìn thấy").
- Tay buông được gập ra trước, đặt lên mặt bàn và vẽ đè lên lớp bàn. Chỗ đặt tay có ly, nồi hay bình hoa thì tay khuất sau món đó. Người đang vẫy, chỉ, ăn hay reo vẫn giữ động tác tay của mình. Chiều cao mỗi người tính từ tư thế ngồi yên, nên không nhảy lên xuống khi đổi câu thoại.
- Script dựng phim mở Chrome trên một cổng gỡ lỗi trống do Chrome tự chọn, nên hai lần dựng chạy cùng lúc không còn điều khiển nhầm trình duyệt của nhau.

## Đợt 56 — phụ đề trong Cài đặt chung
- Thẻ **Chung** có thêm nhóm **Phụ đề**, cùng kiểu với nhóm bong bóng thoại:
  - Hiện / Ẩn ở mọi cảnh.
  - Kiểu phụ đề: chữ trắng viền đen kiểu Shorts, chữ trắng trên dải đen, hộp vàng, tô sáng từng từ.
  - Font, cỡ chữ (nhỏ / vừa / lớn / rất lớn), vị trí (trên cùng / giữa / dưới / sát đáy).
  - Áp cho cả phụ đề tự động (AI nghe giọng) và lời thoại hiện dưới cảnh hoạt hình ("Phụ đề dưới").
- Mặc định mọi mục là "Giữ như đang có", nên dự án cũ không tự đổi gì.
- Chỉnh tay lớp phụ đề của một cảnh thì cảnh đó giữ cách chỉnh riêng, có nút "↺ Về cài đặt chung" như các mục khác.
- Phụ đề làm sau (bấm phụ đề tự động, hay dựng hoạt hình mới) tự theo cài đặt chung.

## Đợt 57 — nói chuyện nhẹ nhàng, không rung cả người
- Động tác **nói** (`talk`) bình tĩnh hơn: một tay khẽ ra hiệu chậm, tay kia buông tự nhiên, đầu chỉ gật và nghiêng rất nhẹ. Trước đây hai tay vung nhanh (2–3 nhịp mỗi giây), đầu vừa gật vừa nghiêng liên tục, nhìn như cả người đang rung (người dùng: "nói chuyện không cần rung cả người").
- Các động tác khác (vẫy, chỉ, reo, cười…) giữ nguyên.

## Đợt 58 — em bé sơ sinh quấn khăn
- Nhân vật có thể là **em bé sơ sinh quấn khăn** (`ch.wrap`; trong kịch bản hoạt hình dùng `@age Mia newborn`). Em bé được quấn khăn sơ sinh trắng có sọc hồng và xanh như ở bệnh viện, mép khăn ôm dưới cằm, có vạt khăn gấp chéo trước bụng. Khăn che kín tay chân, khi nằm trên giường cũng như khi được bế; lúc được bế thì bọc ngắn lại, tay người bế vòng qua (người dùng: "em bé lúc bé không có khăn quấn hoặc chân đâu?").
- Script dựng phim: khi cảnh chưa có ảnh nền vẽ sẵn, các chỉnh tay `dy`, `sc`, `rot` (canh theo nôi hay giường trong ảnh) được bỏ qua, và người đang nằm được đặt lên giường có sẵn của phòng do studio tự vẽ, thay vì lơ lửng giữa không trung.

## Đợt 59 — bế ru em bé sơ sinh, bố mẹ âu yếm, bình sữa
- **Tỉ lệ:** em bé sơ sinh quấn khăn được vẽ nhỏ hơn hẳn bố mẹ (khoảng 0,6 lần), không còn to gần bằng người lớn (người dùng: "so sánh kích thước với bố mẹ chưa phù hợp với bé mới sinh").
- **Bế ru:** người bế em bé sơ sinh bế ngang ngực, đầu bé tựa khuỷu tay, bé nằm trên hai cẳng tay. Chỉ có hai bàn tay ôm vòng lên mép khăn, cẳng tay không vẽ đè ngang qua người bé (người dùng: "tay người mẹ đang đi xuyên qua con"). Người bế khẽ đung đưa, nghiêng đầu nhìn xuống bé, mắt cười. Trẻ lớn hơn vẫn được bế ngồi trên hông như cũ (người dùng: "bế em bé cũng chưa hợp lý").
- **Âu yếm:** khi trong cảnh có em bé sơ sinh (đang được bế hay đang nằm), người lớn đứng gần mà không có động tác riêng sẽ nghiêng người về phía bé, nghiêng đầu nhìn bé, mắt cười. Ai đứng đủ gần thì đưa tay chạm bé (người dùng: "cử chỉ của bố, mẹ âu yếm bé chưa có, chỉ thấy đứng thôi").
- **Cho bú bình:** động tác mới `feed` ("Bế cho bé bú bình"). Một tay đỡ bé, tay kia cầm bình sữa kề miệng bé; bình sữa do studio tự vẽ. Câu thoại nhắc tới "milk", "bottle", "bú"… khi đang bế em bé sơ sinh cũng tự cầm bình.

## Đợt 60 — tập 1 "Hello, Baby Mia!": phụ đề, tiếng thật, ảnh nền, thumbnail mới
- **Hai bàn tay trước khi phim chạy:** lúc cả nhà bật vào màn hình, đôi tay bế em bé vẽ đủ cỡ dưới sàn. Giờ tay thu nhỏ cùng người bế, và em bé được bế bật vào cùng lúc với người bế.
- **Phụ đề thay bong bóng:** phim hoạt hình hiện lời thoại thành phụ đề dưới hình.
- **Tiếng thật:** dòng `@sfx <tên>` trước một câu thoại thay giọng đọc bằng tiếng thật (khóc, ê a của em bé, chó sủa), file ở `scripts/cartoon/art/shared/sfx/` (nguồn và giấy phép trong `SOURCES.txt`). Mô tả YouTube tự ghi nguồn khi giấy phép yêu cầu.
- **Người cân với phòng:** trên ảnh nền vẽ sẵn, nhân vật vẽ bằng 80% cỡ cũ. Cảnh mở đầu chỉ có những ai ở cảnh đầu (không còn chó trong bệnh viện).
- **Bình sữa:** núm ti đặt đúng miệng bé, bình không che mắt.
- **Chỉ tay:** câu có `@aim` luôn quay toàn cảnh, tay không đâm vào người đứng cạnh.
- **Thẻ cuối:** đứng yên, không zoom làm chữ và điện thoại tràn khỏi màn hình.
- **Thumbnail mới** (`scripts/cartoon/cartoon_thumbnail.py`): cả nhà phóng to bên phải, tiêu đề kiểu nhãn dán font Lilita One mỗi chữ một màu, logo Baby Says đúng tỉ lệ.

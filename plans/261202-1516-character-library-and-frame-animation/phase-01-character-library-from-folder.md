# Phase 1 — Thư viện nhân vật từ thư mục

**Ưu tiên:** cao · **Trạng thái:** ✅

## Yêu cầu
- Nút "📁 Chọn thư mục ảnh nhân vật…" (input `webkitdirectory`) trong hộp thoại "Hoạt hình nhân vật".
- Đọc tên tệp → nhóm theo nhân vật + vai trò (base / blink / talk / tư thế). Hỗ trợ dạng phẳng `Ten_vaitro.png` và thư mục con `Ten/vaitro.png`.
- Lưu vào IndexedDB (`idb` sẵn có, key `charlib`) dạng `{key,name,files:{role:File}}` → dùng lại sau khi tải lại trang.
- Bảng nhân vật: nhân vật trùng tên thư viện (so khớp bỏ dấu) tự chọn "📁 Thư viện"; vẫn đổi được.
- Ô "Mẫu" trong bảng thuộc tính nhân vật cũng liệt kê thư viện → áp cho dự án đang mở.

## Kiến trúc
- `p4g.js`: `CL_parse(files)`, `CL_load()/CL_save()`, `CL_find(name)`, `CL_apply(ch,entry)` → `loadVisual` từng tệp, gán `ch.sprite`, `ch.frames={blink,talk,poses:{act:id}}`, `ch.lib=key`.
- `usedMedia()` thêm id của `ch.frames` để lưu cùng dự án.

## Rủi ro
- Thư mục lớn → chỉ nhận ảnh (`image/*`), bỏ qua tệp khác.
- Tên tiếng Việt có dấu → so khớp bằng `fold()` (bỏ dấu, thường hoá).

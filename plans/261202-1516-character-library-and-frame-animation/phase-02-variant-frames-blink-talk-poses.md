# Phase 2 — Khung ảnh biến thể: chớp mắt, nói, tư thế

**Ưu tiên:** cao · **Trạng thái:** ✅

## Yêu cầu
- Chớp mắt: khi `blink` (đã có nhịp 3.4s) và có ảnh `blink` → vẽ ảnh nhắm mắt.
- Nói: theo độ to giọng `mk` > ngưỡng → ảnh `talk` (mấp máy theo giọng); không có giọng → nhịp giả sẵn có.
- Tư thế: hành động cảnh (`wave`, `jump`, `sad`…) có ảnh cùng tên → dùng ảnh đó (ưu tiên hơn talk).
- Ảnh biến thể cắt theo khung (bbox) của ảnh chính khi cùng kích thước → không lệch/nhảy.
- Hướng quay (lật ảnh) lấy từ ảnh chính cho mọi khung.

## Kiến trúc
- `stSprite(id, refId)`: nếu có `refId` cùng kích thước → dùng bbox của ảnh chính.
- `CL_frame(ch,o)` chọn id khung; `stCharacter` vẽ khung đó, `dir` từ ảnh chính.
- `stReady()` nạp sẵn mọi khung trước khi xuất video.

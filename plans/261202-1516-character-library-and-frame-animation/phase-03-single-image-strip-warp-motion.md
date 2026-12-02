# Phase 3 — Ảnh đơn sống động: uốn ảnh theo dải

**Ưu tiên:** trung bình · **Trạng thái:** ✅

## Yêu cầu
- Thay xoay cứng cả ảnh bằng uốn theo dải ngang: chân đứng yên, thân thở nhẹ, đầu đung đưa; khi nói đầu gật nhẹ.
- Hành động mạnh (nhảy múa, giận…) giữ hiệu ứng cũ.

## Kiến trúc
- `CL_warpDraw(x,img,w,h,sway,nod,breath)`: vẽ ~28 dải ngang, mỗi dải lệch x theo `sway*h²` (h=độ cao 0..1), vùng ngực giãn theo `breath`, phần đầu lệch thêm `nod`.
- Gọi từ `stSpriteDraw` cho trạng thái idle/talk.

## Bước sau (Phase 4, chưa làm)
- Chấm 2 mắt + miệng trên ảnh đơn → tự vẽ mí mắt chớp và miệng theo giọng khi không có ảnh biến thể.

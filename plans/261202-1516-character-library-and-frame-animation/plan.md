# Thư viện nhân vật + hoạt hình bằng ảnh biến thể

Mục tiêu: ảnh nhân vật (chibi PNG) chọn **một lần theo thư mục**, lưu trong trình duyệt; mọi video sau tự dùng lại.
Nhân vật chớp mắt / mấp máy miệng / đổi tư thế bằng ảnh biến thể; ảnh đơn vẫn "sống" nhờ uốn ảnh (thở, đung đưa, gật đầu).

Bối cảnh: LivePortrait (cách C) đã thử trên ảnh chibi → chỉ quay đầu được, mắt/miệng hỏng → bỏ (xem báo cáo trong hội thoại).

## Phases

| # | Phase | Trạng thái |
|---|-------|-----------|
| 1 | [Thư viện nhân vật từ thư mục](phase-01-character-library-from-folder.md) | ✅ xong |
| 2 | [Khung ảnh biến thể: chớp mắt, nói, tư thế](phase-02-variant-frames-blink-talk-poses.md) | ✅ xong |
| 3 | [Ảnh đơn sống động: uốn ảnh theo dải](phase-03-single-image-strip-warp-motion.md) | ✅ xong |
| 4 | Chấm mắt/miệng trên ảnh đơn để tự chớp + nói (chưa làm, chờ phản hồi) | ⏸ |

## Quy ước thư mục ảnh

```
nhan-vat/
  Nam.png            ảnh chính (bắt buộc)
  Nam_blink.png      nhắm mắt       (tên khác: _nham, _chop)
  Nam_talk.png       há miệng       (tên khác: _noi, _ha)
  Nam_wave.png       tư thế vẫy tay (tên khác: _vay) … mọi hành động [vẫy] [nhảy] [buồn]…
  Lan/               hoặc mỗi nhân vật 1 thư mục con:
    Lan.png | base.png | thuong.png, blink.png, talk.png, wave.png …
```
Ảnh biến thể nên cùng kích thước khung với ảnh chính để không bị lệch.

## Files
- Tạo: `ma-nguon/p4g.js` (thư viện + chọn khung + uốn ảnh)
- Sửa: `ma-nguon/p4e.js` (vẽ sprite, bảng nhân vật, stickGo), `ma-nguon/p3.js` (nút), `ma-nguon/p2.js` (usedMedia), `ma-nguon/head.html` (input thư mục), `ma-nguon/build.py`, `index.html`

## Kiểm thử
Playwright: chọn thư mục mẫu → tạo video 2 lần không chọn lại ảnh → kiểm tra sprite + khung blink/talk được dùng, ảnh chụp màn hình.

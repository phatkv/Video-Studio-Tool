"""Vietnamese promo copy: a Vietnamese parent, the child learns English.

Lines follow scripts/store-marketing/slides-copy.json (vi); numbers (23 topics,
39 situations, 41 Vietnamese tales) are the ones that copy and the app's Story
time screen show. Game names are the app's own (lib/localization/l10n/app_vi.arb).
Headlines mark accent words with [ ], \\n forces a line break.
"""
LANG = "vi"
TOUR_LANG = "vi"  # build/site_tours_raw/vi.mp4: English lessons, Vietnamese labels
FOLDER = "promo-vi"
CTA = "Tải miễn phí trên App Store & Google Play"
CHIPS = ["Không cần tài khoản", "4 cấp độ theo tuổi", "5 ngôn ngữ"]
END = "Mỗi ngày [học nói] qua trò chơi"

# Tour shots: (start, end[, speed]); reflex_hit is when its answer shows.
TOUR = dict(home=(0.0, 4.8, 1.4), grid=(6.0, 7.5), cards=(10.1, 15.4, 1.6),
            roleplay=(21.0, 26.6, 1.6), reflex=(30.4, 38.2, 2.0), reflex_hit=37.3,
            games=(40.5, 41.5), story=(47.9, 50.6), story2=(50.9, 53.9))
CARD_VOICES = True  # the flashcards are English words: play their voice
ROLEPLAY_STILL, PARENTS_STILL = "06-roleplay.png", "10-statistics.png"
STORY_CARDS = [("vn", "tam_and_cam", 1), ("vn", "thanh_giong", 11)]

FULL = {  # (pill, title, sub)
    "hook": ("Ba mẹ có thấy quen?", "Con chỉ xem điện thoại…\nhay vừa chơi [vừa học]?",
             "Biến giờ dùng điện thoại thành giờ học tiếng Anh"),
    "intro": ("Giới thiệu Baby Says", "Bé học [tiếng Anh] vui mỗi ngày",
              "Tranh đẹp, giọng đọc chuẩn, trò chơi bé mê"),
    "words": ("Từ vựng", "Học từ mới\nqua [tranh]", "23 chủ đề quen thuộc, chạm hình là nghe đọc"),
    "roleplay": ("Hội thoại", "Bé [nhập vai],\ntự tin nói", "39 tình huống: chào hỏi, đi học, thăm ông bà…"),
    "reflex": ("Phản xạ", "Luyện [phản xạ]\nnói nhanh", "Nhìn câu, nói ngay, nhớ lâu hơn"),
    "games": ("Trò chơi", "Vừa [chơi] vừa học", "Tô màu, chọc bóng, lật thẻ, mưa chữ…"),
    "stories": ("Truyện cổ tích", "Nghe [truyện cổ tích]\nmỗi tối",
                "41 truyện Việt Nam, cùng truyện Nhật, Hàn, Trung Quốc…"),
    "parents": ("Dành cho ba mẹ", "Ba mẹ [theo dõi]\ntiến bộ", "Chuỗi ngày học, thời gian và số từ bé đã biết"),
}
HOOK = {
    "open": ("Ba mẹ ơi!", "Con mê [điện thoại]?", "Biến giờ chơi thành giờ học tiếng Anh"),
    "words": (None, "Học từ mới\nqua [tranh]", "Chạm hình là nghe đọc chuẩn"),
    "bubble": (None, "Nghe từ, [chọc bóng]", None),
    "memory": (None, "Lật thẻ, [nhớ từ]", None),
    "roleplay": (None, "Bé [nhập vai],\ntự tin nói", "Chào hỏi, đi học, thăm ông bà…"),
    "stories": (None, "Nghe [truyện cổ tích]\nmỗi tối", "41 truyện cổ tích Việt Nam"),
}

# Saint Giong: silent boy -> first words -> giant -> fire horse -> the sky.
STORY = dict(
    story="thanh_giong", region="vn", media="thanh_giong_en", voice="en-US-JennyNeural",
    lang="en", under="vi",
    header={"pill": "Cổ tích Việt Nam · kể bằng tiếng Anh", "title": "Thánh Gióng",
            "sub": "[Saint Giong]"},
    hook="Bé nhà mình đã nghe\n[Thánh Gióng] bằng tiếng Anh chưa?",
    # (paragraph, sentence, Ken Burns zoom, focus)
    beats=[(2, 0, (1.0, 1.1), (0.5, 0.6)), (4, 0, (1.02, 1.12), (0.4, 0.55)),
           (7, 1, (1.0, 1.12), (0.62, 0.4)), (8, 1, (1.14, 1.0), (0.45, 0.5)),
           (12, 0, (1.0, 1.1), (0.5, 0.35))],
    outro=("[41 truyện]\ncổ tích Việt Nam", "Nghe bằng tiếng Anh hoặc tiếng Việt"),
    end="Mỗi tối [một câu chuyện]",
)

# One list of beats (pill, title, sub) per part of promo_storyboards_games.GAMES.
GAMES = {
    "quiz": [
        [("Đố vui hình & từ", "Bé nhà mình\nbiết [bao nhiêu từ]?", "Nghe, nhìn và chọn đúng"),
         (None, "Nghe và [chọn đúng]", "Câu đố ngắn giúp bé nhớ từ lâu hơn")],
        [("Bé chưa biết chữ?", "Chỉ cần [nhìn hình]\nvà nghe", "Chế độ tranh cho bé chưa biết đọc")],
        [("Tàu chữ cái", "Lên [tàu chữ]!\nĐiền chữ còn thiếu", "Làm quen bảng chữ cái theo thứ tự"),
         (None, "Mỗi câu đúng\nthêm một [ngôi sao]", None)]],
    "riddle": [[
        ("Đoán từ", "Đố bé đoán\n[từ bí ẩn] là gì?", "Gợi ý tiếng Anh, chạm để dịch"),
        (None, "Chọn từng [chữ cái]", "Đánh vần để ghi nhớ từ vựng tốt hơn"),
        (None, "[Đúng rồi!]\nBé đánh vần giỏi quá", None)]],
    "level": [[
        ("Kiểm tra trình độ", "Bé đang ở\n[trình độ] nào?", "Ghép câu để kiểm tra trình độ hiện tại"),
        (None, "Chọn từ,\n[ghép câu] hoàn chỉnh", "Có dịch sang tiếng Việt"),
        (None, "Biết trình độ,\nhọc [đúng sức]", None)]],
    "rain": [
        [("Mưa Từ Vựng", "Từ rơi\nnhư [mưa]!", "Bắt từ thật nhanh để luyện phản xạ"),
         (None, "Chọn từ [viết đúng],\nbỏ qua từ sai", None)],
        [("Chế độ chém hình", "Giờ đến lượt\n[chém hình]!", "Nhìn từ trên mây, chém đúng hình"),
         (None, "Càng nhanh,\n[combo] càng cao", None)]],
    "walk": [
        [("Dạo Chơi Tìm Từ", "Cùng bé\n[dạo chơi] tìm từ", "Chọn nhân vật, chọn nơi khám phá"),
         (None, "Nghe tên đồ vật,\n[đi tìm] đúng chỗ", None)],
        [("Bản đồ thứ 2", "Từ ngôi nhà\nra [khu vườn]!", "Mỗi nơi một bộ từ vựng riêng"),
         (None, "Tìm đủ đồ vật\nlà [mở khoá] nơi mới", None)]],
}

NAMES = {
    "full": "baby-says-quang-cao-vi-16x9",
    "hook": "baby-says-short-vi-hook-9x16",
    "story": "baby-says-short-vi-co-tich-9x16",
    "games": {"quiz": "baby-says-short-vi-game-do-vui-hinh-tu-9x16",
              "riddle": "baby-says-short-vi-game-doan-tu-9x16",
              "level": "baby-says-short-vi-game-kiem-tra-trinh-do-9x16",
              "rain": "baby-says-short-vi-game-mua-tu-vung-9x16",
              "walk": "baby-says-short-vi-game-dao-choi-tim-tu-9x16"},
}

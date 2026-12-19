"""YouTube title, description, tags and thumbnail spec for each promo-vi video
(keys: promo_copy_vi.NAMES; written out by scripts/make-youtube-meta.py).

Facts are the app's own (store copy in scripts/store-marketing/slides-copy.json):
23 topics, 39 situations, 41 Vietnamese stories, 4 age levels, 5 languages,
no account needed. Shorts titles stay under ~70 characters with #shorts;
the first three hashtags of a description show above the title.
"""
from promo_youtube_links import ANDROID, IOS, WEB

TITLE_LABEL = "ký tự"

FOOTER = f"""📲 Tải Baby Says miễn phí:
• iPhone/iPad: {IOS}
• Android: {ANDROID}
• Website: {WEB}

✨ Baby Says – app học tiếng Anh cho bé:
• 23 chủ đề từ vựng có tranh, chạm là nghe đọc
• 39 tình huống hội thoại để bé nhập vai
• 41 truyện cổ tích Việt Nam bằng tiếng Anh
• Trò chơi luyện từ: đố hình, đoán từ, mưa từ vựng, dạo chơi tìm từ
• 4 cấp độ theo tuổi, 5 ngôn ngữ, không cần tài khoản"""

BASE_TAGS = ["baby says", "học tiếng anh cho bé", "tiếng anh trẻ em", "app học tiếng anh",
             "tiếng anh mầm non", "bé học tiếng anh", "từ vựng tiếng anh cho bé",
             "english for kids", "app cho bé", "shorts"]

# key: title, description lead, hashtags, extra tags (first), thumbnail.
# Thumbnail: theme, pill, headline ([accent]), and the picture: ("game", segment,
# hit kind or None, hit index, seconds from the hit), ("shot", file), ("tour", s)
# or ("art", file).
VIDEOS = {
    "quiz": (
        "Bé chưa biết chữ vẫn học tiếng Anh được? 🚂 Tàu chữ cái #shorts",
        "Đố vui hình & từ trong Baby Says: bé đã biết đọc thì nghe từ và chọn đúng hình; "
        "bé chưa biết chữ thì có chế độ tranh và trò chơi tàu chữ cái – điền chữ còn thiếu "
        "để làm quen bảng chữ cái theo thứ tự. Mỗi câu đúng thêm một ngôi sao!",
        ["#shorts", "#hoctienganh", "#tauchucai", "#tienganhchobe", "#babysays"],
        ["tàu chữ cái", "bảng chữ cái tiếng anh", "học chữ cái cho bé", "đố vui cho bé",
         "game đố hình", "bé chưa biết chữ", "alphabet for kids", "quiz tiếng anh"],
        ("lavender", "Đố vui hình & từ", "[Chưa biết chữ]\nvẫn chơi được!",
         ("game", "quizkid", "train", 0, -0.5))),
    "rain": (
        "Mưa từ vựng tiếng Anh ⚡ Bé chém hình siêu nhanh! #shorts",
        "Mưa Từ Vựng trong Baby Says: từ rơi như mưa, bé chọn từ viết đúng và bỏ qua từ sai. "
        "Chế độ chém hình: nhìn từ trên mây, chém đúng hình đang rơi. Càng nhanh combo càng "
        "cao – luyện phản xạ tiếng Anh mà bé cứ ngỡ đang chơi game!",
        ["#shorts", "#hoctienganh", "#chemhinh", "#tienganhchobe", "#babysays"],
        ["mưa từ vựng", "chém hình", "game chém hoa quả học tiếng anh", "game phản xạ cho bé",
         "luyện phản xạ tiếng anh", "game từ vựng", "word rain", "đánh vần tiếng anh"],
        ("pink", "Mưa Từ Vựng", "[Chém hình]\ncực đã!",
         ("game", "rain2", None, 0, -1.2))),
    "walk": (
        "Nghe tiếng Anh, tìm đúng đồ vật! 🏡 Game Dạo Chơi Tìm Từ #shorts",
        "Bé nghe một từ tiếng Anh rồi đi tìm đồ vật đó trong ngôi nhà và khu vườn! Dạo Chơi Tìm "
        "Từ trong Baby Says: chọn nhân vật, chọn nơi khám phá, nghe tên đồ vật (Chimney, "
        "Bathroom, Snail…) rồi chạm đúng chỗ. Tìm đúng, từ hiện lên kèm nghĩa tiếng Việt (Ống "
        "khói, Phòng tắm, Con ốc sên…) để bé vừa chơi vừa nhớ. Mỗi bản đồ một bộ từ vựng riêng "
        "– tìm đủ đồ vật là mở khoá nơi mới!",
        ["#shorts", "#hoctienganh", "#tienganhchobe", "#tuvungtienganh", "#babysays"],
        ["dạo chơi tìm từ", "game tìm đồ vật", "từ vựng tiếng anh về ngôi nhà",
         "từ vựng tiếng anh con vật", "game nghe tiếng anh cho bé", "tìm đồ vật tiếng anh",
         "game khám phá cho bé", "word walk"],
        ("mint", "Dạo Chơi Tìm Từ", "Nghe tiếng Anh,\n[tìm] đúng đồ vật!",
         ("game", "walk", None, 1, 0.35, (0.17, 0.0, 0.81, 1.0)))),
    "riddle": (
        "Đố bé đoán từ tiếng Anh này! 🤔 Game đánh vần cho bé #shorts",
        "Đoán từ trong Baby Says: có gợi ý tiếng Anh (chạm để dịch), bé chọn từng chữ cái "
        "để ghép thành từ bí ẩn. Đánh vần để ghi nhớ từ vựng tốt hơn!",
        ["#shorts", "#hoctienganh", "#danhvan", "#tienganhchobe", "#babysays"],
        ["đoán từ", "đố từ tiếng anh", "đánh vần tiếng anh", "spelling for kids",
         "game đoán chữ", "từ bí ẩn", "câu đố tiếng anh cho bé"],
        ("peach", "Đoán từ", "Bé đoán được\n[từ bí ẩn] không?",
         ("game", "riddle", None, 1, -1.0))),
    "level": (
        "Bé học tiếng Anh tới trình độ nào? 🎯 Thử ngay #shorts",
        "Kiểm tra trình độ trong Baby Says: bé chọn từ để ghép câu hoàn chỉnh, có dịch "
        "sang tiếng Việt. Biết trình độ hiện tại để học đúng sức!",
        ["#shorts", "#hoctienganh", "#kiemtratrinhdo", "#tienganhchobe", "#babysays"],
        ["kiểm tra trình độ tiếng anh", "test tiếng anh cho bé", "ghép câu tiếng anh",
         "trình độ tiếng anh trẻ em", "level test", "ngữ pháp tiếng anh cho bé"],
        ("blue", "Kiểm tra trình độ", "Bé đang ở\n[trình độ] nào?",
         ("game", "level", None, 1, -1.0))),
    "story": (
        "Thánh Gióng bằng tiếng Anh 📖 Nghe truyện cổ tích cùng bé #shorts",
        "Nghe thử Thánh Gióng – truyện cổ tích Việt Nam kể bằng tiếng Anh trong Baby Says, "
        "chữ sáng theo từng từ và có câu tiếng Việt bên dưới. 41 truyện cổ tích Việt Nam cho "
        "bé nghe mỗi tối!",
        ["#shorts", "#truyencotich", "#thanhgiong", "#hoctienganh", "#babysays"],
        ["thánh gióng", "truyện cổ tích tiếng anh", "truyện cổ tích việt nam",
         "kể chuyện cho bé", "truyện tiếng anh cho bé", "nghe truyện trước khi ngủ",
         "vietnamese folk tale", "bedtime story"],
        ("night", "Truyện cổ tích", "[Thánh Gióng]\nbằng tiếng Anh",
         ("art", "thanh_giong_4"))),
    "hook": (
        "Con mê điện thoại? Biến thành giờ học tiếng Anh 😍 #shorts",
        "Ba mẹ ơi, con mê điện thoại? Biến giờ xem điện thoại thành giờ học tiếng Anh cùng "
        "Baby Says! Bé chạm hình là nghe từ tiếng Anh (Apple, Banana, Orange…), nghe từ chọc "
        "bóng, lật thẻ nhớ từ, nhập vai hội thoại tiếng Anh đơn giản và nghe truyện cổ tích "
        "mỗi tối – có nghĩa tiếng Việt kèm theo nên bé luôn hiểu mình đang học từ gì.",
        ["#shorts", "#hoctienganh", "#tienganhchobe", "#nuoidaycon", "#babysays"],
        ["con mê điện thoại", "nuôi dạy con", "bé vừa chơi vừa học", "học tiếng anh qua tranh",
         "từ vựng tiếng anh trái cây", "học tiếng anh qua trò chơi", "app giáo dục trẻ em",
         "learn english"],
        ("pink", "Ba mẹ ơi! Con mê điện thoại?", "Biến thành giờ\n[học tiếng Anh]",
         ("tour", 10.6))),
    "full": (
        "Baby Says – App học tiếng Anh cho bé qua tranh, trò chơi & truyện cổ tích",
        "Baby Says giúp bé học tiếng Anh vui mỗi ngày: tranh đẹp, giọng đọc chuẩn, trò chơi bé "
        "mê. Học từ mới qua tranh, nhập vai hội thoại, luyện phản xạ nói nhanh, nghe truyện cổ "
        "tích mỗi tối – và ba mẹ theo dõi được tiến bộ của con (chuỗi ngày học, thời gian và số "
        "từ bé đã biết).",
        ["#hoctienganh", "#tienganhchobe", "#babysays"],
        ["review app học tiếng anh", "app học tiếng anh cho trẻ em tốt nhất", "phần mềm học tiếng anh cho bé",
         "học tiếng anh qua truyện", "hội thoại tiếng anh cho bé", "giới thiệu app"],
        ("blue", "Giới thiệu Baby Says", "Bé học\n[tiếng Anh]\nvui mỗi ngày",
         ("shot", "01-home.png"))),
}


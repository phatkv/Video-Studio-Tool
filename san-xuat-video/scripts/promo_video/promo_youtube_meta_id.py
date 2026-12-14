"""YouTube title, description, tags and thumbnail spec for each promo-id video
(keys: promo_copy_id.NAMES; written out by scripts/make-youtube-meta.py).

Facts are the app's own (slides-copy.json id): 23 topik, 39 adegan, dongeng
Vietnam, Jepang, Korea, Tiongkok, dan lainnya, 4 tahap sesuai usia, 5 bahasa,
tanpa akun. Game names as in app_id.arb.
"""
from promo_youtube_links import ANDROID, IOS, WEB

TITLE_LABEL = "karakter"

FOOTER = f"""📲 Unduh Baby Says gratis:
• iPhone/iPad: {IOS}
• Android: {ANDROID}
• Web: {WEB}

✨ Baby Says – aplikasi bahasa Inggris untuk anak:
• 23 topik sehari-hari, ketuk gambar dan dengar suara penutur asli
• 39 adegan bermain peran: menyapa, sekolah, ke rumah kakek nenek…
• Dongeng dari seluruh dunia dibacakan dalam bahasa Inggris
• Game kata: Kuis Gambar & Kata, Tebak Kata, Hujan Kata, Jalan-jalan Kata
• 4 tahap sesuai usia · 5 bahasa · tanpa akun"""

BASE_TAGS = ["baby says", "belajar bahasa inggris anak", "bahasa inggris untuk anak", "english for kids",
             "aplikasi edukasi anak", "belajar sambil bermain", "kosakata bahasa inggris",
             "game edukasi anak", "anak usia dini", "shorts"]

VIDEOS = {
    "quiz": (
        "Belum bisa baca? Tetap bisa main bahasa Inggris! 🚂 Kereta huruf #shorts",
        "Kuis Gambar & Kata di Baby Says: anak yang sudah bisa membaca mendengar kata lalu mengetuk "
        "gambar yang benar. Untuk yang belum bisa membaca ada mode gambar dan kereta huruf – isi "
        "gerbong kosong dan kenali ABC berurutan. Setiap jawaban benar dapat bintang!",
        ["#shorts", "#BelajarBahasaInggris", "#ABC", "#AnakUsiaDini", "#babysays"],
        ["kereta huruf", "belajar abc", "alfabet bahasa inggris", "kuis gambar dan kata",
         "kuis bahasa inggris anak", "anak belum bisa membaca", "alphabet for kids"],
        ("lavender", "Kuis Gambar & Kata", "Belum bisa baca?\n[Tetap bisa main!]",
         ("game", "quizkid", "train", 0, -0.5))),
    "rain": (
        "Kata bahasa Inggris turun seperti hujan! ⚡ Tebas gambarnya #shorts",
        "Hujan Kata di Baby Says: tangkap hanya kata yang ejaannya benar. Di mode gambar, lihat kata "
        "di awan lalu tebas gambar yang tepat! Makin cepat, makin banyak kombo – refleks bahasa "
        "Inggris terlatih sambil bermain.",
        ["#shorts", "#BelajarBahasaInggris", "#KosakataBahasaInggris", "#GameEdukasi", "#babysays"],
        ["hujan kata", "game kata bahasa inggris", "latihan ejaan", "game refleks",
         "game edukasi anak", "word rain"],
        ("pink", "Hujan Kata", "[Tebas gambarnya]\nseru banget!", ("game", "rain2", None, 0, -1.2))),
    "walk": (
        "Jalan-jalan sambil belajar bahasa Inggris 🗺️ 2 peta cari kata #shorts",
        "Jalan-jalan Kata di Baby Says: pilih tokoh dan tempat, dengar katanya lalu cari bendanya. "
        "Dari rumah ke halaman, kata baru di setiap peta – semua ketemu, tempat baru terbuka!",
        ["#shorts", "#BelajarBahasaInggris", "#KosakataBahasaInggris", "#AnakUsiaDini", "#babysays"],
        ["jalan-jalan kata", "benda di rumah bahasa inggris", "game cari benda",
         "listening bahasa inggris anak", "word walk"],
        ("mint", "Jalan-jalan Kata", "[2 peta]\nuntuk cari kata", ("game", "walk2", None, 0, -0.6))),
    "riddle": (
        "Kata apa ini? 🤔 Tebak ejaan bahasa Inggris #shorts",
        "Tebak Kata di Baby Says: baca petunjuk bahasa Inggris (ketuk untuk terjemahan), lalu pilih "
        "huruf satu per satu untuk menyusun kata rahasia. Eja katanya, ingat lebih lama!",
        ["#shorts", "#KosakataBahasaInggris", "#Ejaan", "#BelajarBahasaInggris", "#babysays"],
        ["tebak kata", "tebak-tebakan bahasa inggris", "spelling untuk anak", "cara hafal kosakata",
         "latihan mengeja"],
        ("peach", "Tebak Kata", "Apa\n[kata rahasia] ini?", ("game", "riddle", None, 1, -1.0))),
    "level": (
        "Level bahasa Inggris si Kecil berapa? 🎯 Tes level #shorts",
        "Tes level di Baby Says: pilih kata, susun kalimat, dan cek level bahasa Inggrismu (dengan "
        "terjemahan bahasa Indonesia). Tahu levelnya, belajarnya pas!",
        ["#shorts", "#BelajarBahasaInggris", "#TesLevel", "#AnakSD", "#babysays"],
        ["tes level bahasa inggris", "kemampuan bahasa inggris anak", "menyusun kalimat",
         "grammar untuk anak", "level test"],
        ("blue", "Tes level", "Berapa [level]\nsi Kecil?", ("game", "level", None, 1, -1.0))),
    "story": (
        "Itik Buruk Rupa dalam bahasa Inggris 🦢 Dongeng sebelum tidur #shorts",
        "Dongeng terkenal Itik Buruk Rupa dibacakan dalam bahasa Inggris di Baby Says. Setiap kata "
        "yang dibaca menyala, ditemani ilustrasi indah. Satu dongeng dunia setiap malam!",
        ["#shorts", "#DongengSebelumTidur", "#ItikBurukRupa", "#BelajarBahasaInggris", "#babysays"],
        ["itik buruk rupa", "the ugly duckling", "dongeng bahasa inggris", "dongeng sebelum tidur",
         "cerita anak bahasa inggris"],
        ("night", "Dongeng dunia", "Itik Buruk Rupa\ndalam [bahasa Inggris]", ("art", "ugly_duckling_1"))),
    "hook": (
        "Si Kecil asyik main HP? Ubah jadi waktu belajar bahasa Inggris 😍 #shorts",
        "Ayah, Bunda, si Kecil tidak lepas dari HP? Dengan Baby Says ia belajar bahasa Inggris sambil "
        "bermain: kata lewat gambar, gelembung, kartu, percakapan bermain peran, dan dongeng setiap malam.",
        ["#shorts", "#BelajarBahasaInggris", "#Parenting", "#AnakUsiaDini", "#babysays"],
        ["anak main hp", "tips parenting", "aplikasi edukasi", "belajar sambil bermain",
         "screen time anak", "aplikasi anak"],
        ("pink", "Ayah, Bunda!", "Si Kecil\n[asyik] main HP?", ("shot", "01-home.png"))),
    "full": (
        "Baby Says – belajar bahasa Inggris tiap hari lewat gambar, game, dan dongeng",
        "Belajar bahasa Inggris itu seru dengan Baby Says: gambar cantik, suara penutur asli, game "
        "favorit anak. Kata lewat gambar, bermain peran, latihan refleks bicara, dan dongeng setiap "
        "malam – orang tua bisa memantau hari beruntun, waktu belajar, dan kata yang dipelajari.",
        ["#BelajarBahasaInggris", "#AnakUsiaDini", "#babysays"],
        ["aplikasi bahasa inggris anak terbaik", "belajar bahasa inggris paud", "aplikasi edukasi",
         "bermain peran bahasa inggris", "review aplikasi"],
        ("blue", "Kenalan dengan Baby Says", "[Bahasa Inggris]\nitu seru", ("shot", "01-home.png"))),
}

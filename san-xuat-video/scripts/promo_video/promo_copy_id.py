"""Indonesian promo copy: an Indonesian parent, the child learns English.

Lines follow scripts/store-marketing/slides-copy.json (id) wherever one fits;
game names are the app's own (app_id.arb: Kuis Gambar & Kata, Tebak Kata,
Tes level, Hujan Kata, Jalan-jalan Kata). The id site tour shares vi's clock.
"""
LANG = "id"
TOUR_LANG = "id"  # build/site_tours_raw/id.mp4: same clock as vi
FOLDER = "promo-id"
CTA = 'Gratis di App Store · Google Play'
CHIPS = ['Tanpa akun', '4 tahap sesuai usia', '5 bahasa']
END = 'Main sambil belajar [bahasa Inggris]'

TOUR = dict(home=(0.0, 4.8, 1.4), grid=(6.0, 7.5), cards=(10.1, 15.4, 1.6),
            roleplay=(21.0, 26.6, 1.6), reflex=(30.4, 38.2, 2.0), reflex_hit=37.3,
            games=(40.5, 41.5), story=(47.9, 50.6), story2=(50.9, 53.9))
CARD_VOICES = True
ROLEPLAY_STILL, PARENTS_STILL = "06-roleplay.png", "10-statistics.png"
STORY_CARDS = [('world', 'ugly_duckling', 12), ('vn', 'thanh_giong', 11)]

FULL = {
    "hook": ("Familiar, kan?", "Cuma layar…\natau [main sambil belajar]?",
             "Ubah waktu layar jadi waktu belajar bahasa Inggris"),
    "intro": ("Kenalan dengan Baby Says", "[Bahasa Inggris]\nitu seru",
              "Gambar cantik, suara penutur asli, game favorit anak"),
    "words": ("Kata", "Kata baru\nlewat [gambar]", "23 topik sehari-hari, ketuk gambar untuk mendengar"),
    "roleplay": ("Percakapan", "[Bermain peran],\nberani bicara", "39 adegan: menyapa, sekolah, ke rumah kakek nenek…"),
    "reflex": ("Refleks", "Latihan [refleks]\nbicara", "Lihat, ucapkan, ingat"),
    "games": ("Game", "Belajar sambil\n[bermain]", "Mewarnai, gelembung, kartu, hujan kata…"),
    "stories": ("Dongeng", "[Dongeng]\nsetiap malam", "Dongeng Vietnam, Jepang, Korea, Tiongkok, dan lainnya"),
    "parents": ("Untuk orang tua", "Pantau [kemajuan]\nsi Kecil", "Hari beruntun, waktu belajar, dan kata yang dipelajari"),
}
HOOK = {
    "open": ("Ayah, Bunda!", "Si Kecil\n[asyik] main HP?", "Ubah waktu main jadi waktu belajar"),
    "words": (None, "Kata baru\nlewat [gambar]", "Ketuk dan dengar suara penutur asli"),
    "bubble": (None, "Dengar, lalu\n[pecahkan]!", None),
    "memory": (None, "Balik dan [ingat]", None),
    "roleplay": (None, "[Bermain peran],\nberani bicara", "Menyapa, sekolah, kakek nenek…"),
    "stories": (None, "[Dongeng]\nsetiap malam", "Dongeng dunia dalam bahasa Inggris"),
}

# The Ugly Duckling: the odd one hatches -> mocked -> autumn alone -> the
# swan in the water -> grown into a swan. The app has no Indonesian text of the
# story, so no line under the English narration.
STORY = dict(
    story="ugly_duckling", region="world", media="ugly_duckling_en",
    voice="en-US-JennyNeural", lang="en", under=None,
    header={"pill": "Dongeng dunia · bahasa Inggris", "title": "Itik Buruk Rupa",
            "sub": "[The Ugly Duckling]"},
    hook="Itik Buruk Rupa\ndalam [bahasa Inggris]!",
    beats=[(2, 0, (1.0, 1.1), (0.5, 0.55)), (3, 0, (1.02, 1.12), (0.5, 0.5)),
           (6, 0, (1.0, 1.12), (0.5, 0.45)), (10, 0, (1.12, 1.0), (0.5, 0.5)),
           (11, 0, (1.0, 1.1), (0.5, 0.45))],
    outro=("[Dongeng] dari\nseluruh dunia", "Dongeng Vietnam, Jepang, Korea, Tiongkok, dan lainnya dalam bahasa Inggris"),
    end="[Dongeng] setiap malam",
)

GAMES = {
    "quiz": [
        [("Kuis Gambar & Kata", "Si Kecil tahu\nberapa [kata]?", "Dengar, lihat, pilih"),
         (None, "Dengar dan [pilih]", "Kuis singkat bikin kata lebih melekat")],
        [("Belum bisa membaca?", "Cukup lihat\n[gambar] dan dengar", "Mode gambar untuk yang belum membaca")],
        [("Kereta huruf", "Ayo naik\n[kereta huruf]!", "Isi gerbong kosong, kenali ABC berurutan"),
         (None, "Jawaban benar\ndapat [bintang]", None)]],
    "riddle": [[
        ("Tebak Kata", "Apa\n[kata rahasia] ini?", "Petunjuk bahasa Inggris, ketuk untuk terjemahan"),
        (None, "Pilih [huruf]\nsatu per satu", "Eja kata untuk mempertajam ingatan"),
        (None, "[Benar!]\nEjaannya tepat", None)]],
    "level": [[
        ("Tes level", "Berapa [level]\nsi Kecil?", "Susun kalimat untuk mengecek level"),
        (None, "Pilih kata,\n[susun kalimat]", "Dengan terjemahan bahasa Indonesia"),
        (None, "Tahu levelnya,\nbelajar [pas]", None)]],
    "rain": [
        [("Hujan Kata", "[Kata-kata] turun\nseperti hujan!", "Tangkap cepat, latih refleks"),
         (None, "Tangkap yang\n[ejaannya benar]!", None)],
        [("Gambar berjatuhan", "Sekarang\n[tebas gambarnya]!", "Lihat kata di awan, tebas gambar yang tepat"),
         (None, "Makin cepat,\nmakin [kombo]!", None)]],
    "walk": [
        [("Jalan-jalan Kata", "Ayo\n[jalan-jalan kata]", "Pilih tokoh dan tempat"),
         (None, "Dengar namanya,\n[cari bendanya]", None)],
        [("Peta kedua", "Dari rumah\nke [halaman]!", "Kata baru di setiap tempat"),
         (None, "Semua ketemu?\n[Tempat baru] terbuka", None)]],
}

NAMES = {
    "full": "baby-says-promo-id-16x9",
    "hook": "baby-says-short-id-hook-9x16",
    "story": "baby-says-short-id-story-ugly-duckling-9x16",
    "games": {"quiz": "baby-says-short-id-game-picture-word-quiz-9x16",
              "riddle": "baby-says-short-id-game-guess-the-word-9x16",
              "level": "baby-says-short-id-game-level-test-9x16",
              "rain": "baby-says-short-id-game-word-rain-9x16",
              "walk": "baby-says-short-id-game-word-walk-9x16"},
}

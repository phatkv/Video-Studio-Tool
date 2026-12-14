"""Thai promo copy: a Thai-speaking parent, the child learns English.

Lines follow scripts/store-marketing/slides-copy.json (th) wherever one fits;
game names are the app's own (app_th.arb: แบบทดสอบภาพและคำ, ทายคำ,
แบบทดสอบระดับ, ฝนคำศัพท์, เดินเก็บคำ). The th site tour shares vi's clock.
Thai has no spaces between words, so every line break is written out and a
space only separates phrases.
"""
LANG = "th"
TOUR_LANG = "th"  # build/site_tours_raw/th.mp4: same clock as vi
FOLDER = "promo-th"
CTA = 'ฟรีบน App Store · Google Play'
CHIPS = ['ไม่ต้องสมัครบัญชี', '4 ระดับตามวัย', '5 ภาษา']
END = 'ภาษาอังกฤษ [เล่นสนุก] ทุกวัน'

TOUR = dict(home=(0.0, 4.8, 1.4), grid=(6.0, 7.5), cards=(10.1, 15.4, 1.6),
            roleplay=(21.0, 26.6, 1.6), reflex=(30.4, 38.2, 2.0), reflex_hit=37.3,
            games=(40.5, 41.5), story=(47.9, 50.6), story2=(50.9, 53.9))
CARD_VOICES = True
ROLEPLAY_STILL, PARENTS_STILL = "06-roleplay.png", "10-statistics.png"
STORY_CARDS = [('world', 'little_mermaid', 2), ('vn', 'thanh_giong', 11)]

FULL = {
    "hook": ("คุ้นๆ ไหม?", "แค่จ้องจอ…\nหรือ[เล่นไปเรียนไป]?",
             "เปลี่ยนเวลาหน้าจอ ให้เป็นเวลาภาษาอังกฤษ"),
    "intro": ("ขอแนะนำ Baby Says", "เรียน[ภาษาอังกฤษ]\nอย่างสนุก",
              "ภาพสวย เสียงเจ้าของภาษา เกมที่เด็กๆ ชอบ"),
    "words": ("คำศัพท์", "คำใหม่\nจาก[ภาพ]", "23 หัวข้อใกล้ตัว แตะภาพเพื่อฟังเสียง"),
    "roleplay": ("บทบาทสมมติ", "[บทบาทสมมติ]\nกล้าพูด", "39 ฉาก: ทักทาย ไปโรงเรียน ไปบ้านปู่ย่า…"),
    "reflex": ("ไหวพริบ", "ฝึก[ไหวพริบ]\nการพูด", "เห็นแล้วพูด จำได้นาน"),
    "games": ("เกม", "เรียนผ่าน[การเล่น]", "ระบายสี ฟองสบู่ การ์ด ฝนคำศัพท์…"),
    "stories": ("นิทาน", "[นิทาน]ก่อนนอน\nทุกคืน", "นิทานจากเวียดนาม ญี่ปุ่น เกาหลี จีน และอีกมากมาย"),
    "parents": ("สำหรับผู้ปกครอง", "ติดตาม\n[พัฒนาการ]ของลูก", "วันต่อเนื่อง เวลาเรียน และคำที่เรียนแล้ว"),
}
HOOK = {
    "open": ("คุณพ่อคุณแม่!", "ลูก[ติดจอ]\nใช่ไหม?", "เปลี่ยนการเล่นให้เป็นภาษาอังกฤษ"),
    "words": (None, "คำใหม่\nจาก[ภาพ]", "แตะแล้วฟังเสียงเจ้าของภาษา"),
    "bubble": (None, "ฟังแล้ว\n[แตะฟองให้แตก]!", None),
    "memory": (None, "พลิกการ์ด\nแล้ว[จำให้ได้]", None),
    "roleplay": (None, "[บทบาทสมมติ]\nกล้าพูด", "ทักทาย ไปโรงเรียน ไปบ้านปู่ย่า…"),
    "stories": (None, "[นิทาน]ก่อนนอน\nทุกคืน", "นิทานรอบโลกเป็นภาษาอังกฤษ"),
}

# The Little Mermaid: under the sea -> the ship at night -> the storm rescue ->
# walking on land -> friends with the prince. The app has no Thai text of the
# story, so no second line under the English narration.
STORY = dict(
    story="little_mermaid", region="world", media="little_mermaid_en",
    voice="en-US-JennyNeural", lang="en", under=None,
    header={"pill": "นิทานคลาสสิก · อ่านเป็นภาษาอังกฤษ", "title": "เงือกน้อย",
            "sub": "[The Little Mermaid]"},
    hook="เงือกน้อย\nเป็น[ภาษาอังกฤษ]!",
    beats=[(0, 0, (1.0, 1.1), (0.5, 0.45)), (2, 0, (1.02, 1.12), (0.5, 0.5)),
           (4, 0, (1.0, 1.12), (0.5, 0.5)), (7, 0, (1.12, 1.0), (0.5, 0.45)),
           (8, 0, (1.0, 1.1), (0.5, 0.5))],
    outro=("[นิทาน]จาก\nทั่วโลก", "นิทานจากเวียดนาม ญี่ปุ่น เกาหลี จีน และอีกมากมาย เป็นภาษาอังกฤษ"),
    end="[นิทาน]ก่อนนอนทุกคืน",
)

GAMES = {
    "quiz": [
        [("แบบทดสอบภาพและคำ", "ลูกรู้[คำศัพท์]\nกี่คำแล้ว?", "ฟัง ดู แล้วเลือก"),
         (None, "ฟังแล้ว[เลือก]", "แบบทดสอบสั้นๆ ช่วยให้จำคำได้")],
        [("ยังอ่านไม่ออก?", "แค่[ภาพ]\nกับเสียง", "โหมดภาพสำหรับเด็กที่ยังอ่านไม่ออก")],
        [("รถไฟตัวอักษร", "ขึ้น\n[รถไฟตัวอักษร]กัน!", "เติมตู้รถไฟ เรียนรู้ ABC"),
         (None, "ตอบถูก\nได้[ดาว]", None)]],
    "riddle": [[
        ("ทายคำ", "[คำปริศนา]\nคือคำอะไร?", "คำใบ้ภาษาอังกฤษ แตะเพื่อดูคำแปล"),
        (None, "เลือก[ตัวอักษร]\nทีละตัว", "สะกดคำช่วยให้จำได้ดี"),
        (None, "[ถูกต้อง!]\nไม่ผิดเลย", None)]],
    "level": [[
        ("แบบทดสอบระดับ", "ลูกอยู่\n[ระดับ]ไหน?", "เรียงประโยคเพื่อดูระดับ"),
        (None, "เลือกคำ\n[เรียงประโยค]", "มีคำแปลภาษาไทย"),
        (None, "รู้ระดับแล้ว\n[เรียนตามจังหวะ]", None)]],
    "rain": [
        [("ฝนคำศัพท์", "[คำศัพท์]\nตกลงมาแล้ว!", "จับให้ไว ฝึกไหวพริบ"),
         (None, "จับคำที่\n[สะกดถูก]!", None)],
        [("ภาพตกลงมา", "ตอนนี้\n[ฟันภาพ]เลย!", "อ่านคำบนเมฆ แล้วฟันภาพให้ถูก"),
         (None, "ยิ่งเร็ว\nยิ่ง[คอมโบ]!", None)]],
    "walk": [
        [("เดินเก็บคำ", "ไป[เดินเก็บคำ]\nกัน", "เลือกตัวละครและสถานที่"),
         (None, "ฟังชื่อแล้ว\n[ไปหา]", None)],
        [("แผนที่ที่สอง", "จากในบ้าน\nสู่[สวน]!", "คำใหม่ในทุกสถานที่"),
         (None, "เจอครบแล้ว?\n[ไปที่ใหม่]!", None)]],
}

NAMES = {
    "full": "baby-says-promo-th-16x9",
    "hook": "baby-says-short-th-hook-9x16",
    "story": "baby-says-short-th-story-little-mermaid-9x16",
    "games": {"quiz": "baby-says-short-th-game-picture-word-quiz-9x16",
              "riddle": "baby-says-short-th-game-guess-the-word-9x16",
              "level": "baby-says-short-th-game-level-test-9x16",
              "rain": "baby-says-short-th-game-word-rain-9x16",
              "walk": "baby-says-short-th-game-word-walk-9x16"},
}

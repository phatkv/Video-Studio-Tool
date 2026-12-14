"""Bangla promo copy: a Bangla-speaking parent, the child learns English.

Lines follow scripts/store-marketing/slides-copy.json (bn-BD) wherever one
fits; game names are the app's own (app_bn.arb: ছবি ও শব্দের কুইজ, শব্দটি বলো,
স্তর যাচাই, শব্দবৃষ্টি, শব্দ ভ্রমণ). The bn site tour shares vi's clock.
"""
LANG = "bn"
TOUR_LANG = "bn"  # build/site_tours_raw/bn.mp4: same clock as vi
FOLDER = "promo-bn"
CTA = 'App Store · Google Play-এ বিনামূল্যে'
CHIPS = ['অ্যাকাউন্ট লাগবে না', 'বয়স অনুযায়ী ৪ ধাপ', '৫টি ভাষা']
END = 'খেলতে খেলতে [ইংরেজি], প্রতিদিন'

TOUR = dict(home=(0.0, 4.8, 1.4), grid=(6.0, 7.5), cards=(10.1, 15.4, 1.6),
            roleplay=(21.0, 26.6, 1.6), reflex=(30.4, 38.2, 2.0), reflex_hit=37.3,
            games=(40.5, 41.5), story=(47.9, 50.6), story2=(50.9, 53.9))
CARD_VOICES = True
ROLEPLAY_STILL, PARENTS_STILL = "06-roleplay.png", "10-statistics.png"
STORY_CARDS = [('world', 'snow_white', 9), ('vn', 'thanh_giong', 11)]

FULL = {
    "hook": ("চেনা লাগছে?", "শুধু স্ক্রিন…\nনাকি [খেলে শেখা]?",
             "স্ক্রিনের সময়কে ইংরেজির সময় বানান"),
    "intro": ("পরিচয় করুন Baby Says-এর সাথে", "আনন্দে শেখো\n[ইংরেজি]",
              "সুন্দর ছবি, সঠিক উচ্চারণ, শিশুদের প্রিয় খেলা"),
    "words": ("শব্দ", "[ছবি] দেখে\nনতুন শব্দ", "২৩টি রোজকার বিষয়, ছবি ছুঁলেই শোনা যায়"),
    "roleplay": ("অভিনয়", "[অভিনয়] করে\nআত্মবিশ্বাস", "৩৯টি দৃশ্য: শুভেচ্ছা, স্কুল, দাদা-দাদির বাড়ি…"),
    "reflex": ("দ্রুত বলা", "দ্রুত [বলার]\nঅনুশীলন", "দেখো, বলো, মনে রাখো"),
    "games": ("খেলা", "[খেলতে] খেলতে\nশেখা", "রং করা, বুদবুদ, কার্ড, শব্দবৃষ্টি…"),
    "stories": ("গল্প", "প্রতি রাতে\nএকটি [গল্প]", "ভিয়েতনাম, জাপান, কোরিয়া, চীন ও আরও দেশের রূপকথা"),
    "parents": ("অভিভাবকদের জন্য", "[অগ্রগতি] দেখুন", "টানা দিন, পড়ার সময় আর শেখা শব্দ"),
}
HOOK = {
    "open": ("মা-বাবা!", "শিশু কি\n[স্ক্রিনে] আটকে?", "খেলাকে ইংরেজিতে বদলে দিন"),
    "words": (None, "[ছবি] দেখে\nনতুন শব্দ", "ছুঁয়ে শোনো সঠিক উচ্চারণ"),
    "bubble": (None, "শোনো আর\n[বুদবুদ ফাটাও]!", None),
    "memory": (None, "উল্টাও আর\n[মনে রাখো]", None),
    "roleplay": (None, "[অভিনয়] করে\nআত্মবিশ্বাস", "শুভেচ্ছা, স্কুল, দাদা-দাদির বাড়ি…"),
    "stories": (None, "প্রতি রাতে\nএকটি [গল্প]", "বিশ্বের রূপকথা, ইংরেজিতে"),
}

# Snow White: the mirror -> the forest -> the seven dwarfs -> the apple seller
# -> the dwarfs dance. The app has no Bangla text of the story, so no second
# line under the English narration.
STORY = dict(
    story="snow_white", region="world", media="snow_white_en",
    voice="en-US-JennyNeural", lang="en", under=None,
    header={"pill": "ক্লাসিক রূপকথা · ইংরেজিতে পড়া", "title": "স্নো হোয়াইট",
            "sub": "[Snow White]"},
    hook="স্নো হোয়াইট\n[ইংরেজিতে]!",
    beats=[(1, 0, (1.0, 1.1), (0.55, 0.45)), (3, 0, (1.02, 1.12), (0.5, 0.5)),
           (5, 0, (1.0, 1.12), (0.5, 0.45)), (7, 0, (1.12, 1.0), (0.5, 0.5)),
           (11, 0, (1.0, 1.1), (0.5, 0.45))],
    outro=("বিশ্বজুড়ে\n[রূপকথা]", "ভিয়েতনাম, জাপান, কোরিয়া, চীন ও আরও দেশের রূপকথা, ইংরেজিতে"),
    end="প্রতি রাতে একটি [গল্প]",
)

GAMES = {
    "quiz": [
        [("ছবি ও শব্দের কুইজ", "শিশু কতগুলো\n[শব্দ] জানে?", "শোনো, দেখো, বেছে নাও"),
         (None, "শোনো আর\n[বেছে নাও]", "ছোট কুইজে শব্দ মনে থাকে")],
        [("এখনো পড়তে পারে না?", "শুধু [ছবি]\nআর আওয়াজ", "যারা এখনো পড়ে না, তাদের জন্য ছবির মোড")],
        [("অক্ষরের ট্রেন", "[অক্ষরের ট্রেনে]\nচড়ো!", "বগি ভরাও, ABC শেখো"),
         (None, "ঠিক উত্তরে\nএকটি [তারা]", None)]],
    "riddle": [[
        ("শব্দটি বলো", "[রহস্যের শব্দটি]\nকী?", "ইংরেজি সূত্র, ছুঁলেই অনুবাদ"),
        (None, "একে একে\n[অক্ষর] বেছে নাও", "বানান করলে মনে থাকে"),
        (None, "[ঠিক!]\nএকটুও ভুল নেই", None)]],
    "level": [[
        ("স্তর যাচাই", "শিশুর [স্তর]\nকোনটি?", "বাক্য সাজিয়ে স্তর জানো"),
        (None, "শব্দ বেছে\n[বাক্য সাজাও]", "বাংলা অনুবাদসহ"),
        (None, "স্তর জেনে\n[নিজের গতিতে]", None)]],
    "rain": [
        [("শব্দবৃষ্টি", "[শব্দের]\nবৃষ্টি নামল!", "দ্রুত ধরো, প্রতিক্রিয়া বাড়াও"),
         (None, "[ঠিক বানানটা]\nধরো!", None)],
        [("পড়ন্ত ছবি", "এবার\n[ছবি কাটো]!", "মেঘের শব্দ পড়ে ঠিক ছবিটা কাটো"),
         (None, "যত দ্রুত,\nতত [কম্বো]!", None)]],
    "walk": [
        [("শব্দ ভ্রমণ", "চলো\n[শব্দ ভ্রমণে]", "চরিত্র আর জায়গা বেছে নাও"),
         (None, "নাম শোনো,\n[খুঁজে বের করো]", None)],
        [("দ্বিতীয় মানচিত্র", "ঘর থেকে\n[বাগানে]!", "প্রতিটি জায়গায় নতুন শব্দ"),
         (None, "সব পেয়েছ?\n[নতুন জায়গা]!", None)]],
}

NAMES = {
    "full": "baby-says-promo-bn-16x9",
    "hook": "baby-says-short-bn-hook-9x16",
    "story": "baby-says-short-bn-story-snow-white-9x16",
    "games": {"quiz": "baby-says-short-bn-game-picture-word-quiz-9x16",
              "riddle": "baby-says-short-bn-game-guess-the-word-9x16",
              "level": "baby-says-short-bn-game-level-test-9x16",
              "rain": "baby-says-short-bn-game-word-rain-9x16",
              "walk": "baby-says-short-bn-game-word-walk-9x16"},
}

"""Hindi promo copy: a Hindi-speaking parent, the child learns English.

Lines follow scripts/store-marketing/slides-copy.json (hi-IN) wherever one
fits; game names are the app's own (app_hi.arb: चित्र और शब्द क्विज़, शब्द
पहचानो, स्तर परीक्षा, शब्दों की बारिश, शब्दों की सैर). The hi site tour shares
vi's clock. Devanagari needs Pillow's Raqm layout (promo_text_shaping).
"""
LANG = "hi"
TOUR_LANG = "hi"  # build/site_tours_raw/hi.mp4: same clock as vi
FOLDER = "promo-hi"
CTA = 'App Store · Google Play पर मुफ़्त'
CHIPS = ['अकाउंट की ज़रूरत नहीं', 'उम्र के हिसाब से 4 स्तर', '5 भाषाएँ']
END = 'रोज़ [खेल]-खेल में अंग्रेज़ी'

TOUR = dict(home=(0.0, 4.8, 1.4), grid=(6.0, 7.5), cards=(10.1, 15.4, 1.6),
            roleplay=(21.0, 26.6, 1.6), reflex=(30.4, 38.2, 2.0), reflex_hit=37.3,
            games=(40.5, 41.5), story=(47.9, 50.6), story2=(50.9, 53.9))
CARD_VOICES = True
ROLEPLAY_STILL, PARENTS_STILL = "06-roleplay.png", "10-statistics.png"
STORY_CARDS = [('world', 'tortoise_and_hare', 9), ('vn', 'thanh_giong', 11)]

FULL = {
    "hook": ("क्या यह जाना-पहचाना लगता है?", "बस फ़ोन देख रहे हैं…\nया [खेल-खेल में सीख] रहे हैं?",
             "फ़ोन के समय को अंग्रेज़ी के समय में बदलें"),
    "intro": ("मिलिए Baby Says से", "मज़े से सीखें [अंग्रेज़ी]", "सुंदर चित्र, सही उच्चारण, बच्चों के पसंदीदा खेल"),
    "words": ("शब्द", "[चित्रों] से\nनए शब्द", "23 रोज़मर्रा विषय, चित्र छुएँ और सुनें"),
    "roleplay": ("बातचीत", "[रोल-प्ले] से\nआत्मविश्वास", "39 दृश्य: नमस्ते, स्कूल, दादा-दादी से मिलना…"),
    "reflex": ("फुर्ती", "तुरंत [बोलने]\nका अभ्यास", "देखो, बोलो, याद रखो"),
    "games": ("खेल", "[खेल]-खेल में सीखें", "रंग भरना, बुलबुले, कार्ड पलटना, शब्दों की बारिश…"),
    "stories": ("कहानियाँ", "हर रात एक [कहानी]", "वियतनाम, जापान, कोरिया, चीन और कई देशों की लोककथाएँ"),
    "parents": ("माता-पिता के लिए", "[प्रगति] पर\nनज़र रखें", "लगातार दिन, पढ़ाई का समय और सीखे शब्द"),
}
HOOK = {
    "open": ("मम्मी-पापा!", "बच्चा [फ़ोन] में\nखोया रहता है?", "खेल के समय को अंग्रेज़ी के समय में बदलें"),
    "words": (None, "[चित्रों] से\nनए शब्द", "छुएँ और सही उच्चारण सुनें"),
    "bubble": (None, "सुनो और [बुलबुला फोड़ो]", None),
    "memory": (None, "पलटो और [याद रखो]", None),
    "roleplay": (None, "[रोल-प्ले] से\nआत्मविश्वास", "नमस्ते, स्कूल, दादा-दादी…"),
    "stories": (None, "हर रात एक [कहानी]", "दुनिया की लोककथाएँ अंग्रेज़ी में"),
}

# The Tortoise and the Hare (a school favourite in India): the dare accepted ->
# the start -> the nap -> slow and steady passes -> the moral. The app has no
# Hindi text of the story, so no second line under the English narration.
STORY = dict(
    story="tortoise_and_hare", region="world", media="tortoise_and_hare_en",
    voice="en-US-JennyNeural", lang="en", under=None,
    header={"pill": "विश्व कथा · अंग्रेज़ी में", "title": "कछुआ और खरगोश",
            "sub": "[The Tortoise and the Hare]"},
    hook="कछुआ और खरगोश\n[अंग्रेज़ी] में सुनें!",
    beats=[(3, 0, (1.0, 1.1), (0.5, 0.55)), (5, 0, (1.02, 1.12), (0.5, 0.5)),
           (7, 0, (1.0, 1.12), (0.5, 0.45)), (9, 0, (1.12, 1.0), (0.5, 0.5)),
           (11, 0, (1.0, 1.1), (0.5, 0.45))],
    outro=("दुनिया भर की\n[कहानियाँ]", "वियतनाम, जापान, कोरिया, चीन और कई देशों की लोककथाएँ अंग्रेज़ी में"),
    end="हर रात एक [कहानी]",
)

GAMES = {
    "quiz": [
        [("चित्र और शब्द क्विज़", "बच्चा कितने\n[शब्द] जानता है?", "सुनो, देखो, चुनो"),
         (None, "सुनो और [चुनो]", "छोटे क्विज़ से शब्द याद रहते हैं")],
        [("अभी पढ़ना नहीं आता?", "बस [चित्र] देखो\nऔर सुनो", "न पढ़ने वाले बच्चों के लिए चित्र मोड")],
        [("अक्षरों की रेलगाड़ी", "[अक्षरों की रेलगाड़ी]\nमें बैठो!", "खाली डिब्बे में अक्षर रखो, ABC क्रम से सीखो"),
         (None, "हर सही जवाब पर\nएक [सितारा]", None)]],
    "riddle": [[
        ("शब्द पहचानो", "यह [रहस्यमय शब्द]\nक्या है?", "अंग्रेज़ी संकेत, छूकर हिंदी अनुवाद देखें"),
        (None, "एक-एक करके\n[अक्षर] चुनो", "याददाश्त तेज़ करने के लिए वर्तनी लिखें"),
        (None, "[सही जवाब!]\nवर्तनी भी सही", None)]],
    "level": [[
        ("स्तर परीक्षा", "बच्चे का\n[स्तर] क्या है?", "अपना स्तर जाँचने के लिए वाक्य बनाएँ"),
        (None, "शब्द चुनकर\n[वाक्य बनाओ]", "हिंदी अनुवाद के साथ"),
        (None, "स्तर पता हो तो\n[सही] पढ़ाई", None)]],
    "rain": [
        [("शब्दों की बारिश", "[शब्दों] की\nबारिश हो रही है!", "तेज़ी बढ़ाने के लिए झटपट शब्द पकड़ें"),
         (None, "सिर्फ़ [सही वर्तनी]\nपकड़ो!", None)],
        [("गिरती तस्वीरें", "अब [तस्वीरें]\nकाटो!", "बादल का शब्द देखो, सही तस्वीर काटो"),
         (None, "जितनी तेज़ी,\nउतना [कॉम्बो]!", None)]],
    "walk": [
        [("शब्दों की सैर", "चलो\n[शब्दों की सैर] पर", "किरदार और जगह चुनो, निकल पड़ो"),
         (None, "नाम सुनो और\n[ढूँढने] जाओ", None)],
        [("दूसरा नक्शा", "घर से\n[आँगन] तक!", "हर जगह नए शब्द"),
         (None, "सब मिल गए तो\n[नई जगह] खुलेगी", None)]],
}

NAMES = {
    "full": "baby-says-promo-hi-16x9",
    "hook": "baby-says-short-hi-hook-9x16",
    "story": "baby-says-short-hi-story-tortoise-and-hare-9x16",
    "games": {"quiz": "baby-says-short-hi-game-picture-word-quiz-9x16",
              "riddle": "baby-says-short-hi-game-guess-the-word-9x16",
              "level": "baby-says-short-hi-game-level-test-9x16",
              "rain": "baby-says-short-hi-game-word-rain-9x16",
              "walk": "baby-says-short-hi-game-word-walk-9x16"},
}

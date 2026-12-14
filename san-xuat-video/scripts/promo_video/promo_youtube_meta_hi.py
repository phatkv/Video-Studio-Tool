"""YouTube title, description, tags and thumbnail spec for each promo-hi video
(keys: promo_copy_hi.NAMES; written out by scripts/make-youtube-meta.py).

Facts are the app's own (slides-copy.json hi-IN): 23 रोज़मर्रा विषय, 39 दृश्य,
वियतनाम, जापान, कोरिया, चीन और कई देशों की लोककथाएँ, उम्र के हिसाब से 4 स्तर,
5 भाषाएँ, अकाउंट की ज़रूरत नहीं. Game names as in app_hi.arb.
"""
from promo_youtube_links import ANDROID, IOS, WEB

TITLE_LABEL = "अक्षर"

FOOTER = f"""📲 Baby Says मुफ़्त डाउनलोड करें:
• iPhone/iPad: {IOS}
• Android: {ANDROID}
• Web: {WEB}

✨ Baby Says – बच्चों के लिए अंग्रेज़ी ऐप:
• 23 रोज़मर्रा विषय, चित्र छुएँ और सही उच्चारण सुनें
• नमस्ते, स्कूल, दादा-दादी से मिलना जैसे 39 रोल-प्ले दृश्य
• दुनिया भर की लोककथाएँ अंग्रेज़ी में पढ़कर सुनाई जाती हैं
• शब्दों के खेल: चित्र और शब्द क्विज़, शब्द पहचानो, शब्दों की बारिश, शब्दों की सैर
• उम्र के हिसाब से 4 स्तर · 5 भाषाएँ · अकाउंट की ज़रूरत नहीं"""

BASE_TAGS = ["baby says", "बच्चों के लिए अंग्रेज़ी", "english for kids", "kids english app",
             "अंग्रेज़ी सीखें", "english learning app", "बच्चों की पढ़ाई", "learn english hindi",
             "english words for kids", "shorts"]

VIDEOS = {
    "quiz": (
        "पढ़ना नहीं आता? फिर भी अंग्रेज़ी का खेल! 🚂 अक्षरों की रेलगाड़ी #shorts",
        "Baby Says का 'चित्र और शब्द क्विज़': पढ़ने वाले बच्चे शब्द सुनकर सही चित्र छूते हैं। "
        "जो बच्चे अभी पढ़ नहीं पाते, उनके लिए चित्र मोड और 'अक्षरों की रेलगाड़ी' – खाली डिब्बे में "
        "अक्षर रखो और ABC क्रम से सीखो। हर सही जवाब पर एक सितारा!",
        ["#shorts", "#EnglishForKids", "#ABC", "#बच्चोंकीपढ़ाई", "#babysays"],
        ["अक्षरों की रेलगाड़ी", "abc for kids", "alphabet train", "चित्र और शब्द क्विज़",
         "english quiz for kids", "abcd सीखें", "phonics for kids"],
        ("lavender", "चित्र और शब्द क्विज़", "पढ़ना नहीं आता?\n[फिर भी खेलो!]",
         ("game", "quizkid", "train", 0, -0.5))),
    "rain": (
        "अंग्रेज़ी शब्दों की बारिश! ⚡ तस्वीरें काटो #shorts",
        "Baby Says की 'शब्दों की बारिश': गिरते शब्दों में से सिर्फ़ सही वर्तनी वाले पकड़ो। "
        "गिरती तस्वीरों वाले मोड में बादल का शब्द देखो और सही तस्वीर काटो! "
        "जितनी तेज़ी, उतना कॉम्बो – खेल-खेल में अंग्रेज़ी की फुर्ती बढ़ती है।",
        ["#shorts", "#EnglishForKids", "#EnglishWords", "#बच्चोंकीपढ़ाई", "#babysays"],
        ["शब्दों की बारिश", "english word game", "spelling game", "बच्चों के खेल", "word rain",
         "english vocabulary kids"],
        ("pink", "शब्दों की बारिश", "[तस्वीरें काटो]\nमज़ा आ गया!", ("game", "rain2", None, 0, -1.2))),
    "walk": (
        "अंग्रेज़ी में सैर करो 🗺️ 2 नक्शों में शब्द ढूँढो #shorts",
        "Baby Says की 'शब्दों की सैर': किरदार और जगह चुनो, शब्द सुनो और उसे ढूँढने जाओ। "
        "घर से आँगन तक, हर नक्शे में नए शब्द – सब मिल गए तो नई जगह खुलेगी!",
        ["#shorts", "#EnglishForKids", "#EnglishWords", "#बच्चोंकीपढ़ाई", "#babysays"],
        ["शब्दों की सैर", "english words house", "घर की चीज़ें अंग्रेज़ी में", "english listening kids",
         "word walk", "find the object game"],
        ("mint", "शब्दों की सैर", "[2 नक्शों] में\nशब्द ढूँढो", ("game", "walk2", None, 0, -0.6))),
    "riddle": (
        "यह कौन-सा शब्द है? 🤔 अंग्रेज़ी वर्तनी पहेली #shorts",
        "Baby Says का 'शब्द पहचानो': अंग्रेज़ी संकेत पढ़ो (छूकर हिंदी अनुवाद देखो), फिर एक-एक "
        "अक्षर चुनकर रहस्यमय शब्द पूरा करो। वर्तनी लिखो, याददाश्त तेज़ करो!",
        ["#shorts", "#EnglishWords", "#Spelling", "#EnglishForKids", "#babysays"],
        ["शब्द पहचानो", "english riddles for kids", "spelling for kids", "अंग्रेज़ी पहेली",
         "spelling practice", "english words with hindi meaning"],
        ("peach", "शब्द पहचानो", "यह [रहस्यमय शब्द]\nक्या है?", ("game", "riddle", None, 1, -1.0))),
    "level": (
        "बच्चे की अंग्रेज़ी किस स्तर की है? 🎯 स्तर परीक्षा #shorts",
        "Baby Says की 'स्तर परीक्षा': शब्द चुनकर वाक्य बनाओ और अपना अंग्रेज़ी स्तर जाँचो "
        "(हिंदी अनुवाद के साथ)। स्तर पता हो तो पढ़ाई सही रफ़्तार से!",
        ["#shorts", "#EnglishForKids", "#EnglishTest", "#बच्चोंकीपढ़ाई", "#babysays"],
        ["english level test", "स्तर परीक्षा", "sentence making english", "english grammar kids",
         "बच्चों की अंग्रेज़ी"],
        ("blue", "स्तर परीक्षा", "बच्चे का\n[स्तर] क्या है?", ("game", "level", None, 1, -1.0))),
    "story": (
        "कछुआ और खरगोश अंग्रेज़ी में 🐢🐇 सोने से पहले की कहानी #shorts",
        "मशहूर कहानी 'कछुआ और खरगोश' Baby Says में अंग्रेज़ी में सुनें। पढ़ा जा रहा हर शब्द "
        "चमकता है, साथ में सुंदर चित्र। हर रात दुनिया की एक कहानी!",
        ["#shorts", "#BedtimeStory", "#EnglishStory", "#कछुआऔरखरगोश", "#babysays"],
        ["कछुआ और खरगोश", "tortoise and the hare", "english story for kids", "moral story english",
         "bedtime story", "कहानी अंग्रेज़ी में"],
        ("night", "विश्व कथा", "कछुआ और खरगोश\n[अंग्रेज़ी] में", ("art", "tortoise_and_hare_1"))),
    "hook": (
        "बच्चा फ़ोन में खोया रहता है? खेल के समय को अंग्रेज़ी में बदलें 😍 #shorts",
        "मम्मी-पापा, बच्चा हर समय फ़ोन देखता है? Baby Says के साथ खेल-खेल में अंग्रेज़ी: "
        "चित्रों से शब्द, बुलबुले फोड़ना, कार्ड पलटना, रोल-प्ले बातचीत और हर रात एक कहानी।",
        ["#shorts", "#EnglishForKids", "#Parenting", "#बच्चोंकीपढ़ाई", "#babysays"],
        ["बच्चे और मोबाइल", "parenting tips hindi", "learning app for kids", "खेल-खेल में पढ़ाई",
         "kids screen time", "बच्चों का ऐप"],
        ("pink", "मम्मी-पापा!", "बच्चा [फ़ोन] में\nखोया रहता है?", ("shot", "01-home.png"))),
    "full": (
        "Baby Says – चित्र, खेल और कहानियों से रोज़ मज़े में अंग्रेज़ी",
        "Baby Says के साथ रोज़ मज़े में अंग्रेज़ी: सुंदर चित्र, सही उच्चारण, बच्चों के पसंदीदा खेल। "
        "चित्रों से शब्द, रोल-प्ले बातचीत, तुरंत बोलने का अभ्यास, हर रात एक कहानी – "
        "माता-पिता लगातार दिन, पढ़ाई का समय और सीखे शब्द देखकर प्रगति पर नज़र रखते हैं।",
        ["#EnglishForKids", "#बच्चोंकीपढ़ाई", "#babysays"],
        ["best english app for kids", "बच्चों के लिए अंग्रेज़ी ऐप", "kids learning app india",
         "english speaking for kids", "app review"],
        ("blue", "मिलिए Baby Says से", "मज़े से सीखें\n[अंग्रेज़ी]", ("shot", "01-home.png"))),
}

"""YouTube title, description, tags and thumbnail spec for each promo-en video
(keys: promo_copy_en.NAMES; written out by scripts/make-youtube-meta.py).

Facts are the app's own (slides-copy.json en-US): 23 topics, 39 role-play
scenes, folk tales from Vietnam, Japan, Korea, China and beyond, 4 levels by
age, 5 languages, no account needed. Shorts titles stay under ~70 characters.
"""
from promo_youtube_links import ANDROID, IOS, WEB

TITLE_LABEL = "characters"

FOOTER = f"""📲 Get Baby Says free:
• iPhone/iPad: {IOS}
• Android: {ANDROID}
• Website: {WEB}

✨ Baby Says – languages for little ones:
• 23 everyday topics with pictures – tap to hear a native voice
• 39 role-play scenes: greetings, school, visiting grandparents…
• Folk tales from Vietnam, Japan, Korea, China and beyond, read aloud
• Word games: picture quiz, guess the word, word rain, word walk
• 4 levels by age, 5 languages, no account needed"""

BASE_TAGS = ["baby says", "language learning for kids", "kids learning app", "learn english for kids",
             "toddler learning", "preschool learning", "educational app for kids",
             "vocabulary for kids", "learn japanese for kids", "shorts"]

VIDEOS = {
    "quiz": (
        "Can't read yet? Your kid can still play! 🚂 Letter Train #shorts",
        "Picture & Word Quiz in Baby Says: readers hear a word and tap the right picture; kids "
        "who can't read yet get a picture-only mode and the letter train – fill the empty car "
        "to learn the ABCs in order. Every right answer earns a star!",
        ["#shorts", "#abc", "#learnenglish", "#kidslearning", "#babysays"],
        ["letter train", "abc for kids", "alphabet for kids", "learn the alphabet", "picture quiz",
         "preschool quiz", "pre-reader games", "phonics for kids"],
        ("lavender", "Picture & Word Quiz", "[Can't read yet?]\nNo problem!",
         ("game", "quizkid", "train", 0, -0.5))),
    "rain": (
        "It's raining words! ⚡ Slice the right picture #shorts",
        "Word Rain in Baby Says: words fall like rain – catch the right spelling and skip the "
        "wrong ones. In falling-pictures mode, read the word in the cloud and slice its picture. "
        "The faster you go, the bigger the combo!",
        ["#shorts", "#spelling", "#learnenglish", "#kidsgames", "#babysays"],
        ["word rain", "spelling game for kids", "slice game", "reflex game for kids",
         "vocabulary game", "sight words", "fast reading game"],
        ("pink", "Word Rain", "[Slice]\nthe pictures!", ("game", "rain2", None, 0, -1.2))),
    "walk": (
        "Take a word walk! 🗺️ Find things on 2 maps #shorts",
        "Word Walk in Baby Says: pick a buddy and a place, hear the name of a thing and go find "
        "it. From the house to the garden, every map has its own words – find them all to "
        "unlock a new place!",
        ["#shorts", "#vocabulary", "#learnenglish", "#kidsgames", "#babysays"],
        ["word walk", "find the object", "hidden objects for kids", "vocabulary game",
         "house vocabulary", "garden words", "listening game for kids"],
        ("mint", "Word Walk", "Explore\n[2 maps] of words", ("game", "walk2", None, 0, -0.6))),
    "riddle": (
        "Can your kid guess this word? 🤔 Spelling game #shorts",
        "Guess the Word in Baby Says: read the clue, then pick letter by letter to spell the "
        "mystery word. Spelling it out makes new words stick!",
        ["#shorts", "#spelling", "#wordgame", "#kidslearning", "#babysays"],
        ["guess the word", "spelling for kids", "word puzzle", "riddles for kids",
         "spelling bee practice", "mystery word"],
        ("peach", "Guess the Word", "Can you guess\nthe [mystery word]?",
         ("game", "riddle", None, 1, -1.0))),
    "level": (
        "What's your kid's English level? 🎯 Try the test #shorts",
        "Level test in Baby Says: pick words to build each sentence and find your child's "
        "current level – then learn at the right pace.",
        ["#shorts", "#leveltest", "#learnenglish", "#kidslearning", "#babysays"],
        ["english level test", "level test for kids", "sentence building", "grammar for kids",
         "english test"],
        ("blue", "Level test", "What's your kid's\n[level]?", ("game", "level", None, 1, -1.0))),
    "story": (
        "Momotaro, the Peach Boy 🍑 A Japanese folk tale read aloud #shorts",
        "Listen to Momotaro – the Japanese folk tale of the Peach Boy – read aloud in Baby Says, "
        "every word lighting up as it is spoken. Folk tales from Vietnam, Japan, Korea, China "
        "and beyond for story time every night.",
        ["#shorts", "#bedtimestory", "#momotaro", "#folktales", "#babysays"],
        ["momotaro", "peach boy", "japanese folk tale", "bedtime story", "read aloud for kids",
         "story time", "folk tales for kids", "read along"],
        ("night", "Story time", "[Momotaro]\nthe Peach Boy", ("art", "momotaro_1"))),
    "hook": (
        "Hooked on screens? Turn playtime into learning time 😍 #shorts",
        "Parents, is your little one hooked on screens? With Baby Says kids learn while they "
        "play: new words through pictures, bubble pop, memory cards, role-play conversations "
        "and a folk tale every night.",
        ["#shorts", "#screentime", "#parenting", "#kidslearning", "#babysays"],
        ["screen time", "parenting tips", "learning through play", "educational games for kids",
         "toddler activities", "learning app for kids"],
        ("pink", "Parents!", "Hooked on\n[screens]?", ("tour", 0.5))),
    "full": (
        "Baby Says – Kids learn languages through pictures, games & stories",
        "Baby Says helps kids learn languages the fun way: bright pictures, native voices and "
        "games kids love. New words through pictures, role-play conversations, quick-fire "
        "speaking practice and a folk tale every night.",
        ["#languagelearning", "#kidslearning", "#babysays"],
        ["baby says app", "language app for kids", "learn japanese for kids", "bilingual kids",
         "best learning app for kids", "app review"],
        ("blue", "Meet Baby Says", "Kids learn\n[languages]\nthe fun way", ("tour", 0.5))),
}

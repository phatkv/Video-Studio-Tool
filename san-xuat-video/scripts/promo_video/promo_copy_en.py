"""English promo copy: an English-speaking parent.

The en site tour is a child of an English-speaking parent learning Japanese
(Japanese lessons, English labels), so the cuts sell "learn languages", as
slides-copy.json (en-US) does; the game shorts were recorded with English
words. Its own in/out points below were picked from the en tour, which runs on
a different clock than vi/ja. The en screenshots show a Chinese course, so no
still is used. Game names are the app's own (app_en.arb).
"""
LANG = "en"
TOUR_LANG = "en"  # build/site_tours_raw/en.mp4: Japanese lessons, English labels
FOLDER = "promo-en"
CTA = "Free on the App Store & Google Play"
CHIPS = ["No account needed", "4 levels by age", "5 languages"]
END = "Learn to [speak] through play"

TOUR = dict(home=(0.0, 4.8, 1.4), grid=(6.2, 8.6), cards=(10.0, 16.6, 1.6),
            roleplay=(21.8, 26.8, 1.2), reflex=(30.0, 38.8, 2.0), reflex_hit=38.2,
            games=(40.2, 41.8), story=(49.0, 50.8), story2=(51.0, 54.2))
CARD_VOICES = False  # the cards are Japanese words; the English voice would not match
ROLEPLAY_STILL, PARENTS_STILL = None, None
STORY_CARDS = [("ja", "momotaro", 4), ("vn", "thanh_giong", 11)]

FULL = {
    "hook": ("Sound familiar?", "Just watching videos…\nor [playing to learn]?",
             "Turn screen time into language time"),
    "intro": ("Meet Baby Says", "Kids learn [languages]\nthe fun way", "Bright pictures, native voices, games kids love"),
    "words": ("Words", "New words through\n[pictures]", "23 everyday topics, in 5 languages"),
    "roleplay": ("Conversations", "[Role-play]\nbuilds confidence", "39 scenes: greetings, school, visiting grandparents…"),
    "reflex": ("Speaking", "Quick-fire\n[speaking] practice", "See it, say it, remember it"),
    "games": ("Games", "Learn through [play]", "Painting, bubble pop, memory cards, word rain…"),
    "stories": ("Story time", "[Story time]\nevery night", "Folk tales from Vietnam, Japan, Korea, China and beyond"),
}
HOOK = {
    "open": ("Parents!", "Hooked on [screens]?", "Turn playtime into learning time"),
    "words": (None, "New words through\n[pictures]", "Tap a picture, hear a native voice"),
    "bubble": (None, "Hear it, [pop it]", None),
    "memory": (None, "Flip, match,\n[remember]", None),
    "roleplay": (None, "[Role-play]\nbuilds confidence", "Greetings, school, grandparents…"),
    "stories": (None, "[Story time]\nevery night", "Folk tales from around the world"),
}

# Momotaro: the peach -> the baby -> the dog joins -> monkey & pheasant -> to sea.
STORY = dict(
    story="momotaro", region="ja", media="momotaro_en", voice="en-US-JennyNeural",
    lang="en", under=None,
    header={"pill": "A folk tale from Japan · read aloud", "title": "Momotaro",
            "sub": "[The Peach Boy]"},
    hook="Have your kids heard\nthe tale of [Momotaro]?",
    beats=[(1, 0, (1.0, 1.1), (0.5, 0.55)), (2, 1, (1.02, 1.12), (0.5, 0.5)),
           (7, 1, (1.0, 1.12), (0.55, 0.45)), (8, 0, (1.12, 1.0), (0.5, 0.5)),
           (9, 0, (1.0, 1.1), (0.5, 0.45))],
    outro=("Folk tales from\n[around the world]", "Vietnam, Japan, Korea, China and more"),
    end="A new [story] every night",
)

GAMES = {
    "quiz": [
        [("Picture & Word Quiz", "How many words\ndoes your kid [know]?", "Listen, look and pick the right one"),
         (None, "Listen and [pick it]", "Short quizzes make new words stick")],
        [("Can't read yet?", "Just [look]\nand listen", "A picture-only mode for pre-readers")],
        [("Letter train", "All aboard the\n[letter train]!", "Fill the empty car, learn the ABCs in order"),
         (None, "Every right answer\nearns a [star]", None)]],
    "riddle": [[
        ("Guess the Word", "Can you guess\nthe [mystery word]?", "A clue for every word"),
        (None, "Pick it\n[letter by letter]", "Spell it out to sharpen memory"),
        (None, "[You got it!]\nGreat spelling", None)]],
    "level": [[
        ("Level test", "What's your kid's\n[level]?", "Assemble sentences to check the level"),
        (None, "Pick the words,\n[build the sentence]", None),
        (None, "Learn at\nthe [right pace]", None)]],
    "rain": [
        [("Word Rain", "It's raining\n[words]!", "Catch words fast to train reflexes"),
         (None, "Catch the\n[right spelling]!", "Skip the wrong ones")],
        [("Falling pictures", "Now [slice]\nthe pictures!", "Read the word in the cloud, slice its picture"),
         (None, "Go fast,\n[combo] up!", None)]],
    "walk": [
        [("Word Walk", "Take a [word walk]\ntogether", "Pick a buddy, pick a place"),
         (None, "Hear the name,\n[find] the thing", None)],
        [("Map 2", "From the house\nto the [garden]!", "Every place has its own words"),
         (None, "Find them all to\n[unlock] a new place", None)]],
}

NAMES = {
    "full": "baby-says-promo-en-16x9",
    "hook": "baby-says-short-en-hook-9x16",
    "story": "baby-says-short-en-story-momotaro-9x16",
    "games": {"quiz": "baby-says-short-en-game-picture-word-quiz-9x16",
              "riddle": "baby-says-short-en-game-guess-the-word-9x16",
              "level": "baby-says-short-en-game-level-test-9x16",
              "rain": "baby-says-short-en-game-word-rain-9x16",
              "walk": "baby-says-short-en-game-word-walk-9x16"},
}

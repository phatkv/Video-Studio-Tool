"""Japanese promo copy: a Japanese parent, the child learns English.

Lines follow scripts/store-marketing/slides-copy.json (ja-JP) wherever one
fits; game and mode names are the app's own (lib/localization/l10n/app_ja.arb:
絵と単語のクイズ, ことばあて, レベルテスト, ワードレイン, ことばおさんぽ).
The ja site tour was recorded on the same script as vi, so its in/out points
match. Headlines mark accent words with [ ]; Japanese wraps per character, so
every headline carries its own \\n.
"""
LANG = "ja"
TOUR_LANG = "ja"  # build/site_tours_raw/ja.mp4: English lessons, Japanese labels
FOLDER = "promo-ja"
CTA = "App Store・Google Playで無料ダウンロード"
CHIPS = ["アカウント不要", "年齢別 4 ステップ", "5 言語"]
END = "毎日[遊びながら]英語を"

TOUR = dict(home=(0.0, 4.8, 1.4), grid=(6.0, 7.5), cards=(10.1, 15.4, 1.6),
            roleplay=(21.0, 26.6, 1.6), reflex=(30.4, 38.2, 2.0), reflex_hit=37.3,
            games=(40.5, 41.5), story=(47.9, 50.6), story2=(50.9, 53.9))
CARD_VOICES = True
ROLEPLAY_STILL, PARENTS_STILL = "06-roleplay.png", "10-statistics.png"
STORY_CARDS = [("ja", "momotaro", 4), ("vn", "thanh_giong", 11)]

FULL = {
    "hook": ("こんな毎日、ありませんか？", "スマホを見てるだけ…？\nそれとも[遊びながら学ぶ]？",
             "スマホの時間を、英語の時間に"),
    "intro": ("Baby Says のご紹介", "毎日[英語]で\nたのしく", "かわいい絵とネイティブの発音"),
    "words": ("単語", "[絵]で覚える\n新しい単語", "身近な 23 テーマ、タップで音声"),
    "roleplay": ("会話", "[ごっこ遊び]で\n話す自信", "あいさつ、学校、祖父母の家など 39 シーン"),
    "reflex": ("瞬発力", "すぐ話せる\n[瞬発力]", "見て、言って、しっかり覚える"),
    "games": ("ゲーム", "[遊び]ながら学ぶ", "ぬりえ、バブル、神経衰弱、ワードレイン…"),
    "stories": ("昔話", "毎晩の[おはなし]", "ベトナム、日本、韓国、中国などの昔話"),
    "parents": ("保護者の方へ", "成長が[見える]", "連続日数、学習時間、覚えた単語"),
}
HOOK = {
    "open": ("ママ・パパへ", "スマホに[夢中]？", "遊びの時間を、英語の時間に"),
    "words": (None, "[絵]で覚える\n新しい単語", "タップでネイティブの発音"),
    "bubble": (None, "聞いて\n[バブルをタッチ]", None),
    "memory": (None, "めくって\n[覚えよう]", None),
    "roleplay": (None, "[ごっこ遊び]で\n話す自信", "あいさつ、学校、祖父母の家…"),
    "stories": (None, "毎晩の[おはなし]", "世界の昔話を英語で"),
}

# Momotaro: the peach -> the baby -> the dog joins -> monkey & pheasant -> to sea.
STORY = dict(
    story="momotaro", region="ja", media="momotaro_en", voice="en-US-JennyNeural",
    lang="en", under="ja",
    header={"pill": "日本の昔話・英語で読み聞かせ", "title": "ももたろう", "sub": "[Momotaro]"},
    hook="ももたろうを\n[英語]で聞いてみよう！",
    beats=[(1, 0, (1.0, 1.1), (0.5, 0.55)), (2, 1, (1.02, 1.12), (0.5, 0.5)),
           (7, 1, (1.0, 1.12), (0.55, 0.45)), (8, 0, (1.12, 1.0), (0.5, 0.5)),
           (9, 0, (1.0, 1.1), (0.5, 0.45))],
    outro=("世界の[昔話]が\nいっぱい", "日本、ベトナム、韓国、中国の昔話を英語で"),
    end="毎晩[ひとつのおはなし]",
)

GAMES = {
    "quiz": [
        [("絵と単語のクイズ", "この単語、\n[わかるかな]？", "聞いて、見て、えらぼう"),
         (None, "聞いて[えらぼう]", "短いクイズで単語が定着")],
        [("まだ字が読めなくても", "[絵を見て]\n聞くだけでOK", "字が読めない子は絵だけのモード")],
        [("もじのでんしゃ", "[もじのでんしゃ]に\n乗ろう！", "からっぽの車両に文字を入れよう"),
         (None, "正解するたび\n[星]がもらえる", None)]],
    "riddle": [[
        ("ことばあて", "[なぞのことば]は\nなにかな？", "英語のヒント、タップで日本語訳"),
        (None, "[文字]を\nひとつずつ選ぼう", "つづって単語をしっかり覚えよう"),
        (None, "[せいかい！]\nつづりもばっちり", None)]],
    "level": [[
        ("レベルテスト", "いまの[レベル]は\nどのくらい？", "文を組み立てて今のレベルを確認"),
        (None, "単語を選んで\n[文を完成]", "日本語訳つき"),
        (None, "レベルがわかれば\n[ちょうどいい]学びに", None)]],
    "rain": [
        [("ワードレイン", "単語が[雨]みたいに\nふってくる！", "すばやくキャッチして反射神経を鍛えよう"),
         (None, "[正しいつづり]だけ\nキャッチ！", None)],
        [("絵が落ちるモード", "こんどは\n[絵をスラッシュ]！", "雲の単語を見て、正しい絵を切ろう"),
         (None, "はやいほど\n[コンボ]アップ", None)]],
    "walk": [
        [("ことばおさんぽ", "いっしょに\n[おさんぽ]しよう", "キャラクターと場所をえらんで出発"),
         (None, "名前を聞いて\n[さがしに行こう]", None)],
        [("2つ目のマップ", "おうちから\n[おにわ]へ！", "場所ごとにちがう単語"),
         (None, "ぜんぶ見つけたら\n[次の場所]へ", None)]],
}

NAMES = {
    "full": "baby-says-promo-ja-16x9",
    "hook": "baby-says-short-ja-hook-9x16",
    "story": "baby-says-short-ja-story-momotaro-9x16",
    "games": {"quiz": "baby-says-short-ja-game-picture-word-quiz-9x16",
              "riddle": "baby-says-short-ja-game-guess-the-word-9x16",
              "level": "baby-says-short-ja-game-level-test-9x16",
              "rain": "baby-says-short-ja-game-word-rain-9x16",
              "walk": "baby-says-short-ja-game-word-walk-9x16"},
}

"""Russian promo copy: a Russian parent, the child learns English.

Lines follow scripts/store-marketing/slides-copy.json (ru-RU) wherever one
fits; game names are the app's own (app_ru.arb: Картинки и слова, Угадай
слово, Тест уровня, Словопад, Прогулка за словами). The ru site tour shares
vi's clock. Baloo 2 has no Cyrillic: text uses Nunito (promo_graphics.NOTO).
"""
LANG = "ru"
TOUR_LANG = "ru"  # build/site_tours_raw/ru.mp4: same clock as vi
FOLDER = "promo-ru"
CTA = 'Бесплатно в App Store · Google Play'
CHIPS = ['Без регистрации', '4 уровня по возрасту', '5 языков']
END = 'Учим английский [играя]'

TOUR = dict(home=(0.0, 4.8, 1.4), grid=(6.0, 7.5), cards=(10.1, 15.4, 1.6),
            roleplay=(21.0, 26.6, 1.6), reflex=(30.4, 38.2, 2.0), reflex_hit=37.3,
            games=(40.5, 41.5), story=(47.9, 50.6), story2=(50.9, 53.9))
CARD_VOICES = True
ROLEPLAY_STILL, PARENTS_STILL = "06-roleplay.png", "10-statistics.png"
STORY_CARDS = [('world', 'ant_and_grasshopper', 8), ('vn', 'thanh_giong', 11)]

FULL = {
    "hook": ("Знакомая картина?", "Только экран…\nили [учимся играя]?",
             "Превратите время у экрана во время английского"),
    "intro": ("Знакомьтесь: Baby Says", "[Английский] — это весело", "Яркие картинки, живая озвучка и любимые игры"),
    "words": ("Слова", "Новые слова\nв [картинках]", "23 темы: нажми на картинку и услышь слово"),
    "roleplay": ("Диалоги", "Играем [роли],\nговорим смело", "39 сценок: приветствия, школа, в гостях у бабушки…"),
    "reflex": ("Реакция", "Тренируем\n[реакцию]", "Увидел, сказал, запомнил"),
    "games": ("Игры", "Учимся [играя]", "Раскраски, пузыри, карточки, словопад…"),
    "stories": ("Сказки", "[Сказка] на ночь", "Сказки Вьетнама, Японии, Кореи, Китая и других стран"),
    "parents": ("Для родителей", "Следите\nза [успехами]", "Дни подряд, время занятий и выученные слова"),
}
HOOK = {
    "open": ("Мама, папа!", "Ребёнок\n[залип] в телефоне?", "Пусть экран учит английскому"),
    "words": (None, "Новые слова\nв [картинках]", "Нажми и услышь живую озвучку"),
    "bubble": (None, "Слушай\nи [лопай пузыри]", None),
    "memory": (None, "Открой и [запомни]", None),
    "roleplay": (None, "Играем [роли],\nговорим смело", "Приветствия, школа, бабушка…"),
    "stories": (None, "[Сказка] на ночь", "Сказки мира на английском"),
}

# The Ant and the Grasshopper (Krylov's "Стрекоза и муравей" in every Russian
# childhood): the song -> the ants' warning -> snow -> the knock -> sharing.
# The app has no Russian text of the story, so no line under the narration.
STORY = dict(
    story="ant_and_grasshopper", region="world", media="ant_and_grasshopper_en",
    voice="en-US-JennyNeural", lang="en", under=None,
    header={"pill": "Басня · читаем по-английски", "title": "Муравей и стрекоза",
            "sub": "[The Ant and the Grasshopper]"},
    hook="«Муравей и стрекоза»\nна [английском]!",
    beats=[(1, 0, (1.0, 1.1), (0.5, 0.55)), (4, 0, (1.02, 1.12), (0.5, 0.5)),
           (7, 0, (1.0, 1.12), (0.5, 0.45)), (9, 0, (1.12, 1.0), (0.5, 0.5)),
           (10, 0, (1.0, 1.1), (0.5, 0.45))],
    outro=("[Сказки]\nсо всего мира", "Сказки Вьетнама, Японии, Кореи, Китая и других стран — на английском"),
    end="[Сказка] на ночь",
)

GAMES = {
    "quiz": [
        [("Картинки и слова", "Сколько [слов]\nзнает малыш?", "Слушай, смотри, выбирай"),
         (None, "Слушай и [выбирай]", "Короткие викторины помогают запомнить")],
        [("Ещё не читает?", "Только [картинки]\nи звук", "Режим картинок для тех, кто не читает")],
        [("Поезд букв", "Садимся\nв [поезд букв]!", "Какая буква едет в пустом вагоне?"),
         (None, "Верный ответ —\n[звёздочка]", None)]],
    "riddle": [[
        ("Угадай слово", "Что за\n[слово-загадка]?", "Подсказка на английском, нажми — перевод"),
        (None, "Выбирай [буквы]\nпо одной", "Собери слово по буквам"),
        (None, "[Верно!]\nБез ошибок", None)]],
    "level": [[
        ("Тест уровня", "Какой у малыша\n[уровень]?", "Собирай предложения и проверь уровень"),
        (None, "Выбери слова,\n[собери фразу]", "С переводом на русский"),
        (None, "Знаешь уровень —\n[учишься в меру]", None)]],
    "rain": [
        [("Словопад", "[Слова] падают\nкак дождь!", "Лови слова и тренируй реакцию"),
         (None, "Лови только\n[верное написание]!", None)],
        [("Падают картинки", "А теперь —\n[режь картинки]!", "Смотри на слово в облаке, режь картинку"),
         (None, "Быстрее —\nбольше [комбо]!", None)]],
    "walk": [
        [("Прогулка за словами", "Идём на\n[прогулку за словами]", "Выбери героя и место"),
         (None, "Услышал слово —\n[найди его]", None)],
        [("Вторая карта", "Из дома\nво [двор]!", "В каждом месте новые слова"),
         (None, "Всё нашёл?\n[Новое место]!", None)]],
}

NAMES = {
    "full": "baby-says-promo-ru-16x9",
    "hook": "baby-says-short-ru-hook-9x16",
    "story": "baby-says-short-ru-story-ant-and-grasshopper-9x16",
    "games": {"quiz": "baby-says-short-ru-game-picture-word-quiz-9x16",
              "riddle": "baby-says-short-ru-game-guess-the-word-9x16",
              "level": "baby-says-short-ru-game-level-test-9x16",
              "rain": "baby-says-short-ru-game-word-rain-9x16",
              "walk": "baby-says-short-ru-game-word-walk-9x16"},
}

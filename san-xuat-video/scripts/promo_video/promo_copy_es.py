"""Spanish promo copy: a Spanish-speaking parent, the child learns English.

Lines follow scripts/store-marketing/slides-copy.json (es-ES) wherever one
fits; game names are the app's own (app_es.arb: Cuestionario de imagen y
palabra, Adivina la palabra, Prueba de nivel, Lluvia de palabras, Paseo de
palabras). The es site tour shares vi's clock.
"""
LANG = "es"
TOUR_LANG = "es"  # build/site_tours_raw/es.mp4: same clock as vi
FOLDER = "promo-es"
CTA = 'Gratis en App Store · Google Play'
CHIPS = ['Sin crear cuenta', '4 niveles por edad', '5 idiomas']
END = 'Inglés [jugando], cada día'

TOUR = dict(home=(0.0, 4.8, 1.4), grid=(6.0, 7.5), cards=(10.1, 15.4, 1.6),
            roleplay=(21.0, 26.6, 1.6), reflex=(30.4, 38.2, 2.0), reflex_hit=37.3,
            games=(40.5, 41.5), story=(47.9, 50.6), story2=(50.9, 53.9))
CARD_VOICES = True
ROLEPLAY_STILL, PARENTS_STILL = "06-roleplay.png", "10-statistics.png"
STORY_CARDS = [('world', 'cinderella', 8), ('vn', 'thanh_giong', 11)]

FULL = {
    "hook": ("¿Te suena?", "¿Solo pantalla…\no [aprender jugando]?",
             "Convierte el tiempo de pantalla en tiempo de inglés"),
    "intro": ("Te presentamos Baby Says", "Aprender [inglés]\nes divertido",
              "Dibujos bonitos, voces nativas y juegos que les encantan"),
    "words": ("Palabras", "Palabras nuevas\ncon [dibujos]", "23 temas cotidianos: toca y escucha"),
    "roleplay": ("Diálogos", "Juega a [actuar]\ny habla sin miedo", "39 escenas: saludos, la escuela, visitar a los abuelos…"),
    "reflex": ("Reflejos", "Practica [respuestas]\nrápidas", "Mira, dilo y recuérdalo"),
    "games": ("Juegos", "Aprende [jugando]", "Colorear, burbujas, cartas, lluvia de palabras…"),
    "stories": ("Cuentos", "[Cuentos]\npara cada noche", "Cuentos de Vietnam, Japón, Corea, China y más"),
    "parents": ("Para padres", "Mira cómo\n[avanza]", "Racha, tiempo de estudio y palabras aprendidas"),
}
HOOK = {
    "open": ("¡Mamá, papá!", "¿Pegado\na la [pantalla]?", "Convierte el juego en inglés"),
    "words": (None, "Palabras nuevas\ncon [dibujos]", "Toca y escucha la voz nativa"),
    "bubble": (None, "Escucha y\n[revienta burbujas]", None),
    "memory": (None, "Voltea y [recuerda]", None),
    "roleplay": (None, "Juega a [actuar]\ny habla sin miedo", "Saludos, la escuela, los abuelos…"),
    "stories": (None, "[Cuentos]\npara cada noche", "Cuentos del mundo en inglés"),
}

# Cinderella: the fairy godmother -> the pumpkin carriage -> the dance -> the
# lost slipper -> happily ever after. The app has no Spanish text of the story,
# so no second line under the English narration.
STORY = dict(
    story="cinderella", region="world", media="cinderella_en",
    voice="en-US-JennyNeural", lang="en", under=None,
    header={"pill": "Cuento clásico · leído en inglés", "title": "La Cenicienta",
            "sub": "[Cinderella]"},
    hook="¡La Cenicienta\nen [inglés]!",
    beats=[(5, 0, (1.0, 1.1), (0.5, 0.55)), (6, 0, (1.02, 1.12), (0.5, 0.5)),
           (8, 0, (1.0, 1.12), (0.5, 0.45)), (9, 0, (1.12, 1.0), (0.5, 0.5)),
           (11, 0, (1.0, 1.1), (0.5, 0.45))],
    outro=("[Cuentos] de\ntodo el mundo", "Cuentos de Vietnam, Japón, Corea, China y más, en inglés"),
    end="[Cuentos] para cada noche",
)

GAMES = {
    "quiz": [
        [("Cuestionario de imagen y palabra", "¿Cuántas [palabras]\nsabe tu peque?", "Escucha, mira y elige"),
         (None, "Escucha y [elige]", "Pruebas cortas para recordar mejor")],
        [("¿Aún no lee?", "Solo [dibujos]\ny sonido", "Modo de imágenes para quien aún no lee")],
        [("El tren de letras", "¡Sube al\n[tren de letras]!", "Completa el vagón y aprende el ABC"),
         (None, "Una [estrella]\npor cada acierto", None)]],
    "riddle": [[
        ("Adivina la palabra", "¿Cuál es la\n[palabra misteriosa]?", "Pista en inglés, toca para traducir"),
        (None, "Elige las [letras]\nuna a una", "Deletréala para ejercitar la memoria"),
        (None, "[¡Correcto!]\nSin errores", None)]],
    "level": [[
        ("Prueba de nivel", "¿Qué [nivel]\ntiene tu peque?", "Arma frases para conocer tu nivel"),
        (None, "Elige palabras,\n[arma la frase]", "Con traducción al español"),
        (None, "Con su nivel,\naprende a [su ritmo]", None)]],
    "rain": [
        [("Lluvia de palabras", "¡Llueven\n[palabras]!", "Atrapa rápido, entrena tus reflejos"),
         (None, "¡Atrapa la\n[ortografía correcta]!", None)],
        [("Imágenes que caen", "¡Ahora\n[corta la imagen]!", "Lee la palabra de la nube y corta la imagen"),
         (None, "¡Más rápido,\nmás [combos]!", None)]],
    "walk": [
        [("Paseo de palabras", "Vamos de\n[paseo de palabras]", "Elige personaje y lugar"),
         (None, "Escucha el nombre\ny [búscalo]", None)],
        [("Segundo mapa", "¡De la casa\nal [jardín]!", "Palabras nuevas en cada lugar"),
         (None, "¿Todo encontrado?\n¡[Nuevo lugar]!", None)]],
}

NAMES = {
    "full": "baby-says-promo-es-16x9",
    "hook": "baby-says-short-es-hook-9x16",
    "story": "baby-says-short-es-story-cinderella-9x16",
    "games": {"quiz": "baby-says-short-es-game-picture-word-quiz-9x16",
              "riddle": "baby-says-short-es-game-guess-the-word-9x16",
              "level": "baby-says-short-es-game-level-test-9x16",
              "rain": "baby-says-short-es-game-word-rain-9x16",
              "walk": "baby-says-short-es-game-word-walk-9x16"},
}

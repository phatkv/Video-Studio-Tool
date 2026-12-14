"""YouTube title, description, tags and thumbnail spec for each promo-es video
(keys: promo_copy_es.NAMES; written out by scripts/make-youtube-meta.py).

Facts are the app's own (slides-copy.json es-ES): 23 temas, 39 escenas,
cuentos de Vietnam, Japón, Corea, China y más, 4 niveles por edad, 5 idiomas,
sin crear cuenta. Game names as in app_es.arb.
"""
from promo_youtube_links import ANDROID, IOS, WEB

TITLE_LABEL = "caracteres"

FOOTER = f"""📲 Descarga Baby Says gratis:
• iPhone/iPad: {IOS}
• Android: {ANDROID}
• Web: {WEB}

✨ Baby Says – inglés para niños:
• 23 temas cotidianos: toca el dibujo y escucha la voz nativa
• 39 escenas para actuar: saludos, la escuela, visitar a los abuelos…
• Cuentos de todo el mundo leídos en inglés
• Juegos de palabras: Cuestionario de imagen y palabra, Adivina la palabra, Lluvia de palabras, Paseo de palabras
• 4 niveles por edad · 5 idiomas · sin crear cuenta"""

BASE_TAGS = ["baby says", "inglés para niños", "aprender inglés", "inglés para peques",
             "app educativa", "juegos educativos", "vocabulario en inglés", "english for kids",
             "aprender jugando", "shorts"]

VIDEOS = {
    "quiz": (
        "¿Aún no lee? ¡Igual juega en inglés! 🚂 El tren de letras #shorts",
        "El Cuestionario de imagen y palabra de Baby Says: quien ya lee escucha la palabra y toca el "
        "dibujo correcto. Para quien aún no lee hay un modo de imágenes y el tren de letras: completa "
        "el vagón vacío y aprende el ABC en orden. ¡Una estrella por cada acierto!",
        ["#shorts", "#InglésParaNiños", "#ABC", "#AprenderJugando", "#babysays"],
        ["tren de letras", "aprender el abecedario", "abc para niños", "abecedario en inglés",
         "quiz de inglés para niños", "niños que aún no leen", "alphabet for kids"],
        ("lavender", "Cuestionario de imagen y palabra", "¿Aún no lee?\n[¡Igual juega!]",
         ("game", "quizkid", "train", 0, -0.5))),
    "rain": (
        "¡Llueven palabras en inglés! ⚡ Corta las imágenes #shorts",
        "La Lluvia de palabras de Baby Says: atrapa solo las palabras bien escritas. En el modo de "
        "imágenes, lee la palabra de la nube y ¡corta la imagen correcta! Más rápido, más combos: "
        "reflejos en inglés mientras juegas.",
        ["#shorts", "#InglésParaNiños", "#VocabularioEnInglés", "#JuegosEducativos", "#babysays"],
        ["lluvia de palabras", "juego de palabras en inglés", "ortografía en inglés",
         "juego de reflejos", "juegos de inglés para niños", "word rain"],
        ("pink", "Lluvia de palabras", "[Corta la imagen]\n¡qué divertido!", ("game", "rain2", None, 0, -1.2))),
    "walk": (
        "De paseo en inglés 🗺️ Busca palabras en 2 mapas #shorts",
        "El Paseo de palabras de Baby Says: elige personaje y lugar, escucha la palabra y ve a buscarla. "
        "De la casa al jardín, palabras nuevas en cada mapa: ¡encuéntralo todo y se abre un lugar nuevo!",
        ["#shorts", "#InglésParaNiños", "#VocabularioEnInglés", "#AprenderJugando", "#babysays"],
        ["paseo de palabras", "partes de la casa en inglés", "juego de buscar objetos",
         "listening para niños", "word walk"],
        ("mint", "Paseo de palabras", "Busca palabras\nen [2 mapas]", ("game", "walk2", None, 0, -0.6))),
    "riddle": (
        "¿Cuál es la palabra misteriosa? 🤔 Adivinanza en inglés #shorts",
        "Adivina la palabra, en Baby Says: lee la pista en inglés (tócala para verla traducida) y "
        "elige las letras una a una para formar la palabra misteriosa. ¡Deletrearla ayuda a recordarla!",
        ["#shorts", "#VocabularioEnInglés", "#Deletrear", "#InglésParaNiños", "#babysays"],
        ["adivina la palabra", "adivinanzas en inglés", "deletrear en inglés", "spelling para niños",
         "memorizar vocabulario"],
        ("peach", "Adivina la palabra", "¿Cuál es la\n[palabra misteriosa]?", ("game", "riddle", None, 1, -1.0))),
    "level": (
        "¿Qué nivel de inglés tiene tu peque? 🎯 Prueba de nivel #shorts",
        "La Prueba de nivel de Baby Says: elige palabras, arma frases y conoce tu nivel de inglés "
        "(con traducción al español). ¡Con su nivel, aprende a su ritmo!",
        ["#shorts", "#InglésParaNiños", "#PruebaDeNivel", "#Primaria", "#babysays"],
        ["prueba de nivel de inglés", "nivel de inglés niños", "armar frases en inglés",
         "gramática para niños", "level test"],
        ("blue", "Prueba de nivel", "¿Qué [nivel]\ntiene tu peque?", ("game", "level", None, 1, -1.0))),
    "story": (
        "La Cenicienta en inglés 👠 Cuento para dormir #shorts",
        "El cuento clásico de La Cenicienta leído en inglés en Baby Says. Cada palabra se ilumina "
        "mientras se lee, con ilustraciones preciosas. ¡Un cuento del mundo cada noche!",
        ["#shorts", "#CuentosParaDormir", "#LaCenicienta", "#InglésParaNiños", "#babysays"],
        ["la cenicienta", "cinderella", "cuento en inglés", "cuentos para dormir",
         "cuentos infantiles en inglés"],
        ("night", "Cuento clásico", "La Cenicienta\nen [inglés]", ("art", "cinderella_1"))),
    "hook": (
        "¿Pegado a la pantalla? Conviértelo en tiempo de inglés 😍 #shorts",
        "Mamá, papá: ¿tu peque no suelta la pantalla? Con Baby Says aprende inglés jugando: palabras "
        "con dibujos, burbujas, cartas, diálogos para actuar y un cuento cada noche.",
        ["#shorts", "#InglésParaNiños", "#Crianza", "#AprenderJugando", "#babysays"],
        ["niños y pantallas", "crianza", "app educativa", "aprender jugando",
         "tiempo de pantalla", "apps para niños"],
        ("pink", "¡Mamá, papá!", "¿Pegado\na la [pantalla]?", ("shot", "01-home.png"))),
    "full": (
        "Baby Says – inglés cada día con dibujos, juegos y cuentos",
        "Con Baby Says aprender inglés es divertido: dibujos bonitos, voces nativas y juegos que les "
        "encantan. Palabras con dibujos, diálogos para actuar, respuestas rápidas y un cuento cada "
        "noche; y tú ves cómo avanza: racha, tiempo de estudio y palabras aprendidas.",
        ["#InglésParaNiños", "#AprenderInglés", "#babysays"],
        ["mejor app de inglés para niños", "inglés para preescolar", "app educativa",
         "juegos de rol en inglés", "reseña de app"],
        ("blue", "Te presentamos Baby Says", "Aprender [inglés]\nes divertido", ("shot", "01-home.png"))),
}

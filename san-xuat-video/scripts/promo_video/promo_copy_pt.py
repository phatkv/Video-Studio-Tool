"""Brazilian Portuguese promo copy: a Brazilian parent, the child learns English.

Lines follow scripts/store-marketing/slides-copy.json (pt-BR) wherever one
fits; game names are the app's own (app_pt.arb: Questionário de imagem e
palavra, Adivinhe a palavra, Teste de nível, Chuva de palavras, Passeio das
palavras). The pt site tour shares vi's clock.
"""
LANG = "pt"
TOUR_LANG = "pt"  # build/site_tours_raw/pt.mp4: same clock as vi
FOLDER = "promo-pt"
CTA = 'Grátis na App Store · Google Play'
CHIPS = ['Sem criar conta', '4 níveis por idade', '5 idiomas']
END = 'Inglês [brincando], todo dia'

TOUR = dict(home=(0.0, 4.8, 1.4), grid=(6.0, 7.5), cards=(10.1, 15.4, 1.6),
            roleplay=(21.0, 26.6, 1.6), reflex=(30.4, 38.2, 2.0), reflex_hit=37.3,
            games=(40.5, 41.5), story=(47.9, 50.6), story2=(50.9, 53.9))
CARD_VOICES = True
ROLEPLAY_STILL, PARENTS_STILL = "06-roleplay.png", "10-statistics.png"
STORY_CARDS = [('world', 'hansel_and_gretel', 7), ('vn', 'thanh_giong', 11)]

FULL = {
    "hook": ("Conhece essa cena?", "Só tela…\nou [aprender brincando]?",
             "Transforme o tempo de tela em tempo de inglês"),
    "intro": ("Conheça o Baby Says", "Aprender [inglês]\né divertido",
              "Desenhos lindos, vozes nativas e jogos que as crianças adoram"),
    "words": ("Palavras", "Palavras novas\ncom [desenhos]", "23 temas do dia a dia: toque e ouça"),
    "roleplay": ("Diálogos", "[Faz de conta] para\nfalar sem medo", "39 cenas: cumprimentos, escola, visita aos avós…"),
    "reflex": ("Reflexos", "Treine [respostas]\nrápidas", "Viu, falou, lembrou"),
    "games": ("Jogos", "Aprender [brincando]", "Colorir, bolhas, cartas, chuva de palavras…"),
    "stories": ("Histórias", "[Histórias]\ntoda noite", "Contos do Vietnã, Japão, Coreia, China e muito mais"),
    "parents": ("Para os pais", "Acompanhe\no [progresso]", "Dias seguidos, tempo de estudo e palavras aprendidas"),
}
HOOK = {
    "open": ("Mamãe, papai!", "Grudado\nno [celular]?", "Transforme a brincadeira em inglês"),
    "words": (None, "Palavras novas\ncom [desenhos]", "Toque e ouça a voz nativa"),
    "bubble": (None, "Ouça e\n[estoure as bolhas]", None),
    "memory": (None, "Vire e [lembre]", None),
    "roleplay": (None, "[Faz de conta] para\nfalar sem medo", "Cumprimentos, escola, os avós…"),
    "stories": (None, "[Histórias]\ntoda noite", "Contos do mundo em inglês"),
}

# Hansel and Gretel (João e Maria in Brazil): the pebbles -> the gingerbread
# house -> the witch -> baking for her -> home. The app has no Portuguese text of
# the story, so no second line under the English narration.
STORY = dict(
    story="hansel_and_gretel", region="world", media="hansel_and_gretel_en",
    voice="en-US-JennyNeural", lang="en", under=None,
    header={"pill": "Conto clássico · narrado em inglês", "title": "João e Maria",
            "sub": "[Hansel and Gretel]"},
    hook="João e Maria\nem [inglês]!",
    beats=[(3, 0, (1.0, 1.1), (0.5, 0.55)), (5, 0, (1.02, 1.12), (0.5, 0.5)),
           (6, 0, (1.0, 1.12), (0.5, 0.45)), (8, 0, (1.12, 1.0), (0.5, 0.5)),
           (11, 0, (1.0, 1.1), (0.5, 0.45))],
    outro=("[Histórias] do\nmundo todo", "Contos do Vietnã, Japão, Coreia, China e muito mais, em inglês"),
    end="[Histórias] toda noite",
)

GAMES = {
    "quiz": [
        [("Questionário de imagem e palavra", "Quantas [palavras]\nseu filho sabe?", "Ouça, veja e escolha"),
         (None, "Ouça e [escolha]", "Quizzes curtos fixam as palavras")],
        [("Ainda não lê?", "Só [desenhos]\ne som", "Modo de imagens para quem ainda não lê")],
        [("O trem das letras", "Embarque no\n[trem das letras]!", "Complete o vagão e aprenda o ABC"),
         (None, "Uma [estrela]\na cada acerto", None)]],
    "riddle": [[
        ("Adivinhe a palavra", "Qual é a\n[palavra secreta]?", "Dica em inglês, toque para traduzir"),
        (None, "Escolha as [letras]\numa a uma", "Soletre para treinar a memória"),
        (None, "[Acertou!]\nSem erros", None)]],
    "level": [[
        ("Teste de nível", "Qual é o\n[nível] dele?", "Monte frases para conferir o nível"),
        (None, "Escolha palavras,\n[monte a frase]", "Com tradução para o português"),
        (None, "Sabendo o nível,\n[no ritmo certo]", None)]],
    "rain": [
        [("Chuva de palavras", "Está chovendo\n[palavras]!", "Pegue rápido, treine o reflexo"),
         (None, "Pegue a\n[grafia certa]!", None)],
        [("Imagens caindo", "Agora\n[corte a imagem]!", "Leia a palavra da nuvem e corte a imagem"),
         (None, "Mais rápido,\nmais [combos]!", None)]],
    "walk": [
        [("Passeio das palavras", "Bora no\n[passeio das palavras]", "Escolha personagem e lugar"),
         (None, "Ouça o nome\ne [ache]", None)],
        [("Segundo mapa", "Da casa\npara o [quintal]!", "Palavras novas em cada lugar"),
         (None, "Achou tudo?\n[Lugar novo]!", None)]],
}

NAMES = {
    "full": "baby-says-promo-pt-16x9",
    "hook": "baby-says-short-pt-hook-9x16",
    "story": "baby-says-short-pt-story-joao-e-maria-9x16",
    "games": {"quiz": "baby-says-short-pt-game-picture-word-quiz-9x16",
              "riddle": "baby-says-short-pt-game-guess-the-word-9x16",
              "level": "baby-says-short-pt-game-level-test-9x16",
              "rain": "baby-says-short-pt-game-word-rain-9x16",
              "walk": "baby-says-short-pt-game-word-walk-9x16"},
}

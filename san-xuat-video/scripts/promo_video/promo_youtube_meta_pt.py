"""YouTube title, description, tags and thumbnail spec for each promo-pt video
(keys: promo_copy_pt.NAMES; written out by scripts/make-youtube-meta.py).

Facts are the app's own (slides-copy.json pt-BR): 23 temas, 39 cenas, contos
do Vietnã, Japão, Coreia, China e muito mais, 4 níveis por idade, 5 idiomas,
sem criar conta. Game names as in app_pt.arb.
"""
from promo_youtube_links import ANDROID, IOS, WEB

TITLE_LABEL = "caracteres"

FOOTER = f"""📲 Baixe o Baby Says grátis:
• iPhone/iPad: {IOS}
• Android: {ANDROID}
• Web: {WEB}

✨ Baby Says – inglês para crianças:
• 23 temas do dia a dia: toque no desenho e ouça a voz nativa
• 39 cenas de faz de conta: cumprimentos, escola, visita aos avós…
• Histórias do mundo todo narradas em inglês
• Jogos de palavras: Questionário de imagem e palavra, Adivinhe a palavra, Chuva de palavras, Passeio das palavras
• 4 níveis por idade · 5 idiomas · sem criar conta"""

BASE_TAGS = ["baby says", "inglês para crianças", "aprender inglês", "inglês infantil",
             "app educativo", "jogos educativos", "vocabulário em inglês", "english for kids",
             "aprender brincando", "shorts"]

VIDEOS = {
    "quiz": (
        "Ainda não lê? Brinca em inglês mesmo assim! 🚂 O trem das letras #shorts",
        "O Questionário de imagem e palavra do Baby Says: quem já lê ouve a palavra e toca no desenho "
        "certo. Para quem ainda não lê tem o modo de imagens e o trem das letras: complete o vagão "
        "vazio e aprenda o ABC em ordem. Uma estrela a cada acerto!",
        ["#shorts", "#InglêsParaCrianças", "#ABC", "#AprenderBrincando", "#babysays"],
        ["trem das letras", "aprender o alfabeto", "abc infantil", "alfabeto em inglês",
         "quiz de inglês infantil", "criança que ainda não lê", "alphabet for kids"],
        ("lavender", "Questionário de imagem e palavra", "Ainda não lê?\n[Brinca mesmo assim!]",
         ("game", "quizkid", "train", 0, -0.5))),
    "rain": (
        "Está chovendo palavras em inglês! ⚡ Corte as imagens #shorts",
        "A Chuva de palavras do Baby Says: pegue só as palavras com a grafia certa. No modo de "
        "imagens, leia a palavra da nuvem e corte a imagem certa! Mais rápido, mais combos: reflexo "
        "em inglês brincando.",
        ["#shorts", "#InglêsParaCrianças", "#VocabulárioEmInglês", "#JogosEducativos", "#babysays"],
        ["chuva de palavras", "jogo de palavras em inglês", "ortografia em inglês", "jogo de reflexo",
         "jogos de inglês para crianças", "word rain"],
        ("pink", "Chuva de palavras", "[Corte a imagem]\nque demais!", ("game", "rain2", None, 0, -1.2))),
    "walk": (
        "Um passeio em inglês 🗺️ Ache palavras em 2 mapas #shorts",
        "O Passeio das palavras do Baby Says: escolha o personagem e o lugar, ouça a palavra e vá "
        "achar. Da casa para o quintal, palavras novas em cada mapa: achou tudo, abre um lugar novo!",
        ["#shorts", "#InglêsParaCrianças", "#VocabulárioEmInglês", "#AprenderBrincando", "#babysays"],
        ["passeio das palavras", "cômodos da casa em inglês", "jogo de achar objetos",
         "listening infantil", "word walk"],
        ("mint", "Passeio das palavras", "Ache palavras\nem [2 mapas]", ("game", "walk2", None, 0, -0.6))),
    "riddle": (
        "Qual é a palavra secreta? 🤔 Charada em inglês #shorts",
        "Adivinhe a palavra, no Baby Says: leia a dica em inglês (toque para ver a tradução) e escolha "
        "as letras uma a uma para formar a palavra secreta. Soletrar ajuda a lembrar!",
        ["#shorts", "#VocabulárioEmInglês", "#Soletrar", "#InglêsParaCrianças", "#babysays"],
        ["adivinhe a palavra", "charadas em inglês", "soletrar em inglês", "spelling infantil",
         "memorizar vocabulário"],
        ("peach", "Adivinhe a palavra", "Qual é a\n[palavra secreta]?", ("game", "riddle", None, 1, -1.0))),
    "level": (
        "Qual é o nível de inglês do seu filho? 🎯 Teste de nível #shorts",
        "O Teste de nível do Baby Says: escolha palavras, monte frases e confira o nível de inglês "
        "(com tradução para o português). Sabendo o nível, aprende no ritmo certo!",
        ["#shorts", "#InglêsParaCrianças", "#TesteDeNível", "#EnsinoFundamental", "#babysays"],
        ["teste de nível de inglês", "nível de inglês infantil", "montar frases em inglês",
         "gramática infantil", "level test"],
        ("blue", "Teste de nível", "Qual é o\n[nível] dele?", ("game", "level", None, 1, -1.0))),
    "story": (
        "João e Maria em inglês 🍭 História para dormir #shorts",
        "O conto clássico de João e Maria narrado em inglês no Baby Says. Cada palavra acende enquanto "
        "é lida, com ilustrações lindas. Uma história do mundo toda noite!",
        ["#shorts", "#HistóriaParaDormir", "#JoãoEMaria", "#InglêsParaCrianças", "#babysays"],
        ["joão e maria", "hansel and gretel", "história em inglês", "história para dormir",
         "contos infantis em inglês"],
        ("night", "Conto clássico", "João e Maria\nem [inglês]", ("art", "hansel_and_gretel_1"))),
    "hook": (
        "Grudado no celular? Transforme em tempo de inglês 😍 #shorts",
        "Mamãe, papai: seu filho não larga o celular? Com o Baby Says ele aprende inglês brincando: "
        "palavras com desenhos, bolhas, cartas, faz de conta e uma história toda noite.",
        ["#shorts", "#InglêsParaCrianças", "#Maternidade", "#AprenderBrincando", "#babysays"],
        ["criança e celular", "maternidade", "app educativo", "aprender brincando",
         "tempo de tela", "apps infantis"],
        ("pink", "Mamãe, papai!", "Grudado\nno [celular]?", ("shot", "01-home.png"))),
    "full": (
        "Baby Says – inglês todo dia com desenhos, jogos e histórias",
        "Com o Baby Says aprender inglês é divertido: desenhos lindos, vozes nativas e jogos que as "
        "crianças adoram. Palavras com desenhos, faz de conta, respostas rápidas e uma história toda "
        "noite; e você acompanha o progresso: dias seguidos, tempo de estudo e palavras aprendidas.",
        ["#InglêsParaCrianças", "#AprenderInglês", "#babysays"],
        ["melhor app de inglês para crianças", "inglês na educação infantil", "app educativo",
         "faz de conta em inglês", "review de app"],
        ("blue", "Conheça o Baby Says", "Aprender [inglês]\né divertido", ("shot", "01-home.png"))),
}

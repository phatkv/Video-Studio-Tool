"""YouTube title, description, tags and thumbnail spec for each promo-fr video
(keys: promo_copy_fr.NAMES; written out by scripts/make-youtube-meta.py).

Facts are the app's own (slides-copy.json fr-FR): 23 thèmes du quotidien,
39 scènes, contes du Vietnam, du Japon, de Corée, de Chine et d'ailleurs,
4 niveaux selon l'âge, 5 langues, sans compte. Game names as in app_fr.arb.
Thumbnail headlines keep a no-break space ( ) before ! and ?.
"""
from promo_youtube_links import ANDROID, IOS, WEB

TITLE_LABEL = "caractères"

FOOTER = f"""📲 Téléchargez Baby Says gratuitement :
• iPhone/iPad : {IOS}
• Android : {ANDROID}
• Web : {WEB}

✨ Baby Says – l’appli d’anglais pour les enfants :
• 23 thèmes du quotidien, touche l’image et écoute la voix native
• 39 scènes de jeu de rôle : bonjour, l’école, chez papi et mamie…
• Des contes du monde entier lus en anglais
• Jeux de mots : Questionnaire images et mots, Devine le mot, Pluie de mots, Balade des mots
• 4 niveaux selon l’âge · 5 langues · sans compte"""

BASE_TAGS = ["baby says", "anglais pour enfants", "apprendre l'anglais", "anglais maternelle",
             "application éducative", "jeux éducatifs", "vocabulaire anglais", "english for kids",
             "anglais en s'amusant", "shorts"]

VIDEOS = {
    "quiz": (
        "Il ne sait pas encore lire ? Il joue en anglais ! 🚂 Le train des lettres #shorts",
        "Le Questionnaire images et mots de Baby Says : les lecteurs écoutent le mot et touchent la "
        "bonne image. Pour ceux qui ne lisent pas encore, un mode images et le train des lettres – "
        "une lettre dans le wagon vide pour apprendre l’ABC dans l’ordre. Une étoile à chaque bonne réponse !",
        ["#shorts", "#AnglaisPourEnfants", "#ABC", "#Maternelle", "#babysays"],
        ["train des lettres", "apprendre l'alphabet", "abc enfant", "quiz anglais enfant",
         "alphabet anglais", "enfant qui ne sait pas lire", "alphabet for kids"],
        ("lavender", "Questionnaire images et mots", "Pas encore lecteur ?\n[Il joue !]",
         ("game", "quizkid", "train", 0, -0.5))),
    "rain": (
        "Il pleut des mots anglais ! ⚡ Tranche les images #shorts",
        "La Pluie de mots de Baby Says : attrape seulement les mots bien écrits. "
        "En mode images, lis le mot du nuage et tranche la bonne image ! "
        "Plus tu vas vite, plus tu enchaînes les combos – les réflexes en anglais en s’amusant.",
        ["#shorts", "#AnglaisPourEnfants", "#VocabulaireAnglais", "#JeuxEducatifs", "#babysays"],
        ["pluie de mots", "jeu de mots anglais", "orthographe anglais", "jeu de réflexes",
         "jeu anglais enfant", "word rain"],
        ("pink", "Pluie de mots", "[Tranche l’image]\nc’est trop bien !",
         ("game", "rain2", None, 0, -1.2))),
    "walk": (
        "Une balade en anglais 🗺️ 2 cartes pour chercher les mots #shorts",
        "La Balade des mots de Baby Says : choisis ton héros et ton lieu, écoute le mot et va le "
        "chercher. De la maison au jardin, de nouveaux mots à chaque carte – tout trouvé, un nouveau lieu se débloque !",
        ["#shorts", "#AnglaisPourEnfants", "#VocabulaireAnglais", "#Maternelle", "#babysays"],
        ["balade des mots", "vocabulaire maison anglais", "jeu de cherche et trouve",
         "écoute anglais enfant", "word walk"],
        ("mint", "Balade des mots", "[2 cartes]\npour chercher les mots", ("game", "walk2", None, 0, -0.6))),
    "riddle": (
        "Quel est ce mot mystère ? 🤔 Devinette en anglais #shorts",
        "Devine le mot, dans Baby Says : lis l’indice en anglais (touche-le pour la traduction en "
        "français), puis choisis les lettres une à une. Écrire le mot, c’est le retenir !",
        ["#shorts", "#VocabulaireAnglais", "#Orthographe", "#AnglaisPourEnfants", "#babysays"],
        ["devine le mot", "devinette anglais", "orthographe anglaise enfant", "spelling for kids",
         "retenir le vocabulaire anglais"],
        ("peach", "Devine le mot", "Quel est ce\n[mot mystère] ?", ("game", "riddle", None, 1, -1.0))),
    "level": (
        "Quel est son niveau d’anglais ? 🎯 Test de niveau #shorts",
        "Le Test de niveau de Baby Says : choisis les mots pour former la phrase et découvre ton "
        "niveau d’anglais (avec la traduction en français). Le bon niveau, pour bien apprendre !",
        ["#shorts", "#AnglaisPourEnfants", "#TestDeNiveau", "#Primaire", "#babysays"],
        ["test de niveau anglais", "niveau anglais enfant", "construire une phrase anglais",
         "grammaire anglaise enfant", "level test"],
        ("blue", "Test de niveau", "Quel est\nson [niveau] ?", ("game", "level", None, 1, -1.0))),
    "story": (
        "Le Chat botté en anglais 🐈👢 Histoire du soir #shorts",
        "Le célèbre conte de Perrault, Le Chat botté, raconté en anglais dans Baby Says. Chaque mot "
        "lu s’allume, avec de belles illustrations. Un conte du monde chaque soir !",
        ["#shorts", "#HistoireDuSoir", "#ChatBotté", "#AnglaisPourEnfants", "#babysays"],
        ["le chat botté", "puss in boots", "conte en anglais", "histoire du soir",
         "histoire en anglais pour enfants", "conte de perrault"],
        ("night", "Conte de Perrault", "Le Chat botté\nen [anglais]", ("art", "puss_in_boots_1"))),
    "hook": (
        "Toujours scotché à l’écran ? Faites-en du temps d’anglais 😍 #shorts",
        "Papa, maman, votre enfant ne lâche plus l’écran ? Avec Baby Says, il apprend l’anglais en "
        "jouant : des mots en images, des bulles à éclater, des cartes à retourner, des dialogues et "
        "une histoire chaque soir.",
        ["#shorts", "#AnglaisPourEnfants", "#Parentalité", "#JeuxEducatifs", "#babysays"],
        ["écrans enfants", "parentalité", "application éducative", "apprendre en jouant",
         "temps d'écran enfant", "appli enfant"],
        ("pink", "Papa, maman !", "Toujours\n[scotché] à l’écran ?", ("shot", "01-home.png"))),
    "full": (
        "Baby Says – l’anglais chaque jour avec des images, des jeux et des contes",
        "Avec Baby Says, l’anglais devient un jeu chaque jour : belles images, voix natives et jeux "
        "qu’ils adorent. Des mots en images, des jeux de rôle, des réflexes pour parler vite et une "
        "histoire chaque soir – et vous suivez ses progrès : jours d’affilée, temps d’étude et mots appris.",
        ["#AnglaisPourEnfants", "#ApprendreLAnglais", "#babysays"],
        ["meilleure appli anglais enfant", "application anglais maternelle", "appli éducative",
         "jeu de rôle anglais", "présentation appli"],
        ("blue", "Voici Baby Says", "L’[anglais]\nen s’amusant", ("shot", "01-home.png"))),
}

"""French promo copy: a French parent, the child learns English.

Lines follow scripts/store-marketing/slides-copy.json (fr-FR) wherever one
fits; game names are the app's own (app_fr.arb: Questionnaire images et mots,
Devine le mot, Test de niveau, Pluie de mots, Balade des mots). The fr site
tour shares vi's clock. A no-break space (\\u00a0) keeps ! ? : ; on their word.
"""
LANG = "fr"
TOUR_LANG = "fr"  # build/site_tours_raw/fr.mp4: same clock as vi
FOLDER = "promo-fr"
CTA = 'Gratuit sur l’App Store · Google Play'
CHIPS = ['Sans compte', '4 niveaux selon l’âge', '5 langues']
END = 'L’[anglais] en jouant, chaque jour'

TOUR = dict(home=(0.0, 4.8, 1.4), grid=(6.0, 7.5), cards=(10.1, 15.4, 1.6),
            roleplay=(21.0, 26.6, 1.6), reflex=(30.4, 38.2, 2.0), reflex_hit=37.3,
            games=(40.5, 41.5), story=(47.9, 50.6), story2=(50.9, 53.9))
CARD_VOICES = True
ROLEPLAY_STILL, PARENTS_STILL = "06-roleplay.png", "10-statistics.png"
STORY_CARDS = [('world', 'puss_in_boots', 3), ('ja', 'momotaro', 4)]

FULL = {
    "hook": ("Ça vous parle\u00a0?", "Juste un écran…\nou [apprendre en jouant]\u00a0?",
             "Transformez le temps d’écran en temps d’anglais"),
    "intro": ("Voici Baby Says", "L’[anglais] en s’amusant", "Belles images, voix natives et jeux qu’ils adorent"),
    "words": ("Mots", "Des mots\nen [images]", "23 thèmes du quotidien\u00a0: touche, écoute"),
    "roleplay": ("Dialogues", "Jouer un [rôle]\npour oser parler", "39 scènes\u00a0: bonjour, l’école, chez papi et mamie…"),
    "reflex": ("Réflexes", "Des [réflexes]\npour parler vite", "Je vois, je dis, je retiens"),
    "games": ("Jeux", "Apprendre en [jouant]", "Coloriage, bulles, cartes, pluie de mots…"),
    "stories": ("Contes", "Une [histoire]\nchaque soir", "Contes du Vietnam, du Japon, de Corée, de Chine et d’ailleurs"),
    "parents": ("Pour les parents", "Suivez ses\n[progrès]", "Jours d’affilée, temps d’étude et mots appris"),
}
HOOK = {
    "open": ("Papa, maman\u00a0!", "Toujours\n[scotché] à l’écran\u00a0?", "Et si l’écran devenait de l’anglais\u00a0?"),
    "words": (None, "Des mots\nen [images]", "Touche et écoute la voix native"),
    "bubble": (None, "Écoute,\n[éclate la bulle]", None),
    "memory": (None, "Retourne et [retiens]", None),
    "roleplay": (None, "Jouer un [rôle]\npour oser parler", "Bonjour, l’école, chez papi et mamie…"),
    "stories": (None, "Une [histoire]\nchaque soir", "Les contes du monde en anglais"),
}

# Puss in Boots (Perrault's Le Chat botté): the boots -> the gift -> "help, the
# marquis!" -> the giant's pride -> the pounce. The app has no French text of
# the story, so no second line under the English narration.
STORY = dict(
    story="puss_in_boots", region="world", media="puss_in_boots_en",
    voice="en-US-JennyNeural", lang="en", under=None,
    header={"pill": "Conte de Perrault · lu en anglais", "title": "Le Chat botté",
            "sub": "[Puss in Boots]"},
    hook="Le Chat botté,\nen [anglais]\u00a0!",
    beats=[(1, 0, (1.0, 1.1), (0.5, 0.55)), (3, 0, (1.02, 1.12), (0.5, 0.5)),
           (6, 0, (1.0, 1.12), (0.5, 0.45)), (9, 0, (1.12, 1.0), (0.5, 0.5)),
           (10, 0, (1.0, 1.1), (0.5, 0.45))],
    outro=("Des [contes]\ndu monde entier", "Contes de France, du Japon, de Corée, du Vietnam… en anglais"),
    end="Une [histoire] chaque soir",
)

GAMES = {
    "quiz": [
        [("Questionnaire images et mots", "Combien de [mots]\nconnaît-il\u00a0?", "Écoute, regarde, choisis"),
         (None, "Écoute et [choisis]", "Des quiz courts pour bien retenir")],
        [("Pas encore lecteur\u00a0?", "Juste les [images]\net le son", "Un mode images pour ceux qui ne lisent pas")],
        [("Le train des lettres", "En voiture dans\nle [train des lettres]\u00a0!",
          "Complète le wagon, apprends l’ABC"),
         (None, "Une [étoile]\npar bonne réponse", None)]],
    "riddle": [[
        ("Devine le mot", "Quel est ce\n[mot mystère]\u00a0?", "Indice en anglais, touche pour la traduction"),
        (None, "Une [lettre]\naprès l’autre", "Écris-le lettre par lettre pour muscler la mémoire"),
        (None, "[Bravo\u00a0!]\nSans faute", None)]],
    "level": [[
        ("Test de niveau", "Quel est\nson [niveau]\u00a0?", "Des phrases pour évaluer ton niveau"),
        (None, "Choisis les mots,\n[fais la phrase]", "Avec la traduction en français"),
        (None, "Le bon niveau,\npour [bien apprendre]", None)]],
    "rain": [
        [("Pluie de mots", "Il pleut\ndes [mots]\u00a0!", "Attrape vite, muscle tes réflexes"),
         (None, "Attrape la\n[bonne orthographe]\u00a0!", None)],
        [("Images qui tombent", "Cette fois,\n[tranche l’image]\u00a0!", "Lis le mot du nuage, tranche la bonne image"),
         (None, "Plus vite,\nplus de [combos]\u00a0!", None)]],
    "walk": [
        [("Balade des mots", "En route pour\nla [Balade des mots]", "Choisis ton héros et ton lieu"),
         (None, "Écoute le nom,\n[va le chercher]", None)],
        [("Deuxième carte", "De la maison\nau [jardin]\u00a0!", "De nouveaux mots à chaque lieu"),
         (None, "Tout trouvé\u00a0?\n[Lieu suivant]\u00a0!", None)]],
}

NAMES = {
    "full": "baby-says-promo-fr-16x9",
    "hook": "baby-says-short-fr-hook-9x16",
    "story": "baby-says-short-fr-story-puss-in-boots-9x16",
    "games": {"quiz": "baby-says-short-fr-game-picture-word-quiz-9x16",
              "riddle": "baby-says-short-fr-game-guess-the-word-9x16",
              "level": "baby-says-short-fr-game-level-test-9x16",
              "rain": "baby-says-short-fr-game-word-rain-9x16",
              "walk": "baby-says-short-fr-game-word-walk-9x16"},
}

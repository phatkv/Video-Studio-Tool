"""One promo short per game, cut from build/game-shorts/<lang> (record-game-shorts.py).

Each game's footage is kept only around its right answers (`hit` cues): a
window before each answer (the question, the play) and after it (the reward),
sped up a little, split into captioned beats inside one steady phone, then the
brand card. The parts (which recorded segment, how it is cut) are shared by
every language; the beats' copy comes from the copy module's GAMES, one list
of (pill, title, sub) per part, and the file names from its NAMES["games"].
"""
import json

from promo_media import APP, ROOT, SOUNDS, game_shorts
from promo_scene_cards import EndCardScene
from promo_scene_phone import PhoneScene, clip

G, ST = SOUNDS / "games", SOUNDS / "stings"
CORRECT = [(ST / "correct.wav", 0.6)]

# game: theme, hit sound(s), parts. A part is one recorded segment (its
# `scene` cue) cut around its hits: (pre, post) seconds around each, speed,
# extra opening window (offset, length, speed) or None, and which hits to keep
# (a kind such as "train", indices into those, or None for all).
# Word Walk plays sideways; `zoom` (x, y, w, h of the turned capture) is its
# "Find: <word>" bar, magnified under the phone while the kid is searching.
P = dict
WALK_FIND = (400, 46, 650, 124)
GAMES = {
    "quiz": ("lavender", CORRECT, [
        P(seg="quiz", cut=(1.9, 1.5), speed=1.2),
        P(seg="quizkid", cut=(1.9, 1.5), speed=1.2, kind="picture", pick=[0]),
        P(seg="quizkid", cut=(2.2, 1.6), speed=1.2, kind="train")]),
    "riddle": ("peach", CORRECT, [P(seg="riddle", cut=(3.4, 1.9), speed=1.3)]),
    "level": ("blue", CORRECT, [P(seg="level", cut=(3.0, 2.2), speed=1.25)]),
    "rain": ("pink", [(G / "pop.wav", 0.7), (G / "sparkle.wav", 0.35)], [
        P(seg="rain", cut=(1.5, 0.9), speed=1.0),
        P(seg="rain2", cut=(1.5, 0.9), speed=1.0)]),
    "walk": ("mint", [(ST / "tap.wav", 0.5)], [
        P(seg="walk", cut=(0.8, 4.2), speed=1.35, opening=(1.2, 8.0, 2.4), landscape=True, zoom=WALK_FIND),
        P(seg="walk2", cut=(0.8, 4.2), speed=1.35, opening=(1.2, 8.0, 2.4), landscape=True, zoom=WALK_FIND)]),
}


def _cues(part, lang):
    """Scene start, cut and the hit times kept for [part] in [lang]'s recording."""
    seg = part["seg"]
    cues = json.loads((game_shorts(lang) / "cues.json").read_text())
    start = next(c["t"] for c in cues if c["cue"] == "scene" and c["arg"] == seg)
    end = next(c["t"] for c in cues if c["cue"] == "cut" and c["arg"] == seg)
    # A "hit" this soon after opening fired before the game had loaded: drop it.
    hits = [c for c in cues if c["cue"] == "hit" and c["arg"].split(":")[0] == seg
            and c["t"] - start > 2.5]
    kind = part.get("kind")
    hits = [c["t"] for c in hits if not kind or c["arg"].endswith(":" + kind)]
    if part.get("pick") is not None:
        hits = [hits[i] for i in part["pick"] if i < len(hits)]
    if not hits:
        raise SystemExit(f"no hits recorded for {seg} {kind or ''}")
    return start, end, hits


def _windows(part, lang):
    """[(src start, src end, speed, [hit src times])], overlapping ones merged."""
    (pre, post), speed = part["cut"], part["speed"]
    start, end, hits = _cues(part, lang)
    wins = []
    for h in hits:
        a, b = max(start + 1.2, h - pre), min(end, h + post)
        if wins and a <= wins[-1][1] + 0.3:
            wins[-1] = (wins[-1][0], b, speed, wins[-1][3] + [h])
        else:
            wins.append((a, b, speed, [h]))
    if part.get("opening"):
        off, length, sp = part["opening"]
        wins.insert(0, (start + off, min(start + off + length, wins[0][0]), sp, []))
    return wins


def _groups(wins, n):
    """[wins] split into [n] beats: the first and last alone, the rest between."""
    if n == 1 or len(wins) < 2:
        return [wins] + [[]] * (n - 1)
    if n == 2:
        return [wins[:1], wins[1:]]
    return [wins[:1], wins[1:-1], wins[-1:]]


def game_short(C, game):
    theme, hit_sfx, parts = GAMES[game]
    raw = game_shorts(C.LANG) / "raw.mov"

    def build(size):
        scenes = []
        for part, beats in zip(parts, C.GAMES[game]):
            vf = "transpose=2" if part.get("landscape") else ""  # Word Walk plays sideways
            for group, (pill, title, sub) in zip(_groups(_windows(part, C.LANG), len(beats)), beats):
                if not group:
                    continue
                clips, sfx, t = [], [], 0.0
                for a, b, sp, hits in group:
                    clips.append(clip(raw, a, b, sp, vf, part.get("zoom") if hits else None))
                    sfx += [(t + (h - a) / sp, p, g) for h in hits for p, g in hit_sfx]
                    t += (b - a) / sp
                scenes.append(PhoneScene(size, t, theme, clips, pill, title, sub, sfx=sfx,
                                         enter=not scenes,
                                         landscape_screen=bool(part.get("landscape"))))
        scenes.append(EndCardScene(size, 3.4, theme, C.END, C.CHIPS[:2], C.CTA,
                                   sfx=[(0.2, ST / "win.wav", 0.4)]))
        return scenes
    return build


MUSIC = [APP / "assets/audio/phieu-luu-1.mp3", APP / "assets/audio/phieu-luu-2.mp3"]


def game_cuts(C):
    return {name: (game_short(C, g), (1080, 1920), MUSIC, 0.45, 0.2)
            for g, name in C.NAMES["games"].items()}

"""The promo cuts of one language, scene by scene.

Every line of copy, the tour's in/out points and the output names come from
that language's copy module (promo_copy_<lang>.py); this file only lays the
scenes out. Copy follows scripts/store-marketing/slides-copy.json wherever a
line fits. The game clips (bubble, paint, memory) come from RAW_GAMES, an
English-only capture, so every language shares them; sfx/voice times use the
app-preview cues (build/app-preview/en/cues.json) via `synced`.
"""
import importlib

from promo_media import APP, RAW_GAMES as RAW, ROOT, SOUNDS, STORIES, VOICE, shots, tour
from promo_scene_base import synced
from promo_scene_cards import EndCardScene, HookScene
from promo_scene_phone import PhoneScene, clip, still
from promo_scene_story import FloatingCard
from promo_storyboard_story import story_9x16
from promo_storyboards_games import game_cuts

G, ST = SOUNDS / "games", SOUNDS / "stings"
MUSIC_ADVENTURE = [APP / "assets/audio/phieu-luu-1.mp3", APP / "assets/audio/phieu-luu-2.mp3"]


def copy(lang):
    return importlib.import_module(f"promo_copy_{lang}")


def story_art(region, name, n):
    return STORIES / region / name / f"{name}_{n}.webp"


def tour_clip(C, key, end=None):
    """The tour's [key] shot: (start, end[, speed]) from the copy module."""
    a, b, *sp = C.TOUR[key]
    return clip(tour(C.TOUR_LANG), a, end or b, sp[0] if sp else 1.0)


# Reusable shots, each with its sound cues (scene-local seconds, path, gain).
def flashcards(C, off=0.0):
    a, _, sp = C.TOUR["cards"]
    sfx = [(off + synced(a, sp, a + 1.8), G / "whoosh.wav", 0.3)]
    if C.CARD_VOICES:  # the tour shows Apple, then Banana, in English
        sfx += [(off + 0.1, VOICE / "Apple.mp3", 0.9),
                (off + synced(a, sp, a + 2.15), VOICE / "Banana.mp3", 0.9)]
    return tour_clip(C, "cards"), sfx


def bubble(off=0.0):
    c = clip(RAW, 18.6, 21.4, 1.15)
    return c, [(off + 0.05, VOICE / "Soup.mp3", 0.8), (off + synced(18.6, 1.15, 19.524), G / "pop.wav", 0.8),
               (off + synced(18.6, 1.15, 19.6), G / "sparkle.wav", 0.4)]


def paint(off=0.0):
    c = clip(RAW, 34.0, 37.2, 1.2)
    return c, [(off + synced(34.0, 1.2, 35.338), G / "splash.wav", 0.8),
               (off + synced(34.0, 1.2, 35.4), G / "sparkle.wav", 0.4),
               (off + synced(34.0, 1.2, 36.539), VOICE / "Tomato.mp3", 0.9)]


def memory(off=0.0, end=54.0):
    c = clip(RAW, 51.5, end, 1.15)
    return c, [(off + synced(51.5, 1.15, t), G / "flip.wav", 0.6) for t in (51.574, 52.623)] + [
        (off + synced(51.5, 1.15, 53.105), G / "star.wav", 0.6),
        (off + synced(51.5, 1.15, 53.688), VOICE / "Toy train.mp3", 0.9)]


def roleplay(C, with_still=True):
    clips = [tour_clip(C, "roleplay")]
    if with_still and C.ROLEPLAY_STILL:
        clips.append(still(shots(C.LANG) / C.ROLEPLAY_STILL, 1.3))
    return clips


def full_16x9(C):
    def build(size):
        F = C.FULL
        fc, fs = flashcards(C, off=1.5)
        bc, bs = bubble(off=1.0)
        pc, ps = paint(off=1.0 + bc["dur"])
        mc, ms = memory(off=1.0 + bc["dur"] + pc["dur"], end=53.4)
        a, _, sp = C.TOUR["reflex"]
        scenes = [
            HookScene(size, 3.0, "pink", *F["hook"], sfx=[(0.35, G / "sparkle.wav", 0.5)]),
            PhoneScene(size, 3.6, "pink", [tour_clip(C, "home")], *F["intro"],
                       sfx=[(0.0, G / "whoosh.wav", 0.35)]),
            PhoneScene(size, None, "mint", [tour_clip(C, "grid"), fc], *F["words"], sfx=fs),
            PhoneScene(size, None, "peach", roleplay(C), *F["roleplay"]),
            PhoneScene(size, None, "blue", [tour_clip(C, "reflex")], *F["reflex"],
                       sfx=[(synced(a, sp, C.TOUR["reflex_hit"]), ST / "correct.wav", 0.6)]),
            PhoneScene(size, 7.5, "lavender", [tour_clip(C, "games"), bc, pc, mc], *F["games"],
                       sfx=bs + ps + ms),
            PhoneScene(size, None, "peach", [tour_clip(C, "story"), tour_clip(C, "story2")], *F["stories"],
                       decor=[FloatingCard(story_art(*C.STORY_CARDS[0]), 250, 8, (1.12, 0.3), 0.35),
                              FloatingCard(story_art(*C.STORY_CARDS[1]), 250, -7, (1.05, 0.72), 0.55)]),
        ]
        if C.PARENTS_STILL:
            scenes.append(PhoneScene(size, 3.6, "mint", [still(shots(C.LANG) / C.PARENTS_STILL, 3.6)],
                                     *F["parents"]))
        scenes.append(EndCardScene(size, 4.4, "pink", C.END, C.CHIPS, C.CTA,
                                   sfx=[(0.2, ST / "win.wav", 0.45)]))
        return scenes
    return build


def hook_9x16(C):
    def build(size):
        H = C.HOOK
        pc, ps = paint()
        fc, fs = flashcards(C)
        bc, bs = bubble()
        mc, ms = memory()
        s0 = C.TOUR["story2"][0]
        return [
            PhoneScene(size, 2.8, "pink", [pc], *H["open"], sfx=ps, enter=False),
            PhoneScene(size, 3.3, "mint", [fc], *H["words"], sfx=fs),
            PhoneScene(size, 2.5, "lavender", [bc], *H["bubble"], sfx=bs),
            PhoneScene(size, 2.3, "blue", [mc], *H["memory"], sfx=ms),
            PhoneScene(size, 3.1, "peach", roleplay(C, with_still=False), *H["roleplay"]),
            PhoneScene(size, None, "pink", [tour_clip(C, "story"), tour_clip(C, "story2", end=s0 + 1.1)],
                       *H["stories"]),
            EndCardScene(size, 3.6, "pink", C.END, C.CHIPS[:2], C.CTA,
                         sfx=[(0.2, ST / "win.wav", 0.45)]),
        ]
    return build


def cuts(lang):
    """{name: (builder, size, music, music gain, crossfade s)} for [lang]."""
    C = copy(lang)
    out = {
        C.NAMES["full"]: (full_16x9(C), (1920, 1080), MUSIC_ADVENTURE, 0.5, 0.2),
        C.NAMES["hook"]: (hook_9x16(C), (1080, 1920), MUSIC_ADVENTURE, 0.5, 0.2),
        # Narration only, no music bed: the app's story voice is the soundtrack.
        C.NAMES["story"]: (story_9x16(C), (1080, 1920), [], 0.0, 0.3),
    }
    out.update(game_cuts(C))
    return out

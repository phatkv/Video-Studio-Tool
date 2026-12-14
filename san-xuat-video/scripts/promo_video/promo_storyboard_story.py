"""A read-along taste of Story Time, no music: one folk tale, five sentences.

The copy module's STORY names the tale, the app's own narration (voice +
media), the five (paragraph, sentence) beats that carry its arc, each over its
illustration (image n+2 belongs to paragraph n), and the language of the line
shown under the lit-up narration (None: no second line).
"""
from promo_media import SOUNDS, STORIES, tour
from promo_scene_cards import EndCardScene
from promo_scene_narrated import NarratedStoryScene
from promo_scene_phone import PhoneScene, clip
from promo_story_assets import AUDIO, Narration, sentence_text


def story_9x16(C):
    S = C.STORY

    def image(n):
        return STORIES / S["region"] / S["story"] / f"{S['story']}_{n}.webp"

    def build(size):
        title_voice = next((AUDIO / S["voice"]).glob(f"{S['media']}-*.title.mp3"))
        scenes = [NarratedStoryScene(
            size, image(1), S["header"], hook=S["hook"], dur=3.3, zoom=(1.0, 1.08),
            focus=(0.45, 0.45), header_anim=True, sfx=[(1.9, title_voice, 1.0)])]
        for para, sent, zoom, focus in S["beats"]:
            nar = Narration(S["voice"], S["media"], S["story"], S["lang"], para, sent)
            under = sentence_text(S["story"], S["under"], para, sent) if S["under"] else None
            scenes.append(NarratedStoryScene(size, image(para + 2), S["header"], nar, vi=under,
                                             zoom=zoom, focus=focus))
        t = C.TOUR
        scenes += [
            PhoneScene(size, None, "night", [clip(tour(C.TOUR_LANG), *t["story"][:2]),
                                             clip(tour(C.TOUR_LANG), t["story2"][0], t["story2"][0] + 2.1)],
                       None, *S["outro"], sfx=[(0.0, SOUNDS / "games/whoosh.wav", 0.3)]),
            EndCardScene(size, 3.8, "night", S["end"], C.CHIPS[:2], C.CTA,
                         sfx=[(0.2, SOUNDS / "stings/win.wav", 0.35)]),
        ]
        return scenes
    return build

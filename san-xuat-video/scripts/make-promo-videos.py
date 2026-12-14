#!/usr/bin/env python3
"""Renders one language's promo videos from real app footage.

    python3 scripts/make-promo-videos.py vi             # all Vietnamese cuts
    python3 scripts/make-promo-videos.py ja hook        # cuts whose name contains "hook"
    python3 scripts/make-promo-videos.py en --still     # one JPG per scene, to review layout

Languages: those with a scripts/promo_video/promo_copy_<lang>.py (vi, en, ja, ko, zh, hi, fr, ru, id, es, pt, th, bn).
Inputs: build/site_tours_raw/<lang>.mp4, build/app-preview/en/raw.mov,
build/game-shorts/<lang> (scripts/record-site-tours.py, record-app-preview.py,
record-game-shorts.py), screenshots, story art and the app's own music/sfx.
Japanese, Korean and Chinese fonts live in build/promo-cache/fonts (see
promo_graphics.CJK_FONTS); Hindi turns on Pillow's Raqm layout
(promo_text_shaping). Needs ffmpeg, Pillow, numpy.
Output: "youtobe videos/promo-<lang>/<cut>.mp4".
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "promo_video"))
from promo_text_shaping import ensure_shaping  # noqa: E402

ensure_shaping(sys.argv[1] if len(sys.argv) > 1 else "")  # Hindi, Bangla, Thai need Raqm

from promo_graphics import set_lang  # noqa: E402
from promo_media import ROOT  # noqa: E402
from promo_render_engine import render  # noqa: E402
from promo_storyboards import cuts  # noqa: E402


def review_stills(OUT, name, builder, size):
    """Write one frame per scene (at 60 % of it) to check layout fast."""
    for i, scene in enumerate(builder(size)):
        scene.open()
        try:
            t = scene.dur * 0.6
            for f in range(int(t * 30)):  # advance footage readers to t
                scene.frame(f / 30)
            path = OUT / "review" / f"{name}-{i + 1:02d}.jpg"
            path.parent.mkdir(parents=True, exist_ok=True)
            scene.frame(t).save(path, quality=88)
        finally:
            scene.close()
        print("  ", path.name)


def main(argv):
    if not argv or argv[0].startswith("-"):
        raise SystemExit(__doc__)
    lang, argv = argv[0], argv[1:]
    set_lang(lang)
    OUT = ROOT / f"youtobe videos/promo-{lang}"
    stills = "--still" in argv
    wanted = [a for a in argv if not a.startswith("--")]
    for name, (builder, size, music, gain, xfade) in cuts(lang).items():
        if wanted and not any(w in name for w in wanted):
            continue
        print(f"{name} ({size[0]}x{size[1]})", flush=True)
        if stills:
            review_stills(OUT, name, builder, size)
            continue
        out = OUT / f"{name}.mp4"
        total = render(builder(size), size, out, music, gain, xfade)
        print(f"  -> {out} ({total:.1f}s)", flush=True)


if __name__ == "__main__":
    main(sys.argv[1:])

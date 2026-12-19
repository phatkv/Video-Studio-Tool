#!/usr/bin/env python3
"""YouTube metadata + thumbnails for one language's promo videos.

For every video in scripts/promo_video/promo_youtube_meta_<lang>.py writes, next
to the videos in youtobe videos/promo-<lang>/:
  youtube/<name>.txt   title, description, hashtags, tags
  youtube/<name>.jpg   thumbnail: 1080x1920 for a Short, 1280x720 for 16:9

Game thumbnails take a real frame of build/game-shorts/<lang>/raw.mov at one of
the recorded answers (record-game-shorts.py), so they show what the Short shows.
Story art comes from build/promo-cache/sr, filled when the story cut renders.

  python3 scripts/make-youtube-meta.py <lang> [name-filter ...]
"""
import importlib
import subprocess
import sys
from io import BytesIO
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "promo_video"))
from promo_text_shaping import ensure_shaping  # noqa: E402

ensure_shaping(sys.argv[1] if len(sys.argv) > 1 else "")  # Hindi, Bangla, Thai need Raqm
from PIL import Image, ImageDraw  # noqa: E402

from promo_graphics import TEXT, TEXT_DEFAULT, THEMES, background, font, phone_body, set_lang  # noqa: E402
from promo_media import FFMPEG, ICON, ROOT, game_shorts, shots, tour  # noqa: E402
from promo_storyboards_games import _cues  # noqa: E402
from promo_text import pill, rich_text  # noqa: E402


def _frame(src, t, vf=()):
    png = subprocess.run([FFMPEG, "-v", "error", "-ss", f"{t:.3f}", "-i", str(src), *vf,
                          "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"],
                         check=True, capture_output=True).stdout
    return Image.open(BytesIO(png)).convert("RGB")


def _picture(lang, spec):
    if spec[0] == "game":  # optional 6th item: (left, top, right, bottom) fractions to keep
        seg, kind, index, offset, *crop = spec[1:]
        _, _, hits = _cues({"seg": seg, "kind": kind}, lang)
        vf = ["-vf", "transpose=2"] if seg.startswith("walk") else []
        pic = _frame(game_shorts(lang) / "raw.mov", hits[min(index, len(hits) - 1)] + offset, vf)
        if crop:
            l, t, r, b = crop[0]
            pic = pic.crop((round(l * pic.width), round(t * pic.height),
                            round(r * pic.width), round(b * pic.height)))
        return pic
    if spec[0] == "tour":  # the tour the cuts use (en shows vi's: English lessons, Vietnamese labels)
        return _frame(tour(importlib.import_module(f"promo_copy_{lang}").TOUR_LANG), spec[1])
    if spec[0] == "shot":
        return Image.open(shots(lang) / spec[1]).convert("RGB")
    return Image.open(ROOT / "build/promo-cache/sr" / f"{spec[1]}@2x.png").convert("RGB")


def _phone(screen, max_w, max_h):
    """[screen] inside the promo phone, as large as fits max_w x max_h."""
    k = min(max_w / screen.width, max_h / screen.height)
    sw, sh = round(screen.width * k), round(screen.height * k)
    body, (ox, oy), mask = phone_body((sw, sh))
    body.paste(screen.resize((sw, sh), Image.LANCZOS), (ox, oy), mask)
    return body


def _card(art, width, accent):
    """Story art (or a cropped game frame) as a rounded card with an accent border and soft shadow."""
    h = round(art.height * width / art.width)
    card = Image.new("RGBA", (width + 24, h + 24), (0, 0, 0, 0))
    d = ImageDraw.Draw(card)
    d.rounded_rectangle((0, 0, width + 23, h + 23), 56, fill=accent + (255,))
    inner = Image.new("L", (width, h), 0)
    ImageDraw.Draw(inner).rounded_rectangle((0, 0, width - 1, h - 1), 46, fill=255)
    card.paste(art.resize((width, h), Image.LANCZOS), (12, 12), inner)
    return card


def _brand(theme):
    """App icon + name on a white pill."""
    icon = Image.open(ICON).convert("RGBA").resize((92, 92), Image.LANCZOS)
    f = font(58)
    w = 92 + 24 + round(f.getlength("Baby Says")) + 60
    img = Image.new("RGBA", (w, 120), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, w - 1, 119), 60, fill=(255, 255, 255, 245))
    mask = Image.new("L", (92, 92), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, 91, 91), 22, fill=255)
    img.paste(icon, (16, 14), mask)
    d.text((16 + 92 + 22, 62), "Baby Says", font=f, anchor="lm", fill=THEMES[theme][2] + (255,))
    return img


def _put(canvas, img, cx, y):
    canvas.alpha_composite(img, (round(cx - img.width / 2), round(y)))


def tags_for(extra, base, limit=480):
    """Extra tags then the shared ones, deduplicated, inside YouTube's 500 chars."""
    out, used = [], 0
    for t in dict.fromkeys(extra + base):
        if used + len(t) + 1 > limit:
            break
        out.append(t)
        used += len(t) + 1
    return out


def metadata_text(M, key):
    title, lead, hashtags, extra, _ = M.VIDEOS[key]
    return (f"TITLE ({len(title)} {M.TITLE_LABEL})\n{title}\n\nDESCRIPTION\n{lead}\n\n{M.FOOTER}\n\n"
            f"{' '.join(hashtags)}\n\nTAGS\n{', '.join(tags_for(extra, M.BASE_TAGS))}\n")


def thumbnail(lang, spec, wide):
    theme, pill_text, headline, spec = spec
    size = (1280, 720) if wide else (1080, 1920)
    accent = THEMES[theme][2]
    ink = TEXT.get(theme, TEXT_DEFAULT)[0]
    canvas = background(size, theme).convert("RGBA")
    pic = _picture(lang, spec)
    tag = pill(pill_text, 34 if wide else 46, accent, TEXT.get(theme, TEXT_DEFAULT)[2])
    if wide:
        title = rich_text(headline, 96, accent, 660, "left", ink, shadow=theme == "night")
        top = (720 - tag.height - 24 - title.height) / 2
        canvas.alpha_composite(tag, (70, round(top)))
        canvas.alpha_composite(title, (64, round(top + tag.height + 24)))
        phone = _phone(pic, 420, 560).rotate(-5, Image.BICUBIC, expand=True)
        _put(canvas, phone, 1010, (720 - phone.height) / 2)
        brand = _brand(theme).resize((260, 52), Image.LANCZOS)
        canvas.alpha_composite(brand, (70, 720 - 52 - 40))
    else:
        title = rich_text(headline, 132, accent, 1000, "center", ink, shadow=theme == "night")
        _put(canvas, tag, 540, 150)
        _put(canvas, title, 540, 150 + tag.height + 30)
        top = 150 + tag.height + 30 + title.height + 20
        room = 1920 - 170 - top
        if spec[0] == "art" or len(spec) > 5:  # story art, or a cropped game frame: no phone
            card = _card(pic, 940, accent)
            _put(canvas, card, 540, top + (room - card.height) / 2)
        else:
            landscape = pic.width > pic.height
            phone = _phone(pic, 960 if landscape else 700, room - 140)
            phone = phone.rotate(0 if landscape else -4, Image.BICUBIC, expand=True)
            _put(canvas, phone, 540, top + (room - phone.height) / 2)
        _put(canvas, _brand(theme), 540, 1920 - 230)
    return canvas.convert("RGB")


def main(argv):
    if not argv:
        raise SystemExit(__doc__)
    lang, filters = argv[0], argv[1:]
    set_lang(lang)
    C = importlib.import_module(f"promo_copy_{lang}")
    M = importlib.import_module(f"promo_youtube_meta_{lang}")
    names = {"full": C.NAMES["full"], "hook": C.NAMES["hook"], "story": C.NAMES["story"],
             **C.NAMES["games"]}
    out = ROOT / "youtobe videos" / C.FOLDER / "youtube"
    out.mkdir(parents=True, exist_ok=True)
    for key, name in names.items():
        if filters and not any(f in name for f in filters):
            continue
        (out / f"{name}.txt").write_text(metadata_text(M, key), encoding="utf-8")
        thumbnail(lang, M.VIDEOS[key][4], key == "full").save(out / f"{name}.jpg", quality=92,
                                                              optimize=True)
        print("wrote", (out / name).relative_to(ROOT), ".txt/.jpg")


if __name__ == "__main__":
    main(sys.argv[1:])

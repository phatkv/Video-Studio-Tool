"""Drawing kit for the promo videos: palette, easing, backgrounds, phone, text.

Look follows the existing store promos (youtobe videos/intro/*): soft pastel
gradient, twinkling four-point stars, a dark phone, ink headline with the key
words in the scene's accent colour.
"""
import math
import random
from functools import lru_cache

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

from promo_media import APP, ROOT

FONTS = APP / "assets/google_fonts"
INK = (43, 35, 64)
MUTED = (104, 96, 122)
THEMES = {  # gradient from, gradient to, accent
    "pink": ((253, 224, 235), (255, 244, 234), (233, 69, 133)),
    "mint": ((214, 243, 230), (243, 240, 251), (16, 160, 104)),
    "peach": ((255, 235, 208), (253, 228, 238), (236, 112, 30)),
    "lavender": ((230, 226, 252), (252, 232, 241), (122, 88, 228)),
    "blue": ((222, 236, 252), (248, 233, 244), (46, 118, 234)),
    "night": ((24, 20, 48), (62, 36, 78), (255, 200, 87)),
}
# Text colours (headline, subline, text on the accent pill); pastel default.
TEXT = {"night": ((255, 255, 255), (206, 196, 230), (40, 26, 52))}
TEXT_DEFAULT = (INK, MUTED, (255, 255, 255))


def clamp01(x: float) -> float:
    return 0.0 if x < 0 else 1.0 if x > 1 else x


def ease_out_cubic(x: float) -> float:
    return 1 - (1 - clamp01(x)) ** 3


def ease_out_back(x: float, s: float = 1.6) -> float:
    x = clamp01(x) - 1
    return 1 + (s + 1) * x ** 3 + s * x ** 2


# Baloo 2 has no kana, hangul, hanzi, Cyrillic, Bengali or Thai: those languages
# use OFL fonts fetched into build/promo-cache/fonts (from github.com/google/fonts):
# Japanese the rounded M PLUS Rounded 1c; Korean, Chinese, Russian and Bangla the
# variable Noto Sans KR/SC, Nunito and Baloo Da 2, set to the weight that stands
# in for Baloo's; Thai the static Kanit weights.
CJK_FONTS = ROOT / "build/promo-cache/fonts"
JA_WEIGHT = {"ExtraBold": "ExtraBold", "Bold": "Bold", "SemiBold": "Bold",
             "Medium": "Medium", "Regular": "Medium"}
NOTO = {"ko": "NotoSansKR.ttf", "zh": "NotoSansSC.ttf", "ru": "Nunito.ttf", "bn": "BalooDa2.ttf"}
NOTO_WEIGHT = {"ExtraBold": 800, "Bold": 700, "SemiBold": 600, "Medium": 500, "Regular": 400}
LANG = {"code": "vi"}  # set by the entry script before any text is drawn


def set_lang(code: str) -> None:
    LANG["code"] = code


@lru_cache(maxsize=None)
def _font(lang: str, size: int, weight: str) -> ImageFont.FreeTypeFont:
    if lang == "ja":
        return ImageFont.truetype(str(CJK_FONTS / f"MPLUSRounded1c-{JA_WEIGHT[weight]}.ttf"), size)
    if lang == "th":
        return ImageFont.truetype(str(CJK_FONTS / f"Kanit-{weight}.ttf"), size)
    if lang in NOTO:
        f = ImageFont.truetype(str(CJK_FONTS / NOTO[lang]), size)
        f.set_variation_by_axes([NOTO_WEIGHT[weight]])
        return f
    return ImageFont.truetype(str(FONTS / f"Baloo2-{weight}.ttf"), size)


def font(size: int, weight: str = "ExtraBold") -> ImageFont.FreeTypeFont:
    return _font(LANG["code"], size, weight)


def with_alpha(img: Image.Image, a: float) -> Image.Image:
    if a >= 0.999:
        return img
    out = img.copy()
    out.putalpha(out.getchannel("A").point(lambda v: int(v * a)))
    return out


def rounded_mask(size, radius: int) -> Image.Image:
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius, fill=255)
    return m


@lru_cache(maxsize=None)
def background(size, theme: str) -> Image.Image:
    """Diagonal pastel gradient with a few big soft light blobs."""
    w, h = size
    a, b, accent = (np.array(c, np.float32) for c in THEMES[theme])
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    g = (xx / w * 0.55 + yy / h * 0.45)[..., None]
    grain = np.random.default_rng(0).normal(0, 1.4, (h, w, 1)).astype(np.float32)
    img = Image.fromarray(np.clip(a * (1 - g) + b * g + grain, 0, 255).astype(np.uint8), "RGB")
    small = Image.new("RGBA", (w // 8, h // 8), (0, 0, 0, 0))
    d = ImageDraw.Draw(small)
    rnd = random.Random(theme)
    glow = 26 if theme == "night" else 150  # white haze would grey out a dark bg
    for color in ((255, 255, 255, glow), tuple(int(c) for c in accent) + (38,),
                  (255, 255, 255, glow * 4 // 5)):
        r = rnd.uniform(0.18, 0.3) * max(w, h) / 8
        cx, cy = rnd.uniform(0, w / 8), rnd.uniform(0, h / 8)
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=color)
    small = small.filter(ImageFilter.GaussianBlur(max(w, h) / 80))
    img.paste(small.resize(size, Image.BICUBIC), (0, 0), small.resize(size, Image.BICUBIC))
    return img


@lru_cache(maxsize=None)
def star_sprite(r: int, color) -> Image.Image:
    im = Image.new("RGBA", (r * 2 + 4, r * 2 + 4), (0, 0, 0, 0))
    c, k = r + 2, r * 0.22
    pts = [(c, c - r), (c + k, c - k), (c + r, c), (c + k, c + k),
           (c, c + r), (c - k, c + k), (c - r, c), (c - k, c - k)]
    ImageDraw.Draw(im).polygon(pts, fill=color + (255,))
    return im


class Sparkles:
    """Small twinkling stars scattered at the canvas edges, away from the text."""

    def __init__(self, size, theme: str, count: int = 14, seed: int = 7):
        w, h = size
        rnd = random.Random(seed)
        accent = THEMES[theme][2]
        palette = [accent, (255, 196, 60), (90, 190, 140), (120, 150, 240)]
        self.items = []
        for _ in range(count):
            x = rnd.choice([rnd.uniform(0.02, 0.2), rnd.uniform(0.8, 0.98)]) * w
            y = rnd.uniform(0.03, 0.97) * h
            r = rnd.randint(7, 15) * max(w, h) // 1920
            self.items.append((int(x), int(y), star_sprite(r, rnd.choice(palette)),
                               rnd.random(), rnd.uniform(0.5, 1.1)))

    def draw(self, canvas: Image.Image, t: float) -> None:
        for x, y, spr, phase, speed in self.items:
            a = 0.25 + 0.75 * (0.5 + 0.5 * math.sin(2 * math.pi * (t * speed + phase)))
            s = with_alpha(spr, a)
            canvas.paste(s, (x - s.width // 2, y - s.height // 2), s)


@lru_cache(maxsize=None)
def phone_body(screen_size):
    """Dark phone with soft shadow. Returns (image, screen offset, screen mask)."""
    sw, sh = screen_size
    bezel, margin = max(10, round(min(sw, sh) * 0.035)), 70
    r_screen = round(min(sw, sh) * 0.13)
    bw, bh = sw + 2 * bezel, sh + 2 * bezel
    img = Image.new("RGBA", (bw + 2 * margin, bh + 2 * margin), (0, 0, 0, 0))
    shadow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle(
        (margin + 8, margin + 30, margin + bw - 8, margin + bh + 18), r_screen + bezel,
        fill=(70, 30, 90, 95))
    img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(30)))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((margin, margin, margin + bw, margin + bh), r_screen + bezel,
                        fill=(24, 24, 30, 255), outline=(78, 78, 90, 255), width=3)
    return img, (margin + bezel, margin + bezel), rounded_mask((sw, sh), r_screen)

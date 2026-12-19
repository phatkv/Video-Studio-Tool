"""YouTube thumbnail (1280x720) for one family-cartoon episode, drawn over a frame of its own video.

The family is zoomed in and kept on the right; the left holds a sticker-style title (Lilita One, every letter of the
highlighted part in its own colour like the video's opening title, white and dark outlines, a drop shadow, a slight
tilt), a ribbon with the series and episode, a pill with the one-line hook, and the Baby Says pill at its own
proportions. Hearts and sparkles float around the family.
(user: the old band layout was "đơn điệu", the logo was squashed and the text looked scaled.)
"""
import math
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

from promo_graphics import font

W, H = 1280, 720
TITLE_TTF = Path(__file__).resolve().parent / "art/shared/fonts/LilitaOne-Regular.ttf"
RAINBOW = [(255, 92, 150), (255, 150, 46), (255, 196, 30), (46, 190, 120), (54, 156, 240), (150, 104, 240)]
OUTLINE = (58, 38, 92)


def _shadowed(img, blur=10, offset=(0, 10), alpha=120):
    """img with a soft dark shadow under it (canvas grown so nothing is cut)."""
    pad = blur * 3 + max(map(abs, offset))
    out = Image.new("RGBA", (img.width + pad * 2, img.height + pad * 2), (0, 0, 0, 0))
    sh = Image.new("RGBA", img.size, OUTLINE + (0,))
    sh.putalpha(img.getchannel("A").point(lambda a: a * alpha // 255))
    out.alpha_composite(sh, (pad + offset[0], pad + offset[1]))
    out = out.filter(ImageFilter.GaussianBlur(blur))
    out.alpha_composite(img, (pad, pad))
    return out


def _sticker_text(text, size, colors):
    """One line: dark outline, white outline, then each letter filled with colors[i % len] (a 1-tuple: one colour)."""
    f = ImageFont.truetype(str(TITLE_TTF), size)
    s1, s2 = round(size * .13), round(size * .07)
    w, top = round(f.getlength(text)) + 2 * s1 + 8, f.getbbox(text)[1]
    h = f.getbbox(text)[3] - top + 2 * s1 + 8
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    o = (s1 + 4, s1 + 4 - top)
    d.text(o, text, font=f, fill=OUTLINE, stroke_width=s1, stroke_fill=OUTLINE)
    d.text(o, text, font=f, fill="white", stroke_width=s2, stroke_fill="white")
    k = 0
    for i, ch in enumerate(text):
        if ch.strip():
            d.text((o[0] + f.getlength(text[:i]), o[1]), ch, font=f, fill=colors[k % len(colors)])
            k += 1
    return img


def _fit_size(text, max_w, start):
    size = start
    while size > 40 and ImageFont.truetype(str(TITLE_TTF), size).getlength(text) * 1.12 > max_w:
        size -= 4
    return size


def _pill(text, size, fg, bg, heart=False, heart_fill=None):
    f = font(size)
    pad = round(size * .6)
    hw = round(size * 1.1) if heart else 0
    w, h = round(f.getlength(text)) + 2 * pad + hw, round(size * 1.6)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, w - 1, h - 1), h // 2, fill=bg)
    if heart:
        _heart(d, pad + size * .42, h / 2, size * .42, heart_fill or fg)
    d.text((pad + hw, h / 2 + size * .06), text, font=f, fill=fg, anchor="lm")
    return img


def _heart(d, cx, cy, r, fill):
    d.ellipse((cx - r, cy - r * .9, cx, cy + r * .1), fill=fill)
    d.ellipse((cx, cy - r * .9, cx + r, cy + r * .1), fill=fill)
    d.polygon([(cx - r * .97, cy - r * .2), (cx + r * .97, cy - r * .2), (cx, cy + r * 1.05)], fill=fill)


def _sparkle(d, cx, cy, r, fill):
    pts = []
    for i in range(8):
        a = i * math.pi / 4
        rr = r if i % 2 == 0 else r * .3
        pts.append((cx + rr * math.sin(a), cy - rr * math.cos(a)))
    d.polygon(pts, fill=fill)


def make(shot, headline, sub, ribbon, accent, brand, zoom=1.3):
    """shot: the video frame; headline "Hello,\\n[Baby Mia!]" ([] = the colourful part); brand: the Baby Says pill."""
    frame = ImageOps.fit(shot.convert("RGBA"), (W, H), Image.LANCZOS)
    # the family (about x 430..900 of the frame) is enlarged and moved to the right half; the room, blurred, fills the gap
    # zoom: how much the family is enlarged; less when they stand spread wide (Dad kept clear of a toy on the rug)
    z, dx, dy = zoom, 0, round(-150 * (zoom - 1) / .3)
    pic = frame.resize((W, H)).filter(ImageFilter.GaussianBlur(14))
    pic.alpha_composite(frame.resize((round(W * z), round(H * z)), Image.LANCZOS).crop((-dx, -dy, W - dx, H - dy)))
    # a soft light veil on the left so the title reads over the room
    veil = Image.new("L", (W, H), 0)
    vd = ImageDraw.Draw(veil)
    for x in range(620):
        vd.line([(x, 0), (x, H)], fill=int(190 * (1 - x / 620) ** 1.4))
    white = Image.new("RGBA", (W, H), (255, 252, 248, 255))
    white.putalpha(veil)
    pic.alpha_composite(white)

    deco = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dd = ImageDraw.Draw(deco)
    # in the gaps between and above the family (the frame's layout is the same for every opening scene)
    for cx, cy, r, c in [(1215, 70, 26, (255, 210, 60)), (850, 370, 16, (255, 210, 60)), (1245, 330, 13, (255, 255, 255)),
                         (880, 70, 12, (255, 255, 255))]:
        _sparkle(dd, cx, cy, r, c + (255,))
    for cx, cy, r in [(860, 190, 22), (715, 92, 16), (1240, 450, 14)]:
        _heart(dd, cx, cy, r, (255, 105, 160, 255))
    pic.alpha_composite(_shadowed(deco, 4, (0, 3), 70), (-(4 * 3 + 3), -(4 * 3 + 3)))

    # the title block, drawn upright then tilted as one sticker
    plain, colour = re.match(r"^(.*?)\[(.*)\]$", headline.replace("\n", " ")).groups()
    block = Image.new("RGBA", (680, 420), (0, 0, 0, 0))
    l1 = _sticker_text(plain.strip(), _fit_size(plain.strip(), 470, 104), [accent])
    l2 = _sticker_text(colour.strip(), _fit_size(colour.strip(), 560, 140), RAINBOW)
    rib = _pill(ribbon, 30, (255, 255, 255), accent + (255,))
    block.alpha_composite(rib, (14, 0))
    block.alpha_composite(l1, (0, rib.height + 6))
    block.alpha_composite(l2, (0, rib.height + l1.height - 6))
    block = _shadowed(block.crop(block.getbbox()), 12, (0, 12), 110).rotate(4, Image.BICUBIC, expand=True)
    pic.alpha_composite(block, (6, 20))

    hook = _shadowed(_pill(sub, 40, accent + (255,), (255, 255, 255, 250), heart=True, heart_fill=(255, 92, 150)), 8, (0, 6), 80)
    pic.alpha_composite(hook, (40, 20 + block.height - 40))
    b = brand.resize((round(brand.width * 64 / brand.height), 64), Image.LANCZOS)  # its own proportions
    b = _shadowed(b, 8, (0, 5), 70)
    pic.alpha_composite(b, (30, H - b.height - 4))
    return pic.convert("RGB")

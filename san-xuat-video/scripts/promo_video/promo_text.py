"""Text rendering for the promos: highlighted headlines, pills, animated blocks.

Headlines use `[...]` to mark the words drawn in the accent colour, matching
the copy format of scripts/store-marketing/slides-copy.json.
"""
import re

from PIL import Image, ImageDraw, ImageFilter

from promo_graphics import INK, ease_out_cubic, font, with_alpha

PUNCT = ",.?!…:;)"


# Japanese has no spaces: a word holding kana/kanji wraps character by
# character, and no line may start with these (kinsoku).
CJK = re.compile(r"[\u3000-\u9fff\uff00-\uffef]")  # kana, kanji/hanzi; hangul uses spaces
KINSOKU = "、。！？」）ー…っゃゅょぁぃぅぇぉッャュョ・，；：”"


def _tokens(text: str):
    """Yield (word, highlighted, forced_break_before, no_space_before) from `a [b c]\nd`."""
    hl = False
    for line_no, line in enumerate(text.split("\n")):
        first, joined = True, False  # joined: this part continues the previous word
        for part in re.split(r"(\[|\])", line):
            if part == "[":
                hl = True
                continue
            if part == "]":
                hl = False
                continue
            # Only plain spaces break: French keeps "mots\u00a0!" together.
            for i, word in enumerate(w for w in re.split(r"[ \t]+", part) if w):
                cont = joined and i == 0 and part[0] not in " \t"
                pieces = list(word) if CJK.search(word) else [word]
                for k, piece in enumerate(pieces):
                    yield piece, hl, line_no > 0 and first, k > 0 or cont
                    first = False
            joined = bool(part) and part[-1] not in " \t"


def rich_text(text: str, size: int, accent, max_w: int, align: str = "left",
              color=INK, weight: str = "ExtraBold", line_gap: float = 1.08,
              shadow: bool = False) -> Image.Image:
    f = font(size, weight)
    space = f.getlength(" ")
    lines, cur, cur_w = [], [], 0.0
    for word, hl, brk, joined in _tokens(text):
        ww = f.getlength(word)
        # "[vừa học]?" -> no space; "、" never starts a line
        glue = bool(cur) and not brk and (word[0] in PUNCT or word[0] in KINSOKU)
        tight = glue or joined
        if cur and not glue and (brk or cur_w + (0 if tight else space) + ww > max_w):
            lines.append((cur, cur_w))
            cur, cur_w = [], 0.0
        gap = 0 if tight or not cur else space
        cur_w += gap + ww
        cur.append((word, hl, ww, gap))
    if cur:
        lines.append((cur, cur_w))
    lh = round(size * line_gap)
    width = int(max(w for _, w in lines)) + 8
    img = Image.new("RGBA", (width, lh * len(lines) + round(size * 0.35)), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for i, (words, lw) in enumerate(lines):
        x = {"left": 0, "center": (width - lw) / 2, "right": width - lw}[align]
        for word, hl, ww, gap in words:
            x += gap
            d.text((x, i * lh + size * 0.95), word, font=f, anchor="ls",
                   fill=(accent if hl else color) + (255,))
            x += ww
    if shadow:
        sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
        sh.putalpha(img.getchannel("A").point(lambda v: v * 0.55))
        sh = sh.filter(ImageFilter.GaussianBlur(size / 14))
        sh.alpha_composite(img)
        img = sh
    return img


def pill(text: str, size: int, bg, fg=(255, 255, 255)) -> Image.Image:
    f = font(size, "Bold")
    tw = f.getlength(text)
    ph = round(size * 1.6)
    pw = round(tw + size * 1.3)
    img = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, pw - 1, ph - 1), ph // 2, fill=bg + (255,))
    d.text((pw / 2, ph / 2 + size * 0.05), text, font=f, anchor="mm", fill=fg + (255,))
    return img


class TextBlock:
    """Stacked images that rise and fade in one after another.

    items: list of (image, delay seconds, gap above). anchor (x, y) is the
    block's left/centre edge and its vertical centre (valign="center") or top.
    """

    def __init__(self, items, anchor, align: str = "left", valign: str = "center",
                 rise: int = 34, dur: float = 0.45):
        self.items, self.align, self.rise, self.dur = items, align, rise, dur
        total = sum(img.height + gap for img, _, gap in items)
        y = anchor[1] - (total // 2 if valign == "center" else 0)
        self.placed = []
        for img, delay, gap in items:
            y += gap
            x = anchor[0] - (img.width // 2 if align == "center" else 0)
            self.placed.append((img, delay, x, y))
            y += img.height
        self.bottom = y

    def draw(self, canvas: Image.Image, t: float, fade_out_at: float = None) -> None:
        for img, delay, x, y in self.placed:
            p = ease_out_cubic((t - delay) / self.dur)
            if fade_out_at is not None:
                p *= 1 - ease_out_cubic((t - fade_out_at) / 0.3)
            if p <= 0.01:
                continue
            im = with_alpha(img, p)
            canvas.paste(im, (x, int(y + (1 - p) * self.rise)), im)

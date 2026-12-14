"""Cinematic read-along scene (portrait): a story illustration on its own blurred,
darkened backdrop, the tale's header on top, and the English sentence lighting
up word by word in time with the app's narration, Vietnamese line underneath.
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from promo_graphics import ease_out_cubic, font, rounded_mask
from promo_scene_base import SceneBase
from promo_story_assets import sharp_image
from promo_text import TextBlock, rich_text

GOLD = (255, 200, 87)
WHITE = (255, 255, 255)
DIM = (128, 120, 156)
VI_COLOR = (214, 204, 236)
CARD, CARD_TOP, SUB_TOP = 900, 390, 1330
VOICE_AT = 0.3  # narration starts this long into the scene


def _backdrop(img: Image.Image, size) -> Image.Image:
    w, h = size
    s = max(w, h) / img.width
    big = img.resize((round(img.width * s), round(img.height * s)), Image.BICUBIC)
    big = big.crop(((big.width - w) // 2, (big.height - h) // 2,
                    (big.width - w) // 2 + w, (big.height - h) // 2 + h))
    a = np.asarray(big.filter(ImageFilter.GaussianBlur(46)), np.float32) * 0.36
    y = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    shade = 1 - 0.55 * np.clip(1 - y / 0.25, 0, 1) - 0.65 * np.clip((y - 0.62) / 0.38, 0, 1)
    a = a * shade + np.random.default_rng(1).normal(0, 1.4, a.shape[:2] + (1,))
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGB")


def _card_shadow():
    pad = 60
    im = Image.new("RGBA", (CARD + 2 * pad, CARD + 2 * pad), (0, 0, 0, 0))
    ImageDraw.Draw(im).rounded_rectangle((pad, pad + 26, pad + CARD, pad + CARD + 26), 44,
                                         fill=(0, 0, 0, 170))
    return im.filter(ImageFilter.GaussianBlur(30)), pad


class NarratedStoryScene(SceneBase):
    """narration: promo_story_assets.Narration (karaoke) or None with `hook`
    (rich text shown in the subtitle area instead)."""

    def __init__(self, size, image_path, header, narration=None, vi=None, hook=None,
                 dur=None, zoom=(1.0, 1.1), focus=(0.5, 0.5), header_anim=False, sfx=()):
        dur = dur or VOICE_AT + narration.dur + 0.35
        sfx = list(sfx) + ([(VOICE_AT, narration.audio, 1.0)] if narration else [])
        super().__init__(size, dur, "night", sfx)
        w, _ = size
        self.src = sharp_image(image_path)
        self.bg = _backdrop(self.src, size)
        self.zoom, self.focus, self.narration = zoom, focus, narration
        self.shadow, self.shadow_pad = _card_shadow()
        self.mask = rounded_mask((CARD, CARD), 40)
        items = self.headline(header.get("pill"), header.get("title"), header.get("sub"),
                              960, "center", delay=0.0 if header_anim else -5, scale=0.82)
        self.header = TextBlock(items, (w // 2, 215), align="center")
        self.sub_items = []
        if hook:
            self.sub_items.append((rich_text(hook, 66, GOLD, 960, "center", color=WHITE), 0.35, 0))
        if vi:
            self.vi = rich_text(vi, 40, GOLD, 940, "center", color=VI_COLOR, weight="SemiBold",
                                line_gap=1.25)
        self.words = self._layout(narration) if narration else []
        y = self.words[-1][1] + 96 if self.words else SUB_TOP  # under the last English line
        self.sub_block = TextBlock(self.sub_items + ([(self.vi, 0.15, 0)] if vi else []),
                                   (w // 2, y), align="center", valign="top", rise=16)

    def _layout(self, nar):
        f, max_w, lh = font(58), 940, 74
        space = f.getlength(" ")
        lines, cur, cur_w = [], [], 0.0
        for word, s, e in nar.words:
            ww = f.getlength(word)
            if cur and cur_w + space + ww > max_w:
                lines.append((cur, cur_w))
                cur, cur_w = [], 0.0
            cur_w += (space if cur else 0) + ww
            cur.append((word, s, e, ww))
        lines.append((cur, cur_w))
        placed = []
        for i, (words, lw) in enumerate(lines):
            x = (self.size[0] - lw) / 2
            for word, s, e, ww in words:
                placed.append((x, SUB_TOP + i * lh, word, s, e))
                x += ww + space
        return placed

    def _card(self, t):
        k = ease_out_cubic(t / self.dur) * 0.5 + (t / self.dur) * 0.5
        z = self.zoom[0] + (self.zoom[1] - self.zoom[0]) * k
        side = self.src.width / z
        cx = self.src.width * (0.5 + (self.focus[0] - 0.5) * k)
        cy = self.src.height * (0.5 + (self.focus[1] - 0.5) * k)
        cx = min(max(cx, side / 2), self.src.width - side / 2)
        cy = min(max(cy, side / 2), self.src.height - side / 2)
        box = (cx - side / 2, cy - side / 2, cx + side / 2, cy + side / 2)
        return self.src.resize((CARD, CARD), Image.BICUBIC, box=box)

    def frame(self, t):
        img = self.bg.copy()
        x = (self.size[0] - CARD) // 2
        img.paste(self.shadow, (x - self.shadow_pad, CARD_TOP - self.shadow_pad), self.shadow)
        img.paste(self._card(t), (x, CARD_TOP), self.mask)
        self.header.draw(img, t)
        d = ImageDraw.Draw(img)
        tn, f = t - VOICE_AT, font(58)
        # One word lit at a time: the latest one whose start has passed.
        cur = sum(1 for w in self.words if w[3] <= tn) - 1
        if self.words and tn > self.words[-1][4] + 0.15:
            cur = len(self.words)
        for i, (wx, wy, word, s, e) in enumerate(self.words):
            color = WHITE if i < cur else GOLD if i == cur else DIM
            d.text((wx, wy + 58), word, font=f, anchor="ls", fill=color)
        self.sub_block.draw(img, t)
        return img

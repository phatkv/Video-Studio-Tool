"""Typographic scenes: the opening hook question and the closing brand card."""
from PIL import Image, ImageDraw

from promo_graphics import INK, ease_out_back, ease_out_cubic, font, rounded_mask, with_alpha
from promo_media import ICON
from promo_scene_base import SceneBase
from promo_text import TextBlock, pill, rich_text


def _icon(size: int) -> Image.Image:
    im = Image.open(ICON).convert("RGBA").resize((size, size), Image.LANCZOS)
    im.putalpha(rounded_mask((size, size), round(size * 0.23)))
    return im


def _chips(texts, size: int) -> Image.Image:
    chips = [pill(t, size, (255, 255, 255), INK) for t in texts]
    gap = round(size * 0.5)
    w = sum(c.width for c in chips) + gap * (len(chips) - 1)
    row = Image.new("RGBA", (w, chips[0].height), (0, 0, 0, 0))
    x = 0
    for c in chips:
        row.paste(c, (x, 0), c)
        x += c.width + gap
    return row


class _IconTextScene(SceneBase):
    """Centred app icon that pops in, with a TextBlock under it."""

    def frame(self, t):
        img = self.canvas(t)
        p = ease_out_back(t / 0.6, 1.9)
        if p > 0.01:
            s = max(1, round(self.icon.width * (0.4 + 0.6 * p)))
            ic = with_alpha(self.icon.resize((s, s), Image.BILINEAR), ease_out_cubic(t / 0.3))
            img.paste(ic, (self.icon_xy[0] - s // 2, self.icon_xy[1] - s // 2), ic)
        self.text.draw(img, t)
        return img


class HookScene(_IconTextScene):
    """Opening question that names the parent's worry, then the promise."""

    def __init__(self, size, dur, theme, pill_text, title, sub=None, sfx=()):
        super().__init__(size, dur, theme, sfx)
        w, h = size
        scale = 1.25 if self.landscape else 1.15
        items = self.headline(pill_text, title, sub, 1500 if self.landscape else 980,
                              "center", delay=0.35, scale=scale)
        self.icon = _icon(150 if self.landscape else 190)
        self.text = TextBlock(items, (w // 2, h // 2 + 70), align="center")
        self.icon_xy = (w // 2, self.text.placed[0][3] - 30 - self.icon.height // 2)


class EndCardScene(_IconTextScene):
    """Brand close: icon, name, tagline, proof chips and the download line."""

    def __init__(self, size, dur, theme, tagline, chips, cta, sfx=()):
        super().__init__(size, dur, theme, sfx)
        w, h = size
        land = self.landscape
        self.icon = _icon(230 if land else 300)
        f = font(150 if land else 170)
        bw = int(f.getlength("Baby Says")) + 10
        name = Image.new("RGBA", (bw, round(f.size * 1.15)), (0, 0, 0, 0))
        ImageDraw.Draw(name).text((bw / 2, f.size * 0.95), "Baby Says", font=f, anchor="ms",
                                  fill=self.ink)
        items = [
            (name, 0.25, 0),
            (rich_text(tagline, 58 if land else 62, self.accent, 1500 if land else 960,
                       "center", color=self.ink, weight="Bold"), 0.4, 0),
            (_chips(chips, 30 if land else 34), 0.6, 34),
            (pill(cta, 38 if land else 42, self.accent, self.on_accent), 0.8, 40),
        ]
        top = (h - sum(i[0].height + i[2] for i in items) - self.icon.height - 40) // 2
        self.icon_xy = (w // 2, top + self.icon.height // 2)
        self.text = TextBlock(items, (w // 2, top + self.icon.height + 40), align="center",
                              valign="top")

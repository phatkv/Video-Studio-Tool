"""Folk-tale scenes: one illustration with a slow Ken Burns move, a grid of
illustrations popping in, and tilted cards floating beside a phone.
"""
import math

from PIL import Image, ImageDraw, ImageFilter

from promo_graphics import INK, MUTED, ease_out_back, ease_out_cubic, font, rounded_mask, with_alpha
from promo_scene_base import SceneBase
from promo_text import TextBlock


def _framed(img: Image.Image, radius: int, border: int = 12) -> Image.Image:
    """White-bordered rounded card with a soft drop shadow (RGBA)."""
    w, h = img.width + 2 * border, img.height + 2 * border
    pad = 50
    out = Image.new("RGBA", (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    sh = Image.new("RGBA", out.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((pad, pad + 22, pad + w, pad + h + 12), radius,
                                         fill=(80, 40, 90, 90))
    out.alpha_composite(sh.filter(ImageFilter.GaussianBlur(24)))
    ImageDraw.Draw(out).rounded_rectangle((pad, pad, pad + w, pad + h), radius, fill="white")
    out.paste(img, (pad + border, pad + border), rounded_mask(img.size, radius - border // 2))
    return out


def _label(en: str, vi: str, size: int) -> Image.Image:
    f1, f2 = font(size, "ExtraBold"), font(round(size * 0.7), "SemiBold")
    w = int(max(f1.getlength(en), f2.getlength(vi)) + size * 1.4)
    h = round(size * 2.35)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, w - 1, h - 1), round(size * 0.6), fill=(255, 255, 255, 240))
    d.text((w / 2, size * 1.05), en, font=f1, anchor="ms", fill=INK)
    d.text((w / 2, size * 1.95), vi, font=f2, anchor="ms", fill=MUTED)
    return img


class StoryCardScene(SceneBase):
    """story: (image path, English title, Vietnamese title). zoom: (from, to)."""

    def __init__(self, size, dur, theme, story, pill=None, title=None, sub=None,
                 zoom=(1.0, 1.15), focus=(0.5, 0.45), static_text=False, sfx=()):
        super().__init__(size, dur, theme, sfx)
        self.src = Image.open(story[0]).convert("RGB")
        self.zoom, self.focus = zoom, focus
        w, h = size
        delay = -5 if static_text else 0.0
        if self.landscape:
            self.card_size, self.card_center = 760, (1330, h // 2)
            self.text = TextBlock(self.headline(pill, title, sub, 780, delay=delay), (150, h // 2))
        else:
            self.card_size, self.card_center = 940, (w // 2, 1170)
            self.text = TextBlock(self.headline(pill, title, sub, 960, "center", delay=delay),
                                  (w // 2, 380), align="center")
        self.radius = round(self.card_size * 0.07)
        self.label = _label(story[1], story[2], 54 if self.landscape else 60)
        self.frame_tpl = _framed(Image.new("RGB", (self.card_size,) * 2), self.radius)
        self.card_mask = rounded_mask((self.card_size,) * 2, self.radius - 6)

    def _kenburns(self, t):
        k = ease_out_cubic(t / self.dur) * 0.6 + (t / self.dur) * 0.4
        z = self.zoom[0] + (self.zoom[1] - self.zoom[0]) * k
        sw = self.src.width / z
        cx = self.src.width * (0.5 + (self.focus[0] - 0.5) * k)
        cy = self.src.height * (0.5 + (self.focus[1] - 0.5) * k)
        cx = min(max(cx, sw / 2), self.src.width - sw / 2)
        cy = min(max(cy, sw / 2), self.src.height - sw / 2)
        box = (cx - sw / 2, cy - sw / 2, cx + sw / 2, cy + sw / 2)
        return self.src.resize((self.card_size,) * 2, Image.BICUBIC, box=box)

    def frame(self, t):
        img = self.canvas(t)
        rise = int(180 * (1 - ease_out_back(t / 0.6, 1.1)))
        pad = (self.frame_tpl.width - self.card_size) // 2
        x = self.card_center[0] - self.frame_tpl.width // 2
        y = self.card_center[1] - self.frame_tpl.height // 2 + rise
        img.paste(self.frame_tpl, (x, y), self.frame_tpl)
        img.paste(self._kenburns(t), (x + pad, y + pad), self.card_mask)
        la = ease_out_cubic((t - 0.35) / 0.4)
        if la > 0.01:
            lab = with_alpha(self.label, la)
            lx = self.card_center[0] - lab.width // 2
            ly = y + pad + self.card_size - lab.height // 2 + int((1 - la) * 24)
            img.paste(lab, (lx, ly), lab)
        self.text.draw(img, t)
        return img


class MosaicScene(SceneBase):
    """Illustrations popping into a grid, one after another."""

    def __init__(self, size, dur, theme, images, cols, tile, pill=None, title=None,
                 sub=None, sfx=()):
        super().__init__(size, dur, theme, sfx)
        w, h = size
        gap = round(tile * 0.07)
        rows = math.ceil(len(images) / cols)
        gw, gh = cols * tile + (cols - 1) * gap, rows * tile + (rows - 1) * gap
        if self.landscape:
            self.text = TextBlock(self.headline(pill, title, sub, 640), (150, h // 2))
            ox, oy = w - 120 - gw, (h - gh) // 2
        else:
            self.text = TextBlock(self.headline(pill, title, sub, 960, "center"),
                                  (w // 2, 380), align="center")
            ox, oy = (w - gw) // 2, 700
        self.tiles = []
        for i, p in enumerate(images):
            im = Image.open(p).convert("RGB").resize((tile, tile), Image.LANCZOS)
            card = _framed(im, round(tile * 0.1), border=8)
            cx = ox + (i % cols) * (tile + gap) + tile // 2
            cy = oy + (i // cols) * (tile + gap) + tile // 2
            self.tiles.append((card, cx, cy, 0.25 + i * 0.12))

    def frame(self, t):
        img = self.canvas(t)
        for card, cx, cy, delay in self.tiles:
            p = (t - delay) / 0.45
            if p <= 0:
                continue
            s = 0.55 + 0.45 * ease_out_back(p, 1.8)
            c = card if p >= 1 else card.resize(
                (max(1, round(card.width * s)), max(1, round(card.height * s))), Image.BILINEAR)
            c = with_alpha(c, ease_out_cubic(p * 1.6))
            img.paste(c, (cx - c.width // 2, cy - c.height // 2), c)
        self.text.draw(img, t)
        return img


class FloatingCard:
    """Tilted illustration bobbing beside the phone (decor for PhoneScene)."""

    def __init__(self, path, size, angle, rel, delay=0.3):
        im = Image.open(path).convert("RGB").resize((size, size), Image.LANCZOS)
        self.img = _framed(im, round(size * 0.1), border=8).rotate(angle, Image.BICUBIC,
                                                                   expand=True)
        self.rel, self.delay, self.phase = rel, delay, angle * 0.1

    def draw(self, canvas, t, phone_box):
        a = ease_out_cubic((t - self.delay) / 0.5)
        if a <= 0.01:
            return
        bx, by, bw, bh = phone_box
        x = int(bx + bw * self.rel[0] - self.img.width / 2)
        y = int(by + bh * self.rel[1] - self.img.height / 2 + 10 * math.sin(t * 1.6 + self.phase)
                + (1 - a) * 40)
        im = with_alpha(self.img, a)
        canvas.paste(im, (x, y), im)

"""The workhorse scene: real app footage inside a phone, headline beside it.

Landscape: headline left, phone right. Portrait: headline on top (inside the
TikTok/Reels safe area), phone filling the lower two thirds. The phone sits in
the same place in every scene so cuts between features feel steady. A sideways
phone in a portrait frame leaves room below it: a clip with a "zoom" crop shows
that part of its footage there, magnified (Word Walk: the "Find: <word>" bar).
"""
from PIL import Image, ImageDraw, ImageFilter

from promo_graphics import ease_out_back, phone_body, rounded_mask
from promo_media import open_clip
from promo_scene_base import SceneBase
from promo_text import TextBlock

SCREEN_RATIO = 0.46  # width / height of the iPhone capture
ZOOM_W, ZOOM_GAP = 940, 60  # magnified strip under a sideways phone: width, gap above
ZOOM_FADE, ZOOM_BG = 110, (253, 249, 238)  # its right end fades into the bar's own cream


def zoom_card(size):
    """White rounded card with a soft shadow. Returns (image, inner offset, inner mask)."""
    w, h = size
    border, margin, r = 10, 50, min(w, h) // 2
    img = Image.new("RGBA", (w + 2 * (border + margin), h + 2 * (border + margin)), (0, 0, 0, 0))
    box = (margin, margin, margin + w + 2 * border, margin + h + 2 * border)
    shadow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((box[0] + 6, box[1] + 22, box[2] - 6, box[3] + 12),
                                             r + border, fill=(40, 90, 70, 80))
    img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(22)))
    ImageDraw.Draw(img).rounded_rectangle(box, r + border, fill=(255, 255, 255, 255))
    return img, (margin + border, margin + border), rounded_mask(size, r)


def zoom_fade(size):
    """Cream overlay, clear on the left, opaque at the right edge: hides whatever the
    crop cuts through there (a short word leaves part of the progress count in view)."""
    w, h = size
    alpha = Image.linear_gradient("L").rotate(90, expand=True)  # 0 left, 255 right
    alpha = alpha.resize((ZOOM_FADE, h))
    fade = Image.new("RGBA", size, ZOOM_BG + (0,))
    fade.paste(Image.new("RGBA", (ZOOM_FADE, h), ZOOM_BG + (255,)), (w - ZOOM_FADE, 0), alpha)
    return fade


class PhoneScene(SceneBase):
    """clips: list of clip specs (see promo_media.open_clip), played in order."""

    def __init__(self, size, dur, theme, clips, pill=None, title=None, sub=None,
                 sfx=(), decor=(), enter: bool = True, landscape_screen: bool = False):
        if dur is None:  # as long as its footage
            dur = sum(c["dur"] for c in clips)
        super().__init__(size, dur, theme, sfx)
        self.clips, self.decor, self.enter = clips, list(decor), enter
        w, h = size
        if self.landscape:
            sh = 880
            items = self.headline(pill, title, sub, max_w=900)
            self.text = TextBlock(items, (150, h // 2))
            self.phone_center = (1365, h // 2)
        else:
            sh = 1150
            items = self.headline(pill, title, sub, max_w=960, align="center")
            self.text = TextBlock(items, (w // 2, 380), align="center")
            self.phone_center = (w // 2, 640 + sh // 2)
        self.screen = (round(sh * SCREEN_RATIO), sh)
        if landscape_screen and not self.landscape:  # sideways phone (Word Walk)
            self.screen = (980, round(980 * SCREEN_RATIO))
            self.phone_center = (w // 2, 1000)
        self.body, self.screen_off, self.mask = phone_body(self.screen)
        self.card = None
        crop = next((c["zoom"] for c in clips if c.get("zoom")), None)
        if crop and landscape_screen and not self.landscape:
            zsize = (ZOOM_W, round(ZOOM_W * crop[3] / crop[2]))
            self.card, self.card_off, self.card_mask = zoom_card(zsize)
            self.card_fade = zoom_fade(zsize)
            phone_bottom = self.phone_center[1] + self.screen[1] // 2 + self.screen_off[1] - 70
            self.card_xy = (w // 2 - self.card.width // 2,
                            phone_bottom + ZOOM_GAP - self.card_off[1] + 10)
        self.ends, acc = [], 0.0
        for c in clips:
            acc += c["dur"]
            self.ends.append(acc)
        self.reader, self.zoomer, self.idx = None, None, -1

    def open(self):
        self.reader, self.zoomer, self.idx = None, None, -1

    def _screen_frame(self, t):
        """(phone screen frame, magnified frame or None) at scene time t."""
        idx = next((i for i, e in enumerate(self.ends) if t < e), len(self.clips) - 1)
        if idx != self.idx:
            self._close_readers()
            c = self.clips[idx]
            self.reader, self.idx = open_clip(c, self.screen), idx
            if self.card and c.get("zoom"):
                x, y, cw, ch = c["zoom"]
                vf = f"{c['vf'] + ',' if c.get('vf') else ''}crop={cw}:{ch}:{x}:{y}"
                self.zoomer = open_clip(dict(c, vf=vf), self.card_mask.size)
        return self.reader.next(), self.zoomer.next() if self.zoomer else None

    def _close_readers(self):
        for r in (self.reader, self.zoomer):
            if r:
                r.close()
        self.reader, self.zoomer = None, None

    def phone_origin(self, t):
        bx = self.phone_center[0] - self.body.width // 2
        by = self.phone_center[1] - self.body.height // 2
        if self.enter:
            k = 1 - ease_out_back(t / 0.6, 1.2)
            if self.landscape:
                bx += int(260 * k)
            else:
                by += int(320 * k)
        return bx, by

    def frame(self, t):
        img = self.canvas(t)
        bx, by = self.phone_origin(t)
        for d in self.decor:
            d.draw(img, t, (bx, by, self.body.width, self.body.height))
        screen, zoomed = self._screen_frame(t)
        img.paste(self.body, (bx, by), self.body)
        img.paste(screen, (bx + self.screen_off[0], by + self.screen_off[1]), self.mask)
        if zoomed is not None:  # rides in with the phone
            cx, cy = self.card_xy[0], self.card_xy[1] + by - (self.phone_center[1] - self.body.height // 2)
            img.paste(self.card, (cx, cy), self.card)
            zoomed = Image.alpha_composite(zoomed.convert("RGBA"), self.card_fade)
            img.paste(zoomed, (cx + self.card_off[0], cy + self.card_off[1]), self.card_mask)
        self.text.draw(img, t)
        return img

    def close(self):
        self._close_readers()


def clip(src, start, end, speed=1.0, vf="", zoom=None):
    """Footage spec from source in/out points; on-screen length = (end-start)/speed.
    vf: ffmpeg filters applied first (e.g. "transpose=2" for a sideways capture).
    zoom: (x, y, w, h) of the footage, after vf, to magnify under a sideways phone."""
    return {"src": src, "start": start, "dur": (end - start) / speed, "speed": speed, "vf": vf,
            "zoom": zoom}


def still(path, dur):
    return {"still": path, "dur": dur}

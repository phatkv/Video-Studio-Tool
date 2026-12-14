"""The workhorse scene: real app footage inside a phone, headline beside it.

Landscape: headline left, phone right. Portrait: headline on top (inside the
TikTok/Reels safe area), phone filling the lower two thirds. The phone sits in
the same place in every scene so cuts between features feel steady.
"""
from promo_graphics import ease_out_back, phone_body
from promo_media import open_clip
from promo_scene_base import SceneBase
from promo_text import TextBlock

SCREEN_RATIO = 0.46  # width / height of the iPhone capture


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
        self.ends, acc = [], 0.0
        for c in clips:
            acc += c["dur"]
            self.ends.append(acc)
        self.reader, self.idx = None, -1

    def open(self):
        self.reader, self.idx = None, -1

    def _screen_frame(self, t):
        idx = next((i for i, e in enumerate(self.ends) if t < e), len(self.clips) - 1)
        if idx != self.idx:
            if self.reader:
                self.reader.close()
            self.reader, self.idx = open_clip(self.clips[idx], self.screen), idx
        return self.reader.next()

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
        img.paste(self.body, (bx, by), self.body)
        img.paste(self._screen_frame(t), (bx + self.screen_off[0], by + self.screen_off[1]),
                  self.mask)
        self.text.draw(img, t)
        return img

    def close(self):
        if self.reader:
            self.reader.close()
        self.reader = None


def clip(src, start, end, speed=1.0, vf=""):
    """Footage spec from source in/out points; on-screen length = (end-start)/speed.
    vf: ffmpeg filters applied first (e.g. "transpose=2" for a sideways capture)."""
    return {"src": src, "start": start, "dur": (end - start) / speed, "speed": speed, "vf": vf}


def still(path, dur):
    return {"still": path, "dur": dur}

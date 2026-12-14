"""Shared scene plumbing: background + sparkles, headline items, sfx timing.

A scene exposes: dur, sfx [(t, path, gain)], open(), frame(t) -> RGB Image,
close(). The engine calls frame() once per output frame, in order.
"""
from promo_graphics import TEXT, TEXT_DEFAULT, THEMES, Sparkles, background
from promo_text import pill, rich_text

# Headline sizes per orientation: pill, title, sub.
SIZES = {True: (30, 96, 42), False: (36, 100, 48)}


class SceneBase:
    def __init__(self, size, dur: float, theme: str, sfx=()):
        self.size, self.dur, self.theme = size, dur, theme
        self.landscape = size[0] > size[1]
        self.accent = THEMES[theme][2]
        self.ink, self.muted, self.on_accent = TEXT.get(theme, TEXT_DEFAULT)
        self.sfx = list(sfx)
        self.sparkles = Sparkles(size, theme, seed=sum(map(ord, theme)))

    def canvas(self, t: float):
        img = background(self.size, self.theme).copy()
        self.sparkles.draw(img, t)
        return img

    def headline(self, pill_text=None, title=None, sub=None, max_w=900, align="left",
                 delay=0.0, scale=1.0):
        """Items for a TextBlock: pill, highlighted title, muted subline."""
        ps, ts, ss = (round(s * scale) for s in SIZES[self.landscape])
        items = []
        if pill_text:
            items.append((pill(pill_text, ps, self.accent, self.on_accent), delay + 0.02, 0))
        if title:
            items.append((rich_text(title, ts, self.accent, max_w, align, color=self.ink),
                          delay + 0.12, 16 if items else 0))
        if sub:
            items.append((rich_text(sub, ss, self.accent, max_w, align, color=self.muted,
                                    weight="SemiBold", line_gap=1.2),
                          delay + 0.3, 14))
        return items

    def open(self):
        pass

    def close(self):
        pass


def synced(clip_start: float, speed: float, src_t: float, offset: float = 0.0) -> float:
    """Scene time at which source time `src_t` of a clip shows up on screen."""
    return offset + (src_t - clip_start) / speed

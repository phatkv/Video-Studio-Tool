"""Story assets for the narrated cut: sharper illustrations and narration slices.

Illustrations ship at 640 px; they are upscaled 2x with the repo's FSRCNN model
(same one scripts/upscale-2x-common-images.py uses) so a 900 px card stays
crisp. Narration is the app's own pre-rendered Story Time audio, whose json
holds paragraph starts and per-word timings (see generate-app-story-audio.py).
"""
import json
import re
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

from promo_media import APP, FFMPEG, ROOT

CACHE = ROOT / "build/promo-cache"
AUDIO = APP / "audio_hosting/story-audio"
FSRCNN = ROOT / "scripts/.models/FSRCNN_x2.pb"
STORIES_JSON = APP / "tool/content/src/stories.json"


def sharp_image(path: Path) -> Image.Image:
    """2x super-resolved copy of an illustration (cached as PNG)."""
    out = CACHE / "sr" / (path.stem + "@2x.png")
    if not out.exists():
        import cv2  # only this cut needs OpenCV
        sr = cv2.dnn_superres.DnnSuperResImpl_create()
        sr.readModel(str(FSRCNN))
        sr.setModel("fsrcnn", 2)
        bgr = cv2.cvtColor(np.asarray(Image.open(path).convert("RGB")), cv2.COLOR_RGB2BGR)
        img = Image.fromarray(cv2.cvtColor(sr.upsample(bgr), cv2.COLOR_BGR2RGB))
        img = img.filter(ImageFilter.UnsharpMask(radius=1.6, percent=60, threshold=2))
        out.parent.mkdir(parents=True, exist_ok=True)
        img.save(out)
    return Image.open(out).convert("RGB")


def _sentences(text: str):
    # English ends a sentence with ". " ; Japanese with 。 and no space after.
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+|(?<=[。！？])", text.strip()) if s.strip()]


def paragraph_text(story: str, lang: str, para: int) -> str:
    return json.loads(STORIES_JSON.read_text())[story]["paragraphs"][lang][para]


def sentence_text(story: str, lang: str, para: int, sentence: int) -> str:
    return _sentences(paragraph_text(story, lang, para))[sentence]


class Narration:
    """One sentence of a story paragraph: its words with timings and its audio.

    words: [(display word, start s, end s)] relative to the clip start.
    """

    LEAD, TAIL = 0.08, 0.3

    def __init__(self, voice: str, media: str, story: str, lang: str, para: int,
                 sentence: int):
        base = next((AUDIO / voice).glob(f"{media}-*.json"))
        timing = json.loads(base.read_text())
        para_start = timing["starts"][para] / 1000
        tokens = timing["words"][para]
        sents = _sentences(paragraph_text(story, lang, para))
        # The narration timings hold spoken words only: a lone "—" has none.
        skip = sum(len([w for w in re.split(r"\s+|-", s) if re.search(r"\w", w)])
                   for s in sents[:sentence])
        self.text = sents[sentence]
        words, k = [], skip
        for word in self.text.split():
            if not re.search(r"\w", word):  # glue the dash onto the word before
                words[-1] = (f"{words[-1][0]} {word}", *words[-1][1:])
                continue
            parts = len(word.split("-"))
            first, last = tokens[k], tokens[k + parts - 1]
            words.append((word, first[0] / 1000, (last[0] + last[1]) / 1000))
            k += parts
        t0 = para_start + words[0][1] - self.LEAD
        self.dur = words[-1][2] - words[0][1] + self.LEAD + self.TAIL
        self.words = [(w, s - words[0][1] + self.LEAD, e - words[0][1] + self.LEAD)
                      for w, s, e in words]
        self.audio = CACHE / "narration" / f"{media}-p{para}s{sentence}.wav"
        if not self.audio.exists():
            self.audio.parent.mkdir(parents=True, exist_ok=True)
            subprocess.run([FFMPEG, "-v", "error", "-y", "-ss", f"{t0:.3f}", "-t",
                            f"{self.dur:.3f}", "-i", str(base.with_suffix(".mp3")),
                            "-af", "afade=t=out:st={:.3f}:d=0.12".format(self.dur - 0.12),
                            "-ar", "48000", "-ac", "2", str(self.audio)], check=True)

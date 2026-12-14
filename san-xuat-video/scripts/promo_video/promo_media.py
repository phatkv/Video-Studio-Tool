"""Media I/O for the promo videos: streamed footage frames, stills, audio decode.

Footage is decoded by ffmpeg straight to the exact on-screen size, so Python only
ever touches frames it is about to composite.
"""
import os
import shutil
import subprocess
import wave
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]  # san-xuat-video: scripts, build/, youtobe videos/
APP = Path(os.environ.get("BABYS_SAY_APP", "~/Desktop/babys_say")).expanduser()  # the app repo: its assets, screenshots, Flutter tests
FFMPEG = shutil.which("ffmpeg") or "/opt/homebrew/bin/ffmpeg"
FPS = 30
SR = 48000

RAW_GAMES = ROOT / "build/app-preview/en/raw.mov"       # 1320x2868, clean game capture (English only)
_SHOTS = {"vi": "Vietnamese-vi", "en": "English-US-en-US", "ja": "Japanese-ja-JP",
          "ko": "Korean-ko-KR", "zh": "Chinese-Simplified-zh-CN",
          "hi": "Hindi-hi-IN", "fr": "French-fr-FR",
          "ru": "Russian-ru-RU", "id": "Indonesian-id",
          "es": "Spanish-Mexico-es-ES", "pt": "Portuguese-Brazil-pt-BR",
          "th": "Thai-th", "bn": "Bangla-bn-BD"}


def tour(lang):
    """Site tour for a parent of [lang] (record-site-tours.py), 1080x2408."""
    return APP / f"build/site_tours_raw/{lang}.mp4"


def game_shorts(lang):
    """raw.mov + cues.json of record-game-shorts.py for [lang]."""
    return ROOT / f"build/game-shorts/{lang}"


def shots(lang):
    return APP / "screenshot/app-store/iphone" / _SHOTS[lang]


STORIES = APP / "stories_hosting/stories"
VOICE = ROOT / "build/app-preview/voice"
SOUNDS = APP / "assets/sounds"
ICON = APP / "public/icon-512.png"


class Footage:
    """Frames of `src` from `start`, played at `speed`, cover-cropped to `size`.

    Past the end of the source the last frame is held, so a scene never shows a
    blank screen if a cut runs a few frames long.
    """

    def __init__(self, src: Path, start: float, dur: float, size, speed: float = 1.0,
                 pre_vf: str = ""):
        if not Path(src).exists():
            raise FileNotFoundError(src)
        self.size = size
        self.frame_bytes = size[0] * size[1] * 3
        self.last = Image.new("RGB", size, "white")
        w, h = size
        vf = (f"{pre_vf + ',' if pre_vf else ''}setpts=(PTS-STARTPTS)/{speed},fps={FPS},"
              f"scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos,"
              f"crop={w}:{h}")
        self.proc = subprocess.Popen(
            [FFMPEG, "-v", "error", "-ss", f"{start:.3f}", "-t", f"{dur * speed + 0.4:.3f}",
             "-i", str(src), "-an", "-vf", vf, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
            stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)

    def next(self) -> Image.Image:
        buf = self.proc.stdout.read(self.frame_bytes)
        if len(buf) == self.frame_bytes:
            self.last = Image.frombuffer("RGB", self.size, buf)
        return self.last

    def close(self) -> None:
        if self.proc.poll() is None:
            self.proc.kill()
        self.proc.stdout.close()
        self.proc.wait()


class Still:
    """A screenshot shown as if it were footage (same interface as Footage)."""

    def __init__(self, path: Path, size):
        im = Image.open(path).convert("RGB")
        scale = max(size[0] / im.width, size[1] / im.height)
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
        left = (im.width - size[0]) // 2
        self.img = im.crop((left, 0, left + size[0], size[1]))

    def next(self) -> Image.Image:
        return self.img

    def close(self) -> None:
        pass


def open_clip(spec: dict, size):
    """spec: {"src", "start", "dur", "speed"} for footage or {"still", "dur"}."""
    if "still" in spec:
        return Still(spec["still"], size)
    return Footage(spec["src"], spec["start"], spec["dur"], size, spec.get("speed", 1.0),
                   spec.get("vf", ""))


def decode_audio(path: Path) -> np.ndarray:
    raw = subprocess.run([FFMPEG, "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2",
                          "-ar", str(SR), "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def write_wav(samples: np.ndarray, path: Path) -> None:
    pcm = (np.clip(samples, -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())

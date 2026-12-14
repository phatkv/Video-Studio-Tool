#!/usr/bin/env python3
"""Cuts and scores the store app preview (step 2 of 2).

Reads build/app-preview/<lang>/{raw.mov,cues.json} from
scripts/record-app-preview.py and writes, beside them:
  app-store.mp4    886x1920, 30 fps, <=30 s  (App Store "App Preview", 6.9")
  google-play.mp4  1080x2340 + a 2 s logo card (upload to YouTube for Play)
  poster.png       the App Store poster frame

The soundtrack is rebuilt from the cues, because simulator capture has no
audio: the app's own music bed and game sounds (assets/), and each spoken
word in the app's Edge voice. Plan: plans/261212-1020-app-preview-video/.

    python3 scripts/edit-app-preview.py en vi
"""
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
APP = Path(os.environ.get("BABYS_SAY_APP", "~/Desktop/babys_say")).expanduser()  # the app repo: its assets, screenshots, Flutter tests
FFMPEG = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
SR = 48000
W, H = 886, 1920
FONT = APP / "assets/google_fonts/Baloo2-ExtraBold.ttf"
PINK, GOLD = (250, 130, 160), (255, 201, 74)

# The shots, in order: scene cue, seconds kept before its first say/sfx cue
# (None: from the scene cue itself), seconds of recording, playback speed.
SHOTS = [("cards", 0.4, 4.4, 1.1), ("bubble", 0.5, 8.0, 1.3),
         ("paint", 0.45, 6.4, 1.25), ("memory", 0.3, 6.2, 1.25),
         ("reflex", None, 6.0, 1.3), ("home", None, 4.0, 1.0)]
CAPTIONS = {
    "en": {"cards": "Hear every word", "bubble": "Pop the word you hear",
           "paint": "Paint the right color", "memory": "Find the pairs",
           "reflex": "Answer fast", "home": "Learn by playing"},
    "vi": {"cards": "Nghe từng từ", "bubble": "Nghe từ, chọc bóng",
           "paint": "Tô đúng màu", "memory": "Tìm cặp giống nhau",
           "reflex": "Phản xạ thật nhanh", "home": "Vừa chơi vừa học"},
}
TAGLINE = {"en": "Speak, learn & play every day", "vi": "Mỗi ngày học nói qua trò chơi"}
SFX = {"whoosh": ["games/whoosh.wav"], "pop": ["games/pop.wav", "games/sparkle.wav"],
       "splash": ["games/splash.wav", "games/sparkle.wav"], "flip": ["games/flip.wav"],
       "star": ["games/star.wav"], "tick": ["clock_tick.wav"]}
VOICE = "en-US-JennyNeural"


def run(cmd):
    subprocess.run(cmd, check=True, capture_output=True)


def decode(path: Path) -> np.ndarray:
    raw = subprocess.run([FFMPEG, "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2",
                          "-ar", str(SR), "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2)


def plan(cues):
    """[(scene, raw_in, raw_out, out_start)] and the cues placed on the output clock."""
    shots, placed, at = [], [], 0.0
    scenes = [c for c in cues if c["cue"] == "scene"]
    for name, lead, length, speed in SHOTS:
        sc = next(c for c in scenes if c["arg"] == name)
        after = [c for c in cues if c["t"] >= sc["t"] and c["cue"] in ("say", "sfx")]
        a = sc["t"] if lead is None or not after else max(sc["t"], after[0]["t"] - lead)
        b = a + length
        shots.append((name, a, b, at, speed))
        for c in cues:
            if c["cue"] in ("say", "sfx") and a <= c["t"] < b:
                placed.append({**c, "t": at + (c["t"] - a) / speed})
        at += length / speed
    return shots, placed, at


def caption_png(text: str, path: Path) -> None:
    font = ImageFont.truetype(str(FONT), 66)
    box = font.getbbox(text)
    tw, th = box[2] - box[0], box[3] - box[1]
    pw, ph = tw + 88, th + 54
    img = Image.new("RGBA", (pw + 40, ph + 48), (0, 0, 0, 0))
    shadow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((20, 30, 20 + pw, 30 + ph), ph // 2,
                                             fill=(120, 30, 60, 110))
    img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(10)))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((20, 18, 20 + pw, 18 + ph), ph // 2, fill=PINK + (255,),
                        outline=(255, 255, 255, 255), width=6)
    d.text((20 + pw / 2, 18 + ph / 2 - 4), text, font=font, fill="white", anchor="mm")
    img.save(path)


def end_card(lang: str, path: Path) -> None:
    img = Image.new("RGB", (1080, 2340), PINK)
    d = ImageDraw.Draw(img)
    for r, a in ((900, 40), (640, 60)):
        d.ellipse((540 - r, 1050 - r, 540 + r, 1050 + r), fill=tuple(
            min(255, c + a) for c in PINK))
    icon = Image.open(APP / "public/icon-512.png").convert("RGBA").resize((420, 420))
    mask = Image.new("L", icon.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, 420, 420), 96, fill=255)
    img.paste(icon, (330, 760), mask)
    d.text((540, 1330), "Baby Says", font=ImageFont.truetype(str(FONT), 150),
           fill="white", anchor="mm")
    d.text((540, 1470), TAGLINE[lang], font=ImageFont.truetype(str(FONT), 64),
           fill=(70, 20, 40), anchor="mm")
    img.save(path)


def voice(text: str, cache: Path) -> Path:
    f = cache / f"{text.replace('/', '_')}.mp3"
    if not f.exists():
        run([sys.executable, "-m", "edge_tts", "--voice", VOICE, "--rate=-5%",
             "--text", text, "--write-media", str(f)])
    return f


def soundtrack(placed, shots, total, out: Path, cache: Path) -> None:
    n = int((total + 0.1) * SR)
    mix = np.zeros((n, 2), np.float32)
    vox = np.zeros(n, np.float32)

    def put(clip, t, gain, track=mix):
        i = max(0, int(t * SR))
        seg = clip[: n - i] * gain
        if track is vox:
            track[i:i + len(seg)] += np.abs(seg).max(axis=1)
        else:
            track[i:i + len(seg)] += seg

    snd = APP / "assets/sounds"
    for c in placed:
        if c["cue"] == "sfx":
            for k, f in enumerate(SFX.get(c["arg"], [])):
                put(decode(snd / f), c["t"] + 0.03 * k, 0.75 if k == 0 else 0.4)
            if c["arg"] == "tick":
                for k in range(1, 4):
                    put(decode(snd / "clock_tick.wav"), c["t"] + k, 0.6)
        else:
            clip = decode(voice(c["arg"], cache))
            put(clip, c["t"] - 0.1, 1.0)
            put(clip, c["t"] - 0.1, 1.0, vox)
    # A whoosh on every cut, and the win sting as Home lands.
    for name, _, _, at, _ in shots[1:]:
        put(decode(snd / "games/whoosh.wav"), at - 0.12, 0.45)
    put(decode(snd / "stings/win.wav"), shots[-1][3] + 0.2, 0.6)
    music = decode(APP / "assets/audio/phieu-luu-1.mp3")[:n]
    music = np.pad(music, ((0, n - len(music)), (0, 0)))
    # Duck the bed under each word, fade both ends.
    env = np.convolve((vox > 0.02).astype(np.float32), np.ones(SR // 8) / (SR // 8), "same")
    duck = 1 - 0.55 * np.clip(env * 3, 0, 1)
    fade = np.minimum(1, np.minimum(np.arange(n) / (0.3 * SR), (n - np.arange(n)) / (1.2 * SR)))
    mix += music * (0.42 * duck * fade)[:, None]
    # Loud enough to hear on a phone speaker: a soft limiter, not a clip.
    mix *= 1 / max(1e-6, np.percentile(np.abs(mix), 99.5))
    mix = np.tanh(mix * 0.9) * 0.9
    out.write_bytes((mix * 32767).astype("<i2").tobytes())


def edit(lang: str) -> None:
    d = ROOT / "build/app-preview" / lang
    d.mkdir(parents=True, exist_ok=True)
    # The parent's language only changes the captions here (a child learning
    # English always reads the Vietnamese line, see nativeLanguage), so every
    # language is cut from the one take recorded as "en".
    take = ROOT / "build/app-preview/en"
    cues = json.loads((take / "cues.json").read_text())
    shots, placed, total = plan(cues)
    cache = ROOT / "build/app-preview/voice"
    cache.mkdir(parents=True, exist_ok=True)
    pcm = d / "mix.pcm"
    soundtrack(placed, shots, total, pcm, cache)
    inputs = ["-i", str(take / "raw.mov")]
    parts, overlays = [], []
    for k, (name, a, b, at, speed) in enumerate(shots):
        # Each shot lands with a small punch-in that settles in 0.3 s.
        parts.append(
            f"[0:v]trim={a:.3f}:{b:.3f},setpts=(PTS-STARTPTS)/{speed},fps=30,"
            f"scale=w='{W}*(1+0.05*max(0\\,1-t/0.3))':h=-2:eval=frame,"
            f"crop={W}:{H}:(iw-{W})/2:(ih-{H})/2,setsar=1[s{k}]")
        png = d / f"cap-{name}.png"
        caption_png(CAPTIONS[lang][name], png)
        dur = (b - a) / speed
        inputs += ["-loop", "1", "-t", f"{dur:.3f}", "-i", str(png)]
        overlays.append((k + 1, at, dur))
    graph = ";".join(parts) + ";" + "".join(f"[s{k}]" for k in range(len(shots)))
    graph += f"concat=n={len(shots)}:v=1:a=0[v0]"
    last = "v0"
    for k, (idx, at, dur) in enumerate(overlays):
        graph += (f";[{idx}:v]format=rgba,fade=t=in:st=0.15:d=0.25:alpha=1,"
                  f"fade=t=out:st={dur - 0.3:.3f}:d=0.25:alpha=1,setpts=PTS+{at:.3f}/TB[c{k}]"
                  f";[{last}][c{k}]overlay=x=(W-w)/2:y=H*0.115-12*max(0\\,1-(t-{at:.3f})/0.3)"
                  f":eof_action=pass[v{k + 1}]")
        last = f"v{k + 1}"
    store = d / "app-store.mp4"
    run([FFMPEG, "-y", *inputs, "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", str(pcm),
         "-filter_complex", graph, "-map", f"[{last}]", "-map", f"{len(shots) + 1}:a",
         "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-crf", "17",
         "-r", "30", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR),
         "-c:a", "aac", "-b:a", "256k", "-t", f"{min(total, 29.9):.2f}",
         "-movflags", "+faststart", str(store)])
    run([FFMPEG, "-y", "-ss", "1.2", "-i", str(store), "-frames:v", "1", str(d / "poster.png")])
    # Google Play / YouTube: the same cut a little bigger, then a logo card.
    card = d / "end-card.png"
    end_card(lang, card)
    run([FFMPEG, "-y", "-i", str(store), "-loop", "1", "-t", "2.2", "-i", str(card),
         "-f", "lavfi", "-t", "2.2", "-i", f"anullsrc=r={SR}:cl=stereo",
         "-filter_complex",
         "[0:v]scale=1080:2340:force_original_aspect_ratio=decrease,"
         "pad=1080:2340:(ow-iw)/2:(oh-ih)/2:color=0xfa82a0,setsar=1,fps=30[a];"
         "[1:v]fps=30,format=yuv420p,setsar=1,fade=t=in:st=0:d=0.3[b];"
         "[a][0:a][b][2:a]concat=n=2:v=1:a=1[v][au]",
         "-map", "[v]", "-map", "[au]", "-c:v", "libx264", "-pix_fmt", "yuv420p",
         "-crf", "18", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart",
         str(d / "google-play.mp4")])
    pcm.unlink()
    print(f"{lang}: {store} ({min(total, 29.9):.1f} s), google-play.mp4")


def main() -> None:
    for lang in sys.argv[1:] or ["en"]:
        edit(lang)


if __name__ == "__main__":
    main()

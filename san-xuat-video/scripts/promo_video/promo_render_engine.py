"""Renders a list of scenes to an H.264/AAC mp4.

Scenes overlap by a short crossfade; each scene's sfx times are local to it and
are shifted onto the timeline here. The soundtrack is music bed + sfx, mixed in
numpy and loudness-normalised (-14 LUFS, the level social platforms play at).
"""
import subprocess
import tempfile
from pathlib import Path

import numpy as np

from promo_media import FFMPEG, FPS, SR, decode_audio, write_wav

XFADE = 0.2  # seconds of crossfade between consecutive scenes


def timeline(scenes, xfade=XFADE):
    """Start time of each scene and the total length, crossfades included."""
    starts, t = [], 0.0
    xf = round(xfade * FPS) / FPS
    for i, s in enumerate(scenes):
        starts.append(t)
        t += round(s.dur * FPS) / FPS - (xf if i < len(scenes) - 1 else 0)
    return starts, t


def _place(buf, clip, t, gain):
    i = int(t * SR)
    if i >= len(buf) or i < 0:
        return
    n = min(len(clip), len(buf) - i)
    buf[i:i + n] += clip[:n] * gain


def soundtrack(scenes, music, music_gain, out: Path, xfade=XFADE):
    """music: list of audio paths played back to back (1 s crossfade)."""
    starts, total = timeline(scenes, xfade)
    n = int(total * SR) + SR // 10
    bed = np.zeros((0, 2), np.float32)
    for path in music:
        clip = decode_audio(path)
        if len(bed):
            x = min(SR, len(clip), len(bed))
            ramp = np.linspace(0, 1, x, dtype=np.float32)[:, None]
            bed[-x:] = bed[-x:] * (1 - ramp) + clip[:x] * ramp
            clip = clip[x:]
        bed = np.concatenate([bed, clip])
    bed = np.pad(bed, ((0, max(0, n - len(bed))), (0, 0)))[:n]
    env = np.ones(n, np.float32)
    fi, fo = int(0.25 * SR), int(1.6 * SR)
    env[:fi] = np.linspace(0, 1, fi)
    env[-fo:] *= np.linspace(1, 0, fo)
    mix = bed * (env * music_gain)[:, None]
    cache = {}
    for start, s in zip(starts, scenes):
        for t, path, gain in s.sfx:
            if path not in cache:
                cache[path] = decode_audio(path)
            _place(mix, cache[path], start + t, gain)
    peak = float(np.abs(mix).max()) or 1.0
    if peak > 0.95:
        mix *= 0.95 / peak
    write_wav(mix, out)
    return total


def render(scenes, size, out: Path, music, music_gain=0.55, xfade=XFADE):
    out.parent.mkdir(parents=True, exist_ok=True)
    w, h = size
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "mix.wav"
        total = soundtrack(scenes, music, music_gain, wav, xfade)
        enc = subprocess.Popen(
            [FFMPEG, "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
             "-s", f"{w}x{h}", "-r", str(FPS), "-i", "-", "-i", str(wav),
             "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-x264-params", "aq-mode=3",
             "-pix_fmt", "yuv420p", "-profile:v", "high", "-c:a", "aac", "-b:a", "192k",
             "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000",
             "-t", f"{total:.3f}", "-movflags", "+faststart", str(out)],
            stdin=subprocess.PIPE)
        xf = round(xfade * FPS)
        tail = []
        try:
            for i, scene in enumerate(scenes):
                n = round(scene.dur * FPS)
                last = i == len(scenes) - 1
                hold = []
                scene.open()
                try:
                    for f in range(n):
                        arr = np.asarray(scene.frame(f / FPS), dtype=np.uint8)
                        if f < len(tail):
                            a = (f + 1) / (len(tail) + 1)
                            arr = (tail[f] * (1 - a) + arr * a).astype(np.uint8)
                        if not last and f >= n - xf:
                            hold.append(arr.astype(np.float32))
                            continue
                        enc.stdin.write(arr.tobytes())
                finally:
                    scene.close()
                tail = hold
                print(f"  scene {i + 1}/{len(scenes)} done", flush=True)
        finally:
            enc.stdin.close()
            if enc.wait() != 0:
                raise RuntimeError(f"ffmpeg failed encoding {out}")
    return total

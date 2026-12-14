#!/usr/bin/env python3
"""Read every spoken line of a cartoon script (*.cartoon.txt) with Baby Says' own English voices.

    python3 scripts/cartoon/synth-cartoon-voices.py scripts/cartoon/mia-busy-day.cartoon.txt

Voices are the app's (lib/data/tts/tts_voices.dart): a girl speaks with the app's girl voice
en-US-AnaNeural, a woman with en-US-JennyNeural, a man with en-US-GuyNeural, all at the app's
Story Time rate (+0%). Writes build/cartoon/<script>/voices/NNN.mp3 plus manifest.json with each
line's speaker, text, file and word timings (Edge WordBoundary events), which the studio uses to
light up the speech bubble word by word. Lines already read are kept (cache key: voice + text).
"""
import asyncio
import hashlib
import json
import re
import sys
from pathlib import Path

import subprocess

import edge_tts

ROOT = Path(__file__).resolve().parents[2]
VOICE_OF = {"girl": "en-US-AnaNeural", "female": "en-US-JennyNeural", "male": "en-US-GuyNeural"}
# Mia series: characters who would share a voice with Mom or Mia get their own (Grandma older, friend Emma British)
VOICE_OF_NAME = {"Grandma": "en-GB-SoniaNeural", "Emma": "en-GB-MaisieNeural", "Teacher": "en-US-AriaNeural"}
RATE = "+0%"  # kStoryEdgeRate
TAIL = 0.3  # Edge pads ~0.9 s of silence after the last word; keep this much of it
FFMPEG = "/opt/homebrew/bin/ffmpeg"


def trim(file: Path, words) -> None:
    """Cut the clip TAIL seconds after its last word (120 lines x 0.6 s saved = over a minute of dead air)."""
    tmp = file.with_suffix(".tmp.mp3")
    subprocess.run([FFMPEG, "-v", "error", "-y", "-i", str(file), "-t", f"{words[-1]['t1'] + TAIL:.3f}",
                    "-c:a", "libmp3lame", "-b:a", "96k", str(tmp)], check=True)
    tmp.replace(file)


def parse(path: Path):
    """Cast genders from the Characters: line, then every `Name: words [tags]` line in order."""
    cast, lines = {}, []
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        m = re.match(r"^characters?\s*:\s*(.+)$", line, re.I)
        if m:
            for part in m.group(1).split(","):
                g = re.match(r"\s*(.+?)\s*\((\w+)\)", part)
                if g:
                    cast[g.group(1)] = g.group(2).lower()
            continue
        if not line or line.startswith(("#", "(")) or re.match(r"^(title|setting)\s*:", line, re.I):
            continue
        m = re.match(r"^([A-Z][\w ]{0,23}?)\s*:\s*(.+)$", line)
        if m:
            spoken = re.sub(r"\s*\[[^\]]*\]", "", m.group(2)).strip()
            lines.append({"name": m.group(1), "text": spoken})
    return cast, lines


async def read_line(text: str, voice: str, out: Path):
    """Synthesize one line; returns word timings in seconds."""
    words, audio = [], bytearray()
    async for chunk in edge_tts.Communicate(text, voice, rate=RATE, boundary="WordBoundary").stream():
        if chunk["type"] == "audio":
            audio += chunk["data"]
        elif chunk["type"] == "WordBoundary":
            t0 = chunk["offset"] / 1e7
            words.append({"t0": round(t0, 3), "t1": round(t0 + chunk["duration"] / 1e7, 3), "w": chunk["text"]})
    if not audio:
        raise RuntimeError(f"no audio for: {text}")
    out.write_bytes(bytes(audio))
    return words


async def main(script: Path):
    cast, lines = parse(script)
    out_dir = ROOT / "build/cartoon" / script.name.split(".")[0] / "voices"
    out_dir.mkdir(parents=True, exist_ok=True)
    manifest_path = out_dir / "manifest.json"
    old = {e["key"]: e for e in json.loads(manifest_path.read_text())} if manifest_path.exists() else {}
    manifest = []
    for i, ln in enumerate(lines):
        voice = VOICE_OF_NAME.get(ln["name"]) or VOICE_OF.get(cast.get(ln["name"], ""), "")
        if not voice:
            raise SystemExit(f"{ln['name']} has no voice: declare them as (girl), (female) or (male) in Characters:")
        key = hashlib.sha1(f"{voice}|{RATE}|{ln['text']}".encode()).hexdigest()[:12]
        file = out_dir / f"{i:03d}-{key}.mp3"
        entry = old.get(key)
        if entry and (out_dir / entry["file"]).exists() and not entry.get("trimmed"):
            trim(out_dir / entry["file"], entry["words"])
            entry["trimmed"] = True
        if not (entry and (out_dir / entry["file"]).exists()):
            for attempt in range(4):  # Edge drops a request now and then
                try:
                    entry = {"words": await read_line(ln["text"], voice, file), "file": file.name}
                    trim(file, entry["words"])
                    entry["trimmed"] = True
                    break
                except Exception as e:  # noqa: BLE001 - retried, then reported
                    if attempt == 3:
                        raise SystemExit(f"line {i + 1} failed: {e}")
                    await asyncio.sleep(2 + attempt * 3)
            print(f"  read {i + 1:3d}/{len(lines)} {ln['name']}: {ln['text'][:50]}", flush=True)
        manifest.append({"key": key, "name": ln["name"], "voice": voice, "text": ln["text"],
                         "file": entry["file"], "words": entry["words"], "trimmed": True})
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=1))
    used = {e["file"] for e in manifest}
    for old_file in out_dir.glob("*.mp3"):  # lines edited or split away
        if old_file.name not in used:
            old_file.unlink()
    print(f"{len(manifest)} lines -> {manifest_path}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    asyncio.run(main(Path(sys.argv[1]).resolve()))

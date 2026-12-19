#!/usr/bin/env python3
"""Read every spoken line of a cartoon script (*.cartoon.txt) with Baby Says' own English voices.

    python3 scripts/cartoon/synth-cartoon-voices.py scripts/cartoon/mia-busy-day.cartoon.txt

A girl speaks with the app's girl voice en-US-AnaNeural (lib/data/tts/tts_voices.dart); a woman with
en-US-AvaNeural and a man with en-US-AndrewNeural, Edge's newer, more natural voices ("Expressive, Caring" and
"Warm, Authentic"; user: "giọng tự nhiên hơn nữa", they replaced the app's Jenny and Guy), at the app's Story Time
rate (+0%). Writes build/cartoon/<script>/voices/NNN.mp3 plus manifest.json with each
line's speaker, text, file and word timings (Edge WordBoundary events), which the studio uses to
light up the speech bubble word by word. Lines already read are kept (cache key: voice + text).

"@sfx newborn-cry-twice" on the line before a spoken line makes that line a real sound instead of a read voice
(a baby's cry or coo, a dog's bark: user wanted the video "chân thực" and Edge's "Waaah!" sounds fake):
scripts/cartoon/art/<script>/sfx/<name>.mp3, else art/shared/sfx/<name>.mp3 (sources and licences in SOURCES.txt there).
Its words light up evenly over the sound.

Delivery (user: "giọng nhân vật chưa truyền cảm lắm"): a line is read sentence by sentence, each with its own
prosody (rate, pitch, volume) from its end mark, the line's [tags] and a few words, then joined with short breaths:
a question lifts, an exclamation is quicker, brighter and louder, [surprise]/[laugh]/[cheer] lift the pitch, [sad]
and bedtime words slow and soften. Each speaker has a gentle baseline (a parent reads a little slower, as to a baby).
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
VOICE_OF = {"girl": "en-US-AnaNeural", "female": "en-US-AvaNeural", "male": "en-US-AndrewNeural"}
# Mia series: characters who would share a voice with Mom or Mia get their own (Grandma older, friend Emma British)
VOICE_OF_NAME = {"Grandma": "en-US-MichelleNeural", "Emma": "en-GB-MaisieNeural", "Teacher": "en-US-AriaNeural"}
RATE = "+0%"  # kStoryEdgeRate
TAIL = 0.3  # Edge pads ~0.9 s of silence after the last word; keep this much of it
BREATH = 0.22  # pause between two sentences of one line
# speaker baselines (rate %, pitch Hz, volume %): parents talk to a baby a touch slower and warmer
BASE = {"female": (-6, 2, 0), "male": (-4, 1, 0), "girl": (-3, 0, 0),
        "elder": (-12, -9, -2)}  # Grandma: slower, lower, softer (user: the young British voice "chưa chuẩn")
ROLE_OF_NAME = {"Grandma": "elder"}
# line tags -> extra (rate %, pitch Hz, volume %)
EMO = {"surprise": (4, 16, 10), "laugh": (6, 10, 8), "cheer": (8, 14, 14), "jump": (6, 8, 8), "clap": (4, 6, 6),
       "dance": (4, 6, 6), "hug": (-6, 2, -4), "sad": (-14, -10, -12), "scared": (8, 10, -4), "think": (-8, -2, -6),
       "sleep": (-16, -8, -18), "facepalm": (-6, -4, 0)}
SOFT = re.compile(r"\b(sleep\w*|goodnight|night|hush|shh+|sweetie|quiet)\b", re.I)
FFMPEG = "/opt/homebrew/bin/ffmpeg"
FFPROBE = "/opt/homebrew/bin/ffprobe"
ART = Path(__file__).resolve().parent / "art"


def real_sound(episode: str, name: str, text: str, out: Path):
    """Copy art/<episode or shared>/sfx/<name>.mp3 to out; returns word timings spread evenly over it."""
    src = next((p for p in (ART / episode / "sfx" / f"{name}.mp3", ART / "shared" / "sfx" / f"{name}.mp3") if p.exists()), None)
    if not src:
        raise SystemExit(f"@sfx {name}: no {name}.mp3 in art/{episode}/sfx or art/shared/sfx")
    subprocess.run([FFMPEG, "-v", "error", "-y", "-i", str(src), "-c:a", "libmp3lame", "-b:a", "96k", str(out)], check=True)
    dur = float(subprocess.run([FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)],
                               check=True, capture_output=True, text=True).stdout)
    words = [w for w in (re.sub(r"[^\w']", "", t) for t in text.split()) if w] or [text]
    step = dur / len(words)
    return [{"t0": round(i * step, 3), "t1": round((i + 1) * step - .05, 3), "w": w} for i, w in enumerate(words)]


def trim(file: Path, words) -> None:
    """Cut the clip TAIL seconds after its last word (120 lines x 0.6 s saved = over a minute of dead air)."""
    tmp = file.with_suffix(".tmp.mp3")
    subprocess.run([FFMPEG, "-v", "error", "-y", "-i", str(file), "-t", f"{words[-1]['t1'] + TAIL:.3f}",
                    "-c:a", "libmp3lame", "-b:a", "96k", str(tmp)], check=True)
    tmp.replace(file)


def parse(path: Path):
    """Cast genders from the Characters: line, then every `Name: words [tags]` line in order."""
    cast, lines, sfx = {}, [], None
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        m = re.match(r"^@sfx\s+(\S+)", line)
        if m:
            sfx = m.group(1)
            continue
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
            tags = [t.strip().lower() for t in re.findall(r"\[([^\]]*)\]", m.group(2))]
            lines.append({"name": m.group(1), "text": spoken, "sfx": sfx, "tags": tags})
            sfx = None
    return cast, lines


def sentences(text: str):
    """'Look, Mia. This is a ball.' -> ['Look, Mia.', 'This is a ball.']; a babble like 'Ba! Ba!' stays one piece."""
    parts = [p.strip() for p in re.findall(r"[^.!?]+[.!?]*", text) if p.strip()]
    if len(parts) > 1 and all(len(p.split()) == 1 for p in parts):
        return [text]
    return parts or [text]


def prosody(sentence: str, tags, role: str):
    """Edge rate/pitch/volume strings for one sentence."""
    r, p, v = BASE.get(role, (0, 0, 0))
    end = sentence.rstrip()[-1:]
    if end == "?":
        r, p = r - 2, p + 9
    elif end == "!":
        r, p, v = r + 6, p + 6, v + 10
    for t in tags:
        dr, dp, dv = EMO.get(t, (0, 0, 0))
        r, p, v = r + dr, p + dp, v + dv
    if SOFT.search(sentence):
        r, p, v = r - 10, p - 4, v - 12
    clamp = lambda x, lo, hi: max(lo, min(hi, x))
    r, p, v = clamp(r, -30, 25), clamp(p, -20, 25), clamp(v, -40, 30)
    return f"{r:+d}%", f"{p:+d}Hz", f"{v:+d}%"


async def read_piece(text: str, voice: str, rate: str, pitch: str, volume: str, out: Path):
    """Synthesize one sentence; returns word timings in seconds."""
    words, audio = [], bytearray()
    async for chunk in edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, volume=volume, boundary="WordBoundary").stream():
        if chunk["type"] == "audio":
            audio += chunk["data"]
        elif chunk["type"] == "WordBoundary":
            t0 = chunk["offset"] / 1e7
            words.append({"t0": round(t0, 3), "t1": round(t0 + chunk["duration"] / 1e7, 3), "w": chunk["text"]})
    if not audio:
        raise RuntimeError(f"no audio for: {text}")
    out.write_bytes(bytes(audio))
    return words


async def read_line(text: str, voice: str, tags, role: str, out: Path):
    """Read a line sentence by sentence with its own prosody, joined with short breaths; returns word timings."""
    pieces = sentences(text)
    if len(pieces) == 1:
        return await read_piece(text, voice, *prosody(text, tags, role), out)
    words, cuts, files, t = [], [], [], 0.0
    for k, sent in enumerate(pieces):
        f = out.with_name(f"{out.stem}.p{k}.mp3")
        ws = await read_piece(sent, voice, *prosody(sent, tags, role), f)
        if not ws:
            raise RuntimeError(f"no words for: {sent}")
        cut = ws[-1]["t1"] + (TAIL + .05 if k == len(pieces) - 1 else .06)
        words += [{"t0": round(w["t0"] + t, 3), "t1": round(w["t1"] + t, 3), "w": w["w"]} for w in ws]
        t += cut + BREATH
        files.append(f)
        cuts.append(cut)
    ins, graph = [], []
    for k, (f, c) in enumerate(zip(files, cuts)):
        ins += ["-i", str(f)]
        graph.append(f"[{k}:a]atrim=0:{c:.3f},asetpts=PTS-STARTPTS,aresample=24000[a{k}]")
    n = len(files)
    graph.append(f"aevalsrc=0:d={BREATH}:s=24000[g]")
    graph.append(f"[g]asplit={max(1, n - 1)}" + "".join(f"[g{k}]" for k in range(max(1, n - 1))))
    seq = "".join(f"[a{k}]" + (f"[g{k}]" if k < n - 1 else "") for k in range(n))
    graph.append(f"{seq}concat=n={2 * n - 1}:v=0:a=1[o]")
    subprocess.run([FFMPEG, "-v", "error", "-y", *ins, "-filter_complex", ";".join(graph), "-map", "[o]", "-ac", "1",
                    "-c:a", "libmp3lame", "-b:a", "96k", str(out)], check=True)
    for f in files:
        f.unlink()
    return words


async def main(script: Path):
    cast, lines = parse(script)
    out_dir = ROOT / "build/cartoon" / script.name.split(".")[0] / "voices"
    out_dir.mkdir(parents=True, exist_ok=True)
    manifest_path = out_dir / "manifest.json"
    old = {e["key"]: e for e in json.loads(manifest_path.read_text())} if manifest_path.exists() else {}
    manifest = []
    episode = script.name.split(".")[0]
    for i, ln in enumerate(lines):
        if ln["sfx"]:  # a real sound: never cached, so a re-cut clip is picked up
            file = out_dir / f"{i:03d}-sfx-{ln['sfx']}.mp3"
            manifest.append({"key": f"sfx-{ln['sfx']}", "name": ln["name"], "voice": f"real sound {ln['sfx']}",
                             "text": ln["text"], "file": file.name, "words": real_sound(episode, ln["sfx"], ln["text"], file),
                             "trimmed": True})
            continue
        voice = VOICE_OF_NAME.get(ln["name"]) or VOICE_OF.get(cast.get(ln["name"], ""), "")
        if not voice:
            raise SystemExit(f"{ln['name']} has no voice: declare them as (girl), (female) or (male) in Characters:")
        role = ROLE_OF_NAME.get(ln["name"]) or cast.get(ln["name"], "")
        key = hashlib.sha1(f"{voice}|{RATE}|v2|{role}|{','.join(ln['tags'])}|{ln['text']}".encode()).hexdigest()[:12]
        file = out_dir / f"{i:03d}-{key}.mp3"
        entry = old.get(key)
        if entry and (out_dir / entry["file"]).exists() and not entry.get("trimmed"):
            trim(out_dir / entry["file"], entry["words"])
            entry["trimmed"] = True
        if not (entry and (out_dir / entry["file"]).exists()):
            for attempt in range(4):  # Edge drops a request now and then
                try:
                    entry = {"words": await read_line(ln["text"], voice, ln["tags"], role, file), "file": file.name}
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

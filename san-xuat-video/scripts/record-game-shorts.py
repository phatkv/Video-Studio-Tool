#!/usr/bin/env python3
"""Records the footage for the per-game promo shorts on the iPhone simulator.

Runs integration_test/game_shorts_video_test.dart (which plays Picture & Word
Quiz, Guess the Word, Level test, Word Rain and Word Walk, answering right),
records the screen between its `PREVIEW|start` and `PREVIEW|end` lines and
stamps every `PREVIEW|<cue>|<arg>` against the recording clock. Writes
build/game-shorts/<lang>/raw.mov + cues.json for scripts/make-promo-videos.py.

    python3 scripts/record-game-shorts.py vi
"""
import importlib.util
import json
import os
import signal
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP = Path(os.environ.get("BABYS_SAY_APP", "~/Desktop/babys_say")).expanduser()  # the app repo: its assets, screenshots, Flutter tests
FLUTTER = APP / ".fvm/flutter_sdk/bin/flutter"
_spec = importlib.util.spec_from_file_location("rap", ROOT / "scripts/record-app-preview.py")
rap = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(rap)  # udid() and boot(): same simulator setup


def record(dev: str, lang: str) -> None:
    out = ROOT / "build/game-shorts" / lang
    out.mkdir(parents=True, exist_ok=True)
    raw = out / "raw.mov"
    flutter = str(FLUTTER) if FLUTTER.exists() else "flutter"
    drive = subprocess.Popen(
        [flutter, "drive", "--driver", "test_driver/integration_test.dart",
         "--target", "integration_test/game_shorts_video_test.dart", "-d", dev,
         f"--dart-define=PREVIEW_LANG={lang}"],
        cwd=APP, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
    rec, t0, cues = None, 0.0, []
    try:
        with (out / "drive.log").open("w") as log:
            for line in drive.stdout:
                log.write(line)
                if "PREVIEW|" not in line:
                    if "Error" in line or "EXCEPTION" in line:
                        print(line.rstrip())
                    continue
                cue, _, arg = line.strip().split("PREVIEW|", 1)[1].partition("|")
                if cue == "start":
                    rec = subprocess.Popen(
                        ["xcrun", "simctl", "io", dev, "recordVideo", "--codec=h264",
                         "--force", str(raw)], stderr=subprocess.PIPE, text=True)
                    for err in rec.stderr:  # its clock starts when it says so
                        if "Recording started" in err:
                            break
                    t0 = time.monotonic()
                    continue
                now = time.monotonic() - t0
                cues.append({"t": round(now, 3), "cue": cue, "arg": arg})
                print(f"{now:6.2f}  {cue:6} {arg}", flush=True)
                if cue == "end" and rec:
                    time.sleep(0.5)
                    rec.send_signal(signal.SIGINT)
                    rec.wait(timeout=30)
                    rec = None
        drive.wait()
    finally:
        if rec:
            rec.send_signal(signal.SIGINT)
            rec.wait(timeout=30)
        if drive.poll() is None:
            drive.terminate()
    (out / "cues.json").write_text(json.dumps(cues, ensure_ascii=False, indent=1))
    print(f"{lang}: {raw} ({len(cues)} cues)")


def main() -> None:
    dev = rap.udid()
    rap.boot(dev)
    for lang in sys.argv[1:] or ["vi"]:
        record(dev, lang)
    subprocess.run(["xcrun", "simctl", "status_bar", dev, "clear"], check=False)


if __name__ == "__main__":
    main()

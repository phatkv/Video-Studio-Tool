#!/usr/bin/env python3
"""Records the store app preview on the iPhone simulator (step 1 of 2).

Runs integration_test/app_preview_video_test.dart on an iPhone 17 Pro Max
simulator with a clean 9:41 status bar, records the screen between the
test's `PREVIEW|start` and `PREVIEW|end` lines, and stamps every
`PREVIEW|<cue>|<arg>` line against the recording's clock. Writes
build/app-preview/<lang>/raw.mov and cues.json; scripts/edit-app-preview.py
cuts and scores them. Plan: plans/261212-1020-app-preview-video/.

    python3 scripts/record-app-preview.py en vi
"""
import json
import os
import signal
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP = Path(os.environ.get("BABYS_SAY_APP", "~/Desktop/babys_say")).expanduser()  # the app repo: its assets, screenshots, Flutter tests
DEVICE = "iPhone 17 Pro Max"


def udid() -> str:
    out = subprocess.run(["xcrun", "simctl", "list", "devices", "available", "-j"],
                         capture_output=True, text=True, check=True).stdout
    for devs in json.loads(out)["devices"].values():
        for d in devs:
            if d["name"] == DEVICE:
                return d["udid"]
    sys.exit(f"no {DEVICE} simulator")


def boot(dev: str) -> None:
    subprocess.run(["xcrun", "simctl", "boot", dev], capture_output=True)
    subprocess.run(["xcrun", "simctl", "bootstatus", dev, "-b"], check=True,
                   capture_output=True)
    subprocess.run(["open", "-a", "Simulator"], check=False)
    subprocess.run(["xcrun", "simctl", "status_bar", dev, "override", "--time", "9:41",
                    "--dataNetwork", "wifi", "--wifiMode", "active", "--wifiBars", "3",
                    "--cellularMode", "active", "--cellularBars", "4",
                    "--batteryState", "charged", "--batteryLevel", "100"], check=True)


def record(dev: str, lang: str) -> None:
    out = ROOT / "build/app-preview" / lang
    out.mkdir(parents=True, exist_ok=True)
    raw = out / "raw.mov"
    drive = subprocess.Popen(
        ["flutter", "drive", "--driver", "test_driver/integration_test.dart",
         "--target", "integration_test/app_preview_video_test.dart", "-d", dev,
         f"--dart-define=PREVIEW_LANG={lang}"],
        cwd=APP, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
    rec, t0, cues = None, 0.0, []
    log = (out / "drive.log").open("w")
    try:
        for line in drive.stdout:
            log.write(line)
            if "PREVIEW|" not in line:
                if "Error" in line or "EXCEPTION" in line:
                    print(line.rstrip())
                continue
            now = time.monotonic()
            cue, _, arg = line.strip().split("PREVIEW|", 1)[1].partition("|")
            if cue == "start":
                rec = subprocess.Popen(
                    ["xcrun", "simctl", "io", dev, "recordVideo", "--codec=h264",
                     "--force", str(raw)], stderr=subprocess.PIPE, text=True)
                # Its clock starts when it says so, not when it is launched.
                for err in rec.stderr:
                    if "Recording started" in err:
                        break
                t0 = time.monotonic()
                continue
            cues.append({"t": round(now - t0, 3), "cue": cue, "arg": arg})
            print(f"{now - t0:6.2f}  {cue:6} {arg}")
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
    langs = sys.argv[1:] or ["en"]
    dev = udid()
    boot(dev)
    for lang in langs:
        record(dev, lang)
    subprocess.run(["xcrun", "simctl", "status_bar", dev, "clear"], check=False)


if __name__ == "__main__":
    main()

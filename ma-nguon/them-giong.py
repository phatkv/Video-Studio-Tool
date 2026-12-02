#!/usr/bin/env python3
"""Install Piper AI voices into the offline bundle.

Put each voice as two files in the voices/ folder:
    <name>.onnx  and  <name>.onnx.json
then run:  python3 them-giong.py   (Windows: py them-giong.py)

The script writes embed/<name>.onnx.js (the model as base64, so index.html can
load it even when opened straight from disk) and voices/manifest.js (the list
of bundled voices). Run it again after adding or removing voices.
"""
import base64, json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
VOICES = os.path.join(ROOT, "voices")
EMBED = os.path.join(ROOT, "embed")
# Voices trained on non-commercial or unknown-licence data are refused (same rule as the app).
NC_VOICE = re.compile(r"(ryan|lessac|vivos|25hours)", re.I)


def main():
    os.makedirs(VOICES, exist_ok=True)
    os.makedirs(EMBED, exist_ok=True)
    found, skipped = [], []
    for fn in sorted(os.listdir(VOICES)):
        if not fn.lower().endswith(".onnx"):
            continue
        name = fn[:-5]
        cfg_path = os.path.join(VOICES, fn + ".json")
        if NC_VOICE.search(name):
            skipped.append(f"{name}: dữ liệu huấn luyện không cho phép dùng thương mại")
            continue
        if not os.path.exists(cfg_path):
            skipped.append(f"{name}: thiếu file {fn}.json")
            continue
        with open(cfg_path, encoding="utf-8") as f:
            cfg = json.load(f)
        with open(os.path.join(VOICES, fn), "rb") as f:
            data = f.read()
        key = name + ".onnx"
        with open(os.path.join(EMBED, key + ".js"), "w", encoding="ascii") as f:
            f.write("window.__EMBED=window.__EMBED||{};window.__EMBED[" + json.dumps(key) + "]=\"")
            f.write(base64.b64encode(data).decode("ascii"))
            f.write("\";\n")
        espeak = str((cfg.get("espeak") or {}).get("voice") or name).lower()
        found.append({
            "name": name,
            "lang": "vi" if espeak.startswith("vi") else "en",
            "speakers": int(cfg.get("num_speakers") or 1),
            "size": len(data),
            "file": key,
            "cfg": cfg,
        })
        print(f"  + {name}  ({len(data) / 1048576:.0f} MB)")
    # remove embeds of voices that are no longer in voices/
    keep = {v["file"] + ".js" for v in found}
    for fn in os.listdir(EMBED):
        if fn.endswith(".onnx.js") and fn not in keep:
            os.remove(os.path.join(EMBED, fn))
    with open(os.path.join(VOICES, "manifest.js"), "w", encoding="utf-8") as f:
        f.write("/* written by them-giong.py */\nwindow.__VOICES=" + json.dumps(found, ensure_ascii=False) + ";\n")
    for s in skipped:
        print("  - bỏ qua " + s)
    print(f"Xong: {len(found)} giọng có sẵn trong gói. Mở lại index.html để dùng.")


if __name__ == "__main__":
    sys.exit(main())

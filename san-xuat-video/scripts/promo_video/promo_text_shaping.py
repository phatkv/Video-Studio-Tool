"""Complex text shaping (Devanagari, Bengali, Thai marks) for Pillow without installing anything.

Pillow's wheel bundles libraqm and HarfBuzz but dlopens "libfribidi.dylib" at
runtime; without it, Hindi or Bangla conjuncts and Thai marks render as loose glyphs.
OpenCV's wheel (already a dependency of the story cut) ships libfribidi, so a
symlink to it in build/promo-cache/lib plus DYLD_FALLBACK_LIBRARY_PATH turns
Pillow's Raqm layout on. dyld reads that variable only at launch, hence the
re-exec. Only languages that need shaping use it, so other renders keep
Pillow's basic layout and look exactly as before.
"""
import os
import sys
from pathlib import Path

from promo_media import ROOT

NEEDS_SHAPING = {"hi", "bn", "th"}
LIB = ROOT / "build/promo-cache/lib"


def _fribidi_source():
    import cv2  # its wheel carries libfribidi
    hits = sorted((Path(cv2.__file__).parent / ".dylibs").glob("libfribidi*.dylib"))
    if not hits:
        raise SystemExit("libfribidi not found in the OpenCV wheel: Hindi, Bangla and Thai text cannot be shaped")
    return hits[0]


def ensure_shaping(lang: str) -> None:
    """Re-exec this script with Raqm enabled when `lang` needs it."""
    if lang not in NEEDS_SHAPING:
        return
    from PIL import features
    if features.check("raqm"):
        return
    if os.environ.get("PROMO_SHAPING_TRIED"):
        raise SystemExit("Pillow Raqm layout still unavailable: Hindi, Bangla and Thai text cannot be shaped")
    link = LIB / "libfribidi.dylib"
    if not link.exists():
        LIB.mkdir(parents=True, exist_ok=True)
        link.unlink(missing_ok=True)
        link.symlink_to(_fribidi_source())
    env = dict(os.environ, PROMO_SHAPING_TRIED="1",
               DYLD_FALLBACK_LIBRARY_PATH=f"{LIB}:{os.environ.get('DYLD_FALLBACK_LIBRARY_PATH', '')}")
    os.execve(sys.executable, [sys.executable, *sys.argv], env)

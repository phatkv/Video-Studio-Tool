"""Cut the foreground (a dining table and what stands on it) out of a painted background, as a transparent PNG.

The studio draws this layer over the characters (bg.bgFg), so the family sits behind the table: the table hides
their bodies along its real outline, not along a straight line.

    python3 scripts/cartoon/make-foreground-layer.py <name> <bg-file> [<bg-file> ...]
    -> scripts/cartoon/art/<name>/fg/<bg-file>.png  (same size as the background)

<name> is the art folder the background lives in: "shared" for Mia's home and the places every episode reuses
(art/shared/bg -> art/shared/fg), or an episode's own folder for a picture only that episode uses.

GrabCut is told: the top 55% is behind (wall, window, cabinets), the bottom 16% surely in front (the cloth), the rest
undecided. FIXES then corrects it, in order: "cut" drops a box (the floor strip behind the table, the chair on the far
side, which stands behind whoever sits there), "keep" puts GrabCut's own outline back inside a box (a glass or plate
in the cut strip), "add" fills a box (a glass of milk, as white as the cabinets). Last, enclosed holes are filled
(the inside of a pot, the middle of a plate).
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from scipy.ndimage import binary_fill_holes

ART = Path(__file__).resolve().parent / "art"
TOP, SURE = 0.55, 0.84  # behind above TOP; surely in front below SURE (fractions of the height)
# per background: ("cut" | "keep" | "add", x0, y0, x1, y1) in fractions of the picture, applied after GrabCut
FIXES = {
    "bg-kitchen-breakfast": [("cut", 0.2, 0.55, 0.8, 0.725),      # floor and cabinet base behind the table
                             ("cut", 0.0, 0.5, 0.045, 0.66),      # the potted plant at the far left
                             ("cut", 0.905, 0.0, 1.0, 0.63),      # the door frame beside the right chair
                             ("keep", 0.402, 0.64, 0.54, 0.86),   # pancake stack (its plate is on the cloth)
                             ("keep", 0.586, 0.655, 0.66, 0.83),  # orange juice
                             ("keep", 0.69, 0.68, 0.775, 0.87),   # coffee mug
                             ("add", 0.268, 0.665, 0.348, 0.845)],  # the glass of milk, as white as the cabinets
    "bg-kitchen-dinner": [("cut", 0.405, 0.5, 0.59, 0.69),        # the chair on the far side: behind the sitter
                          ("keep", 0.395, 0.64, 0.59, 0.8),       # the chicken in front of it
                          ("add", 0.41, 0.705, 0.58, 0.8)],       # gaps between the drumsticks: the plate is solid
}


def foreground(img):
    """Mask (0/255) of the table and everything on it."""
    h, w = img.shape[:2]
    mask = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    mask[: int(h * TOP)] = cv2.GC_BGD
    mask[int(h * 0.6):] = cv2.GC_PR_FGD
    mask[int(h * SURE):] = cv2.GC_FGD
    bgm, fgm = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(img, mask, None, bgm, fgm, 6, cv2.GC_INIT_WITH_MASK)
    a = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    return cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    name, files = sys.argv[1], sys.argv[2:]
    out = ART / name / "fg"
    out.mkdir(parents=True, exist_ok=True)
    for f in files:
        src = ART / name / "bg" / f"{f}.png"
        img = cv2.imread(str(src))
        if img is None:
            sys.exit(f"cannot read {src}")
        h, w = img.shape[:2]
        grab = foreground(img)
        a = grab.copy()
        for kind, x0, y0, x1, y1 in FIXES.get(f, []):
            box = (slice(int(y0 * h), int(y1 * h)), slice(int(x0 * w), int(x1 * w)))
            a[box] = 255 if kind == "add" else 0 if kind == "cut" else grab[box]
        a = np.where(binary_fill_holes(a > 0), 255, 0).astype(np.uint8)
        a = cv2.GaussianBlur(a, (3, 3), 0)  # a soft edge, no jaggies against the characters
        rgba = cv2.cvtColor(img, cv2.COLOR_BGR2BGRA)
        rgba[..., 3] = a
        cv2.imwrite(str(out / f"{f}.png"), rgba)
        print(f"{f}: {int((a > 127).mean() * 100)}% of the picture in front -> {out / f'{f}.png'}")


if __name__ == "__main__":
    main()

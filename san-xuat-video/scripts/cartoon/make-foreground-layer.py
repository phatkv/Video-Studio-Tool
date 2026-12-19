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

FRONT lists pictures whose layer is one object people are IN, not behind a table (a baby in a bathtub): inside its box,
the light object (white tub, bubbles) and the yellow duck, its biggest connected piece with its outline, holes filled.
That layer is written as <bg-file>-front.png; the build draws it over the cast without seating anyone at it.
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

# per background: (x0, y0, x1, y1) box around the object, then boxes cut out of it (the towel edge, the white skirting
# board beside the tub, which would close a ring and fill the floor between its legs), fractions of the picture
FRONT = {"bg-bathroom-babybath": ((0.28, 0.40, 0.73, 0.735),
                                  [(0.70, 0.38, 0.74, 0.60), (0.27, 0.66, 0.335, 0.74), (0.685, 0.66, 0.74, 0.74)]),
         # the high chair: tray (banana, sippy cup) down to the feet; its backrest stays behind the baby, so the white
         # parts count only from the tray's top edge (0.475) down (user: "em bé chưa ngồi trong ghế ăn dặm giống thực tế")
         "bg-kitchen-highchair": ((0.355, 0.37, 0.645, 0.705), [(0.355, 0.60, 0.397, 0.705), (0.606, 0.60, 0.645, 0.705), (0.355, 0.37, 0.45, 0.398)], 0.475)}  # down to the seat's bottom, the skirting board beside it and the worktop edge behind cut


def front_object(img, box, cuts, light_from=0.0):
    """Mask (0/255) of the light object (and its yellow duck, banana or cup) inside box; light parts only below light_from."""
    h, w = img.shape[:2]
    x0, y0, x1, y1 = int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    light = (hsv[..., 1] < 50) & (hsv[..., 2] > 185)
    light[: int(light_from * h)] = False
    duck = (hsv[..., 0] > 15) & (hsv[..., 0] < 35) & (hsv[..., 1] > 120) & (hsv[..., 2] > 150)
    m = np.zeros((h, w), np.uint8)
    m[y0:y1, x0:x1] = ((light | duck)[y0:y1, x0:x1]).astype(np.uint8)
    for cx0, cy0, cx1, cy1 in cuts:
        m[int(cy0 * h):int(cy1 * h), int(cx0 * w):int(cx1 * w)] = 0
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m)
    if n > 1:  # the object and what stands on it (a cup's lid sits apart from the tray): drop only specks
        big = stats[1:, cv2.CC_STAT_AREA].max() if light_from else 0
        m = (np.isin(lab, [k for k in range(1, n) if stats[k, cv2.CC_STAT_AREA] >= big * .02]) if light_from
             else lab == 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    m = cv2.dilate(m, np.ones((9, 9), np.uint8))  # take the brown outline along
    return np.where(binary_fill_holes(m > 0), 255, 0).astype(np.uint8)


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
        if f in FRONT:
            a = cv2.GaussianBlur(front_object(img, *FRONT[f]), (3, 3), 0)
            rgba = cv2.cvtColor(img, cv2.COLOR_BGR2BGRA)
            rgba[..., 3] = a
            cv2.imwrite(str(out / f"{f}-front.png"), rgba)
            print(f"{f}: object in front -> {out / f'{f}-front.png'}")
            continue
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

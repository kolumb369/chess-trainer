from pathlib import Path
from PIL import Image

dl = Path("/sdcard/Download")
hits = sorted(
    [p for p in dl.rglob("*") if p.is_file() and "pieces-sheet" in p.stem.lower()],
    key=lambda p: p.stat().st_mtime,
    reverse=True
)
assert hits, "Put pieces-sheet.png into Download"
img = Image.open(hits[0]).convert("RGBA")
px = img.load()
w, h = img.size
for y in range(h):
    for x in range(w):
        r, g, b, a = px[x, y]
        if g > 130 and g > r * 1.35 and g > b * 1.35:
            px[x, y] = (0, 0, 0, 0)
rows = [["wK", "wQ", "wR", "wB", "wN", "wP"], ["bK", "bQ", "bR", "bB", "bN", "bP"]]
cw, ch = w / 6, h / 2
for ri in range(2):
    for ci in range(6):
        cell = img.crop((int(ci * cw), int(ri * ch), int((ci + 1) * cw), int((ri + 1) * ch)))
        box = cell.getbbox()
        if box:
            cell = cell.crop(box)
        out = Path("assets/pieces") / f"{rows[ri][ci]}.png"
        cell.thumbnail((192, 192))
        cell.save(out)
        print("Saved:", out)

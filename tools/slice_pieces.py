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
        if g > 115 and g > r * 1.28 and g > b * 1.28:
            px[x, y] = (0, 0, 0, 0)
        elif g > max(r, b) + 12:
            px[x, y] = (r, max(r, b) + 12, b, a)

def find_spans(flags, min_len=20):
    spans, start = [], None
    for i, val in enumerate(flags):
        if val and start is None:
            start = i
        elif not val and start is not None:
            if i - start >= min_len:
                spans.append((start, i))
            start = None
    if start is not None and len(flags) - start >= min_len:
        spans.append((start, len(flags)))
    return spans
row_has = [any(px[x, y][3] > 0 for x in range(w)) for y in range(h)]
r_spans = find_spans(row_has, 40)
assert len(r_spans) == 2, f"Expected 2 rows, got {r_spans}"
names = [["wK", "wQ", "wR", "wB", "wN", "wP"], ["bK", "bQ", "bR", "bB", "bN", "bP"]]
out_dir = Path("assets/pieces")
out_dir.mkdir(parents=True, exist_ok=True)

for ri, (y0, y1) in enumerate(r_spans):
    col_has = [any(px[x, y][3] > 0 for y in range(y0, y1)) for x in range(w)]
    c_spans = find_spans(col_has, 20)
    assert len(c_spans) == 6, f"Row {ri}: expected 6 cols, got {len(c_spans)}"
    for ci, (x0, x1) in enumerate(c_spans):
        piece = img.crop((x0, y0, x1, y1))
        box = piece.getbbox()
        if box:
            piece = piece.crop(box)
        piece.thumbnail((168, 174), Image.LANCZOS)
        canvas = Image.new("RGBA", (192, 192), (0, 0, 0, 0))
        ox = (192 - piece.width) // 2
        oy = 184 - piece.height
        canvas.paste(piece, (ox, oy), piece)
        out = out_dir / f"{names[ri][ci]}.png"
        canvas.save(out)
        print("Saved:", out, piece.size)

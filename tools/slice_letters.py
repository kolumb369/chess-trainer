from pathlib import Path
from PIL import Image

dl = Path("/sdcard/Download")
hits = sorted(
    [p for p in dl.rglob("*") if p.is_file() and "title-letter" in p.stem.lower()
     and p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp")],
    key=lambda p: p.stat().st_mtime,
    reverse=True
)
assert hits, "Put title-letters.png into Download"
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

def find_spans(flags, min_len=16):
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

rows = [["M", "A", "T", "E", "U"], ["S", "C", "H", "I", "N"]]
r_spans = find_spans([any(px[x, y][3] > 0 for x in range(w)) for y in range(h)], 30)
out_dir = Path("assets/font")
out_dir.mkdir(parents=True, exist_ok=True)
for ri in range(2):
    y0, y1 = r_spans[ri] if len(r_spans) == 2 else (int(ri * h / 2), int((ri + 1) * h / 2))
    c_spans = find_spans([any(px[x, y][3] > 0 for y in range(y0, y1)) for x in range(w)], 16)
    for ci in range(5):
        x0, x1 = c_spans[ci] if len(c_spans) == 5 else (int(ci * w / 5), int((ci + 1) * w / 5))
        glyph = img.crop((x0, y0, x1, y1))
        box = glyph.getbbox()
        if box:
            glyph = glyph.crop(box)
        nh = 96
        nw = max(12, int(glyph.width * (nh / max(1, glyph.height))))
        glyph = glyph.resize((nw, nh), Image.LANCZOS)
        glyph.save(out_dir / f"{rows[ri][ci]}.png")
        print("Saved:", out_dir / f"{rows[ri][ci]}.png", glyph.size)

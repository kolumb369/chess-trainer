from pathlib import Path
from PIL import Image

dl = Path("/sdcard/Download")
hits = sorted(
    [p for p in dl.rglob("*") if p.is_file() and "button" in p.stem.lower()
     and p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp")],
    key=lambda p: p.stat().st_mtime,
    reverse=True
)
assert hits, "Put buttons-sheet.png into Download"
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

def find_spans(flags, min_len=24):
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

r_spans = find_spans([any(px[x, y][3] > 0 for x in range(w)) for y in range(h)], 40)
out_names = ["btn-idle.png", "btn-active.png", "btn-act.png", "btn-icon.png"]
out_dir = Path("assets/ui")
out_dir.mkdir(parents=True, exist_ok=True)
for ri, out_name in enumerate(out_names):
    y0, y1 = r_spans[ri] if len(r_spans) == 4 else (int(ri * h / 4), int((ri + 1) * h / 4))
    c_spans = find_spans([any(px[x, y][3] > 0 for y in range(y0, y1)) for x in range(w)], 30)
    x0, x1 = c_spans[0] if c_spans else (0, w // 2)
    cell = img.crop((x0, y0, x1, y1))
    box = cell.getbbox()
    if box:
        cell = cell.crop(box)
    cell.save(out_dir / out_name)
    print("Saved:", out_dir / out_name, cell.size)

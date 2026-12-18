from pathlib import Path
from PIL import Image

dl = Path("/sdcard/Download")
hits = sorted(
    [p for p in dl.rglob("*") if p.is_file() and "emote" in p.stem.lower()
     and p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp")],
    key=lambda p: p.stat().st_mtime,
    reverse=True
)
assert hits, "Put emotes-sheet.png into Download"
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
out_dir = Path("assets/emotes")
idx = 1
for ri in range(2):
    y0, y1 = r_spans[ri] if len(r_spans) == 2 else (int(ri * h / 2), int((ri + 1) * h / 2))
    c_spans = find_spans([any(px[x, y][3] > 0 for y in range(y0, y1)) for x in range(w)], 24)
    for ci in range(4):
        x0, x1 = c_spans[ci] if len(c_spans) == 4 else (int(ci * w / 4), int((ci + 1) * w / 4))
        st = img.crop((x0, y0, x1, y1))
        box = st.getbbox()
        if box:
            st = st.crop(box)
        st.thumbnail((144, 144), Image.LANCZOS)
        canvas = Image.new("RGBA", (160, 160), (0, 0, 0, 0))
        canvas.paste(st, ((160 - st.width) // 2, (160 - st.height) // 2), st)
        out = out_dir / f"e{idx}.png"
        canvas.save(out)
        print("Saved:", out)
        idx += 1

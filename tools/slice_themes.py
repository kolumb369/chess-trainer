import shutil
from pathlib import Path
from PIL import Image

dl = Path("/sdcard/Download")
def latest(stem):
    hits = sorted(
        [p for p in dl.rglob("*") if p.is_file() and stem in p.stem.lower()
         and p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp")],
        key=lambda p: p.stat().st_mtime,
        reverse=True
    )
    assert hits, f"Not found in Download: {stem}"
    return hits[0]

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

names = [["wK", "wQ", "wR", "wB", "wN", "wP"], ["bK", "bQ", "bR", "bB", "bN", "bP"]]
for theme in ["oak", "diamond", "emerald"]:
    dst_b = Path("assets") / f"board-{theme}.png"
    shutil.copy2(latest(f"board-{theme}"), dst_b)
    print("Board:", dst_b)
    img = Image.open(latest(f"pieces-{theme}-sheet")).convert("RGBA")
    px = img.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if g > 115 and g > r * 1.28 and g > b * 1.28:
                px[x, y] = (0, 0, 0, 0)
            elif g > max(r, b) + 12:
                px[x, y] = (r, max(r, b) + 12, b, a)
    r_spans = find_spans([any(px[x, y][3] > 0 for x in range(w)) for y in range(h)], 40)
    out_dir = Path("assets/pieces") / theme
    out_dir.mkdir(parents=True, exist_ok=True)
    for ri in range(2):
        y0, y1 = r_spans[ri] if len(r_spans) == 2 else (int(ri * h / 2), int((ri + 1) * h / 2))
        c_spans = find_spans([any(px[x, y][3] > 0 for y in range(y0, y1)) for x in range(w)], 20)
        for ci in range(6):
            x0, x1 = c_spans[ci] if len(c_spans) == 6 else (int(ci * w / 6), int((ci + 1) * w / 6))
            piece = img.crop((x0, y0, x1, y1))
            box = piece.getbbox()
            if box:
                piece = piece.crop(box)
            piece.thumbnail((170, 174), Image.LANCZOS)
            canvas = Image.new("RGBA", (192, 192), (0, 0, 0, 0))
            canvas.paste(piece, ((192 - piece.width) // 2, 184 - piece.height), piece)
            canvas.save(out_dir / f"{names[ri][ci]}.png")
    print("Pieces ready:", out_dir)

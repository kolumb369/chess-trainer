import json, re
from pathlib import Path
from pypdf import PdfReader

tg = Path("/sdcard/Download/Telegram")
pat = re.compile(r"1\.\s*([a-h][1-8]|[NBRQK][a-h]?[1-8]?x?[a-h][1-8])")
found = []
ALLOW = ("flank", "london", "fischer")
pdfs = [x for x in sorted(tg.glob("*.pdf")) if any(k in x.name.lower() for k in ALLOW)]
for pdf in pdfs:
    reader = PdfReader(str(pdf))
    hits = []
    for i in range(min(40, len(reader.pages))):
        txt = re.sub(r"\s+", " ", (reader.pages[i].extract_text() or ""))
        for m in re.finditer(r"1\.\s*\S+\s+\S+\s+2\.\s*\S+\s+\S+", txt):
            line = m.group(0)[:60]
            if pat.search(line) and line not in hits:
                hits.append(line)
            if len(hits) >= 5:
                break
        if len(hits) >= 5:
            break
    found.append((pdf.stem, len(hits), hits[:2]))
for name, count, sample in found:
    print(f"{name}: {count} lines -> {sample}")

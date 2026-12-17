import json, re
from pathlib import Path
from pypdf import PdfReader

tg = Path("/sdcard/Download/Telegram")
pdfs = sorted(tg.glob("*.pdf"))
books = []
for p in pdfs:
    reader = PdfReader(str(p))
    snippets = []
    for idx in range(min(12, len(reader.pages))):
        txt = re.sub(r"\s+", " ", (reader.pages[idx].extract_text() or "")).strip()
        if len(txt) > 80:
            snippets.append({"page": idx + 1, "text": txt[:360]})
        if len(snippets) >= 5:
            break
    books.append({"title": p.stem, "pages": len(reader.pages), "snippets": snippets})

Path("data/books.json").write_text(json.dumps(books, ensure_ascii=False, indent=2), encoding="utf-8")
print("Books saved:", len(books), [b["title"] for b in books])

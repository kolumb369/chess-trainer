import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

bump = sys.argv[1] if len(sys.argv) > 1 else None
if bump:
    ver = bump.lstrip("v")
    for name in ["index.html", "sw.js", "manifest.json"]:
        p = Path(name)
        if p.exists():
            txt = p.read_text(encoding="utf-8")
            txt = re.sub(r"\?v=\d+", f"?v={ver}", txt)
            txt = re.sub(r"mateus-chess-v\d+", f"mateus-chess-v{ver}", txt)
            p.write_text(txt, encoding="utf-8")

html = Path("index.html").read_text(encoding="utf-8")
refs = [r for r in re.findall(r"(?:src|href)=\"([^\"?]+)", html) if not r.startswith("http")]
missing = [r for r in refs if not Path(r).exists()]
assert not missing, f"Missing files: {missing}"

for jf in ["manifest.json", "data/lessons.json"]:
    if Path(jf).exists():
        json.loads(Path(jf).read_text(encoding="utf-8"))

has_node = shutil.which("node") is not None
for folder, ext in [("js", "*.js"), ("css", "*.css")]:
    for fp in sorted(Path(folder).glob(ext)):
        txt = fp.read_text(encoding="utf-8")
        for a, b in [("{", "}"), ("(", ")")]:
            assert txt.count(a) == txt.count(b), f"Unbalanced {a}{b} in {fp}"
        if has_node and fp.suffix == ".js":
            res = subprocess.run(["node", "--check", str(fp)], capture_output=True, text=True)
            assert res.returncode == 0, f"JS syntax error in {fp}: {res.stderr}"

print(f"CHECK OK ({len(refs)} refs, node={has_node}, bump={bump or 'none'})")

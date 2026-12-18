"""Import Kenneth's published modelling materials. Usage: python scripts/legacy-import.py HUB_CLONE"""
import hashlib
import html
import io
import json
from pathlib import Path
import re
import subprocess
import sys
import tarfile

ROOT = Path(__file__).resolve().parents[1]
REV = "45597c2c4d3031a8ccf720654b3d526905652af5"
BASE = "/modeling-class"
SLUGS = (
    "beginner-pathway", "mathematical-modeling-lecture-programme", "modeling-workshop",
    "python-labs", "model-laboratory", "competition-pathway", "ventilation-case-clinic",
    "frontier-model-studio", "student-research-studio", "classroom-packs/mixing-tank",
    "instructor-resources",
)
DIRECTORIES = tuple(lang + "teaching/" + slug + "/" for lang in ("", "zh/") for slug in SLUGS)
RESOURCES = ("resources/mathematical-modeling-lecture-materials/", "resources/modeling-workshop/")
STATIC = ("_astro/", "directory/directory.css", "images/kenneth-woven-knot.svg",
          "math-shared/storage.js", "favicon.ico", "favicon.svg", "favicon-32x32.png",
          "apple-touch-icon.png")
FILES = DIRECTORIES + RESOURCES + STATIC
if len(sys.argv) != 2:
    raise SystemExit(__doc__)
archive = subprocess.check_output(["git", "-C", sys.argv[1], "archive", "--format=tar", REV,
                                   "--", *["public/" + k for k in FILES]])
with tarfile.open(fileobj=io.BytesIO(archive)) as tar:
    files = {m.name.removeprefix("public/"): tar.extractfile(m).read() for m in tar if m.isfile()}
pages = sorted(p for p in files if p.endswith("/index.html") and p.startswith(DIRECTORIES))
resources = sorted(p for p in files if p.startswith(RESOURCES))
assert len(pages) == 92 and len(resources) == 139
assert all(p.startswith("zh/") or "zh/" + p in pages for p in pages)
assert all(p.endswith((".pdf", ".png", ".mjs", ".zip", ".csv", ".py", ".txt", ".ipynb", ".json"))
           for p in resources)

def write(key, data):
    path = ROOT / key
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data if isinstance(data, bytes) else data.encode("utf-8"))

def jdump(data):
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"

def resource_index(path):
    # Update the two URL indexes and the workshop's integrity record. Keep each
    # original document, notebook, script and data file byte-for-byte identical.
    if path.endswith(("/managed-assets.json", "/source-map.json")):
        return files[path].replace(b'"/resources/', b'"/modeling-class/resources/')
    if path == "resources/modeling-workshop/manifest.json":
        record = json.loads(files[path])
        item = next(x for x in record["assets"] if x["file"] == "source-map.json")
        index = resource_index("resources/modeling-workshop/source-map.json")
        item.update(bytes=len(index), sha256=hashlib.sha256(index).hexdigest())
        return jdump(record).encode()
    return files[path]

def name(lang, slug):
    raw = files[lang + "teaching/" + slug + "/index.html"].decode()
    return html.unescape(re.search(r"<title>(.*?) — Kenneth Cheng</title>", raw)[1])

def adapt(path):
    original = files[path]
    if path.startswith(RESOURCES):
        return resource_index(path)
    if not path.endswith((".js", ".css", ".html")):
        return original
    s = original.decode()
    if path.endswith(".html"):
        # Preserve cross-site links (for example, research-blog and junior-math).
        for prefix in DIRECTORIES + STATIC:
            s = re.sub(r'(?<![\w/-])/' + re.escape(prefix), BASE + "/legacy/" + prefix, s)
            s = s.replace("https://skckenneth.github.io/" + prefix,
                          "https://skckenneth.github.io" + BASE + "/legacy/" + prefix)
        s = s.replace('href="/#modelling"', 'href="/modeling-class/"')
        s = s.replace('href="/zh/#modelling"', 'href="/modeling-class/"')
        title = "返回建模班 · Modelling class" if path.startswith("zh/") else "Modelling class · 返回建模班"
        label = "舊版教材 · Archive" if path.startswith("zh/") else "Archive · 舊版教材"
        nav = ('<div class="mc-archive" data-pagefind-ignore>'
               '<a href="/modeling-class/">← ' + title + '</a><span>' + label + '</span></div>')
        s = s.replace("</head>", '<link rel="stylesheet" href="/modeling-class/legacy/archive.css"></head>', 1)
        s = s.replace("</header>", "</header>" + nav, 1)
        assert 'class="mc-archive"' in s
    if path.endswith(".css"):
        s = s.replace("/_astro/", BASE + "/legacy/_astro/")
    if path.startswith("_astro/workshop-client."):
        s = s.replace('"_astro/', '"modeling-class/legacy/_astro/')
        lang = "$" + "{n?" + chr(96) + "/zh"
        s = s.replace(lang, BASE + "/legacy" + lang)
        assert s.count(BASE + "/legacy" + lang) == 3
    if path.startswith("_astro/ClassroomPackPage.") and path.endswith(".js"):
        s = s.replace('e==="mixing-tank"?"":', 'e==="mixing-tank"?"/modeling-class/legacy":')
        s = s.replace("/teaching/modeling-workshop/mixing-tank/", BASE + "/legacy/teaching/modeling-workshop/mixing-tank/")
    for prefix in RESOURCES:
        s = s.replace("/" + prefix, BASE + "/" + prefix)
    return s.encode()

items = [{"id": slug.split("/")[-1], "zh": name("zh/", slug), "en": name("", slug),
          "zhPath": "legacy/zh/teaching/" + slug + "/", "enPath": "legacy/teaching/" + slug + "/"}
         for slug in SLUGS]
write("src/data/legacy.json", jdump(items))
entries = []
for p in sorted(files):
    target = p if p.startswith(RESOURCES) else "legacy/" + p
    payload = adapt(p)
    write("public/" + target, payload)
    entries.append({"path": target, "bytes": len(payload), "sha256": hashlib.sha256(payload).hexdigest()})
    if payload != files[p]:
        entries[-1]["sourceSha256"] = hashlib.sha256(files[p]).hexdigest()
write("public/legacy/archive.css", """
.mc-archive {
  font: 500 .92rem/1.45 system-ui, sans-serif;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: .4rem 1rem;
  flex-wrap: wrap;
  padding: .62rem max(5vw, 1rem);
  color: #4d4144;
  border-bottom: 1px solid #d9ccc7;
  background: #fff8ef;
}
.mc-archive a { color: #7a1e3a; text-underline-offset: .2em; font-weight: 650; }
.mc-archive a:hover { text-decoration: underline; }
@media print { .mc-archive { display: none; } }
""".lstrip())
css = (ROOT / "public/legacy/archive.css").read_bytes()
entries.append({"path": "legacy/archive.css", "bytes": len(css), "sha256": hashlib.sha256(css).hexdigest()})
write("docs/migration-manifest.json", jdump({
    "source": "https://github.com/skcKenneth/skcKenneth.github.io/tree/" + REV + "/public/",
    "pages": len(pages), "assets": len(resources), "entries": entries,
    "redirects": {"/" + p[:-10]: (BASE + "/" if p[:-10] in ("teaching/modeling-workshop/", "zh/teaching/modeling-workshop/") else BASE + "/legacy/" + p[:-10]) for p in pages},
}))
print(f"Imported {len(pages)} pages, {len(resources)} resources and {len(items)} bilingual entries.")


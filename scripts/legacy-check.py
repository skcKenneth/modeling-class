"""Offline integrity gate and optional live checks for the bilingual archive."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import html
import json
from pathlib import Path
import re
import time
from urllib.parse import unquote, urljoin, urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://skckenneth.github.io"
BASE = "/modeling-class/"
ap = argparse.ArgumentParser(description=__doc__)
ap.add_argument("--tree", type=Path, default=ROOT / "public", help="course public/ or dist/")
ap.add_argument("--hub", type=Path, help="optional isolated hub public/ or dist/")
ap.add_argument("--live", action="store_true", help="verify the course deployment before hub cutover")
ap.add_argument("--live-hub", action="store_true", help="verify the hub after cutover")
args = ap.parse_args()
manifest = json.loads((ROOT / "docs/migration-manifest.json").read_bytes())
records = {d["path"]: d for d in manifest["entries"]}
original_paths = set(records)
# Course-only additions have their own pinned inventory. The hub still serves
# the original downloads and the historical migration manifest stays intact.
supplements = json.loads((ROOT / "scripts/workshop-supplements.json").read_bytes())
for item in supplements:
    if item["path"] in records:
        raise ValueError("Supplement would replace an archive entry: " + item["path"])
    records[item["path"]] = item
routes = manifest["redirects"]
tree = args.tree.resolve()
links = 0

def need(condition, why):
    if not condition:
        raise ValueError(why)

def sha(data):
    return hashlib.sha256(data).hexdigest()

def local_link(page, raw):
    global links
    parsed = urlsplit(urljoin(ORIGIN + BASE + page, html.unescape(raw)))
    if parsed.hostname != "skckenneth.github.io":
        return
    url = unquote(parsed.path)
    need(not url.startswith(("/resources/", "/_astro/", "/math-shared/")), (page, url))
    need(url not in routes, (page, "points to retired hub page", url))
    if not url.startswith(BASE) or url == BASE:
        return
    key = url.removeprefix(BASE) + ("index.html" if url.endswith("/") else "")
    need(key in records, (page, "unknown course asset", url))
    links += 1

def scan_page(page, text):
    old = "/" + page.removeprefix("legacy/").removesuffix("index.html")
    archive = BASE + page.removesuffix("index.html")
    landing = old in ("/teaching/modeling-workshop/", "/zh/teaching/modeling-workshop/")
    need(routes.get(old) == (BASE if landing else archive), old)
    canonical = ORIGIN + archive
    need('<link rel="canonical" href="' + canonical + '"' in text, old)
    need('class="mc-archive" data-pagefind-ignore><a href="/modeling-class/"' in text, old)
    other = old[3:] if old.startswith("/zh/") else "/zh" + old
    need('href="' + BASE + 'legacy' + other + '"' in text, (old, "missing language switch"))
    for raw in re.findall(r'''(?:\s(?:href|src|poster|action|data-src|data-href|data-pdf)=["'])([^"']+)["']''', text):
        if not raw.startswith(("#", "data:", "mailto:", "tel:", "blob:")):
            local_link(page, raw)

def validate_records(folder, rows):
    for row in rows:
        key = "resources/" + folder + "/" + row["file"]
        need(records[key]["bytes"] == row["bytes"] and records[key]["sha256"] == row["sha256"], key)

def test_stub(old, text):
    new = routes[old]
    need('href="' + new + '" id="go"' in text and 'src="/move.js"' in text, old)
    need('rel="canonical" href="' + ORIGIN + new + '"' in text, old)

def hub_check(read):
    for lang in ("", "zh/"):
        home = read("/" + lang)
        need('<a class="kc-entry" href="/modeling-class/">' in home, lang + "hub card")
        for path in ("", "search/"):
            nav = (read("/" + lang + path) if path else home).split('id="primary-nav"', 1)[1].split('</nav>', 1)[0]
            need('href="/modeling-class/"' in nav and '#modelling' not in nav, lang + path + "hub nav")
        rows = json.loads(read("/" + lang + "teaching/math/map.json"))
        dest = {r[2][0] for r in rows if r[3] == "workshop"}
        need(len(dest) == 6 and dest.issubset(set(routes.values())), lang + "workshop links")
    need('modeling:"/modeling-class/"' in read("/move.js"), "audience routing")

def fetch(url):
    need(url.startswith("/") and not url.startswith("//"), url)
    for attempt in range(3):
        try:
            req = Request(ORIGIN + url, headers={"User-Agent": "KennethModellingClass/1.0",
                                                 "Cache-Control": "no-cache"})
            with urlopen(req, timeout=30) as response:
                need(response.status == 200 and response.url == req.full_url, url)
                return response.read()
        except OSError:
            if attempt == 2:
                raise
            time.sleep(1 + attempt)

def course_probe(key):
    url = BASE + key.removesuffix("index.html")
    need(sha(fetch(url)) == records[key]["sha256"], "Published checksum differs: " + url)

def hub_probe(url):
    test_stub(url, fetch(url).decode())

def parallel(fn, targets):
    with ThreadPoolExecutor(max_workers=6) as pool:
        for total, _ in enumerate(pool.map(fn, targets), 1):
            if total % 50 == 0 or total == len(targets):
                print(f"{fn.__name__}: {total}/{len(targets)}", flush=True)

need(len(routes) == 92, "Expected 46 pages per language")
actual = {p.relative_to(tree).as_posix() for root in ("legacy", "resources")
          for p in (tree / root).rglob("*") if p.is_file()}
need(set(records) == actual, "Unexpected or missing archive paths: " + str(set(records) ^ actual))
for key, record in records.items():
    path = tree / key
    need(path.resolve().is_relative_to(tree) and not path.is_symlink(), key)
    data = path.read_bytes()
    need(len(data) == record["bytes"] and sha(data) == record["sha256"], key)
    if key.endswith((".html", ".js", ".css", ".py", ".mjs", ".json", ".txt", ".ipynb", ".csv")):
        text = data.decode()
        need(not re.search(r'-----BEGIN (?:RSA |OPENSSH )?PRIVATE KEY|github_pat_[a-zA-Z0-9_]{40}|gh[pousr]_[0-9A-Za-z]{32}|sk-proj-[a-zA-Z0-9_-]{30}|[a-zA-Z]:[\\/]+Users[\\/]+', text), key)
        if key.endswith(".html"):
            scan_page(key, text)
        elif key.endswith(".css"):
            for raw in re.findall(r'''url\(["']?([^)"']+)''', text):
                local_link(key, raw)
        elif key.endswith(".js"):
            for raw in re.findall(r'''["'\x60](\./[\w.-]+\.js)["'\x60]''', text):
                local_link(key, raw)
        elif key.endswith(("/managed-assets.json", "/source-map.json")):
            for raw in re.findall(r'"((?:/modeling-class)?/resources/[^"]+)"', text):
                local_link(key, raw)
lecture = "mathematical-modeling-lecture-materials"
workshop = "modeling-workshop"
book = json.loads((tree / "resources" / lecture / "manifest.json").read_bytes())
lab = json.loads((tree / "resources" / workshop / "manifest.json").read_bytes())
need(len(book["units"]) == 27 and len(lab["slugs"]) == 6, "Missing units")
for unit in book["units"]:
    need(len(unit["documents"]) == 3, unit["id"])
    validate_records(lecture, unit["documents"].values())
    need(f"/teaching/mathematical-modeling-lecture-programme/{unit['id']}/" in routes, unit["id"])
for slug in lab["slugs"]:
    need(f"/teaching/modeling-workshop/{slug}/" in routes, slug)
validate_records(lecture, book["collections"] + book["datasets"])
validate_records(workshop, lab["assets"])
print(f"Archive OK. {len(original_paths)} files, {len(routes)} pages, {links} links, 27 units, 6 workshops. "
      f"Verified {len(supplements)} course supplements.")
if args.hub:
    def read_hub(path):
        return (args.hub / path[1:] / ("index.html" if path.endswith("/") else "")).read_text("utf8")
    hub_check(read_hub)
    for route in routes:
        test_stub(route, read_hub(route))
    for key, record in records.items():
        if key in original_paths and key.startswith("resources/"):
            need(sha((args.hub / key).read_bytes()) == record.get("sourceSha256", record["sha256"]), key)
    print("Local hub OK. Both languages, all old page routes and 139 original downloads.")
if args.live:
    need(b"<title" in fetch(BASE), "Course home")
    need(b"<urlset" in fetch(BASE + "sitemap.xml"), "Course sitemap")
    parallel(course_probe, records)
if args.live_hub:
    hub_check(lambda x: fetch(x).decode())
    parallel(hub_probe, routes)
    for key, record in records.items():
        if key.startswith("resources/") and key.endswith(("worker.mjs", "student-datasets.zip", "lecture-01-notes-en.pdf")):
            need(sha(fetch("/" + key)) == record.get("sourceSha256", record["sha256"]), key)
    print("Live hub OK. Two entries, activity resolver, 92 stubs and sample direct downloads.")


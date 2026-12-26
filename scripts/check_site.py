#!/usr/bin/env python3
"""Validate the generated site without third-party Python packages or network."""
import json
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

BASE = "/stablecoin-reference/"
ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else "_site").resolve()

class Document(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.links, self.ids, self.inline = [], set(), []
        self.titles, self.descriptions = 0, 0
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "title":
            self.titles += 1
        if tag == "meta" and values.get("name") == "description":
            self.descriptions += 1
        if values.get("id"):
            self.ids.add(values["id"])
        for key in ("href", "src"):
            if values.get(key):
                self.links.append(values[key])
        if tag == "script" and not values.get("src") and values.get("type") != "application/ld+json":
            self.inline.append("inline executable script")
        if any(key.lower().startswith("on") for key in values):
            self.inline.append("inline event handler")

docs = {p: Document(p) for p in ROOT.rglob("*.html")}
errors = []
count = 0

def check(url, current):
    global count
    parsed = urlsplit(url)
    if parsed.scheme or parsed.netloc:
        if parsed.netloc != "pm430.github.io":
            return
        if not parsed.path.startswith(BASE):
            errors.append(f"{current}: same-host URL escapes baseurl {url}")
            return
    path = unquote(parsed.path)
    if path.startswith(BASE):
        target = ROOT / path[len(BASE):]
    elif path.startswith("/"):
        errors.append(f"{current}: wrong baseurl {url}")
        return
    elif path:
        target = current.parent / path
    else:
        target = current
    if target.is_dir() or path.endswith("/"):
        target /= "index.html"
    target = target.resolve()
    count += 1
    if not target.is_file():
        errors.append(f"{current}: missing {url}")
    elif parsed.fragment and target.suffix == ".html" and unquote(parsed.fragment) not in docs[target].ids:
        errors.append(f"{current}: missing anchor {url}")

for path, document in docs.items():
    if document.titles != 1 or document.descriptions != 1:
        errors.append(f"{path}: duplicate or missing title/description metadata")
    for url in document.links:
        check(url, path)
    errors.extend(f"{path}: {reason}" for reason in document.inline)

rows = json.loads((ROOT / "search.json").read_text(encoding="utf-8"))
assert rows and all(isinstance(row.get("title"), str) and row["title"] for row in rows), "Empty search title"
urls = [row["url"] for row in rows]
assert len(urls) == len(set(urls)), "Duplicate search destinations"
assert any(url.endswith("/pages/industry-watch/") for url in urls), "Tracker not searchable"
assert any("/pages/glossary/#" in url for url in urls), "Glossary anchors not indexed"
for url in urls:
    check(url, ROOT / "index.html")
print(f"Checked {len(docs)} HTML pages, {count} internal resources/anchors, {len(rows)} search rows")
if errors:
    raise SystemExit("\n".join(errors))
print("PASS")

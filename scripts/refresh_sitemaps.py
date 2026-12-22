#!/usr/bin/env python3
"""Regenerate canonical XML/text sitemaps from all public ARVION HTML pages.

Maps index.html to / and preserves the declared /apps/index.html canonical.
Excludes catalog aliases whose canonical points at a different product URL. Excludes ownership-verification files and pages with robots/googlebot noindex.
Safe to run repeatedly, including after application/translation updates.
"""
from html import escape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote, urljoin
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://lukaszednarski998.github.io/privacy-policy.html/"
EXCLUDED = re.compile(r"^(?:google[a-z0-9]+|yandex_[a-z0-9]+)\.html$", re.IGNORECASE)

paths = sorted(
    [*ROOT.glob("*.html"), *(ROOT / "apps").rglob("*.html")],
    key=lambda p: p.relative_to(ROOT).as_posix()
)
urlset = set()
lastmod_by_url = {}

def indexnow_relevant(relative):
    """Only advertise lastmod for this product and its 14 homepage/catalog variants."""
    name = relative.split("/")[-1]
    if relative.startswith("apps/arvion-watch-media-hub") and name.endswith(".html"):
        return True
    if (relative.startswith("apps/index") or relative.startswith("index")) and name.endswith(".html"):
        return True
    return False

def committed_date(relative):
    result = subprocess.run(
        ["git", "log", "-1", "--format=%cs", "--", relative],
        cwd=ROOT, capture_output=True, text=True, check=False,
    )
    date = result.stdout.strip()
    return date if re.fullmatch(r"\d{4}-\d{2}-\d{2}", date) else None


class RobotsMetaParser(HTMLParser):
    """Read robots directives without depending on HTML attribute order."""
    def __init__(self):
        super().__init__()
        self.noindex = False
        self.canonical_url = None

    def handle_starttag(self, tag, attrs):
        values = {key.lower(): (value or "") for key, value in attrs}
        if tag.lower() == "link" and "canonical" in values.get("rel", "").lower().split():
            self.canonical_url = values.get("href") or None
        if tag.lower() != "meta":
            return
        if values.get("name", "").lower() in ("robots", "googlebot"):
            directives = re.split(r"[\s,]+", values.get("content", "").lower())
            if "noindex" in directives or "none" in directives:
                self.noindex = True

def page_metadata(file):
    parser = RobotsMetaParser()
    parser.feed(file.read_text(encoding="utf-8-sig"))
    return parser

for file in paths:
    relative = file.relative_to(ROOT).as_posix()
    metadata = page_metadata(file)
    if EXCLUDED.fullmatch(relative) or metadata.noindex:
        continue
    if relative == "index.html":
        path = ""
    else:
        path = quote(relative, safe="/-_.~")
    url = BASE + path
    if relative.startswith("apps/") and metadata.canonical_url:
        canonical_url = urljoin(BASE, metadata.canonical_url)
        if canonical_url != url:
            continue
    urlset.add(url)
    if indexnow_relevant(relative):
        lastmod = committed_date(relative)
        if lastmod:
            lastmod_by_url[url] = lastmod

urls = sorted(urlset, key=lambda url: (url != BASE, url != BASE + "apps/index.html", url))
xml_lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
]
for url in urls:
    xml_lines += ["  <url>", f"    <loc>{escape(url)}</loc>"]
    if url in lastmod_by_url:
        xml_lines.append(f"    <lastmod>{lastmod_by_url[url]}</lastmod>")
    xml_lines.append("  </url>")
xml_lines.append("</urlset>")
xml = "\n".join(xml_lines) + "\n"
txt = "\n".join(urls) + "\n"

for filename, content in (
    ("sitemap.xml", xml),
    ("sitemap-google.xml", xml),
    ("sitemap.txt", txt),
):
    path = ROOT / filename
    if not path.exists() or path.read_text(encoding="utf-8") != content:
        path.write_text(content, encoding="utf-8")
        print("Updated", filename)
    else:
        print("Already current:", filename)

assert len(urls) == len(urlset)
assert all(url.startswith(BASE) for url in urls)
print(f"Sitemap coverage: {len(urls)} canonical URLs from {len(paths)} HTML files.")

#!/usr/bin/env python3
"""Fetch the latest posts from a Medium profile RSS feed and write data/posts.json.

Usage:
    MEDIUM_USER=yourhandle python3 scripts/fetch_medium.py
    python3 scripts/fetch_medium.py --file feed.xml      # parse a saved feed (for testing)

Standard library only, so it runs as-is on GitHub Actions.
"""
import html
import json
import os
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

OUT = os.environ.get("POSTS_OUT") or os.path.join(os.path.dirname(__file__), "..", "data", "posts.json")
NS = {"content": "http://purl.org/rss/1.0/modules/content/", "dc": "http://purl.org/dc/elements/1.1/"}
MAX_POSTS = 12


def strip_tags(s: str) -> str:
    s = re.sub(r"<(script|style|figure|figcaption)[^>]*>.*?</\1>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def parse(xml_bytes: bytes) -> list:
    root = ET.fromstring(xml_bytes)
    posts = []
    for item in root.iter("item"):
        title = (item.findtext("title") or "").strip()
        link = (item.findtext("link") or "").split("?")[0].strip()
        if not title or not link:
            continue
        body = item.findtext("content:encoded", default="", namespaces=NS) or item.findtext("description") or ""
        text = strip_tags(body)
        words = len(text.split())
        img = re.search(r'<img[^>]+src="([^"]+)"', body)
        try:
            date = parsedate_to_datetime(item.findtext("pubDate") or "").astimezone(timezone.utc).isoformat()
        except (TypeError, ValueError):
            date = None
        excerpt = text[:220].rsplit(" ", 1)[0] + "…" if len(text) > 220 else text
        posts.append({
            "title": title,
            "url": link,
            "date": date,
            "tags": [c.text for c in item.findall("category") if c.text][:5],
            "excerpt": excerpt,
            "minutes": max(1, round(words / 230)) if words else None,
            # skip Medium's 1x1 tracking pixel
            "image": img.group(1) if img and "/_/stat" not in img.group(1) else None,
        })
    return posts[:MAX_POSTS]


def main() -> int:
    if "--file" in sys.argv:
        with open(sys.argv[sys.argv.index("--file") + 1], "rb") as f:
            data = f.read()
    else:
        user = os.environ.get("MEDIUM_USER", "").strip().lstrip("@")
        if not user:
            print("MEDIUM_USER is not set — nothing to do.")
            return 0
        req = urllib.request.Request(f"https://medium.com/feed/@{user}", headers={"User-Agent": "Mozilla/5.0 (personal-site feed sync)"})
        with urllib.request.urlopen(req, timeout=30) as r:
            data = r.read()

    posts = parse(data)
    out = {"updated": datetime.now(timezone.utc).isoformat(timespec="seconds"), "posts": posts}

    # only rewrite the file when the posts actually changed (keeps git history clean)
    try:
        with open(OUT, encoding="utf-8") as f:
            if json.load(f).get("posts") == posts:
                print(f"no changes ({len(posts)} posts)")
                return 0
    except (FileNotFoundError, json.JSONDecodeError):
        pass
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"wrote {len(posts)} posts to {os.path.relpath(OUT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

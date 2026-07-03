"""
Fetch official character images from the One Piece Fandom wiki (MediaWiki API)
and cache slug -> image URL into app/images.json.

We DO NOT rehost images — only store the external CDN URL (static.wikia.nocookie.net)
which the frontend hot-links, with a monogram fallback when missing. This is a
non-commercial fan project; images remain © their owners.

Run:  python -m app.fetch_images
"""
from __future__ import annotations

import json
import os
import time
import urllib.parse
import urllib.request

from sqlmodel import Session, select
from .database import ENGINE
from .models import Character

API = "https://onepiece.fandom.com/api.php"
OUT = os.path.join(os.path.dirname(__file__), "images.json")
UA = "GrandLineCodex/1.0 (personal fan project; contact: local)"

# a few names whose wiki page title differs from our display name
TITLE_OVERRIDES = {
    "aramaki": "Aramaki",
    "kizaru": "Borsalino",
    "fujitora": "Issho",
    "sakazuki": "Sakazuki",
    "kuzan": "Kuzan",
    "big-mom": "Charlotte Linlin",
    "whitebeard": "Edward Newgate",
    "blackbeard": "Marshall D. Teach",
}


def fetch_thumb(title: str) -> str | None:
    # Use the ORIGINAL image url (always exists, ~300px infobox art) rather than
    # an on-demand scaled thumbnail, which can 404 on cold cross-origin loads.
    q = urllib.parse.urlencode({
        "action": "query", "format": "json", "prop": "pageimages",
        "piprop": "original", "redirects": "1", "titles": title,
    })
    req = urllib.request.Request(f"{API}?{q}", headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=20) as r:
        data = json.loads(r.read().decode("utf-8"))
    pages = data.get("query", {}).get("pages", {})
    for _, page in pages.items():
        src = page.get("original", {}).get("source")
        if src:
            return src
    return None


def main() -> None:
    existing = {}
    if os.path.exists(OUT):
        try:
            existing = json.load(open(OUT, encoding="utf-8"))
        except Exception:
            existing = {}

    with Session(ENGINE) as s:
        chars = s.exec(select(Character)).all()

    images = dict(existing)
    ok = miss = 0
    for c in chars:
        if images.get(c.slug):
            ok += 1
            continue
        title = TITLE_OVERRIDES.get(c.slug, c.name)
        try:
            url = fetch_thumb(title)
        except Exception as e:
            url = None
            print(f"  ! {c.slug}: {e}")
        if url:
            images[c.slug] = url
            ok += 1
        else:
            miss += 1
            print(f"  - no image: {c.slug} ({title})")
        time.sleep(0.2)  # be polite to the wiki

    json.dump(images, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"images: {ok} found, {miss} missing -> {OUT}")


if __name__ == "__main__":
    main()

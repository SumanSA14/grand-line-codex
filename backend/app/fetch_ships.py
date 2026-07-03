"""
Fetch iconic One Piece ship images from the Fandom wiki into app/ships.json.
Same approach as fetch_images.py — store external CDN URLs only (proxied at
runtime). Run:  python -m app.fetch_ships
"""
from __future__ import annotations

import json
import os
import time
import urllib.parse
import urllib.request

API = "https://onepiece.fandom.com/api.php"
OUT = os.path.join(os.path.dirname(__file__), "ships.json")
UA = "GrandLineCodex/1.0 (personal fan project)"

# (slug, name, crew, wiki_title, blurb)
SHIPS = [
    ("thousand-sunny", "Thousand Sunny", "Straw Hat Pirates", "Thousand Sunny",
     "Built by Franky from the legendary Adam Wood — the Straw Hats' brig sloop with a lion figurehead and a cola-powered Coup de Burst."),
    ("going-merry", "Going Merry", "Straw Hat Pirates", "Going Merry",
     "The Straw Hats' beloved first ship: a caravel with a ram's-head prow and a spirit (Klabautermann) all its own."),
    ("oro-jackson", "Oro Jackson", "Roger Pirates", "Oro Jackson",
     "The ship of the Pirate King, crafted by the master shipwright Tom — the only vessel ever to reach Laugh Tale."),
    ("moby-dick", "Moby Dick", "Whitebeard Pirates", "Moby Dick",
     "Whitebeard's mighty whale-shaped flagship, carrying the strongest crew on the seas."),
    ("red-force", "Red Force", "Red Hair Pirates", "Red Force",
     "Shanks's flagship, prowling the New World under the banner of the Red Hair Pirates."),
    ("polar-tang", "Polar Tang", "Heart Pirates", "Polar Tang",
     "Trafalgar Law's yellow submarine — it dives where no other pirate ship can follow."),
    ("queen-mama-chanter", "Queen Mama Chanter", "Big Mom Pirates", "Queen Mama Chanter",
     "Big Mom's colossal living flagship, powered by soul-infused homies."),
    ("striker", "Striker", "Whitebeard Pirates", "Striker",
     "Ace's one-man boat, propelled across the waves by the flames of his Mera Mera no Mi."),
    ("baratie", "Baratie", "Cooks", "Baratie",
     "The famous floating sea-restaurant where Sanji trained under 'Red-Leg' Zeff."),
    ("sexy-foxy", "Sexy Foxy", "Foxy Pirates", "Sexy Foxy",
     "Foxy the Silver Fox's gaudy, fox-headed flagship."),
]


def fetch(title: str) -> str | None:
    q = urllib.parse.urlencode({
        "action": "query", "format": "json", "prop": "pageimages",
        "piprop": "original", "redirects": "1", "titles": title,
    })
    req = urllib.request.Request(f"{API}?{q}", headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=20) as r:
        data = json.loads(r.read().decode("utf-8"))
    for _, page in data.get("query", {}).get("pages", {}).items():
        src = page.get("original", {}).get("source")
        if src:
            return src
    return None


def main() -> None:
    out = []
    for slug, name, crew, title, blurb in SHIPS:
        try:
            url = fetch(title)
        except Exception as e:
            url = None
            print(f"  ! {slug}: {e}")
        out.append({"slug": slug, "name": name, "crew": crew, "blurb": blurb, "image_url": url or ""})
        print(f"  {'OK ' if url else 'NO '} {slug}")
        time.sleep(0.2)
    json.dump(out, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"ships: {sum(1 for s in out if s['image_url'])}/{len(out)} with images -> {OUT}")


if __name__ == "__main__":
    main()

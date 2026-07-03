"""
Grand Line Codex — FastAPI application.

Spoiler-gating is enforced HERE, in the query layer. Clients send their reading
ceiling as ?max_chapter= (and optionally ?max_episode=). Any row whose
spoiler_chapter exceeds the ceiling is never serialized. Default ceiling is
"show everything" so the API is usable without a ceiling set.
"""
from __future__ import annotations

import json
import os
import re
import urllib.request
from typing import Optional, Iterable
from fastapi import FastAPI, Query, HTTPException, Depends, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select

from .database import ENGINE, init_db
from .models import (
    Race, Island, Saga, Arc, Crew, DevilFruit, Haki, Sword, Character,
    Bounty, Attack, TimelineEvent, GlossaryTerm, CharacterHaki, Relationship,
    CoverStory,
)

NO_CEILING = 10_000_000  # effectively "show everything"

app = FastAPI(title="Grand Line Codex API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_session():
    with Session(ENGINE) as s:
        yield s


@app.on_event("startup")
def _startup():
    init_db()


# Image proxy: the wiki CDN blocks cross-origin hot-linking from the browser,
# so we fetch images server-side (where access works) and stream them back
# same-origin. Locked to the One Piece wiki CDN to avoid an open proxy.
_IMG_CACHE: dict[str, tuple[bytes, str]] = {}


@app.get("/api/img")
def image_proxy(u: str):
    if not u.startswith("https://static.wikia.nocookie.net/"):
        raise HTTPException(400, "Unsupported image host")
    if u in _IMG_CACHE:
        data, ctype = _IMG_CACHE[u]
    else:
        req = urllib.request.Request(u, headers={
            "User-Agent": "Mozilla/5.0 (GrandLineCodex fan project)",
            "Referer": "https://onepiece.fandom.com/",
        })
        try:
            with urllib.request.urlopen(req, timeout=20) as r:
                data = r.read()
                ctype = r.headers.get("Content-Type", "image/png")
        except Exception:
            raise HTTPException(404, "Image fetch failed")
        if len(_IMG_CACHE) < 400:
            _IMG_CACHE[u] = (data, ctype)
    return Response(content=data, media_type=ctype,
                    headers={"Cache-Control": "public, max-age=604800"})


# --- serialization helpers -------------------------------------------------
def visible(row, max_chapter: int) -> bool:
    sc = getattr(row, "spoiler_chapter", 0) or 0
    return sc <= max_chapter


def character_card(s: Session, c: Character, name_cache: dict) -> dict:
    crew = name_cache["crew"].get(c.current_crew_id)
    race = name_cache["race"].get(c.race_id)
    df = name_cache["df"].get(c.devil_fruit_id)
    return {
        "slug": c.slug, "name": c.name, "epithet": c.epithet,
        "status": c.status, "image_url": c.image_url,
        "current_bounty": c.current_bounty,
        "crew": crew, "race": race,
        "devil_fruit": df,
        "devil_fruit_type": name_cache["df_type"].get(c.devil_fruit_id),
        "canon_tier": c.canon_tier,
        "spoiler_chapter": c.spoiler_chapter,
    }


def build_name_cache(s: Session) -> dict:
    crews = {c.id: {"slug": c.slug, "name": c.name} for c in s.exec(select(Crew)).all()}
    races = {r.id: {"slug": r.slug, "name": r.name} for r in s.exec(select(Race)).all()}
    islands = {i.id: {"slug": i.slug, "name": i.name} for i in s.exec(select(Island)).all()}
    dfs = s.exec(select(DevilFruit)).all()
    df_name = {d.id: {"slug": d.slug, "name": d.name} for d in dfs}
    df_type = {d.id: d.type for d in dfs}
    chars = {c.id: {"slug": c.slug, "name": c.name} for c in s.exec(select(Character)).all()}
    return {"crew": crews, "race": races, "island": islands,
            "df": df_name, "df_type": df_type, "char": chars}


# ===========================================================================
# META
# ===========================================================================
SHIPS_PATH = os.path.join(os.path.dirname(__file__), "ships.json")
ISLAND_LORE_PATH = os.path.join(os.path.dirname(__file__), "island_lore.json")
_ISLAND_LORE: dict | None = None


_NAME_STOP = {"the", "of", "and", "jr", "sr", "mr", "miss", "mrs", "saint", "st", "captain",
              "don", "dr", "sir", "red", "leg", "axe", "hand", "mother", "prince", "princess",
              "king", "queen", "lady", "vice", "admiral"}


def _name_tokens(s: str) -> set:
    return {t for t in re.findall(r"[a-z0-9]+", s.lower()) if t not in _NAME_STOP and len(t) > 1}


def _resolve_resident(nm, chars, by_name, by_epi):
    """Resolve a resident NAME (possibly an alias / 'Mr. 2 (Bon Clay)') to a character."""
    key = nm.strip().lower()
    if key in by_name:
        return by_name[key]
    if key in by_epi:
        return by_epi[key]
    candidates = [nm]
    m = re.search(r"\(([^)]+)\)", nm)
    if m:
        candidates.append(m.group(1))
        candidates.append(re.sub(r"\s*\([^)]*\)", "", nm))
    for cn in candidates:
        rt = _name_tokens(cn)
        if not rt:
            continue
        for c in chars:
            if rt.issubset(_name_tokens(c.name)) or rt.issubset(_name_tokens(c.epithet)):
                return c
    return None


def _island_lore() -> dict:
    global _ISLAND_LORE
    if _ISLAND_LORE is None:
        try:
            _ISLAND_LORE = json.load(open(ISLAND_LORE_PATH, encoding="utf-8"))
        except Exception:
            _ISLAND_LORE = {}
    return _ISLAND_LORE


@app.get("/api/ships")
def list_ships():
    try:
        return {"results": json.load(open(SHIPS_PATH, encoding="utf-8"))}
    except Exception:
        return {"results": []}


@app.get("/api/meta")
def meta(s: Session = Depends(get_session)):
    def n(model):
        return len(s.exec(select(model)).all())
    return {
        "name": "Grand Line Codex",
        "counts": {
            "characters": n(Character), "devil_fruits": n(DevilFruit),
            "crews": n(Crew), "islands": n(Island), "arcs": n(Arc),
            "swords": n(Sword), "glossary": n(GlossaryTerm),
            "haki": n(Haki), "timeline": n(TimelineEvent), "races": n(Race),
        },
        "latest_chapter": 1122,
        "latest_episode": 1130,
    }


# ===========================================================================
# CHARACTERS
# ===========================================================================
@app.get("/api/characters")
def list_characters(
    s: Session = Depends(get_session),
    q: Optional[str] = None,
    crew: Optional[str] = None,
    race: Optional[str] = None,
    df_type: Optional[str] = None,
    status: Optional[str] = None,
    haki: Optional[str] = None,
    has_df: Optional[bool] = None,
    bounty_min: Optional[int] = None,
    bounty_max: Optional[int] = None,
    sort: str = "bounty_desc",
    max_chapter: int = NO_CEILING,
):
    cache = build_name_cache(s)
    rows = s.exec(select(Character)).all()
    rows = [c for c in rows if visible(c, max_chapter)]

    if q:
        ql = q.lower()
        rows = [c for c in rows if ql in c.name.lower() or ql in (c.epithet or "").lower() or ql in (c.aliases or "").lower()]
    if crew:
        crew_ids = {cid for cid, v in cache["crew"].items() if v["slug"] == crew}
        rows = [c for c in rows if c.current_crew_id in crew_ids]
    if race:
        race_ids = {rid for rid, v in cache["race"].items() if v["slug"] == race}
        rows = [c for c in rows if c.race_id in race_ids]
    if status:
        rows = [c for c in rows if c.status == status]
    if df_type:
        rows = [c for c in rows if cache["df_type"].get(c.devil_fruit_id) == df_type]
    if has_df is not None:
        rows = [c for c in rows if (c.devil_fruit_id is not None) == has_df]
    if bounty_min is not None:
        rows = [c for c in rows if c.current_bounty >= bounty_min]
    if bounty_max is not None:
        rows = [c for c in rows if c.current_bounty <= bounty_max]
    if haki:
        haki_obj = s.exec(select(Haki).where(Haki.slug == haki)).first()
        if haki_obj:
            char_ids = {ch.character_id for ch in s.exec(select(CharacterHaki).where(CharacterHaki.haki_id == haki_obj.id)).all()}
            rows = [c for c in rows if c.id in char_ids]

    reverse = sort.endswith("_desc")
    if sort.startswith("bounty"):
        rows.sort(key=lambda c: c.current_bounty, reverse=reverse)
    elif sort.startswith("name"):
        rows.sort(key=lambda c: c.name, reverse=reverse)
    elif sort.startswith("height"):
        rows.sort(key=lambda c: c.height_cm, reverse=reverse)
    elif sort.startswith("debut"):
        rows.sort(key=lambda c: c.first_appearance_chapter, reverse=reverse)

    return {"count": len(rows), "results": [character_card(s, c, cache) for c in rows]}


@app.get("/api/characters/{slug}")
def get_character(slug: str, s: Session = Depends(get_session), max_chapter: int = NO_CEILING):
    c = s.exec(select(Character).where(Character.slug == slug)).first()
    if not c:
        raise HTTPException(404, "Character not found")
    cache = build_name_cache(s)

    # bounties (gated, chronological)
    bounties = [b for b in s.exec(select(Bounty).where(Bounty.character_id == c.id)).all() if visible(b, max_chapter)]
    bounties.sort(key=lambda b: b.effective_chapter)
    bounty_list = [{"amount": b.amount, "effective_chapter": b.effective_chapter,
                    "note": b.note, "is_current": b.is_current, "is_frozen": b.is_frozen} for b in bounties]

    # haki
    ch_haki = s.exec(select(CharacterHaki).where(CharacterHaki.character_id == c.id)).all()
    haki_objs = {h.id: h for h in s.exec(select(Haki)).all()}
    haki_list = []
    for ch in ch_haki:
        h = haki_objs.get(ch.haki_id)
        if h and visible(h, max_chapter):
            haki_list.append({"slug": h.slug, "name": h.name, "type": h.type,
                              "is_advanced": h.is_advanced, "proficiency": ch.proficiency})

    # swords owned
    swords = [{"slug": w.slug, "name": w.name, "grade": w.grade, "is_cursed": w.is_cursed}
              for w in s.exec(select(Sword).where(Sword.owner_id == c.id)).all() if visible(w, max_chapter)]

    # attacks
    attacks = [{"slug": a.slug, "name": a.name, "style": a.style, "description": a.description}
               for a in s.exec(select(Attack).where(Attack.character_id == c.id)).all() if visible(a, max_chapter)]

    # devil fruit detail
    df = None
    if c.devil_fruit_id:
        d = s.get(DevilFruit, c.devil_fruit_id)
        if d and visible(d, max_chapter):
            df = {"slug": d.slug, "name": d.name, "english_name": d.english_name,
                  "type": d.type, "subtype": d.subtype, "description": d.description,
                  "is_awakened_known": d.is_awakened_known}

    # relationships (gated)
    rels = []
    for r in s.exec(select(Relationship).where((Relationship.from_id == c.id) | (Relationship.to_id == c.id))).all():
        if (r.spoiler_chapter or 0) > max_chapter:
            continue
        other_id = r.to_id if r.from_id == c.id else r.from_id
        other = cache["char"].get(other_id)
        if other:
            rels.append({"other": other, "kind": r.kind, "label": r.label,
                         "direction": "out" if r.from_id == c.id else "in"})

    return {
        "slug": c.slug, "name": c.name, "name_jp": c.name_jp, "epithet": c.epithet,
        "aliases": c.aliases, "status": c.status, "age": c.age, "height_cm": c.height_cm,
        "birthday": c.birthday, "blood_type": c.blood_type, "gender": c.gender,
        "occupation": c.occupation, "favorite_food": c.favorite_food, "dream": c.dream,
        "first_appearance_chapter": c.first_appearance_chapter,
        "first_appearance_episode": c.first_appearance_episode,
        "description": c.description, "image_url": c.image_url, "wiki_url": c.wiki_url,
        "canon_tier": c.canon_tier, "current_bounty": c.current_bounty,
        "crew": cache["crew"].get(c.current_crew_id),
        "race": cache["race"].get(c.race_id),
        "origin_island": cache["island"].get(c.origin_island_id),
        "devil_fruit": df, "bounties": bounty_list, "haki": haki_list,
        "swords": swords, "attacks": attacks, "relationships": rels,
    }


# ===========================================================================
# DEVIL FRUITS
# ===========================================================================
@app.get("/api/devil-fruits")
def list_devil_fruits(
    s: Session = Depends(get_session),
    q: Optional[str] = None, type: Optional[str] = None,
    subtype: Optional[str] = None, awakened: Optional[bool] = None,
    max_chapter: int = NO_CEILING,
):
    cache = build_name_cache(s)
    rows = [d for d in s.exec(select(DevilFruit)).all() if visible(d, max_chapter)]
    if q:
        ql = q.lower()
        rows = [d for d in rows if ql in d.name.lower() or ql in (d.english_name or "").lower()]
    if type:
        rows = [d for d in rows if d.type == type]
    if subtype:
        rows = [d for d in rows if d.subtype == subtype]
    if awakened is not None:
        rows = [d for d in rows if d.is_awakened_known == awakened]
    rows.sort(key=lambda d: d.name)
    return {"count": len(rows), "results": [
        {"slug": d.slug, "name": d.name, "english_name": d.english_name,
         "type": d.type, "subtype": d.subtype, "is_awakened_known": d.is_awakened_known,
         "user": cache["char"].get(d.current_user_id), "canon_tier": d.canon_tier}
        for d in rows]}


@app.get("/api/devil-fruits/{slug}")
def get_devil_fruit(slug: str, s: Session = Depends(get_session), max_chapter: int = NO_CEILING):
    d = s.exec(select(DevilFruit).where(DevilFruit.slug == slug)).first()
    if not d:
        raise HTTPException(404, "Devil Fruit not found")
    cache = build_name_cache(s)
    return {
        "slug": d.slug, "name": d.name, "name_jp": d.name_jp, "english_name": d.english_name,
        "type": d.type, "subtype": d.subtype, "description": d.description,
        "awakening_description": d.awakening_description, "is_awakened_known": d.is_awakened_known,
        "user": cache["char"].get(d.current_user_id), "canon_tier": d.canon_tier,
        "first_appearance_chapter": d.first_appearance_chapter,
    }


# ===========================================================================
# CREWS
# ===========================================================================
@app.get("/api/crews")
def list_crews(s: Session = Depends(get_session), q: Optional[str] = None,
               org_type: Optional[str] = None, max_chapter: int = NO_CEILING):
    rows = [c for c in s.exec(select(Crew)).all() if visible(c, max_chapter)]
    if q:
        ql = q.lower(); rows = [c for c in rows if ql in c.name.lower()]
    if org_type:
        rows = [c for c in rows if c.org_type == org_type]
    rows.sort(key=lambda c: c.name)
    # member counts
    out = []
    for c in rows:
        members = s.exec(select(Character).where(Character.current_crew_id == c.id)).all()
        out.append({"slug": c.slug, "name": c.name, "org_type": c.org_type,
                    "captain_name": c.captain_name, "status": c.status,
                    "total_bounty": c.total_bounty, "member_count": len(members),
                    "description": c.description, "canon_tier": c.canon_tier})
    return {"count": len(out), "results": out}


@app.get("/api/crews/{slug}")
def get_crew(slug: str, s: Session = Depends(get_session), max_chapter: int = NO_CEILING):
    c = s.exec(select(Crew).where(Crew.slug == slug)).first()
    if not c:
        raise HTTPException(404, "Crew not found")
    cache = build_name_cache(s)
    members = [m for m in s.exec(select(Character).where(Character.current_crew_id == c.id)).all() if visible(m, max_chapter)]
    members.sort(key=lambda m: m.current_bounty, reverse=True)
    return {
        "slug": c.slug, "name": c.name, "name_jp": c.name_jp, "org_type": c.org_type,
        "captain_name": c.captain_name, "status": c.status, "total_bounty": c.total_bounty,
        "description": c.description, "wiki_url": c.wiki_url, "canon_tier": c.canon_tier,
        "members": [character_card(s, m, cache) for m in members],
    }


# ===========================================================================
# BOUNTIES  (leaderboard + timeline scrubber)
# ===========================================================================
@app.get("/api/bounties")
def bounties(s: Session = Depends(get_session), at_chapter: int = NO_CEILING, max_chapter: int = NO_CEILING):
    """Return each character's bounty as of `at_chapter` (for the scrubber)."""
    ceiling = min(at_chapter, max_chapter)
    cache = build_name_cache(s)
    all_bounties = s.exec(select(Bounty)).all()
    by_char: dict[int, list[Bounty]] = {}
    for b in all_bounties:
        if visible(b, max_chapter) and b.effective_chapter <= ceiling:
            by_char.setdefault(b.character_id, []).append(b)
    out = []
    for cid, blist in by_char.items():
        blist.sort(key=lambda b: b.effective_chapter)
        latest = blist[-1]
        ch = cache["char"].get(cid)
        if not ch:
            continue
        full = s.get(Character, cid)
        out.append({
            "slug": ch["slug"], "name": ch["name"], "epithet": full.epithet,
            "amount": latest.amount, "note": latest.note, "is_frozen": latest.is_frozen,
            "crew": cache["crew"].get(full.current_crew_id),
        })
    out.sort(key=lambda x: x["amount"], reverse=True)
    for i, row in enumerate(out):
        row["rank"] = i + 1
    return {"at_chapter": ceiling if ceiling < NO_CEILING else None, "count": len(out), "results": out}


# ===========================================================================
# SAGAS / ARCS / TIMELINE
# ===========================================================================
@app.get("/api/sagas")
def list_sagas(s: Session = Depends(get_session), max_chapter: int = NO_CEILING):
    cache = build_name_cache(s)
    sagas = sorted([sg for sg in s.exec(select(Saga)).all() if visible(sg, max_chapter)], key=lambda x: x.order_index)
    arcs = sorted([a for a in s.exec(select(Arc)).all() if visible(a, max_chapter)], key=lambda x: x.order_index)
    out = []
    for sg in sagas:
        sg_arcs = [a for a in arcs if a.saga_id == sg.id]
        out.append({
            "slug": sg.slug, "name": sg.name, "order_index": sg.order_index,
            "start_chapter": sg.start_chapter, "end_chapter": sg.end_chapter,
            "arcs": [{"slug": a.slug, "name": a.name, "start_chapter": a.start_chapter,
                      "end_chapter": a.end_chapter, "start_episode": a.start_episode,
                      "end_episode": a.end_episode,
                      "island": cache["island"].get(a.primary_island_id),
                      "spoiler_chapter": a.spoiler_chapter} for a in sg_arcs],
        })
    return {"count": len(out), "results": out}


@app.get("/api/arcs/{slug}")
def get_arc(slug: str, s: Session = Depends(get_session), max_chapter: int = NO_CEILING):
    a = s.exec(select(Arc).where(Arc.slug == slug)).first()
    if not a:
        raise HTTPException(404, "Arc not found")
    cache = build_name_cache(s)
    saga = s.get(Saga, a.saga_id) if a.saga_id else None
    return {"slug": a.slug, "name": a.name, "description": a.description,
            "start_chapter": a.start_chapter, "end_chapter": a.end_chapter,
            "start_episode": a.start_episode, "end_episode": a.end_episode,
            "island": cache["island"].get(a.primary_island_id),
            "saga": {"slug": saga.slug, "name": saga.name} if saga else None}


@app.get("/api/timeline")
def timeline(s: Session = Depends(get_session), max_chapter: int = NO_CEILING):
    cache = build_name_cache(s)
    events = sorted([e for e in s.exec(select(TimelineEvent)).all() if visible(e, max_chapter)], key=lambda x: x.order_index)
    return {"count": len(events), "results": [
        {"slug": e.slug, "title": e.title, "description": e.description,
         "in_world_year": e.in_world_year, "canon_tier": e.canon_tier,
         "island": cache["island"].get(e.island_id),
         "spoiler_chapter": e.spoiler_chapter} for e in events]}


# ===========================================================================
# HAKI / ISLANDS / SWORDS / RACES / GLOSSARY
# ===========================================================================
@app.get("/api/haki")
def list_haki(s: Session = Depends(get_session), max_chapter: int = NO_CEILING):
    cache = build_name_cache(s)
    rows = [h for h in s.exec(select(Haki)).all() if visible(h, max_chapter)]
    ch_haki = s.exec(select(CharacterHaki)).all()
    out = []
    for h in rows:
        users = []
        for ch in ch_haki:
            if ch.haki_id == h.id and ch.character_id in cache["char"]:
                users.append({**cache["char"][ch.character_id], "proficiency": ch.proficiency})
        out.append({"slug": h.slug, "name": h.name, "name_jp": h.name_jp, "type": h.type,
                    "is_advanced": h.is_advanced, "description": h.description,
                    "users": users, "spoiler_chapter": h.spoiler_chapter})
    order = {"observation": 0, "armament": 1, "conquerors": 2}
    out.sort(key=lambda x: (order.get(x["type"], 9), x["is_advanced"]))
    return {"count": len(out), "results": out}


@app.get("/api/islands")
def list_islands(s: Session = Depends(get_session), max_chapter: int = NO_CEILING):
    rows = [i for i in s.exec(select(Island)).all() if visible(i, max_chapter)]
    return {"count": len(rows), "results": [
        {"slug": i.slug, "name": i.name, "region": i.region, "sea": i.sea,
         "map_x": i.map_x, "map_y": i.map_y, "climate_or_type": i.climate_or_type,
         "description": i.description, "spoiler_chapter": i.spoiler_chapter} for i in rows]}


@app.get("/api/islands/{slug}")
def get_island(slug: str, s: Session = Depends(get_session), max_chapter: int = NO_CEILING):
    i = s.exec(select(Island).where(Island.slug == slug)).first()
    if not i:
        raise HTTPException(404, "Island not found")
    natives = [{"slug": c.slug, "name": c.name} for c in
               s.exec(select(Character).where(Character.origin_island_id == i.id)).all() if visible(c, max_chapter)]

    lore = _island_lore().get(slug, {})
    chars = s.exec(select(Character)).all()
    by_name = {c.name.lower(): c for c in chars}
    by_epi = {c.epithet.lower(): c for c in chars if c.epithet}
    key_characters = []
    seen = set()
    for nm in lore.get("notable_residents", []) or []:
        c = _resolve_resident(nm, chars, by_name, by_epi)
        if c and c.slug not in seen and visible(c, max_chapter):
            seen.add(c.slug)
            key_characters.append({"slug": c.slug, "name": c.name, "image_url": c.image_url, "epithet": c.epithet})
        elif not c and nm not in [k["name"] for k in key_characters]:
            key_characters.append({"slug": None, "name": nm, "image_url": "", "epithet": ""})

    return {"slug": i.slug, "name": i.name, "name_jp": i.name_jp, "region": i.region,
            "sea": i.sea, "climate_or_type": i.climate_or_type, "description": i.description,
            "natives": natives,
            "arc": lore.get("arc", ""),
            "what_happened": lore.get("what_happened", ""),
            "key_events": lore.get("key_events", []) or [],
            "trivia": lore.get("trivia", []) or [],
            "key_characters": key_characters}


@app.get("/api/swords")
def list_swords(s: Session = Depends(get_session), max_chapter: int = NO_CEILING):
    cache = build_name_cache(s)
    rows = [w for w in s.exec(select(Sword)).all() if visible(w, max_chapter)]
    grade_order = {"Saijo_O_Wazamono": 0, "O_Wazamono": 1, "Ryo_Wazamono": 2, "Wazamono": 3, "unranked": 4, "unknown": 5}
    rows.sort(key=lambda w: grade_order.get(w.grade, 9))
    return {"count": len(rows), "results": [
        {"slug": w.slug, "name": w.name, "name_jp": w.name_jp, "grade": w.grade,
         "is_cursed": w.is_cursed, "description": w.description,
         "owner": cache["char"].get(w.owner_id)} for w in rows]}


@app.get("/api/races")
def list_races(s: Session = Depends(get_session), max_chapter: int = NO_CEILING):
    rows = [r for r in s.exec(select(Race)).all() if visible(r, max_chapter)]
    out = []
    for r in rows:
        members = s.exec(select(Character).where(Character.race_id == r.id)).all()
        out.append({"slug": r.slug, "name": r.name, "name_jp": r.name_jp,
                    "description": r.description, "traits": r.traits, "homeland": r.homeland,
                    "member_count": len([m for m in members if visible(m, max_chapter)])})
    return {"count": len(out), "results": out}


@app.get("/api/cover-stories")
def list_cover_stories(s: Session = Depends(get_session), max_chapter: int = NO_CEILING):
    rows = [c for c in s.exec(select(CoverStory)).all() if visible(c, max_chapter)]
    rows.sort(key=lambda c: c.order_index)
    return {"count": len(rows), "results": [
        {"slug": c.slug, "title": c.title, "featured": c.featured, "chapter_span": c.chapter_span,
         "summary": c.summary, "significance": c.significance, "canon_tier": c.canon_tier,
         "spoiler_chapter": c.spoiler_chapter} for c in rows]}


@app.get("/api/glossary")
def list_glossary(s: Session = Depends(get_session), q: Optional[str] = None,
                  category: Optional[str] = None, max_chapter: int = NO_CEILING):
    rows = [g for g in s.exec(select(GlossaryTerm)).all() if visible(g, max_chapter)]
    if q:
        ql = q.lower(); rows = [g for g in rows if ql in g.term.lower() or ql in g.definition.lower()]
    if category:
        rows = [g for g in rows if g.category == category]
    rows.sort(key=lambda g: g.term)
    return {"count": len(rows), "results": [
        {"slug": g.slug, "term": g.term, "term_jp": g.term_jp, "category": g.category,
         "definition": g.definition, "canon_tier": g.canon_tier} for g in rows]}


# ===========================================================================
# GLOBAL SEARCH (cmd-K)
# ===========================================================================
@app.get("/api/search")
def search(q: str, s: Session = Depends(get_session), max_chapter: int = NO_CEILING, limit: int = 20):
    ql = q.lower().strip()
    results = []
    if not ql:
        return {"results": results}
    cache = build_name_cache(s)
    for c in s.exec(select(Character)).all():
        if visible(c, max_chapter) and (ql in c.name.lower() or ql in (c.epithet or "").lower()):
            results.append({"type": "character", "slug": c.slug, "name": c.name,
                            "sub": c.epithet or (cache["crew"].get(c.current_crew_id) or {}).get("name", "")})
    for d in s.exec(select(DevilFruit)).all():
        if visible(d, max_chapter) and (ql in d.name.lower() or ql in (d.english_name or "").lower()):
            results.append({"type": "devil-fruit", "slug": d.slug, "name": d.name, "sub": d.type})
    for cr in s.exec(select(Crew)).all():
        if visible(cr, max_chapter) and ql in cr.name.lower():
            results.append({"type": "crew", "slug": cr.slug, "name": cr.name, "sub": cr.org_type})
    for i in s.exec(select(Island)).all():
        if visible(i, max_chapter) and ql in i.name.lower():
            results.append({"type": "island", "slug": i.slug, "name": i.name, "sub": i.region})
    for g in s.exec(select(GlossaryTerm)).all():
        if visible(g, max_chapter) and ql in g.term.lower():
            results.append({"type": "glossary", "slug": g.slug, "name": g.term, "sub": "Glossary"})
    return {"results": results[:limit]}


# ===========================================================================
# COMPARE
# ===========================================================================
@app.get("/api/compare")
def compare(slugs: str, s: Session = Depends(get_session), max_chapter: int = NO_CEILING):
    cache = build_name_cache(s)
    out = []
    haki_objs = {h.id: h for h in s.exec(select(Haki)).all()}
    for slug in [x for x in slugs.split(",") if x]:
        c = s.exec(select(Character).where(Character.slug == slug)).first()
        if not c or not visible(c, max_chapter):
            continue
        ch_haki = s.exec(select(CharacterHaki).where(CharacterHaki.character_id == c.id)).all()
        haki_types = sorted({haki_objs[ch.haki_id].type for ch in ch_haki if ch.haki_id in haki_objs})
        out.append({
            "slug": c.slug, "name": c.name, "epithet": c.epithet,
            "current_bounty": c.current_bounty, "height_cm": c.height_cm,
            "age": c.age, "status": c.status, "first_appearance_chapter": c.first_appearance_chapter,
            "crew": cache["crew"].get(c.current_crew_id),
            "devil_fruit": cache["df"].get(c.devil_fruit_id),
            "devil_fruit_type": cache["df_type"].get(c.devil_fruit_id),
            "haki_types": haki_types,
            "haki_count": len(haki_types),
        })
    return {"results": out}


# ===========================================================================
# RELATIONSHIP GRAPH (Bonds of the Sea)
# ===========================================================================
@app.get("/api/graph")
def graph(s: Session = Depends(get_session), max_chapter: int = NO_CEILING, kind: Optional[str] = None):
    cache = build_name_cache(s)
    rels = [r for r in s.exec(select(Relationship)).all() if (r.spoiler_chapter or 0) <= max_chapter]
    if kind:
        rels = [r for r in rels if r.kind == kind]
    node_ids = set()
    edges = []
    for r in rels:
        if r.from_id in cache["char"] and r.to_id in cache["char"]:
            node_ids.add(r.from_id); node_ids.add(r.to_id)
            edges.append({"source": cache["char"][r.from_id]["slug"],
                          "target": cache["char"][r.to_id]["slug"],
                          "kind": r.kind, "label": r.label})
    nodes = []
    for nid in node_ids:
        full = s.get(Character, nid)
        nodes.append({"slug": full.slug, "name": full.name,
                      "crew": (cache["crew"].get(full.current_crew_id) or {}).get("slug", "none"),
                      "bounty": full.current_bounty})
    return {"nodes": nodes, "edges": edges}


# ===========================================================================
# DAILY QUIZ  (auto-generated from data, deterministic by ?seed=)
# ===========================================================================
@app.get("/api/quiz")
def quiz(s: Session = Depends(get_session), seed: int = 1, count: int = 5, max_chapter: int = NO_CEILING):
    import random
    rng = random.Random(seed)
    cache = build_name_cache(s)
    chars = [c for c in s.exec(select(Character)).all() if visible(c, max_chapter) and c.devil_fruit_id]
    fruits = [d for d in s.exec(select(DevilFruit)).all() if visible(d, max_chapter)]
    questions = []
    pool = chars[:]
    rng.shuffle(pool)
    for c in pool[: count]:
        df = s.get(DevilFruit, c.devil_fruit_id)
        if not df:
            continue
        # question: which fruit does X have?
        wrong = [d.name for d in rng.sample(fruits, min(3, len(fruits))) if d.id != df.id][:3]
        options = wrong + [df.name]
        rng.shuffle(options)
        questions.append({
            "q": f"Which Devil Fruit does {c.name} possess?",
            "options": options, "answer": df.name,
            "explain": f"{c.name} wields the {df.name} ({df.type}).",
        })
    return {"seed": seed, "questions": questions}


# ===========================================================================
# FEATURED (today's pick, deterministic by ?seed=)
# ===========================================================================
@app.get("/api/featured")
def featured(s: Session = Depends(get_session), seed: int = 1, max_chapter: int = NO_CEILING):
    import random
    rng = random.Random(seed)
    cache = build_name_cache(s)
    chars = [c for c in s.exec(select(Character)).all() if visible(c, max_chapter)]
    if not chars:
        return {"character": None}
    c = rng.choice(chars)
    return {"character": character_card(s, c, cache),
            "tagline": c.epithet or c.occupation,
            "blurb": c.description[:240]}

"""
Grand Line Codex — relational data model (SQLModel / SQLite).

Design notes
------------
* Every content-bearing table carries `spoiler_chapter` / `spoiler_episode` ints.
  0 (the default) means "no spoiler — always visible". The API gates rows with
  WHERE spoiler_chapter <= :max_chapter (enforced server-side, never trusted to
  the client).
* `canon_tier` grades provenance: confirmed | sbs | databook | implied | fan.
* FKs are kept as plain int columns (no ORM relationship() magic) so query code
  can assemble response dicts deterministically without lazy-load surprises.
* Image fields store EXTERNAL urls only (link-out / small thumbnails). We never
  rehost copyrighted Toei/Shueisha art.
"""
from __future__ import annotations

from typing import Optional
from sqlmodel import SQLModel, Field


# --- canon-certainty tiers (stored as strings) -----------------------------
CANON_CONFIRMED = "confirmed"   # shown in a manga panel
CANON_SBS = "sbs"               # Oda's SBS Q&A corner
CANON_DATABOOK = "databook"     # Vivre Card / databook
CANON_IMPLIED = "implied"       # panel evidence, no explicit statement
CANON_FAN = "fan"               # popular fan-consensus / theory


class Race(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True)
    name: str
    name_jp: str = ""
    description: str = ""
    traits: str = ""
    homeland: str = ""
    image_url: str = ""
    wiki_url: str = ""
    canon_tier: str = CANON_CONFIRMED
    spoiler_chapter: int = 0
    spoiler_episode: int = 0


class Island(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True)
    name: str
    name_jp: str = ""
    region: str = "Grand_Line"   # East_Blue/West_Blue/North_Blue/South_Blue/Grand_Line/New_World/Calm_Belt/Sky/Other
    sea: str = ""                # Paradise / New World / ...
    map_x: float = 50.0          # 0..100 for the stylized world map
    map_y: float = 50.0
    climate_or_type: str = ""
    description: str = ""
    image_url: str = ""
    wiki_url: str = ""
    canon_tier: str = CANON_CONFIRMED
    spoiler_chapter: int = 0
    spoiler_episode: int = 0


class Saga(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True)
    name: str
    order_index: int = 0
    description: str = ""
    start_chapter: int = 0
    end_chapter: int = 0
    canon_tier: str = CANON_CONFIRMED
    spoiler_chapter: int = 0


class Arc(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True)
    saga_id: Optional[int] = Field(default=None, foreign_key="saga.id")
    name: str
    order_index: int = 0
    description: str = ""
    start_chapter: int = 0
    end_chapter: int = 0
    start_episode: int = 0
    end_episode: int = 0
    primary_island_id: Optional[int] = Field(default=None, foreign_key="island.id")
    canon_tier: str = CANON_CONFIRMED
    spoiler_chapter: int = 0
    spoiler_episode: int = 0


class Crew(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True)
    name: str
    name_jp: str = ""
    org_type: str = "pirate_crew"  # pirate_crew/marines/government/revolutionary/cipher_pol/grouping/other
    captain_name: str = ""         # denormalized for quick display
    jolly_roger_url: str = ""
    total_bounty: int = 0
    status: str = "active"         # active/disbanded/unknown
    base_island_id: Optional[int] = Field(default=None, foreign_key="island.id")
    parent_crew_id: Optional[int] = Field(default=None, foreign_key="crew.id")
    description: str = ""
    wiki_url: str = ""
    canon_tier: str = CANON_CONFIRMED
    spoiler_chapter: int = 0
    spoiler_episode: int = 0


class DevilFruit(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True)
    name: str
    name_jp: str = ""
    english_name: str = ""
    type: str = "Paramecia"   # Paramecia / Zoan / Logia
    subtype: str = ""         # Mythical Zoan / Ancient Zoan / Special Paramecia / SMILE
    description: str = ""
    awakening_description: str = ""
    is_awakened_known: bool = False
    current_user_id: Optional[int] = Field(default=None, foreign_key="character.id")
    image_url: str = ""
    wiki_url: str = ""
    first_appearance_chapter: int = 0
    canon_tier: str = CANON_CONFIRMED
    spoiler_chapter: int = 0
    spoiler_episode: int = 0


class Haki(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True)
    name: str
    name_jp: str = ""
    type: str = "observation"  # observation / armament / conquerors
    is_advanced: bool = False
    description: str = ""
    canon_tier: str = CANON_CONFIRMED
    spoiler_chapter: int = 0


class Sword(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True)
    name: str
    name_jp: str = ""
    grade: str = "unknown"  # Saijo_O_Wazamono / O_Wazamono / Ryo_Wazamono / Wazamono / unranked / unknown
    owner_id: Optional[int] = Field(default=None, foreign_key="character.id")
    is_cursed: bool = False
    description: str = ""
    image_url: str = ""
    wiki_url: str = ""
    canon_tier: str = CANON_CONFIRMED
    spoiler_chapter: int = 0
    spoiler_episode: int = 0


class Character(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True)
    name: str
    name_jp: str = ""
    epithet: str = ""             # primary alias, e.g. "Straw Hat"
    aliases: str = ""             # comma-separated extra aliases
    race_id: Optional[int] = Field(default=None, foreign_key="race.id")
    origin_island_id: Optional[int] = Field(default=None, foreign_key="island.id")
    status: str = "alive"         # alive / deceased / unknown
    age: str = ""                 # string to allow "?" / "19 (debut)"
    height_cm: int = 0
    birthday: str = ""
    blood_type: str = ""
    gender: str = ""
    occupation: str = ""
    current_crew_id: Optional[int] = Field(default=None, foreign_key="crew.id")
    devil_fruit_id: Optional[int] = Field(default=None, foreign_key="devilfruit.id")
    current_bounty: int = 0       # denormalized copy of latest bounty
    favorite_food: str = ""
    dream: str = ""
    first_appearance_chapter: int = 0
    first_appearance_episode: int = 0
    description: str = ""
    image_url: str = ""
    wiki_url: str = ""
    canon_tier: str = CANON_CONFIRMED
    spoiler_chapter: int = 0
    spoiler_episode: int = 0


class Bounty(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    character_id: int = Field(foreign_key="character.id", index=True)
    amount: int = 0
    is_current: bool = False
    is_frozen: bool = False
    effective_chapter: int = 0
    effective_episode: int = 0
    note: str = ""
    canon_tier: str = CANON_CONFIRMED
    spoiler_chapter: int = 0
    spoiler_episode: int = 0


class Attack(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True)
    name: str
    name_jp: str = ""
    character_id: Optional[int] = Field(default=None, foreign_key="character.id")
    devil_fruit_id: Optional[int] = Field(default=None, foreign_key="devilfruit.id")
    sword_id: Optional[int] = Field(default=None, foreign_key="sword.id")
    haki_id: Optional[int] = Field(default=None, foreign_key="haki.id")
    style: str = ""              # Santoryu / Black Leg / Rokushiki / Gear ...
    description: str = ""
    canon_tier: str = CANON_CONFIRMED
    spoiler_chapter: int = 0
    spoiler_episode: int = 0


class TimelineEvent(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True)
    title: str
    description: str = ""
    in_world_year: int = 0       # years relative to present (negative = past)
    order_index: int = 0
    arc_id: Optional[int] = Field(default=None, foreign_key="arc.id")
    island_id: Optional[int] = Field(default=None, foreign_key="island.id")
    event_chapter: int = 0
    canon_tier: str = CANON_CONFIRMED
    spoiler_chapter: int = 0
    spoiler_episode: int = 0


class GlossaryTerm(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True)
    term: str
    term_jp: str = ""
    category: str = "concept"   # concept / technology / organization / place / power
    definition: str = ""
    canon_tier: str = CANON_CONFIRMED
    spoiler_chapter: int = 0
    spoiler_episode: int = 0


# --- explicit many-to-many join tables -------------------------------------
class CharacterCrew(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    character_id: int = Field(foreign_key="character.id", index=True)
    crew_id: int = Field(foreign_key="crew.id", index=True)
    role: str = ""
    is_current: bool = True
    spoiler_chapter: int = 0


class CharacterHaki(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    character_id: int = Field(foreign_key="character.id", index=True)
    haki_id: int = Field(foreign_key="haki.id", index=True)
    proficiency: str = "basic"   # basic / advanced / master
    note: str = ""
    spoiler_chapter: int = 0


class Relationship(SQLModel, table=True):
    """Directed character relationship for the Bonds of the Sea graph."""
    id: Optional[int] = Field(default=None, primary_key=True)
    from_id: int = Field(foreign_key="character.id", index=True)
    to_id: int = Field(foreign_key="character.id", index=True)
    kind: str = "ally"   # family / crew / mentor / rival / ally / enemy / captor
    label: str = ""
    spoiler_chapter: int = 0


class CoverStory(SQLModel, table=True):
    """The colored cover-page mini-arcs that run parallel to the main story."""
    id: Optional[int] = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True)
    title: str
    featured: str = ""          # comma-separated character names
    chapter_span: str = ""
    summary: str = ""
    significance: str = ""
    order_index: int = 0
    canon_tier: str = "confirmed"
    spoiler_chapter: int = 0
    spoiler_episode: int = 0

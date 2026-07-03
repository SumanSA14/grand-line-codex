# ⚓ Grand Line Codex

**Version 4.1.0** · A **3D**, editorial, spoiler-aware **One Piece fan encyclopedia**.

Pick a ship, watch it turn in 3D, then **scroll to sail a living 3D ocean** past
every island all the way to Laugh Tale. Set how far you've sailed and everything
ahead stays sealed behind "Sea Prism Stone" — then explore characters (with real
photos), Devil Fruits, crews, bounties, Haki, cover-story side-adventures, and the
whole voyage, in a clean **light-editorial** interface, without ever getting spoiled.

> Fan project. One Piece © Eiichiro Oda / Shueisha / Toei Animation. Not
> affiliated. Lore is fan-curated. Character images are hot-linked from the
> community wiki (proxied at runtime, never permanently rehosted) and remain
> © their owners.

---

## ✨ Features

- **3D editorial landing page** — a full-bleed hero where a **real-time 3D ship
  sails a live ocean** behind a stylised **ONE PIECE** wordmark and a huge lowercase
  display headline, plus a **"meet the crew"** band where the Straw Hats' real photos
  idle-animate (Luffy's hungry, Zoro's lost…), an epithet marquee, big stat callouts,
  and scroll-reveal feature sections.
- **Anime-accurate 3D ships** — recognisable figureheads (Going Merry's ram, the
  Thousand Sunny's lion, Moby Dick's whale) and **Jolly Roger flags** (the Straw Hat
  skull-and-straw-hat, and per-ship crests) painted on the flag and mainsail; the
  ship rides *on* the swell (never sinks through it).
- **Real character photos** — official anime art on every card, Wanted poster,
  the Gallery and the Crew Builder, with a stylised monogram fallback. Served
  through a backend image proxy so they always load.
- **Sail the Grand Line in 3D** (`/world`) — pick one of **10 ships**, each
  rebuilt as a **real-time 3D model** (planked hull, billowing multi-sails that
  ripple, a waving flag, a figurehead — the Polar Tang is a diving submarine with
  glowing portholes), preview it turning in 3D, then **scroll or press ↓** to sail
  it across a **shader-driven 3D ocean** (rolling swell, sun glints, foam) that the
  ship physically rides. Each **island is its own bespoke 3D place** — Foosha's
  windmill, Arlong Park, Drum's castle, Alabasta's palace, Water 7's canals, Enies
  Lobby's tower, Thriller Bark's ghost-ship, **Zou the walking elephant**, Wano,
  Whole Cake, Laugh Tale's glowing crown — while the **sky and sea recolour by region**,
  seagulls wheel overhead, the **faces you'll meet** appear, and a Log Pose tracks
  your progress. **Scroll-snap** clicks each island into place, **region-shifting
  ambient music** (toggle) plays, and a **"Name That Island"** mini-game is a tap away.
  **Fire the cannons** (🔥 / Space) for broadside cannonballs with splashes and a boom,
  and a **Voyage Logbook** stamps every island you chart (X/29) — reach Laugh Tale to
  unlock a Pirate-King celebration. Hunt the **glowing Poneglyphs** hidden on key
  islands (click them to decipher), and **save a shareable voyage card** (📸) of your
  run as a PNG. There's real **open sea between islands** now, where random
  **encounters** play out (a Sea King, a Marine patrol, a squall, island whales…),
  and a **day→night cycle** sweeps the whole voyage — the sky darkens, stars come
  out, and the New World glows in the dark.
- **Drop anchor & explore** — every island has a rich page: *what happened
  here*, a timeline of **key moments**, **trivia**, and a **"notable faces"**
  gallery (with photos).
- **"Which One Piece character are you?"** (`/persona`) — a **10-question**
  personality quiz that reveals your match (from 20+ characters) with their
  photo and bounty.
- **Crew vs Villain** (`/showdown`) — a challenger appears (Kaido, Big Mom,
  Blackbeard, Lucci…); assemble a crew of up to five from the whole roster and see
  if their combined power/Haki/Devil-Fruit edge can win, with a generated battle
  verdict. Reroll the villain and try again.
- **Gallery** (`/gallery`) — a dense photo wall of the whole cast with a
  filterable lightbox.
- **Cover-story side-adventures** (`/cover-stories`) + **named
  attacks/techniques** on every major character's profile.
- **Sea Prism Stone spoiler shield** — set a manga-chapter ceiling once; the
  whole site re-renders to hide anything past it (enforced server-side).
- **Canon-certainty grading** — every fact badged Canon / SBS / Databook /
  Implied / Fan theory.
- **Databases** — Characters, Devil Fruits (Paramecia/Zoan/Logia + awakenings),
  Crews & organizations, Bounties, Arcs & Sagas, Timeline, Haki, World Map &
  islands, Meito (swords), Races, Glossary.
- **Interactive tools** — ⚔️ Compare mode · 🕸️ Bonds-of-the-Sea relationship
  graph (force-directed) · 📊 Tier-List Forge (drag & drop) · 🏴‍☠️ Crew Builder
  with a **downloadable photo poster wall** · 📜 Wanted Poster Studio (build a
  poster for any character — or yourself — and export a PNG with the photo).
- **Extras** — Den Den Mushi ⌘K search · bounty leaderboard with a timeline
  scrubber · daily quiz · My Logbook (favorites) · day/night theme · a hidden
  Gear-5 Konami easter egg.

## 🎨 Design

A light, airy **editorial** identity (inspired by 3D-scroll product sites): huge
**lowercase display headlines**, generous whitespace, a minimal wordmark nav with a
pill CTA, **Archivo + Anton + Manrope** type, and a **sea-mist white** palette with
charcoal ink, a bold **Nika-red** accent, and ocean-teal / treasure-gold supports.
Real-time 3D (three.js / React Three Fiber) scenes scrub and animate as you scroll.
Light + dark ("Florian Triangle night") themes.

## 🧱 Stack

- **Backend:** FastAPI + SQLModel + SQLite (`backend/`, port 8000)
- **Frontend:** Vite + React + TypeScript + Tailwind CSS (`frontend/`, port 5175)
- **3D:** three.js + React Three Fiber + drei (procedural ships, a custom GLSL
  ocean-wave shader, procedural islands)
- No login required — spoiler ceiling & favorites live in `localStorage`.

---

## 🚀 Run it

### 1. Backend (port 8000)

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows  (macOS/Linux: source venv/bin/activate)
pip install -r requirements.txt
python -m app.seed             # build + seed the SQLite database (run once)
python -m uvicorn app.main:app --port 8000
```

API docs: http://127.0.0.1:8000/docs

### 2. Frontend (port 5175)

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5175** — the dev server proxies `/api` to the backend,
so just start both and go. On Windows, `start.ps1` launches both at once.

### (Optional) Refresh character images

Images are cached in `backend/app/images.json` and already seeded. To re-pull
them from the wiki:

```bash
cd backend
python -m app.fetch_images   # rebuilds images.json
python -m app.seed           # re-seeds image_url
```

---

## 📁 Layout

```
one piece/
├── backend/
│   ├── app/
│   │   ├── models.py        # SQLModel tables (spoiler_chapter on every row)
│   │   ├── database.py      # SQLite engine
│   │   ├── seed.py          # curated core + _merge_expansion() + _merge_content()
│   │   ├── main.py          # FastAPI routes, spoiler-gating, /api/img proxy
│   │   ├── fetch_images.py  # pulls character art from the wiki -> images.json
│   │   ├── fetch_ships.py   # ship metadata (art now drawn in the frontend)
│   │   ├── expansion.json   # fact-checked bulk data (characters, fruits, …)
│   │   ├── content.json     # attacks + cover-stories
│   │   ├── images.json      # character slug -> wiki image URL
│   │   ├── ships.json       # 10 voyage ships (name, crew, blurb)
│   │   └── island_lore.json # per-island "what happened", events, residents, trivia
│   └── requirements.txt
└── frontend/
    └── src/
        ├── api.ts            # react-query hooks (inject the spoiler ceiling)
        ├── store.tsx         # spoiler ceiling + logbook + theme (localStorage)
        ├── lib/ships3d.ts    # per-vessel 3D colour / rig config
        ├── components/
        │   ├── Ship3D.tsx        # procedural 3D ship (hull, sails, flag, sub, skiff)
        │   ├── VoyageCanvas.tsx  # the scroll-driven 3D voyage scene
        │   ├── HeroShip.tsx      # the landing-page 3D ship hero
        │   └── three/            # Ocean (GLSL wave shader), GradientSky, Island3D
        └── pages/             # Home (3D hero), World (3D voyage), Gallery, … + tools/
```

## 📚 Data & adding more lore

Currently charted: **214 characters (with photos), 85 Devil Fruits, ~123 named
attacks, 13 cover-stories, 42 islands, 13 meito, 37 glossary terms, 14 timeline
events** and ~210 relationships — up to ~Ch. 1130 (Egghead).

Data is merged at seed time from:
- **`seed.py`** — the hand-curated core (plain Python lists).
- **`expansion.json`** — fact-checked bulk entities, merged by `_merge_expansion()`.
- **`content.json`** — attacks + cover-stories, merged by `_merge_content()`.
- **`images.json`** — character image URLs.

All merges dedup by slug. To add lore: append to a list in `seed.py` (or to the
JSON files), set its `spoiler_chapter` (0 = always visible), then re-run
`python -m app.seed`. If you add content past the current ceiling, bump
`LATEST_CHAPTER` in `frontend/src/store.tsx` and `latest_chapter` in
`app/main.py` so it's reachable on the spoiler slider.

---

## 🗒️ Changelog

### 4.1.0 — Adaptive graphics quality
- **The 3D scenes now tune themselves to your GPU.** A frame-rate monitor watches
  both the voyage and the landing hero: if the frame rate dips it steps quality
  down (first the atmosphere particles and pixel ratio, then shadows and the
  post-processing stack), and steps back up when there's headroom. If it keeps
  bouncing it locks to the stable low tier — so the site stays smooth on modest
  laptops while still looking maximal on strong GPUs.

### 4.0.1 — Water restored + smoother frame rate
- **Fixed the invisible ocean** — a v4.0.0 shader variable was named `patch`,
  which is a *reserved keyword* in WebGL2's shader language, silently killing the
  whole water shader at runtime (the ship looked like it floated in air). Renamed;
  all other shaders swept for reserved words.
- **Smoother on modest GPUs** — halved the shadow-map resolution, capped the
  render pixel-ratio at 1.5×, reduced anti-aliasing samples, and lightened the
  sky-cloud noise — same look, much less GPU work.

### 4.0.0 — The next-gen pass: real shadows, living sky, elevated UI
- **Real-time soft shadows** — the sun now casts true dynamic shadows across the
  whole voyage and the landing hero: sails shade the deck, masts stripe the hull,
  buildings and trees ground themselves on the beach — and the shadows stretch and
  soften as the sun sinks into night.
- **A living sky** — procedural clouds now **drift across the skydome**, shaded
  underneath, silver-lined when they pass near the sun, and automatically darkening
  through the day→night cycle; the sky burns **golden-hour warm** as the sun drops
  toward the horizon.
- **Filmic ocean** — the fine wave shimmer now fades with distance (a calm,
  photographic horizon) and slow light patches breathe across the open sea.
- **Elevated UI everywhere** — an ultra-subtle **filmic grain** over the whole app
  (matching the 3D grade), **cascading card grids** (Characters, Devil Fruits,
  Gallery stagger in), animated **nav underlines**, springy dropdown pop-in with
  backdrop blur, a refined custom **scrollbar**, glowing primary buttons and
  deeper card-hover shadows — all reduced-motion aware.
- **Hardening (11 review fixes)** — islands raised fully clear of the highest
  wave crest (beaches never flood), port-side islands can no longer drift into
  the ship's lane, the skydome's sun was **un-mirrored** so the visible sun now
  matches the shadow direction and the water's glitter road, night clouds dim
  with the sky instead of glowing, the shadow frustum covers approaching islands,
  the nav dropdowns are keyboard-accessible (Enter/Escape + ARIA), dark-mode
  scrollbar is actually visible, and long-session shader precision is safeguarded.

### 3.10.0 — Islands that float + more showcase villages
- **Islands sit *on* the sea** — every island now has a solid underwater
  foundation, and non-floating islands ride just above the waterline, so they
  look like they're floating on the water instead of sinking into it (Sky isles,
  Fish-Man Island's bubble and Zou the walking elephant keep their own waterline).
- **Five more villages rebuilt to showcase level** — **Water 7** (a great fountain
  city of stacked, rooftop-ringed tiers with a ring canal, bridges and the sea-train
  track), **Drum Island** (the towering Drum Rockies peaks with Dr. Kureha's castle
  and a snowy village), **Fish-Man Island** (a grander Ryugu Palace, a glowing
  Sunlight Tree and a coral garden), **Skypiea** (the Giant Jack beanstalk, the
  Upper Yard tree and the golden Bell of Shandora) and **Enies Lobby** (the Tower of
  Justice, the courthouse and the great Gates of Justice).

### 3.9.0 — Grander islands & ships + the Saga journey
- **Bigger, more-defined villages** — every island is larger and now rings itself
  with **coastal rocks and sea stacks** and a wider beach; the showcase islands
  (Foosha, Alabasta's Alubarna, Wano's Flower Capital, Marineford HQ) were rebuilt
  taller and richer, closer to the anime.
- **Bigger, more-defined ships** — the galleons gained **hull planking, gun ports
  with cannon barrels, deck railings, a stern rudder, lit stern-cabin windows and
  mast pennants**, and the whole fleet was scaled up (still riding *on* the swell).
- **"Explain the arc"** — dropping anchor at any island now opens with an **About
  the arc** panel: which saga it belongs to, its theme, and a spoiler-conscious
  summary of what that stretch of the journey is about.
- **The Grand Line, saga by saga** — the **Arcs & Sagas** page (`/sagas`) is
  rebuilt as a cinematic **journey timeline**: every saga with an accent-coloured
  node, a rich blurb, chapter range, and links into each island — a fan's map of
  the whole adventure from Foosha toward Laugh Tale.

### 3.8.0 — Wake, spray & light shafts
- **Ship wake in motion** — the flat wake plane is gone; the ship now trails a
  **procedural Kelvin-V foam wake** (two diverging foam lines, turbulent churn
  right behind the hull, scrolling foam inside the V, fading to nothing astern)
  plus a puff of **bow spray** kicked up where the hull cuts the water.
- **Crepuscular light shafts** — faint god-ray streaks now radiate from the sun
  across the sky (computed deterministically in the sky shader, so no blind-tuned
  post effect).
- **Whitecaps** — the higher wave crests now break into intermittent white flecks
  for a busier, more alive sea.

### 3.7.0 — Next-gen cinematic pass
- **Physical sky** — the skydome gained a real **sun disc**, atmospheric
  scattering **glow + halo**, a warm **horizon haze** band, and gradient
  **dithering** (no more colour banding). The sun's position drives the sky, the
  light, and the water together.
- **Next-gen water** — the ocean now does **true reflections** (the view is
  bounced off the surface to sample the live sky gradient), **subsurface
  scattering** so wave crests glow translucent when backlit by the sun, a sharper
  third **detail-normal octave**, and a **sun-glitter road** that lowers toward the
  horizon as day turns to night. Still fragment-only — the ship rides the real swell.
- **Lens & grade** — added subtle **chromatic aberration** (edge-weighted) and
  re-tuned the bloom so the new sun reads as a cinematic flare; stronger
  environment reflections and a firmer cool **rim light** for subject separation;
  clouds got a shadowed **underbelly** for real volume.
- **Fixed a latent water bug** — the ocean was lighting a *view-space* normal with
  *world-space* vectors, so reflections/highlights drifted with the camera; now
  world-space throughout, so the sun's glitter stays pinned where the sun actually is.

### 3.6.0 — Fully dynamic UI + more atmosphere
- **Living UI everywhere** — a slowly-drifting ambient aurora behind every page,
  an **animated page transition** on every route change, a top **scroll-progress
  bar**, a **condensing header** on scroll, **count-up** stat numbers, images that
  **fade in** as they load, and press feedback on buttons.
- **More cinematic 3D** — added **atmospheric particles** (sea-spray / dust motes)
  and a subtle **film-grain** over the voyage + hero.

### 3.5.0 — Full map, free-look & interactive encounters
- **All 29 islands are now bespoke** — added one-off models for the last eight:
  the Baratie fish-restaurant, Little Garden (volcanoes + dinosaurs), Skypiea
  (beanstalk + angel isle), Wano (Fuji + pagodas + torii + blossoms), Punk Hazard
  (fire/ice split + lab), Egghead (Vegapunk lab-head), Fish-Man Island (bubble +
  Ryugu Palace + the Sunlight Tree), and Laugh Tale (a glowing golden tree + light beams).
- **Free-look camera** — move the pointer while sailing to look around; a damped
  offset layered on the scroll-driven course (doesn't interrupt sailing).
- **Interactive encounters** — the open-sea scenarios now offer **⚔️ Fight / 🏳️ Flee /
  🔍 Investigate**, each with its own outcome, recorded in a persisted voyage log.

### 3.4.0 — Cinematic graphics
- **Full post-processing pipeline** on the voyage + hero: **bloom**, a filmic
  **colour grade** (contrast + saturation), a shader **vignette**, and multisampling
  anti-aliasing over the renderer's ACES tone mapping.
- **PBR reflections** — a procedural image-based environment (no external assets)
  so the ships and islands catch real light and sheen.
- **Richer water** — fine detail-normal sparkle plus a glossy sky/horizon
  reflection (fragment-only, so the ship keeps riding the true swell).
- The 3D bundle grew but stays **lazy-loaded**, so the initial page is still light.

### 3.3.0 — Every village its own place
- **Bespoke 3D islands** — each iconic island is now its own recognisable place
  instead of a shared archetype: Foosha's windmill, Shells Town's Marine base +
  axe platform, Arlong Park, Loguetown's execution platform, Drum's castle on the
  snowy Rockies, Alabasta's domed palace, Water 7's canals + sea-train, Enies
  Lobby's Tower of Justice, Thriller Bark's giant ghost-ship, Sabaody's mangroves +
  bubbles, Amazon Lily, Marineford HQ, Dressrosa's colosseum, **Zou — the giant
  walking elephant Zunesha** carrying its forest, and more. (Islands are now mounted
  only near the ship — much lighter + faster.)
- **Anime-truer ships** — a bowsprit + jib, a crow's nest, a gunwale rail, and a
  bigger Jolly Roger on the mainsail.
- **Graphics polish** — animated shore-foam rings around each island and a subtle
  cinematic vignette over the voyage.

### 3.2.0 — Open sea, day→night & Crew vs Villain
- **Crew vs Villain** (`/showdown`) — a new mini-game: a random antagonist appears,
  you assemble a crew of up to five, and a power/Haki/Fruit model decides the fight
  with a generated verdict + narrative.
- **Open-sea legs + encounters** — real distance between islands now, with random
  scenarios on each leg (Sea King, Marine patrol, squall, island whales, message in
  a bottle, a strange current) — banner **and** a 3D event in the water. Scroll-snap
  now rests at leg midpoints so you can pause on the open sea.
- **Day→night cycle** — the sky, sea and sunlight shift from day to dusk to night
  across the voyage, with a star field fading in and glowing islands in the dark.
- **Water sun-road** — a broad reflected-sun highlight streaks across the swell.
- **Code-splitting** — the 3D (three.js / R3F) is now lazy-loaded, cutting the
  initial JS from ~343 KB to ~100 KB gzip; non-3D pages never download three.
- Enabled `preserveDrawingBuffer` on the 3D canvases (also powers the voyage-card PNG).

### 3.1.0 — Anime ships, the crew & the Poneglyph hunt
- **Anime-accurate ships** — real 3D figureheads (Merry's ram, Sunny's lion,
  Moby Dick's whale) and **Jolly Roger flags** (Straw Hat skull-and-straw-hat +
  per-ship crests) drawn onto the flag and mainsail; the ship now rides **on** the
  swell instead of sinking through it, with a soft contact shadow.
- **One Piece logo** — an original stylised wordmark on the landing hero.
- **Meet the crew** — a landing band of the Straw Hats' real photos that idle-animate
  with playful captions.
- **Poneglyph hunt** — glowing red Poneglyphs hidden on key islands; click to decipher
  (persisted), with a HUD counter.
- **Shareable voyage card** — export a PNG of your run (ship, islands charted,
  Poneglyphs, % to Laugh Tale).
- **Graphics pass** — ACES tone mapping, a rim light for depth, a richer water shader
  (sun glitter + stronger foam), and a contact shadow under the ship. (A bloom
  post-process was trialled but removed — it was heavy and unstable; the glow now
  comes from bright emissives + water glitter.)

### 3.0.1 — Logbook, cannons & richer islands
- **Fire the cannons** — 🔥 / Spacebar fires alternating **broadside** cannonballs
  with water splashes and a procedural boom.
- **Voyage Logbook** — every island you sail to is stamped as *charted* (persisted),
  shown as a HUD counter; charting all 29 unlocks a "The One Piece is real!" celebration.
- **Richer 3D islands** — winter now has falling snow, snowy pines, a log cabin and a
  frozen pond; faceted low-poly shading + per-archetype landmarks across desert (oasis),
  Wano (torii + blossoms), fortress (keep, battlements, flags), undersea (giant clam),
  a long-neck dino, and more.
- **Readability fix** — the scroll-reveal could leave text stuck at `opacity: 0`
  (the spoiler section was invisible). `Reveal` now reveals eagerly with a safety
  fallback so content can never stay hidden.

### 3.0.0 — Into the third dimension
- **Everything is 3D.** Ships are now real-time **three.js / React Three Fiber**
  models (procedural planked hulls, rippling multi-sails, waving flags; a diving
  submarine and a one-sail skiff), and **"Enter the Grand Line" is a scroll-driven
  3D voyage** — a custom **GLSL ocean shader** the ship physically rides, **3D
  islands** rising per archetype, **region-based sky/sea recolouring**, seagulls
  and drifting clouds. The landing page opens on a 3D ship sailing a live ocean.
- **Full light-editorial redesign** (inspired by 3D-scroll product sites): huge
  **lowercase display headlines**, a **sea-mist white** palette, a minimal wordmark
  nav with a pill CTA, and retuned design tokens applied site-wide (one change to
  the shared `PageHeader` re-skins every page).
- Added the 3D stack and `Ship3D` / `VoyageCanvas` / `HeroShip` / `three/*`
  components; the 2D `AnimatedShip` lives on as the selector thumbnails.

### 2.5.0 — A living voyage
- **Every island resident is now a real photo** — pulled ~50 supporting
  characters (Cobra, Pell, Makino, Zeff, Bellemere, Kuro, the Boa sisters,
  Inuarashi & Nekomamushi, Vergo…) into the roster (**214 characters**), and the
  backend now resolves resident names/aliases (e.g. "Mr. 3", "Oden Kozuki") to
  their cards.
- **Region-shifting ambient music** — a procedural Web-Audio soundscape (sea bed
  + a pad whose key changes per region); toggle 🔈.
- **Scroll-snap** — the voyage eases each island into place when you stop.
- **"Name That Island"** mini-game — guess the island from its scene; score & streak.

### 2.4.0 — Realistic ships
- `AnimatedShip` rebuilt with far more detail and motion: planked hulls with
  gun ports & stern cabins, billowing **mainsail + topsail + mizzen + jib**,
  rigging, crow's nests, waving flags, **bow spray, circling seagulls** and
  water glints (a `full` mode for the voyage, compact for the selector). The
  submarine gets a periscope glint, glowing portholes and propeller wash.

### 2.3.0 — Living islands
- Every island now has **"what happened here" lore** (`island_lore.json`,
  served via `/api/islands/{slug}`): a summary, a **key-moments timeline**,
  **trivia**, and **notable residents resolved to character photos**.
- The voyage shows a **"who you'll meet"** row of resident faces at each island.
- **Richer, colour illustrated island scenes** (`IslandScene`) — desert dunes &
  pyramids, snowy peaks, Wano pagoda & blossoms, undersea coral, cake tiers, a
  Marine fortress, and more.
- The personality quiz expanded to **10 questions / 20+ possible results**.

### 2.2.0 — Animated voyage, more crew
- `/world` rebuilt as a **vertical scroll-down voyage**: the ship sails *down*
  as you scroll or press ↓/↑, and each island renders as a **dynamic illustrated
  town scene** (`IslandScene`) that changes per island.
- Ships are now **hand-drawn animated SVGs** (`AnimatedShip`) — billowing sails,
  waving flags, bobbing hulls, wakes (and a diving submarine) — not photos.
- New interactive **"Which One Piece character are you?"** personality quiz.
- Roster grown to **163 characters** (Skypiea, Galley-La, Thriller Bark, Impel
  Down, Baroque Works, more Marines/Revolutionaries/Charlottes/Egghead, giants…),
  all with photos; **76 Devil Fruits**.

### 2.1.0 — Sail the Grand Line
- Rebuilt `/world` as a **scroll-driven voyage**: choose one of 10 real ships
  (`fetch_ships.py` → `ships.json` → `/api/ships`) and sail it across a parallax
  ocean past every island, with a region-shifting sky and a Log Pose progress
  meter to Laugh Tale.

### 2.0.0 — Cinematic redesign
- Rebuilt the UI in a cinematic, modern style (Archivo/Anton/Manrope, Nika-red
  accent, image-forward cards, scroll-reveal motion).
- New scroll-driven **landing page** with a parallax floating poster.
- **Real character photos** everywhere, via a same-origin backend image proxy
  (`/api/img`) that sidesteps wiki hot-link blocking, with monogram fallback.
- New **Grand Line world** map (`/world`), **Gallery** (`/gallery`), and
  **Cover-Stories** (`/cover-stories`) pages.
- **Named attacks/techniques** added to character profiles (~123 moves).
- Crew Builder now shows photos and exports a **poster wall** PNG; Poster Studio
  can base a poster on any character (photo included in the PNG export).

### 1.1.0 — Expansion + polish
- Grew the dataset to 111 characters / 61 fruits / 42 islands via a fact-checked
  data pipeline (`expansion.json`).
- Earlier "Wanted Poster × Sea Chart" parchment design pass.

### 1.0.0 — Initial release
- FastAPI + SQLite backend with server-side spoiler-gating, search, compare,
  relationship graph, bounty scrubber, quiz.
- React + Tailwind frontend with all core encyclopedia pages and tools.

## 🔭 Roadmap ideas

- Optional **Den Den Mushi AI** lore chatbot (local Ollama RAG) — the backend is
  structured so it can be layered on without touching the rest.
- Multiple images / per-character photo galleries.
- Persist favorites & progress to an account.

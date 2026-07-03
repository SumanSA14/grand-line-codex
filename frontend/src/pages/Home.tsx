import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { useMeta, useCharacters } from "../api";
import { berry, berryShort } from "../lib/format";
import { Reveal } from "../components/Reveal";
import { CharacterImage } from "../components/CharacterImage";
import { CountUp } from "../components/ui";
import { OnePieceLogo } from "../components/OnePieceLogo";
import { DF_TYPE_STYLE } from "../lib/format";

// lazy so three.js only loads with the hero (keeps the initial paint light)
const HeroShip = lazy(() => import("../components/HeroShip").then((m) => ({ default: m.HeroShip })));

const CREW: { re: RegExp; cap: string; emoji: string; anim: string }[] = [
  { re: /luffy/i, cap: "is hungry again", emoji: "🍖", anim: "crew-bob" },
  { re: /zoro/i, cap: "got lost. again", emoji: "🧭", anim: "crew-wiggle" },
  { re: /^nami| nami/i, cap: "smells treasure", emoji: "💰", anim: "crew-pop" },
  { re: /usopp/i, cap: "caught a 'fever'", emoji: "🤧", anim: "crew-peek" },
  { re: /sanji/i, cap: "is in loooove", emoji: "💘", anim: "crew-wiggle" },
  { re: /chopper/i, cap: "is just adorable", emoji: "🦌", anim: "crew-bob" },
  { re: /robin/i, cap: "knows your secret", emoji: "📖", anim: "crew-pop" },
  { re: /franky/i, cap: "is SUPER!!", emoji: "🤖", anim: "crew-peek" },
  { re: /brook/i, cap: "yohohoho~", emoji: "🎻", anim: "crew-spin" },
];

export default function Home() {
  const meta = useMeta();
  const top = useCharacters({ sort: "bounty_desc" });
  const chars = top.data?.results ?? [];
  const emperors = chars.slice(0, 6);
  const counts = meta.data?.counts;
  const highest = chars[0]?.current_bounty ?? 5564800000;

  const stats = [
    { n: counts?.characters ?? 214, label: "Characters charted" },
    { n: counts?.devil_fruits ?? 85, label: "Devil Fruits" },
    { n: counts?.islands ?? 42, label: "Islands & seas" },
    { n: 1130, label: "Chapters covered" },
  ];

  return (
    <div className="overflow-hidden">
      {/* ============================ HERO — 3D ship ============================ */}
      <section className="relative flex min-h-[92vh] items-center">
        <div className="absolute inset-0">
          <Suspense fallback={<div className="h-full w-full bg-gradient-to-b from-[#bfe6ff] via-[#dff1f6] to-[#e8f6ff]" />}>
            <HeroShip slug="thousand-sunny" />
          </Suspense>
        </div>
        {/* legibility scrim */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-parchment-100 via-parchment-100/55 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-parchment-100 to-transparent" />

        <div className="relative mx-auto w-full max-w-[1500px] px-6 lg:px-10">
          <div className="max-w-2xl">
            <OnePieceLogo className="mb-5 w-[clamp(220px,32vw,380px)] drop-shadow-[0_10px_24px_rgba(0,0,0,0.22)]" />
            <p className="eyebrow mb-5">The fan encyclopedia · in 3D</p>
            <h1 className="display text-[17vw] leading-[0.86] sm:text-8xl lg:text-9xl">
              <span className="block text-ink-soft">sail the</span>
              <span className="block text-ink">grand line<span className="text-pirate">.</span></span>
            </h1>
            <p className="lead mt-6 max-w-lg">
              Every pirate, Devil Fruit, island and bounty in one cinematic codex — sail a living 3D ocean,
              and keep a spoiler shield over everything past where <em>you've</em> charted.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/world" className="btn btn-primary h-12 px-6 text-sm">🧭 Enter the Grand Line</Link>
              <Link to="/characters" className="btn btn-dark h-12 px-6 text-sm">Explore the crew ▸</Link>
            </div>
            <div className="mt-8 flex items-center gap-2 text-sm text-ink-faint">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-pirate" />
              Spoiler-safe · set your chapter anytime · drag to spin the ship
            </div>
          </div>
        </div>

        {/* epithet marquee */}
        <div className="absolute bottom-0 left-0 w-full overflow-hidden border-t border-ink/[0.07] bg-white/60 py-2 backdrop-blur">
          <div className="flex w-max animate-marquee gap-8 whitespace-nowrap font-stamp text-xs font-bold uppercase tracking-[0.2em] text-ink-faint">
            {[...Array(2)].flatMap((_, k) =>
              ["Pirate King", "Straw Hat", "Fire Fist", "Surgeon of Death", "Hawk Eyes", "Red-Haired", "Pirate Hunter", "Cat Burglar", "Soul King", "Knight of the Sea", "Heavenly Demon", "Sun God Nika"].map((e, i) => (
                <span key={`${k}-${i}`}>{e} <span className="text-pirate">✦</span></span>
              )),
            )}
          </div>
        </div>
      </section>

      {/* ============================ STATS ============================ */}
      <section className="border-y border-ink/[0.07] bg-white py-16">
        <div className="mx-auto grid max-w-[1500px] grid-cols-2 gap-8 px-6 lg:grid-cols-4 lg:px-10">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 80}>
              <div>
                <CountUp to={s.n} suffix="+" className="nums block font-poster text-5xl text-ink lg:text-6xl" />
                <p className="mt-1 text-sm uppercase tracking-widest text-ink-faint">{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <div className="mx-auto mt-12 flex max-w-[1500px] flex-col items-start justify-between gap-4 px-6 lg:flex-row lg:items-center lg:px-10">
            <p className="font-display text-2xl font-extrabold lg:text-3xl">The highest bounty ever issued</p>
            <CountUp to={highest} format={berry} className="nums font-poster text-4xl text-pirate lg:text-5xl" />
          </div>
        </Reveal>
      </section>

      {/* ======================= THE CREW (animated) ======================= */}
      <section className="py-24">
        <div className="mx-auto max-w-[1500px] px-6 lg:px-10">
          <Reveal>
            <p className="eyebrow">Meet the crew</p>
            <h2 className="display mt-2 text-4xl sm:text-6xl">they're always up to something.</h2>
            <p className="lead mt-3 max-w-xl">Hover to say hi. The Straw Hats never sit still.</p>
          </Reveal>
          <div className="mt-12 flex flex-wrap justify-center gap-x-8 gap-y-10">
            {CREW.map((m, i) => {
              const c = chars.find((x) => m.re.test(x.name));
              if (!c) return null;
              return (
                <Reveal key={c.slug} delay={i * 50}>
                  <Link to={`/characters/${c.slug}`} className="group block w-28 text-center">
                    <div className={`mx-auto h-28 w-28 ${m.anim} transition group-hover:[animation-play-state:paused]`} style={{ animationDelay: `${i * 0.2}s` }}>
                      <div className="h-full w-full overflow-hidden rounded-full border-4 border-white bg-florian-800 shadow-lift ring-1 ring-ink/10 transition group-hover:scale-110 group-hover:ring-2 group-hover:ring-pirate">
                        <CharacterImage src={c.image_url} name={c.name} />
                      </div>
                    </div>
                    <p className="mt-3 font-display text-sm font-extrabold text-ink">{c.name.split(/\s+/).pop()}</p>
                    <p className="text-xs text-ink-faint">{m.cap} {m.emoji}</p>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ======================= MOST WANTED ======================= */}
      <section className="py-24">
        <div className="mx-auto max-w-[1500px] px-6 lg:px-10">
          <Reveal>
            <p className="eyebrow">Most Wanted</p>
            <h2 className="display mt-2 text-4xl sm:text-6xl">they rule the new world.</h2>
            <p className="lead mt-3 max-w-xl">
              The Four Emperors and the legends whose bounties shook the World Government.
            </p>
          </Reveal>
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {emperors.map((c, i) => (
              <Reveal key={c.slug} delay={i * 70}>
                <Link to={`/characters/${c.slug}`} className="group block">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-florian-800 shadow-card">
                    <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
                      <CharacterImage src={c.image_url} name={c.name} />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/15 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3">
                      <p className="font-display text-sm font-extrabold text-white line-clamp-1">{c.name}</p>
                      <p className="nums font-poster text-sm text-treasure-light">{berryShort(c.current_bounty)}</p>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <Link to="/bounties" className="codex-link mt-8 inline-block text-lg">See the full bounty leaderboard ▸</Link>
          </Reveal>
        </div>
      </section>

      {/* ======================= DEVIL FRUITS ======================= */}
      <section className="border-y border-ink/[0.07] bg-white py-24">
        <div className="mx-auto max-w-[1500px] px-6 lg:px-10">
          <Reveal>
            <p className="eyebrow">The Cursed Fruits</p>
            <h2 className="display mt-2 text-4xl sm:text-6xl">eat one. the sea rejects you forever.</h2>
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { t: "Paramecia", d: "Superhuman powers — rubber, strings, quakes, mochi. The most varied class.", e: "🌀" },
              { t: "Zoan", d: "Become a beast. Ancient dinosaurs and Mythical gods like Nika and the Phoenix.", e: "🐉" },
              { t: "Logia", d: "Become an element itself — fire, light, magma, darkness. Nearly untouchable.", e: "🔥" },
            ].map((f, i) => (
              <Reveal key={f.t} delay={i * 90}>
                <Link to={`/devil-fruits?type=${f.t}`} className="group block h-full rounded-3xl border border-ink/[0.07] bg-parchment-100 p-7 transition hover:-translate-y-1 hover:shadow-lift">
                  <div className="text-5xl">{f.e}</div>
                  <div className="mt-4 flex items-center gap-2">
                    <span className={`chip ${DF_TYPE_STYLE[f.t]}`}>{f.t}</span>
                  </div>
                  <p className="mt-3 text-ink-soft">{f.d}</p>
                  <span className="mt-4 inline-block font-stamp text-sm font-bold uppercase tracking-wide text-pirate group-hover:underline">Browse {f.t} ▸</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ======================= GRAND LINE TEASER ======================= */}
      <section className="relative overflow-hidden py-28">
        <div className="pointer-events-none absolute inset-0" style={{
          background: "radial-gradient(70% 120% at 50% 0%, rgba(31,160,179,0.16), transparent 60%)",
        }} />
        <div className="relative mx-auto max-w-[1500px] px-6 text-center lg:px-10">
          <Reveal>
            <p className="eyebrow">A tiny One Piece world · now in 3D</p>
            <h2 className="display mx-auto mt-2 max-w-3xl text-4xl sm:text-6xl">chart the whole voyage — foosha to laugh tale.</h2>
            <p className="lead mx-auto mt-4 max-w-xl">
              Pick any ship, watch it turn in 3D, then scroll to sail a real 3D ocean past every island in order —
              following the Log Pose toward the final island.
            </p>
            <Link to="/world" className="btn btn-primary mt-8 h-12 px-7 text-sm">🧭 Enter the Grand Line</Link>
          </Reveal>
        </div>
      </section>

      {/* ======================= SPOILER SHIELD ======================= */}
      <section className="border-y border-ink/[0.07] bg-white py-24">
        <div className="mx-auto grid max-w-[1500px] items-center gap-12 px-6 lg:grid-cols-2 lg:px-10">
          <Reveal>
            <p className="eyebrow">Sea Prism Stone</p>
            <h2 className="display mt-2 text-4xl sm:text-6xl">never get spoiled again.</h2>
            <p className="lead mt-4">
              Manga readers are hundreds of chapters ahead of anime watchers. Set how far you've sailed once,
              and the entire codex re-renders — future bounties, Devil Fruit awakenings, deaths and reveals all
              stay sealed until you reach them.
            </p>
            <p className="mt-4 text-sm text-ink-faint">Tap <span className="font-semibold text-pirate">🏴 No-Spoiler</span> in the top bar to set your chapter.</p>
          </Reveal>
          <Reveal delay={120}>
            <div className="grid grid-cols-2 gap-4">
              {[
                { k: "Confirmed", v: "Manga panel canon" },
                { k: "SBS", v: "Oda's Q&A corner" },
                { k: "Databook", v: "Vivre Card stats" },
                { k: "Implied", v: "Panel evidence" },
              ].map((b) => (
                <div key={b.k} className="rounded-2xl border border-ink/[0.07] bg-parchment-100 p-5">
                  <p className="font-poster text-xl text-pirate">{b.k}</p>
                  <p className="text-sm text-ink-soft">{b.v}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ======================= EXPLORE GRID ======================= */}
      <section className="py-24">
        <div className="mx-auto max-w-[1500px] px-6 lg:px-10">
          <Reveal><h2 className="display text-4xl sm:text-6xl">chart your course.</h2></Reveal>
          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {[
              { to: "/characters", t: "Characters", e: "🏴‍☠️" },
              { to: "/devil-fruits", t: "Devil Fruits", e: "🍥" },
              { to: "/crews", t: "Crews & Orgs", e: "⚓" },
              { to: "/bounties", t: "Bounties", e: "💰" },
              { to: "/world", t: "Grand Line", e: "🗺️" },
              { to: "/sagas", t: "Arcs & Sagas", e: "📚" },
              { to: "/haki", t: "Haki", e: "⚡" },
              { to: "/swords", t: "Meito", e: "⚔️" },
              { to: "/cover-stories", t: "Cover Stories", e: "📰" },
              { to: "/gallery", t: "Gallery", e: "🖼️" },
              { to: "/persona", t: "Which One Piece Character Are You?", e: "🎭" },
              { to: "/showdown", t: "Crew vs Villain", e: "⚔️" },
              { to: "/tools/graph", t: "Bonds Graph", e: "🕸️" },
              { to: "/tools/poster", t: "Poster Studio", e: "📜" },
              { to: "/quiz", t: "Daily Quiz", e: "🎯" },
            ].map((s, i) => (
              <Reveal key={s.to} delay={i * 40}>
                <Link to={s.to} className="group flex items-center gap-3 rounded-2xl border border-ink/[0.07] bg-white px-4 py-4 transition hover:-translate-y-1 hover:shadow-card">
                  <span className="text-2xl">{s.e}</span>
                  <span className="font-display font-bold text-ink group-hover:text-pirate">{s.t}</span>
                  <span className="ml-auto text-ink-faint transition group-hover:translate-x-1">▸</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

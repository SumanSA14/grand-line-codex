import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useIslands, useShips, useIsland } from "../api";
import { Spinner, ErrorBox } from "../components/ui";
import { AnimatedShip } from "../components/AnimatedShip";
import { Ship3D } from "../components/Ship3D";
import { VoyageCanvas, PONEGLYPH_SLUGS, legScenario } from "../components/VoyageCanvas";
import { CharacterImage } from "../components/CharacterImage";
import { NameThatIsland } from "../components/NameThatIsland";
import { useVoyageAudio } from "../lib/useVoyageAudio";
import type { IslandCard, Ship } from "../types";

const ROUTE = [
  "foosha", "shells-town", "orange-town", "syrup", "baratie", "conomi", "loguetown",
  "reverse-mountain", "whisky-peak", "little-garden", "drum", "alabasta", "jaya", "skypiea",
  "water-7", "enies-lobby", "thriller-bark", "sabaody", "amazon-lily", "impel-down", "marineford",
  "fish-man-island", "punk-hazard", "dressrosa", "zou", "whole-cake", "wano", "egghead", "laugh-tale",
];

const REGION_LABEL: Record<string, string> = {
  East_Blue: "East Blue", Grand_Line: "Paradise · Grand Line", New_World: "The New World",
  Calm_Belt: "Calm Belt", Sky: "Sky Island", Other: "The Grand Line",
};
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const SEG_VH = 80; // taller segments ⇒ a longer sail between each island

// outcomes for the open-sea encounter choices (kind × Fight/Flee/Investigate)
const OUTCOMES: Record<string, { fight: string; flee: string; investigate: string }> = {
  seaking: {
    fight: "💥 A broadside cracks the Sea King's hide — it dives in retreat. The crew roars!",
    flee: "🌊 You cut hard to port and slip past its snapping jaws. Close one.",
    investigate: "🔍 You sketch the beast — a new Sea King species logged.",
  },
  marine: {
    fight: "⚔️ Warning shots traded — you punch through the blockade into the mist.",
    flee: "🏳️ Sails down, drifting quiet — the patrol passes without a glance.",
    investigate: "🔍 You tap their Den Den Mushi — a fresh bounty rumor, logged.",
  },
  storm: {
    fight: "⛈️ You ride the squall head-on and burst through to calm seas.",
    flee: "🧭 You steer around the worst of it — time lost, mast intact.",
    investigate: "🔍 You read the clouds — a Log Pose quirk noted for the crossing.",
  },
  whale: {
    fight: "🐋 You'd never — you lower your weapons and let the giants pass.",
    flee: "🌊 You give the pod a wide berth; their song follows for miles.",
    investigate: "🔍 You record the island-whales' song — a haunting log entry.",
  },
  bottle: {
    fight: "🍾 Nothing to fight — you scoop up the bottle instead.",
    flee: "🌊 You sail on… then circle back for it anyway.",
    investigate: "🔍 Inside: a scrap of another crew's cover-story adventure. Logged!",
  },
  current: {
    fight: "🌀 You power against the pull and hold your course by will alone.",
    flee: "🧭 You ride the strange current — it spits you out closer to the next island.",
    investigate: "🔍 A Knock-Up Stream in the making? The signs are logged.",
  },
};

// --- a small auto-rotating 3D stage for the ship selector preview ----------
function Spin({ children, speed = 0.4 }: { children: React.ReactNode; speed?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y += d * speed; });
  return <group ref={ref}>{children}</group>;
}

function ShipStage({ slug }: { slug: string }) {
  return (
    <Canvas className="canvas-host" dpr={[1, 1.8]} camera={{ position: [4.4, 2.6, 5.2], fov: 42 }}>
      <hemisphereLight args={["#eaf6ff", "#1c4a5a", 1.0]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[6, 10, 6]} intensity={1.4} color="#fff4dc" />
      <Spin>
        <Ship3D slug={slug} bob scale={0.85} />
      </Spin>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.65, 0]}>
        <circleGeometry args={[7, 48]} />
        <meshStandardMaterial color="#1aa3b8" roughness={0.3} metalness={0.1} transparent opacity={0.55} />
      </mesh>
    </Canvas>
  );
}

export default function World() {
  const islandsQ = useIslands();
  const shipsQ = useShips();
  const [ship, setShip] = useState<Ship | null>(null);
  const [p, setP] = useState(0);
  const [gameOpen, setGameOpen] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const fireRef = useRef(0);
  const programmatic = useRef(false);
  const progTimer = useRef<number | null>(null);
  const snapTimer = useRef<number | null>(null);
  const audio = useVoyageAudio();
  const [charted, setCharted] = useState<Set<number>>(() => {
    try { const raw = localStorage.getItem("glc.voyage.charted"); if (raw) return new Set(JSON.parse(raw) as number[]); } catch { /* ignore */ }
    return new Set();
  });
  const [completed, setCompleted] = useState(false);
  const [foundPones, setFoundPones] = useState<Set<string>>(() => {
    try { const raw = localStorage.getItem("glc.voyage.poneglyphs"); if (raw) return new Set(JSON.parse(raw) as string[]); } catch { /* ignore */ }
    return new Set();
  });
  const [resolvedEnc, setResolvedEnc] = useState<Record<number, string>>(() => {
    try { const raw = localStorage.getItem("glc.voyage.encounters"); if (raw) return JSON.parse(raw) as Record<number, string>; } catch { /* ignore */ }
    return {};
  });
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  function fire() { fireRef.current += 1; audio.boom(); }

  function flash(msg: string) {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }

  function onPoneglyph(slug: string) {
    if (foundPones.has(slug)) return;
    const next = new Set(foundPones); next.add(slug);
    try { localStorage.setItem("glc.voyage.poneglyphs", JSON.stringify([...next])); } catch { /* ignore */ }
    setFoundPones(next);
    audio.boom();
    flash(next.size >= PONEGLYPH_SLUGS.length
      ? "📜 All Poneglyphs found — the road to Laugh Tale is clear!"
      : `📜 Poneglyph deciphered!  ${next.size}/${PONEGLYPH_SLUGS.length}`);
  }

  function chooseEncounter(sc: { kind: string; leg: number }, choice: "fight" | "flee" | "investigate") {
    if (resolvedEnc[sc.leg]) return;
    const text = (OUTCOMES[sc.kind] || OUTCOMES.current)[choice];
    const next = { ...resolvedEnc, [sc.leg]: text };
    try { localStorage.setItem("glc.voyage.encounters", JSON.stringify(next)); } catch { /* ignore */ }
    setResolvedEnc(next);
    flash("📔 Encounter logged!");
  }

  function shareCard() {
    const cv = document.createElement("canvas"); cv.width = 1200; cv.height = 630;
    const g = cv.getContext("2d"); if (!g) return;
    const grd = g.createLinearGradient(0, 0, 0, 630);
    grd.addColorStop(0, "#0a2a3a"); grd.addColorStop(1, "#06141d");
    g.fillStyle = grd; g.fillRect(0, 0, 1200, 630);
    g.fillStyle = "#e23b2e"; g.fillRect(0, 0, 1200, 12);
    g.textAlign = "left";
    g.fillStyle = "#9fb6bf"; g.font = "700 30px Archivo, sans-serif";
    g.fillText("GRAND LINE CODEX", 70, 86);
    g.fillStyle = "#ffffff"; g.font = "800 96px Anton, sans-serif";
    g.fillText("MY VOYAGE", 66, 192);
    g.fillStyle = "#e7b446"; g.font = "600 42px Archivo, sans-serif";
    g.fillText("⚓ " + (ship?.name ?? "—"), 70, 272);
    g.fillStyle = "#cfe0e6"; g.font = "700 32px Archivo, sans-serif";
    const pct = Math.round(p * 100);
    g.fillText(`Islands charted:   ${charted.size} / ${N}`, 70, 360);
    g.fillText(`Poneglyphs found:   ${foundPones.size} / ${PONEGLYPH_SLUGS.length}`, 70, 412);
    g.fillText(`To Laugh Tale:   ${pct}%`, 70, 464);
    g.fillStyle = "rgba(255,255,255,0.15)"; g.fillRect(70, 506, 1060, 22);
    g.fillStyle = "#e23b2e"; g.fillRect(70, 506, 1060 * p, 22);
    g.fillStyle = "#7f9aa6"; g.font = "500 24px Manrope, sans-serif";
    g.fillText("Chart your own voyage — a One Piece fan project", 70, 582);
    const a = document.createElement("a"); a.download = "my-grand-line-voyage.png"; a.href = cv.toDataURL("image/png"); a.click();
    flash("📸 Voyage card saved!");
  }

  const route: IslandCard[] = useMemo(() => {
    const bySlug = new Map((islandsQ.data?.results ?? []).map((i) => [i.slug, i]));
    return ROUTE.map((s) => bySlug.get(s)).filter(Boolean) as IslandCard[];
  }, [islandsQ.data]);
  const N = route.length;

  useEffect(() => {
    if (!ship || !N) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = trackRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const total = rect.height - window.innerHeight;
        const pp = total > 0 ? clamp(-rect.top / total, 0, 1) : 0;
        progressRef.current = pp;
        setP(pp);
        if (snapTimer.current) clearTimeout(snapTimer.current);
        snapTimer.current = window.setTimeout(() => {
          if (programmatic.current || gameOpen) return;
          const r = el.getBoundingClientRect();
          const tot = r.height - window.innerHeight;
          const q = tot > 0 ? clamp(-r.top / tot, 0, 1) : 0;
          const posv = q * N;
          const stop = Math.round(posv * 2) / 2; // island centres (x.5) OR leg midpoints (integers)
          if (Math.abs(posv - stop) > 0.06) scrollToPos(stop);
        }, 200);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener("scroll", onScroll); if (raf) cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ship, N, gameOpen]);

  useEffect(() => {
    if (!ship) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === "]") { e.preventDefault(); sailTo(idx + 1); }
      else if (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "[") { e.preventDefault(); sailTo(idx - 1); }
      else if (e.key === " " || e.code === "Space") { e.preventDefault(); fire(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ship, N, p]);

  function scrollToPos(pos: number) {
    const el = trackRef.current;
    if (!el || !N) return;
    const total = el.offsetHeight - window.innerHeight;
    programmatic.current = true;
    if (progTimer.current) clearTimeout(progTimer.current);
    progTimer.current = window.setTimeout(() => { programmatic.current = false; }, 750);
    window.scrollTo({ top: el.offsetTop + (clamp(pos, 0.5, N - 0.5) / N) * total, behavior: "smooth" });
  }
  function sailTo(i: number) { scrollToPos(clamp(i, 0, N - 1) + 0.5); }

  const fiPre = N ? clamp(Math.floor(p * N), 0, N - 1) : 0;
  const detail = useIsland(route[fiPre]?.slug ?? "");
  const residents = ((detail.data?.key_characters ?? []) as { slug: string | null; name: string; image_url: string }[])
    .filter((r) => r.slug).slice(0, 6);

  const currentRegion = route[fiPre]?.region ?? "Other";
  useEffect(() => { if (audio.playing) audio.setRegion(currentRegion); }, [currentRegion, audio.playing]);

  // Voyage Logbook: stamp each island you sail to as "charted" (persisted).
  useEffect(() => {
    if (!ship || !N || charted.has(fiPre)) return;
    const next = new Set(charted); next.add(fiPre);
    try { localStorage.setItem("glc.voyage.charted", JSON.stringify([...next])); } catch { /* ignore */ }
    if (next.size >= N && charted.size < N) setCompleted(true);
    setCharted(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fiPre, ship, N]);

  if (islandsQ.isLoading || shipsQ.isLoading) return <div className="px-4 py-10"><Spinner label="Hoisting the sails…" /></div>;
  if (islandsQ.error) return <div className="px-4 py-10"><ErrorBox error={islandsQ.error} /></div>;

  const ships = shipsQ.data?.results ?? [];
  const fi = clamp(Math.floor(p * N), 0, N - 1);
  const idx = fi;
  const current = route[idx];
  const scen = N ? legScenario(p, N) : null; // open-sea encounter between islands

  return (
    <div>
      {/* ===== SHIP SELECTOR ===== */}
      <section className="mx-auto max-w-[1500px] px-5 pb-14 pt-10 lg:px-10">
        <p className="eyebrow">Enter the Grand Line</p>
        <h1 className="display mt-2 text-5xl sm:text-7xl">choose your vessel.</h1>
        <p className="lead mt-4 max-w-2xl">
          Pick a legendary ship and watch it turn in 3D. Then <strong className="text-ink">scroll</strong> — or press{" "}
          <kbd className="rounded border border-ink/20 px-1 text-xs">↓</kbd> — to sail it down a living 3D ocean, past
          every island all the way to Laugh Tale.
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          {/* 3D preview */}
          <div className="relative h-[42vh] min-h-[320px] overflow-hidden rounded-3xl border border-ink/[0.07] bg-gradient-to-b from-[#dff1f6] to-[#bfe4ee] shadow-card">
            {ship ? <ShipStage slug={ship.slug} /> : (
              <div className="grid h-full place-items-center text-center text-ink-faint">
                <div>
                  <div className="text-5xl">⛵</div>
                  <p className="mt-2 font-stamp text-sm font-bold uppercase tracking-widest">Select a ship to preview in 3D</p>
                </div>
              </div>
            )}
            {ship && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                <div>
                  <p className="font-display text-2xl font-extrabold text-ink">{ship.name}</p>
                  <p className="text-sm text-ink-soft">{ship.crew}</p>
                </div>
                <span className="font-stamp text-xs font-bold uppercase tracking-widest text-pirate">scroll to sail ▾</span>
              </div>
            )}
          </div>

          {/* thumbnails */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {ships.map((s) => {
              const active = ship?.slug === s.slug;
              return (
                <button key={s.slug} onClick={() => { setShip(s); setTimeout(() => sailTo(0), 80); }}
                  className={`group overflow-hidden rounded-2xl border bg-white text-left transition hover:-translate-y-1 hover:shadow-card ${active ? "border-pirate ring-2 ring-pirate" : "border-ink/[0.08]"}`}>
                  <div className="bg-gradient-to-b from-[#eaf6f9] to-[#d6ecf2] px-1 pt-1">
                    <AnimatedShip slug={s.slug} className="h-20 w-full" />
                  </div>
                  <div className="p-2.5">
                    <p className="font-display text-[13px] font-extrabold leading-tight text-ink line-clamp-1">{s.name}</p>
                    <p className="text-[11px] text-ink-faint line-clamp-1">{s.crew}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== 3D VOYAGE ===== */}
      {ship && N > 0 && (
        <div ref={trackRef} style={{ height: `${N * SEG_VH + 100}vh` }}>
          <div className="sticky top-0 h-screen overflow-hidden">
            {/* the 3D scene fills the stage */}
            <VoyageCanvas progressRef={progressRef} shipSlug={ship.slug} islands={route} fireRef={fireRef} foundPoneglyphs={foundPones} onPoneglyph={onPoneglyph} centerIndex={idx} />


            {/* toast */}
            {toast && (
              <div className="pointer-events-none absolute left-1/2 top-32 z-20 -translate-x-1/2 px-4 text-center">
                <div className="animate-fadeup rounded-full border border-white/70 bg-white/90 px-5 py-2 font-stamp text-sm font-bold uppercase tracking-wide text-ink shadow-lift backdrop-blur">{toast}</div>
              </div>
            )}

            {/* open-sea scenario banner (between islands) */}
            {scen && (
              <div className="pointer-events-none absolute inset-x-0 top-[20%] z-20 flex justify-center px-4">
                <div key={scen.leg} className="pointer-events-auto w-[min(94vw,470px)] animate-fadeup rounded-3xl border border-white/70 bg-white/85 p-4 text-center shadow-lift backdrop-blur-md">
                  <div className="text-3xl">{scen.emoji}</div>
                  <p className="mt-1 font-display text-lg font-extrabold text-ink">{scen.title}</p>
                  <p className="mt-0.5 text-sm text-ink-soft">{scen.text}</p>
                  {resolvedEnc[scen.leg] ? (
                    <p className="mt-2.5 rounded-xl bg-marine/10 px-3 py-2 text-sm text-marine-deep">{resolvedEnc[scen.leg]}</p>
                  ) : (
                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                      <button onClick={() => chooseEncounter(scen, "fight")} className="btn btn-primary h-9">⚔️ Fight</button>
                      <button onClick={() => chooseEncounter(scen, "flee")} className="btn h-9">🏳️ Flee</button>
                      <button onClick={() => chooseEncounter(scen, "investigate")} className="btn h-9">🔍 Investigate</button>
                    </div>
                  )}
                  <p className="mt-2.5 font-stamp text-[10px] font-bold uppercase tracking-widest text-pirate">Open sea · leg {scen.leg} of {N - 1}</p>
                </div>
              </div>
            )}

            {/* island info card (left) */}
            {current && !scen && (
              <div className="pointer-events-none absolute left-4 top-1/2 z-10 w-[min(86vw,360px)] -translate-y-1/2 lg:left-10">
                <div key={idx} className="pointer-events-auto animate-fadeup rounded-3xl border border-white/70 bg-white/80 p-5 text-ink shadow-lift backdrop-blur-md">
                  <p className="font-stamp text-[11px] font-bold uppercase tracking-[0.3em] text-pirate">
                    Island {idx + 1} / {N} · {REGION_LABEL[current.region] || current.region}
                  </p>
                  <h2 className="mt-1 font-display text-3xl font-extrabold leading-none">{current.name}</h2>
                  {current.climate_or_type && <p className="mt-1 text-sm italic text-ink-soft">{current.climate_or_type}</p>}
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-soft line-clamp-3">{current.description}</p>
                  {residents.length > 0 && (
                    <div className="mt-3">
                      <p className="font-stamp text-[10px] font-bold uppercase tracking-widest text-ink-faint">Who you'll meet</p>
                      <div className="mt-1.5 flex -space-x-2">
                        {residents.map((r) => (
                          <Link key={r.slug} to={`/characters/${r.slug}`} title={r.name}
                            className="h-9 w-9 overflow-hidden rounded-full border-2 border-white ring-1 ring-ink/10 transition hover:z-10 hover:scale-110">
                            <CharacterImage src={r.image_url} name={r.name} monoSize="text-[10px]" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                  <Link to={`/islands/${current.slug}`} className="mt-3 inline-block font-stamp text-sm font-bold uppercase tracking-wide text-pirate hover:text-pirate-deep">
                    Drop anchor & explore ▸
                  </Link>
                </div>
              </div>
            )}

            {/* HUD */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 px-4 pt-20 lg:px-8 lg:pt-24">
              <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-3">
                <div className="pointer-events-auto flex items-center gap-2">
                  <div className="rounded-full border border-white/70 bg-white/80 px-4 py-2 backdrop-blur">
                    <span className="font-stamp text-sm font-extrabold uppercase tracking-wide text-ink">⚓ {ship.name}</span>
                  </div>
                  <div className="rounded-full border border-white/70 bg-white/80 px-3 py-2 backdrop-blur" title="Islands charted in your logbook">
                    <span className="font-stamp text-sm font-extrabold uppercase tracking-wide text-marine-deep">🗺️ {charted.size}/{N}</span>
                  </div>
                  <div className="hidden rounded-full border border-white/70 bg-white/80 px-3 py-2 backdrop-blur sm:block" title="Poneglyphs found — click the glowing red stones on islands">
                    <span className="font-stamp text-sm font-extrabold uppercase tracking-wide text-pirate">📜 {foundPones.size}/{PONEGLYPH_SLUGS.length}</span>
                  </div>
                </div>
                <div className="pointer-events-auto flex items-center gap-2">
                  <button onClick={fire} className="btn h-9" title="Fire the cannons (Space)">🔥 <span className="hidden md:inline">Fire</span></button>
                  <button onClick={shareCard} className="btn h-9" title="Save a shareable voyage card">📸 <span className="hidden md:inline">Card</span></button>
                  <button onClick={() => setGameOpen(true)} className="btn h-9" title="Name that Island">🎮 <span className="hidden md:inline">Play</span></button>
                  <button onClick={() => audio.toggle(currentRegion)} className={`btn h-9 ${audio.playing ? "border-pirate text-pirate" : ""}`} title="Ambient music">{audio.playing ? "🔊" : "🔈"}</button>
                  <button onClick={() => sailTo(idx - 1)} className="btn h-9 px-3">◂</button>
                  <button onClick={() => sailTo(idx + 1)} className="btn h-9 px-3">▸</button>
                </div>
              </div>
            </div>

            {/* Log Pose */}
            <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 px-6">
              <div className="mx-auto max-w-[1500px]">
                <div className="mb-1 flex items-center justify-between font-stamp text-[11px] font-bold uppercase tracking-widest text-ink/80">
                  <span>Foosha</span>
                  <span className="rounded-full bg-white/80 px-2 py-0.5 text-pirate backdrop-blur">{Math.round(p * 100)}% to Laugh Tale 🧭</span>
                  <span>Laugh Tale</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/50">
                  <div className="h-full rounded-full bg-gradient-to-r from-treasure to-pirate transition-[width] duration-150" style={{ width: `${p * 100}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {!ship && (
        <div className="mx-auto max-w-[1500px] px-5 pb-24 lg:px-10">
          <div className="rounded-3xl border border-dashed border-ink/20 p-10 text-center text-ink-faint">
            ☝ Choose a ship above to begin your voyage down the Grand Line.
          </div>
        </div>
      )}

      {completed && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-6 backdrop-blur-sm" onClick={() => setCompleted(false)}>
          <div className="max-w-md animate-fadeup rounded-3xl border border-white/70 bg-white/95 p-8 text-center shadow-lift" onClick={(e) => e.stopPropagation()}>
            <div className="text-6xl">🏴‍☠️</div>
            <h3 className="display mt-3 text-4xl">the one piece is real!</h3>
            <p className="mt-3 text-ink-soft">
              You've charted all <strong className="text-ink">{N}</strong> islands of the Grand Line — from Foosha Village to
              Laugh Tale. A true Pirate King's voyage. ⚓
            </p>
            <button className="btn btn-primary mt-6 h-11 px-6" onClick={() => setCompleted(false)}>Continue the legend ▸</button>
          </div>
        </div>
      )}

      {gameOpen && <NameThatIsland islands={islandsQ.data?.results ?? []} onClose={() => setGameOpen(false)} />}
    </div>
  );
}

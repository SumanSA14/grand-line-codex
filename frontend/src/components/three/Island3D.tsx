import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { IslandCard } from "../../types";

// Archetype fallback (used for islands without a bespoke signature).
export function islandArchetype(i: IslandCard): string {
  const s = `${i.name} ${i.climate_or_type}`.toLowerCase();
  if (/desert|sand/.test(s)) return "desert";
  if (/winter|snow|drum/.test(s)) return "winter";
  if (i.region === "Sky" || /sky|cloud|weatheria/.test(s)) return "sky";
  if (/restaurant|baratie/.test(s)) return "restaurant";
  if (/fire|ice|punk hazard/.test(s)) return "fireice";
  if (/wano|samurai|onigashima/.test(s)) return "wano";
  if (/fish-man|undersea|mermaid|10,?000/.test(s)) return "undersea";
  if (/cake|confection|totto/.test(s)) return "cake";
  if (/prehistoric|dinosaur|little garden|jungle/.test(s)) return "prehistoric";
  if (/ghost|thriller|florian|gloomy/.test(s)) return "ghost";
  if (/future|egghead|lab/.test(s)) return "future";
  if (/laugh tale|final/.test(s)) return "final";
  return "isle";
}

// Islands that float/sit differently (sky isles, the undersea bubble, and Zou
// the walking elephant) manage their own waterline — everything else gets a
// solid foundation + beach that rests on the sea.
export function isFloatingIsland(island: IslandCard): boolean {
  const k = islandArchetype(island);
  return k === "sky" || k === "undersea" || island.slug === "zou";
}

// ── materials ────────────────────────────────────────────────────────────
const land = (c: string, r = 0.95) => <meshStandardMaterial color={c} roughness={r} flatShading />;
const std = (c: string, r = 0.9) => <meshStandardMaterial color={c} roughness={r} />;
const glow = (c: string, i = 0.8) => <meshStandardMaterial color={c} emissive={c} emissiveIntensity={i} />;

// ── shared building blocks ─────────────────────────────────────────────────
function Mound({ r, h, color, segs = 7, y = 0 }: { r: number; h: number; color: string; segs?: number; y?: number }) {
  return <mesh position={[0, y, 0]} castShadow receiveShadow><coneGeometry args={[r, h, segs]} />{land(color)}</mesh>;
}
function Palm({ position, s = 1 }: { position: [number, number, number]; s?: number }) {
  return (
    <group position={position} scale={s}>
      <mesh position={[0, 0.6, 0]} rotation-z={0.12}><cylinderGeometry args={[0.07, 0.11, 1.2, 6]} />{std("#7a4f2c")}</mesh>
      <mesh position={[0, 1.25, 0]}><icosahedronGeometry args={[0.42, 0]} />{land("#2f6d3f")}</mesh>
    </group>
  );
}
function Pine({ position, s = 1, snowy = false }: { position: [number, number, number]; s?: number; snowy?: boolean }) {
  return (
    <group position={position} scale={s}>
      <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.08, 0.1, 0.7, 6]} />{std("#6b4a2c")}</mesh>
      {[0.8, 1.3, 1.7].map((y, i) => <mesh key={i} position={[0, y, 0]}><coneGeometry args={[0.55 - i * 0.13, 0.6, 7]} />{land(snowy ? "#3a6a4c" : "#2f6d3f")}</mesh>)}
      {snowy && <mesh position={[0, 1.95, 0]}><coneGeometry args={[0.18, 0.28, 7]} />{std("#ffffff")}</mesh>}
    </group>
  );
}
function Blossom({ position, s = 1 }: { position: [number, number, number]; s?: number }) {
  return (
    <group position={position} scale={s}>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.08, 0.12, 1.0, 6]} />{std("#5a3a26")}</mesh>
      {[[0, 1.2, 0], [-0.35, 1.05, 0.2], [0.35, 1.1, -0.2]].map((p, i) => <mesh key={i} position={p as [number, number, number]}><icosahedronGeometry args={[0.4, 0]} />{land("#f4b9d3")}</mesh>)}
    </group>
  );
}
function Rock({ position, s = 1, color = "#8a93a0" }: { position: [number, number, number]; s?: number; color?: string }) {
  return <mesh position={position} scale={s} rotation={[0.4, 0.8, 0.2]}><icosahedronGeometry args={[0.5, 0]} />{land(color)}</mesh>;
}
/** A scatter of coastal rocks + a couple of sea stacks poking out of the shallows. */
function CoastalRocks({ seed }: { seed: number }) {
  const rocks = useMemo(() => {
    const sh = Math.floor(seed * 1000);
    return Array.from({ length: 11 }, (_, i) => {
      const a = (i / 11) * Math.PI * 2 + seed * 6.283;
      const r = 4.3 + ((i * 37 + sh) % 12) / 12 * 0.9;
      const tall = i % 5 === 0;
      return { x: Math.cos(a) * r, z: Math.sin(a) * r, s: (tall ? 0.9 : 0.45) + ((i * 53 + sh) % 10) / 10 * 0.6, c: i % 3 === 0 ? "#7a828f" : "#8a93a0", tall };
    });
  }, [seed]);
  return <>{rocks.map((r, i) => (
    r.tall
      ? <mesh key={i} position={[r.x, 0.4, r.z]} scale={[r.s * 0.7, r.s * 1.4, r.s * 0.7]} rotation={[0.1, seed * 6, 0.08]}><coneGeometry args={[0.55, 1.2, 6]} />{land(r.c)}</mesh>
      : <Rock key={i} position={[r.x, 0.15, r.z]} s={r.s} color={r.c} />
  ))}</>;
}
/** A little house: box + pyramid roof (+ optional lit window). */
function House({ position, w = 1, h = 1, wall = "#d8c9a6", roof = "#a8542f", s = 1, lit = false }: {
  position: [number, number, number]; w?: number; h?: number; wall?: string; roof?: string; s?: number; lit?: boolean;
}) {
  return (
    <group position={position} scale={s}>
      <mesh position={[0, h / 2, 0]} castShadow><boxGeometry args={[w, h, w]} />{std(wall)}</mesh>
      <mesh position={[0, h + w * 0.28, 0]} rotation-y={Math.PI / 4}><coneGeometry args={[w * 0.85, w * 0.6, 4]} />{std(roof)}</mesh>
      {lit && <mesh position={[0, h * 0.55, w / 2 + 0.01]}><planeGeometry args={[w * 0.28, h * 0.3]} /><meshStandardMaterial color="#ffe08a" emissive="#ffce6a" emissiveIntensity={0.7} /></mesh>}
    </group>
  );
}
function Windmill({ position, s = 1 }: { position: [number, number, number]; s?: number }) {
  const blades = useRef<THREE.Group>(null);
  useFrame((_, d) => { if (blades.current) blades.current.rotation.z += d * 0.8; });
  return (
    <group position={position} scale={s}>
      <mesh position={[0, 1, 0]}><cylinderGeometry args={[0.45, 0.6, 2, 10]} />{std("#e6ddc9")}</mesh>
      <mesh position={[0, 2.1, 0]} rotation-y={Math.PI / 4}><coneGeometry args={[0.7, 0.6, 4]} />{std("#b23a2e")}</mesh>
      <group ref={blades} position={[0, 1.6, 0.62]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} rotation-z={(i * Math.PI) / 2} position={[Math.cos((i * Math.PI) / 2) * 0.6, Math.sin((i * Math.PI) / 2) * 0.6, 0]}>
            <boxGeometry args={[0.16, 1.1, 0.05]} /><meshStandardMaterial color="#f3ead2" />
          </mesh>
        ))}
        <mesh rotation-x={Math.PI / 2}><cylinderGeometry args={[0.12, 0.12, 0.12, 8]} />{std("#7a4f2c")}</mesh>
      </group>
    </group>
  );
}
function Snowfall({ count = 60, radius = 6, height = 9 }: { count?: number; radius?: number; height?: number }) {
  const geo = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) { p[i * 3] = (Math.random() - 0.5) * radius * 2; p[i * 3 + 1] = Math.random() * height; p[i * 3 + 2] = (Math.random() - 0.5) * radius * 2; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); return g;
  }, [count, radius, height]);
  useFrame((_, dt) => {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) { let y = pos.getY(i) - (0.6 + (i % 5) * 0.15) * dt * 3; if (y < 0) y = height; pos.setY(i, y); }
    pos.needsUpdate = true;
  });
  return <points geometry={geo}><pointsMaterial color="#fff" size={0.16} sizeAttenuation transparent opacity={0.9} depthWrite={false} /></points>;
}
/** Rising bubbles column (Sabaody / undersea). */
function Bubbles({ position, count = 20, spread = 4, height = 8 }: { position: [number, number, number]; count?: number; spread?: number; height?: number }) {
  const geo = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) { p[i * 3] = (Math.random() - 0.5) * spread; p[i * 3 + 1] = Math.random() * height; p[i * 3 + 2] = (Math.random() - 0.5) * spread; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); return g;
  }, [count, spread, height]);
  useFrame((_, dt) => {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) { let y = pos.getY(i) + (0.4 + (i % 4) * 0.2) * dt; if (y > height) y = 0; pos.setY(i, y); }
    pos.needsUpdate = true;
  });
  return <points geometry={geo} position={position}><pointsMaterial color="#cdeffb" size={0.5} sizeAttenuation transparent opacity={0.45} depthWrite={false} /></points>;
}

// ── the giant elephant Zunesha (Zou) ───────────────────────────────────────
function Zunesha() {
  const trunk = useRef<THREE.Group>(null);
  useFrame((s) => { if (trunk.current) trunk.current.rotation.x = Math.sin(s.clock.elapsedTime * 0.6) * 0.15 - 0.3; });
  return (
    <group scale={0.72} position={[0, -0.5, 0]}>
      {/* legs */}
      {[[-2.2, -2], [2.2, -2], [-2.2, 2], [2.2, 2]].map(([x, z], i) => (
        <mesh key={i} position={[x, 1.6, z]}><cylinderGeometry args={[0.9, 1.1, 3.4, 10]} />{land("#7c8aa0")}</mesh>
      ))}
      {/* body */}
      <mesh position={[0, 4, 0]} scale={[3.4, 2.2, 4.2]}><sphereGeometry args={[1, 20, 16]} />{land("#8a97ab")}</mesh>
      {/* head + trunk at the front (+z) */}
      <mesh position={[0, 4.4, 4.2]}><sphereGeometry args={[1.7, 18, 14]} />{land("#8a97ab")}</mesh>
      {[-0.9, 0.9].map((x) => <mesh key={x} position={[x, 5.4, 4.6]} scale={[1, 1.4, 0.3]}><circleGeometry args={[1, 16]} /><meshStandardMaterial color="#7c8aa0" side={THREE.DoubleSide} flatShading /></mesh>)}
      <group ref={trunk} position={[0, 3.8, 5.4]}>
        <mesh position={[0, -1.2, 0.3]}><cylinderGeometry args={[0.35, 0.55, 3, 10]} />{land("#8a97ab")}</mesh>
      </group>
      {[-0.5, 0.5].map((x) => <mesh key={x} position={[x, 3.4, 5.6]} rotation-x={0.5}><coneGeometry args={[0.14, 1, 8]} />{std("#f0ead6")}</mesh>)}
      {/* the island/forest carried on its back */}
      <mesh position={[0, 5.4, 0]} scale={[3.2, 0.5, 4]}><sphereGeometry args={[1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />{land("#3f7a52")}</mesh>
      <Pine position={[-1.6, 5.6, -1]} s={1.4} /><Pine position={[1.4, 5.6, 1]} s={1.6} /><Pine position={[0, 5.7, -2]} s={1.3} />
      <mesh position={[1.4, 6.0, -1.6]}><boxGeometry args={[1, 1.2, 1]} />{std("#b23a2e")}</mesh>
    </group>
  );
}

// ── archetype scenes (fallback) ────────────────────────────────────────────
function Scene({ k, seed }: { k: string; seed: number }) {
  switch (k) {
    case "desert":
      return (<group><Mound r={4.8} h={1.6} color="#d8b873" segs={9} y={0.6} /><Mound r={1.6} h={3.8} color="#caa05a" segs={4} y={1.8} /><group position={[2.4, 0, -0.6]}><Mound r={1.2} h={2.6} color="#bb924c" segs={4} y={1.2} /></group><Palm position={[-2.4, 0.4, 1.8]} /></group>);
    case "winter":
      return (<group><Mound r={4.8} h={2.0} color="#e9f3fb" segs={8} y={0.7} /><Mound r={2.2} h={4.6} color="#f7fbff" segs={7} y={2.3} /><Pine position={[-2.6, 0.4, -1]} snowy /><Pine position={[1, 0.4, 2.2]} s={0.9} snowy /><Snowfall /></group>);
    case "sky":
      return (<group><mesh position={[0, 0.4, 0]}><cylinderGeometry args={[4.4, 4, 0.8, 10]} />{land("#5aa06a")}</mesh><mesh position={[0, -1.8, 0]} rotation-x={Math.PI}><coneGeometry args={[3.8, 4.2, 8]} />{land("#cfe6f5")}</mesh>{[-3, 0, 3].map((x, i) => <mesh key={i} position={[x + seed, 1.8 + (i % 2), -2 - i]}><sphereGeometry args={[1.3 + (i % 2) * 0.4, 12, 10]} /><meshStandardMaterial color="#fff" roughness={1} /></mesh>)}<mesh position={[0, 1.5, 0]}><coneGeometry args={[1, 1.8, 4]} />{land("#dfeefb")}</mesh></group>);
    case "restaurant":
      return (<group><Mound r={3.6} h={0.8} color="#8b6b45" segs={8} y={0.3} /><mesh position={[0, 1.1, 0]}><sphereGeometry args={[2, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />{std("#d4884a")}</mesh><mesh position={[2.6, 0.7, 0]} rotation-z={0.5}><coneGeometry args={[0.7, 1.4, 6]} />{std("#c0502f")}</mesh><mesh position={[0, 2.3, 0]}><boxGeometry args={[1.1, 0.6, 0.2]} />{glow("#e23b2e", 0.3)}</mesh></group>);
    case "fireice":
      return (<group><group position={[-2.4, 0, 0]}><Mound r={2.8} h={3.8} color="#6e2a1e" segs={6} y={1.9} /><mesh position={[0, 3.7, 0]}><sphereGeometry args={[0.8, 12, 10]} />{glow("#ff5a1f", 1)}</mesh></group><group position={[2.6, 0, -0.4]}><Mound r={2.6} h={4.2} color="#bfe0f0" segs={6} y={2.1} /><Mound r={1.1} h={1.5} color="#fff" segs={5} y={4.2} /></group></group>);
    case "wano":
      return (<group><Mound r={4.6} h={3.6} color="#3f7a52" segs={7} y={1.3} /><Mound r={1.5} h={1.1} color="#eef7ff" segs={6} y={3.2} />{[0, 1, 2, 3].map((i) => <group key={i} position={[1.8, 0.8 + i * 0.65, 1]}><mesh><boxGeometry args={[1.7 - i * 0.28, 0.5, 1.7 - i * 0.28]} />{std("#7a2f24")}</mesh><mesh position={[0, 0.4, 0]} rotation-y={Math.PI / 4}><coneGeometry args={[1.4 - i * 0.24, 0.42, 4]} />{std("#b23a2e")}</mesh></group>)}<Blossom position={[-3, 0.4, -0.8]} /><Blossom position={[2.8, 0.4, -1.6]} s={0.85} /></group>);
    case "undersea":
      return (<group><mesh position={[0, 0.6, 0]}><sphereGeometry args={[5, 22, 18]} /><meshStandardMaterial color="#7fd0e0" transparent opacity={0.18} roughness={0.05} /></mesh><Mound r={3} h={1.4} color="#0a4a60" segs={8} y={0.4} />{[[-1.8, "#e0708f", 1.6], [1.5, "#f0a24a", 1.3], [0.2, "#e0708f", 1.9]].map((c, i) => <mesh key={i} position={[c[0] as number, 0.9, (i % 2 ? 1 : -1)]}><coneGeometry args={[0.4, c[2] as number, 5]} />{land(c[1] as string)}</mesh>)}<Bubbles position={[0, 1, 0]} count={14} spread={5} height={4.5} /></group>);
    case "cake":
      return (<group>{[[2.6, "#e98abf", 0.4], [2, "#f4b9d3", 1.05], [1.4, "#ffd9e7", 1.6], [0.8, "#fff0f6", 2.05]].map(([r, col, y], i) => <mesh key={i} position={[0, y as number, 0]}><cylinderGeometry args={[r as number, (r as number) + 0.12, 0.62, 22]} />{std(col as string, 0.7)}</mesh>)}<mesh position={[0, 2.5, 0]}><sphereGeometry args={[0.24, 12, 12]} />{std("#e23b2e")}</mesh></group>);
    case "prehistoric":
      return (<group><Mound r={4.6} h={2} color="#3f6d3a" segs={7} y={0.7} /><Mound r={1.8} h={3.6} color="#5a4a32" segs={5} y={1.9} /><mesh position={[0, 3.7, 0]}><sphereGeometry args={[0.55, 10, 8]} />{glow("#ff5a1f", 0.5)}</mesh><group position={[2.4, 0, 1.4]} rotation-y={-0.4}><mesh position={[0, 1, 0]}><sphereGeometry args={[0.9, 12, 10]} />{land("#46663f")}</mesh>{[1.6, 2.1, 2.5].map((y, i) => <mesh key={i} position={[0.3 + i * 0.18, y, 0]}><sphereGeometry args={[0.34 - i * 0.06, 10, 8]} />{land("#46663f")}</mesh>)}<mesh position={[1, 2.7, 0]}><sphereGeometry args={[0.26, 10, 8]} />{land("#46663f")}</mesh></group></group>);
    case "ghost":
      return (<group><Mound r={4.4} h={1.2} color="#3a3550" segs={7} y={0.4} /><mesh position={[0, 1.7, 0]}><boxGeometry args={[2.6, 2.6, 2]} />{std("#2e2a44")}</mesh><mesh position={[0, 3.3, 0]} rotation-y={Math.PI / 4}><coneGeometry args={[2, 1.5, 4]} />{std("#221d36")}</mesh>{[[-0.7, 1.7], [0.7, 1.7]].map(([x, y], i) => <mesh key={i} position={[x, y, 1.02]}><planeGeometry args={[0.36, 0.5]} />{glow("#a98bff", 0.8)}</mesh>)}</group>);
    case "future":
      return (<group><mesh position={[0, 0.7, 0]}><cylinderGeometry args={[4.6, 4.8, 1.2, 12]} />{std("#2a6e7e")}</mesh><mesh position={[0, 1.9, 0]}><sphereGeometry args={[2.3, 22, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#22535f" roughness={0.35} metalness={0.4} /></mesh>{[[-2.4, 1.8], [2.4, 1.4], [0, 2.6]].map(([x, h], i) => <group key={i} position={[x, 1.3, i % 2 ? 1.8 : -1.8]}><mesh><cylinderGeometry args={[0.05, 0.05, h as number, 6]} />{std("#56d6e0")}</mesh><mesh position={[0, (h as number) / 2, 0]}><sphereGeometry args={[0.15, 10, 10]} />{glow("#7ef0f8", 1)}</mesh></group>)}</group>);
    case "final":
      return (<group><Mound r={4} h={3.4} color="#143040" segs={7} y={1.3} /><Mound r={1.4} h={2.6} color="#0e2433" segs={5} y={3} /><mesh position={[0, 4, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[1.4, 0.13, 12, 32]} />{glow("#ffd166", 1.3)}</mesh><mesh position={[0, 4, 0]}><sphereGeometry args={[0.55, 16, 16]} />{glow("#ffd166", 0.9)}</mesh></group>);
    default:
      return (<group><Mound r={5} h={1.8} color="#3f7a52" segs={9} y={0.6} /><Mound r={2} h={2.2} color="#356a45" segs={6} y={1.4} /><Palm position={[-2.4, 0.4, 1.8]} /><Palm position={[2.4, 0.4, -1.4]} s={0.9} /></group>);
  }
}

// ── per-island signatures (each village its own recognisable place) ─────────
const SIGNATURE: Record<string, () => JSX.Element> = {
  foosha: () => (
    <group>
      <Mound r={5.6} h={1.9} color="#4f8a5c" segs={11} y={0.6} />
      {/* the grassy hill rising behind the village */}
      <Mound r={2.8} h={3.6} color="#437a4f" segs={9} y={1.8} />
      <Windmill position={[-1.8, 0.7, 0.9]} />
      <Windmill position={[-3.0, 0.6, -0.7]} s={0.72} />
      {/* the little seaside village */}
      <House position={[1.9, 0.6, 1.3]} wall="#e0cf9c" roof="#c0502f" lit />
      <House position={[2.8, 0.6, -1.1]} w={0.8} wall="#d8c090" roof="#a8542f" />
      <House position={[1.2, 0.6, -2.0]} w={0.9} wall="#e6d3a3" roof="#b23a2e" lit />
      <House position={[3.3, 0.6, 0.4]} w={0.75} wall="#d8c090" roof="#a8542f" />
      {/* a wooden dock reaching into the water */}
      <mesh position={[3.9, 0.5, 2.8]} rotation-y={0.3}><boxGeometry args={[0.7, 0.16, 2.8]} />{std("#8a5a34")}</mesh>
      {[0, 1, 2].map((i) => <mesh key={i} position={[3.8, 0.24, 2.1 + i * 0.8]}><cylinderGeometry args={[0.06, 0.06, 0.7, 6]} />{std("#5a3a22")}</mesh>)}
      <Palm position={[-3.4, 0.5, -1.7]} /><Palm position={[-3.8, 0.5, 1.0]} s={0.85} />
      {/* the harbour lighthouse */}
      <mesh position={[3.6, 1.3, 1.9]}><cylinderGeometry args={[0.26, 0.4, 2.2, 10]} />{std("#e6ddcb")}</mesh>
      <mesh position={[3.6, 2.55, 1.9]}><sphereGeometry args={[0.3, 10, 8]} />{glow("#ffd166", 0.7)}</mesh>
    </group>
  ),
  "shells-town": () => (
    <group>
      <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[4.8, 5, 1.4, 10]} />{land("#9aa4b0")}</mesh>
      {/* Marine HQ building */}
      <mesh position={[0, 2, 0]}><boxGeometry args={[2.6, 2.4, 2.2]} />{std("#eef2f6")}</mesh>
      <mesh position={[0, 3.5, 0]} rotation-y={Math.PI / 4}><coneGeometry args={[2, 1.2, 4]} />{std("#2f6fae")}</mesh>
      <mesh position={[0, 2, 1.12]}><planeGeometry args={[1.4, 0.6]} /><meshStandardMaterial color="#1f4e79" /></mesh>
      {/* the raised axe-hand platform */}
      <mesh position={[2.6, 1.6, 1.4]}><boxGeometry args={[1.4, 0.4, 1.4]} />{std("#c9d0d8")}</mesh>
      <mesh position={[2.6, 2.3, 1.4]}><boxGeometry args={[0.2, 1, 0.2]} />{std("#8a93a0")}</mesh>
      <mesh position={[2.6, 2.9, 1.4]} rotation-z={0.4}><boxGeometry args={[0.7, 0.5, 0.1]} />{std("#c0c8d0")}</mesh>
      {Array.from({ length: 8 }).map((_, i) => { const a = (i / 8) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 4.4, 1.5, Math.sin(a) * 4.4]}><boxGeometry args={[0.6, 0.8, 0.6]} />{std("#c3ccd6")}</mesh>; })}
    </group>
  ),
  "orange-town": () => (
    <group>
      <Mound r={4.8} h={1.2} color="#7fa06a" segs={9} y={0.4} />
      {[["#d98a4a", 1.4, -1.5, 1], ["#c76b5a", 1.0, 0, -1.2], ["#e0a860", 1.6, 1.6, 0.8], ["#b0603a", 0.8, -1.2, 1.4], ["#d0925a", 1.2, 2.2, -0.6]].map((h, i) => (
        <group key={i} position={[h[2] as number, 0.5, h[3] as number]} rotation-z={i % 2 ? 0.12 : -0.08}>
          <mesh><boxGeometry args={[1, h[1] as number, 1]} />{std(h[0] as string)}</mesh>
          <mesh position={[0, (h[1] as number) / 2 + 0.2, 0]} rotation-y={Math.PI / 4}><coneGeometry args={[0.8, 0.5, 4]} />{std("#8a4a2c")}</mesh>
        </group>
      ))}
    </group>
  ),
  syrup: () => (
    <group>
      <mesh position={[0, 0.4, 0]} rotation-z={0.12} scale={[5, 1.2, 5]}><sphereGeometry args={[1, 16, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />{land("#5a9a63")}</mesh>
      {/* Kaya's mansion */}
      <mesh position={[1.4, 1.5, 0]}><boxGeometry args={[2.4, 1.8, 1.8]} />{std("#eae2d0")}</mesh>
      <mesh position={[1.4, 2.7, 0]} rotation-y={Math.PI / 4}><coneGeometry args={[1.9, 1, 4]} />{std("#3f6f9c")}</mesh>
      {[0.6, 1.4, 2.2].map((x) => <mesh key={x} position={[x, 1.0, 0.95]}><cylinderGeometry args={[0.1, 0.1, 1.4, 8]} />{std("#fff")}</mesh>)}
      <Windmill position={[-2.4, 0.6, 1]} s={0.7} />
      <Palm position={[-3, 0.5, -1.6]} />
    </group>
  ),
  conomi: () => (
    <group>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[4.6, 4.8, 1, 12]} />{land("#8f9aa6")}</mesh>
      {/* Arlong Park — a saw-toothed fortress over the water */}
      <mesh position={[0, 1.9, 0]}><boxGeometry args={[3, 2, 2.4]} />{std("#3f6f7a")}</mesh>
      <mesh position={[0, 3.1, 0]}><boxGeometry args={[3.2, 0.5, 2.6]} />{std("#2a4e58")}</mesh>
      {/* shark-fin roof */}
      <mesh position={[0, 3.8, 0]} rotation-y={0}><coneGeometry args={[1.2, 1.6, 3]} />{std("#5a8794")}</mesh>
      {/* saw teeth along the top */}
      {[-1, -0.4, 0.2, 0.8].map((x) => <mesh key={x} position={[x, 3.5, 1.3]} rotation-x={0.2}><coneGeometry args={[0.18, 0.5, 3]} />{std("#cfe0e6")}</mesh>)}
      <mesh position={[0, 1.7, 1.22]}><planeGeometry args={[0.8, 1]} />{std("#12333a")}</mesh>
    </group>
  ),
  loguetown: () => (
    <group>
      <Mound r={5} h={1} color="#8a9a72" segs={10} y={0.4} />
      {[[-2, 1.2], [2, 1.4], [-0.6, 1], [1.2, 0.9]].map(([x, h], i) => <House key={i} position={[x, 0.5, (i % 2 ? 1.4 : -1.4)]} h={h as number} wall={i % 2 ? "#c9b48c" : "#b89a6a"} roof="#7a4f2c" />)}
      {/* the execution platform */}
      <group position={[0, 0, 0]}>
        {[[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].map(([x, z], i) => <mesh key={i} position={[x, 1.6, z]}><boxGeometry args={[0.22, 3, 0.22]} />{std("#5a3f26")}</mesh>)}
        <mesh position={[0, 3.1, 0]}><boxGeometry args={[2.2, 0.3, 2.2]} />{std("#6b4a2c")}</mesh>
        <mesh position={[0, 3.9, 0]}><boxGeometry args={[2.4, 0.4, 0.5]} />{std("#4a3320")}</mesh>
      </group>
    </group>
  ),
  "reverse-mountain": () => (
    <group>
      <Mound r={4} h={7} color="#5a6f8a" segs={10} y={2.5} />
      <Mound r={1.4} h={1.6} color="#eef4ff" segs={7} y={6.2} />
      {/* the four canals climbing the mountain */}
      {[0, 1, 2, 3].map((i) => { const a = (i / 4) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 1.6, 3, Math.sin(a) * 1.6]} rotation-y={a}><boxGeometry args={[0.5, 6, 0.2]} /><meshStandardMaterial color="#2bb0c0" transparent opacity={0.75} /></mesh>; })}
      <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[4.6, 4.8, 0.6, 12]} />{land("#4a6070")}</mesh>
    </group>
  ),
  "whisky-peak": () => (
    <group>
      <Mound r={4.8} h={1} color="#6f8a5c" segs={9} y={0.4} />
      {[[-2, 3.4], [0.4, 4.4], [2.2, 3], [-0.8, 2.6], [1.4, 2.2]].map(([x, h], i) => (
        <group key={i} position={[x as number, 0, (i % 2 ? 1.4 : -1.2)]}>
          <mesh position={[0, (h as number) / 2, 0]}><cylinderGeometry args={[0.7, 0.9, h as number, 8]} />{land("#4f7a48")}</mesh>
          <mesh position={[0, h as number, 0]}><sphereGeometry args={[0.75, 10, 8]} />{land("#5a8a52")}</mesh>
          {(h as number) > 3 && <mesh position={[0.7, (h as number) * 0.6, 0]} rotation-z={-0.6}><cylinderGeometry args={[0.18, 0.22, 1, 7]} />{land("#4f7a48")}</mesh>}
        </group>
      ))}
    </group>
  ),
  jaya: () => (
    <group>
      <mesh position={[-1.4, 1.6, 0]}><boxGeometry args={[3.4, 3.2, 4]} />{land("#7a6f52")}</mesh>
      <mesh position={[-1.4, 3.3, 0]} scale={[3.4, 1, 4]}><sphereGeometry args={[0.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />{land("#4f8a4a")}</mesh>
      {[[-2, 3.7], [-0.8, 3.9], [-1.6, 4.1]].map(([x, y], i) => <House key={i} position={[x as number, y as number, (i - 1) * 1.2]} w={0.8} wall="#c98a5a" roof="#7a4f2c" lit />)}
      {/* the missing (sky) half — a faint outline */}
      <mesh position={[2.4, 1.4, 0]} scale={[2.4, 2.8, 4]}><sphereGeometry args={[0.5, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#7a6f52" transparent opacity={0.25} flatShading /></mesh>
    </group>
  ),
  "water-7": () => (
    <group>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[5.4, 5.6, 1.0, 14]} />{land("#9fae8a")}</mesh>
      {/* the great fountain city — stacked tiers ringed with rooftops */}
      {[[3.8, 1.4, 0.6], [2.8, 2.2, 1.7], [1.8, 2.8, 2.8], [1.0, 2.0, 4.0]].map(([r, h, y], i) => (
        <group key={i}>
          <mesh position={[0, y as number, 0]}><cylinderGeometry args={[r as number, (r as number) + 0.2, h as number, 12]} />{std(i % 2 ? "#cbb489" : "#b39a6c")}</mesh>
          {Array.from({ length: 6 }).map((_, j) => { const a = (j / 6) * Math.PI * 2 + i; return <mesh key={j} position={[Math.cos(a) * (r as number) * 0.9, (y as number) + (h as number) / 2 + 0.18, Math.sin(a) * (r as number) * 0.9]}><boxGeometry args={[0.5, 0.5, 0.5]} />{std(i % 2 ? "#d8c090" : "#c9b489")}</mesh>; })}
        </group>
      ))}
      <mesh position={[0, 5.4, 0]}><coneGeometry args={[1.0, 1.2, 10]} />{std("#3f8fb0")}</mesh>
      <mesh position={[0, 6.1, 0]}><sphereGeometry args={[0.28, 10, 8]} />{glow("#7fd0e0", 0.6)}</mesh>
      {/* ring canal + little bridges spanning it */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.98, 0]}><ringGeometry args={[4.2, 5.2, 40]} /><meshStandardMaterial color="#2bb0c0" roughness={0.3} /></mesh>
      {[0, 1, 2, 3].map((i) => { const a = (i / 4) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 4.7, 1.15, Math.sin(a) * 4.7]} rotation-y={a}><boxGeometry args={[0.4, 0.16, 1.4]} />{std("#8a6a44")}</mesh>; })}
      {/* the sea-train track curving off across the water */}
      {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[-2.4 + i * 1.5, 0.95 - i * 0.02, 4.8 + i * 0.4]} rotation-z={0.02}><boxGeometry args={[1.6, 0.14, 0.5]} />{std("#7c7060")}</mesh>)}
    </group>
  ),
  "enies-lobby": () => (
    <group>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[5.2, 5.4, 1.0, 14]} />{land("#b8c0c8")}</mesh>
      {/* the main courthouse building */}
      <mesh position={[0, 1.6, 0.6]}><boxGeometry args={[3.4, 1.8, 2.4]} />{std("#d8dde2")}</mesh>
      <mesh position={[0, 2.7, 0.6]} rotation-y={Math.PI / 4}><coneGeometry args={[2.2, 1.0, 4]} />{std("#3f6f9c")}</mesh>
      {/* the Tower of Justice */}
      <mesh position={[0, 3.6, -1.2]}><cylinderGeometry args={[1.2, 1.5, 6, 12]} />{std("#e2e7ec")}</mesh>
      <mesh position={[0, 5.4, -1.2]}><cylinderGeometry args={[1.4, 1.4, 0.4, 12]} />{std("#c0c8d0")}</mesh>
      <mesh position={[0, 6.7, -1.2]} rotation-y={Math.PI / 8}><coneGeometry args={[1.6, 1.6, 8]} />{std("#3f6f9c")}</mesh>
      <mesh position={[0, 3.6, -0.02]}><planeGeometry args={[0.8, 3.5]} />{std("#9aa8b4")}</mesh>
      {/* the great Gates of Justice out front */}
      {[-2.4, 2.4].map((x) => <mesh key={x} position={[x, 2.2, 3.4]}><boxGeometry args={[0.9, 4.2, 0.5]} />{std("#7c8794")}</mesh>)}
      <mesh position={[0, 4.3, 3.4]}><boxGeometry args={[5.4, 0.6, 0.5]} />{std("#6a7078")}</mesh>
      {/* courthouse steps */}
      {[4.0, 3.2, 2.4].map((r, i) => <mesh key={i} position={[0, 0.95 + i * 0.32, 0.6]}><cylinderGeometry args={[r, r, 0.32, 14]} />{std("#c9cfd6")}</mesh>)}
    </group>
  ),
  "thriller-bark": () => (
    <group>
      {/* the whole island is a colossal ghost ship */}
      <mesh position={[0, 0.6, 0]} scale={[5, 1.4, 3]}><sphereGeometry args={[1, 20, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />{land("#2a2438")}</mesh>
      <mesh position={[4.6, 0.9, 0]} rotation-z={-Math.PI / 2}><coneGeometry args={[1.4, 1.6, 12]} />{land("#241f34")}</mesh>
      {/* spooky mansion */}
      <mesh position={[-0.5, 2, 0]}><boxGeometry args={[2.4, 2.4, 1.8]} />{std("#3a3550")}</mesh>
      <mesh position={[-0.5, 3.6, 0]} rotation-y={Math.PI / 4}><coneGeometry args={[1.9, 1.6, 4]} />{std("#221d36")}</mesh>
      {[[-1.1, 2], [0.1, 2]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.92]}><planeGeometry args={[0.4, 0.6]} />{glow("#a98bff", 0.9)}</mesh>)}
      {/* giant mast */}
      <mesh position={[1.6, 3, 0]}><cylinderGeometry args={[0.16, 0.22, 6, 8]} />{std("#1f1b30")}</mesh>
      <mesh position={[1.6, 5, 0]}><planeGeometry args={[2, 1.4]} /><meshStandardMaterial color="#4a4360" side={THREE.DoubleSide} /></mesh>
    </group>
  ),
  sabaody: () => (
    <group>
      <Mound r={4.4} h={0.9} color="#6f8a5c" segs={9} y={0.35} />
      {[[-2, 5.5], [1.6, 6.5], [3, 5], [0, 7], [-3.2, 4.8]].map(([x, h], i) => (
        <group key={i} position={[x as number, 0, (i % 2 ? 1.4 : -1.6)]}>
          <mesh position={[0, (h as number) / 2, 0]}><cylinderGeometry args={[0.3, 0.5, h as number, 8]} />{std("#8a6a3a")}</mesh>
          <mesh position={[0, h as number, 0]}><sphereGeometry args={[1.6, 12, 10]} />{land("#b9c24a")}</mesh>
        </group>
      ))}
      <Bubbles position={[0, 0.5, 0]} count={26} spread={8} height={9} />
    </group>
  ),
  "amazon-lily": () => (
    <group>
      <Mound r={4.6} h={2} color="#3f8a56" segs={8} y={0.7} />
      {/* serpent-shaped peak */}
      <mesh position={[0, 3, 0]} scale={[1.4, 2.4, 1.4]}><sphereGeometry args={[1, 14, 12]} />{land("#357a4a")}</mesh>
      <mesh position={[0.6, 5.2, 0.3]} rotation-z={-0.4}><coneGeometry args={[0.7, 1.6, 8]} />{land("#2f6d43")}</mesh>
      {[-0.4, 0.4].map((x) => <mesh key={x} position={[0.9, 5.6, 0.3 + x * 0.3]}><sphereGeometry args={[0.14, 8, 8]} />{glow("#ffdb4a", 0.5)}</mesh>)}
      {[[-2.4, 1], [2.2, 1.2], [0, 1.4]].map(([x, s], i) => <mesh key={i} position={[x as number, 1.4, (i % 2 ? 1.4 : -1.4)]}><icosahedronGeometry args={[0.5 * (s as number), 0]} />{land("#ff9ec4")}</mesh>)}
      <Palm position={[-3, 0.5, 1.6]} /><Palm position={[3, 0.5, -1]} s={0.9} />
    </group>
  ),
  "impel-down": () => (
    <group>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[4.4, 4.8, 1, 10]} />{land("#2a2f38")}</mesh>
      <mesh position={[0, 2.2, 0]}><cylinderGeometry args={[2.4, 2.8, 3.4, 12]} />{std("#3a4048")}</mesh>
      <mesh position={[0, 4.1, 0]}><coneGeometry args={[2.6, 1.2, 12]} />{std("#2a2f38")}</mesh>
      {/* barred gate */}
      {[-0.6, 0, 0.6].map((x) => <mesh key={x} position={[x, 1.8, 2.4]}><cylinderGeometry args={[0.1, 0.1, 2.4, 6]} />{std("#8a93a0")}</mesh>)}
      <mesh position={[0, 1.8, 2.3]}><planeGeometry args={[1.8, 2.4]} />{glow("#c0392b", 0.3)}</mesh>
    </group>
  ),
  marineford: () => (
    <group>
      <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[5.6, 5.8, 1.6, 14]} />{land("#aeb6c0")}</mesh>
      {/* the great HQ keep */}
      <mesh position={[0, 2.9, -0.5]}><boxGeometry args={[3.6, 4.0, 2.8]} />{std("#eef2f6")}</mesh>
      <mesh position={[0, 5.4, -0.5]} rotation-y={Math.PI / 4}><coneGeometry args={[2.8, 2.0, 4]} />{std("#2f6fae")}</mesh>
      <mesh position={[0, 3.0, 0.92]}><planeGeometry args={[1.6, 1.0]} />{std("#1f4e79")}</mesh>
      {/* flanking towers */}
      {[-2.1, 2.1].map((x) => <group key={x} position={[x, 2.6, 0.8]}><mesh><cylinderGeometry args={[0.7, 0.8, 3.6, 10]} />{std("#e4e9ee")}</mesh><mesh position={[0, 2.1, 0]}><coneGeometry args={[0.9, 1.1, 10]} />{std("#2f6fae")}</mesh></group>)}
      {[-3.4, 3.4].map((x) => <group key={x} position={[x, 1.9, -1.6]}><mesh><cylinderGeometry args={[0.5, 0.6, 2.4, 10]} />{std("#dfe6ec")}</mesh><mesh position={[0, 1.5, 0]}><coneGeometry args={[0.7, 0.9, 10]} />{std("#2f6fae")}</mesh></group>)}
      {/* execution platform out front */}
      <mesh position={[0, 1.9, 3.2]}><boxGeometry args={[2.8, 0.5, 1.4]} />{std("#c9d0d8")}</mesh>
      {[-1.2, 1.2].map((x) => <mesh key={x} position={[x, 2.5, 3.2]}><boxGeometry args={[0.22, 1.2, 0.22]} />{std("#8a93a0")}</mesh>)}
      <mesh position={[0, 3.1, 3.2]}><boxGeometry args={[2.6, 0.22, 0.22]} />{std("#6a7078")}</mesh>
      {/* the great wall ring */}
      {Array.from({ length: 14 }).map((_, i) => { const a = (i / 14) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 5.1, 1.7, Math.sin(a) * 5.1]}><boxGeometry args={[0.7, 1.0, 0.7]} />{std("#cfd6de")}</mesh>; })}
    </group>
  ),
  dressrosa: () => (
    <group>
      <Mound r={5} h={1.2} color="#7fa863" segs={10} y={0.4} />
      {/* Corrida Colosseum */}
      <mesh position={[-1.4, 1.6, 0]}><cylinderGeometry args={[2, 2, 2.4, 16, 1, true]} />{std("#d98a4a")}</mesh>
      <mesh position={[-1.4, 2.9, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[2, 0.3, 8, 20]} />{std("#c0502f")}</mesh>
      {/* colourful toy-like houses */}
      {[["#e05a6a", 2.4], ["#5aa0e0", 2.2], ["#e0b84a", 1.4], ["#7ac06a", 2.4]].map((h, i) => (
        <group key={i} position={[1.6 + (i % 2) * 1.3, 0.5, (i < 2 ? 1.6 : -1.6)]}>
          <mesh position={[0, (h[1] as number) / 2, 0]}><boxGeometry args={[1, h[1] as number, 1]} />{std(h[0] as string)}</mesh>
          <mesh position={[0, (h[1] as number) + 0.2, 0]} rotation-y={Math.PI / 4}><coneGeometry args={[0.8, 0.6, 4]} />{std("#fff")}</mesh>
        </group>
      ))}
    </group>
  ),
  zou: () => <Zunesha />,
  drum: () => (
    <group>
      <Mound r={5.4} h={2.2} color="#e9f3fb" segs={10} y={0.8} />
      {/* the Drum Rockies — a row of tall jagged snow peaks */}
      {[[-2.6, 5.2], [-0.6, 6.8], [1.4, 5.6], [2.9, 4.2]].map(([x, h], i) => (
        <group key={i} position={[x as number, 0, (i % 2 ? -0.8 : 0.6)]}>
          <Mound r={1.5 - i * 0.14} h={h as number} color="#f7fbff" segs={6} y={(h as number) / 2 + 0.4} />
          <mesh position={[0, (h as number) + 0.35, 0]}><coneGeometry args={[0.48 - i * 0.05, 0.8, 6]} />{std("#ffffff")}</mesh>
        </group>
      ))}
      {/* Dr. Kureha's castle perched on the tallest peak */}
      <group position={[-0.6, 6.6, 0]}>
        <mesh><boxGeometry args={[1.6, 1.8, 1.6]} />{std("#c9d6e2")}</mesh>
        {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.8, 0]}><cylinderGeometry args={[0.34, 0.4, 1.9, 8]} />{std("#b9c6d2")}</mesh>)}
        {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 1.95, 0]}><coneGeometry args={[0.46, 0.7, 8]} />{std("#c0392b")}</mesh>)}
        <mesh position={[0, 1.15, 0]}><coneGeometry args={[0.55, 0.9, 8]} />{std("#c0392b")}</mesh>
      </group>
      {/* snowy village at the base */}
      <House position={[3.0, 0.8, 1.7]} w={0.8} wall="#e6eef5" roof="#3f6f9c" lit />
      <House position={[-3.1, 0.8, -1.2]} w={0.85} wall="#dce8f2" roof="#c0392b" />
      <Pine position={[-3.5, 0.8, 1.6]} snowy /><Pine position={[3.5, 0.8, -1]} s={0.9} snowy /><Pine position={[0.5, 0.8, 2.7]} s={1.1} snowy />
      <Snowfall radius={6} height={12} />
    </group>
  ),
  alabasta: () => (
    <group>
      <Mound r={5.6} h={1.6} color="#d8b873" segs={11} y={0.6} />
      {/* great pyramids */}
      <Mound r={2.0} h={4.0} color="#caa05a" segs={4} y={2.0} />
      <group position={[2.8, 0, -1.2]}><Mound r={1.3} h={2.8} color="#bb924c" segs={4} y={1.4} /></group>
      <group position={[3.4, 0, 0.6]}><Mound r={0.9} h={1.9} color="#c9a25a" segs={4} y={1.0} /></group>
      {/* Alubarna palace — central golden dome + flanking spires on a walled terrace */}
      <group position={[-2.1, 0, 1.0]}>
        <mesh position={[0, 0.8, 0]}><boxGeometry args={[3.2, 1.6, 2.6]} />{std("#cdb98a")}</mesh>
        <mesh position={[0, 2.0, 0]}><boxGeometry args={[2.0, 1.4, 1.8]} />{std("#e0cf9c")}</mesh>
        <mesh position={[0, 3.3, 0]}><sphereGeometry args={[1.05, 16, 12]} /><meshStandardMaterial color="#e0a52a" roughness={0.35} metalness={0.4} /></mesh>
        <mesh position={[0, 4.5, 0]}><coneGeometry args={[0.22, 0.7, 8]} />{glow("#ffd166", 0.6)}</mesh>
        {[-1, 1].map((s) => <group key={s} position={[s * 1.15, 2.0, 0]}><mesh><cylinderGeometry args={[0.34, 0.4, 1.8, 10]} />{std("#d8c090")}</mesh><mesh position={[0, 1.2, 0]}><sphereGeometry args={[0.42, 12, 10]} /><meshStandardMaterial color="#e0a52a" roughness={0.4} metalness={0.35} /></mesh></group>)}
      </group>
      {/* palm-ringed oasis */}
      <mesh rotation-x={-Math.PI / 2} position={[2.6, 0.16, 2.2]}><circleGeometry args={[1.3, 22]} /><meshStandardMaterial color="#2bb0c0" roughness={0.3} /></mesh>
      <Palm position={[1.9, 0.4, 2.4]} /><Palm position={[3.2, 0.4, 2.0]} s={0.85} /><Palm position={[2.6, 0.4, 3.2]} s={0.9} />
    </group>
  ),

  baratie: () => (
    <group>
      {/* fish-shaped floating restaurant ship */}
      <mesh scale={[3.4, 1, 1.6]} position={[0, 0.2, 0]}><sphereGeometry args={[1, 24, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />{land("#c0502f")}</mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.24, 0]} scale={[3.3, 1.5, 1]}><circleGeometry args={[1, 32]} />{std("#e0925f")}</mesh>
      {/* fish head (bow) + eyes */}
      <mesh position={[3.4, 0.6, 0]}><sphereGeometry args={[1, 16, 12]} />{land("#d4884a")}</mesh>
      {[0.4, -0.4].map((z) => <mesh key={z} position={[4.0, 0.85, z]}><sphereGeometry args={[0.17, 8, 8]} />{std("#1a1a1a")}</mesh>)}
      {/* tail fin (stern) */}
      <mesh position={[-3.4, 0.9, 0]} rotation-z={0.4}><coneGeometry args={[1, 1.8, 5]} />{land("#c0502f")}</mesh>
      {/* restaurant building */}
      <mesh position={[0, 1.5, 0]}><boxGeometry args={[2.4, 1.9, 1.7]} />{std("#e6d3a3")}</mesh>
      <mesh position={[0, 2.8, 0]}><boxGeometry args={[1.6, 1, 1.2]} />{std("#d8c090")}</mesh>
      <mesh position={[0, 3.6, 0]} rotation-y={Math.PI / 4}><coneGeometry args={[1.4, 0.8, 4]} />{std("#b23a2e")}</mesh>
      <mesh position={[0, 2.6, 0.65]}><boxGeometry args={[1, 0.5, 0.15]} />{glow("#e23b2e", 0.3)}</mesh>
      {[[-0.7, 1.3], [0.7, 1.3], [0, 1.9]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.86]}><planeGeometry args={[0.45, 0.45]} />{glow("#ffce6a", 0.6)}</mesh>)}
    </group>
  ),
  "little-garden": () => (
    <group>
      <Mound r={5} h={1.6} color="#3f6d3a" segs={9} y={0.5} />
      {[[-2.6, 0], [2.4, -1]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Mound r={2 - i * 0.3} h={4 - i * 0.6} color="#5a4a32" segs={6} y={(4 - i * 0.6) / 2 + 0.4} />
          <mesh position={[0, 4.2 - i * 0.6, 0]}><sphereGeometry args={[0.6, 10, 8]} />{glow("#ff5a1f", 1)}</mesh>
        </group>
      ))}
      {/* long-neck dinosaur */}
      <group position={[0, 0, 1.9]} rotation-y={0.3}>
        <mesh position={[0, 1.4, 0]} scale={[1.6, 1, 2]}><sphereGeometry args={[1, 12, 10]} />{land("#46663f")}</mesh>
        {[2.4, 3.2, 3.9].map((y, i) => <mesh key={i} position={[0.4 + i * 0.2, y, 0]}><sphereGeometry args={[0.42 - i * 0.07, 10, 8]} />{land("#46663f")}</mesh>)}
        <mesh position={[1.4, 4.3, 0]}><sphereGeometry args={[0.32, 10, 8]} />{land("#3f5c39")}</mesh>
      </group>
      <Palm position={[-3.6, 0.5, 1.4]} s={1.5} /><Palm position={[3.6, 0.5, 1]} s={1.3} />
    </group>
  ),
  skypiea: () => (
    <group>
      <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[5.0, 4.4, 0.9, 14]} />{land("#eaf6ff")}</mesh>
      <mesh position={[0, -2.0, 0]} rotation-x={Math.PI}><coneGeometry args={[4.2, 4.0, 8]} />{land("#dbe9f5")}</mesh>
      {/* Giant Jack — the towering beanstalk */}
      <mesh position={[-1.6, 3.4, 0.4]} rotation-z={0.12}><cylinderGeometry args={[0.42, 0.7, 7, 8]} />{land("#4f8a4a")}</mesh>
      <mesh position={[-1.3, 6.9, 0.5]}><icosahedronGeometry args={[1.1, 0]} />{land("#5aa052")}</mesh>
      {/* Upper Yard's giant tree */}
      <mesh position={[2.6, 2.2, -0.6]}><cylinderGeometry args={[0.5, 0.9, 4, 8]} />{land("#6b4a2c")}</mesh>
      <mesh position={[2.6, 4.6, -0.6]}><icosahedronGeometry args={[1.4, 0]} />{land("#4f8a4a")}</mesh>
      {/* angel-island buildings */}
      {[[1.2, 1.2, 1.4], [2.1, 0.95, 0.4]].map(([x, s, z], i) => (
        <group key={i} position={[x as number, 1.1, z as number]}>
          <mesh><boxGeometry args={[1.3 * (s as number), 1.5, 1.3 * (s as number)]} />{std("#f3fbff")}</mesh>
          <mesh position={[0, 1.1, 0]} rotation-y={Math.PI / 4}><coneGeometry args={[1.1 * (s as number), 0.9, 4]} />{std("#cfe6f5")}</mesh>
        </group>
      ))}
      {/* the great golden Bell of Shandora on its platform */}
      <group position={[0.4, 1.4, 2.4]}>
        <mesh><boxGeometry args={[1.4, 0.3, 1.4]} />{std("#e7d6a6")}</mesh>
        {[-0.5, 0.5].map((x) => <mesh key={x} position={[x, 0.9, 0]} rotation-z={x > 0 ? -0.2 : 0.2}><cylinderGeometry args={[0.09, 0.09, 1.8, 8]} />{std("#c9b489")}</mesh>)}
        <mesh position={[0, 1.7, 0]}><boxGeometry args={[1.3, 0.12, 0.2]} />{std("#b39a6c")}</mesh>
        <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.32, 0.42, 0.7, 12]} /><meshStandardMaterial color="#e0a52a" roughness={0.35} metalness={0.5} /></mesh>
      </group>
      {[[-3.2, 1.8, -2], [3.4, 2.2, -1.6], [0, 2.8, -3.2]].map((p, i) => <mesh key={i} position={p as [number, number, number]}><sphereGeometry args={[1.3 + (i % 2) * 0.4, 12, 10]} /><meshStandardMaterial color="#fff" roughness={1} /></mesh>)}
    </group>
  ),
  wano: () => (
    <group>
      {/* Mount Fuji */}
      <Mound r={5.0} h={5.2} color="#3f7a52" segs={9} y={2.0} />
      <Mound r={1.9} h={1.7} color="#f3fbff" segs={8} y={4.4} />
      {/* the Flower Capital's four-tier keep */}
      {[0, 1, 2, 3].map((i) => (
        <group key={i} position={[2.2, 0.7 + i * 0.72, 1.3]}>
          <mesh><boxGeometry args={[1.8 - i * 0.32, 0.52, 1.8 - i * 0.32]} />{std("#7a2f24")}</mesh>
          <mesh position={[0, 0.42, 0]} rotation-y={Math.PI / 4}><coneGeometry args={[1.5 - i * 0.26, 0.46, 4]} />{std("#b23a2e")}</mesh>
        </group>
      ))}
      <House position={[3.4, 0.6, -0.4]} w={0.9} wall="#e6d3a3" roof="#7a2f24" lit />
      <House position={[3.0, 0.6, 2.1]} w={0.8} wall="#d8c090" roof="#7a2f24" />
      {/* twin torii gates */}
      {[[-2.4, 1.6], [-3.0, -0.4]].map(([px, pz], gi) => (
        <group key={gi} position={[px as number, 0.4, pz as number]}>
          {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.9, 0]}><cylinderGeometry args={[0.11, 0.13, 1.8, 8]} />{std("#c0392b")}</mesh>)}
          <mesh position={[0, 1.85, 0]}><boxGeometry args={[2, 0.2, 0.28]} />{std("#a82f22")}</mesh>
          <mesh position={[0, 1.55, 0]}><boxGeometry args={[1.6, 0.15, 0.22]} />{std("#c0392b")}</mesh>
        </group>
      ))}
      <Blossom position={[-3.2, 0.5, -1.6]} /><Blossom position={[3.2, 0.5, -1.6]} s={0.85} /><Blossom position={[-2.6, 0.5, 2.3]} s={0.9} /><Blossom position={[0.4, 0.5, -2.9]} s={0.8} />
    </group>
  ),
  "punk-hazard": () => (
    <group>
      {/* burning half */}
      <group position={[-2.4, 0, 0]}>
        <Mound r={2.8} h={1.4} color="#6e2a1e" segs={7} y={0.5} />
        <Mound r={1.6} h={3.6} color="#4a1f14" segs={6} y={1.9} />
        <mesh position={[0, 3.7, 0]}><sphereGeometry args={[0.8, 12, 10]} />{glow("#ff5a1f", 1.1)}</mesh>
        <Rock position={[1.3, 0.4, 1]} s={0.6} color="#5a2a1e" />
      </group>
      {/* frozen half */}
      <group position={[2.4, 0, 0]}>
        <Mound r={2.8} h={1.4} color="#cfe6f0" segs={7} y={0.5} />
        <Mound r={1.6} h={3.8} color="#eef7ff" segs={6} y={2} />
        <Mound r={0.9} h={1.2} color="#ffffff" segs={5} y={4} />
      </group>
      {/* central research lab dome */}
      <mesh position={[0, 1.1, 1.2]}><sphereGeometry args={[1.4, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#9aa4b0" roughness={0.4} metalness={0.3} /></mesh>
      <mesh position={[0, 1.1, 1.2]}><cylinderGeometry args={[1.45, 1.45, 0.2, 16]} />{std("#7c8794")}</mesh>
    </group>
  ),
  egghead: () => (
    <group>
      <mesh position={[0, 0.6, 0]}><cylinderGeometry args={[4.8, 5, 1.2, 14]} />{std("#2a6e7e")}</mesh>
      {/* giant Vegapunk lab head */}
      <mesh position={[0, 2.7, 0]}><sphereGeometry args={[2.2, 24, 18]} /><meshStandardMaterial color="#dfe9ee" roughness={0.25} metalness={0.45} /></mesh>
      <mesh position={[0, 2.7, 0]}><sphereGeometry args={[2.25, 24, 10]} /><meshStandardMaterial color="#56d6e0" transparent opacity={0.18} wireframe /></mesh>
      {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 3, 2]}><circleGeometry args={[0.28, 16]} />{glow("#7ef0f8", 0.9)}</mesh>)}
      {[[-3, 2.4], [3, 2], [-1.8, 1.6], [2.2, 2.6]].map(([x, h], i) => (
        <group key={i} position={[x as number, 1.2, i % 2 ? 1.9 : -1.9]}>
          <mesh><cylinderGeometry args={[0.22, 0.28, h as number, 8]} />{std("#22535f")}</mesh>
          <mesh position={[0, (h as number) / 2 + 0.1, 0]}><sphereGeometry args={[0.18, 10, 10]} />{glow("#7ef0f8", 1)}</mesh>
        </group>
      ))}
      <mesh position={[0, 1.35, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[3.3, 0.1, 8, 40]} />{glow("#56d6e0", 0.6)}</mesh>
    </group>
  ),
  "fish-man-island": () => (
    <group>
      <mesh position={[0, 1.2, 0]}><sphereGeometry args={[5.8, 24, 18]} /><meshStandardMaterial color="#7fd0e0" transparent opacity={0.14} roughness={0.05} metalness={0.2} /></mesh>
      <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[4.8, 5.0, 0.7, 16]} />{land("#0a4a60")}</mesh>
      {/* Sunlight Tree Eve — thick trunk + glowing canopy */}
      <mesh position={[0, 2.9, -0.6]}><cylinderGeometry args={[0.8, 1.4, 5.6, 12]} />{land("#6b4a2c")}</mesh>
      <mesh position={[0, 5.7, -0.6]}><icosahedronGeometry args={[1.6, 0]} /><meshStandardMaterial color="#8fd07a" emissive="#c8f0a0" emissiveIntensity={0.4} roughness={0.85} /></mesh>
      {/* Ryugu Palace — a cluster of pink domes, the central one grand */}
      {[[-2.2, "#f6a8c8", 0], [-0.9, "#f6a8c8", 0], [0.6, "#e98abf", 1], [2.0, "#f6a8c8", 0]].map(([x, c, big], i) => (
        <group key={i} position={[x as number, 0.6, 1.6]}>
          <mesh><cylinderGeometry args={[0.72, 0.82, 1.5 + (big ? 0.9 : 0), 10]} />{std(c as string)}</mesh>
          <mesh position={[0, 1.05 + (big ? 0.75 : 0), 0]}><sphereGeometry args={[0.76, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />{std("#ffd9e7")}</mesh>
          <mesh position={[0, 1.9 + (big ? 0.95 : 0), 0]}><coneGeometry args={[0.12, 0.4, 8]} />{glow("#ffd166", 0.45)}</mesh>
        </group>
      ))}
      {/* coral garden */}
      {[[-3.4, "#f0a24a"], [3.4, "#e0708f"], [-2.6, "#7ac0a0"], [2.8, "#f0a24a"]].map(([x, c], i) => <mesh key={i} position={[x as number, 0.9, i % 2 ? -1.6 : -2.4]}><coneGeometry args={[0.4, 1.6, 5]} />{land(c as string)}</mesh>)}
      <Bubbles position={[0, 1, 0]} count={26} spread={8} height={8} />
    </group>
  ),
  "laugh-tale": () => (
    <group>
      <Mound r={4.4} h={2} color="#1c3a2a" segs={8} y={0.7} />
      <Mound r={2} h={3.2} color="#143026" segs={6} y={2} />
      {/* golden tree of treasure */}
      <mesh position={[0, 3.6, 0]}><cylinderGeometry args={[0.3, 0.5, 1.6, 8]} /><meshStandardMaterial color="#b8881f" roughness={0.3} metalness={0.55} /></mesh>
      {[[0, 4.8, 0], [-0.7, 4.6, 0.3], [0.7, 4.6, -0.3]].map((p, i) => <mesh key={i} position={p as [number, number, number]}><icosahedronGeometry args={[0.8, 0]} /><meshStandardMaterial color="#ffe08a" emissive="#ffd166" emissiveIntensity={0.9} roughness={0.3} metalness={0.4} /></mesh>)}
      {[0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2; return <mesh key={i} position={[Math.cos(a) * 1.6, 5.4, Math.sin(a) * 1.6]} rotation-z={0.3}><cylinderGeometry args={[0.04, 0.16, 4, 6]} /><meshStandardMaterial color="#fff3c4" emissive="#ffd166" emissiveIntensity={1} transparent opacity={0.5} /></mesh>; })}
      <mesh position={[0, 5, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[2, 0.1, 10, 32]} />{glow("#ffd166", 1.3)}</mesh>
      <Snowfall count={30} radius={5} height={9} />
    </group>
  ),
};

// ── the island ──────────────────────────────────────────────────────────────
export function Island3D({ island }: { island: IslandCard }) {
  const k = islandArchetype(island);
  const seed = useMemo(() => {
    let n = 0; for (const ch of island.slug) n = (n * 31 + ch.charCodeAt(0)) % 1000; return n / 1000;
  }, [island.slug]);
  const sig = SIGNATURE[island.slug];
  const isFloating = isFloatingIsland(island);
  const isShipIsland = island.slug === "baratie" || island.slug === "thriller-bark";
  const isSnow = k === "winter" || island.slug === "drum";
  const isDark = k === "ghost" || k === "final" || island.slug === "impel-down";
  const beachColor = isSnow ? "#dceaf2" : isDark ? "#39414f" : "#e7d6a6";
  const baseColor = isSnow ? "#a9c2d2" : isDark ? "#242a32" : "#9c8757";

  return (
    <group>
      {/* solid foundation (its sides meet the sea) + beach + foam at the waterline */}
      {!isFloating && <>
        {/* the land mass extends down through the waterline so the island sits
            IN the sea rather than hovering — top meets the beach at y≈0.05 */}
        <mesh position={[0, -0.82, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[6.1, 5.0, 1.7, 40]} />
          {land(baseColor)}
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.05, 0]} receiveShadow>
          <circleGeometry args={[6.4, 40]} />
          <meshStandardMaterial color={beachColor} roughness={1} />
        </mesh>
        <ShoreFoam />
        {!isShipIsland && <CoastalRocks seed={seed} />}
      </>}
      {sig ? sig() : <Scene k={k} seed={seed} />}
    </group>
  );
}

// animated foam ring lapping the shore
function ShoreFoam() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (!ref.current) return;
    const t = 1 + Math.sin(s.clock.elapsedTime * 1.5) * 0.02;
    ref.current.scale.set(t, t, t);
    (ref.current.material as THREE.MeshBasicMaterial).opacity = 0.5 + Math.sin(s.clock.elapsedTime * 1.5) * 0.15;
  });
  return (
    // local y ≈ -0.30 so the ring laps near the MEAN waterline (world ~0.13)
    // now that non-floating islands ride at group y=0.55 (scale 1.4)
    <mesh ref={ref} rotation-x={-Math.PI / 2} position={[0, -0.3, 0]}>
      <ringGeometry args={[6.3, 7.0, 48]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.5} depthWrite={false} />
    </mesh>
  );
}

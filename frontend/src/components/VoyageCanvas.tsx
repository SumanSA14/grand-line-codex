import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { Ship3D } from "./Ship3D";
import { Ocean, sampleWave } from "./three/Ocean";
import { GradientSky } from "./three/GradientSky";
import { Island3D, isFloatingIsland } from "./three/Island3D";
import { CinematicFX, SceneEnv, Atmosphere } from "./three/Effects";
import type { IslandCard } from "../types";

// soft radial blob texture for the ship's contact shadow on the water
let _blob: THREE.CanvasTexture | null = null;
function blobTex(): THREE.CanvasTexture {
  if (_blob) return _blob;
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grd.addColorStop(0, "rgba(0,0,0,0.45)"); grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  _blob = new THREE.CanvasTexture(c);
  return _blob;
}

const SPACING = 46; // world units between islands — more open sea to cross
const VIEW_AHEAD = 8; // how far ahead the "current" island sits
const SHIP_Z = 2.2;

type Pal = { top: string; mid: string; bottom: string };
type Sea = { deep: string; shallow: string; foam: string };

const SKY3D: Record<string, Pal> = {
  East_Blue: { top: "#7fc7ef", mid: "#bfe6ff", bottom: "#ffe9c2" },
  Grand_Line: { top: "#56b0e4", mid: "#bdeaff", bottom: "#e8f6ff" },
  Sky: { top: "#9fdcff", mid: "#eaf7ff", bottom: "#ffffff" },
  Calm_Belt: { top: "#3f8a99", mid: "#a7d0d6", bottom: "#dfeef0" },
  New_World: { top: "#5a3a6e", mid: "#c7607a", bottom: "#f3c79c" },
  Other: { top: "#56b0e4", mid: "#bdeaff", bottom: "#eaf6ff" },
};
const OCEAN3D: Record<string, Sea> = {
  East_Blue: { deep: "#0a4a6a", shallow: "#1fa6cf", foam: "#eaf8ff" },
  Grand_Line: { deep: "#0a4250", shallow: "#1aa3b8", foam: "#eaf8fb" },
  Sky: { deep: "#2a7fae", shallow: "#9fd6ef", foam: "#ffffff" },
  Calm_Belt: { deep: "#08363f", shallow: "#3f97a3", foam: "#dff0f2" },
  New_World: { deep: "#2a1a3a", shallow: "#7d5a8a", foam: "#f0d9e2" },
  Other: { deep: "#0a4250", shallow: "#1aa3b8", foam: "#eaf8fb" },
};
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// day → night targets (blended in over the second half of the voyage)
const NIGHT_SKY = new THREE.Color("#0a1630");
const NIGHT_HORIZON = new THREE.Color("#182a48");
const NIGHT_SEA = new THREE.Color("#060f1c");
const NIGHT_SEA2 = new THREE.Color("#0e2438");
const SUN_DAY = new THREE.Color("#fff4dc");
const SUN_NIGHT = new THREE.Color("#9fb6e0");

// islands that hide a glowing Poneglyph to find on the voyage
export const PONEGLYPH_SLUGS = ["alabasta", "skypiea", "fish-man-island", "zou", "whole-cake", "wano"];

// open-sea encounters that play on the legs BETWEEN islands
export type SeaEventKind = "seaking" | "storm" | "marine" | "whale" | "bottle" | "current";
export interface Scenario { kind: SeaEventKind; emoji: string; title: string; text: string; }
export const SCENARIOS: Scenario[] = [
  { kind: "seaking", emoji: "🐉", title: "Sea King!", text: "A colossal Sea King rears out of the deep off the bow — hold fast!" },
  { kind: "marine", emoji: "🔵", title: "Marine patrol", text: "A Marine warship shadows your course. Slip past before they signal HQ." },
  { kind: "storm", emoji: "🌩️", title: "Sudden squall", text: "The Grand Line's weather turns on a coin — a squall lashes the deck." },
  { kind: "whale", emoji: "🐋", title: "Island whales", text: "A pod of island-sized whales breaches alongside, singing across the swell." },
  { kind: "bottle", emoji: "🍾", title: "Message in a bottle", text: "A bottle bobs past — a scrap of a cover story from another crew's adventure." },
  { kind: "current", emoji: "🧭", title: "Knock-Up stream?", text: "The Log Pose spins wild — a strange current drags you toward the horizon." },
];

const clampN = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export function legScenario(p: number, N: number): (Scenario & { leg: number; intensity: number }) | null {
  const pos = p * N;
  const k = Math.round(pos);
  const dist = Math.abs(pos - k);
  if (k <= 0 || k >= N || dist > 0.3) return null;
  const s = SCENARIOS[(k - 1) % SCENARIOS.length];
  return { ...s, leg: k, intensity: clampN(1 - dist / 0.3, 0, 1) };
}

function islandSeed(slug: string) {
  let n = 0;
  for (const ch of slug) n = (n * 31 + ch.charCodeAt(0)) % 1000;
  return n / 1000;
}

function Gulls() {
  const ref = useRef<THREE.Group>(null);
  const birds = useMemo(() => Array.from({ length: 5 }, (_, i) => ({ r: 8 + i * 2.5, h: 11 + (i % 3) * 2, sp: 0.12 + i * 0.03, off: i * 1.3 })), []);
  useFrame((s) => {
    if (!ref.current) return;
    const t = s.clock.elapsedTime;
    ref.current.children.forEach((c, i) => {
      const b = birds[i];
      const a = t * b.sp + b.off;
      c.position.set(Math.cos(a) * b.r, b.h, -14 + Math.sin(a) * b.r);
      c.rotation.y = -a;
      const flap = Math.sin(t * 8 + b.off) * 0.5;
      (c.children[0] as THREE.Mesh).rotation.z = flap;
      (c.children[1] as THREE.Mesh).rotation.z = -flap;
    });
  });
  return (
    <group ref={ref}>
      {birds.map((_, i) => (
        <group key={i}>
          <mesh position={[0.18, 0, 0]}><boxGeometry args={[0.4, 0.02, 0.12]} /><meshStandardMaterial color="#3a4350" /></mesh>
          <mesh position={[-0.18, 0, 0]}><boxGeometry args={[0.4, 0.02, 0.12]} /><meshStandardMaterial color="#3a4350" /></mesh>
        </group>
      ))}
    </group>
  );
}

function Clouds() {
  const ref = useRef<THREE.Group>(null);
  const puffs = useMemo(() => Array.from({ length: 7 }, (_, i) => ({ x: (i - 3) * 9 + (i % 2) * 4, y: 16 + (i % 3) * 3, z: -40 - i * 6, s: 3 + (i % 3) })), []);
  useFrame((s) => { if (ref.current) ref.current.position.x = Math.sin(s.clock.elapsedTime * 0.02) * 4; });
  return (
    <group ref={ref}>
      {puffs.map((p, i) => (
        <group key={i} position={[p.x, p.y, p.z]}>
          {/* cool shadowed underbelly gives the puff volume from below */}
          {[0, 1, 2].map((j) => (
            <mesh key={`b${j}`} position={[(j - 1) * p.s * 0.7, (j === 1 ? 0.6 : 0) * p.s * 0.2 - p.s * 0.28, 0]}>
              <sphereGeometry args={[p.s * (j === 1 ? 0.94 : 0.74), 10, 8]} />
              <meshStandardMaterial color="#9fb2cc" roughness={1} />
            </mesh>
          ))}
          {[0, 1, 2].map((j) => (
            <mesh key={j} position={[(j - 1) * p.s * 0.7, (j === 1 ? 0.6 : 0) * p.s * 0.2, 0]}>
              <sphereGeometry args={[p.s * (j === 1 ? 0.9 : 0.7), 14, 12]} />
              <meshStandardMaterial color="#fbfdff" roughness={0.95} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

// A glowing Road Poneglyph — clickable; finding it reports back to the HUD.
function Poneglyph({ onFound }: { onFound: () => void }) {
  const ref = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  useFrame((s) => {
    if (!ref.current) return;
    ref.current.rotation.y = s.clock.elapsedTime * 0.5;
    ref.current.position.y = 2.8 + Math.sin(s.clock.elapsedTime * 1.5) * 0.18;
  });
  return (
    <group
      ref={ref}
      position={[0, 2.8, 0]}
      scale={hover ? 1.18 : 1}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { setHover(false); document.body.style.cursor = "auto"; }}
      onClick={(e) => { e.stopPropagation(); document.body.style.cursor = "auto"; onFound(); }}
    >
      <mesh><boxGeometry args={[0.95, 1.5, 0.2]} /><meshStandardMaterial color="#15212b" roughness={0.5} metalness={0.3} emissive="#3a0d0a" emissiveIntensity={0.4} /></mesh>
      {[0.45, 0.12, -0.2, -0.52].map((y, i) => (
        <mesh key={i} position={[0, y, 0.11]}><planeGeometry args={[0.62, 0.07]} /><meshStandardMaterial color="#ff5a4a" emissive="#ff3a2a" emissiveIntensity={1.6} /></mesh>
      ))}
      <mesh position={[0.18, 0, 0.11]}><planeGeometry args={[0.08, 1.15]} /><meshStandardMaterial color="#ff5a4a" emissive="#ff3a2a" emissiveIntensity={1.6} /></mesh>
    </group>
  );
}

// Fire-the-cannons: a small pool of cannonballs + splash rings, driven by a
// `fireRef` counter that the HUD increments.
function Cannonballs({ fireRef }: { fireRef: React.MutableRefObject<number> }) {
  const POOL = 8;
  const last = useRef(0);
  const balls = useRef(Array.from({ length: POOL }, () => ({ active: false, t: 0, p: new THREE.Vector3(), v: new THREE.Vector3() })));
  const splashes = useRef(Array.from({ length: POOL }, () => ({ active: false, t: 0, p: new THREE.Vector3() })));
  const ballMesh = useRef<(THREE.Mesh | null)[]>([]);
  const splashMesh = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    if (fireRef.current > last.current) {
      last.current = fireRef.current;
      const b = balls.current.find((x) => !x.active);
      if (b) {
        // alternate broadsides (port / starboard) — far more visible + authentic
        const dir = last.current % 2 === 0 ? 1 : -1;
        b.active = true; b.t = 0;
        b.p.set(dir * 0.9, 1.0, SHIP_Z - 0.2);
        b.v.set(dir * 4.6, 6.6, -3.0 + (Math.random() - 0.5) * 1.5);
      }
    }
    balls.current.forEach((b, i) => {
      const m = ballMesh.current[i];
      if (!b.active) { if (m) m.visible = false; return; }
      b.t += dt; b.v.y -= 14 * dt; b.p.addScaledVector(b.v, dt);
      if (m) { m.visible = true; m.position.copy(b.p); }
      const wh = sampleWave(b.p.x, b.p.z, t).h;
      if (b.p.y <= wh || b.t > 4) {
        b.active = false; if (m) m.visible = false;
        if (b.t <= 4) { const s = splashes.current.find((x) => !x.active); if (s) { s.active = true; s.t = 0; s.p.set(b.p.x, wh + 0.06, b.p.z); } }
      }
    });
    splashes.current.forEach((s, i) => {
      const m = splashMesh.current[i];
      if (!s.active) { if (m) m.visible = false; return; }
      s.t += dt; const k = s.t / 0.6;
      if (k >= 1) { s.active = false; if (m) m.visible = false; return; }
      if (m) { m.visible = true; m.position.copy(s.p); const sc = 0.4 + k * 2.4; m.scale.set(sc, sc, sc); (m.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - k); }
    });
  });

  return (
    <group>
      {balls.current.map((_, i) => (
        <mesh key={`b${i}`} ref={(el) => (ballMesh.current[i] = el)} visible={false}>
          <sphereGeometry args={[0.22, 14, 14]} />
          <meshStandardMaterial color="#1b1f26" roughness={0.35} metalness={0.6} />
        </mesh>
      ))}
      {splashes.current.map((_, i) => (
        <mesh key={`s${i}`} ref={(el) => (splashMesh.current[i] = el)} visible={false} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.3, 0.5, 20]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.7} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

// Night sky stars — fade in over the second half of the voyage (day→night).
function Stars({ progressRef }: { progressRef: React.MutableRefObject<number> }) {
  const mat = useRef<THREE.PointsMaterial>(null);
  const geo = useMemo(() => {
    const n = 280; const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = 150, th = (i * 12.9898) % (Math.PI * 2), ph = (i * 7.233) % (Math.PI * 0.48);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.cos(ph) + 12;
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); return g;
  }, []);
  useFrame(() => { if (mat.current) mat.current.opacity = clampN((progressRef.current - 0.55) / 0.35, 0, 1); });
  return <points geometry={geo} renderOrder={-1}><pointsMaterial ref={mat} color="#ffffff" size={0.9} sizeAttenuation transparent opacity={0} depthWrite={false} /></points>;
}

// Open-sea encounters between islands. All kinds are rendered once; the active
// one is shown + animated per frame based on the current leg.
function SeaEvents({ progressRef, N }: { progressRef: React.MutableRefObject<number>; N: number }) {
  const groups = useRef<Record<string, THREE.Group | null>>({});
  const rain = useRef<THREE.Points>(null);
  const rainGeo = useMemo(() => {
    const n = 120; const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 10; pos[i * 3 + 1] = Math.random() * 10; pos[i * 3 + 2] = (Math.random() - 0.5) * 8; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); return g;
  }, []);
  const kinds: SeaEventKind[] = ["seaking", "storm", "marine", "whale", "bottle", "current"];
  useFrame((s, dt) => {
    const scen = legScenario(progressRef.current, N);
    const t = s.clock.elapsedTime;
    for (const k of kinds) { const g = groups.current[k]; if (g) g.visible = scen?.kind === k; }
    if (scen) {
      const g = groups.current[scen.kind];
      if (g) {
        const rise = scen.intensity;
        if (scen.kind === "seaking") { g.position.y = -3 + rise * 3; g.rotation.z = Math.sin(t * 1.2) * 0.08; }
        else if (scen.kind === "whale") { g.position.y = -1 + Math.sin(t * 0.8) * 0.4 * rise; }
        else if (scen.kind === "marine") { g.rotation.z = Math.sin(t * 0.6) * 0.03; g.position.y = Math.sin(t * 0.7) * 0.15; }
        else if (scen.kind === "bottle") { g.position.y = 0.2 + Math.sin(t * 1.6) * 0.12; g.rotation.z = Math.sin(t) * 0.3; }
        else if (scen.kind === "current") { g.rotation.y = t * 0.8; }
      }
      if (scen.kind === "storm" && rain.current) {
        const p = rain.current.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < p.count; i++) { let y = p.getY(i) - 22 * dt; if (y < 0) y = 10; p.setY(i, y); }
        p.needsUpdate = true;
      }
    }
  });

  const gd = (color: string, rough = 0.9) => <meshStandardMaterial color={color} roughness={rough} flatShading />;
  return (
    <>
      {/* Sea King — serpentine neck rising off to starboard */}
      <group ref={(el) => (groups.current.seaking = el)} position={[9, 0, -15]} visible={false}>
        {[0, 1, 2, 3].map((i) => <mesh key={i} position={[i * 0.3, 1 + i * 1.5, 0]}><sphereGeometry args={[1.3 - i * 0.15, 12, 10]} />{gd("#2f6d54")}</mesh>)}
        <mesh position={[1.4, 7, 0]}><sphereGeometry args={[1.2, 12, 10]} />{gd("#357a5f")}</mesh>
        <mesh position={[2.2, 7.2, 0.5]}><sphereGeometry args={[0.22, 8, 8]} /><meshStandardMaterial color="#ffdb4a" emissive="#ffb300" emissiveIntensity={0.6} /></mesh>
        <mesh position={[2.2, 7.2, -0.5]}><sphereGeometry args={[0.22, 8, 8]} /><meshStandardMaterial color="#ffdb4a" emissive="#ffb300" emissiveIntensity={0.6} /></mesh>
      </group>

      {/* Storm — dark cloud + rain overhead-ahead */}
      <group ref={(el) => (groups.current.storm = el)} position={[0, 0, -11]} visible={false}>
        {[[-3, 12, 0], [0, 13, -1], [3, 12, 1], [-1, 12.6, 1.5]].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]}><sphereGeometry args={[2.6 - (i % 2), 12, 10]} />{gd("#3a4250")}</mesh>
        ))}
        <points ref={rain} geometry={rainGeo} position={[0, 2, 0]}><pointsMaterial color="#bcd6e6" size={0.14} transparent opacity={0.7} depthWrite={false} /></points>
      </group>

      {/* Marine warship passing to port */}
      <group ref={(el) => (groups.current.marine = el)} position={[-13, 0.2, -16]} visible={false} rotation-y={0.4}>
        <mesh scale={[2.2, 0.8, 1]}><sphereGeometry args={[1, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />{gd("#5a6472")}</mesh>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.05, 0]} scale={[2.1, 0.9, 1]}><circleGeometry args={[1, 24]} />{gd("#7c8794")}</mesh>
        <mesh position={[0, 1.4, 0]}><cylinderGeometry args={[0.05, 0.06, 2.4, 8]} />{gd("#3a4048")}</mesh>
        <mesh position={[0.05, 1.3, 0]} rotation-y={Math.PI / 2}><planeGeometry args={[1.6, 1.1]} /><meshStandardMaterial color="#eef2f6" roughness={0.9} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0.06, 1.3, 0]} rotation-y={Math.PI / 2}><planeGeometry args={[0.9, 0.5]} /><meshStandardMaterial color="#1f4e79" roughness={0.9} side={THREE.DoubleSide} /></mesh>
      </group>

      {/* Island whales surfacing */}
      <group ref={(el) => (groups.current.whale = el)} position={[11, -1, -18]} visible={false}>
        <mesh scale={[3.4, 1.6, 2]}><sphereGeometry args={[1, 20, 16]} />{gd("#2f4f6e")}</mesh>
        <mesh position={[-3.6, 0.6, 0]} rotation-z={0.5}><coneGeometry args={[0.9, 1.6, 8]} />{gd("#26425e")}</mesh>
        <mesh position={[5, 3, 0]} scale={[1.8, 1, 1.2]}><sphereGeometry args={[1, 16, 12]} />{gd("#2f4f6e")}</mesh>
      </group>

      {/* Message in a bottle bobbing near the bow */}
      <group ref={(el) => (groups.current.bottle = el)} position={[3.2, 0.3, 0.5]} visible={false}>
        <mesh><cylinderGeometry args={[0.16, 0.16, 0.5, 12]} /><meshStandardMaterial color="#8fd0c0" transparent opacity={0.6} roughness={0.1} metalness={0.1} /></mesh>
        <mesh position={[0, 0.34, 0]}><cylinderGeometry args={[0.07, 0.11, 0.2, 10]} /><meshStandardMaterial color="#8fd0c0" transparent opacity={0.6} roughness={0.1} /></mesh>
        <mesh position={[0, 0.48, 0]}><cylinderGeometry args={[0.06, 0.06, 0.1, 8]} />{gd("#6b4a2c")}</mesh>
      </group>

      {/* Strange current — swirling ring on the water ahead */}
      <group ref={(el) => (groups.current.current = el)} position={[0, 0.12, -10]} visible={false} rotation-x={-Math.PI / 2}>
        <mesh><torusGeometry args={[3, 0.25, 10, 40]} /><meshStandardMaterial color="#7fd0e0" transparent opacity={0.6} emissive="#3aa0c0" emissiveIntensity={0.3} /></mesh>
        <mesh scale={0.6}><torusGeometry args={[3, 0.18, 10, 40]} /><meshStandardMaterial color="#bfeaf3" transparent opacity={0.5} /></mesh>
      </group>
    </>
  );
}

// Procedural ship wake — a Kelvin-V foam trail drawn with a shader (diverging
// wake lines, churn right behind the hull, scrolling foam inside the V).
const WAKE_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  void main(){
    float v = 1.0 - vUv.y;        // 0 at the hull, 1 at the tail
    float cu = vUv.x - 0.5;       // across the wake, -0.5..0.5
    float ac = abs(cu);
    // the two diverging Kelvin-V foam lines
    float spread = 0.10 + v * 0.34;
    float edge = smoothstep(0.05, 0.0, abs(ac - spread));
    // turbulent churn right behind the hull
    float churn = noise(vec2(cu * 12.0, v * 10.0 - uTime * 2.2));
    float center = smoothstep(0.34, 0.0, ac) * (1.0 - smoothstep(0.0, 0.5, v)) * (0.4 + churn * 0.8);
    // scrolling foam texture inside the V
    float inside = step(ac, spread);
    float ripple = smoothstep(0.55, 1.0, noise(vec2(cu * 7.0, v * 16.0 - uTime * 3.0)));
    float foam = edge * 0.9 + center * 0.9 + inside * ripple * 0.35;
    // ramp on at the hull, taper to nothing at the tail
    float fade = smoothstep(0.0, 0.06, v) * smoothstep(1.0, 0.55, v);
    float alpha = clamp(foam, 0.0, 1.0) * fade * 0.8;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(vec3(1.0), alpha);
  }
`;
const WAKE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
function WakeFoam() {
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  useFrame((_, dt) => { uniforms.uTime.value += dt; });
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.08, SHIP_Z + 4.4]} renderOrder={2}>
      <planeGeometry args={[4.4, 9]} />
      <shaderMaterial uniforms={uniforms} vertexShader={WAKE_VERT} fragmentShader={WAKE_FRAG} transparent depthWrite={false} />
    </mesh>
  );
}

// Bow spray — a puff of foam particles kicked up where the hull cuts the water.
function BowSpray() {
  const pts = useRef<THREE.Points>(null);
  const N = 44;
  const seed = useMemo(() => Array.from({ length: N }, () => Math.random()), []);
  const geo = useMemo(() => {
    const pos = new Float32Array(N * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  useFrame((s) => {
    if (!pts.current) return;
    const t = s.clock.elapsedTime;
    const p = pts.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < N; i++) {
      const ph = (t * 1.5 + seed[i] * 6.283) % 1;
      p.setXYZ(i, (seed[i] - 0.5) * 1.5 * (0.4 + ph), ph * ph * 0.95, (seed[i] - 0.5) * 0.8);
    }
    p.needsUpdate = true;
  });
  return (
    <points ref={pts} geometry={geo} position={[0, 0.14, SHIP_Z - 1.5]} frustumCulled={false}>
      <pointsMaterial color="#ffffff" size={0.09} transparent opacity={0.7} depthWrite={false} sizeAttenuation />
    </points>
  );
}

function SceneRig({ progressRef, shipSlug, islands, fireRef, foundPoneglyphs, onPoneglyph, centerIndex, shadowsOn = true }: {
  progressRef: React.MutableRefObject<number>;
  shipSlug: string;
  islands: IslandCard[];
  fireRef: React.MutableRefObject<number>;
  foundPoneglyphs: Set<string>;
  onPoneglyph: (slug: string) => void;
  centerIndex: number;
  shadowsOn?: boolean;
}) {
  const N = islands.length;
  const skyMat = useRef<THREE.ShaderMaterial | null>(null);
  const oceanMat = useRef<THREE.ShaderMaterial | null>(null);
  const shipWrap = useRef<THREE.Group>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const islandRefs = useRef<(THREE.Group | null)[]>([]);
  const fog = useMemo(() => new THREE.Fog("#bdeaff", 40, 200), []);

  // free-look: pointer over the canvas nudges the camera's look direction
  const look = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const { gl } = useThree();
  useEffect(() => {
    const el = gl.domElement;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      look.current.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      look.current.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    };
    const onLeave = () => { look.current.tx = 0; look.current.ty = 0; };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => { el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave); };
  }, [gl]);

  // scratch colours for damping
  const cur = useMemo(() => ({
    top: new THREE.Color(SKY3D.East_Blue.top), mid: new THREE.Color(SKY3D.East_Blue.mid), bottom: new THREE.Color(SKY3D.East_Blue.bottom),
    deep: new THREE.Color(OCEAN3D.East_Blue.deep), shallow: new THREE.Color(OCEAN3D.East_Blue.shallow), foam: new THREE.Color(OCEAN3D.East_Blue.foam),
  }), []);
  const tmp = useMemo(() => new THREE.Color(), []);
  const sunVec = useMemo(() => new THREE.Vector3(), []);
  // shadow-camera target sits down the approach corridor (z=-18) so incoming
  // islands are already inside the shadow frustum when they become visible.
  // The light position carries the same -18 z offset, so the light DIRECTION
  // (position - target) stays exactly (14, y, 8) — only the shadow box slides.
  const sunTarget = useMemo(() => { const o = new THREE.Object3D(); o.position.set(0, 0, -18); return o; }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = clamp(progressRef.current, 0, 1);
    // island i sits centred ahead when p = (i+0.5)/N — matches the overlay + snap
    const idxF = p * N - 0.5;
    const ci = clamp(Math.floor(p * N), 0, N - 1);
    const region = islands[ci]?.region ?? "Other";
    const sky = SKY3D[region] ?? SKY3D.Other;
    const sea = OCEAN3D[region] ?? OCEAN3D.Other;

    const k = 1 - Math.exp(-delta * 1.8); // damping factor
    cur.top.lerp(tmp.set(sky.top), k); cur.mid.lerp(tmp.set(sky.mid), k); cur.bottom.lerp(tmp.set(sky.bottom), k);
    cur.deep.lerp(tmp.set(sea.deep), k); cur.shallow.lerp(tmp.set(sea.shallow), k); cur.foam.lerp(tmp.set(sea.foam), k);

    // day → night: blend region colours toward night over the second half
    const night = clamp((p - 0.55) / 0.35, 0, 1);
    if (skyMat.current) {
      skyMat.current.uniforms.uTop.value.copy(cur.top).lerp(NIGHT_SKY, night * 0.82);
      skyMat.current.uniforms.uMid.value.copy(cur.mid).lerp(NIGHT_SKY, night * 0.68);
      skyMat.current.uniforms.uBottom.value.copy(cur.bottom).lerp(NIGHT_HORIZON, night * 0.6);
    }
    // the sun sinks toward the horizon over the night blend — its direction
    // drives the sky disc, the light, and the ocean's glitter road together
    sunVec.set(14, 20 - 15 * night, 8).normalize();

    if (skyMat.current) {
      // (uTime is advanced inside GradientSky itself — it owns the cloud clock)
      if (skyMat.current.uniforms.uSunDir) skyMat.current.uniforms.uSunDir.value.copy(sunVec);
      if (skyMat.current.uniforms.uSunColor)
        skyMat.current.uniforms.uSunColor.value.copy(SUN_DAY).lerp(SUN_NIGHT, night);
    }
    if (oceanMat.current) {
      oceanMat.current.uniforms.uDeep.value.copy(cur.deep).lerp(NIGHT_SEA, night * 0.75);
      oceanMat.current.uniforms.uShallow.value.copy(cur.shallow).lerp(NIGHT_SEA2, night * 0.62);
      oceanMat.current.uniforms.uFoam.value.copy(cur.foam);
      oceanMat.current.uniforms.uSunColor.value.copy(SUN_DAY).lerp(SUN_NIGHT, night);
      if (oceanMat.current.uniforms.uSunDir) oceanMat.current.uniforms.uSunDir.value.copy(sunVec);
      // reflect the live sky gradient in the water
      if (oceanMat.current.uniforms.uSkyHigh && skyMat.current) {
        oceanMat.current.uniforms.uSkyHigh.value.copy(skyMat.current.uniforms.uTop.value);
        oceanMat.current.uniforms.uSkyLow.value.copy(skyMat.current.uniforms.uBottom.value);
      }
    }
    fog.color.copy(skyMat.current ? skyMat.current.uniforms.uMid.value : cur.mid);
    if (sunRef.current) {
      sunRef.current.intensity = 1.9 * (1 - 0.72 * night);
      // z = -10 (not 8): carries the shadow target's -18 offset so the light
      // direction stays (14, y, 8) while the shadow frustum covers the approach
      sunRef.current.position.set(14, 20 - 15 * night, -10);
      sunRef.current.color.copy(SUN_DAY).lerp(SUN_NIGHT, night);
    }

    // place islands along the travel axis
    for (let i = 0; i < N; i++) {
      const g = islandRefs.current[i];
      if (!g) continue;
      const z = (idxF - i) * SPACING - VIEW_AHEAD;
      const visible = z > -SPACING * 1.6 && z < 24;
      g.visible = visible;
      if (visible) {
        const sd = islandSeed(islands[i].slug);
        const side = i % 2 === 0 ? -1 : 1;
        // bias right so the current island clears the left-hand info card, and
        // push islands well off the ship's lane (x=0) so the now-larger
        // landmasses don't clip the ship/camera as they sweep past.
        // non-floating islands ride ABOVE the max wave crest (~0.58 world) so
        // the swell never floods the beach; their tall foundation still reaches
        // deep below the troughs, so no gap ever shows.
        const iy = isFloatingIsland(islands[i]) ? -0.4 : 0.55;
        // rightward framing bias (clears the left info card) — but a port-side
        // island's ~9wu beach disc must never invade the ship's lane at x=0
        let ix = side * (6.4 + sd * 1.8) + 2.4;
        if (side < 0) ix = Math.min(ix, -10.4);
        g.position.set(ix, iy, z);
        g.rotation.y = sd * Math.PI * 2;
      }
    }

    // ship rides ON the swell (raised so the deck never dips under water)
    if (shipWrap.current) {
      const w = sampleWave(0, SHIP_Z, t);
      shipWrap.current.position.set(0, w.h * 0.5 + 0.52, SHIP_Z);
      shipWrap.current.rotation.x = w.slopeZ * 0.16;
      shipWrap.current.rotation.z = -w.slopeX * 0.16 + Math.sin(t * 0.3) * 0.02;
    }

    // gentle camera sway + free-look (damped toward the pointer)
    const k2 = 1 - Math.exp(-delta * 5);
    look.current.x += (look.current.tx - look.current.x) * k2;
    look.current.y += (look.current.ty - look.current.y) * k2;
    const lx = look.current.x, ly = look.current.y;
    state.camera.position.x = Math.sin(t * 0.18) * 0.5 + lx * 1.6;
    state.camera.position.y = 3.4 + Math.sin(t * 0.5) * 0.12 - ly * 0.9;
    state.camera.lookAt(lx * 6.5, 1.1 - ly * 2.2, -4);
  });

  return (
    <>
      <primitive object={fog} attach="fog" />
      <hemisphereLight args={["#eaf6ff", "#27566b", 0.95]} />
      <ambientLight intensity={0.3} />
      {/* the sun — casts real-time soft shadows over the ship + nearby islands */}
      <primitive object={sunTarget} />
      <directionalLight
        ref={sunRef}
        target={sunTarget}
        position={[14, 20, -10]}
        intensity={1.8}
        color="#fff4dc"
        castShadow={shadowsOn}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-camera-near={1}
        shadow-camera-far={70}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      {/* cool rim light from behind for subject separation + depth */}
      <directionalLight position={[-10, 6, -12]} intensity={0.62} color="#bfe0ff" />

      <GradientSky matRef={skyMat} />
      <Stars progressRef={progressRef} />
      <Ocean matRef={oceanMat} sunDir={[0.55, 0.7, 0.4]} />

      {/* ship contact shadow on the water */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.09, SHIP_Z]} renderOrder={1}>
        <planeGeometry args={[3.2, 1.8]} />
        <meshBasicMaterial map={blobTex()} transparent depthWrite={false} opacity={0.85} />
      </mesh>
      <Clouds />
      <Gulls />
      <SeaEvents progressRef={progressRef} N={islands.length} />

      {/* the player's ship */}
      <group ref={shipWrap}>
        <Ship3D slug={shipSlug} facing={Math.PI / 2} bob={false} scale={0.82} />
      </group>
      {/* wake + bow spray sit on the water surface (not tilting with the hull) */}
      <WakeFoam />
      <BowSpray />

      <Cannonballs fireRef={fireRef} />

      {/* the island chain */}
      {/* only mount islands near the ship — keeps the scene light + fast */}
      {islands.map((isl, i) => (Math.abs(i - centerIndex) <= 3 ? (
        <group key={isl.slug} ref={(el) => (islandRefs.current[i] = el)} visible={false} scale={1.4}>
          <Island3D island={isl} />
          {PONEGLYPH_SLUGS.includes(isl.slug) && !foundPoneglyphs.has(isl.slug) && (
            <Poneglyph onFound={() => onPoneglyph(isl.slug)} />
          )}
        </group>
      ) : null))}
    </>
  );
}

export function VoyageCanvas({ progressRef, shipSlug, islands, fireRef, foundPoneglyphs, onPoneglyph, centerIndex }: {
  progressRef: React.MutableRefObject<number>;
  shipSlug: string;
  islands: IslandCard[];
  fireRef: React.MutableRefObject<number>;
  foundPoneglyphs: Set<string>;
  onPoneglyph: (slug: string) => void;
  centerIndex: number;
}) {
  // adaptive quality — 2: full (shadows + FX + particles), 1: no particles +
  // lower pixel ratio, 0: no shadows / no post-processing / dpr 1.
  // PerformanceMonitor steps down when fps dips, back up when it recovers;
  // if it keeps bouncing (flipflops), onFallback locks the lowest tier.
  const [quality, setQuality] = useState(2);
  return (
    <Canvas
      className="canvas-host"
      dpr={quality === 2 ? [1, 1.5] : quality === 1 ? [1, 1.15] : 1}
      shadows
      gl={{ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true }}
      camera={{ position: [0, 3.4, 10], fov: 48, near: 0.1, far: 400 }}
    >
      <PerformanceMonitor
        ms={300}
        iterations={7}
        flipflops={2}
        onDecline={() => setQuality((q) => Math.max(0, q - 1))}
        onIncline={() => setQuality((q) => Math.min(2, q + 1))}
        onFallback={() => setQuality(0)}
      />
      <SceneEnv />
      {quality === 2 && <Atmosphere />}
      <SceneRig progressRef={progressRef} shipSlug={shipSlug} islands={islands} fireRef={fireRef} foundPoneglyphs={foundPoneglyphs} onPoneglyph={onPoneglyph} centerIndex={centerIndex} shadowsOn={quality > 0} />
      {quality > 0 && <CinematicFX bloom={0.6} />}
    </Canvas>
  );
}

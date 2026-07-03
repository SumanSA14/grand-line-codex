import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getShip3D, type Ship3DConfig } from "../lib/ships3d";

// ---------------------------------------------------------------------------
// Jolly Roger / emblem textures (drawn to a canvas, cached per ship).
// ---------------------------------------------------------------------------
const flagCache: Record<string, THREE.CanvasTexture> = {};
const decalCache: Record<string, THREE.CanvasTexture> = {};

function drawEmblem(g: CanvasRenderingContext2D, cx: number, cy: number, emblem: string) {
  g.textAlign = "center";
  g.textBaseline = "middle";
  if (emblem === "strawhat") {
    g.font = "118px serif";
    g.fillText("☠️", cx, cy + 12);
    g.font = "82px serif";
    g.fillText("👒", cx, cy - 44);
  } else {
    g.font = "128px serif";
    g.fillText(emblem, cx, cy);
  }
}

function getFlagTexture(slug: string, bg: string, emblem: string): THREE.CanvasTexture {
  if (flagCache[slug]) return flagCache[slug];
  const W = 220, H = 160;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(0,0,0,0.28)"; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
  drawEmblem(g, W / 2, H / 2 + 6, emblem);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.needsUpdate = true;
  flagCache[slug] = t; return t;
}

function getDecalTexture(slug: string, emblem: string): THREE.CanvasTexture {
  if (decalCache[slug]) return decalCache[slug];
  const S = 200;
  const c = document.createElement("canvas"); c.width = S; c.height = S;
  const g = c.getContext("2d")!;
  drawEmblem(g, S / 2, S / 2, emblem);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.needsUpdate = true;
  decalCache[slug] = t; return t;
}

// ---------------------------------------------------------------------------
// A billowing sail — a curved plane whose vertices ripple every frame.
// Spans width along Z and height along Y, normal facing +X (forward).
// ---------------------------------------------------------------------------
function Sail({ width, height, color, position, phase = 0 }: {
  width: number; height: number; color: string; position: [number, number, number]; phase?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const base = useRef<Float32Array | null>(null);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(width, height, 14, 8);
    base.current = Float32Array.from(g.attributes.position.array as Float32Array);
    return g;
  }, [width, height]);

  useFrame((state) => {
    const g = ref.current?.geometry as THREE.BufferGeometry | undefined;
    const b = base.current;
    if (!g || !b) return;
    const pos = g.attributes.position;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < pos.count; i++) {
      const x = b[i * 3];
      const y = b[i * 3 + 1];
      const u = x / (width / 2);
      const v = (y + height / 2) / height;
      const arch = (1 - u * u) * Math.sin(Math.PI * v);
      const breathe = 0.8 + 0.25 * Math.sin(t * 1.4 + phase);
      const ripple = 0.06 * Math.sin(u * 3.0 + t * 2.2 + phase);
      pos.setZ(i, arch * 0.42 * breathe + ripple);
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
  });

  return (
    <mesh ref={ref} geometry={geo} position={position} rotation-y={Math.PI / 2} castShadow>
      <meshStandardMaterial color={color} roughness={0.85} metalness={0} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Flag({ position, color, texture, w = 0.7, h = 0.42 }: {
  position: [number, number, number]; color: string; texture?: THREE.Texture; w?: number; h?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const base = useRef<Float32Array | null>(null);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, h, 12, 4);
    base.current = Float32Array.from(g.attributes.position.array as Float32Array);
    return g;
  }, [w, h]);
  useFrame((state) => {
    const g = ref.current?.geometry as THREE.BufferGeometry | undefined;
    const b = base.current;
    if (!g || !b) return;
    const pos = g.attributes.position;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < pos.count; i++) {
      const x = b[i * 3];
      const f = (x + w / 2) / w;
      pos.setZ(i, Math.sin(f * 6 - t * 9) * 0.08 * f);
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
  });
  return (
    <mesh ref={ref} geometry={geo} position={[position[0] + w / 2, position[1], position[2]]} castShadow>
      <meshStandardMaterial color={texture ? "#ffffff" : color} map={texture} roughness={0.7} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Mast({ x, top, deck, color }: { x: number; top: number; deck: number; color: string }) {
  const h = top - deck;
  return (
    <mesh position={[x, deck + h / 2, 0]} castShadow>
      <cylinderGeometry args={[0.045, 0.06, h, 8]} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
  );
}

// ---------------------------------------------------------------------------
// Figureheads — carved bow ornaments that read like the anime ships.
// ---------------------------------------------------------------------------
function Figurehead({ c }: { c: Ship3DConfig }) {
  if (c.figurehead === "ram") {
    return (
      <group position={[1.32, 0.34, 0]}>
        <mesh castShadow><sphereGeometry args={[0.34, 16, 14]} /><meshStandardMaterial color="#f3ead2" roughness={0.7} /></mesh>
        <mesh position={[0.24, -0.02, 0]} rotation-z={-0.5}><coneGeometry args={[0.13, 0.34, 10]} /><meshStandardMaterial color="#f3ead2" roughness={0.7} /></mesh>
        {/* curled horns */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[-0.05, 0.28, s * 0.22]} rotation-x={s * 0.5}>
            <torusGeometry args={[0.16, 0.05, 8, 14, Math.PI * 1.4]} /><meshStandardMaterial color="#caa05a" roughness={0.6} />
          </mesh>
        ))}
        {[-1, 1].map((s) => <mesh key={s} position={[0.12, 0.08, s * 0.16]}><sphereGeometry args={[0.05, 8, 8]} /><meshStandardMaterial color="#1a1a1a" /></mesh>)}
      </group>
    );
  }
  if (c.figurehead === "lion") {
    return (
      <group position={[1.34, 0.36, 0]}>
        {/* mane */}
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <mesh key={i} position={[Math.cos(a) * 0.34 - 0.05, Math.sin(a) * 0.34, 0]} rotation-z={a - Math.PI / 2}><coneGeometry args={[0.12, 0.3, 5]} /><meshStandardMaterial color="#c8761f" roughness={0.7} /></mesh>;
        })}
        <mesh castShadow><sphereGeometry args={[0.34, 16, 14]} /><meshStandardMaterial color="#f0b24a" roughness={0.6} /></mesh>
        <mesh position={[0.26, 0, 0]}><sphereGeometry args={[0.16, 12, 12]} /><meshStandardMaterial color="#f7d089" roughness={0.6} /></mesh>
        <mesh position={[0.34, 0, 0]}><sphereGeometry args={[0.07, 10, 10]} /><meshStandardMaterial color="#7a4a18" /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[0.2, 0.06, s * 0.12]}><sphereGeometry args={[0.045, 8, 8]} /><meshStandardMaterial color="#1a1a1a" /></mesh>)}
      </group>
    );
  }
  if (c.figurehead === "whale") {
    return (
      <group position={[1.3, 0.3, 0]}>
        <mesh castShadow scale={[1.4, 1, 1]}><sphereGeometry args={[0.4, 16, 14]} /><meshStandardMaterial color={c.hull} roughness={0.6} /></mesh>
        <mesh position={[0.4, 0.1, 0]}><sphereGeometry args={[0.12, 10, 10]} /><meshStandardMaterial color="#1a1a1a" /></mesh>
      </group>
    );
  }
  // default carved scroll prow
  return (
    <group position={[1.28, 0.2, 0]}>
      <mesh castShadow rotation-z={-0.3}><coneGeometry args={[0.16, 0.5, 8]} /><meshStandardMaterial color={c.accent} roughness={0.5} metalness={0.2} /></mesh>
      <mesh position={[-0.05, 0.18, 0]}><torusGeometry args={[0.12, 0.04, 8, 12, Math.PI * 1.2]} /><meshStandardMaterial color={c.accent} roughness={0.5} metalness={0.2} /></mesh>
    </group>
  );
}

function Bubbles() {
  const ref = useRef<THREE.Group>(null);
  const seeds = useMemo(() => Array.from({ length: 7 }, (_, i) => ({ x: -1.4 - Math.random() * 0.6, z: (Math.random() - 0.5) * 0.5, off: i / 7, s: 0.05 + Math.random() * 0.05 })), []);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.children.forEach((c, i) => {
      const f = (t * 0.4 + seeds[i].off) % 1;
      c.position.set(seeds[i].x, -0.2 + f * 1.4, seeds[i].z);
      (c as THREE.Mesh).scale.setScalar(seeds[i].s * (1 - f * 0.5));
      const m = (c as THREE.Mesh).material as THREE.MeshStandardMaterial;
      m.opacity = 0.5 * (1 - f);
    });
  });
  return (
    <group ref={ref}>
      {seeds.map((s, i) => (
        <mesh key={i}><sphereGeometry args={[1, 8, 8]} /><meshStandardMaterial color="#bfe3ff" transparent opacity={0.5} roughness={0.2} /></mesh>
      ))}
    </group>
  );
}

// ---------------------------------------------------------------------------
function Galleon({ c }: { c: Ship3DConfig }) {
  const L = 2.6, D = 0.9, W = 1.0;
  const flagTex = useMemo(() => getFlagTexture(c.figurehead + c.emblem + c.accent, c.accent, c.emblem), [c]);
  const decalTex = useMemo(() => getDecalTexture(c.figurehead + c.emblem, c.emblem), [c]);
  const mastX = useMemo(() => {
    const n = Math.max(1, c.masts);
    if (n === 1) return [0.1];
    return Array.from({ length: n }, (_, i) => 0.7 - (i / (n - 1)) * 1.5);
  }, [c.masts]);

  return (
    <group>
      <mesh scale={[L, D, W]} position={[0, 0, 0]} castShadow receiveShadow>
        <sphereGeometry args={[1, 36, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color={c.hull} roughness={0.7} />
      </mesh>
      <mesh scale={[L * 0.8, D * 0.6, W * 0.7]} position={[0, -0.18, 0]}>
        <sphereGeometry args={[1, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color={c.hullDark} roughness={0.85} />
      </mesh>
      <mesh position={[L * 0.98, 0.02, 0]} rotation-z={-Math.PI / 2}>
        <coneGeometry args={[W * 0.42, 0.7, 16]} />
        <meshStandardMaterial color={c.hull} roughness={0.75} />
      </mesh>
      {/* gunwale rail around the deck edge */}
      <mesh rotation-x={Math.PI / 2} position={[0, 0.12, 0]} scale={[L * 0.99, W * 0.9, 1]}>
        <torusGeometry args={[1, 0.03, 6, 44]} />
        <meshStandardMaterial color={c.hullDark} roughness={0.7} />
      </mesh>
      {/* bowsprit + jib sail */}
      <mesh position={[L * 1.24, 0.4, 0]} rotation-z={-0.32}>
        <cylinderGeometry args={[0.035, 0.05, 1.1, 6]} />
        <meshStandardMaterial color={c.hullDark} roughness={0.8} />
      </mesh>
      <mesh position={[L * 1.16, 0.55, 0]} rotation-y={Math.PI / 2} rotation-z={0.3}>
        <planeGeometry args={[0.7, 0.55]} />
        <meshStandardMaterial color={c.sail} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, -0.02, 0]} scale={[L * 1.01, W * 1.01, 1]}>
        <torusGeometry args={[1, 0.035, 8, 48]} />
        <meshStandardMaterial color={c.accent} roughness={0.6} metalness={0.15} />
      </mesh>
      <mesh position={[-L * 0.62, 0.22, 0]} castShadow>
        <boxGeometry args={[0.7, 0.5, W * 1.4]} />
        <meshStandardMaterial color={c.deck} roughness={0.85} />
      </mesh>
      <mesh position={[-L * 0.62, 0.22, 0]}>
        <boxGeometry args={[0.72, 0.26, W * 0.5]} />
        <meshStandardMaterial color={c.hullDark} roughness={0.8} emissive={"#ffcf7a"} emissiveIntensity={0.25} />
      </mesh>

      {/* ── hull planking wales (horizontal trim strakes) ── */}
      {[-0.08, 0.05].map((y, i) => (
        <mesh key={`wale${i}`} rotation-x={Math.PI / 2} position={[0, y, 0]} scale={[L * (1.0 - i * 0.02), W * (0.92 - i * 0.02), 1]}>
          <torusGeometry args={[1, 0.022, 6, 44]} />
          <meshStandardMaterial color={c.hullDark} roughness={0.75} />
        </mesh>
      ))}
      {/* ── gun ports + cannon barrels along both flanks ── */}
      {[-1.3, -0.6, 0.1, 0.8].map((x) => {
        const zc = W * 0.9 * Math.sqrt(Math.max(0, 1 - (x / (L * 1.04)) ** 2));
        return [-1, 1].map((s) => (
          <group key={`gp${x}-${s}`} position={[x, -0.02, s * zc]}>
            <mesh><boxGeometry args={[0.2, 0.2, 0.05]} /><meshStandardMaterial color={c.hullDark} roughness={0.85} /></mesh>
            <mesh position={[0, 0, s * 0.12]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.05, 0.06, 0.26, 8]} /><meshStandardMaterial color="#26292f" metalness={0.5} roughness={0.4} /></mesh>
          </group>
        ));
      })}
      {/* ── deck railing: balusters + top rail (bow left open for the figurehead) ── */}
      {Array.from({ length: 22 }).map((_, i) => {
        const a = (i / 22) * Math.PI * 2;
        const ex = Math.cos(a) * L * 0.9, ez = Math.sin(a) * W * 0.8;
        if (ex > L * 0.72) return null;
        return <mesh key={`post${i}`} position={[ex, 0.26, ez]}><cylinderGeometry args={[0.022, 0.022, 0.24, 5]} /><meshStandardMaterial color={c.deck} roughness={0.85} /></mesh>;
      })}
      <mesh rotation-x={Math.PI / 2} position={[0, 0.37, 0]} scale={[L * 0.9, W * 0.8, 1]}>
        <torusGeometry args={[1, 0.018, 6, 44]} /><meshStandardMaterial color={c.hullDark} roughness={0.75} />
      </mesh>
      {/* ── rudder at the stern ── */}
      <mesh position={[-L * 1.04, -0.22, 0]}><boxGeometry args={[0.12, 0.6, 0.36]} /><meshStandardMaterial color={c.hullDark} roughness={0.8} /></mesh>
      {/* ── lit stern-castle windows facing astern ── */}
      {[-0.26, 0, 0.26].map((z) => (
        <mesh key={`sw${z}`} position={[-L * 0.62 - 0.36, 0.28, z]} rotation-y={-Math.PI / 2}>
          <planeGeometry args={[0.16, 0.2]} /><meshStandardMaterial color="#ffe08a" emissive="#ffce6a" emissiveIntensity={0.7} side={THREE.DoubleSide} />
        </mesh>
      ))}

      <Figurehead c={c} />

      {mastX.map((x, i) => {
        const top = 1.9 - Math.abs(x) * 0.15;
        const isMain = i === Math.min(1, mastX.length - 1);
        return (
          <group key={i}>
            <Mast x={x} top={top} deck={0.05} color={c.hullDark} />
            <Sail width={1.5} height={1.0} color={c.sail} position={[x + 0.02, 1.0, 0]} phase={i * 1.3} />
            {/* Jolly Roger painted on the main sail */}
            {isMain && (
              <mesh position={[x + 0.05, 1.0, 0]} rotation-y={Math.PI / 2}>
                <planeGeometry args={[0.95, 0.95]} />
                <meshStandardMaterial map={decalTex} transparent roughness={0.9} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-1} />
              </mesh>
            )}
            {/* crow's nest on the tallest mast */}
            {i === 0 && (
              <group position={[x, 1.62, 0]}>
                <mesh><cylinderGeometry args={[0.16, 0.13, 0.22, 10]} /><meshStandardMaterial color={c.hullDark} roughness={0.8} /></mesh>
                <mesh position={[0, -0.02, 0]}><cylinderGeometry args={[0.17, 0.17, 0.03, 10]} /><meshStandardMaterial color={c.deck} roughness={0.9} /></mesh>
              </group>
            )}
            {i < mastX.length - 1 && (
              <Sail width={1.2} height={0.7} color={c.sail} position={[x + 0.02, 1.62, 0]} phase={i * 1.3 + 0.6} />
            )}
            {/* small pennant on the rear masts */}
            {i !== 0 && !isMain && (
              <mesh position={[x + 0.03, top - 0.04, 0]} rotation-y={Math.PI / 2}>
                <planeGeometry args={[0.34, 0.12]} />
                <meshStandardMaterial color={c.accent} roughness={0.7} side={THREE.DoubleSide} />
              </mesh>
            )}
          </group>
        );
      })}
      <Flag position={[mastX[0], 1.9, 0]} color={c.accent} texture={flagTex} />
    </group>
  );
}

function DeckEllipse({ c }: { c: Ship3DConfig }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.05, 0]} scale={[2.45, 0.92, 1]} receiveShadow>
      <circleGeometry args={[1, 44]} />
      <meshStandardMaterial color={c.deck} roughness={0.9} />
    </mesh>
  );
}

function Submarine({ c }: { c: Ship3DConfig }) {
  return (
    <group>
      <mesh rotation-z={Math.PI / 2} castShadow>
        <capsuleGeometry args={[0.62, 2.4, 12, 20]} />
        <meshStandardMaterial color={c.hull} roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh rotation-z={Math.PI / 2} position={[0, -0.18, 0]} scale={[1, 0.6, 0.9]}>
        <capsuleGeometry args={[0.62, 2.2, 8, 16]} />
        <meshStandardMaterial color={c.hullDark} roughness={0.6} />
      </mesh>
      <mesh position={[-0.1, 0.7, 0]} castShadow>
        <boxGeometry args={[0.8, 0.6, 0.7]} />
        <meshStandardMaterial color={c.hull} roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[-0.1, 1.2, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.55, 8]} />
        <meshStandardMaterial color="#2a3340" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[0.0, 1.42, 0]}>
        <sphereGeometry args={[0.09, 12, 12]} />
        <meshStandardMaterial color="#7fd8e8" emissive="#7fd8e8" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[-1.55, 0.18, 0]} rotation-z={0.2}>
        <boxGeometry args={[0.4, 0.5, 0.08]} />
        <meshStandardMaterial color={c.hullDark} />
      </mesh>
      {[-0.8, -0.2, 0.4, 1.0].map((x) =>
        [-1, 1].map((s) => (
          <mesh key={`${x}-${s}`} position={[x, 0.0, 0.6 * s]} rotation-x={(s * Math.PI) / 2}>
            <cylinderGeometry args={[0.12, 0.12, 0.05, 14]} />
            <meshStandardMaterial color="#0c1c28" emissive="#7fd8e8" emissiveIntensity={0.45} />
          </mesh>
        )),
      )}
      <Bubbles />
    </group>
  );
}

function Skiff({ c }: { c: Ship3DConfig }) {
  return (
    <group scale={0.8}>
      <mesh scale={[1.6, 0.7, 0.9]} castShadow receiveShadow>
        <sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color={c.hull} roughness={0.8} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.04, 0]} scale={[1.5, 0.82, 1]}>
        <circleGeometry args={[1, 32]} />
        <meshStandardMaterial color={c.deck} roughness={0.9} />
      </mesh>
      <Mast x={0.1} top={1.5} deck={0.05} color={c.hullDark} />
      <Sail width={1.1} height={0.9} color={c.sail} position={[0.12, 0.85, 0]} />
      <Flag position={[0.1, 1.46, 0]} color={c.accent} w={0.4} h={0.26} />
    </group>
  );
}

export function Ship3D({ slug, scale = 1, facing = 0, bob = true, group }: {
  slug: string;
  scale?: number;
  facing?: number;
  bob?: boolean;
  group?: React.Ref<THREE.Group>;
}) {
  const c = getShip3D(slug);
  const inner = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!bob || !inner.current) return;
    const t = state.clock.elapsedTime;
    inner.current.position.y = Math.sin(t * 0.9) * 0.07;
    inner.current.rotation.z = Math.sin(t * 0.7) * 0.05;
    inner.current.rotation.x = Math.sin(t * 0.55 + 1) * 0.03;
  });

  return (
    <group ref={group} scale={scale} rotation-y={facing}>
      <group ref={inner}>
        {c.kind === "sub" ? <Submarine c={c} /> : c.kind === "skiff" ? <Skiff c={c} /> : (
          <>
            <Galleon c={c} />
            <DeckEllipse c={c} />
          </>
        )}
      </group>
    </group>
  );
}

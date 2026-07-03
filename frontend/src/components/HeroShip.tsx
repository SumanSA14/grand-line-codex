import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { Ship3D } from "./Ship3D";
import { Ocean, sampleWave } from "./three/Ocean";
import { GradientSky } from "./three/GradientSky";
import { CinematicFX, SceneEnv, Atmosphere } from "./three/Effects";

function Rig({ slug, shadowsOn = true }: { slug: string; shadowsOn?: boolean }) {
  const wrap = useRef<THREE.Group>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (wrap.current) {
      const w = sampleWave(0, 0, t);
      wrap.current.position.y = w.h * 0.5 + 0.5;
      wrap.current.rotation.x = w.slopeZ * 0.15;
      wrap.current.rotation.z = -w.slopeX * 0.15;
    }
    // slow orbit
    const a = t * 0.12;
    state.camera.position.set(Math.sin(a) * 8.5, 3.2 + Math.sin(t * 0.4) * 0.2, Math.cos(a) * 8.5);
    state.camera.lookAt(0, 0.8, 0);
  });
  return (
    <>
      <hemisphereLight args={["#eaf6ff", "#27566b", 0.95]} />
      <ambientLight intensity={0.3} />
      <directionalLight
        position={[10, 16, 6]}
        intensity={1.8}
        color="#fff4dc"
        castShadow={shadowsOn}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-camera-near={1}
        shadow-camera-far={45}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      <directionalLight position={[-8, 5, -10]} intensity={0.5} color="#bfe0ff" />
      <GradientSky top="#56b0e4" mid="#bdeaff" bottom="#ffe9c2" sunDir={[0.5, 0.7, 0.4]} sunColor="#fff4dc" />
      <Ocean sunDir={[0.5, 0.7, 0.4]} skyHigh="#56b0e4" skyLow="#ffe9c2" />
      <group ref={wrap}>
        <Ship3D slug={slug} facing={Math.PI / 2} bob={false} scale={0.92} />
      </group>
    </>
  );
}

export function HeroShip({ slug = "thousand-sunny" }: { slug?: string }) {
  // adaptive quality (same tiers as the voyage): particles → pixel ratio →
  // shadows/post-processing are shed as the frame rate demands.
  const [quality, setQuality] = useState(2);
  return (
    <Canvas
      className="canvas-host"
      dpr={quality === 2 ? [1, 1.5] : quality === 1 ? [1, 1.15] : 1}
      shadows
      gl={{ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true }}
      camera={{ position: [8, 3.2, 8], fov: 45, near: 0.1, far: 400 }}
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
      <Rig slug={slug} shadowsOn={quality > 0} />
      {quality > 0 && <CinematicFX bloom={0.5} />}
    </Canvas>
  );
}

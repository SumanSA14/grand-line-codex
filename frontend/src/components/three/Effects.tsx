import { EffectComposer, Bloom, Vignette, HueSaturation, BrightnessContrast, ChromaticAberration, Noise } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { Vector2 } from "three";
import { Environment, Lightformer, Sparkles } from "@react-three/drei";

// subtle lens colour-fringing, concentrated toward the frame edges
const CA_OFFSET = new Vector2(0.0009, 0.0009);

/** Drifting atmospheric motes (sea spray / dust) — cheap, adds life. */
export function Atmosphere() {
  return (
    <Sparkles count={60} scale={[42, 14, 42]} position={[0, 5, -6]} size={3} speed={0.3} opacity={0.5} color="#ffffff" />
  );
}

/**
 * Procedural image-based lighting (no CDN) so the ship + islands pick up real
 * reflections — a warm "sun" panel, a cool sky fill, and a soft rim.
 * frames={1} bakes it once; scene.environment is set automatically.
 */
export function SceneEnv() {
  return (
    <Environment resolution={128} frames={1}>
      <Lightformer form="rect" intensity={3.0} color="#fff3d6" position={[4, 7, -5]} scale={[12, 12, 1]} />
      <Lightformer form="rect" intensity={1.0} color="#bfe6ff" position={[-7, 3, 5]} scale={[10, 10, 1]} />
      <Lightformer form="ring" intensity={0.9} color="#ffd9a0" position={[0, 9, -9]} scale={[7, 7, 1]} />
      <Lightformer form="rect" intensity={0.4} color="#0e6b7d" position={[0, -4, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[20, 20, 1]} />
    </Environment>
  );
}

/**
 * Cinematic post FX. The renderer's default ACES tone mapping stays on (R3F
 * default), so we DON'T add a ToneMapping effect here — that avoids double
 * tone mapping. multisampling gives crisp edges.
 */
export function CinematicFX({ bloom = 0.55 }: { bloom?: number }) {
  return (
    <EffectComposer multisampling={2}>
      <Bloom intensity={bloom} luminanceThreshold={0.68} luminanceSmoothing={0.26} mipmapBlur radius={0.78} />
      <BrightnessContrast brightness={0.015} contrast={0.15} />
      <HueSaturation saturation={0.17} />
      <ChromaticAberration offset={CA_OFFSET} radialModulation modulationOffset={0.35} />
      <Vignette offset={0.3} darkness={0.62} />
      <Noise premultiply opacity={0.045} blendFunction={BlendFunction.OVERLAY} />
    </EffectComposer>
  );
}

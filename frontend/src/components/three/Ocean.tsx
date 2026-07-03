import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ---------------------------------------------------------------------------
// Shared wave model. The GLSL vertex shader and the JS sampler below MUST stay
// in sync so the ship rides exactly on the rendered swell.
// Each wave: direction (dx,dy), amplitude, wavelength, speed.
// ---------------------------------------------------------------------------
const WAVES: [number, number, number, number, number][] = [
  // dx,   dy,   amp,  len,  speed
  [1.0, 0.35, 0.30, 9.0, 0.9],
  [-0.5, 1.0, 0.18, 5.0, 1.3],
  [0.7, -0.6, 0.10, 2.7, 1.9],
];

const TWO_PI = Math.PI * 2;

/** World-space wave height at (x,z) and time t. Mirrors the vertex shader. */
export function sampleWave(x: number, z: number, t: number) {
  // plane local coords: world (x,z) -> local (px,py) = (x, -z)
  const px = x, py = -z;
  let h = 0, dhdx = 0, dhdy = 0;
  for (const [dx, dy, amp, len, speed] of WAVES) {
    const dl = Math.hypot(dx, dy) || 1;
    const nx = dx / dl, ny = dy / dl;
    const k = TWO_PI / len;
    const phase = k * (nx * px + ny * py) + t * speed;
    h += amp * Math.sin(phase);
    const c = amp * k * Math.cos(phase);
    dhdx += c * nx;
    dhdy += c * ny;
  }
  // slope in world axes (worldX = px, worldZ = -py)
  return { h, slopeX: dhdx, slopeZ: -dhdy };
}

const vertexShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying float vH;

  const vec2 D0 = vec2(1.0, 0.35);
  const vec2 D1 = vec2(-0.5, 1.0);
  const vec2 D2 = vec2(0.7, -0.6);

  float waveTerm(vec2 p, vec2 dir, float amp, float len, float speed, float t, out vec2 grad) {
    vec2 nd = normalize(dir);
    float k = 6.28318530718 / len;
    float phase = k * dot(nd, p) + t * speed;
    grad = amp * k * cos(phase) * nd;
    return amp * sin(phase);
  }

  void main() {
    vec2 p = position.xy;
    float t = uTime;
    vec2 g0, g1, g2;
    float h = 0.0;
    h += waveTerm(p, D0, 0.30, 9.0, 0.9, t, g0);
    h += waveTerm(p, D1, 0.18, 5.0, 1.3, t, g1);
    h += waveTerm(p, D2, 0.10, 2.7, 1.9, t, g2);
    vec2 grad = g0 + g1 + g2;

    vec3 pos = position;
    pos.z += h;
    vH = h;

    vec3 localN = normalize(vec3(-grad.x, -grad.y, 1.0));
    // world-space normal (plane has uniform scale, so no inverse-transpose
    // needed). MUST be world-space: the fragment shader lights it with
    // world-space uSunDir / uCamPos, so a view-space normal here would make the
    // reflection + sun highlights drift with the camera.
    vNormal = normalize(mat3(modelMatrix) * localN);

    vec4 world = modelMatrix * vec4(pos, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform vec3 uFoam;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  uniform vec3 uSkyLow;
  uniform vec3 uSkyHigh;
  uniform vec3 uCamPos;
  uniform float uTime;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying float vH;

  void main() {
    // multi-octave detail ripples — fragment-only (wave height is untouched, so
    // the ship keeps riding the real swell). A third fine octave sharpens the
    // near-camera shimmer toward the anime's crisp water.
    vec2 dp = vWorld.xz;
    float dist = length(uCamPos.xz - vWorld.xz);
    // fade the fine shimmer with distance so the horizon reads calm (like film)
    float dn = 1.0 - smoothstep(28.0, 90.0, dist);
    float dnx = (sin(dp.x * 2.4 + uTime * 1.6) * 0.10 + sin(dp.x * 5.3 - uTime * 2.2) * 0.05 + sin(dp.y * 9.3 + uTime * 3.1) * 0.022) * dn;
    float dnz = (cos(dp.y * 2.2 - uTime * 1.4) * 0.10 + cos(dp.y * 5.1 + uTime * 2.0) * 0.05 + cos(dp.x * 8.7 - uTime * 2.7) * 0.022) * dn;
    vec3 N = normalize(vNormal + vec3(dnx, 0.0, dnz));
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(uCamPos - vWorld);
    float diff = clamp(dot(N, L), 0.0, 1.0);

    // depth-graded base water colour
    float m = smoothstep(-0.45, 0.55, vH);
    vec3 base = mix(uDeep, uShallow, m);

    // real reflection: bounce the view off the surface and read the sky gradient
    vec3 R = reflect(-V, N);
    float ry = clamp(R.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 skyRefl = mix(uSkyLow, uSkyHigh, ry);
    float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0); // Fresnel weight

    // sun response — broad road, sharp specular, tight glitter (bloom flares these)
    vec3 H = normalize(L + V);
    float ndh = clamp(dot(N, H), 0.0, 1.0);
    float road    = pow(ndh, 14.0);
    float spec    = pow(ndh, 70.0);
    float glitter = pow(ndh, 260.0);

    // subsurface scattering: crests lit from behind glow translucent teal-green
    float sss = pow(clamp(vH * 0.9 + 0.35, 0.0, 1.0), 2.0)
              * pow(clamp(dot(V, -L) * 0.5 + 0.5, 0.0, 1.0), 3.0);
    vec3 sssCol = mix(uShallow, uFoam, 0.35) * 1.25;

    float foam = smoothstep(0.40, 0.60, vH);
    // intermittent whitecap flecks breaking on the higher crests
    float cap = smoothstep(0.34, 0.52, vH);
    float speck = sin(vWorld.x * 13.0 + uTime * 1.3) * sin(vWorld.z * 11.0 - uTime * 1.1);
    foam = max(foam, cap * smoothstep(0.45, 0.92, speck) * 0.8);

    vec3 col = base * (0.5 + 0.55 * diff);
    col += sssCol * sss * 0.55;                      // translucent backlit crests
    col = mix(col, skyRefl, fres * 0.58);            // Fresnel sky reflection
    col += uSunColor * (road * 0.4 + spec * 0.7 + glitter * 2.0);
    col = mix(col, uFoam, foam);

    // slow, large-scale light patches make the open sea breathe.
    // NOTE: named "swell" because "patch" is a RESERVED keyword in GLSL ES 3.00
    // (WebGL2) — using it kills the whole shader compile and the water vanishes.
    float swell = sin(vWorld.x * 0.06 + uTime * 0.05) * sin(vWorld.z * 0.05 - uTime * 0.04);
    col *= 1.0 + swell * 0.06;

    // fade distant water into the sky for atmospheric depth
    float fade = smoothstep(55.0, 135.0, dist);
    col = mix(col, skyRefl, fade * 0.65);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export interface OceanHandle {
  setColors: (deep: THREE.Color, shallow: THREE.Color, foam: THREE.Color) => void;
}

export function Ocean({
  deep = "#0a4250",
  shallow = "#1aa3b8",
  foam = "#eaf8fb",
  sunDir = [0.4, 0.7, 0.5] as [number, number, number],
  skyLow = "#ffe9c2",
  skyHigh = "#8fd0f0",
  matRef,
}: {
  deep?: string;
  shallow?: string;
  foam?: string;
  sunDir?: [number, number, number];
  skyLow?: string;
  skyHigh?: string;
  matRef?: React.MutableRefObject<THREE.ShaderMaterial | null>;
}) {
  const localRef = useRef<THREE.ShaderMaterial | null>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(deep) },
      uShallow: { value: new THREE.Color(shallow) },
      uFoam: { value: new THREE.Color(foam) },
      uSunColor: { value: new THREE.Color("#fff4dc") },
      uSunDir: { value: new THREE.Vector3(...sunDir).normalize() },
      uSkyLow: { value: new THREE.Color(skyLow) },
      uSkyHigh: { value: new THREE.Color(skyHigh) },
      uCamPos: { value: new THREE.Vector3() },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useFrame((state, delta) => {
    uniforms.uTime.value += delta;
    uniforms.uCamPos.value.copy(state.camera.position);
  });

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[320, 320, 170, 170]} />
      <shaderMaterial
        ref={(m) => {
          localRef.current = m;
          if (matRef) matRef.current = m;
        }}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  );
}

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uBottom;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform float uTime;
  uniform float uClouds;
  varying vec3 vDir;

  // precision-safe sinless hash (Hoskins hash12) — stays stable at the large
  // coordinates uTime drift + gl_FragCoord feed in during hours-long sessions
  float hash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  // value noise + 3-octave fbm for the cloud field
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  // 2 octaves — the third barely reads at this scale and costs a full-screen pass
  float fbm(vec2 p) {
    float v = 0.0;
    v += vnoise(p) * 0.5;
    v += vnoise(p * 2.03) * 0.28;
    return v / 0.78;
  }

  void main() {
    vec3 dir = normalize(vDir);
    float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

    // 3-stop vertical gradient
    vec3 col;
    if (h < 0.5) col = mix(uBottom, uMid, smoothstep(0.0, 0.5, h));
    else         col = mix(uMid, uTop, smoothstep(0.5, 1.0, h));

    vec3 sd = normalize(uSunDir);
    float sun = max(dot(dir, sd), 0.0);

    // golden hour — the lower the sun sits, the warmer the sky burns
    float lowSun = 1.0 - clamp(sd.y * 2.2, 0.0, 1.0);

    // atmospheric scattering feel: broad glow + soft halo around the sun
    float glow = pow(sun, 8.0);
    float halo = pow(sun, 2.2) * 0.18;
    col += uSunColor * (glow * (0.55 + lowSun * 0.5) + halo);

    // the sun disc itself (bloom turns this into a radiant flare)
    float disc = smoothstep(0.9975, 0.9993, sun);
    col += uSunColor * disc * 3.2;

    // crepuscular light shafts radiating out from the sun (deterministic).
    // Build a basis perpendicular to the sun and streak by the azimuth around it.
    vec3 upv = abs(sd.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 t1 = normalize(cross(sd, upv));
    vec3 t2 = cross(sd, t1);
    float ang = atan(dot(dir, t2), dot(dir, t1) + 1e-5); // bias avoids atan(0,0) at the sun's exact centre
    float shaft = sin(ang * 16.0) * 0.5 + 0.5;
    shaft *= 0.6 + 0.4 * sin(ang * 7.0 + 1.7); // irregular shaft spacing
    col += uSunColor * shaft * pow(sun, 5.0) * 0.13;

    // ── drifting procedural clouds ─────────────────────────────────────────
    // project the view ray onto a high plane; drift slowly with time
    if (dir.y > 0.02 && uClouds > 0.01) {
      vec2 cuv = dir.xz / (dir.y + 0.14) * 0.32 + vec2(uTime * 0.006, uTime * 0.0025);
      float cl = fbm(cuv);
      float cover = smoothstep(0.52, 0.8, cl) * smoothstep(0.02, 0.2, dir.y) * uClouds;
      // cloud brightness tracks the sky's own luminance so night clouds dim to
      // a blue-grey instead of glowing white over the dark sky
      float skyLum = dot(uMid, vec3(0.299, 0.587, 0.114));
      float cBright = clamp(skyLum * 1.6, 0.15, 1.0);
      vec3 cloudBase = mix(uMid, vec3(1.0), 0.55 * cBright);
      // self-shading: denser core reads darker underneath
      cloudBase = mix(cloudBase * 0.78, cloudBase, smoothstep(0.55, 0.95, cl));
      // silver lining near the sun
      cloudBase += uSunColor * pow(sun, 3.0) * 0.4 * cBright;
      col = mix(col, cloudBase, cover * 0.85);
    }

    // warm haze thickening toward the horizon line for depth
    float horizon = pow(1.0 - abs(dir.y), 7.0);
    col = mix(col, uSunColor * 1.12, horizon * (0.22 + lowSun * 0.16));

    // dither to remove banding
    col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;

    gl_FragColor = vec4(col, 1.0);
  }
`;

/** Big inverted skydome: 3-stop gradient, physical sun, light shafts, drifting clouds. */
export function GradientSky({
  matRef,
  top = "#bdeaff",
  mid = "#7fc4e8",
  bottom = "#f1e4c8",
  sunDir = [0.55, 0.7, 0.4] as [number, number, number],
  sunColor = "#fff4dc",
  clouds = 0.7,
}: {
  matRef?: React.MutableRefObject<THREE.ShaderMaterial | null>;
  top?: string;
  mid?: string;
  bottom?: string;
  sunDir?: [number, number, number];
  sunColor?: string;
  clouds?: number;
}) {
  const uniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color(top) },
      uMid: { value: new THREE.Color(mid) },
      uBottom: { value: new THREE.Color(bottom) },
      uSunDir: { value: new THREE.Vector3(...sunDir).normalize() },
      uSunColor: { value: new THREE.Color(sunColor) },
      uTime: { value: 0 },
      uClouds: { value: clouds },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // the sky owns its clock so clouds drift in every scene that mounts it.
  // dt is clamped: THREE.Clock's delta is unclamped, so returning to a
  // backgrounded tab would otherwise teleport the cloud field hours ahead.
  useFrame((_, dt) => { uniforms.uTime.value += Math.min(dt, 0.1); });

  // NO mirror scale here: BackSide already renders the sphere interior, and a
  // [-1,1,1] scale would X-mirror the shader's sun against the world-space
  // uSunDir — putting the visible sun disc opposite the light/shadow direction.
  return (
    <mesh renderOrder={-1}>
      <sphereGeometry args={[200, 32, 16]} />
      <shaderMaterial
        ref={(m) => { if (matRef) matRef.current = m; }}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
        fog={false}
      />
    </mesh>
  );
}

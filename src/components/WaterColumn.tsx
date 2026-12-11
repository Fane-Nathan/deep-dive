import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ScreenQuad } from '@react-three/drei';
import * as THREE from 'three';

/** Seabed height in world units (the camera starts at y=0, z=10, fov 45). */
export const FLOOR_Y = -5.6;

/** Fog density shared by the standard materials and the custom shaders. */
export const FOG_DENSITY = 0.018;

// Colours of the water column near the surface and in the deep. Distant
// things fade into `horizon`, which is also the fog colour, so seagrass and fish
// dissolve into the water instead of turning into black silhouettes.
const SHALLOW = { top: '#327f94', horizon: '#0f4a61', bottom: '#062533' };
const DEEP = { top: '#0c2c3c', horizon: '#06202d', bottom: '#020b13' };

const palette = (p: typeof SHALLOW) => ({
  top: new THREE.Color(p.top),
  horizon: new THREE.Color(p.horizon),
  bottom: new THREE.Color(p.bottom),
});
const shallow = palette(SHALLOW);
const deep = palette(DEEP);

/** Uniforms shared by every water shader; Scene updates them once per frame. */
export const water = {
  uTime: { value: 0 },
  uLight: { value: 1 }, // sunlight from the surface: 1 in the hero, 0 in the deep
  uDepth: { value: 0 }, // 0 just below the surface, 1 at the bottom of the dive
  uTop: { value: shallow.top.clone() },
  uHorizon: { value: shallow.horizon.clone() },
  uBottom: { value: shallow.bottom.clone() },
  uFogDensity: { value: FOG_DENSITY },
};

/** 0 = just below the surface, 1 = the deepest point of the dive. */
export function setWaterDepth(darkness: number) {
  water.uDepth.value = darkness;
  water.uTop.value.lerpColors(shallow.top, deep.top, darkness);
  water.uHorizon.value.lerpColors(shallow.horizon, deep.horizon, darkness);
  water.uBottom.value.lerpColors(shallow.bottom, deep.bottom, darkness);
}

/**
 * A ShaderMaterial whose uniforms stay shared with `water`. Built by hand on
 * purpose: React Three Fiber's `uniforms` prop copies each uniform into a new
 * object, so values set every frame (time, light) would never reach the GPU.
 */
export function useWaterMaterial(params: THREE.ShaderMaterialParameters) {
  // The shaders and uniforms never change, so build the material once.
  return useMemo(() => new THREE.ShaderMaterial(params), []);
}

export const SCREEN_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`;

const NOISE = /* glsl */ `
  float hash12(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
               mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
  }
`;

// Runs after the colour-space conversion, so the noise is one display step:
// enough to break up banding in the dark gradients, too fine to see.
const DITHER = /* glsl */ `
  gl_FragColor.rgb += (hash12(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 255.0;
`;

const BACKDROP_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  uniform vec3 uTop;
  uniform vec3 uHorizon;
  uniform vec3 uBottom;
  uniform float uLight;
  uniform float uTime;
  uniform float uAspect;
  ${NOISE}
  void main() {
    // The camera never tilts, so the horizon sits on the middle of the screen.
    float y = vUv.y;
    vec3 col = y > 0.5
      ? mix(uHorizon, uTop, pow((y - 0.5) * 2.0, 1.3))
      : mix(uHorizon, uBottom, pow((0.5 - y) * 2.0, 0.8));
    // Diffuse glow of the sun overhead, a little right of centre. It stays
    // off the horizon, where the haze must match the faded seabed exactly.
    vec2 g = vec2((vUv.x - 0.62) * uAspect, (vUv.y - 1.2) * 1.7);
    col += uTop * 0.55 * exp(-dot(g, g) * 1.2) * smoothstep(0.52, 0.85, y) * uLight;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
    ${DITHER}
  }
`;

/** Full-screen gradient behind everything: bright towards the surface, dark below. */
function Backdrop() {
  const size = useThree((s) => s.size);
  const material = useWaterMaterial({
    vertexShader: SCREEN_VERTEX_SHADER,
    fragmentShader: BACKDROP_FRAGMENT_SHADER,
    uniforms: { ...water, uAspect: { value: 1 } },
    depthTest: false,
    depthWrite: false,
  });
  useFrame(() => {
    material.uniforms.uAspect.value = size.width / size.height;
  });
  return <ScreenQuad renderOrder={-100} frustumCulled={false} material={material} />;
}

const SURFACE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vP;
  varying vec3 vWorld;
  varying float vH;
  void main() {
    vec3 p = position;
    float t = uTime * 0.6;
    float h = sin(p.x * 0.16 + t) * 0.4 + cos(p.y * 0.21 + t * 0.8) * 0.3 + sin((p.x + p.y) * 0.09 + t * 1.3) * 0.2;
    p.z += h;
    vH = h;
    vP = p.xy;
    vec4 w = modelMatrix * vec4(p, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const SURFACE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uLight;
  uniform float uDepth;
  uniform vec3 uTop;
  varying vec2 vP;
  varying vec3 vWorld;
  varying float vH;
  void main() {
    // Seen from below, the surface is brightest overhead and melts into the
    // haze towards the horizon, so it never ends in a hard line.
    vec3 ray = normalize(vWorld - cameraPosition);
    float view = smoothstep(0.03, 0.36, ray.y);

    float t = uTime * 0.6;
    vec2 q = vP * 0.3;
    float c = abs(sin(q.x + t * 0.6 + sin(q.y * 1.3 + t * 0.8)) * cos(q.y * 1.1 - t * 0.4 + cos(q.x * 0.8)));
    c = pow(1.0 - c, 5.0);
    float swell = 0.5 + 0.5 * sin(vH * 3.0);

    vec3 col = mix(uTop, vec3(0.62, 0.86, 0.9), 0.2 + 0.2 * swell + 0.45 * c);
    // Dimmer behind the reading sections, out of sight in the deep.
    float alpha = view * (0.32 + 0.3 * c) * (0.35 + 0.65 * uLight) * (1.0 - smoothstep(0.25, 0.7, uDepth));
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;

/** The moving surface overhead, seen from below. */
function Surface() {
  const material = useWaterMaterial({
    vertexShader: SURFACE_VERTEX_SHADER,
    fragmentShader: SURFACE_FRAGMENT_SHADER,
    uniforms: water,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 7, -40]} frustumCulled={false} material={material}>
      <planeGeometry args={[260, 260, 140, 140]} />
    </mesh>
  );
}

const SEABED_VERTEX_SHADER = /* glsl */ `
  varying vec2 vXZ;
  varying float vDepth;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vXZ = w.xz;
    vec4 mv = viewMatrix * w;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const SEABED_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uLight;
  uniform vec3 uHorizon;
  uniform float uFogDensity;
  uniform vec3 uSand;
  uniform vec3 uSandShade;
  varying vec2 vXZ;
  varying float vDepth;
  ${NOISE}

  // Thin bright lines that wobble like sunlight focused by the waves above.
  float causticLayer(vec2 p, float t) {
    vec2 q = p + vec2(sin(p.y * 0.9 + t * 0.7), cos(p.x * 0.8 - t * 0.6)) * 0.6;
    float v = sin(q.x * 1.6 + t) * sin(q.y * 1.4 - t * 0.8);
    return pow(1.0 - abs(v), 9.0);
  }

  void main() {
    vec2 p = vXZ;
    // Fine detail fades with distance so it never shimmers near the horizon.
    float detail = exp(-vDepth * 0.035);

    float dunes = vnoise(p * 0.06) * 0.65 + vnoise(p * 0.17) * 0.35;
    float ripples = sin(p.x * 1.2 + p.y * 0.4 + vnoise(p * 0.25) * 5.0) * 0.5 + 0.5;
    vec3 col = mix(uSandShade, uSand, dunes * 0.8 + ripples * 0.2 * detail);

    float t = uTime * 0.55;
    float c = causticLayer(p * 0.5, t) * 0.6 + causticLayer(p * 0.85 + 7.3, t * 1.2) * 0.4;
    col += uSand * 0.9 * c * detail * uLight;
    col *= 0.45 + 0.55 * uLight;

    float fog = 1.0 - exp(-pow(uFogDensity * vDepth, 2.0));
    gl_FragColor = vec4(mix(col, uHorizon, fog), 1.0);
    #include <colorspace_fragment>
    ${DITHER}
  }
`;

/** Sandy floor with caustics, fading into the water with distance. */
function Seabed() {
  const material = useWaterMaterial({
    vertexShader: SEABED_VERTEX_SHADER,
    fragmentShader: SEABED_FRAGMENT_SHADER,
    uniforms: { ...water, uSand: { value: new THREE.Color('#356470') }, uSandShade: { value: new THREE.Color('#133845') } },
  });
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR_Y, -60]} frustumCulled={false} material={material}>
      <planeGeometry args={[1200, 1200]} />
    </mesh>
  );
}

/** Backdrop, surface and seabed: everything that makes the water itself. */
export function WaterColumn() {
  return (
    <>
      <Backdrop />
      <Surface />
      <Seabed />
    </>
  );
}

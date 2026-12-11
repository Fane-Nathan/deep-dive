import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { FLOOR_Y, water } from './WaterColumn';

// Small seeded random generator, so the meadow has the same composition on
// every visit instead of a new random layout each time.
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Blade = { x: number; z: number; turn: number; height: number; width: number; phase: number; lean: number };

// Tufts of 6 to 12 blades. Near tufts stay at the sides and start a little
// way off, so the bottom corners (subtitle, clock) stay clear and the camera's
// dive path stays open; far tufts may stand anywhere, the haze softens them.
function layoutMeadow(): Blade[] {
  const rand = mulberry32(20261211);
  const blades: Blade[] = [];
  for (let i = 0; i < 60; i++) {
    const far = i % 3 === 0;
    const z = far ? -60 - rand() * 70 : -12 - rand() * 46;
    const side = rand() < 0.5 ? -1 : 1;
    const spread = (rand() - 0.5) * 140;
    // Far tufts keep out of the middle too, where the camera ends its dive.
    const x = far ? Math.sign(spread || 1) * (9 + Math.abs(spread) * 0.9) : side * (5.5 + Math.abs(spread) * 0.2 - z * 0.35);
    const scale = 0.75 + rand() * 0.6;
    const count = 6 + Math.floor(rand() * 7);
    for (let b = 0; b < count; b++) {
      blades.push({
        x: x + (rand() - 0.5) * 1.8,
        z: z + (rand() - 0.5) * 1.8,
        turn: (rand() - 0.5) * 1.1,
        height: (2.6 + rand() * 4.6) * scale,
        width: 0.2 + rand() * 0.2,
        phase: rand() * Math.PI * 2,
        lean: 0.15 + (rand() - 0.5) * 0.6,
      });
    }
  }
  return blades;
}

const VERTEX_HEAD = /* glsl */ `
  attribute vec4 aBlade; // height, width, phase, lean
  uniform float uTime;
  varying float vAlong;
  varying float vTint;
`;

// Each blade is a flat ribbon 1 unit tall. It tapers to a soft tip and bends
// with height squared, so the root stays put while the tip flows; the sway is
// a wave that travels up the blade, the way kelp moves in a current.
const VERTEX_BEND = /* glsl */ `
  float s = position.y;
  float taper = mix(0.6, 1.0, smoothstep(0.0, 0.15, s)) * (1.0 - pow(s, 2.6) * 0.9);
  transformed.x *= aBlade.y * taper;
  transformed.y = s * aBlade.x;
  float wave = sin(uTime * 0.6 + aBlade.z - s * 2.4) * 0.6 + sin(uTime * 1.1 + aBlade.z * 1.7 - s * 4.0) * 0.2;
  float bend = (aBlade.w + wave * 0.45) * s * s * aBlade.x * 0.3;
  transformed.x += bend;
  transformed.z += sin(uTime * 0.4 + aBlade.z * 0.6 - s * 1.8) * s * s * aBlade.x * 0.08;
  transformed.y -= abs(bend) * s * 0.3; // keeps the blade's length roughly constant
  vAlong = s;
  vTint = fract(aBlade.z * 7.13);
`;

function seagrassMaterial() {
  // Muted teal-olive: water absorbs red first, so plants never look lawn-green down here.
  const m = new THREE.MeshStandardMaterial({ color: '#4f8073', roughness: 0.8, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = water.uTime;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${VERTEX_HEAD}`)
      // Tilt the normals up towards the tip, so the tips catch the light from above.
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = normalize(vec3(0.0, 0.3 + 0.5 * position.y, 1.0));')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${VERTEX_BEND}`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vAlong;\nvarying float vTint;')
      // Dark at the root, lighter towards the tip, with a slight shade per blade.
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\ndiffuseColor.rgb *= mix(0.3, 1.0, smoothstep(0.0, 0.9, vAlong)) * (0.85 + 0.3 * vTint);'
      )
      // Light shining through the thin upper blade.
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(0.02, 0.05, 0.045) * smoothstep(0.5, 1.0, vAlong);'
      );
  };
  return m;
}

/** A meadow of seagrass on the seabed, swaying in a slow current. */
export function Seagrass() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const blades = useMemo(layoutMeadow, []);

  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1, 1, 20).translate(0, 0.5, 0);
    const data = new Float32Array(blades.length * 4);
    blades.forEach((b, i) => data.set([b.height, b.width, b.phase, b.lean], i * 4));
    g.setAttribute('aBlade', new THREE.InstancedBufferAttribute(data, 4));
    return g;
  }, [blades]);

  const material = useMemo(seagrassMaterial, []);

  // The tufts never move; only the shader animates the blades.
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const p = new THREE.Vector3();
    const one = new THREE.Vector3(1, 1, 1);
    blades.forEach((b, i) => mesh.setMatrixAt(i, m.compose(p.set(b.x, FLOOR_Y - 0.1, b.z), q.setFromEuler(e.set(0, b.turn, 0)), one)));
    mesh.instanceMatrix.needsUpdate = true;
  }, [blades]);

  return <instancedMesh ref={ref} args={[geometry, material, blades.length]} frustumCulled={false} />;
}

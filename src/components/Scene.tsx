import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Points, PointMaterial, ScreenQuad } from '@react-three/drei';
import * as THREE from 'three';
import { advanceWaveTime } from '../waveClock';

function OceanWaves() {
  const ref = useRef<any>(null);
  const { viewport } = useThree();

  const [positions] = useMemo(() => {
    const count = 12000;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 100;
      const z = -Math.random() * 200;
      positions[i * 3] = x;
      positions[i * 3 + 1] = 0; // Y
      positions[i * 3 + 2] = z + 10;
    }
    return [positions];
  }, []);

  useFrame((_state, delta) => {
    if (!ref.current) return;
    // Monotonic wave clock: time + |scroll delta|, never runs backwards,
    // so the water keeps moving when scrolling up.
    const waveTime = advanceWaveTime(delta);
    const array = ref.current.geometry.attributes.position.array;
    const bottomY = -viewport.height * 0.68;

    for (let i = 0; i < 12000; i++) {
        const x = array[i * 3];
        const z = array[i * 3 + 2];
        // Smoother, highly elegant formula using slightly lower frequencies
        array[i * 3 + 1] = Math.sin(x * 0.08 + waveTime) * 0.35 + Math.cos(z * 0.04 + waveTime) * 0.35 + bottomY;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <Points ref={ref} positions={positions} stride={3}>
      <PointMaterial
        transparent
        color="#22d3ee"
        size={0.12}
        sizeAttenuation={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        opacity={0.3}
      />
    </Points>
  );
}

// Ambient bubble columns rising from the deep — wobble sideways as they climb,
// wrap back to the bottom once they rise out of view.
function AmbientBubbles() {
  const ref = useRef<any>(null);
  const { viewport } = useThree();

  const { positions, meta } = useMemo(() => {
    const count = 220;
    const positions = new Float32Array(count * 3);
    const meta = Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 90,
      z: -Math.random() * 180 + 5,
      speed: 0.5 + Math.random() * 1.2,
      phase: Math.random() * Math.PI * 2,
      offset: Math.random() * 30,
    }));
    return { positions, meta };
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const arr = ref.current.geometry.attributes.position.array;
    const floor = -viewport.height * 0.68;
    const span = 30;

    for (let i = 0; i < meta.length; i++) {
      const b = meta[i];
      arr[i * 3] = b.x + Math.sin(t * 1.5 + b.phase) * 0.4;
      arr[i * 3 + 1] = floor + ((t * b.speed + b.offset) % span);
      arr[i * 3 + 2] = b.z;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <Points ref={ref} positions={positions} stride={3}>
      <PointMaterial
        transparent
        color="#a5f3fc"
        size={0.09}
        sizeAttenuation={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        opacity={0.35}
      />
    </Points>
  );
}

// "Marine snow": fine particles sinking slowly with a sideways drift. This is
// what makes real underwater footage feel alive — the water itself is visible.
function MarineSnow() {
  const ref = useRef<any>(null);

  const { positions, meta } = useMemo(() => {
    const count = 350;
    const positions = new Float32Array(count * 3);
    const meta = Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 110,
      z: -Math.random() * 170 + 8,
      speed: 0.15 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      offset: Math.random() * 26,
    }));
    return { positions, meta };
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const arr = ref.current.geometry.attributes.position.array;
    const top = 13;
    const span = 26;

    for (let i = 0; i < meta.length; i++) {
      const p = meta[i];
      arr[i * 3] = p.x + Math.sin(t * 0.3 + p.phase) * 1.2;
      arr[i * 3 + 1] = top - ((t * p.speed + p.offset) % span);
      arr[i * 3 + 2] = p.z;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <Points ref={ref} positions={positions} stride={3}>
      <PointMaterial
        transparent
        color="#e0f2fe"
        size={0.05}
        sizeAttenuation={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        opacity={0.22}
      />
    </Points>
  );
}

// Three loose schools of fish drifting across the dive path. Each fish is a
// real shape (body, forked tail, fins) with a tail that swishes in the vertex
// shader; fish near the pointer dart away from it.
const SCHOOLS = [
  { speed: 3.2, z: -14, y: -0.6, range: 70, dir: 1, phase: 0 },
  { speed: 2.4, z: -28, y: 1.6, range: 80, dir: -1, phase: 27 },
  { speed: 4.0, z: -44, y: -2.4, range: 90, dir: 1, phase: 55 },
];

function fishGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  const body = new THREE.SphereGeometry(1, 20, 14).toNonIndexed();
  const a = body.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i), y = a.getY(i), z = a.getZ(i);
    const taper = x < 0 ? 1 + x * 0.55 : 1 - x * x * 0.25;
    a.setXYZ(i, x * 0.34, y * 0.13 * taper, z * 0.055 * taper);
  }
  body.computeVertexNormals();
  parts.push(body);
  const fin = (pts: [number, number][]) => {
    const sh = new THREE.Shape();
    sh.moveTo(pts[0][0], pts[0][1]);
    pts.slice(1).forEach(([x, y]) => sh.lineTo(x, y));
    return new THREE.ShapeGeometry(sh).toNonIndexed();
  };
  parts.push(fin([[-0.28, 0], [-0.5, 0.15], [-0.44, 0], [-0.5, -0.15]])); // tail
  parts.push(fin([[0.06, 0.11], [-0.06, 0.2], [-0.13, 0.09]])); // dorsal
  parts.push(fin([[-0.02, -0.1], [-0.1, -0.16], [-0.12, -0.08]])); // belly
  const pec = fin([[0.12, -0.02], [0, -0.07], [0.02, 0]]);
  pec.translate(0, 0, 0.045);
  parts.push(pec, pec.clone().translate(0, 0, -0.09));

  let n = 0;
  parts.forEach((g) => (n += g.attributes.position.count));
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
  let o = 0;
  parts.forEach((g) => {
    pos.set(g.attributes.position.array as Float32Array, o * 3);
    nor.set(g.attributes.normal.array as Float32Array, o * 3);
    o += g.attributes.position.count;
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return out;
}

function FishSchool({ pointer }: { pointer: React.MutableRefObject<THREE.Vector2> }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = typeof window !== 'undefined' && window.innerWidth < 700 ? 45 : 84;
  const geometry = useMemo(fishGeometry, []);
  const time = useMemo(() => ({ value: 0 }), []);
  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: '#a9d9e6', emissive: '#0b3442', metalness: 0.55, roughness: 0.32, side: THREE.DoubleSide });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = time;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float back = smoothstep(0.12, -0.5, position.x);
        transformed.z += sin(uTime * 9.0 + float(gl_InstanceID) * 1.7 - position.x * 10.0) * 0.07 * back;`
      );
    };
    return m;
  }, [time]);

  const fish = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        school: i % SCHOOLS.length,
        off: new THREE.Vector3((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 2.5, (Math.random() - 0.5) * 5),
        push: new THREE.Vector3(),
        phase: Math.random() * Math.PI * 2,
        wiggle: 0.6 + Math.random() * 0.9,
        size: 1.2 + Math.random() * 0.5,
      })),
    [count]
  );

  const tmp = useMemo(
    () => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), s: new THREE.Vector3(), sp: new THREE.Vector3(), ray: new THREE.Raycaster(), plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0) }),
    []
  );

  useFrame((state, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    time.value = t;
    tmp.ray.setFromCamera(pointer.current, state.camera);

    for (let i = 0; i < fish.length; i++) {
      const f = fish[i];
      const s = SCHOOLS[f.school];
      const travel = (t * s.speed + s.phase) % s.range;
      const cx = s.dir * (travel - s.range / 2);
      tmp.p.set(cx + f.off.x, s.y + f.off.y + Math.sin(t * 2 * f.wiggle + f.phase) * 0.3, s.z + f.off.z);

      // Dart away from the pointer, then drift back into formation.
      tmp.plane.constant = -tmp.p.z;
      if (tmp.ray.ray.intersectPlane(tmp.plane, tmp.sp)) {
        const dx = tmp.p.x + f.push.x - tmp.sp.x, dy = tmp.p.y + f.push.y - tmp.sp.y, dd = dx * dx + dy * dy;
        if (dd < 6) {
          f.push.x += (dx / (dd + 0.2)) * delta * 6;
          f.push.y += (dy / (dd + 0.2)) * delta * 6;
        }
      }
      f.push.multiplyScalar(Math.max(0, 1 - delta * 0.8));
      tmp.p.add(f.push);

      const pitch = Math.cos(t * 2 * f.wiggle + f.phase) * 0.25 + f.push.y * 0.05;
      tmp.e.set(0, s.dir > 0 ? 0 : Math.PI, pitch * s.dir, 'YZX');
      tmp.q.setFromEuler(tmp.e);
      mesh.setMatrixAt(i, tmp.m.compose(tmp.p, tmp.q, tmp.s.setScalar(f.size)));
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={ref} args={[geometry, material, count]} frustumCulled={false} />;
}

// Moving water surface seen from below, fading out as the dive goes deeper.
function WaterSurface({ opacityRef }: { opacityRef: React.MutableRefObject<number> }) {
  const uniforms = useMemo(() => ({ t: { value: 0 }, light: { value: 1 } }), []);
  useFrame((state) => {
    uniforms.t.value = state.clock.elapsedTime;
    uniforms.light.value = THREE.MathUtils.lerp(uniforms.light.value, opacityRef.current, 0.08);
  });
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 7, -40]} frustumCulled={false}>
      <planeGeometry args={[220, 220, 120, 120]} />
      <shaderMaterial
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        vertexShader={`uniform float t; varying vec2 vP; varying float vH;
          void main(){ vec3 p = position;
            float h = sin(p.x*.16+t)*.45 + cos(p.y*.21+t*.8)*.35 + sin((p.x+p.y)*.09+t*1.3)*.25;
            p.z += h; vH = h; vP = p.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }`}
        fragmentShader={`uniform float t; uniform float light; varying vec2 vP; varying float vH;
          void main(){ vec2 q = vP*.35;
            float c = abs(sin(q.x+t*.7+sin(q.y*1.3+t)) * cos(q.y*1.1-t*.5+cos(q.x*.8)));
            c = pow(1.-c, 6.);
            vec3 col = mix(vec3(.04,.36,.5), vec3(.55,.82,.92), .35+vH*.25) + c*.45;
            float fade = 1. - smoothstep(30., 100., length(vP));
            gl_FragColor = vec4(col, (.55+c*.4)*fade*light); }`}
      />
    </mesh>
  );
}

// Kelp rising from the particle seabed along the dive path, swaying slowly.
function Kelp() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const { viewport } = useThree();
  const geometry = useMemo(() => new THREE.CylinderGeometry(0.05, 0.12, 9, 5, 6).translate(0, 4.5, 0), []);
  const stalks = useMemo(
    () => Array.from({ length: 70 }, () => ({ x: (Math.random() - 0.5) * 40, z: -12 - Math.random() * 80, s: 0.45 + Math.random() * 0.7, ph: Math.random() * 6 })),
    []
  );
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), s: new THREE.Vector3() }), []);
  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    const floor = -viewport.height * 0.68;
    stalks.forEach((k, i) => {
      tmp.e.set(Math.sin(t * 0.6 + k.ph) * 0.12, 0, Math.cos(t * 0.5 + k.ph) * 0.15);
      tmp.q.setFromEuler(tmp.e);
      mesh.setMatrixAt(i, tmp.m.compose(tmp.p.set(k.x, floor - 0.4, k.z), tmp.q, tmp.s.set(1, k.s, 1)));
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[geometry, undefined, stalks.length]} frustumCulled={false}>
      <meshStandardMaterial color="#2f6b4f" roughness={0.9} />
    </instancedMesh>
  );
}

const RAY_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`;

const RAY_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uAspect;

  float hash(float n) {
    return fract(sin(n * 127.1) * 43758.5453123);
  }

  float vnoise(float x) {
    float i = floor(x);
    float f = fract(x);
    float u = f * f * (3.0 - 2.0 * f);
    return mix(hash(i), hash(i + 1.0), u);
  }

  // Parallel light shafts: each beam is a tilted column whose brightness
  // comes from two noise fields sliding in opposite directions. Their
  // product shimmers in place — like sunlight refracted through a moving
  // water surface — instead of marching across the screen.
  float beams(vec2 uv, float freq, float speed, float slant, float t, float sharp) {
    float x = uv.x * uAspect + (1.0 - uv.y) * slant;
    float a = vnoise(x * freq + t * speed);
    float b = vnoise(x * freq * 1.93 - t * speed * 1.37 + 19.7);
    return pow(clamp(a * b * 1.6, 0.0, 1.0), sharp);
  }

  void main() {
    float t = uTime;

    // Slow global sway of the beam angle, like swell rolling overhead.
    float sway = sin(t * 0.18) * 0.08;

    float r = 0.0;
    r += beams(vUv, 0.9, 0.30, 0.42 + sway,       t,        2.2) * 0.55; // broad shafts
    r += beams(vUv, 2.1, 0.45, 0.50 + sway * 1.4, t + 40.0, 2.6) * 0.35; // medium beams
    r += beams(vUv, 4.7, 0.75, 0.38 + sway * 0.7, t + 90.0, 3.0) * 0.22; // fine shimmer

    // Rays belong to the surface: bright up top, dissolved ~70% down.
    float depthFade = smoothstep(0.05, 0.85, vUv.y);
    depthFade *= depthFade;

    // Soft ambient glow hugging the surface line.
    float surfaceGlow = pow(max(vUv.y - 0.55, 0.0) / 0.45, 3.0) * 0.18;

    float strength = (r * depthFade + surfaceGlow) * uOpacity;

    vec3 deep = vec3(0.02, 0.45, 0.60);
    vec3 bright = vec3(0.55, 0.95, 1.0);
    vec3 col = mix(deep, bright, clamp(strength * 1.4, 0.0, 1.0));

    gl_FragColor = vec4(col * strength, strength);
  }
`;

function SunRays({ opacityRef }: { opacityRef: React.MutableRefObject<number> }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const { size } = useThree();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uAspect: { value: 1 },
    }),
    []
  );

  useFrame((state) => {
    if (!matRef.current) return;
    const u = matRef.current.uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uAspect.value = size.width / size.height;
    u.uOpacity.value = THREE.MathUtils.lerp(u.uOpacity.value, opacityRef.current, 0.08);
  });

  return (
    <ScreenQuad renderOrder={10} frustumCulled={false}>
      <shaderMaterial
        ref={matRef}
        vertexShader={RAY_VERTEX_SHADER}
        fragmentShader={RAY_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        depthTest={false}
        blending={THREE.AdditiveBlending}
      />
    </ScreenQuad>
  );
}

export function Scene() {
  const lightRef = useRef<THREE.PointLight>(null);
  const rayOpacity = useRef(1);
  // The canvas ignores pointer events (content sits above it), so track the
  // pointer on the window for the fish to react to.
  const pointer = useRef(new THREE.Vector2(9, 9));
  useEffect(() => {
    const move = (e: PointerEvent) => pointer.current.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  useFrame((state) => {
    let introProgress = 0;
    let diveProgress = 0;

    const diveSection = document.getElementById('dive-section');
    if (diveSection) {
        introProgress = Math.min(1, Math.max(0, window.scrollY / diveSection.offsetTop));
        const rect = diveSection.getBoundingClientRect();
        if (rect.top <= 0) {
           diveProgress = Math.min(1, Math.max(0, -rect.top / (rect.height - window.innerHeight)));
        }
    }

        // Camera no longer goes too far down, just shifts a bit to give perspective
    const y = THREE.MathUtils.lerp(0, -2, introProgress);

    // Dive deep into Z along the waves when scrolling project section - shallower maximum depth
    const z = THREE.MathUtils.lerp(10, -45, diveProgress);

    // Deepens background darkness
    const darkness = introProgress * 0.4 + diveProgress * 0.55;

    // Sun rays die off as we leave the surface and dive down.
    rayOpacity.current = Math.max(0, 1 - (introProgress * 1.15 + diveProgress));

    // Apply soft easing to camera movement
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, z, 0.1);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, y, 0.1);

    if (lightRef.current) {
      state.scene.background = new THREE.Color().lerpColors(
        new THREE.Color('#082f49'),
        new THREE.Color('#02040a'),
        darkness
      );
      lightRef.current.intensity = THREE.MathUtils.lerp(4, 0.05, darkness);
    }
  });

  return (
    <>
      <color attach="background" args={['#082f49']} />
      <fog attach="fog" args={['#02040a', 15, 60]} />

      {/* Surface light source */}
      <pointLight ref={lightRef} position={[0, 10, 5]} intensity={4} color="#22d3ee" distance={100} />
      <ambientLight intensity={0.2} color="#0284c7" />
      <hemisphereLight args={['#9fe3ff', '#02101c', 1.1]} />
      <directionalLight position={[4, 30, 6]} intensity={1.2} color="#d8f4ff" />

      <OceanWaves />
      <WaterSurface opacityRef={rayOpacity} />
      <Kelp />
      <FishSchool pointer={pointer} />
      <AmbientBubbles />
      <MarineSnow />
      <SunRays opacityRef={rayOpacity} />
    </>
  );
}

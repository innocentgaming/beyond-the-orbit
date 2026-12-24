'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { PROJECTS, type ProjectItem } from '@/data/projects';

interface ProjectPlanetsCanvasProps {
  filteredIds: Set<string>;
  hoveredId: string | null;
  focusId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (project: ProjectItem) => void;
}

const SUN_DIR = new THREE.Vector3(8, 4, 6).normalize();

type PlanetSpec = {
  id: ProjectItem['id'];
  x: number;
  y: number;
  z: number;
  r: number;
  atmoColor: string;
  atmoIntensity: number;
  hasSaffronRing?: boolean;
  hasGoldRing?: boolean;
  hasLightRing?: boolean;
  hasMoon?: boolean;
  hasClouds?: boolean;
  isShield?: boolean;
};

// Larger, richer orbital layout with real depth separation
const PLANET_SPECS: PlanetSpec[] = [
  { id: 'medilink-care', x: -5.2, y: -0.1, z: 0.7, r: 1.38, atmoColor: '#22d3ee', atmoIntensity: 0.85, hasSaffronRing: true },
  { id: 'medistock-ai', x: -3.05, y: 0.92, z: -0.5, r: 0.92, atmoColor: '#2dd4bf', atmoIntensity: 0.68, hasMoon: true },
  { id: 'scamshield-ai', x: -1.15, y: -0.68, z: 0.25, r: 0.86, atmoColor: '#f87171', atmoIntensity: 0.9, isShield: true },
  { id: 'breathesmart-ai', x: 0.65, y: 0.88, z: -0.35, r: 0.84, atmoColor: '#93c5fd', atmoIntensity: 0.76, hasClouds: true },
  { id: 'ecotrack', x: 2.35, y: -0.58, z: 0.2, r: 0.88, atmoColor: '#34d399', atmoIntensity: 0.72 },
  { id: 'stadiumgpt', x: 4.05, y: 0.82, z: -0.55, r: 0.94, atmoColor: '#a78bfa', atmoIntensity: 0.74, hasLightRing: true },
  { id: 'clarity-legal-ai', x: 5.75, y: -0.32, z: 0.15, r: 0.86, atmoColor: '#fde68a', atmoIntensity: 0.62, hasGoldRing: true },
];

// 3D value noise for mathematically seamless spherical sampling (zero UV seam)
function hash3(x: number, y: number, z: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + seed * 19.19) * 43758.5453123;
  return n - Math.floor(n);
}

function noise3D(x: number, y: number, z: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const xf = x - xi;
  const yf = y - yi;
  const zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const w = zf * zf * (3 - 2 * zf);

  const n000 = hash3(xi, yi, zi, seed);
  const n100 = hash3(xi + 1, yi, zi, seed);
  const n010 = hash3(xi, yi + 1, zi, seed);
  const n110 = hash3(xi + 1, yi + 1, zi, seed);
  const n001 = hash3(xi, yi, zi + 1, seed);
  const n101 = hash3(xi + 1, yi, zi + 1, seed);
  const n011 = hash3(xi, yi + 1, zi + 1, seed);
  const n111 = hash3(xi + 1, yi + 1, zi + 1, seed);

  const nx00 = n000 + (n100 - n000) * u;
  const nx10 = n010 + (n110 - n010) * u;
  const nx01 = n001 + (n101 - n001) * u;
  const nx11 = n011 + (n111 - n011) * u;
  const nxy0 = nx00 + (nx10 - nx00) * v;
  const nxy1 = nx01 + (nx11 - nx01) * v;
  return nxy0 + (nxy1 - nxy0) * w;
}

function fbm3D(x: number, y: number, z: number, seed: number, octaves = 4): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * noise3D(x * freq, y * freq, z * freq, seed + i * 17.3);
    freq *= 2.04;
    amp *= 0.5;
  }
  return val;
}

function mixRGB(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): [number, number, number] {
  const k = Math.max(0, Math.min(1, t));
  return [
    Math.round(c1[0] + (c2[0] - c1[0]) * k),
    Math.round(c1[1] + (c2[1] - c1[1]) * k),
    Math.round(c1[2] + (c2[2] - c1[2]) * k),
  ];
}

function createRingTexture(primary: string, secondary: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, size, 0);
  grad.addColorStop(0.0, 'rgba(0,0,0,0)');
  grad.addColorStop(0.12, primary);
  grad.addColorStop(0.32, secondary);
  grad.addColorStop(0.46, 'rgba(255,255,255,0.08)');
  grad.addColorStop(0.56, primary);
  grad.addColorStop(0.78, secondary);
  grad.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, 32);

  // Subtle concentric ring bands
  for (let i = 0; i < 42; i++) {
    const x = (i / 42) * size;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.22)';
    ctx.fillRect(x, 0, 2, 32);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function generateSeamlessPlanetTextures(
  id: ProjectItem['id'],
  width: number,
  height: number
) {
  const sw = width >= 2048 ? 384 : 224;
  const sh = Math.floor(sw / 2);
  const heights = new Float32Array(sw * sh);

  const tmpColor = document.createElement('canvas');
  tmpColor.width = sw;
  tmpColor.height = sh;
  const tcCtx = tmpColor.getContext('2d')!;
  const tcImg = tcCtx.createImageData(sw, sh);

  const seed = id.length * 13 + id.charCodeAt(0) * 7;

  for (let y = 0; y < sh; y++) {
    const v = (y + 0.5) / sh;
    const lat = (v - 0.5) * Math.PI;
    const cosLat = Math.cos(lat);
    const sy = Math.sin(lat);

    for (let x = 0; x < sw; x++) {
      // Periodic longitude u in [0, 2π): exact match across seam
      const u = x / sw;
      const lon = u * Math.PI * 2;
      const sx = cosLat * Math.cos(lon);
      const sz = cosLat * Math.sin(lon);

      const n = fbm3D(sx * 2.1, sy * 2.1, sz * 2.1, seed, 4);
      const n2 = fbm3D(sx * 4.5, sy * 4.5, sz * 4.5, seed + 53, 3);
      let rgb: [number, number, number] = [30, 80, 120];
      let h = n;

      if (id === 'medilink-care') {
        rgb =
          n > 0.54
            ? mixRGB([26, 108, 118], [224, 232, 222], (n - 0.54) * 2.3)
            : mixRGB([6, 44, 68], [22, 162, 174], n / 0.54);
        h = n > 0.54 ? 0.52 + (n - 0.54) * 1.2 : 0.24;
      } else if (id === 'medistock-ai') {
        rgb =
          n > 0.52
            ? mixRGB([22, 122, 106], [128, 212, 178], (n - 0.52) * 2.2)
            : mixRGB([8, 44, 78], [26, 120, 152], n / 0.52);
      } else if (id === 'scamshield-ai') {
        rgb = mixRGB([48, 10, 14], [176, 46, 48], Math.min(1, n * 0.78 + n2 * 0.42));
        h = n * 0.68 + n2 * 0.32;
      } else if (id === 'breathesmart-ai') {
        rgb = mixRGB([112, 172, 232], [234, 244, 255], n * 0.8 + n2 * 0.2);
        h = 0.3 + n * 0.3;
      } else if (id === 'ecotrack') {
        rgb =
          n > 0.48
            ? mixRGB([24, 112, 66], [126, 214, 128], (n - 0.48) * 2.1)
            : mixRGB([8, 48, 82], [24, 102, 146], n / 0.48);
        h = n > 0.48 ? 0.58 + (n - 0.48) : 0.2;
      } else if (id === 'stadiumgpt') {
        const band = 0.5 + 0.5 * Math.sin((sy * 6.5 + n * 1.8) * Math.PI);
        rgb = mixRGB([36, 34, 88], [226, 170, 112], band * 0.72 + n2 * 0.28);
        h = band * 0.45;
      } else {
        // Clarity Legal AI — seamless ivory marble with fine gold veins
        const vein = Math.abs(Math.sin((sx * 2.8 + sy * 2.2 + sz * 2.4 + n * 3.8) * Math.PI));
        const isVein = vein < 0.14 ? 1 - vein / 0.14 : 0;
        rgb = mixRGB([238, 234, 224], [188, 158, 104], isVein * 0.78 + n2 * 0.12);
        h = 0.5 - isVein * 0.22;
      }

      heights[y * sw + x] = h;
      const idx = (y * sw + x) * 4;
      tcImg.data[idx] = rgb[0];
      tcImg.data[idx + 1] = rgb[1];
      tcImg.data[idx + 2] = rgb[2];
      tcImg.data[idx + 3] = 255;
    }
  }
  tcCtx.putImageData(tcImg, 0, 0);

  // Build tangent-space normal map with wrapped X neighbors (zero seam)
  const tmpNormal = document.createElement('canvas');
  tmpNormal.width = sw;
  tmpNormal.height = sh;
  const tnCtx = tmpNormal.getContext('2d')!;
  const tnImg = tnCtx.createImageData(sw, sh);
  const strength = 2.6;

  for (let y = 0; y < sh; y++) {
    const ym = Math.max(0, y - 1);
    const yp = Math.min(sh - 1, y + 1);
    for (let x = 0; x < sw; x++) {
      const xm = (x - 1 + sw) % sw;
      const xp = (x + 1) % sw;
      const dX = (heights[y * sw + xp] - heights[y * sw + xm]) * strength;
      const dY = (heights[yp * sw + x] - heights[ym * sw + x]) * strength;
      const nx = -dX;
      const ny = -dY;
      const nz = 1.0;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      const idx = (y * sw + x) * 4;
      tnImg.data[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      tnImg.data[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      tnImg.data[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      tnImg.data[idx + 3] = 255;
    }
  }
  tnCtx.putImageData(tnImg, 0, 0);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  colorCanvas.getContext('2d')!.drawImage(tmpColor, 0, 0, width, height);

  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = width;
  normalCanvas.height = height;
  normalCanvas.getContext('2d')!.drawImage(tmpNormal, 0, 0, width, height);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.needsUpdate = true;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.ClampToEdgeWrapping;
  normalMap.needsUpdate = true;

  return { map, normalMap };
}

function AtmosphereGlow({
  radius,
  color,
  intensity,
  isShield,
}: {
  radius: number;
  color: string;
  intensity: number;
  isShield?: boolean;
}) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide,
        uniforms: {
          uColor: { value: new THREE.Color(color) },
          uIntensity: { value: intensity },
          uSunDir: { value: SUN_DIR.clone() },
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vView;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vNormal = normalize(mat3(modelMatrix) * normal);
            vView = normalize(cameraPosition - wp.xyz);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uIntensity;
          uniform vec3 uSunDir;
          varying vec3 vNormal;
          varying vec3 vView;
          void main() {
            float fresnel = pow(max(0.0, 1.0 - max(0.0, dot(vNormal, vView))), ${isShield ? '2.2' : '3.2'});
            float lit = 0.28 + 0.72 * smoothstep(-0.35, 0.85, dot(vNormal, uSunDir));
            gl_FragColor = vec4(uColor, fresnel * uIntensity * lit);
          }
        `,
      }),
    [color, intensity, isShield]
  );

  useEffect(() => () => mat.dispose(), [mat]);

  return (
    <mesh material={mat}>
      <sphereGeometry args={[radius * (isShield ? 1.11 : 1.065), 48, 48]} />
    </mesh>
  );
}

function TexturedRing({
  inner,
  outer,
  primary,
  secondary,
  opacity,
  rotation,
}: {
  inner: number;
  outer: number;
  primary: string;
  secondary: string;
  opacity: number;
  rotation: [number, number, number];
}) {
  const tex = useMemo(() => createRingTexture(primary, secondary), [primary, secondary]);
  const geo = useMemo(() => {
    const g = new THREE.RingGeometry(inner, outer, 96);
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const r = Math.hypot(pos.getX(i), pos.getY(i));
      uv.setXY(i, (r - inner) / (outer - inner), 0.5);
    }
    return g;
  }, [inner, outer]);

  useEffect(() => {
    return () => {
      tex?.dispose();
      geo.dispose();
    };
  }, [tex, geo]);

  return (
    <mesh geometry={geo} rotation={rotation} receiveShadow>
      <meshStandardMaterial
        map={tex ?? undefined}
        transparent
        opacity={opacity}
        roughness={0.75}
        metalness={0.12}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function StadiumLightRing({ radius, reducedMotion }: { radius: number; reducedMotion: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const count = 64;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = radius * 1.46;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = i % 2 === 0 ? 0.025 : -0.025;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, [radius]);

  useFrame((_, delta) => {
    if (!reducedMotion && ref.current) {
      ref.current.rotation.y += Math.min(delta, 0.05) * 0.25;
    }
  });

  return (
    <points ref={ref} rotation={[0.35, 0, -0.18]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={64} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#FF9F45" size={0.075} transparent opacity={0.95} depthWrite={false} />
    </points>
  );
}

function OrbitingMoon({ radius, reducedMotion }: { radius: number; reducedMotion: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!reducedMotion && ref.current) {
      ref.current.rotation.y += Math.min(delta, 0.05) * 0.42;
    }
  });
  return (
    <group ref={ref} rotation={[0.25, 0.8, 0.1]}>
      <mesh position={[radius * 1.5, 0.14, 0]}>
        <sphereGeometry args={[radius * 0.22, 32, 32]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.96} metalness={0} />
      </mesh>
    </group>
  );
}

function CloudShell({ radius, reducedMotion }: { radius: number; reducedMotion: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: { value: 0 } },
        vertexShader: `
          varying vec3 vPos;
          void main() {
            vPos = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          varying vec3 vPos;
          void main() {
            float swirl = 0.5 + 0.5 * sin(vPos.x * 5.5 + uTime * 0.35 + cos(vPos.z * 5.0) * 1.2 + sin(vPos.y * 4.5));
            float a = smoothstep(0.56, 0.92, swirl) * 0.34;
            gl_FragColor = vec4(0.92, 0.97, 1.0, a);
          }
        `,
      }),
    []
  );
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame((state, delta) => {
    if (reducedMotion) return;
    mat.uniforms.uTime.value = state.clock.getElapsedTime();
    if (ref.current) ref.current.rotation.y += Math.min(delta, 0.05) * 0.12;
  });
  return (
    <mesh ref={ref} material={mat}>
      <sphereGeometry args={[radius * 1.028, 48, 48]} />
    </mesh>
  );
}

function PlanetsCamera({
  focusId,
  reducedMotion,
}: {
  focusId: string | null;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(0, 0.35, 11.4), []);
  const targetLook = useMemo(() => new THREE.Vector3(0.2, 0.05, 0), []);
  const curLook = useRef(new THREE.Vector3(0.2, 0.05, 0));

  useFrame((_, delta) => {
    const spec = focusId ? PLANET_SPECS.find((p) => p.id === focusId) : null;
    if (spec) {
      targetPos.set(spec.x, spec.y + spec.r * 0.1, spec.z + spec.r * 3.1);
      targetLook.set(spec.x, spec.y, spec.z);
    } else {
      targetPos.set(0.25, 0.35, 11.4);
      targetLook.set(0.25, 0.05, 0);
    }

    const alpha = reducedMotion ? 1 : Math.min(1, Math.min(delta, 0.05) * 4.5);
    camera.position.lerp(targetPos, alpha);
    curLook.current.lerp(targetLook, alpha);
    camera.lookAt(curLook.current);
  });

  return null;
}

function PlanetMesh({
  spec,
  project,
  isMobile,
  isHovered,
  dimmed,
  reducedMotion,
  onHover,
  onSelect,
}: {
  spec: PlanetSpec;
  project: ProjectItem;
  isMobile: boolean;
  isHovered: boolean;
  dimmed: boolean;
  reducedMotion: boolean;
  onHover: (id: string | null) => void;
  onSelect: (p: ProjectItem) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const sphereRef = useRef<THREE.Mesh>(null);

  const { map, normalMap } = useMemo(
    () =>
      generateSeamlessPlanetTextures(
        spec.id,
        isMobile ? 1024 : 2048,
        isMobile ? 512 : 1024
      ),
    [spec.id, isMobile]
  );

  useEffect(() => {
    return () => {
      map.dispose();
      normalMap.dispose();
    };
  }, [map, normalMap]);

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    if (!reducedMotion && sphereRef.current) {
      sphereRef.current.rotation.y += d * 0.16;
    }
    if (groupRef.current) {
      const targetScale = isHovered ? 1.12 : dimmed ? 0.88 : 1.0;
      const next = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, d * 6);
      groupRef.current.scale.setScalar(next);
    }
  });

  return (
    <group
      ref={groupRef}
      position={[spec.x, spec.y, spec.z]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(spec.id);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHover(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(project);
      }}
    >
      {/* 64x64 seamless sphere with 2K equirectangular color + normal map */}
      <mesh ref={sphereRef} castShadow receiveShadow>
        <sphereGeometry args={[spec.r, 64, 64]} />
        <meshStandardMaterial
          map={map}
          normalMap={normalMap}
          normalScale={new THREE.Vector2(0.55, 0.55)}
          roughness={spec.id === 'clarity-legal-ai' ? 0.52 : 0.78}
          metalness={spec.id === 'scamshield-ai' ? 0.16 : 0.04}
          transparent={dimmed}
          opacity={dimmed ? 0.32 : 1}
        />
      </mesh>

      <AtmosphereGlow
        radius={spec.r}
        color={spec.atmoColor}
        intensity={dimmed ? 0.18 : spec.atmoIntensity}
        isShield={spec.isShield}
      />

      {spec.hasClouds && <CloudShell radius={spec.r} reducedMotion={reducedMotion} />}
      {spec.hasMoon && <OrbitingMoon radius={spec.r} reducedMotion={reducedMotion} />}
      {spec.hasLightRing && <StadiumLightRing radius={spec.r} reducedMotion={reducedMotion} />}

      {spec.hasSaffronRing && (
        <TexturedRing
          inner={spec.r * 1.28}
          outer={spec.r * 1.72}
          primary="rgba(255,159,69,0.85)"
          secondary="rgba(255,212,163,0.48)"
          opacity={dimmed ? 0.22 : 0.88}
          rotation={[Math.PI / 2.6, 0.2, -0.25]}
        />
      )}

      {spec.hasGoldRing && (
        <TexturedRing
          inner={spec.r * 1.3}
          outer={spec.r * 1.54}
          primary="rgba(234,179,8,0.88)"
          secondary="rgba(253,230,138,0.45)"
          opacity={dimmed ? 0.22 : 0.85}
          rotation={[Math.PI / 2.4, -0.15, 0.2]}
        />
      )}

      <Html
        position={[0, -spec.r - 0.36, 0]}
        center
        distanceFactor={12}
        style={{ pointerEvents: 'none' }}
      >
        <div
          className={`whitespace-nowrap rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
            dimmed
              ? 'text-slate-600'
              : isHovered
                ? 'bg-[#FF9F45] font-semibold text-[#03040A]'
                : 'bg-[#03040A]/75 text-[#F4F1EA]'
          }`}
        >
          {project.number} · {project.title}
        </div>
      </Html>
    </group>
  );
}

export function ProjectPlanetsCanvas({
  filteredIds,
  hoveredId,
  focusId,
  onHover,
  onSelect,
}: ProjectPlanetsCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [active, setActive] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      setWebglOk(
        !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
      );
    } catch {
      setWebglOk(false);
    }

    const onResize = () => setIsMobile(window.innerWidth < 1024);
    onResize();
    window.addEventListener('resize', onResize);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMq);

    const el = wrapRef.current;
    let io: IntersectionObserver | null = null;
    if (el) {
      io = new IntersectionObserver(
        ([entry]) => setActive(entry.isIntersecting && !document.hidden),
        { threshold: 0.05 }
      );
      io.observe(el);
    }

    return () => {
      window.removeEventListener('resize', onResize);
      mq.removeEventListener('change', onMq);
      io?.disconnect();
    };
  }, []);

  if (!webglOk) return null;

  return (
    <div
      ref={wrapRef}
      data-cursor="project"
      data-cursor-label="EXPLORE"
      className="relative h-[420px] w-full overflow-hidden sm:h-[520px]"
    >
      <Canvas
        frameloop={active ? 'always' : 'never'}
        shadows
        dpr={[1, 2]}
        camera={{ position: [0.25, 0.35, 11.4], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <PlanetsCamera focusId={focusId} reducedMotion={reducedMotion} />

        <ambientLight intensity={0.28} color="#a6bdf0" />
        <directionalLight
          position={[8, 4, 6]}
          intensity={2.6}
          color="#FFF4E0"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-7, -2, -4]} intensity={0.75} color="#7FB4FF" />

        {PLANET_SPECS.map((spec) => {
          const project = PROJECTS.find((p) => p.id === spec.id);
          if (!project) return null;
          return (
            <PlanetMesh
              key={spec.id}
              spec={spec}
              project={project}
              isMobile={isMobile}
              isHovered={hoveredId === spec.id}
              dimmed={!filteredIds.has(spec.id)}
              reducedMotion={reducedMotion}
              onHover={onHover}
              onSelect={onSelect}
            />
          );
        })}
      </Canvas>
    </div>
  );
}

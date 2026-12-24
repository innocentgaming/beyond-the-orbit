'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PROJECTS, type ProjectItem } from '@/data/projects';

interface ProjectPlanetsCanvasProps {
  activeId: ProjectItem['id'];
  onSelect: (project: ProjectItem) => void;
}

const SUN_DIR = new THREE.Vector3(6.5, 2.2, 2.6).normalize();

type PlanetVisualSpec = {
  id: ProjectItem['id'];
  atmoColor: string;
  atmoIntensity: number;
  hasSaffronRing?: boolean;
  hasGoldRing?: boolean;
  hasLightRing?: boolean;
  hasMoon?: boolean;
  hasClouds?: boolean;
  isShield?: boolean;
  roughness: number;
  metalness: number;
};

const VISUAL_SPECS: Record<ProjectItem['id'], PlanetVisualSpec> = {
  'medilink-care': {
    id: 'medilink-care',
    atmoColor: '#22d3ee',
    atmoIntensity: 0.9,
    hasSaffronRing: true,
    roughness: 0.72,
    metalness: 0.04,
  },
  'medistock-ai': {
    id: 'medistock-ai',
    atmoColor: '#2dd4bf',
    atmoIntensity: 0.72,
    hasMoon: true,
    roughness: 0.78,
    metalness: 0.04,
  },
  'scamshield-ai': {
    id: 'scamshield-ai',
    atmoColor: '#ef4444',
    atmoIntensity: 0.95,
    isShield: true,
    roughness: 0.68,
    metalness: 0.16,
  },
  'breathesmart-ai': {
    id: 'breathesmart-ai',
    atmoColor: '#93c5fd',
    atmoIntensity: 0.8,
    hasClouds: true,
    roughness: 0.82,
    metalness: 0.02,
  },
  ecotrack: {
    id: 'ecotrack',
    atmoColor: '#34d399',
    atmoIntensity: 0.78,
    roughness: 0.76,
    metalness: 0.03,
  },
  stadiumgpt: {
    id: 'stadiumgpt',
    atmoColor: '#a78bfa',
    atmoIntensity: 0.75,
    hasLightRing: true,
    roughness: 0.78,
    metalness: 0.06,
  },
  'clarity-legal-ai': {
    id: 'clarity-legal-ai',
    atmoColor: '#fde68a',
    atmoIntensity: 0.65,
    hasGoldRing: true,
    roughness: 0.5,
    metalness: 0.08,
  },
};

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

function fbm3D(x: number, y: number, z: number, seed: number, octaves = 5): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * noise3D(x * freq, y * freq, z * freq, seed + i * 17.3);
    freq *= 2.05;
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
  grad.addColorStop(0.1, primary);
  grad.addColorStop(0.32, secondary);
  grad.addColorStop(0.45, 'rgba(255,255,255,0.06)');
  grad.addColorStop(0.55, primary);
  grad.addColorStop(0.78, secondary);
  grad.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, 32);

  for (let i = 0; i < 64; i++) {
    const x = (i / 64) * size;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.28)';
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
  const sw = width >= 2048 ? 512 : 256;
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
      const u = x / sw;
      const lon = u * Math.PI * 2;
      const sx = cosLat * Math.cos(lon);
      const sz = cosLat * Math.sin(lon);

      const n = fbm3D(sx * 2.15, sy * 2.15, sz * 2.15, seed, 5);
      const n2 = fbm3D(sx * 5.2, sy * 5.2, sz * 5.2, seed + 53, 4);
      let rgb: [number, number, number] = [30, 80, 120];
      let h = n;

      if (id === 'medilink-care') {
        rgb =
          n > 0.53
            ? mixRGB([26, 114, 122], [232, 238, 230], (n - 0.53) * 2.3)
            : mixRGB([4, 34, 56], [22, 168, 178], n / 0.53);
        h = n > 0.53 ? 0.55 + (n - 0.53) * 1.3 : 0.22;
      } else if (id === 'medistock-ai') {
        rgb =
          n > 0.51
            ? mixRGB([20, 126, 108], [134, 218, 184], (n - 0.51) * 2.2)
            : mixRGB([6, 38, 70], [26, 124, 156], n / 0.51);
      } else if (id === 'scamshield-ai') {
        rgb = mixRGB([42, 8, 12], [186, 48, 50], Math.min(1, n * 0.78 + n2 * 0.44));
        h = n * 0.7 + n2 * 0.3;
      } else if (id === 'breathesmart-ai') {
        rgb = mixRGB([104, 166, 230], [238, 246, 255], n * 0.8 + n2 * 0.2);
        h = 0.28 + n * 0.32;
      } else if (id === 'ecotrack') {
        rgb =
          n > 0.47
            ? mixRGB([20, 116, 66], [130, 218, 130], (n - 0.47) * 2.15)
            : mixRGB([6, 44, 78], [24, 104, 148], n / 0.47);
        h = n > 0.47 ? 0.6 + (n - 0.47) : 0.18;
      } else if (id === 'stadiumgpt') {
        const band = 0.5 + 0.5 * Math.sin((sy * 7.2 + n * 1.9) * Math.PI);
        rgb = mixRGB([32, 30, 84], [232, 174, 114], band * 0.72 + n2 * 0.28);
        h = band * 0.48;
      } else {
        const vein = Math.abs(Math.sin((sx * 2.9 + sy * 2.2 + sz * 2.5 + n * 3.8) * Math.PI));
        const isVein = vein < 0.14 ? 1 - vein / 0.14 : 0;
        rgb = mixRGB([240, 236, 226], [190, 158, 102], isVein * 0.78 + n2 * 0.14);
        h = 0.5 - isVein * 0.24;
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

  const tmpNormal = document.createElement('canvas');
  tmpNormal.width = sw;
  tmpNormal.height = sh;
  const tnCtx = tmpNormal.getContext('2d')!;
  const tnImg = tnCtx.createImageData(sw, sh);
  const strength = 3.0;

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

function FineStars({ count }: { count: number }) {
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 38;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 24;
      arr[i * 3 + 2] = -6 - Math.random() * 14;
    }
    return arr;
  }, [count]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#cbd5e1" size={0.045} transparent opacity={0.62} depthWrite={false} />
    </points>
  );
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
            float fresnel = pow(max(0.0, 1.0 - max(0.0, dot(vNormal, vView))), ${isShield ? '2.2' : '3.0'});
            float lit = 0.14 + 0.86 * smoothstep(-0.25, 0.78, dot(vNormal, uSunDir));
            gl_FragColor = vec4(uColor, fresnel * uIntensity * lit);
          }
        `,
      }),
    [color, intensity, isShield]
  );

  useEffect(() => () => mat.dispose(), [mat]);

  return (
    <mesh material={mat}>
      <sphereGeometry args={[radius * (isShield ? 1.11 : 1.075), 64, 64]} />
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
    const g = new THREE.RingGeometry(inner, outer, 128);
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
        roughness={0.72}
        metalness={0.14}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function StadiumLightRing({ radius, reducedMotion }: { radius: number; reducedMotion: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const count = 80;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = radius * 1.44;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = i % 2 === 0 ? 0.03 : -0.03;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, [radius]);

  useFrame((_, delta) => {
    if (!reducedMotion && ref.current) {
      ref.current.rotation.y += Math.min(delta, 0.05) * 0.22;
    }
  });

  return (
    <points ref={ref} rotation={[0.32, 0, -0.18]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={80} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#FF9F45" size={0.08} transparent opacity={0.95} depthWrite={false} />
    </points>
  );
}

function OrbitingMoon({ radius, reducedMotion }: { radius: number; reducedMotion: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!reducedMotion && ref.current) {
      ref.current.rotation.y += Math.min(delta, 0.05) * 0.35;
    }
  });
  return (
    <group ref={ref} rotation={[0.2, 0.6, 0.08]}>
      <mesh position={[radius * 1.45, 0.25, 0]}>
        <sphereGeometry args={[radius * 0.16, 36, 36]} />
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
            float swirl = 0.5 + 0.5 * sin(vPos.x * 5.2 + uTime * 0.32 + cos(vPos.z * 4.8) * 1.3 + sin(vPos.y * 4.2));
            float a = smoothstep(0.55, 0.92, swirl) * 0.36;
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
    if (ref.current) ref.current.rotation.y += Math.min(delta, 0.05) * 0.09;
  });
  return (
    <mesh ref={ref} material={mat}>
      <sphereGeometry args={[radius * 1.028, 64, 64]} />
    </mesh>
  );
}

// Each planet sits at X = index * 9.5; camera glides smoothly across in ~1s
const PLANET_SPACING = 9.5;

function GlideCamera({
  activeIndex,
  isMobile,
  reducedMotion,
}: {
  activeIndex: number;
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const desired = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);
  const currentLook = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((_, delta) => {
    const px = activeIndex * PLANET_SPACING;
    // Desktop: push planet slightly right so it's partly cropped on the edge
    const offsetX = isMobile ? 0 : -0.45;
    const camZ = isMobile ? 6.9 : 5.4;

    desired.set(px + offsetX, isMobile ? -0.15 : 0.05, camZ);
    lookTarget.set(px + offsetX * 0.35, 0, 0);

    const k = reducedMotion ? 1 : Math.min(1, Math.min(delta, 0.05) * 3.4);
    camera.position.lerp(desired, k);
    currentLook.current.lerp(lookTarget, k);
    camera.lookAt(currentLook.current);
  });

  return null;
}

function HeroPlanet({
  project,
  index,
  isMobile,
  reducedMotion,
  onSelect,
}: {
  project: ProjectItem;
  index: number;
  isMobile: boolean;
  reducedMotion: boolean;
  onSelect: (p: ProjectItem) => void;
}) {
  const sphereRef = useRef<THREE.Mesh>(null);
  const spec = VISUAL_SPECS[project.id];
  const radius = project.id === 'medilink-care' ? 2.45 : 2.3;

  const { map, normalMap } = useMemo(
    () =>
      generateSeamlessPlanetTextures(
        project.id,
        isMobile ? 1024 : 2048,
        isMobile ? 512 : 1024
      ),
    [project.id, isMobile]
  );

  useEffect(() => {
    return () => {
      map.dispose();
      normalMap.dispose();
    };
  }, [map, normalMap]);

  useFrame((_, delta) => {
    if (!reducedMotion && sphereRef.current) {
      sphereRef.current.rotation.y += Math.min(delta, 0.05) * 0.085;
    }
  });

  return (
    <group
      position={[index * PLANET_SPACING, 0, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(project);
      }}
    >
      <mesh ref={sphereRef} castShadow receiveShadow>
        <sphereGeometry args={[radius, 72, 72]} />
        <meshStandardMaterial
          map={map}
          normalMap={normalMap}
          normalScale={new THREE.Vector2(0.65, 0.65)}
          roughness={spec.roughness}
          metalness={spec.metalness}
        />
      </mesh>

      <AtmosphereGlow
        radius={radius}
        color={spec.atmoColor}
        intensity={spec.atmoIntensity}
        isShield={spec.isShield}
      />

      {spec.hasClouds && <CloudShell radius={radius} reducedMotion={reducedMotion} />}
      {spec.hasMoon && <OrbitingMoon radius={radius} reducedMotion={reducedMotion} />}
      {spec.hasLightRing && <StadiumLightRing radius={radius} reducedMotion={reducedMotion} />}

      {spec.hasSaffronRing && (
        <TexturedRing
          inner={radius * 1.24}
          outer={radius * 1.68}
          primary="rgba(255,159,69,0.92)"
          secondary="rgba(255,212,163,0.52)"
          opacity={0.94}
          rotation={[Math.PI / 2.55, 0.22, -0.22]}
        />
      )}

      {spec.hasGoldRing && (
        <TexturedRing
          inner={radius * 1.28}
          outer={radius * 1.54}
          primary="rgba(234,179,8,0.9)"
          secondary="rgba(253,230,138,0.46)"
          opacity={0.88}
          rotation={[Math.PI / 2.42, -0.15, 0.2]}
        />
      )}
    </group>
  );
}

export function ProjectPlanetsCanvas({
  activeId,
  onSelect,
}: ProjectPlanetsCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [active, setActive] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  const activeIndex = Math.max(
    0,
    PROJECTS.findIndex((p) => p.id === activeId)
  );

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
      data-cursor-label="APPROACH"
      className="h-full w-full"
    >
      <Canvas
        frameloop={active ? 'always' : 'never'}
        shadows
        dpr={[1, 2]}
        camera={{ position: [-0.45, 0.05, 5.4], fov: 44 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <GlideCamera activeIndex={activeIndex} isMobile={isMobile} reducedMotion={reducedMotion} />

        {/* Strong side sunlight + deep dark night side */}
        <ambientLight intensity={0.08} color="#7FB4FF" />
        <directionalLight
          position={[20, 4, 5]}
          intensity={3.1}
          color="#FFF2DC"
          castShadow
        />
        <directionalLight position={[-12, -2, -5]} intensity={0.28} color="#3b82f6" />

        <FineStars count={isMobile ? 220 : 480} />

        {PROJECTS.map((project, idx) => (
          <HeroPlanet
            key={project.id}
            project={project}
            index={idx}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            onSelect={onSelect}
          />
        ))}
      </Canvas>
    </div>
  );
}

'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PROJECTS, type ProjectItem } from '@/data/projects';

interface ProjectPlanetsCanvasProps {
  filteredIds: Set<string>;
  hoveredId: string | null;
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

const PLANET_SPECS: PlanetSpec[] = [
  { id: 'medilink-care', x: -4.2, y: -0.15, z: 0.4, r: 0.92, atmoColor: '#22d3ee', atmoIntensity: 0.8, hasSaffronRing: true },
  { id: 'medistock-ai', x: -2.45, y: 0.65, z: -0.25, r: 0.58, atmoColor: '#2dd4bf', atmoIntensity: 0.62, hasMoon: true },
  { id: 'scamshield-ai', x: -1.0, y: -0.45, z: 0.15, r: 0.52, atmoColor: '#f87171', atmoIntensity: 0.85, isShield: true },
  { id: 'breathesmart-ai', x: 0.45, y: 0.62, z: -0.2, r: 0.5, atmoColor: '#93c5fd', atmoIntensity: 0.72, hasClouds: true },
  { id: 'ecotrack', x: 1.85, y: -0.35, z: 0.1, r: 0.54, atmoColor: '#34d399', atmoIntensity: 0.68 },
  { id: 'stadiumgpt', x: 3.25, y: 0.58, z: -0.35, r: 0.58, atmoColor: '#a78bfa', atmoIntensity: 0.7, hasLightRing: true },
  { id: 'clarity-legal-ai', x: 4.65, y: -0.2, z: 0.05, r: 0.53, atmoColor: '#fde68a', atmoIntensity: 0.55, hasGoldRing: true },
];

function hash2D(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2D(xi, yi, seed);
  const b = hash2D(xi + 1, yi, seed);
  const c = hash2D(xi, yi + 1, seed);
  const d = hash2D(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number, seed: number, octaves = 4): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * smoothNoise(x * freq, y * freq, seed + i * 19.3);
    freq *= 2.02;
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

function generatePlanetTextures(id: ProjectItem['id'], width: number, height: number) {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d');

  if (!cCtx || !bCtx) {
    return { map: null, bumpMap: null };
  }

  const cData = cCtx.createImageData(width, height);
  const bData = bCtx.createImageData(width, height);
  const seed = id.length * 13 + id.charCodeAt(0) * 7;

  // Sample on a lower-resolution grid & upscale smoothly for instant startup
  const sw = Math.min(width, width >= 1024 ? 256 : 160);
  const sh = Math.min(height, height >= 512 ? 128 : 80);
  const tmpColor = document.createElement('canvas');
  tmpColor.width = sw;
  tmpColor.height = sh;
  const tcCtx = tmpColor.getContext('2d')!;
  const tcImg = tcCtx.createImageData(sw, sh);

  const tmpBump = document.createElement('canvas');
  tmpBump.width = sw;
  tmpBump.height = sh;
  const tbCtx = tmpBump.getContext('2d')!;
  const tbImg = tbCtx.createImageData(sw, sh);

  for (let y = 0; y < sh; y++) {
    const v = y / sh;
    for (let x = 0; x < sw; x++) {
      const u = x / sw;
      const n = fbm(u * 6.5, v * 3.5, seed, 4);
      const n2 = fbm(u * 11, v * 6, seed + 41, 3);
      let rgb: [number, number, number] = [30, 80, 120];
      let bump = n;

      if (id === 'medilink-care') {
        // Teal oceans + crisp coastal land + soft saffron polar tint
        rgb = n > 0.56 ? mixRGB([26, 98, 108], [218, 224, 212], (n - 0.56) * 2.4) : mixRGB([7, 46, 68], [20, 148, 160], n / 0.56);
        bump = n > 0.56 ? 0.5 + (n - 0.56) * 1.1 : 0.25;
      } else if (id === 'medistock-ai') {
        // Green-blue ocean/continent world
        rgb = n > 0.52 ? mixRGB([24, 118, 102], [116, 198, 168], (n - 0.52) * 2.2) : mixRGB([8, 42, 74], [24, 112, 142], n / 0.52);
      } else if (id === 'scamshield-ai') {
        // Dark red volcanic/iron world
        rgb = mixRGB([46, 10, 14], [156, 38, 42], Math.min(1, n * 0.8 + n2 * 0.45));
        bump = n * 0.7 + n2 * 0.3;
      } else if (id === 'breathesmart-ai') {
        // Pale serene blue atmospheric world
        rgb = mixRGB([112, 168, 224], [228, 240, 255], n * 0.85 + n2 * 0.15);
        bump = 0.3 + n * 0.35;
      } else if (id === 'ecotrack') {
        // Lush green continents over deep ocean
        rgb = n > 0.47 ? mixRGB([22, 106, 62], [112, 198, 118], (n - 0.47) * 2.1) : mixRGB([8, 44, 72], [22, 92, 134], n / 0.47);
        bump = n > 0.47 ? 0.6 + (n - 0.47) : 0.22;
      } else if (id === 'stadiumgpt') {
        // Banded gas giant (deep indigo, slate blue, warm amber stripes)
        const band = 0.5 + 0.5 * Math.sin((v * 14 + n * 2.4) * Math.PI);
        rgb = mixRGB([36, 34, 82], [218, 162, 108], band * 0.7 + n2 * 0.3);
        bump = band * 0.5;
      } else {
        // Clarity Legal AI — ivory marble with fine gold-grey veins
        const vein = Math.abs(Math.sin((u * 5 + v * 3 + n * 4.2) * Math.PI));
        const isVein = vein < 0.12 ? 1 - vein / 0.12 : 0;
        rgb = mixRGB([236, 232, 222], [176, 152, 108], isVein * 0.75 + n2 * 0.12);
        bump = 0.5 - isVein * 0.2;
      }

      const idx = (y * sw + x) * 4;
      tcImg.data[idx] = rgb[0];
      tcImg.data[idx + 1] = rgb[1];
      tcImg.data[idx + 2] = rgb[2];
      tcImg.data[idx + 3] = 255;

      const bv = Math.round(Math.max(0, Math.min(1, bump)) * 255);
      tbImg.data[idx] = bv;
      tbImg.data[idx + 1] = bv;
      tbImg.data[idx + 2] = bv;
      tbImg.data[idx + 3] = 255;
    }
  }

  tcCtx.putImageData(tcImg, 0, 0);
  tbCtx.putImageData(tbImg, 0, 0);

  cCtx.drawImage(tmpColor, 0, 0, width, height);
  bCtx.drawImage(tmpBump, 0, 0, width, height);
  void cData;
  void bData;

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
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
            float fresnel = pow(max(0.0, 1.0 - max(0.0, dot(vNormal, vView))), ${isShield ? '2.4' : '3.4'});
            float lit = 0.25 + 0.75 * smoothstep(-0.3, 0.8, dot(vNormal, uSunDir));
            gl_FragColor = vec4(uColor, fresnel * uIntensity * lit);
          }
        `,
      }),
    [color, intensity, isShield]
  );

  useEffect(() => () => mat.dispose(), [mat]);

  return (
    <mesh material={mat}>
      <sphereGeometry args={[radius * (isShield ? 1.12 : 1.07), 32, 32]} />
    </mesh>
  );
}

function StadiumLightRing({ radius, reducedMotion }: { radius: number; reducedMotion: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const count = 48;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = radius * 1.48;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = (i % 2 === 0 ? 0.02 : -0.02);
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
        <bufferAttribute attach="attributes-position" count={48} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#FF9F45" size={0.055} transparent opacity={0.95} depthWrite={false} />
    </points>
  );
}

function OrbitingMoon({ radius, reducedMotion }: { radius: number; reducedMotion: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!reducedMotion && ref.current) {
      ref.current.rotation.y += Math.min(delta, 0.05) * 0.45;
    }
  });
  return (
    <group ref={ref} rotation={[0.25, 0.8, 0.1]}>
      <mesh position={[radius * 1.55, 0.12, 0]}>
        <sphereGeometry args={[radius * 0.22, 20, 20]} />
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
          float h(vec3 p){ return fract(sin(dot(p, vec3(12.9,78.2,37.7)))*43758.5453); }
          void main() {
            float swirl = 0.5 + 0.5 * sin(vPos.x * 7.0 + uTime * 0.35 + sin(vPos.y * 5.0));
            float a = smoothstep(0.55, 0.92, swirl) * 0.34;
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
      <sphereGeometry args={[radius * 1.028, 32, 32]} />
    </mesh>
  );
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

  const { map, bumpMap } = useMemo(
    () =>
      generatePlanetTextures(
        spec.id,
        isMobile ? 1024 : 2048,
        isMobile ? 512 : 1024
      ),
    [spec.id, isMobile]
  );

  useEffect(() => {
    return () => {
      map?.dispose();
      bumpMap?.dispose();
    };
  }, [map, bumpMap]);

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    if (!reducedMotion && sphereRef.current) {
      sphereRef.current.rotation.y += d * 0.18;
    }
    if (groupRef.current) {
      const targetScale = isHovered ? 1.14 : dimmed ? 0.88 : 1.0;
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
      <mesh ref={sphereRef}>
        <sphereGeometry args={[spec.r, 40, 40]} />
        <meshStandardMaterial
          map={map ?? undefined}
          bumpMap={bumpMap ?? undefined}
          bumpScale={0.04}
          roughness={spec.id === 'clarity-legal-ai' ? 0.55 : 0.82}
          metalness={spec.id === 'scamshield-ai' ? 0.18 : 0.04}
          transparent={dimmed}
          opacity={dimmed ? 0.35 : 1}
        />
      </mesh>

      <AtmosphereGlow
        radius={spec.r}
        color={spec.atmoColor}
        intensity={dimmed ? 0.2 : spec.atmoIntensity}
        isShield={spec.isShield}
      />

      {spec.hasClouds && <CloudShell radius={spec.r} reducedMotion={reducedMotion} />}
      {spec.hasMoon && <OrbitingMoon radius={spec.r} reducedMotion={reducedMotion} />}
      {spec.hasLightRing && <StadiumLightRing radius={spec.r} reducedMotion={reducedMotion} />}

      {spec.hasSaffronRing && (
        <mesh rotation={[Math.PI / 2.6, 0.2, -0.25]}>
          <ringGeometry args={[spec.r * 1.28, spec.r * 1.62, 64]} />
          <meshBasicMaterial
            color="#FF9F45"
            transparent
            opacity={dimmed ? 0.22 : 0.72}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {spec.hasGoldRing && (
        <mesh rotation={[Math.PI / 2.4, -0.15, 0.2]}>
          <ringGeometry args={[spec.r * 1.32, spec.r * 1.44, 64]} />
          <meshBasicMaterial
            color="#eab308"
            transparent
            opacity={dimmed ? 0.22 : 0.8}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

export function ProjectPlanetsCanvas({
  filteredIds,
  hoveredId,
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
      setWebglOk(!!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))));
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
      className="relative h-[300px] w-full overflow-hidden rounded-3xl border border-white/[0.08] bg-[#04060E] sm:h-[360px]"
    >
      <Canvas
        frameloop={active ? 'always' : 'never'}
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0.25, 8.6], fov: 36 }}
        gl={{ antialias: !isMobile, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.22} color="#9bb5e8" />
        <directionalLight position={[8, 4, 6]} intensity={2.4} color="#FFF4E0" />
        <directionalLight position={[-6, -2, -4]} intensity={0.65} color="#7FB4FF" />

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

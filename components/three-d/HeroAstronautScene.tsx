'use client';

import React, {
  Component,
  ErrorInfo,
  ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { SpaceEnvironment } from './SpaceEnvironment';

const MODEL_URL = '/assets/models/nasa-emu.glb';
const FABRIC_NORMAL_URL = '/assets/textures/eva-fabric-normal.png';
const BASIS_PATH = '/basis/';
const DRACO_PATH = '/draco/gltf/';

const TARGET_HEIGHT_DESKTOP = 2.02;
const TARGET_HEIGHT_COMPACT = 1.76;
const TARGET_HEIGHT_MOBILE = 1.48;

// nasa-emu.glb faces -Z after node +90° X rotation
const BASE_ROT_Y_DESKTOP = Math.PI - 0.38;
const BASE_ROT_Y_MOBILE = Math.PI - 0.16;

// Maximum mouse camera rotation strictly capped at 3 degrees
const MAX_MOUSE_RAD = THREE.MathUtils.degToRad(3);

function createIndianFlagTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 170;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#FF9933';
  ctx.fillRect(0, 0, 256, 57);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 57, 256, 56);
  ctx.fillStyle = '#138808';
  ctx.fillRect(0, 113, 256, 57);

  ctx.save();
  ctx.translate(128, 85);
  ctx.strokeStyle = '#000080';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 24; i++) {
    const angle = (i * Math.PI * 2) / 24;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * 19, Math.sin(angle) * 19);
    ctx.stroke();
  }
  ctx.fillStyle = '#000080';
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(20, 20, 25, 0.55)';
  ctx.lineWidth = 5;
  ctx.strokeRect(2.5, 2.5, 251, 165);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function calibrateAstronautMaterials(
  scene: THREE.Object3D,
  flagTex: THREE.CanvasTexture | null,
  fabricNormal: THREE.Texture | null
) {
  scene.traverse((child) => {
    if (!(child as THREE.Mesh).isMesh) return;
    const mesh = child as THREE.Mesh;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.frustumCulled = false;

    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const rawMat of materials) {
      if (!rawMat) continue;
      const mat = rawMat as THREE.MeshPhysicalMaterial;
      const name = mat.name || '';

      if ('transmission' in mat) mat.transmission = 0;
      if ('opacity' in mat && mat.opacity < 1) {
        mat.opacity = 1;
        mat.transparent = false;
      }

      if (name.includes('blinn1SG')) {
        // Reflective gold visor catching Earth & sunrise glow
        mat.color.set('#d9a441');
        mat.metalness = 0.96;
        mat.roughness = 0.06;
        mat.envMapIntensity = 2.35;
      } else if (name.includes('blinn3SG') || name.includes('blinn12SG')) {
        mat.metalness = 0.85;
        mat.roughness = 0.25;
        mat.envMapIntensity = 1.35;
      } else if (name.includes('blinn2SG')) {
        mat.metalness = 0.78;
        mat.roughness = 0.3;
        mat.envMapIntensity = 1.25;
      } else {
        mat.metalness = 0.03;
        mat.roughness = 0.9;
        mat.envMapIntensity = 0.45;
        if (flagTex && name.includes('lambert8SG')) {
          mat.map = flagTex;
          mat.color.set('#ffffff');
        } else if (fabricNormal && !name.includes('lambert7SG') && !name.includes('lambert9SG')) {
          // Subtle woven Beta-cloth normal map across solid suit fabric UVs
          mat.normalMap = fabricNormal;
          mat.normalScale.set(0.18, 0.18);
        }
      }
      mat.needsUpdate = true;
    }
  });
}

class CanvasErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[HeroAstronautScene] Render error:', error, info);
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function AstronautFallback({ message }: { message?: string }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#03040A]">
      <div className="relative z-10 flex flex-col items-center gap-4 px-6 text-center">
        <div className="relative h-64 w-64 overflow-hidden rounded-full border border-[#FF9F45]/30 sm:h-80 sm:w-80">
          <img
            src="/images/astronaut-concept.jpg"
            alt="Aditya Yadav — Beyond the Orbit"
            className="h-full w-full object-cover"
          />
        </div>
        {message && <p className="max-w-xs text-xs text-slate-400">{message}</p>}
      </div>
    </div>
  );
}

function CameraRig({ isMobile, reducedMotion }: { isMobile: boolean; reducedMotion: boolean }) {
  const { camera } = useThree();
  const scrollSmooth = useRef(0);

  const { posCurve, lookCurve } = useMemo(() => {
    // 6-chapter smooth camera journey:
    // 01 Hero -> 02 About (past astronaut toward Moon) -> 03 Skills (starfield)
    // 04 Projects (orbital plane) -> 05 Achievements (saffron arc) -> 06 Contact (pull back)
    const pScale = isMobile ? 0.45 : 1;
    const pos = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.12, isMobile ? 6.2 : 5.65),
      new THREE.Vector3(1.1 * pScale, 0.35, isMobile ? 6.5 : 4.95),
      new THREE.Vector3(-0.9 * pScale, 0.85, isMobile ? 7.8 : 7.2),
      new THREE.Vector3(1.25 * pScale, -0.3, isMobile ? 7.4 : 6.4),
      new THREE.Vector3(-0.65 * pScale, -0.65, isMobile ? 8.1 : 7.6),
      new THREE.Vector3(0.0, 0.05, isMobile ? 9.4 : 9.1),
    ]);
    const look = new THREE.CatmullRomCurve3([
      new THREE.Vector3(isMobile ? 0 : 0.72, isMobile ? 0.1 : -0.25, -1.6),
      new THREE.Vector3(isMobile ? 0 : 0.35, 0.25, -2.4),
      new THREE.Vector3(-0.2 * pScale, 0.35, -3.2),
      new THREE.Vector3(0.35 * pScale, -0.25, -2.2),
      new THREE.Vector3(-0.15 * pScale, -0.4, -2.5),
      new THREE.Vector3(0.0, -0.1, -1.8),
    ]);
    return { posCurve: pos, lookCurve: look };
  }, [isMobile]);

  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    const totalScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const rawT = reducedMotion ? 0 : Math.min(1, Math.max(0, window.scrollY / totalScroll));

    // Weighted smooth easing between chapters with zero scroll locking
    scrollSmooth.current = THREE.MathUtils.lerp(scrollSmooth.current, rawT, d * 2.8);
    posCurve.getPointAt(scrollSmooth.current, targetPos);
    lookCurve.getPointAt(scrollSmooth.current, targetLook);

    camera.position.lerp(targetPos, d * 3.2);
    camera.lookAt(targetLook);
  });

  // Mouse camera sway strictly capped at 3 degrees
  useFrame((state, delta) => {
    if (isMobile || reducedMotion) return;
    const d = Math.min(delta, 0.05);
    const yaw = -state.pointer.x * MAX_MOUSE_RAD;
    const pitch = state.pointer.y * MAX_MOUSE_RAD;
    camera.rotation.y += yaw * d * 0.8;
    camera.rotation.x += pitch * d * 0.8;
  });

  return null;
}

function AstronautRig({
  isMobile,
  reducedMotion,
  onLoadError,
  onProgress,
}: {
  isMobile: boolean;
  reducedMotion: boolean;
  onLoadError: (msg: string) => void;
  onProgress: (pct: number) => void;
}) {
  const { gl, size } = useThree();
  const outerRef = useRef<THREE.Group>(null);
  const [gltf, setGltf] = useState<GLTF | null>(null);
  const isCompact = !isMobile && size.width < 1280;

  useEffect(() => {
    let disposed = false;
    const flagTex = createIndianFlagTexture();
    const fabricNormal = new THREE.TextureLoader().load(FABRIC_NORMAL_URL, (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(16, 16);
      tex.needsUpdate = true;
    });

    const ktx2Loader = new KTX2Loader();
    ktx2Loader.setTranscoderPath(BASIS_PATH);
    ktx2Loader.detectSupport(gl);

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(DRACO_PATH);

    const loader = new GLTFLoader();
    loader.setKTX2Loader(ktx2Loader);
    loader.setDRACOLoader(dracoLoader);
    loader.setMeshoptDecoder(MeshoptDecoder);

    loader.load(
      MODEL_URL,
      (loaded) => {
        if (disposed) {
          flagTex?.dispose();
          fabricNormal.dispose();
          return;
        }
        calibrateAstronautMaterials(loaded.scene, flagTex, fabricNormal);
        setGltf(loaded);
        onProgress(100);
        ktx2Loader.dispose();
        dracoLoader.dispose();
      },
      (evt) => {
        if (!disposed && evt.total > 0) {
          onProgress((evt.loaded / evt.total) * 100);
        }
      },
      (err) => {
        if (disposed) return;
        flagTex?.dispose();
        fabricNormal.dispose();
        console.error(`[HeroAstronautScene] Failed to load ${MODEL_URL}:`, err);
        onLoadError('Interactive 3D view could not be loaded on this device.');
        onProgress(100);
        ktx2Loader.dispose();
        dracoLoader.dispose();
      }
    );

    return () => {
      disposed = true;
    };
  }, [gl, onLoadError, onProgress]);

  const { normalizedScale, normalizedOffset } = useMemo(() => {
    if (!gltf) return { normalizedScale: 1, normalizedOffset: [0, 0, 0] as [number, number, number] };
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const sizeVec = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(sizeVec);
    box.getCenter(center);
    const maxAxis = Math.max(sizeVec.y, sizeVec.x, sizeVec.z, 0.001);
    const targetH = isMobile
      ? TARGET_HEIGHT_MOBILE
      : isCompact
        ? TARGET_HEIGHT_COMPACT
        : TARGET_HEIGHT_DESKTOP;
    const scale = targetH / maxAxis;
    return {
      normalizedScale: scale,
      normalizedOffset: [-center.x * scale, -center.y * scale, -center.z * scale] as [number, number, number],
    };
  }, [gltf, isMobile, isCompact]);

  const baseX = isMobile ? 0.0 : isCompact ? 1.56 : 1.92;
  const baseY = isMobile ? 0.65 : 0.02;
  const baseZ = isMobile ? 0.0 : 0.4;
  const baseRotY = isMobile ? BASE_ROT_Y_MOBILE : BASE_ROT_Y_DESKTOP;

  useFrame((state, delta) => {
    if (!outerRef.current || reducedMotion) return;
    const t = state.clock.getElapsedTime();
    const d = Math.min(delta, 0.05);
    outerRef.current.rotation.y = THREE.MathUtils.lerp(
      outerRef.current.rotation.y,
      baseRotY + Math.sin(t * 0.28) * 0.08,
      d * 2.0
    );
    outerRef.current.rotation.z = THREE.MathUtils.lerp(
      outerRef.current.rotation.z,
      -0.06 + Math.sin(t * 0.24) * 0.03,
      d * 1.8
    );
  });

  if (!gltf) return null;

  return (
    <Float
      speed={reducedMotion ? 0 : 0.9}
      rotationIntensity={reducedMotion ? 0 : 0.05}
      floatIntensity={reducedMotion ? 0 : 0.2}
      floatingRange={[-0.07, 0.07]}
    >
      <group ref={outerRef} position={[baseX, baseY, baseZ]} rotation={[0.04, baseRotY, -0.06]}>
        <group position={normalizedOffset} scale={normalizedScale}>
          <primitive object={gltf.scene} />
        </group>
      </group>
    </Float>
  );
}

export function HeroAstronautScene({
  onLoadProgress,
}: {
  onLoadProgress?: (pct: number) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const progressMap = useRef({ astronaut: 0, earth: 0, moon: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [active, setActive] = useState(true);

  const reportProgress = useCallback(
    (key: 'astronaut' | 'earth' | 'moon', pct: number) => {
      progressMap.current[key] = pct;
      const avg =
        progressMap.current.astronaut * 0.4 +
        progressMap.current.earth * 0.45 +
        progressMap.current.moon * 0.15;
      onLoadProgress?.(avg);
    },
    [onLoadProgress]
  );

  const astronautProgress = useCallback(
    (pct: number) => reportProgress('astronaut', pct),
    [reportProgress]
  );

  useEffect(() => {
    try {
      const testCanvas = document.createElement('canvas');
      setWebglAvailable(
        !!(
          window.WebGLRenderingContext &&
          (testCanvas.getContext('webgl2') || testCanvas.getContext('webgl'))
        )
      );
    } catch {
      setWebglAvailable(false);
    }

    const onResize = () => setIsMobile(window.innerWidth < 1024);
    onResize();
    window.addEventListener('resize', onResize);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMq);

    // Pause rendering only when the browser tab is hidden so the 3D journey
    // stays alive continuously across all 6 chapters.
    const syncActive = () => setActive(!document.hidden);
    syncActive();
    document.addEventListener('visibilitychange', syncActive);

    return () => {
      window.removeEventListener('resize', onResize);
      mq.removeEventListener('change', onMq);
      document.removeEventListener('visibilitychange', syncActive);
    };
  }, []);

  if (!webglAvailable || loadError) {
    return <AstronautFallback message={loadError ?? undefined} />;
  }

  return (
    <CanvasErrorBoundary fallback={<AstronautFallback />}>
      <div ref={wrapRef} className="relative h-full w-full select-none bg-[#03040A]">
        <Canvas
          frameloop={active ? 'always' : 'never'}
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0.12, isMobile ? 6.2 : 5.65], fov: isMobile ? 42 : 35 }}
          gl={{
            antialias: !isMobile,
            alpha: false,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 0.98,
          }}
          onCreated={({ gl, scene }) => {
            scene.background = new THREE.Color('#03040A');
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setLoadError('WebGL context lost — showing fallback preview.');
            });
          }}
          className="h-full w-full"
        >
          <CameraRig isMobile={isMobile} reducedMotion={reducedMotion} />

          <Suspense fallback={null}>
            <CanvasErrorBoundary fallback={null}>
              <Environment resolution={128} frames={1}>
                <Lightformer form="ring" intensity={1.4} color="#7FB4FF" position={[-4, -2, 3]} scale={8} />
                <Lightformer form="circle" intensity={2.4} color="#FF9F45" position={[4, 0, -6]} scale={5} />
                <Lightformer form="circle" intensity={1.8} color="#F4F1EA" position={[3, 5, 5]} scale={4} />
              </Environment>
            </CanvasErrorBoundary>

            {/* Restrained ambient + warm sunrise key + cool Earthshine rim */}
            <ambientLight intensity={0.2} color="#9bb5e8" />
            <hemisphereLight args={['#7FB4FF', '#120a05', 0.35]} />
            <directionalLight position={[6, 1.5, -5]} intensity={2.8} color="#FFD2A1" />
            <directionalLight position={[-3.5, 1.6, 5.5]} intensity={0.75} color="#dbeafe" />
            <directionalLight position={[0.4, -5.2, 2.0]} intensity={1.4} color="#7FB4FF" />

            <SpaceEnvironment
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              onAssetProgress={(asset, pct) => reportProgress(asset, pct)}
            />
          </Suspense>

          <CanvasErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <AstronautRig
                isMobile={isMobile}
                reducedMotion={reducedMotion}
                onLoadError={setLoadError}
                onProgress={astronautProgress}
              />
            </Suspense>
          </CanvasErrorBoundary>
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}

'use client';

import React, {
  Component,
  ErrorInfo,
  ReactNode,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Html, Lightformer, useAnimations } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { SpaceEnvironment } from './SpaceEnvironment';

// Modular hero astronaut asset — swap this URL to replace the astronaut cleanly
const MODEL_URL = '/assets/models/nasa-emu.glb';
const BASIS_PATH = '/basis/';
const DRACO_PATH = '/draco/gltf/';
// Generous viewport margin so complete helmet-to-boots silhouette sits cleanly inside frame
const TARGET_HEIGHT_DESKTOP = 2.05;
const TARGET_HEIGHT_COMPACT = 1.78;
const TARGET_HEIGHT_MOBILE = 1.55;

/**
 * Calibrates NASA EMU materials exported from Maya/Blender:
 * - Resets spurious KHR_materials_transmission=1 on opaque Beta-cloth suit parts
 * - Turns helmet visor into a mirror-like NASA gold reflective visor
 * - Distinguishes brushed metallic rings/hardware from matte EVA fabric
 */
function calibrateAstronautMaterials(scene: THREE.Object3D) {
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

      // Clear spurious transmission=1 from Maya-to-glTF export
      if ('transmission' in mat) {
        mat.transmission = 0;
      }
      if ('opacity' in mat && mat.opacity < 1) {
        mat.opacity = 1;
        mat.transparent = false;
      }

      if (name.includes('blinn1SG')) {
        // Primary gold reflective helmet visor
        mat.color.set('#d9a441');
        mat.metalness = 0.96;
        mat.roughness = 0.07;
        mat.envMapIntensity = 2.2;
        if ('ior' in mat) mat.ior = 1.5;
      } else if (name.includes('blinn3SG') || name.includes('blinn12SG')) {
        // Gold/copper anodized trim & hardware
        mat.metalness = 0.86;
        mat.roughness = 0.24;
        mat.envMapIntensity = 1.35;
      } else if (name.includes('blinn2SG')) {
        // Brushed aluminum neck/wrist bearing rings
        mat.metalness = 0.78;
        mat.roughness = 0.3;
        mat.envMapIntensity = 1.25;
      } else {
        // Matte white Beta-cloth EVA fabric with realistic shadow definition (no blown-out whites)
        mat.metalness = 0.03;
        mat.roughness = 0.9;
        mat.envMapIntensity = 0.45;
      }
      mat.needsUpdate = true;
    }
  });
}

// ---------------------------------------------------------------------------
// Error Boundary
// ---------------------------------------------------------------------------
interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}
interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[HeroAstronautScene] Render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// ---------------------------------------------------------------------------
// Graceful Fallback
// ---------------------------------------------------------------------------
function AstronautFallback({ message }: { message?: string }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-orbit-bg">
      <div className="absolute h-72 w-72 rounded-full bg-orbit-blue/15 blur-[100px]" />
      <div className="absolute h-64 w-64 translate-x-10 translate-y-8 rounded-full bg-orbit-violet/15 blur-[100px]" />
      <div className="relative z-10 flex flex-col items-center gap-4 px-6 text-center">
        <div className="relative h-64 w-64 overflow-hidden rounded-full border border-orbit-blue/25 shadow-[0_0_60px_rgba(72,198,255,0.16)] sm:h-80 sm:w-80">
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

// ---------------------------------------------------------------------------
// Subtle Loading Indicator
// ---------------------------------------------------------------------------
function SpaceLoader({ progress }: { progress: number }) {
  return (
    <Html center>
      <div className="flex select-none flex-col items-center gap-3 whitespace-nowrap rounded-2xl border border-white/10 bg-orbit-navy/80 px-5 py-3.5 backdrop-blur-md">
        <div className="relative h-7 w-7">
          <div className="absolute inset-0 animate-spin rounded-full border-[1.5px] border-orbit-blue/20 border-t-orbit-blue" />
          <div
            className="absolute inset-1.5 animate-spin rounded-full border-[1.5px] border-orbit-violet/20 border-b-orbit-violet"
            style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}
          />
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-slate-300">
          Entering Orbit {progress > 0 ? `${Math.round(progress)}%` : ''}
        </span>
      </div>
    </Html>
  );
}

// ---------------------------------------------------------------------------
// Subtle Smooth Camera Parallax & Breathing Rig
// ---------------------------------------------------------------------------
function CameraRig({ isMobile, reducedMotion }: { isMobile: boolean; reducedMotion: boolean }) {
  const { camera } = useThree();
  const targetZ = isMobile ? 6.2 : 5.65;

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const px = !isMobile && !reducedMotion ? state.pointer.x * 0.24 : 0;
    const py = !isMobile && !reducedMotion ? state.pointer.y * 0.12 : 0;
    const driftX = !reducedMotion ? Math.sin(t * 0.22) * 0.06 : 0;
    const driftY = !reducedMotion ? Math.cos(t * 0.18) * 0.04 : 0;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, px + driftX, d * 1.6);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.1 + py + driftY, d * 1.6);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, d * 1.8);
    camera.lookAt(isMobile ? 0 : 0.65, isMobile ? 0.12 : -0.04, -1.2);
  });

  return null;
}

// ---------------------------------------------------------------------------
// Astronaut Rig — Preserves original KTX2/Meshopt materials & idle motion
// ---------------------------------------------------------------------------
interface AstronautRigProps {
  isMobile: boolean;
  reducedMotion: boolean;
  onLoadError: (msg: string) => void;
}

// Right-side foreground placement (center-right) with front three-quarter orientation
// nasa-emu.glb faces -Z in local space after node +90° X rotation;
// Math.PI turns the visor & chest DCM toward the camera, -0.38 angles slightly left toward Earth & title.
const BASE_ROT_Y_DESKTOP = Math.PI - 0.38;
const BASE_ROT_Y_MOBILE = Math.PI - 0.16;

function AstronautRig({ isMobile, reducedMotion, onLoadError }: AstronautRigProps) {
  const { gl, size } = useThree();
  const outerRef = useRef<THREE.Group>(null);
  const [gltf, setGltf] = useState<GLTF | null>(null);
  const [progress, setProgress] = useState(0);

  const isCompactDesktop = !isMobile && size.width < 1280;

  useEffect(() => {
    let disposed = false;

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
        if (disposed) return;

        // Calibrate materials (handles NASA EMU transmission fix + gold visor reflections)
        calibrateAstronautMaterials(loaded.scene);

        setGltf(loaded);
        setProgress(100);
      },
      (evt) => {
        if (disposed) return;
        if (evt.total > 0) {
          setProgress((evt.loaded / evt.total) * 100);
        }
      },
      (err) => {
        if (disposed) return;
        console.error(`[HeroAstronautScene] Failed to load ${MODEL_URL}:`, err);
        onLoadError('Interactive 3D view could not be loaded on this device.');
      }
    );

    return () => {
      disposed = true;
      ktx2Loader.dispose();
      dracoLoader.dispose();
    };
  }, [gl, onLoadError]);

  // Normalized scale & offset so full helmet and boots remain inside viewport
  const { normalizedScale, normalizedOffset } = useMemo(() => {
    if (!gltf) {
      return {
        normalizedScale: 1,
        normalizedOffset: [0, 0, 0] as [number, number, number],
      };
    }
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxAxis = Math.max(size.y, size.x, size.z, 0.001);
    const targetH = isMobile
      ? TARGET_HEIGHT_MOBILE
      : isCompactDesktop
        ? TARGET_HEIGHT_COMPACT
        : TARGET_HEIGHT_DESKTOP;
    const scale = targetH / maxAxis;

    return {
      normalizedScale: scale,
      normalizedOffset: [
        -center.x * scale,
        -center.y * scale,
        -center.z * scale,
      ] as [number, number, number],
    };
  }, [gltf, isMobile, isCompactDesktop]);

  // Play embedded idle clip automatically (clean, zero dev UI)
  const animations = useMemo(() => gltf?.animations ?? [], [gltf]);
  const { actions } = useAnimations(animations, gltf?.scene);

  useEffect(() => {
    if (!actions || !gltf) return;
    const clipNames = Object.keys(actions);
    if (clipNames.length === 0) return;
    const preferred = actions.idle ? 'idle' : clipNames[0];
    const action = actions[preferred];
    if (!action) return;

    action.reset().fadeIn(0.6).play();
    action.timeScale = reducedMotion ? 0.2 : 0.78;

    return () => {
      action.fadeOut(0.35);
    };
  }, [actions, gltf, reducedMotion]);

  // Center-right foreground placement with clear margin under header & subtle zero-gravity float
  const baseX = isMobile ? 0.0 : isCompactDesktop ? 1.58 : 1.85;
  const baseY = isMobile ? 0.72 : -0.1;
  const baseZ = isMobile ? 0.0 : 0.35;
  const baseRotY = isMobile ? BASE_ROT_Y_MOBILE : BASE_ROT_Y_DESKTOP;

  useFrame((state, delta) => {
    if (!outerRef.current) return;
    const t = state.clock.getElapsedTime();
    const d = Math.min(delta, 0.05);

    const mouseY = !isMobile && !reducedMotion ? state.pointer.x * 0.2 : 0;
    const mouseX = !isMobile && !reducedMotion ? -state.pointer.y * 0.08 : 0;

    const swayY = reducedMotion ? 0 : Math.sin(t * 0.28) * 0.085;
    const swayX = reducedMotion ? 0 : Math.cos(t * 0.22) * 0.03;
    const driftZ = reducedMotion ? 0 : Math.sin(t * 0.24) * 0.035;

    outerRef.current.rotation.y = THREE.MathUtils.lerp(
      outerRef.current.rotation.y,
      baseRotY + mouseY + swayY,
      d * 2.2
    );
    outerRef.current.rotation.x = THREE.MathUtils.lerp(
      outerRef.current.rotation.x,
      0.04 + mouseX + swayX,
      d * 2.2
    );
    outerRef.current.rotation.z = THREE.MathUtils.lerp(
      outerRef.current.rotation.z,
      -0.06 + driftZ,
      d * 1.8
    );
    outerRef.current.position.x = THREE.MathUtils.lerp(
      outerRef.current.position.x,
      baseX + (!isMobile && !reducedMotion ? state.pointer.x * 0.07 : 0),
      d * 1.8
    );
    outerRef.current.position.y = THREE.MathUtils.lerp(
      outerRef.current.position.y,
      baseY,
      d * 1.8
    );
  });

  if (!gltf) {
    return <SpaceLoader progress={progress} />;
  }

  return (
    <Float
      speed={reducedMotion ? 0 : 0.95}
      rotationIntensity={reducedMotion ? 0 : 0.05}
      floatIntensity={reducedMotion ? 0 : 0.22}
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

// ---------------------------------------------------------------------------
// Cinematic Lighting & Space Environment
// ---------------------------------------------------------------------------
function SpaceStage({ isMobile, reducedMotion }: { isMobile: boolean; reducedMotion: boolean }) {
  return (
    <>
      <CanvasErrorBoundary fallback={null}>
        <Environment resolution={128} frames={1}>
          <Lightformer
            form="ring"
            intensity={1.6}
            color="#48C6FF"
            position={[-5, 3, 2]}
            scale={8}
          />
          <Lightformer
            form="ring"
            intensity={1.35}
            color="#8B5CF6"
            position={[5, -2, -2]}
            scale={7}
          />
          <Lightformer
            form="circle"
            intensity={2.2}
            color="#f8fafc"
            position={[3, 5, 5]}
            scale={4}
          />
        </Environment>
      </CanvasErrorBoundary>

      {/* Balanced ambient so shadows carve crisp suit folds & planet night side */}
      <ambientLight intensity={0.22} color="#9db4ff" />
      <hemisphereLight args={['#4fb8f0', '#120a29', 0.4]} />

      {/* Natural solar key light from upper-right (prevents blown-out white suit highlights) */}
      <directionalLight position={[9, 5.5, 6]} intensity={2.25} color="#fff4e6" />
      {/* Subtle front-left fill so front EVA chest DCM, gloves & patches keep shadow depth */}
      <directionalLight position={[-3.5, 1.8, 5.5]} intensity={0.62} color="#bfdbfe" />
      {/* Cool blue rim light separating suit edge from deep space */}
      <directionalLight position={[-6, 2.5, -1.5]} intensity={1.85} color="#48C6FF" />
      {/* Subtle violet backlight */}
      <directionalLight position={[4, -2, -4]} intensity={1.35} color="#8B5CF6" />

      {/* Multi-Nebulae backdrop, procedural stars, Earth, Moon & ISS */}
      <SpaceEnvironment isMobile={isMobile} reducedMotion={reducedMotion} />
    </>
  );
}

// ---------------------------------------------------------------------------
// Exported HeroAstronautScene
// ---------------------------------------------------------------------------
export function HeroAstronautScene() {
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const testCanvas = document.createElement('canvas');
      const ok = !!(
        window.WebGLRenderingContext &&
        (testCanvas.getContext('webgl2') || testCanvas.getContext('webgl'))
      );
      setWebglAvailable(ok);
    } catch {
      setWebglAvailable(false);
    }

    const updateSize = () => setIsMobile(window.innerWidth < 1024);
    updateSize();
    window.addEventListener('resize', updateSize);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMq);

    return () => {
      window.removeEventListener('resize', updateSize);
      mq.removeEventListener('change', onMq);
    };
  }, []);

  if (!webglAvailable || loadError) {
    return <AstronautFallback message={loadError ?? undefined} />;
  }

  return (
    <CanvasErrorBoundary fallback={<AstronautFallback />}>
      <div className="relative h-full w-full select-none bg-[#050816]">
        <Canvas
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0.1, isMobile ? 6.2 : 5.65], fov: isMobile ? 42 : 35 }}
          gl={{
            antialias: !isMobile,
            alpha: false,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 0.96,
          }}
          onCreated={({ gl, scene }) => {
            scene.background = new THREE.Color('#050816');
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setLoadError('WebGL context lost — showing fallback preview.');
            });
          }}
          className="h-full w-full"
        >
          <CameraRig isMobile={isMobile} reducedMotion={reducedMotion} />
          <Suspense fallback={null}>
            <SpaceStage isMobile={isMobile} reducedMotion={reducedMotion} />
          </Suspense>
          <CanvasErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <AstronautRig
                isMobile={isMobile}
                reducedMotion={reducedMotion}
                onLoadError={setLoadError}
              />
            </Suspense>
          </CanvasErrorBoundary>
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}

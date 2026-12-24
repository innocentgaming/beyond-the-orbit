'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const EARTH_URL_DESKTOP = '/assets/models/earth-clouds-2k.glb';
const EARTH_URL_MOBILE = '/assets/models/earth-clouds-1k.glb';
const NIGHT_TEX_DESKTOP = '/assets/textures/earth-night-2k.webp';
const NIGHT_TEX_MOBILE = '/assets/textures/earth-night-1k.webp';
const MOON_URL = '/assets/models/moon.glb';
const ISS_URL = '/assets/models/iss.glb';
const BASIS_PATH = '/basis/';
const DRACO_PATH = '/draco/gltf/';

// Sun rising behind Earth's upper-right horizon limb
const SUN_POS = new THREE.Vector3(2.85, -0.32, -13.2);
const SUN_DIRECTION = SUN_POS.clone().normalize();

interface SpaceEnvironmentProps {
  isMobile: boolean;
  reducedMotion: boolean;
  onAssetProgress?: (asset: 'earth' | 'moon', pct: number) => void;
}

function useSafeDispose(materials: THREE.Material[]) {
  const isMountedRef = useRef(false);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      queueMicrotask(() => {
        if (!isMountedRef.current) {
          for (const mat of materials) mat.dispose();
        }
      });
    };
  }, [materials]);
}

function useOptionalGLTF(
  url: string,
  onProgress?: (pct: number) => void
) {
  const { gl } = useThree();
  const [gltf, setGltf] = useState<GLTF | null>(null);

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
      url,
      (loaded) => {
        if (disposed) return;

        if (url === EARTH_URL_DESKTOP || url === EARTH_URL_MOBILE) {
          loaded.scene.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
              if (mat && 'roughness' in mat) {
                mat.roughness = 0.84;
                mat.metalness = 0.04;
                mat.envMapIntensity = 0.14;
                if (mat.normalMap && mat.normalScale) {
                  mat.normalScale.set(1.2, 1.2);
                }
                mat.needsUpdate = true;
              }
            }
          });
        } else if (url === MOON_URL) {
          loaded.scene.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mat = (child as THREE.Mesh).material as THREE.MeshPhysicalMaterial;
              if (mat && 'roughness' in mat) {
                mat.roughness = 0.98;
                mat.metalness = 0;
                mat.envMapIntensity = 0.12;
                if ('clearcoat' in mat) mat.clearcoat = 0;
                mat.needsUpdate = true;
              }
            }
          });
        } else if (url === ISS_URL) {
          loaded.scene.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mats = Array.isArray((child as THREE.Mesh).material)
                ? ((child as THREE.Mesh).material as THREE.Material[])
                : [(child as THREE.Mesh).material as THREE.Material];
              for (const raw of mats) {
                const mat = raw as THREE.MeshStandardMaterial;
                if (!mat) continue;
                mat.envMapIntensity = 1.45;
                mat.needsUpdate = true;
              }
            }
          });
        }

        setGltf(loaded);
        onProgress?.(100);
        ktx2Loader.dispose();
        dracoLoader.dispose();
      },
      (evt) => {
        if (!disposed && evt.total > 0) {
          onProgress?.((evt.loaded / evt.total) * 100);
        }
      },
      (err) => {
        if (!disposed) {
          console.warn(`[SpaceEnvironment] Failed to load ${url}:`, err);
          onProgress?.(100);
        }
        ktx2Loader.dispose();
        dracoLoader.dispose();
      }
    );

    return () => {
      disposed = true;
    };
  }, [gl, url, onProgress]);

  return gltf;
}

/**
 * Faint restrained cosmic nebula (no heavy purple wash) + parallax deep backdrop.
 */
function FaintNebula({ isMobile, reducedMotion }: { isMobile: boolean; reducedMotion: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uBlue: { value: new THREE.Color('#1e3a6e') },
        uWarm: { value: new THREE.Color('#6b3f1d') },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uBlue;
        uniform vec3 uWarm;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }
        float fbm(vec2 p) {
          float v = 0.0;
          float amp = 0.5;
          for (int i = 0; i < 4; i++) {
            v += amp * noise(p);
            p = p * 2.03 + vec2(1.4, 7.3);
            amp *= 0.5;
          }
          return v;
        }
        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float n = fbm(p * 1.4 + vec2(uTime * 0.004, 0.0));
          float w1 = exp(-dot(p - vec2(-0.35, 0.15), p - vec2(-0.35, 0.15)) * 2.2);
          float w2 = exp(-dot(p - vec2(0.45, -0.25), p - vec2(0.45, -0.25)) * 2.6);
          vec3 col = uBlue * w1 * smoothstep(0.32, 0.88, n) * 0.42
                   + uWarm * w2 * smoothstep(0.38, 0.9, n) * 0.28;
          float edge = smoothstep(1.3, 0.25, length(p));
          gl_FragColor = vec4(col, edge * 0.72);
        }
      `,
    });
  }, []);

  const disposables = useMemo(() => [mat], [mat]);
  useSafeDispose(disposables);

  useFrame((state, delta) => {
    if (reducedMotion || !ref.current) return;
    mat.uniforms.uTime.value = state.clock.getElapsedTime();
    if (!isMobile) {
      ref.current.position.x = THREE.MathUtils.lerp(
        ref.current.position.x,
        -state.pointer.x * 0.25,
        Math.min(delta, 0.05) * 1.2
      );
    }
  });

  return (
    <mesh ref={ref} position={[0, 0, -34]} material={mat}>
      <planeGeometry args={[62, 38]} />
    </mesh>
  );
}

/**
 * Rising sun behind Earth's horizon with gentle radial bloom shader.
 */
function HorizonSun() {
  const mat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uCore: { value: new THREE.Color('#FFF4D6') },
        uGlow: { value: new THREE.Color('#FF9F45') },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uCore;
        uniform vec3 uGlow;
        varying vec2 vUv;
        void main() {
          float d = length((vUv - 0.5) * 2.0);
          float core = smoothstep(0.22, 0.0, d);
          float halo = exp(-d * 3.4) * 0.78;
          vec3 col = mix(uGlow, uCore, clamp(core * 1.3, 0.0, 1.0));
          float alpha = clamp(core + halo, 0.0, 1.0) * smoothstep(1.0, 0.25, d);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, []);

  const disposables = useMemo(() => [mat], [mat]);
  useSafeDispose(disposables);

  return (
    <mesh position={[SUN_POS.x, SUN_POS.y, SUN_POS.z]} material={mat}>
      <planeGeometry args={[7.2, 7.2]} />
    </mesh>
  );
}

/**
 * Separate slow-drifting cloud layer + real NASA Black Marble night-lights layer
 * blended cleanly by sun direction.
 */
function EarthCloudAndNightLayer({
  radius,
  isMobile,
  reducedMotion,
}: {
  radius: number;
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const cloudRef = useRef<THREE.Mesh>(null);
  const nightRef = useRef<THREE.Mesh>(null);
  const [nightTex, setNightTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let disposed = false;
    const loader = new THREE.TextureLoader();
    loader.load(
      isMobile ? NIGHT_TEX_MOBILE : NIGHT_TEX_DESKTOP,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        setNightTex(tex);
      },
      undefined,
      () => {
        // Leave night layer unlit if texture fails
      }
    );
    return () => {
      disposed = true;
    };
  }, [isMobile]);

  const cloudMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uSunDir: { value: SUN_DIRECTION.clone() },
      },
      vertexShader: `
        varying vec3 vWorldNormal;
        varying vec3 vLocalPos;
        void main() {
          vLocalPos = normalize(position);
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uSunDir;
        varying vec3 vWorldNormal;
        varying vec3 vLocalPos;
        float hash(vec3 p) {
          return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
        }
        float noise(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
                mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
            f.z
          );
        }
        void main() {
          vec3 p = vLocalPos * 4.4 + vec3(uTime * 0.018, 0.0, 0.0);
          float wisp = noise(p) * 0.58 + noise(p * 2.2) * 0.42;
          float cloud = smoothstep(0.47, 0.8, wisp);
          float dayMask = smoothstep(-0.2, 0.5, dot(vWorldNormal, uSunDir));
          vec3 col = mix(vec3(0.4, 0.62, 0.92), vec3(0.98, 0.99, 1.0), dayMask);
          float alpha = cloud * (0.05 + 0.34 * dayMask);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, []);

  const nightMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMap: { value: null as THREE.Texture | null },
        uHasMap: { value: 0 },
        uSunDir: { value: SUN_DIRECTION.clone() },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        void main() {
          vUv = uv;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uHasMap;
        uniform vec3 uSunDir;
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        void main() {
          if (uHasMap < 0.5) discard;
          float ndl = dot(vWorldNormal, uSunDir);
          float nightMask = smoothstep(0.14, -0.32, ndl);
          vec3 tex = texture2D(uMap, vUv).rgb;
          vec3 warm = tex * vec3(1.18, 0.92, 0.64) * 1.15;
          gl_FragColor = vec4(warm, nightMask * 0.95);
        }
      `,
    });
  }, []);

  useEffect(() => {
    if (nightTex) {
      nightMat.uniforms.uMap.value = nightTex;
      nightMat.uniforms.uHasMap.value = 1;
    }
  }, [nightTex, nightMat]);

  const disposables = useMemo(() => [cloudMat, nightMat], [cloudMat, nightMat]);
  useSafeDispose(disposables);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const d = Math.min(delta, 0.05);
    cloudMat.uniforms.uTime.value = state.clock.getElapsedTime();
    if (cloudRef.current) cloudRef.current.rotation.y += d * 0.032;
    if (nightRef.current) nightRef.current.rotation.y += d * 0.014;
  });

  return (
    <group>
      <mesh ref={nightRef} rotation={[0.16, -0.8, 0.34]} material={nightMat}>
        <sphereGeometry args={[radius * 1.003, 48, 48]} />
      </mesh>
      <mesh ref={cloudRef} material={cloudMat}>
        <sphereGeometry args={[radius * 1.007, 48, 48]} />
      </mesh>
    </group>
  );
}

/**
 * Thin realistic blue atmospheric rim with subtle warm sunrise scatter.
 */
function EarthAtmosphereRim({ radius }: { radius: number }) {
  const mat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      uniforms: {
        uBlue: { value: new THREE.Color('#7FB4FF') },
        uWarm: { value: new THREE.Color('#FF9F45') },
        uSunDir: { value: SUN_DIRECTION.clone() },
      },
      vertexShader: `
        varying vec3 vWorldNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uBlue;
        uniform vec3 uWarm;
        uniform vec3 uSunDir;
        varying vec3 vWorldNormal;
        varying vec3 vViewDir;
        void main() {
          float facing = clamp(-dot(vWorldNormal, vViewDir), 0.0, 1.0);
          float limb = clamp(facing / 0.44, 0.0, 1.0);
          float rim = pow(limb, 2.8);
          float ndl = dot(vWorldNormal, uSunDir);
          float sunSide = smoothstep(-0.2, 0.85, ndl);
          float sunriseBand = smoothstep(0.45, 0.95, ndl);
          vec3 col = mix(uBlue, uWarm, sunriseBand * 0.45);
          gl_FragColor = vec4(col, rim * (0.16 + 0.78 * sunSide));
        }
      `,
    });
  }, []);

  const disposables = useMemo(() => [mat], [mat]);
  useSafeDispose(disposables);

  return (
    <mesh material={mat}>
      <sphereGeometry args={[radius * 1.11, 64, 64]} />
    </mesh>
  );
}

/**
 * Thin saffron #FF9F45 orbital curve sweeping from Earth around the astronaut down toward About.
 */
function HeroOrbitCurve({ isMobile }: { isMobile: boolean }) {
  const geo = useMemo(() => {
    const pts = isMobile
      ? [
          new THREE.Vector3(-1.9, -1.35, -3.5),
          new THREE.Vector3(-0.3, 0.1, -0.6),
          new THREE.Vector3(0.95, 1.15, 0.2),
          new THREE.Vector3(0.25, -2.6, 0.5),
        ]
      : [
          new THREE.Vector3(-3.2, -1.85, -5.2),
          new THREE.Vector3(0.2, -0.95, -2.6),
          new THREE.Vector3(2.85, 0.35, -0.4),
          new THREE.Vector3(1.9, 1.32, 0.55),
          new THREE.Vector3(0.55, -2.7, 0.8),
        ];
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 96, isMobile ? 0.012 : 0.014, 8, false);
  }, [isMobile]);

  useEffect(() => {
    return () => geo.dispose();
  }, [geo]);

  return (
    <mesh geometry={geo}>
      <meshBasicMaterial
        color="#FF9F45"
        transparent
        opacity={0.78}
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Foreground parallax cosmic dust layer.
 */
function DustLayer({ isMobile, reducedMotion }: { isMobile: boolean; reducedMotion: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const count = isMobile ? 110 : 280;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 20;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 12;
      arr[i * 3 + 2] = -1.5 - Math.random() * 14;
    }
    return arr;
  }, [count]);

  useFrame((state, delta) => {
    if (reducedMotion || !ref.current) return;
    ref.current.rotation.y += Math.min(delta, 0.05) * 0.005;
    if (!isMobile) {
      ref.current.position.x = THREE.MathUtils.lerp(
        ref.current.position.x,
        state.pointer.x * 0.16,
        Math.min(delta, 0.05) * 1.4
      );
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        color="#F4F1EA"
        size={isMobile ? 0.03 : 0.04}
        transparent
        opacity={0.38}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

export function SpaceEnvironment({
  isMobile,
  reducedMotion,
  onAssetProgress,
}: SpaceEnvironmentProps) {
  const earthCb = useMemo(
    () => (pct: number) => onAssetProgress?.('earth', pct),
    [onAssetProgress]
  );
  const moonCb = useMemo(
    () => (pct: number) => onAssetProgress?.('moon', pct),
    [onAssetProgress]
  );

  const earthGltf = useOptionalGLTF(
    isMobile ? EARTH_URL_MOBILE : EARTH_URL_DESKTOP,
    earthCb
  );
  const moonGltf = useOptionalGLTF(MOON_URL, moonCb);
  const issGltf = useOptionalGLTF(ISS_URL);

  const earthRef = useRef<THREE.Group>(null);
  const moonRef = useRef<THREE.Group>(null);
  const issRef = useRef<THREE.Group>(null);

  // Earth curving across the bottom third of the viewport
  const earthPos: [number, number, number] = isMobile
    ? [0.0, -4.65, -8.5]
    : [0.35, -5.2, -8.5];
  const earthRadius = isMobile ? 4.05 : 4.85;

  const earthFit = useMemo(() => {
    if (!earthGltf) return null;
    const box = new THREE.Box3().setFromObject(earthGltf.scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const r = Math.max(size.x, size.y, size.z, 0.001) / 2;
    const scale = earthRadius / r;
    return {
      scale,
      offset: [-center.x * scale, -center.y * scale, -center.z * scale] as [number, number, number],
    };
  }, [earthGltf, earthRadius]);

  const moonFit = useMemo(() => {
    if (!moonGltf) return null;
    const box = new THREE.Box3().setFromObject(moonGltf.scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const r = Math.max(size.x, size.y, size.z, 0.001) / 2;
    const scale = (isMobile ? 0.24 : 0.36) / r;
    return {
      scale,
      offset: [-center.x * scale, -center.y * scale, -center.z * scale] as [number, number, number],
    };
  }, [moonGltf, isMobile]);

  const issFit = useMemo(() => {
    if (!issGltf) return null;
    const box = new THREE.Box3().setFromObject(issGltf.scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxAxis = Math.max(size.x, size.y, size.z, 0.001);
    const scale = (isMobile ? 0.55 : 0.85) / maxAxis;
    return {
      scale,
      offset: [-center.x * scale, -center.y * scale, -center.z * scale] as [number, number, number],
    };
  }, [issGltf, isMobile]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const d = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    if (earthRef.current) earthRef.current.rotation.y += d * 0.014;
    if (moonRef.current) moonRef.current.rotation.y += d * 0.022;
    if (issRef.current) {
      issRef.current.position.x = (isMobile ? -1.1 : -2.6) + Math.sin(t * 0.09) * 0.45;
      issRef.current.rotation.y = 0.4 + Math.cos(t * 0.08) * 0.1;
    }
  });

  return (
    <group>
      {/* Faint restrained nebula */}
      <FaintNebula isMobile={isMobile} reducedMotion={reducedMotion} />

      {/* 3-layer starfield with depth & parallax */}
      <Stars radius={90} depth={45} count={isMobile ? 900 : 2400} factor={2.1} saturation={0.08} fade speed={reducedMotion ? 0 : 0.14} />
      <Stars radius={52} depth={25} count={isMobile ? 280 : 720} factor={3.1} saturation={0.18} fade speed={reducedMotion ? 0 : 0.22} />
      <DustLayer isMobile={isMobile} reducedMotion={reducedMotion} />

      {/* Sun rising behind Earth's upper-right horizon */}
      <HorizonSun />

      {/* Earth curving across the bottom third */}
      {earthGltf && earthFit && (
        <group position={earthPos}>
          <group ref={earthRef} rotation={[0.16, -0.8, 0.34]}>
            <group position={earthFit.offset} scale={earthFit.scale}>
              <primitive object={earthGltf.scene} />
            </group>
          </group>
          <EarthCloudAndNightLayer radius={earthRadius} isMobile={isMobile} reducedMotion={reducedMotion} />
          <EarthAtmosphereRim radius={earthRadius} />
        </group>
      )}

      {/* Small distant textured Moon */}
      {moonGltf && moonFit && (
        <group
          ref={moonRef}
          position={isMobile ? [-1.35, 2.05, -14.5] : [-4.1, 2.05, -15.5]}
          rotation={[0.1, 1.2, 0]}
        >
          <group position={moonFit.offset} scale={moonFit.scale}>
            <primitive object={moonGltf.scene} />
          </group>
        </group>
      )}

      {/* Subtle distant ISS */}
      {issGltf && issFit && (
        <group ref={issRef} position={isMobile ? [-1.1, 0.8, -6.5] : [-2.6, 0.9, -6.8]} rotation={[0.18, 0.4, -0.1]}>
          <group position={issFit.offset} scale={issFit.scale}>
            <primitive object={issGltf.scene} />
          </group>
        </group>
      )}

      {/* Thin saffron #FF9F45 orbital curve from Earth around astronaut down into About */}
      <HeroOrbitCurve isMobile={isMobile} />
    </group>
  );
}

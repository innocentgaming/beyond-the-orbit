'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const EARTH_URL = '/assets/models/earth-clouds.glb';
const MOON_URL = '/assets/models/moon.glb';
const ISS_URL = '/assets/models/iss.glb';
const BASIS_PATH = '/basis/';
const DRACO_PATH = '/draco/gltf/';

interface SpaceEnvironmentProps {
  isMobile: boolean;
  reducedMotion: boolean;
}

const SUN_DIRECTION = new THREE.Vector3(9, 5.5, 6).normalize();

/**
 * Disposes a Three.js material only on real unmount (skips React Strict Mode's
 * immediate dev-mode mount->cleanup->remount cycle so shaders never die early).
 */
function useSafeDispose(materials: THREE.Material[]) {
  const isMountedRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      queueMicrotask(() => {
        if (!isMountedRef.current) {
          for (const mat of materials) {
            mat.dispose();
          }
        }
      });
    };
  }, [materials]);
}

/**
 * Loads a GLTF/GLB asset only if present in /public/assets/models/.
 * Never substitutes placeholder models when a supplied asset is missing.
 */
function useOptionalGLTF(url: string) {
  const { gl } = useThree();
  const [gltf, setGltf] = useState<GLTF | null>(null);

  useEffect(() => {
    let disposed = false;

    fetch(url, { method: 'HEAD' })
      .then((res) => {
        if (!res.ok || disposed) return;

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
            if (!disposed) {
              if (url === EARTH_URL) {
                // Earth PBR calibration: remove overly metallic sheen on continents
                // and preserve rich day/night contrast without overexposing clouds.
                loaded.scene.traverse((child) => {
                  if ((child as THREE.Mesh).isMesh) {
                    const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
                    if (mat && 'roughness' in mat) {
                      mat.roughness = 0.82;
                      mat.metalness = 0.04;
                      mat.envMapIntensity = 0.12;
                      if (mat.normalMap && mat.normalScale) {
                        mat.normalScale.set(1.25, 1.25);
                      }
                      mat.needsUpdate = true;
                    }
                  }
                });
              } else if (url === MOON_URL) {
                // Matte lunar regolith (tones down glossy clearcoat on moon-small.glb)
                loaded.scene.traverse((child) => {
                  if ((child as THREE.Mesh).isMesh) {
                    const mat = (child as THREE.Mesh).material as THREE.MeshPhysicalMaterial;
                    if (mat && 'roughness' in mat) {
                      mat.roughness = 0.98;
                      mat.metalness = 0.0;
                      mat.envMapIntensity = 0.06;
                      if ('clearcoat' in mat) mat.clearcoat = 0;
                      if ('specularIntensity' in mat) mat.specularIntensity = 0.05;
                      mat.needsUpdate = true;
                    }
                  }
                });
              } else if (url === ISS_URL) {
                // Crisp metallic truss & solar panel glint for clear visibility against Earth/space
                loaded.scene.traverse((child) => {
                  if ((child as THREE.Mesh).isMesh) {
                    const materials = Array.isArray((child as THREE.Mesh).material)
                      ? ((child as THREE.Mesh).material as THREE.Material[])
                      : [(child as THREE.Mesh).material as THREE.Material];
                    for (const rawMat of materials) {
                      const mat = rawMat as THREE.MeshStandardMaterial;
                      if (!mat) continue;
                      if (mat.name === 'ISSSolarPanels') {
                        mat.metalness = 0.7;
                        mat.roughness = 0.24;
                        mat.envMapIntensity = 1.75;
                        mat.color.set('#2563eb');
                      } else if (mat.name === 'ISSWhiteMetal') {
                        mat.metalness = 0.28;
                        mat.roughness = 0.38;
                        mat.envMapIntensity = 1.65;
                      } else if ('envMapIntensity' in mat) {
                        mat.metalness = 0.62;
                        mat.roughness = 0.34;
                        mat.envMapIntensity = 1.5;
                      }
                      mat.needsUpdate = true;
                    }
                  }
                });
              }
              setGltf(loaded);
            }
            ktx2Loader.dispose();
            dracoLoader.dispose();
          },
          undefined,
          (err) => {
            if (!disposed) {
              console.warn(`[SpaceEnvironment] Could not load ${url}:`, err);
            }
            ktx2Loader.dispose();
            dracoLoader.dispose();
          }
        );
      })
      .catch(() => {
        // Optional asset not present
      });

    return () => {
      disposed = true;
    };
  }, [gl, url]);

  return gltf;
}

/**
 * Non-suspending texture hook so the 3D scene (stars, procedural nebula,
 * lighting, astronaut, Earth) renders immediately on Frame 1 without waiting
 * for multi-megabyte backdrop PNGs inside a Suspense boundary.
 */
function useOptionalTexture(url: string) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let disposed = false;
    const loader = new THREE.TextureLoader();

    loader.load(
      url,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        setTexture(tex);
      },
      undefined,
      (err) => {
        if (!disposed) {
          console.warn(`[SpaceEnvironment] Failed to load texture ${url}:`, err);
        }
      }
    );

    return () => {
      disposed = true;
    };
  }, [url]);

  return texture;
}

/**
 * Multi-layer deep-space galaxy & nebula environment:
 * - Vivid procedural GLSL fBm cosmic cloud field renders immediately on Frame 1
 * - galaxy-bg.jpg and nebula-background.png fade in asynchronously (no Suspense block)
 */
function MultiNebulaeLayer({ isMobile, reducedMotion }: SpaceEnvironmentProps) {
  const groupRef = useRef<THREE.Group>(null);
  const deepMatRef = useRef<THREE.ShaderMaterial>(null);
  const galaxyTex = useOptionalTexture('/images/galaxy-bg.jpg');
  const nebulaTex = useOptionalTexture('/assets/textures/galaxy/nebula-background.png');

  const galaxyMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMap: { value: null as THREE.Texture | null },
        uHasMap: { value: 0 },
        uTint: { value: new THREE.Color('#93c5fd') },
        uOpacity: { value: 0.62 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uHasMap;
        uniform vec3 uTint;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          if (uHasMap < 0.5) discard;
          vec4 tex = texture2D(uMap, vUv);
          float dist = length((vUv - 0.5) * vec2(1.88, 2.02));
          float vignette = smoothstep(1.0, 0.22, dist);
          float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
          vec3 col = pow(tex.rgb, vec3(0.86)) * uTint * 1.2;
          float alpha = uOpacity * vignette * smoothstep(0.02, 0.34, luma);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, []);

  const nebulaMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMap: { value: null as THREE.Texture | null },
        uHasMap: { value: 0 },
        uTint: { value: new THREE.Color('#a855f7') },
        uAccent: { value: new THREE.Color('#22d3ee') },
        uOpacity: { value: 0.78 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uHasMap;
        uniform vec3 uTint;
        uniform vec3 uAccent;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          if (uHasMap < 0.5) discard;
          vec4 tex = texture2D(uMap, vUv);
          float dist = length((vUv - 0.5) * vec2(1.88, 2.02));
          float vignette = smoothstep(1.0, 0.16, dist);
          float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
          vec3 tintMix = mix(uTint, uAccent, smoothstep(0.15, 0.78, vUv.x));
          vec3 lifted = pow(max(tex.rgb, vec3(0.0)), vec3(0.8));
          vec3 col = lifted * mix(vec3(1.0), tintMix, 0.65) * 1.3;
          float mask = smoothstep(0.015, 0.28, luma);
          gl_FragColor = vec4(col, uOpacity * vignette * mask);
        }
      `,
    });
  }, []);

  useEffect(() => {
    if (galaxyTex) {
      galaxyMat.uniforms.uMap.value = galaxyTex;
      galaxyMat.uniforms.uHasMap.value = 1;
    }
  }, [galaxyTex, galaxyMat]);

  useEffect(() => {
    if (nebulaTex) {
      nebulaMat.uniforms.uMap.value = nebulaTex;
      nebulaMat.uniforms.uHasMap.value = 1;
    }
  }, [nebulaTex, nebulaMat]);

  // Procedural multi-octave fBm nebula wash with vivid linear-safe colors & dark voids
  const deepGlowMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uBlue: { value: new THREE.Color('#1d4ed8') },
        uViolet: { value: new THREE.Color('#6d28d9') },
        uPurple: { value: new THREE.Color('#9333ea') },
        uCyan: { value: new THREE.Color('#06b6d4') },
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
        uniform vec3 uViolet;
        uniform vec3 uPurple;
        uniform vec3 uCyan;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash(i);
          float b = hash(i + vec2(1.0, 0.0));
          float c = hash(i + vec2(0.0, 1.0));
          float d = hash(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }
        float fbm(vec2 p) {
          float v = 0.0;
          float amp = 0.5;
          for (int i = 0; i < 4; i++) {
            v += amp * noise(p);
            p = p * 2.04 + vec2(1.7, 9.2);
            amp *= 0.5;
          }
          return v;
        }

        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          vec2 q = p * 1.55 + vec2(uTime * 0.008, -uTime * 0.005);
          float n1 = fbm(q);
          float n2 = fbm(q * 1.7 + vec2(n1 * 1.35, -n1 * 0.9));

          // Swirling nebula regions with dark cosmic voids in between
          float bandRight = exp(-dot(p - vec2(0.36, 0.12), p - vec2(0.36, 0.12)) * 2.0);
          float bandLeft = exp(-dot(p - vec2(-0.52, -0.14), p - vec2(-0.52, -0.14)) * 2.1);
          float bandTop = exp(-dot(p - vec2(-0.08, 0.48), p - vec2(-0.08, 0.48)) * 2.5);

          float c1 = smoothstep(0.34, 0.82, n1);
          float c2 = smoothstep(0.36, 0.84, n2);
          float c3 = smoothstep(0.4, 0.86, n1 * 0.6 + n2 * 0.4);

          vec3 col = vec3(0.0);
          col += uBlue * bandRight * c1 * 0.62;
          col += uViolet * bandLeft * c2 * 0.68;
          col += uPurple * (bandRight * 0.35 + bandLeft * 0.55) * c2 * 0.48;
          col += uCyan * (bandTop * c3 * 0.52 + bandRight * c2 * 0.24);

          float edge = smoothstep(1.38, 0.22, length(p * vec2(0.88, 1.0)));
          gl_FragColor = vec4(col, edge * 0.95);
        }
      `,
    });
  }, []);

  const disposables = useMemo(
    () => [galaxyMat, nebulaMat, deepGlowMat],
    [galaxyMat, nebulaMat, deepGlowMat]
  );
  useSafeDispose(disposables);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    if (deepMatRef.current && !reducedMotion) {
      deepMatRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    }
    if (!groupRef.current) return;
    if (!reducedMotion && !isMobile) {
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        -state.pointer.x * 0.42,
        d * 1.15
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        -state.pointer.y * 0.26,
        d * 1.15
      );
    }
    if (!reducedMotion) {
      groupRef.current.rotation.z += d * 0.0014;
    }
  });

  const scale = isMobile ? 0.82 : 1;

  return (
    <group ref={groupRef}>
      {/* Procedural fBm cosmic cloud field (blue / violet / purple / cyan) */}
      <mesh position={[0, 0, -37]}>
        <planeGeometry args={[66 * scale, 42 * scale]} />
        <primitive object={deepGlowMat} ref={deepMatRef} attach="material" />
      </mesh>

      {/* Distant blue/gold spiral galaxy */}
      <mesh position={[-4.2 * scale, 2.2 * scale, -28]} rotation={[0, 0, -0.22]} material={galaxyMat}>
        <planeGeometry args={[40 * scale, 23 * scale]} />
      </mesh>

      {/* Provided nebula-background.png — primary right/lower swirl */}
      <mesh position={[4.8 * scale, -1.2 * scale, -22]} rotation={[0, 0, 0.14]} material={nebulaMat}>
        <planeGeometry args={[34 * scale, 20.5 * scale]} />
      </mesh>

      {/* Provided nebula-background.png — subtle secondary upper-left wisp for balance */}
      <mesh position={[-7.8 * scale, 3.2 * scale, -29]} rotation={[0, 0, -2.75]} material={nebulaMat}>
        <planeGeometry args={[28 * scale, 16.9 * scale]} />
      </mesh>
    </group>
  );
}

/**
 * Visible yet natural drifting atmospheric cloud layer above earth-clouds.glb.
 */
function EarthCloudDrift({ radius, reducedMotion }: { radius: number; reducedMotion: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const mat = useMemo(() => {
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
          vec3 p = vLocalPos * 4.5 + vec3(uTime * 0.022, 0.0, uTime * 0.006);
          float wisp = noise(p) * 0.55 + noise(p * 2.2) * 0.3 + noise(p * 4.4) * 0.15;
          float cloud = smoothstep(0.45, 0.78, wisp);
          float dayMask = smoothstep(-0.22, 0.52, dot(vWorldNormal, uSunDir));
          float alpha = cloud * (0.08 + 0.92 * dayMask) * 0.42;
          vec3 col = mix(vec3(0.45, 0.68, 0.98), vec3(0.96, 0.99, 1.0), dayMask);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, []);

  const disposables = useMemo(() => [mat], [mat]);
  useSafeDispose(disposables);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    mat.uniforms.uTime.value = state.clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.rotation.y += Math.min(delta, 0.05) * 0.055;
    }
  });

  return (
    <mesh ref={meshRef} material={mat}>
      <sphereGeometry args={[radius * 1.008, 48, 48]} />
    </mesh>
  );
}

/**
 * Rich dual-layer Rayleigh atmospheric glow:
 * - Outer BackSide halo blooms softly around Earth's sunlit limb and fades to 0 at edge
 * - Inner FrontSide Fresnel rim hugs the horizon with crisp blue-cyan scattering
 */
function EarthAtmosphere({ radius }: { radius: number }) {
  const outerMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      uniforms: {
        uColor: { value: new THREE.Color('#38bdf8') },
        uMidColor: { value: new THREE.Color('#2563eb') },
        uDeepColor: { value: new THREE.Color('#1d4ed8') },
        uSunDir: { value: SUN_DIRECTION.clone() },
      },
      vertexShader: `
        varying vec3 vWorldNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform vec3 uMidColor;
        uniform vec3 uDeepColor;
        uniform vec3 uSunDir;
        varying vec3 vWorldNormal;
        varying vec3 vViewDir;
        void main() {
          // For atmosphere sphere 1.18x Earth radius, facing is 0.0 at outer edge
          // and ~0.53 at Earth's horizon limb. Normalize so glow peaks smoothly at limb.
          float facing = clamp(-dot(vWorldNormal, vViewDir), 0.0, 1.0);
          float limb = clamp(facing / 0.53, 0.0, 1.0);
          float rim = pow(limb, 2.0);
          float ndl = dot(vWorldNormal, uSunDir);
          float sunSide = smoothstep(-0.35, 0.68, ndl);
          float terminator = smoothstep(-0.48, 0.08, ndl) * (1.0 - smoothstep(0.08, 0.52, ndl));
          vec3 col = mix(uDeepColor, uMidColor, smoothstep(-0.35, 0.18, ndl));
          col = mix(col, uColor, sunSide);
          float alpha = rim * (0.22 + 0.88 * sunSide + 0.25 * terminator);
          gl_FragColor = vec4(col, min(alpha, 1.0));
        }
      `,
    });
  }, []);

  const innerMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
      uniforms: {
        uColor: { value: new THREE.Color('#7dd3fc') },
        uNightRim: { value: new THREE.Color('#2563eb') },
        uSunDir: { value: SUN_DIRECTION.clone() },
      },
      vertexShader: `
        varying vec3 vWorldNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform vec3 uNightRim;
        uniform vec3 uSunDir;
        varying vec3 vWorldNormal;
        varying vec3 vViewDir;
        void main() {
          float fresnel = pow(max(0.0, 1.0 - max(0.0, dot(vWorldNormal, vViewDir))), 3.6);
          float sunSide = smoothstep(-0.28, 0.82, dot(vWorldNormal, uSunDir));
          vec3 col = mix(uNightRim, uColor, sunSide);
          gl_FragColor = vec4(col, fresnel * (0.14 + 0.68 * sunSide));
        }
      `,
    });
  }, []);

  const disposables = useMemo(() => [outerMat, innerMat], [outerMat, innerMat]);
  useSafeDispose(disposables);

  return (
    <group>
      <mesh material={innerMat}>
        <sphereGeometry args={[radius * 1.015, 64, 64]} />
      </mesh>
      <mesh material={outerMat}>
        <sphereGeometry args={[radius * 1.18, 64, 64]} />
      </mesh>
    </group>
  );
}

/**
 * Subtle cosmic dust particles with restrained opacity and depth.
 */
function CosmicParticles({ isMobile, reducedMotion }: SpaceEnvironmentProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const count = isMobile ? 160 : 420;

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cBlue = new THREE.Color('#48C6FF');
    const cViolet = new THREE.Color('#8B5CF6');
    const cWhite = new THREE.Color('#e2e8f0');

    for (let i = 0; i < count; i++) {
      const r = 8 + Math.random() * 26;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.65;
      pos[i * 3 + 2] = -Math.abs(r * Math.cos(phi)) * 0.9 - 2.5;

      const pick = Math.random();
      const chosen = pick < 0.28 ? cBlue : pick < 0.46 ? cViolet : cWhite;
      col[i * 3] = chosen.r;
      col[i * 3 + 1] = chosen.g;
      col[i * 3 + 2] = chosen.b;
    }

    return { positions: pos, colors: col };
  }, [count]);

  useFrame((_, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    pointsRef.current.rotation.y += Math.min(delta, 0.05) * 0.0045;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={isMobile ? 0.058 : 0.078}
        vertexColors
        transparent
        opacity={0.72}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

/**
 * Refined Space Environment:
 * - Restrained multi-nebulae depth planes + crisp multi-scale procedural stars
 * - Scaled NASA Earth framed behind the astronaut with realistic sunlight & Rayleigh glow
 * - Subtle orbiting NASA Moon
 */
export function SpaceEnvironment({ isMobile, reducedMotion }: SpaceEnvironmentProps) {
  const { size } = useThree();
  const earthGltf = useOptionalGLTF(EARTH_URL);
  const moonGltf = useOptionalGLTF(MOON_URL);
  const issGltf = useOptionalGLTF(ISS_URL);

  const earthRef = useRef<THREE.Group>(null);
  const moonOrbitRef = useRef<THREE.Group>(null);
  const moonSpinRef = useRef<THREE.Group>(null);
  const issOrbitRef = useRef<THREE.Group>(null);
  const issSpinRef = useRef<THREE.Group>(null);

  const isCompactDesktop = !isMobile && size.width < 1280;

  // Composition:
  // - Earth: center-left behind astronaut (clearly visible continents, oceans, clouds & glow)
  // - Moon: far upper-right background at a deeper Z plane (smaller, distinct depth)
  // - ISS: lower/mid-right flank of Earth so it never interferes with left-side heading
  const earthPos: [number, number, number] = isMobile
    ? [-0.15, 0.72, -8.2]
    : isCompactDesktop
      ? [0.15, -0.18, -7.8]
      : [0.25, -0.15, -7.8];
  const earthTargetRadius = isMobile ? 1.32 : isCompactDesktop ? 1.68 : 1.95;
  const moonPos: [number, number, number] = isMobile
    ? [1.45, 2.05, -12.0]
    : isCompactDesktop
      ? [3.2, 1.9, -12.5]
      : [3.65, 2.05, -12.5];

  const earthFit = useMemo(() => {
    if (!earthGltf) return null;
    const box = new THREE.Box3().setFromObject(earthGltf.scene);
    const sizeVec = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(sizeVec);
    box.getCenter(center);
    const radius = Math.max(sizeVec.x, sizeVec.y, sizeVec.z, 0.001) / 2;
    const scale = earthTargetRadius / radius;
    return {
      scale,
      offset: [-center.x * scale, -center.y * scale, -center.z * scale] as [
        number,
        number,
        number,
      ],
    };
  }, [earthGltf, earthTargetRadius]);

  const moonFit = useMemo(() => {
    if (!moonGltf) return null;
    const box = new THREE.Box3().setFromObject(moonGltf.scene);
    const sizeVec = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(sizeVec);
    box.getCenter(center);
    const radius = Math.max(sizeVec.x, sizeVec.y, sizeVec.z, 0.001) / 2;
    const targetR = isMobile ? 0.34 : 0.52;
    const scale = targetR / radius;
    return {
      scale,
      offset: [-center.x * scale, -center.y * scale, -center.z * scale] as [
        number,
        number,
        number,
      ],
    };
  }, [moonGltf, isMobile]);

  const issFit = useMemo(() => {
    if (!issGltf) return null;
    const box = new THREE.Box3().setFromObject(issGltf.scene);
    const sizeVec = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(sizeVec);
    box.getCenter(center);
    const maxAxis = Math.max(sizeVec.x, sizeVec.y, sizeVec.z, 0.001);
    const targetSpan = isMobile ? 0.76 : 1.18;
    const scale = targetSpan / maxAxis;
    return {
      scale,
      offset: [-center.x * scale, -center.y * scale, -center.z * scale] as [
        number,
        number,
        number,
      ],
    };
  }, [issGltf, isMobile]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const d = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    if (earthRef.current) {
      earthRef.current.rotation.y += d * 0.028;
    }
    if (moonOrbitRef.current) {
      moonOrbitRef.current.position.y = moonPos[1] + Math.sin(t * 0.14) * 0.08;
    }
    if (moonSpinRef.current) {
      moonSpinRef.current.rotation.y += d * 0.04;
    }
    if (issOrbitRef.current) {
      // Gentle lower-right sunlit sweep around Earth so ISS stays clear of the left heading
      issOrbitRef.current.rotation.y = Math.sin(t * 0.12) * 0.35;
      issOrbitRef.current.position.y = earthPos[1] + Math.sin(t * 0.16) * 0.14;
    }
    if (issSpinRef.current) {
      issSpinRef.current.rotation.z = Math.sin(t * 0.32) * 0.06;
      issSpinRef.current.rotation.x = 0.22 + Math.cos(t * 0.22) * 0.05;
    }
  });

  return (
    <group>
      {/* Multi-Nebulae subtle parallax planes */}
      <MultiNebulaeLayer isMobile={isMobile} reducedMotion={reducedMotion} />

      {/* Crisp deep-space distant pinpoint stars */}
      <Stars
        radius={72}
        depth={45}
        count={isMobile ? 1200 : 3400}
        factor={isMobile ? 2.6 : 3.4}
        saturation={0.22}
        fade
        speed={reducedMotion ? 0 : 0.28}
      />

      {/* Subtle mid-depth blue/violet/cyan accent stars */}
      <Stars
        radius={38}
        depth={18}
        count={isMobile ? 220 : 580}
        factor={isMobile ? 3.2 : 4.4}
        saturation={0.48}
        fade
        speed={reducedMotion ? 0 : 0.18}
      />

      {/* Restrained cosmic dust */}
      <CosmicParticles isMobile={isMobile} reducedMotion={reducedMotion} />

      {/* Earth (earth-clouds.glb) behind the astronaut with realistic tilt, clouds & Rayleigh glow */}
      {earthGltf && earthFit && (
        <group position={earthPos}>
          <group ref={earthRef} rotation={[0.14, -0.7, 0.41]}>
            <group position={earthFit.offset} scale={earthFit.scale}>
              <primitive object={earthGltf.scene} />
            </group>
          </group>
          <EarthCloudDrift radius={earthTargetRadius} reducedMotion={reducedMotion} />
          <EarthAtmosphere radius={earthTargetRadius} />
        </group>
      )}

      {/* Official NASA Moon in far upper-right background at a distinct depth */}
      {moonGltf && moonFit && (
        <group ref={moonOrbitRef} position={moonPos}>
          <group ref={moonSpinRef} rotation={[0.12, 1.4, -0.06]}>
            <group position={moonFit.offset} scale={moonFit.scale}>
              <primitive object={moonGltf.scene} />
            </group>
          </group>
        </group>
      )}

      {/* International Space Station (ISS) — small supporting element clear of heading */}
      {issGltf && issFit && (
        <group ref={issOrbitRef} position={earthPos} rotation={[0.14, 0.15, 0.08]}>
          <group
            ref={issSpinRef}
            position={[earthTargetRadius + (isMobile ? 0.35 : 0.72), isMobile ? -0.95 : -1.42, 1.45]}
            rotation={[0.22, -0.55, 0.14]}
          >
            <group position={issFit.offset} scale={issFit.scale}>
              <primitive object={issGltf.scene} />
            </group>
          </group>
        </group>
      )}
    </group>
  );
}

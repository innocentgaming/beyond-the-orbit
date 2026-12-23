'use client';

import React, { useRef, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, Float, Environment } from '@react-three/drei';
import * as THREE from 'three';

interface AstronautModelProps {
  /** Path to the GLB model inside /public */
  modelPath?: string;
  scale?: number;
  position?: [number, number, number];
  /** Enable subtle mouse-tracking rotation */
  followMouse?: boolean;
}

function AstronautMesh({
  modelPath = '/models/astronaut-orbit.glb',
  scale = 1.65,
  position = [0, 0, 0],
  followMouse = true,
}: AstronautModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF(modelPath);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();

    // Gentle zero-gravity drift & sway
    const targetRotY = followMouse
      ? state.pointer.x * 0.45 + Math.sin(t * 0.35) * 0.12
      : Math.sin(t * 0.35) * 0.25;
    const targetRotX = followMouse
      ? -state.pointer.y * 0.22 + Math.cos(t * 0.28) * 0.06
      : Math.cos(t * 0.28) * 0.06;

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      Math.min(1, delta * 3.5)
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      Math.min(1, delta * 3.5)
    );
  });

  return (
    <Float speed={1.4} rotationIntensity={0.22} floatIntensity={0.55}>
      <group ref={groupRef} position={position} scale={scale}>
        <primitive object={scene} />
      </group>
    </Float>
  );
}

/**
 * Drop-in hero astronaut component for React Three Fiber.
 * Includes deep-space cinematic rim lighting (#48C6FF blue & #8B5CF6 violet)
 * for the reflective helmet visor and white composite suit.
 */
export function AstronautModel(props: AstronautModelProps) {
  return (
    <group>
      {/* Key & Fill Lighting */}
      <ambientLight intensity={0.35} color="#cbd5f5" />
      <directionalLight position={[4, 5, 6]} intensity={2.1} color="#f8fafc" />
      {/* Electric Blue Rim Light (Left) */}
      <directionalLight position={[-6, 2, -2]} intensity={1.8} color="#48C6FF" />
      {/* Cosmic Violet Rim Light (Right) */}
      <directionalLight position={[6, -1, -3]} intensity={1.6} color="#8B5CF6" />
      {/* Soft Helmet Visor Specular Accent */}
      <pointLight position={[0, 2.5, 4]} intensity={1.4} color="#48C6FF" distance={10} />

      <Suspense fallback={null}>
        <Environment preset="night" />
        <AstronautMesh {...props} />
      </Suspense>
    </group>
  );
}

useGLTF.preload('/models/astronaut-orbit.glb');

import { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { GLTFLoader } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useLoadingProgress } from '@react-three/fiber';

export function ThreeDUniverse() {
  const { scene, camera } = useThree();
  const { progress } = useLoadingProgress();
  const modelRef = useRef(null);
  
  useEffect(() => {
    // Load GLB model using Tripo AI or fallback GLB
    const loader = new GLTFLoader();
    
    // Try to load one of the available GLB models
    const modelUrls = [
      '/3d-models/ac38bf52.glb',
      '/3d-models/6ec7593d.glb', 
      '/3d-models/3df76599.glb'
    ];
    
    let loaded = false;
    
    modelUrls.forEach((url, index) => {
      if (!loaded) {
        loader.load(
          url,
          (gltf) => {
            modelRef.current = gltf.scene;
            loaded = true;
            console.log('3D model loaded:', url);
          },
          (xhr) => {
            console.log(`Loading ${index + 1}: ${(xhr.loaded / xhr.total * 100).toFixed(2)}%`);
          },
          (error) => {
            console.error('Error loading model', url, error);
            // Try next model if this one fails
            if (index === modelUrls.length - 1 && !loaded) {
              // Create fallback 3D scene
              createFallbackScene();
            }
          }
        );
      }
    });
    
    return () => {
      // Cleanup
    };
  }, []);
  
  // Create fallback scene if no GLB loads
  const createFallbackScene = () => {
    // This will be rendered in the Canvas
  };
  
  return (
    <Canvas
      camera={{ 
        position: [0, 0, 8], 
        fov: 75 
      }}
      style={{
        width: '100%',
        height: '100%',
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 0,
      }}
      onCreated={({ add }) => {
        // Add stars field
        add({
          position: [-Math.random() * 100, -Math.random() * 100, -Math.random() * 100],
          args: [0.05],
          color: '#ffffff',
        });
      }}
    >
      <ambientLight intensity={0.5} color="#ffffff" />
      <directionalLight 
        position={[5, 10, 7]} 
        intensity={1.5} 
        color="#48C6FF"
      />
      <directionalLight 
        position={[-5, -10, -7]} 
        intensity={1.5} 
        color="#8B5CF6"
      />
      <OrbitControls 
        enableZoom={false} 
        enablePan={false} 
        rotateSpeed={0.5}
      />
      
      {/* Earth-like planet */}
      <mesh>
        <sphereGeometry args={[4, 64, 64]} />
        <meshStandardMaterial 
          map={{ color: '#1a2a4a' }}
          roughness={0.3}
          metalness={0.1}
        />
      </mesh>
      
      {/* Astronaut character - would be loaded from Tripo AI or GLB */}
      {/* Positioned to float in space */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, 0]}>
        {/* Placeholder for astronaut model - would be GLTF from Tripo AI */}
        <boxGeometry args=[1, 1.8, 0.5] />
        <meshStandardMaterial 
          color="#48C6FF"
          roughness={0.5}
          metalness={0.1}
        />
      </mesh>
      
      {/* Orbital rings */}
      <mesh position={[0, 0, 0]}>
        <torusGeometry args={[6, 1, 16, 64]} />
        <meshStandardMaterial 
          color="#8B5CF6"
          opacity={0.1}
          transparent
        />
      </mesh>
      
      {/* Glowing particles */}
      <group>
        <pointSize size={0.1} />
        <position>
          {[]} // Will be filled by stars module
        </position>
      </group>
    </Canvas>
  );
}
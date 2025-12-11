import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Augment React's JSX namespace to support R3F elements (React 18+)
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      mesh: any;
      boxGeometry: any;
      meshBasicMaterial: any;
    }
  }
}

// Augment global JSX namespace as a fallback
declare global {
  namespace JSX {
    interface IntrinsicElements {
      mesh: any;
      boxGeometry: any;
      meshBasicMaterial: any;
    }
  }
}

interface DeleteEffectProps {
  position: [number, number, number];
  color: string;
  onComplete: () => void;
}

export const DeleteEffect: React.FC<DeleteEffectProps> = ({ position, color, onComplete }) => {
  const ref = useRef<THREE.Mesh>(null);
  
  useFrame((state, delta) => {
    if (ref.current) {
      // Expand
      const expansionSpeed = 8;
      ref.current.scale.addScalar(delta * expansionSpeed);
      
      // Fade out
      const material = ref.current.material as THREE.MeshBasicMaterial;
      material.opacity -= delta * 2.5;
      
      if (material.opacity <= 0) {
        onComplete();
      }
    }
  });

  return (
    <mesh position={position} ref={ref}>
      <boxGeometry args={[1, 1, 1]} /> {/* Cube explosion looks blocky/lego-like */}
      <meshBasicMaterial color={color} transparent opacity={0.6} />
    </mesh>
  );
};
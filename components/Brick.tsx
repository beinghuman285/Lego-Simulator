import React, { useMemo, useRef, useState, useEffect } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BrickData } from '../types';
import { BRICK_HEIGHT, STUD_HEIGHT, STUD_RADIUS } from '../constants';

// Augment React's JSX namespace to support R3F elements (React 18+)
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      group: any;
      mesh: any;
      boxGeometry: any;
      meshStandardMaterial: any;
      cylinderGeometry: any;
      coneGeometry: any;
      sphereGeometry: any;
    }
  }
}

// Augment global JSX namespace as a fallback
declare global {
  namespace JSX {
    interface IntrinsicElements {
      group: any;
      mesh: any;
      boxGeometry: any;
      meshStandardMaterial: any;
      cylinderGeometry: any;
      coneGeometry: any;
      sphereGeometry: any;
    }
  }
}

interface BrickProps extends Omit<BrickData, 'id'> {
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
  onPointerMove?: (e: ThreeEvent<MouseEvent>) => void;
  transparent?: boolean;
  opacity?: number;
}

export const Brick: React.FC<BrickProps> = ({ 
  position, 
  rotation, 
  color, 
  size, 
  variant = 'default',
  onClick, 
  onPointerMove,
  transparent = false,
  opacity = 1
}) => {
  const [width, depth] = size;
  const groupRef = useRef<THREE.Group>(null);
  const scaleRef = useRef(0);
  
  // Animate in logic
  useFrame((state, delta) => {
    if (groupRef.current) {
        // Target scale is 1
        // Simple easing: move 10% closer to 1 every frame adjusted by delta
        // Using a spring-like logic or just fast lerp
        // If it's the ghost brick (transparent), we can snap or animate faster
        const speed = transparent ? 20 : 15;
        scaleRef.current = THREE.MathUtils.lerp(scaleRef.current, 1, delta * speed);
        
        // Apply scale
        groupRef.current.scale.setScalar(scaleRef.current);
    }
  });

  // Reset animation if variant/size changes (optional, but good for ghost brick switching)
  useEffect(() => {
    // Start slightly smaller to pop
    if (!transparent) scaleRef.current = 0.1;
  }, [variant, width, depth, transparent]);


  // Generate stud positions based on size
  const studs = useMemo(() => {
    // Some variants might not have studs on top
    if (variant === 'tree' || variant === 'flower') return [];

    const s = [];
    for (let i = 0; i < width; i++) {
      for (let j = 0; j < depth; j++) {
        s.push({
          x: i - (width - 1) / 2,
          z: j - (depth - 1) / 2,
        });
      }
    }
    return s;
  }, [width, depth, variant]);

  // Render logic based on variant
  const renderGeometry = () => {
    switch (variant) {
      case 'tree':
        return (
          <group position={[0, BRICK_HEIGHT, 0]}> 
            {/* Trunk */}
            <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.3, 0.4, 1.5, 8]} />
              <meshStandardMaterial color="#5D4037" transparent={transparent} opacity={opacity} />
            </mesh>
            {/* Leaves */}
            <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
              <coneGeometry args={[1.2, 2.5, 8]} />
              <meshStandardMaterial color="#2E7D32" transparent={transparent} opacity={opacity} />
            </mesh>
             {/* Base Plate for Tree to sit on studs */}
            // <mesh position={[0, -1, 0]} castShadow receiveShadow>
            //      <boxGeometry args={[width, BRICK_HEIGHT, depth]} />
            //      <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} />
            // </mesh>
          </group>
        );
      
      case 'flower':
        return (
          <group>
             {/* Base */}
            // <mesh castShadow receiveShadow>
            //     <boxGeometry args={[width, BRICK_HEIGHT, depth]} />
            //     <meshStandardMaterial color="#22c55e" transparent={transparent} opacity={opacity} />
            // </mesh>
             {/* Stem */}
            <mesh position={[0, BRICK_HEIGHT/2 + 0.3, 0]} castShadow receiveShadow>
               <cylinderGeometry args={[0.05, 0.05, 0.6, 6]} />
               <meshStandardMaterial color="#22c55e" transparent={transparent} opacity={opacity} />
            </mesh>
            {/* Petals */}
            <mesh position={[0, BRICK_HEIGHT/2 + 0.6, 0]} castShadow receiveShadow>
               <cylinderGeometry args={[0.25, 0.1, 0.2, 5]} />
               <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} />
            </mesh>
          </group>
        );

      case 'door':
        return (
          <group position={[0, BRICK_HEIGHT, 0]}>
             {/* Frame Left */}
             <mesh position={[-(width/2) + 0.25, 0, 0]} castShadow receiveShadow>
               <boxGeometry args={[0.5, 3 * BRICK_HEIGHT, 0.5]} />
               <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} />
             </mesh>
             {/* Frame Right */}
             <mesh position={[(width/2) - 0.25, 0, 0]} castShadow receiveShadow>
               <boxGeometry args={[0.5, 3 * BRICK_HEIGHT, 0.5]} />
               <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} />
             </mesh>
             {/* Frame Top */}
             <mesh position={[0, 1.5 * BRICK_HEIGHT - 0.25, 0]} castShadow receiveShadow>
                <boxGeometry args={[width, 0.5, 0.5]} />
                <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} />
             </mesh>
             {/* Door Panel (Inner) */}
             <mesh position={[0, 0, 0]}>
                <boxGeometry args={[width - 1.2, 2.8 * BRICK_HEIGHT, 0.2]} />
                <meshStandardMaterial color="#A1887F" transparent={transparent} opacity={opacity ? opacity * 0.9 : 0.9} />
             </mesh>
             {/* Knob */}
             <mesh position={[0.5, 0, 0.15]}>
                <sphereGeometry args={[0.15, 8, 8]} />
                <meshStandardMaterial color="#FFD700" />
             </mesh>
          </group>
        );

      case 'window':
        return (
          <group position={[0, BRICK_HEIGHT * 0.5, 0]}>
            {/* Frame Bottom */}
            <mesh position={[0, -BRICK_HEIGHT + 0.25, 0]} castShadow receiveShadow>
                 <boxGeometry args={[width, 0.5, depth]} />
                 <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} />
            </mesh>
            {/* Frame Top */}
            <mesh position={[0, BRICK_HEIGHT - 0.25, 0]} castShadow receiveShadow>
                 <boxGeometry args={[width, 0.5, depth]} />
                 <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} />
            </mesh>
            {/* Frame Sides */}
            <mesh position={[-(width/2) + 0.25, 0, 0]} castShadow receiveShadow>
                 <boxGeometry args={[0.5, 2 * BRICK_HEIGHT, depth]} />
                 <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} />
            </mesh>
            <mesh position={[(width/2) - 0.25, 0, 0]} castShadow receiveShadow>
                 <boxGeometry args={[0.5, 2 * BRICK_HEIGHT, depth]} />
                 <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} />
            </mesh>
            {/* Glass */}
            <mesh position={[0, 0, 0]}>
                <boxGeometry args={[width - 1, 1.5 * BRICK_HEIGHT, 0.1]} />
                <meshStandardMaterial color="#87CEEB" transparent opacity={0.4} roughness={0.1} metalness={0.8} />
            </mesh>
          </group>
        );

      case 'default':
      default:
        return (
           <mesh
             position={[0, 0, 0]}
             onClick={onClick}
             onPointerMove={onPointerMove}
             castShadow
             receiveShadow
           >
             <boxGeometry args={[width, BRICK_HEIGHT, depth]} />
             <meshStandardMaterial 
                 color={color} 
                 roughness={0.2} 
                 metalness={0.1}
                 transparent={transparent}
                 opacity={opacity}
             />
           </mesh>
        );
    }
  };

  return (
    <group ref={groupRef} position={position} rotation={[0, rotation, 0]} scale={[0,0,0]}>
      {renderGeometry()}

      {/* Studs (Only for default or base-containing items) */}
      {studs.map((stud, idx) => (
        <mesh
          key={idx}
          position={[stud.x, BRICK_HEIGHT / 2 + STUD_HEIGHT / 2, stud.z]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[STUD_RADIUS, STUD_RADIUS, STUD_HEIGHT, 16]} />
          <meshStandardMaterial 
            color={color} 
            roughness={0.2} 
            metalness={0.1} 
            transparent={transparent}
            opacity={opacity}
        />
        </mesh>
      ))}
    </group>
  );
};

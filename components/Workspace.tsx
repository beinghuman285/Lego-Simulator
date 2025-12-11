import React, { useState, useRef, useCallback } from 'react';
import { Canvas, ThreeEvent } from '@react-three/fiber';
import { OrbitControls, Grid, Environment, ContactShadows } from '@react-three/drei';
import { Vector3 } from 'three';
import { Brick } from './Brick';
import { DeleteEffect } from './Effects';
import { BrickData, BrickVariant } from '../types';
import { BRICK_HEIGHT } from '../constants';
import * as THREE from 'three';

// Augment React's JSX namespace to support R3F elements (React 18+)
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      ambientLight: any;
      directionalLight: any;
      mesh: any;
      planeGeometry: any;
      meshStandardMaterial: any;
    }
  }
}

// Augment global JSX namespace as a fallback
declare global {
  namespace JSX {
    interface IntrinsicElements {
      ambientLight: any;
      directionalLight: any;
      mesh: any;
      planeGeometry: any;
      meshStandardMaterial: any;
    }
  }
}

interface WorkspaceProps {
  bricks: BrickData[];
  setBricks: React.Dispatch<React.SetStateAction<BrickData[]>>;
  selectedColor: string;
  selectedSize: [number, number];
  selectedVariant: BrickVariant;
  mode: 'build' | 'delete';
  rotation: number;
  setRotation: React.Dispatch<React.SetStateAction<number>>;
}

const WorkspaceContent: React.FC<WorkspaceProps> = ({ 
  bricks, 
  setBricks, 
  selectedColor, 
  selectedSize,
  selectedVariant,
  mode,
  rotation,
  setRotation
}) => {
  const [hoverPosition, setHoverPosition] = useState<[number, number, number] | null>(null);
  const [effects, setEffects] = useState<{ id: string; position: [number, number, number]; color: string }[]>([]);

  // Keyboard shortcut for rotation
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') {
        setRotation(prev => (prev + Math.PI / 2) % Math.PI);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setRotation]);

  const handlePointerMove = useCallback((e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (mode === 'delete') {
      setHoverPosition(null);
      return;
    }

    // Determine snap position
    // If we hit a face of a brick, we need to stack on top or side.
    // If we hit the floor, we snap to grid.

    let x = 0, y = 0, z = 0;

    if (e.object.name === 'ground') {
        // Floor logic
        x = Math.round(e.point.x);
        z = Math.round(e.point.z);
        y = BRICK_HEIGHT / 2; // Center of the brick sits at half height
    } else {
        // Brick logic: Add the normal to the position
        if (!e.face) return;
        
        const normal = e.face.normal;
        const p = e.point.clone().add(normal.clone().multiplyScalar(0.5));
        
        x = Math.round(p.x);
        z = Math.round(p.z);
        
        // Height snapping
        const layer = Math.round((p.y - BRICK_HEIGHT/2) / BRICK_HEIGHT);
        y = BRICK_HEIGHT/2 + layer * BRICK_HEIGHT;
    }

    setHoverPosition([x, y, z]);
  }, [mode]);

  const handlePointerOut = useCallback(() => {
    setHoverPosition(null);
  }, []);

  const handleClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 2) return; // Prevent click on drag

    if (mode === 'delete') {
      return; 
    }

    if (hoverPosition) {
      const newBrick: BrickData = {
        id: crypto.randomUUID(),
        position: hoverPosition,
        rotation: rotation,
        color: selectedColor,
        size: selectedSize,
        variant: selectedVariant,
      };
      setBricks(prev => [...prev, newBrick]);
    }
  }, [hoverPosition, rotation, selectedColor, selectedSize, selectedVariant, setBricks, mode]);

  const handleBrickClick = (e: ThreeEvent<MouseEvent>, id: string) => {
    if (mode === 'delete') {
      e.stopPropagation();
      const brick = bricks.find(b => b.id === id);
      if (brick) {
        // Add delete effect
        setEffects(prev => [
            ...prev, 
            { id: crypto.randomUUID(), position: brick.position, color: brick.color }
        ]);
        // Remove brick
        setBricks(prev => prev.filter(b => b.id !== id));
      }
    }
  };

  const removeEffect = (id: string) => {
    setEffects(prev => prev.filter(e => e.id !== id));
  };

  return (
    <>
      <OrbitControls makeDefault maxPolarAngle={Math.PI / 2.1} />
      
      <ambientLight intensity={0.7} />
      <directionalLight 
        position={[10, 20, 10]} 
        intensity={1.5} 
        castShadow 
        shadow-mapSize={[1024, 1024]} 
      />
      <Environment preset="city" />

      {/* Ground Plane */}
      <mesh 
        name="ground" 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, 0, 0]} 
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
        receiveShadow
      >
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#222" transparent opacity={0.4} />
      </mesh>
      <Grid infiniteGrid sectionColor="#444" cellColor="#333" position={[0, 0.01, 0]} args={[10, 10]} />

      {/* Placed Bricks */}
      {bricks.map((brick) => (
        <Brick
          key={brick.id}
          {...brick}
          onPointerMove={handlePointerMove}
          onClick={(e) => handleBrickClick(e, brick.id)}
        />
      ))}

      {/* Visual Effects */}
      {effects.map((effect) => (
        <DeleteEffect 
            key={effect.id} 
            position={effect.position} 
            color={effect.color} 
            onComplete={() => removeEffect(effect.id)} 
        />
      ))}

      {/* Ghost Brick */}
      {hoverPosition && mode === 'build' && (
        <Brick
          position={hoverPosition}
          rotation={rotation}
          color={selectedColor}
          size={selectedSize}
          variant={selectedVariant}
          transparent
          opacity={0.5}
        />
      )}
      
      <ContactShadows resolution={1024} scale={50} blur={2} opacity={0.5} far={10} color="#000000" />
    </>
  );
};

export const Workspace: React.FC<WorkspaceProps> = (props) => {
  return (
    <div className="w-full h-full relative bg-gray-900">
      <Canvas shadows camera={{ position: [5, 5, 5], fov: 45 }}>
        <WorkspaceContent {...props} />
      </Canvas>
      <div className="absolute top-4 left-4 text-white/50 text-sm pointer-events-none select-none">
        <p>LMB to Place/Remove • RMB to Rotate View • Scroll to Zoom</p>
        <p>Press 'R' or use the Rotate button to Rotate Brick</p>
      </div>
    </div>
  );
};


import React, { useState } from 'react';
import { Workspace } from './components/Workspace';
import { Toolbar, GeminiAssistant, ChallengeDisplay } from './components/UI';
import { BrickData, BrickVariant } from './types';
import { AVAILABLE_COLORS, BRICK_TYPES } from './constants';
import { generateBuildingChallenge } from './services/geminiService';

function App() {
  const [bricks, setBricks] = useState<BrickData[]>([]);
  const [selectedColor, setSelectedColor] = useState(AVAILABLE_COLORS[0]);
  const [selectedSize, setSelectedSize] = useState<[number, number]>(BRICK_TYPES[0].size);
  const [selectedVariant, setSelectedVariant] = useState<BrickVariant>('default');
  const [mode, setMode] = useState<'build' | 'delete'>('build');
  const [rotation, setRotation] = useState(0);
  
  // Challenge State
  const [currentChallenge, setCurrentChallenge] = useState<string | null>(null);
  const [isGeneratingChallenge, setIsGeneratingChallenge] = useState(false);

  const handleClear = () => {
    if (window.confirm("Are you sure you want to clear the entire workspace?")) {
      setBricks([]);
    }
  };

  const handleGetChallenge = async () => {
    if (isGeneratingChallenge) return;
    setIsGeneratingChallenge(true);
    const challenge = await generateBuildingChallenge();
    setCurrentChallenge(challenge);
    setIsGeneratingChallenge(false);
  };

  return (
    <div className="w-full h-full text-white font-sans antialiased overflow-hidden selection:bg-indigo-500/30">
      
      {/* 3D Scene */}
      <Workspace 
        bricks={bricks} 
        setBricks={setBricks}
        selectedColor={selectedColor}
        selectedSize={selectedSize}
        selectedVariant={selectedVariant}
        mode={mode}
        rotation={rotation}
        setRotation={setRotation}
      />

      {/* Overlay UI */}
      <ChallengeDisplay 
        challenge={currentChallenge} 
        onDismiss={() => setCurrentChallenge(null)} 
      />
      
      <GeminiAssistant bricks={bricks} />
      
      <Toolbar 
        selectedColor={selectedColor}
        setSelectedColor={setSelectedColor}
        selectedSize={selectedSize}
        setSelectedSize={setSelectedSize}
        selectedVariant={selectedVariant}
        setSelectedVariant={setSelectedVariant}
        mode={mode}
        setMode={setMode}
        onClear={handleClear}
        onRotate={() => setRotation(prev => (prev + Math.PI / 2) % Math.PI)}
        onGetChallenge={handleGetChallenge}
        isGeneratingChallenge={isGeneratingChallenge}
      />
    </div>
  );
}

export default App;

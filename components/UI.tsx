
import React, { useState, useRef, useEffect } from 'react';
import { Trash2, Box, Send, Sparkles, Loader2, RefreshCw, RotateCw, Trophy, Check, X, Trees, DoorOpen, Palette, Hammer, Grid3X3, MousePointer2 } from 'lucide-react';
import { AVAILABLE_COLORS, BRICK_TYPES } from '../constants';
import { generateCreativeIdea } from '../services/geminiService';
import { ChatMessage, BrickData, BrickVariant } from '../types';

interface ToolbarProps {
  selectedColor: string;
  setSelectedColor: (c: string) => void;
  selectedSize: [number, number];
  setSelectedSize: (s: [number, number]) => void;
  selectedVariant: BrickVariant;
  setSelectedVariant: (v: BrickVariant) => void;
  mode: 'build' | 'delete';
  setMode: (m: 'build' | 'delete') => void;
  onClear: () => void;
  onRotate: () => void;
  onGetChallenge: () => void;
  isGeneratingChallenge: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  selectedColor,
  setSelectedColor,
  selectedSize,
  setSelectedSize,
  selectedVariant,
  setSelectedVariant,
  mode,
  setMode,
  onClear,
  onRotate,
  onGetChallenge,
  isGeneratingChallenge
}) => {
  const [activeCategory, setActiveCategory] = useState<'basic' | 'special'>('basic');

  // Filter bricks based on category for cleaner UI
  const filteredBricks = BRICK_TYPES.filter(b => 
    activeCategory === 'special' ? (b.variant !== 'default') : (b.variant === 'default')
  );

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 w-full max-w-screen-lg px-4 pointer-events-none z-50">
      
      {/* 1. Brick Selection Bar */}
      <div className="pointer-events-auto bg-gray-900/80 backdrop-blur-xl border border-white/10 p-2 rounded-2xl flex flex-col gap-2 shadow-2xl w-full max-w-2xl animate-in slide-in-from-bottom-5 fade-in duration-500">
        
        {/* Category Tabs */}
        <div className="flex gap-1 bg-black/20 p-1 rounded-xl w-fit mx-auto">
          <button 
            onClick={() => setActiveCategory('basic')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${activeCategory === 'basic' ? 'bg-white/10 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <Grid3X3 size={12} /> Standard Bricks
          </button>
          <button 
            onClick={() => setActiveCategory('special')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${activeCategory === 'special' ? 'bg-white/10 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <Sparkles size={12} /> Special Items
          </button>
        </div>

        {/* Scrollable List */}
        <div className="flex gap-2 overflow-x-auto pb-2 px-1 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent justify-start md:justify-center">
           {filteredBricks.map((type) => {
             const isSelected = selectedSize[0] === type.size[0] && 
                                selectedSize[1] === type.size[1] && 
                                selectedVariant === (type.variant || 'default');
             
             return (
                <button
                key={type.label}
                onClick={() => {
                    setSelectedSize(type.size);
                    setSelectedVariant(type.variant || 'default');
                }}
                className={`
                  group relative px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex flex-col items-center gap-1 min-w-[60px] border border-transparent
                  ${isSelected
                    ? 'bg-blue-600/20 border-blue-500/50 text-blue-200 shadow-[0_0_15px_rgba(59,130,246,0.3)] scale-105'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white hover:border-white/20'
                  }
                `}
                >
                {/* Icon Preview */}
                <div className={`mb-0.5 ${isSelected ? 'text-blue-400' : 'text-gray-500 group-hover:text-gray-300'}`}>
                   {type.variant === 'tree' ? <Trees size={18} /> : 
                    type.variant === 'door' ? <DoorOpen size={18} /> : 
                    type.variant === 'window' ? <Box size={18} className="opacity-50" /> :
                    <Box size={16} strokeWidth={2.5} />
                   }
                </div>
                <span>{type.label}</span>
                
                {/* Active Indicator Dot */}
                {isSelected && <div className="absolute -bottom-1 w-1 h-1 bg-blue-400 rounded-full" />}
                </button>
             );
          })}
        </div>
      </div>

      {/* 2. Main Control Deck (Colors & Actions) */}
      <div className="pointer-events-auto bg-gray-900/90 backdrop-blur-xl border border-white/10 p-3 rounded-2xl flex flex-wrap items-center justify-center gap-4 shadow-2xl animate-in slide-in-from-bottom-0 fade-in duration-700 delay-100">
        
        {/* Mode Switcher */}
        <div className="flex bg-black/40 rounded-xl p-1 border border-white/5">
          <button
            onClick={() => setMode('build')}
            className={`p-2.5 rounded-lg transition-all flex items-center gap-2 ${mode === 'build' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
            title="Build Mode"
          >
            <Hammer size={18} />
          </button>
          <button
            onClick={() => setMode('delete')}
            className={`p-2.5 rounded-lg transition-all flex items-center gap-2 ${mode === 'delete' ? 'bg-red-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
            title="Delete Mode"
          >
            <Trash2 size={18} />
          </button>
        </div>

        <div className="w-px h-8 bg-white/10" />

        {/* Color Palette */}
        <div className="flex gap-2 items-center px-2">
            <Palette size={16} className="text-gray-500 mr-1" />
            <div className="flex gap-2">
                {AVAILABLE_COLORS.map((color) => (
                <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`w-6 h-6 rounded-md transition-all duration-300 relative group ${
                    selectedColor === color ? 'scale-125 ring-2 ring-white ring-offset-2 ring-offset-gray-900 z-10' : 'hover:scale-110 hover:z-10 opacity-70 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: color }}
                    title={color}
                >
                    {selectedColor === color && <div className="absolute inset-0 bg-white/20 animate-pulse rounded-md" />}
                </button>
                ))}
            </div>
        </div>

        <div className="w-px h-8 bg-white/10" />

        {/* Actions */}
        <div className="flex items-center gap-2">
            <button
            onClick={onRotate}
            className="p-2.5 rounded-xl bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white transition-all hover:rotate-90 active:scale-95 border border-transparent hover:border-white/10"
            title="Rotate Brick (R)"
            >
            <RotateCw size={18} />
            </button>

            <button
            onClick={onGetChallenge}
            disabled={isGeneratingChallenge}
            className={`p-2.5 rounded-xl transition-all border border-transparent ${
                isGeneratingChallenge 
                ? 'bg-yellow-500/10 text-yellow-500' 
                : 'bg-white/5 text-yellow-500 hover:bg-yellow-500/20 hover:text-yellow-400 hover:border-yellow-500/30'
            }`}
            title="Get a Challenge"
            >
            {isGeneratingChallenge ? <Loader2 size={18} className="animate-spin"/> : <Trophy size={18} />}
            </button>

            <button 
                onClick={onClear}
                className="p-2.5 rounded-xl bg-white/5 text-gray-400 hover:bg-red-500/20 hover:text-red-400 transition-all hover:border-red-500/30 border border-transparent active:scale-95"
                title="Clear All"
            >
                <RefreshCw size={18} />
            </button>
        </div>

      </div>
    </div>
  );
};

export const ChallengeDisplay: React.FC<{ challenge: string | null; onDismiss: () => void }> = ({ challenge, onDismiss }) => {
  if (!challenge) return null;
  return (
    <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 animate-in slide-in-from-top-4 zoom-in-95 duration-500 w-[90%] max-w-lg pointer-events-none">
       <div className="bg-neutral-900/90 backdrop-blur-md rounded-2xl p-5 shadow-2xl border border-yellow-500/30 flex items-start gap-4 pointer-events-auto relative overflow-hidden">
          {/* Decorative Glow */}
          <div className="absolute -top-10 -left-10 w-32 h-32 bg-yellow-500/20 rounded-full blur-3xl" />
          
          <div className="p-3 bg-yellow-500/20 rounded-xl shrink-0 border border-yellow-500/20 relative z-10">
            <Trophy size={24} className="text-yellow-400" />
          </div>
          <div className="flex-1 relative z-10">
             <h4 className="text-xs text-yellow-500/80 font-bold uppercase tracking-wider mb-1">Building Challenge</h4>
             <p className="text-white font-medium text-lg leading-snug">{challenge}</p>
          </div>
          <button 
            onClick={onDismiss} 
            className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors shrink-0 relative z-10"
            title="Dismiss"
          >
            <X size={20} />
          </button>
       </div>
    </div>
  )
}

interface AssistantProps {
  bricks: BrickData[];
}

export const GeminiAssistant: React.FC<AssistantProps> = ({ bricks }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Hi! Need a building idea? Ask me!' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const apiHistory = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
    }));

    const contextPrompt = `
      [Context: The user has placed ${bricks.length} bricks so far.]
      ${userMsg.text}
    `;

    const responseText = await generateCreativeIdea(contextPrompt, apiHistory);
    
    setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    setIsLoading(false);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`absolute top-6 right-6 p-3.5 rounded-2xl shadow-2xl transition-all duration-300 z-30 group flex items-center gap-0 overflow-hidden ${
            isOpen ? 'bg-indigo-600 text-white w-12' : 'bg-gray-900/80 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600 hover:text-white hover:w-32 hover:gap-2'
        }`}
      >
        <Sparkles size={20} className={isOpen ? '' : 'shrink-0'} />
        <span className={`whitespace-nowrap font-bold text-sm opacity-0 group-hover:opacity-100 transition-all duration-300 ${isOpen ? 'hidden' : 'block'}`}>
            Ask AI
        </span>
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div className="absolute top-20 right-6 w-80 h-[500px] bg-gray-900/95 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right-10 fade-in duration-300 z-30">
          <div className="p-4 border-b border-white/10 bg-white/5 flex justify-between items-center">
            <h3 className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 flex items-center gap-2">
              <Sparkles size={16} />
              Brick Architect AI
            </h3>
            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white transition-colors">
                <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-white/20">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-none'
                      : 'bg-white/10 text-gray-100 rounded-bl-none border border-white/5'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white/10 rounded-2xl px-4 py-3 rounded-bl-none flex items-center gap-2">
                  <Loader2 size={14} className="animate-spin text-purple-400" />
                  <span className="text-xs text-gray-400">Thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 border-t border-white/10 bg-white/5">
            <div className="relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask for an idea..."
                className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-4 pr-10 text-sm text-white focus:outline-none focus:border-indigo-500 transition-all placeholder:text-gray-600"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-indigo-400 disabled:opacity-50 transition-colors"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

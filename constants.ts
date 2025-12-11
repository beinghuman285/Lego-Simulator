
import { BrickType } from './types';

export const BRICK_HEIGHT = 1.2;
export const STUD_HEIGHT = 0.2;
export const STUD_RADIUS = 0.35;

export const AVAILABLE_COLORS = [
  '#ef4444', // Red
  '#3b82f6', // Blue
  '#22c55e', // Green
  '#eab308', // Yellow
  '#ffffff', // White
  '#1f2937', // Dark Grey
  '#9333ea', // Purple
  '#ec4899', // Pink
  '#f97316', // Orange
  '#9ca3af', // Light Grey
  '#78350f', // Brown
  '#000000', // Black
];

export const BRICK_TYPES: BrickType[] = [
  // Standard Bricks
  { label: '1x1', size: [1, 1], variant: 'default' },
  { label: '1x2', size: [1, 2], variant: 'default' },
  { label: '1x3', size: [1, 3], variant: 'default' },
  { label: '1x4', size: [1, 4], variant: 'default' },
  { label: '1x6', size: [1, 6], variant: 'default' },
  { label: '1x8', size: [1, 8], variant: 'default' },
  { label: '2x2', size: [2, 2], variant: 'default' },
  { label: '2x3', size: [2, 3], variant: 'default' },
  { label: '2x4', size: [2, 4], variant: 'default' },
  { label: '2x6', size: [2, 6], variant: 'default' },
  { label: '2x8', size: [2, 8], variant: 'default' },
  { label: '4x4', size: [4, 4], variant: 'default' },
  
  // Special Items
  { label: 'Tree', size: [2, 2], variant: 'tree' },
  { label: 'Flower', size: [1, 1], variant: 'flower' },
  { label: 'Door', size: [1, 4], variant: 'door' },
  { label: 'Window', size: [1, 4], variant: 'window' },
];

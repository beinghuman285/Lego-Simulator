
export type BrickVariant = 'default' | 'tree' | 'flower' | 'door' | 'window';

export interface BrickData {
  id: string;
  position: [number, number, number];
  rotation: number; // 0 or Math.PI / 2
  color: string;
  size: [number, number]; // [width, depth] in "studs"
  variant?: BrickVariant;
}

export interface BrickType {
  label: string;
  size: [number, number];
  variant?: BrickVariant;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

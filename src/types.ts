export interface DesignSettings {
  gridWidth: number;
  gridHeight: number;
  tileSize: number;
  ambient: number;        // 0–1
  contrast: number;       // 0–1
  viewerAngle: number;    // degrees 0–179
  isPlaying: boolean;
  animationSpeed: number; // degrees per second
  showOverlay: boolean;
  selectedAngle: number;  // degrees
}

export interface AngleEntry {
  angle: number;
  label: string;
  color: string; // used for palette swatch highlight and overlay tint
}

export const DEFAULT_ANGLES: AngleEntry[] = [
  { angle: 0,   label: '0°',   color: '#e74c3c' },
  { angle: 30,  label: '30°',  color: '#e67e22' },
  { angle: 45,  label: '45°',  color: '#f1c40f' },
  { angle: 60,  label: '60°',  color: '#a8b400' },
  { angle: 90,  label: '90°',  color: '#2ecc71' },
  { angle: 120, label: '120°', color: '#1abc9c' },
  { angle: 150, label: '150°', color: '#3498db' },
]

export interface DesignJSON {
  version: number;
  gridWidth: number;
  gridHeight: number;
  tileSize: number;
  grid: number[];
}

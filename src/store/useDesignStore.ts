import { create } from 'zustand'
import { DEFAULT_ANGLES, type DesignJSON, type DesignSettings } from '../types'
import { randomPattern } from '../utils/patterns'

interface DesignStore {
  settings: DesignSettings
  grid: Float32Array

  setSetting: <K extends keyof DesignSettings>(key: K, value: DesignSettings[K]) => void
  paintTile: (x: number, y: number) => void
  applyPattern: (pattern: Float32Array) => void
  clearGrid: () => void
  randomizeGrid: () => void
  resizeGrid: (newW: number, newH: number) => void
  incrementViewerAngle: (deltaDeg: number) => void
  loadDesign: (json: DesignJSON) => void
}

const DEFAULT_SETTINGS: DesignSettings = {
  gridWidth: 20,
  gridHeight: 20,
  tileSize: 24,
  ambient: 0.05,
  contrast: 0.95,
  viewerAngle: 0,
  isPlaying: false,
  animationSpeed: 30,
  showOverlay: false,
  selectedAngle: 0,
}

function makeGrid(w: number, h: number): Float32Array {
  return new Float32Array(w * h) // all zeros = 0°
}

export const useDesignStore = create<DesignStore>((set) => ({
  settings: { ...DEFAULT_SETTINGS },
  grid: makeGrid(DEFAULT_SETTINGS.gridWidth, DEFAULT_SETTINGS.gridHeight),

  setSetting: (key, value) =>
    set((state) => ({ settings: { ...state.settings, [key]: value } })),

  paintTile: (x, y) =>
    set((state) => {
      const { gridWidth, gridHeight, selectedAngle } = state.settings
      if (x < 0 || x >= gridWidth || y < 0 || y >= gridHeight) return state
      const next = new Float32Array(state.grid)
      next[y * gridWidth + x] = selectedAngle
      return { grid: next }
    }),

  applyPattern: (pattern) =>
    set({ grid: new Float32Array(pattern) }),

  clearGrid: () =>
    set((state) =>
      ({ grid: makeGrid(state.settings.gridWidth, state.settings.gridHeight) })),

  randomizeGrid: () =>
    set((state) => {
      const { gridWidth, gridHeight } = state.settings
      return { grid: randomPattern(gridWidth, gridHeight) }
    }),

  resizeGrid: (newW, newH) =>
    set((state) => {
      const { gridWidth, gridHeight } = state.settings
      const oldGrid = state.grid
      const newGrid = new Float32Array(newW * newH)
      const copyW = Math.min(newW, gridWidth)
      const copyH = Math.min(newH, gridHeight)
      for (let y = 0; y < copyH; y++) {
        for (let x = 0; x < copyW; x++) {
          newGrid[y * newW + x] = oldGrid[y * gridWidth + x]
        }
      }
      return {
        grid: newGrid,
        settings: { ...state.settings, gridWidth: newW, gridHeight: newH },
      }
    }),

  incrementViewerAngle: (deltaDeg) =>
    set((state) => {
      const next = (state.settings.viewerAngle + deltaDeg) % 180
      return { settings: { ...state.settings, viewerAngle: next < 0 ? next + 180 : next } }
    }),

  loadDesign: (json) =>
    set((state) => {
      const grid = new Float32Array(json.grid)
      return {
        grid,
        settings: {
          ...state.settings,
          gridWidth: json.gridWidth,
          gridHeight: json.gridHeight,
          tileSize: json.tileSize,
        },
      }
    }),
}))

// Derived selector: color for a given angle (falls back to white)
export function angleColor(angle: number): string {
  const entry = DEFAULT_ANGLES.find((a) => a.angle === angle)
  return entry?.color ?? '#ffffff'
}

import JSZip from 'jszip'
import { computeIntensity } from './polarization'
import type { DesignJSON, DesignSettings } from '../types'

// ---------------------------------------------------------------------------
// PNG export
// ---------------------------------------------------------------------------

export function exportPNG(canvas: HTMLCanvasElement, filename = 'polarizer-frame.png'): void {
  const link = document.createElement('a')
  link.download = filename
  link.href = canvas.toDataURL('image/png')
  link.click()
}

// ---------------------------------------------------------------------------
// JSON save / load
// ---------------------------------------------------------------------------

export function saveJSON(design: DesignJSON, filename = 'polarizer-design.json'): void {
  const blob = new Blob([JSON.stringify(design, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.download = filename
  link.href = url
  link.click()
  URL.revokeObjectURL(url)
}

export function loadJSON(file: File): Promise<DesignJSON> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string) as DesignJSON
        resolve(json)
      } catch {
        reject(new Error('Invalid JSON file'))
      }
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsText(file)
  })
}

// ---------------------------------------------------------------------------
// Animation ZIP export
// ---------------------------------------------------------------------------

/**
 * Renders `frameCount` evenly-spaced frames across 0–179° and packages them
 * into a ZIP of PNGs. Uses an off-screen canvas.
 */
export async function exportAnimationZIP(
  grid: Float32Array,
  settings: DesignSettings,
  frameCount = 36,
): Promise<void> {
  const { gridWidth, gridHeight, tileSize, ambient, contrast } = settings
  const w = gridWidth * tileSize
  const h = gridHeight * tileSize

  const offscreen = document.createElement('canvas')
  offscreen.width = w
  offscreen.height = h
  const ctx = offscreen.getContext('2d')!

  const zip = new JSZip()
  const folder = zip.folder('frames')!

  for (let f = 0; f < frameCount; f++) {
    const viewerAngle = (f / frameCount) * 180

    // Render frame
    ctx.clearRect(0, 0, w, h)
    for (let y = 0; y < gridHeight; y++) {
      for (let x = 0; x < gridWidth; x++) {
        const tileAngle = grid[y * gridWidth + x]
        const intensity = computeIntensity(tileAngle, viewerAngle, ambient, contrast)
        const v = Math.round(intensity * 255)
        ctx.fillStyle = `rgb(${v},${v},${v})`
        ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize)
      }
    }

    // toBlob is async; convert via toDataURL instead for simplicity
    const dataURL = offscreen.toDataURL('image/png')
    const base64 = dataURL.split(',')[1]
    const frameIndex = String(f).padStart(3, '0')
    folder.file(`frame_${frameIndex}_${Math.round(viewerAngle)}deg.png`, base64, { base64: true })
  }

  const blob = await zip.generateAsync({ type: 'blob' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.download = 'polarizer-animation.zip'
  link.href = url
  link.click()
  URL.revokeObjectURL(url)
}

// ---------------------------------------------------------------------------
// Angle-group export
// ---------------------------------------------------------------------------

/**
 * Returns a record mapping each angle (as string key) to the list of [x, y]
 * tile coordinates that carry that angle. Useful for fabrication: cut all
 * 0° pieces together, all 45° pieces together, etc.
 */
export function exportAngleGroups(
  grid: Float32Array,
  gridWidth: number,
  gridHeight: number,
): Record<string, [number, number][]> {
  const groups: Record<string, [number, number][]> = {}
  for (let y = 0; y < gridHeight; y++) {
    for (let x = 0; x < gridWidth; x++) {
      const angle = String(grid[y * gridWidth + x])
      if (!groups[angle]) groups[angle] = []
      groups[angle].push([x, y])
    }
  }
  return groups
}

export function saveAngleGroupsJSON(
  groups: Record<string, [number, number][]>,
  filename = 'polarizer-angle-groups.json',
): void {
  const blob = new Blob([JSON.stringify(groups, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.download = filename
  link.href = url
  link.click()
  URL.revokeObjectURL(url)
}

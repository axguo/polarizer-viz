import { useEffect, useRef, useState, useCallback } from 'react'
import { useDesignStore, angleColor } from '../store/useDesignStore'
import { computeIntensity } from '../utils/polarization'
import { registerCanvas } from './ControlsPanel'

export function CanvasRenderer() {
  const grid = useDesignStore((s) => s.grid)
  const settings = useDesignStore((s) => s.settings)
  const paintTile = useDesignStore((s) => s.paintTile)

  const { gridWidth, gridHeight, tileSize, viewerAngle, ambient, contrast, showOverlay } = settings

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isPainting, setIsPainting] = useState(false)

  // Register canvas with ControlsPanel for PNG export
  useEffect(() => {
    registerCanvas(canvasRef.current)
    return () => registerCanvas(null)
  }, [])

  // Draw whenever relevant state changes
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const w = gridWidth * tileSize
    const h = gridHeight * tileSize
    canvas.width = w
    canvas.height = h

    for (let y = 0; y < gridHeight; y++) {
      for (let x = 0; x < gridWidth; x++) {
        const tileAngle = grid[y * gridWidth + x]
        const intensity = computeIntensity(tileAngle, viewerAngle, ambient, contrast)
        const v = Math.round(intensity * 255)

        // Grayscale tile — structured as a function call so shapes can be
        // swapped later (e.g. circles, hexagons, SVG regions)
        drawTile(ctx, x, y, tileSize, v)

        if (showOverlay) {
          drawOverlay(ctx, x, y, tileSize, tileAngle)
        }
      }
    }
  }, [grid, viewerAngle, tileSize, gridWidth, gridHeight, ambient, contrast, showOverlay])

  // Convert mouse position to tile coordinates
  const getTile = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>): [number, number] => {
      const rect = canvasRef.current!.getBoundingClientRect()
      const tx = Math.floor((e.clientX - rect.left) / tileSize)
      const ty = Math.floor((e.clientY - rect.top) / tileSize)
      return [tx, ty]
    },
    [tileSize],
  )

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      setIsPainting(true)
      const [tx, ty] = getTile(e)
      paintTile(tx, ty)
    },
    [getTile, paintTile],
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isPainting) return
      const [tx, ty] = getTile(e)
      paintTile(tx, ty)
    },
    [isPainting, getTile, paintTile],
  )

  const stopPainting = useCallback(() => setIsPainting(false), [])

  return (
    <div className="canvas-wrapper">
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopPainting}
        onMouseLeave={stopPainting}
        style={{ cursor: 'crosshair', display: 'block' }}
      />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Tile drawing helpers — replace these to support non-square shapes
// ---------------------------------------------------------------------------

function drawTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  grayscaleValue: number,
): void {
  ctx.fillStyle = `rgb(${grayscaleValue},${grayscaleValue},${grayscaleValue})`
  ctx.fillRect(x * size, y * size, size, size)
}

function drawOverlay(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  angle: number,
): void {
  if (size < 12) return // too small to show text legibly

  const color = angleColor(angle)
  ctx.fillStyle = color
  ctx.font = `${Math.max(8, Math.floor(size * 0.35))}px monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(`${angle}°`, x * size + size / 2, y * size + size / 2)
}

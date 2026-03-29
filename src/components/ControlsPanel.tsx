import { useRef } from 'react'
import { useDesignStore } from '../store/useDesignStore'
import { checkerboard, stripes, radial, diagonalGradient, waves, concentricRings, spiral, chevron, herringbone } from '../utils/patterns'
import {
  exportPNG,
  saveJSON,
  loadJSON,
  exportAnimationZIP,
  exportAngleGroups,
  saveAngleGroupsJSON,
} from '../utils/exportUtils'

// CanvasRenderer exposes its canvas via this ref — we use a module-level
// registry so ControlsPanel can request it without prop drilling.
let _canvasRef: HTMLCanvasElement | null = null
export function registerCanvas(el: HTMLCanvasElement | null) {
  _canvasRef = el
}

export function ControlsPanel() {
  const settings = useDesignStore((s) => s.settings)
  const grid = useDesignStore((s) => s.grid)
  const setSetting = useDesignStore((s) => s.setSetting)
  const clearGrid = useDesignStore((s) => s.clearGrid)
  const randomizeGrid = useDesignStore((s) => s.randomizeGrid)
  const resizeGrid = useDesignStore((s) => s.resizeGrid)
  const applyPattern = useDesignStore((s) => s.applyPattern)
  const loadDesign = useDesignStore((s) => s.loadDesign)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const { gridWidth, gridHeight, tileSize, viewerAngle, isPlaying, animationSpeed, ambient, contrast, showOverlay } = settings

  function handleResize(key: 'gridWidth' | 'gridHeight', raw: string) {
    const val = parseInt(raw, 10)
    if (!Number.isFinite(val) || val < 1 || val > 200) return
    if (key === 'gridWidth') resizeGrid(val, gridHeight)
    else resizeGrid(gridWidth, val)
  }

  async function handleLoadFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const json = await loadJSON(file)
      loadDesign(json)
    } catch (err) {
      alert('Failed to load design: ' + (err as Error).message)
    }
    e.target.value = ''
  }

  function handleSave() {
    saveJSON({
      version: 1,
      gridWidth,
      gridHeight,
      tileSize,
      grid: Array.from(grid),
    })
  }

  async function handleExportAnimation() {
    await exportAnimationZIP(grid, settings, 36)
  }

  function handleExportAngleGroups() {
    const groups = exportAngleGroups(grid, gridWidth, gridHeight)
    saveAngleGroupsJSON(groups)
  }

  return (
    <div className="controls">

      {/* VIEWER */}
      <div className="panel">
        <div className="panel-title">Viewer Polarizer</div>
        <label className="ctrl-row">
          <span>Angle: {Math.round(viewerAngle)}°</span>
          <input
            type="range" min={0} max={179.9} step={0.5}
            value={viewerAngle}
            onChange={(e) => setSetting('viewerAngle', parseFloat(e.target.value))}
          />
        </label>
        <div className="ctrl-row">
          <button
            className={`btn${isPlaying ? ' btn-active' : ''}`}
            onClick={() => setSetting('isPlaying', !isPlaying)}
          >
            {isPlaying ? '⏸ Pause' : '▶ Play'}
          </button>
        </div>
        <label className="ctrl-row">
          <span>Speed: {animationSpeed}°/s</span>
          <input
            type="range" min={1} max={180} step={1}
            value={animationSpeed}
            onChange={(e) => setSetting('animationSpeed', parseInt(e.target.value, 10))}
          />
        </label>
      </div>

      {/* PHYSICS */}
      <div className="panel">
        <div className="panel-title">Physics</div>
        <label className="ctrl-row">
          <span>Ambient: {ambient.toFixed(2)}</span>
          <input
            type="range" min={0} max={1} step={0.01}
            value={ambient}
            onChange={(e) => setSetting('ambient', parseFloat(e.target.value))}
          />
        </label>
        <label className="ctrl-row">
          <span>Contrast: {contrast.toFixed(2)}</span>
          <input
            type="range" min={0} max={1} step={0.01}
            value={contrast}
            onChange={(e) => setSetting('contrast', parseFloat(e.target.value))}
          />
        </label>
      </div>

      {/* GRID */}
      <div className="panel">
        <div className="panel-title">Grid</div>
        <label className="ctrl-row">
          <span>Tile size: {tileSize}px</span>
          <input
            type="range" min={4} max={80} step={2}
            value={tileSize}
            onChange={(e) => setSetting('tileSize', parseInt(e.target.value, 10))}
          />
        </label>
        <div className="ctrl-row two-col">
          <label>
            <span>Width</span>
            <input
              type="number" min={1} max={200} value={gridWidth}
              onChange={(e) => handleResize('gridWidth', e.target.value)}
            />
          </label>
          <label>
            <span>Height</span>
            <input
              type="number" min={1} max={200} value={gridHeight}
              onChange={(e) => handleResize('gridHeight', e.target.value)}
            />
          </label>
        </div>
        <div className="ctrl-row btn-row">
          <button className="btn" onClick={clearGrid}>Clear</button>
          <button className="btn" onClick={randomizeGrid}>Randomize</button>
        </div>
      </div>

      {/* PRESETS */}
      <div className="panel">
        <div className="panel-title">Presets</div>
        <div className="ctrl-row btn-row">
          <button className="btn" onClick={() => applyPattern(checkerboard(gridWidth, gridHeight))}>Checker</button>
          <button className="btn" onClick={() => applyPattern(stripes(gridWidth, gridHeight))}>Stripes</button>
          <button className="btn" onClick={() => applyPattern(radial(gridWidth, gridHeight))}>Radial</button>
          <button className="btn" onClick={() => applyPattern(diagonalGradient(gridWidth, gridHeight))}>Diagonal</button>
          <button className="btn" onClick={() => applyPattern(waves(gridWidth, gridHeight))}>Waves</button>
          <button className="btn" onClick={() => applyPattern(concentricRings(gridWidth, gridHeight))}>Rings</button>
          <button className="btn" onClick={() => applyPattern(spiral(gridWidth, gridHeight))}>Spiral</button>
          <button className="btn" onClick={() => applyPattern(chevron(gridWidth, gridHeight))}>Chevron</button>
          <button className="btn" onClick={() => applyPattern(herringbone(gridWidth, gridHeight))}>Herringbone</button>
        </div>
      </div>

      {/* DISPLAY */}
      <div className="panel">
        <div className="panel-title">Display</div>
        <label className="ctrl-row checkbox-row">
          <input
            type="checkbox"
            checked={showOverlay}
            onChange={(e) => setSetting('showOverlay', e.target.checked)}
          />
          <span>Show angle overlay</span>
        </label>
      </div>

      {/* FILE */}
      <div className="panel">
        <div className="panel-title">File</div>
        <div className="ctrl-row btn-row">
          <button className="btn" onClick={handleSave}>Save JSON</button>
          <button className="btn" onClick={() => fileInputRef.current?.click()}>Load JSON</button>
          <input ref={fileInputRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleLoadFile} />
        </div>
        <div className="ctrl-row btn-row">
          <button className="btn" onClick={() => { if (_canvasRef) exportPNG(_canvasRef) }}>Export PNG</button>
          <button className="btn" onClick={handleExportAnimation}>Export ZIP</button>
        </div>
        <div className="ctrl-row">
          <button className="btn btn-full" onClick={handleExportAngleGroups}>Export Angle Groups</button>
        </div>
      </div>

    </div>
  )
}

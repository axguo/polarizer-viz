import './App.css'
import { AnglePalette } from './components/AnglePalette'
import { CanvasRenderer } from './components/CanvasRenderer'
import { ControlsPanel } from './components/ControlsPanel'
import { useAnimationLoop } from './hooks/useAnimationLoop'

export function App() {
  useAnimationLoop()

  return (
    <div className="app">
      <aside className="sidebar">
        <AnglePalette />
        <ControlsPanel />
      </aside>
      <main className="canvas-area">
        <CanvasRenderer />
      </main>
    </div>
  )
}

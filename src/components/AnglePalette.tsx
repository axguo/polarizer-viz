import { DEFAULT_ANGLES } from '../types'
import { useDesignStore } from '../store/useDesignStore'

export function AnglePalette() {
  const selectedAngle = useDesignStore((s) => s.settings.selectedAngle)
  const setSetting = useDesignStore((s) => s.setSetting)

  return (
    <div className="panel">
      <div className="panel-title">Angle Palette</div>
      <div className="palette-row">
        {DEFAULT_ANGLES.map((entry) => (
          <button
            key={entry.angle}
            className={`swatch${selectedAngle === entry.angle ? ' swatch-selected' : ''}`}
            style={{ '--swatch-color': entry.color } as React.CSSProperties}
            onClick={() => setSetting('selectedAngle', entry.angle)}
            title={entry.label}
          >
            {entry.label}
          </button>
        ))}
      </div>
    </div>
  )
}

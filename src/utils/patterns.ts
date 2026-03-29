import { DEFAULT_ANGLES } from '../types'

/** Checkerboard: alternates 0° and 90° */
export function checkerboard(w: number, h: number): Float32Array {
  const out = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      out[y * w + x] = (x + y) % 2 === 0 ? 0 : 90
    }
  }
  return out
}

/** Vertical stripes: alternating columns of 0° and 90° */
export function stripes(w: number, h: number): Float32Array {
  const out = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      out[y * w + x] = x % 2 === 0 ? 0 : 90
    }
  }
  return out
}

/**
 * Radial: angle = atan2(dy, dx) from center, mapped to 0–179°.
 * Center tile stays at 0°.
 */
export function radial(w: number, h: number): Float32Array {
  const out = new Float32Array(w * h)
  const cx = (w - 1) / 2
  const cy = (h - 1) / 2
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx
      const dy = y - cy
      // atan2 in radians (-π to π), convert to 0–179
      const a = Math.atan2(dy, dx) // -π to π
      const deg = ((a * 180) / Math.PI + 180) % 180
      out[y * w + x] = Math.round(deg)
    }
  }
  return out
}

/**
 * Diagonal gradient: angle increases linearly from top-left (0°) to
 * bottom-right (135°), using only the four palette angles.
 */
export function diagonalGradient(w: number, h: number): Float32Array {
  const out = new Float32Array(w * h)
  const steps = DEFAULT_ANGLES.length
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const t = (x + y) / (w + h - 2)
      const idx = Math.min(steps - 1, Math.floor(t * steps))
      out[y * w + x] = DEFAULT_ANGLES[idx].angle
    }
  }
  return out
}

/**
 * Horizontal sine waves — angle sweeps continuously with row position.
 * Creates a flowing fabric shimmer when the viewer angle rotates.
 */
export function waves(w: number, h: number): Float32Array {
  const out = new Float32Array(w * h)
  const cycles = 4 // full wave cycles top-to-bottom
  for (let y = 0; y < h; y++) {
    const angle = Math.round(((Math.sin((y / h) * 2 * Math.PI * cycles) + 1) / 2) * 179)
    for (let x = 0; x < w; x++) {
      out[y * w + x] = angle
    }
  }
  return out
}

/**
 * Concentric rings radiating from the top-center (neckline).
 * Each ring band sweeps through the full angle range — looks like
 * ripples expanding down a garment front.
 */
export function concentricRings(w: number, h: number): Float32Array {
  const out = new Float32Array(w * h)
  const cx = (w - 1) / 2
  const cy = 0
  const maxDist = Math.sqrt(((w - 1) / 2) ** 2 + (h - 1) ** 2)
  const ringCount = 5
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2)
      const t = (dist / maxDist) * ringCount
      out[y * w + x] = Math.round((t % 1) * 179)
    }
  }
  return out
}

/**
 * Spiral: combines radial direction and distance from center.
 * Produces a spinning vortex effect during animation.
 */
export function spiral(w: number, h: number): Float32Array {
  const out = new Float32Array(w * h)
  const cx = (w - 1) / 2
  const cy = (h - 1) / 2
  const maxDist = Math.sqrt(cx ** 2 + cy ** 2) || 1
  const turns = 3
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx
      const dy = y - cy
      const a = Math.atan2(dy, dx) / Math.PI // -1 to 1
      const dist = Math.sqrt(dx ** 2 + dy ** 2) / maxDist // 0 to 1
      const combined = ((a + dist * turns * 2) % 2 + 2) % 2 // 0 to 2
      out[y * w + x] = Math.round(combined * 89.5)
    }
  }
  return out
}

/**
 * Chevron (V-shapes pointing up): classic garment stripe pattern.
 * The two bands use high-contrast complementary angles (30° / 150°).
 */
export function chevron(w: number, h: number): Float32Array {
  const out = new Float32Array(w * h)
  const period = Math.max(4, Math.floor(h / 6))
  const cx = (w - 1) / 2
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dist = Math.abs(x - cx) + y
      const band = Math.floor(dist / period) % 2
      out[y * w + x] = band === 0 ? 30 : 150
    }
  }
  return out
}

/**
 * Herringbone: classic woven textile pattern.
 * Alternating diagonal columns produce a V-weave that animates crisply.
 */
export function herringbone(w: number, h: number): Float32Array {
  const out = new Float32Array(w * h)
  const period = Math.max(3, Math.floor(Math.min(w, h) / 6))
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const col = Math.floor(x / period)
      const diag = col % 2 === 0 ? x + y : x - y
      const band = ((diag % period) + period) % period < period / 2
      out[y * w + x] = band ? 60 : 120
    }
  }
  return out
}

/** Random: each tile gets a random angle from DEFAULT_ANGLES */
export function randomPattern(w: number, h: number): Float32Array {
  const out = new Float32Array(w * h)
  const angles = DEFAULT_ANGLES.map((a) => a.angle)
  for (let i = 0; i < w * h; i++) {
    out[i] = angles[Math.floor(Math.random() * angles.length)]
  }
  return out
}

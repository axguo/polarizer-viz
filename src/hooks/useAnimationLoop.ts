import { useEffect, useRef } from 'react'
import { useDesignStore } from '../store/useDesignStore'

/**
 * Drives the animation loop. When isPlaying is true, increments viewerAngle
 * at `animationSpeed` degrees/second using requestAnimationFrame.
 * Automatically starts/stops when isPlaying changes.
 */
export function useAnimationLoop(): void {
  const isPlaying = useDesignStore((s) => s.settings.isPlaying)
  const animationSpeed = useDesignStore((s) => s.settings.animationSpeed)
  const incrementViewerAngle = useDesignStore((s) => s.incrementViewerAngle)

  const rafRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number | null>(null)

  // Keep a ref to animationSpeed so the RAF callback always sees the latest value
  const speedRef = useRef(animationSpeed)
  useEffect(() => { speedRef.current = animationSpeed }, [animationSpeed])

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      lastTimeRef.current = null
      return
    }

    const tick = (timestamp: number) => {
      if (lastTimeRef.current !== null) {
        const deltaSeconds = (timestamp - lastTimeRef.current) / 1000
        incrementViewerAngle(deltaSeconds * speedRef.current)
      }
      lastTimeRef.current = timestamp
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      lastTimeRef.current = null
    }
  }, [isPlaying, incrementViewerAngle])
}

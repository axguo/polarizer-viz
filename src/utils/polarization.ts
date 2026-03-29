/**
 * Malus's law for ideal linear polarizers.
 *
 * I = ambient + contrast * cos²(θ_tile − θ_viewer)
 *
 * Both angles in degrees. Result clamped to [0, 1].
 * The function is periodic with period 180°.
 */
export function computeIntensity(
  tileAngleDeg: number,
  viewerAngleDeg: number,
  ambient: number,
  contrast: number,
): number {
  const rad = ((tileAngleDeg - viewerAngleDeg) * Math.PI) / 180
  const raw = ambient + contrast * Math.cos(rad) ** 2
  return Math.max(0, Math.min(1, raw))
}

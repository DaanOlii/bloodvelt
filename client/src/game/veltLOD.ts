export type AngularLOD = 8 | 16 | 32 | 64 | 128
export function angularLOD(pixels: number, chunk: 'active' | 'prepare' | 'distant', previous?: AngularLOD): AngularLOD {
  const size = Math.max(0, pixels)
  const tiers: AngularLOD[] = [8, 16, 32, 64, 128]
  const boundaries = [12, 24, 48, 80]
  let i = previous === undefined ? boundaries.filter(n => size >= n).length : tiers.indexOf(previous)
  while (i < 4 && size >= boundaries[i] * 1.12) i++
  while (i > 0 && size < boundaries[i - 1] * 0.88) i--
  // Visible large objects retain detail even across a chunk boundary.
  if (chunk === 'distant' && size < 80) i = Math.min(i, 2)
  return tiers[i]
}

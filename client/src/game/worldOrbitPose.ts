/** A single presented world pose, shared by the ground and every directional asset.
 * The mouse continues to use continuous intent. Published images are discrete.
 * Prefer the closest pose with all its views available; do not let one texture
 * dictate an unrelated angle for its own object. */
export const normalizeWorldAngle = (angle: number) => ((angle % 360) + 360) % 360
export const worldAngleDistance = (a: number, b: number) => Math.abs(normalizeWorldAngle(a - b + 180) - 180)

function gcd(a: number, b: number): number {
  while (b) { const r = a % b; a = b; b = r }
  return a
}

export function commonOrbitCount(counts: readonly number[]) {
  return counts.filter(n => Number.isInteger(n) && n > 1).reduce((a, b) => a ? gcd(a, b) : b, 0)
}

export type WorldOrbitPose = { angle: number; requestedPose: number; count: number; missing: number }

export function chooseWorldOrbitPose(intent: number, previous: number, counts: readonly number[], missingAt: (angle: number) => number): WorldOrbitPose {
  const requested = normalizeWorldAngle(intent)
  const count = commonOrbitCount(counts)
  if (!count) return { angle: requested, requestedPose: requested, count: 0, missing: 0 }
  const step = 360 / count
  const nearest = Math.round(requested / step)
  const requestedPose = normalizeWorldAngle(nearest * step)
  // The existing 32-view resident ring guarantees a nearby shared pose on a
  // fully loaded map. Never allow a missing file to hold the whole world far
  // away from the input. Missing/new resources are reported as exceptions.
  const reach = Math.max(step / 2, 360 / 64) + 1e-7
  const radius = Math.ceil(reach / step) + 1
  const candidates = [...new Set(Array.from({ length: 2 * radius + 1 }, (_, i) => normalizeWorldAngle((nearest + i - radius) * step)))]
    .filter(angle => worldAngleDistance(angle, requested) <= reach)
    .sort((a, b) => {
      const d = worldAngleDistance(a, requested) - worldAngleDistance(b, requested)
      return Math.abs(d) > 1e-7 ? d : worldAngleDistance(a, previous) - worldAngleDistance(b, previous)
    })
  let best: WorldOrbitPose | undefined
  for (const angle of candidates) {
    const pose = { angle, requestedPose, count, missing: missingAt(angle) }
    if (pose.missing === 0) return pose
    if (!best || pose.missing < best.missing) best = pose
  }
  return best ?? { angle: requestedPose, requestedPose, count, missing: missingAt(requestedPose) }
}

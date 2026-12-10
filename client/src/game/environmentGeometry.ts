// Positive yaw uses the Blender azimuth convention. Canonical world Y points down.
export const normalizeAngle = (angle: number) => ((angle % 360) + 360) % 360
export const relativeAzimuth = (camera: number, yaw: number, flip: boolean) => normalizeAngle((camera - yaw) * (flip ? -1 : 1))

/** Blender +yaw is counter-clockwise in its XY plane. The game's Y is
 * downward and already foreshortened in canonical coordinates. */
export const groundYawFor = new WeakMap<object, number>()

export function canonicalGroundYaw(yaw: number, ratio: number) {
  const angle = yaw * Math.PI / 180, c = Math.cos(angle), s = Math.sin(angle)
  return { a: c, b: -s * ratio, c: s / ratio, d: c }
}

export function rotatedBounds(rx: number, ry: number, yaw: number, ratio: number) {
  const m = canonicalGroundYaw(yaw, ratio)
  return { rx: Math.hypot(m.a * rx, m.c * ry), ry: Math.hypot(m.b * rx, m.d * ry) }
}

export function insideFootprint(dx: number, dy: number, rx: number, ry: number, yaw: number, ratio: number) {
  const m = canonicalGroundYaw(-yaw, ratio)
  const x = m.a * dx + m.c * dy, y = m.b * dx + m.d * dy
  return (x / rx) ** 2 + (y / ry) ** 2 < 1
}

export function footprintCells(x: number, y: number, rx: number, ry: number) {
  const cells: string[] = []
  for (let iy = Math.floor((y - ry) / 128); iy <= Math.floor((y + ry) / 128); iy++) {
    for (let ix = Math.floor((x - rx) / 128); ix <= Math.floor((x + rx) / 128); ix++) cells.push(`${ix},${iy}`)
  }
  return cells
}

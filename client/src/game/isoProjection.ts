// Camera projection foundation. World coordinates remain canonical.
export type IsoPoint = { x: number; y: number }
export type IsoGeometry = { originX: number; originY: number; halfWidth: number; halfHeight: number }

export function gridToWorld(x: number, y: number, g: IsoGeometry): IsoPoint {
  return {
    x: g.originX + (x - y) * g.halfWidth + g.halfWidth,
    y: g.originY + (x + y) * g.halfHeight,
  }
}

export function tileCenterWorld(x: number, y: number, g: IsoGeometry): IsoPoint {
  const point = gridToWorld(x, y, g)
  return { x: point.x, y: point.y + g.halfHeight }
}

export function worldToContinuousGrid(x: number, y: number, g: IsoGeometry): IsoPoint {
  const relativeX = x - g.originX - g.halfWidth
  const relativeY = y - g.originY
  return {
    x: (relativeX / g.halfWidth + relativeY / g.halfHeight) / 2,
    y: (relativeY / g.halfHeight - relativeX / g.halfWidth) / 2,
  }
}

export function worldToTile(x: number, y: number, g: IsoGeometry): IsoPoint {
  const point = worldToContinuousGrid(x, y, g)
  return { x: Math.floor(point.x), y: Math.floor(point.y) }
}

// F.19: retain the canonical 128x64 map, but project the ground at the
// same orthographic elevation as the Blender environmental sprites.
export const WORLD_ELEVATION_DEG = 25
export const WORLD_GROUND_RATIO = Math.sin(WORLD_ELEVATION_DEG * Math.PI / 180)
export function orbitProjection(angle: number, g: IsoGeometry) {
  const r = angle * Math.PI / 180
  const canonicalRatio = g.halfHeight / g.halfWidth
  const a = Math.cos(r), sine = Math.sin(r)
  const b = sine * WORLD_GROUND_RATIO
  const c = -sine / canonicalRatio
  const d = a * WORLD_GROUND_RATIO / canonicalRatio
  const determinant = a * d - b * c
  return { a, b, c, d, inverse: { a: d / determinant, b: -b / determinant, c: -c / determinant, d: a / determinant } }
}

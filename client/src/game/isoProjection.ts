// Camera projection foundation. World coordinates remain canonical.
export type CameraOrientation = 0 | 90 | 180 | 270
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

// Rotate in logical grid space, not in projected pixel space.
export function rotateWorldPoint(point: IsoPoint, pivot: IsoPoint, orientation: CameraOrientation, g: IsoGeometry): IsoPoint {
  if (orientation === 0) return { ...point }
  const u = (point.x - pivot.x) / g.halfWidth
  const v = (point.y - pivot.y) / g.halfHeight
  const [a, b] = orientation === 90 ? [-v, u] : orientation === 180 ? [-u, -v] : [v, -u]
  return { x: pivot.x + a * g.halfWidth, y: pivot.y + b * g.halfHeight }
}

export function unrotateWorldPoint(point: IsoPoint, pivot: IsoPoint, orientation: CameraOrientation, g: IsoGeometry): IsoPoint {
  const inverse: CameraOrientation = orientation === 90 ? 270 : orientation === 270 ? 90 : orientation
  return rotateWorldPoint(point, pivot, inverse, g)
}

import { ambientMultidirectional32 } from './ambientMultidirectional32'
import { ambientMultidirectional128 } from './ambientMultidirectional128'

type ViewAngle = number

export type AmbientMultidirectionalView = {
  angle: ViewAngle
  key: string
  url: string
  foot: number
}

export type AmbientMultidirectionalAsset = {
  key: string
  hysteresis: number
  originalHeight: number
  views: AmbientMultidirectionalView[]
}

const ROOT = '/game/sprites/ambiental-multidirecional'

const makeViews = (
  key: string,
  angles: ViewAngle[],
  foot: number,
): AmbientMultidirectionalView[] =>
  angles.map((angle) => {
    const code = String(angle).padStart(3, '0')
    return {
      angle,
      key: `${key}-md-${code}`,
      url: `${ROOT}/${key}/${code}.png`,
      foot,
    }
  })

export const ambientMultidirectionalPilot: AmbientMultidirectionalAsset[] = [
  {
    key: 'bva-01-6dd986124bfc21248319',
    originalHeight: 752,
    hysteresis: 2,
    views: makeViews(
      'bva-01-6dd986124bfc21248319',
      [0, 90, 180, 270],
      0.861559,
    ),
  },
  {
    key: 'bva-01-99e0fd4aa2530ab6e208',
    originalHeight: 608,
    hysteresis: 2,
    views: makeViews(
      'bva-01-99e0fd4aa2530ab6e208',
      [0, 45, 90, 135, 180, 225, 270, 315],
      0.823682,
    ),
  },
  {
    key: 'bva-01-10e011c555b2a4e9e8f8',
    originalHeight: 208,
    hysteresis: 2,
    views: makeViews(
      'bva-01-10e011c555b2a4e9e8f8',
      [0, 45, 90, 135, 180, 225, 270, 315],
      0.67993,
    ),
  },
  {
    key: 'bva-03-ba0ba156bdc6af192f99',
    originalHeight: 208,
    hysteresis: 2,
    views: makeViews(
      'bva-03-ba0ba156bdc6af192f99',
      [0, 45, 90, 135, 180, 225, 270, 315],
      0.603847,
    ),
  },
  {
    key: 'bva-08-ca350275f35772ff9614',
    originalHeight: 432,
    hysteresis: 2,
    views: makeViews(
      'bva-08-ca350275f35772ff9614',
      [0, 45, 90, 135, 180, 225, 270, 315],
      0.648493,
    ),
  },
]

const byKey = new Map(
  [...ambientMultidirectionalPilot, ...ambientMultidirectional32, ...ambientMultidirectional128].map((asset) => [asset.key, asset]),
)

const normalized = (angle: number) => ((angle % 360) + 360) % 360

const angularDistance = (a: number, b: number) => {
  const delta = Math.abs(normalized(a) - normalized(b))
  return Math.min(delta, 360 - delta)
}

export function ambientMultidirectionalFor(key: string) {
  return byKey.get(key)
}

export function ambientMultidirectionalTextureEntries() {
  return ambientMultidirectionalPilot.flatMap((asset) =>
    asset.views.map((view) => ({ key: view.key, url: view.url })),
  )
}

export function resolveAmbientMultidirectionalView(
  key: string,
  viewAngle: number,
  previousAngle?: number,
  maxViews = 128,
) {
  const asset = byKey.get(key)
  if (!asset) return undefined

  const count = Math.min(asset.views.length, Math.max(1, maxViews))
  const stride = asset.views.length / count
  const angle = normalized(viewAngle)

  if (previousAngle !== undefined) {
    const previous = asset.views.find(
      (view, i) => i % stride === 0 && view.angle === normalized(previousAngle),
    )
    if (previous) {
      const step = 360 / count
      if (angularDistance(angle, previous.angle) <= step / 2 + Math.min(asset.hysteresis, step * 0.08)) {
        return previous
      }
    }
  }

  // All published catalogs have uniform, ascending angular steps starting at zero.
  const index = (Math.round(angle * count / 360) % count) * stride
  return asset.views[index]
}

// Adjacent uniformly sampled views and angular interpolation weight.
export function ambientAdjacentViews(key: string, angle: number, maxViews: number) {
  const asset = byKey.get(key)
  if (!asset || asset.views.length < 2) return undefined
  const count = Math.min(asset.views.length, maxViews)
  const stride = asset.views.length / count
  if (!Number.isInteger(stride)) return undefined
  const position = normalized(angle) * count / 360
  const index = Math.floor(position)
  return { a: asset.views[index * stride], b: asset.views[((index + 1) % count) * stride], weight: position - index }
}

// A 32-view ring is a subset of the published fine catalog, so keys, scale
// and anchors are shared with the high-detail images. No duplicate textures.
export function ambientResidentRing(key: string) {
  const asset = byKey.get(key)
  if (!asset) return []
  const count = Math.min(32, asset.views.length)
  const stride = asset.views.length / count
  return Number.isInteger(stride) ? asset.views.filter((_, i) => i % stride === 0) : asset.views
}

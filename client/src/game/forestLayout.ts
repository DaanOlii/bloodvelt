// 52.7AB.5: composição de Veltúria, independente da renderização e do armazenamento.
// IDs existentes da biblioteca ambiental; não altera o manifesto comercial.
const palette = {
  "broadleaf": [
    "bva-01-6dd986124bfc21248319",
    "bva-01-83c27d56558fbf3f54ad",
    "bva-01-46f131e3d909f73e318b",
    "bva-01-22556dd2da3446fecdd0",
    "bva-01-efa496f8340fe14e380b"
  ],
  "pine": [
    "bva-01-62a25563d140206a2a9e",
    "bva-01-4e8329e6726ad18a34f1",
    "bva-01-c5855c461ca97b8aa023",
    "bva-01-b9c6b25078b59fd92634",
    "bva-01-4618c15956ed9331acd6"
  ],
  "grass": [
    "bva-01-66df648e60243580f68d",
    "bva-01-4da07151b8ef71857f46"
  ],
  "dryGrass": [
    "bva-01-96e26687b1f5d81f3d92",
    "bva-01-cdaa3ac989aee81813cd"
  ],
  "fern": [
    "bva-01-33b5ec183ab459455983"
  ],
  "shrub": [
    "bva-01-0b9fa15d5bfce1a2b2d7",
    "bva-01-db7e4458e0de91b561f9"
  ],
  "flowers": [
    "bva-01-4e2a39da3bcf2ac58a65",
    "bva-01-937a65f6fa3e2bc43791",
    "bva-01-0d5e2414fb1c0b0316ed",
    "bva-01-0d9fcc5ddb887d8aaf8d"
  ],
  "rocks": [
    "bva-01-10e011c555b2a4e9e8f8",
    "bva-01-f9acbdb3eebcdd1ed35b",
    "bva-01-0df0aaee36b5782b7dc9"
  ],
  "log": [
    "bva-03-ba0ba156bdc6af192f99"
  ]
} as const
export const velturiaForestKeys = new Set<string>(Object.values(palette).flat())
export type ForestPlacement = { key: string; x: number; y: number; offsetX: number; offsetY: number; variation: number; flip: boolean; kind: 'tree' | 'rock' | 'plant' | 'grass' }
export type ForestCell = { grass: boolean; road: boolean; water: boolean }

export function planVelturiaForest(width: number, height: number, cell: (x: number, y: number) => ForestCell): ForestPlacement[] {
  let seed = 0x53b100d
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 }
  const range = (min: number, max: number) => min + (max - min) * random()
  const pick = (items: readonly string[]) => items[Math.floor(random() * items.length)]
  const result: ForestPlacement[] = []
  const candidates: {x: number; y: number; road: boolean; water: boolean; density: number; pine: boolean}[] = []
  const near = (x: number, y: number, kind: 'road' | 'water') => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (cell(x + dx, y + dy)[kind]) return true
    }
    return false
  }
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const tile = cell(x, y)
    if (!tile.grass || tile.road || tile.water) continue
    const density = Math.max(0.12, Math.min(0.94, 0.54 + 0.25 * Math.sin(x * 0.29 + y * 0.17) + 0.17 * Math.cos(y * 0.31 - x * 0.14)))
    candidates.push({x, y, road: near(x,y,'road'), water: near(x,y,'water'), density,
      pine: Math.sin(x * 0.19 + y * 0.09) + Math.cos(y * 0.21 - x * 0.08) > 0})
  }
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1)); [candidates[i], candidates[j]] = [candidates[j], candidates[i]]
  }
  const add = (key: string, x: number, y: number, variation: number, kind: ForestPlacement['kind'], offsetX = range(-0.14, 0.14), offsetY = range(-0.14, 0.14)) => {
    result.push({key, x, y, variation, kind, offsetX, offsetY, flip: random() < 0.5})
  }
  // Bosques: espécies de um mesmo pacote, copas de alturas variadas, margens livres.
  const trees: {x: number; y: number}[] = []
  for (const c of candidates) {
    if (trees.length >= 180 || c.road || c.water || random() > c.density * 0.56) continue
    if (trees.some(t => Math.hypot(c.x - t.x, c.y - t.y) < 1.55)) continue
    add(pick(c.pine ? palette.pine : palette.broadleaf), c.x, c.y, range(0.68,1.10), 'tree')
    trees.push(c)
  }
  // Rochas e troncos em pequenos grupos, sem ocupar estradas ou lotes de terra.
  let rocks = 0
  for (const c of candidates) {
    if (rocks >= 90 || c.road || random() > (c.water ? 0.24 : 0.075)) continue
    add(pick(!c.water && random() < 0.13 ? palette.log : palette.rocks), c.x,c.y,range(0.65,1.15),'rock'); rocks++
  }
  // Sub-bosque: samambaias, trevos, arbustos e flores; destaque de cor localizado.
  let plants = 0
  for (const c of candidates) {
    if (plants >= 420 || random() > (c.water ? 0.65 : c.road ? 0.43 : 0.22 + c.density * 0.28)) continue
    const roll = random()
    const group = roll < 0.56 ? palette.fern : roll < 0.79 ? palette.flowers : palette.shrub
    add(pick(group),c.x,c.y,range(0.42,0.92),'plant'); plants++
  }
  // Grama é entidade real, com recorte, âncora e ordenação pelos pés (não pintura).
  // Cada célula usa grupos de 1–3 tufos; limite independente de vegetação grande.
  let grass = 0
  for (const c of candidates) {
    if (grass >= 1500 || random() > (c.road || c.water ? 0.90 : 0.50 + c.density * 0.35)) continue
    const count = c.road || c.water ? 2 + (random() < 0.45 ? 1 : 0) : 1 + (random() < c.density ? 1 : 0)
    const dry = c.water ? 0.30 : 0.13
    for (let i = 0; i < count && grass < 1500; i++) {
      add(pick(random() < dry ? palette.dryGrass : palette.grass), c.x,c.y,range(0.75,1.65),'grass',range(-0.29,0.29),range(-0.18,0.18)); grass++
    }
  }
  return result
}

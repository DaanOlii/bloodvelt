import Phaser from 'phaser'

export type TerrainMaterial = 'grass' | 'dirt'
export type TerrainBrush = { material: TerrainMaterial; radius: number }
type Cell = { x: number; y: number; road: boolean; sector: number }
type Stamp = TerrainBrush & { x: number; y: number }
type Chunk = { x: number; y: number; cells: Cell[]; stamps: Stamp[]; image?: Phaser.GameObjects.Image; textureKey?: string; dirty: boolean }
const SIZE = 512
const PAD = 64
const BLEED = 2
const DRAW_SIZE = SIZE + BLEED * 2
const STORAGE = 'bloodvelt:world:velturia:terrain-paint:v1'
const LIMIT = 16000

// Camada exclusivamente visual. O mapa Tiled continua sendo a fonte de colisões.
export class ContinuousTerrain {
  private chunks = new Map<string, Chunk>()
  private sectorPages = new Map<number, Set<string>>()
  private stamps: Stamp[] = []
  private changed = false
  private grass: HTMLImageElement
  private dirt: HTMLImageElement
  private serial = 0
  private readonly side = SIZE + PAD * 2
  private readonly scratch: HTMLCanvasElement[] = []
  private scratchIndex = 0
 private scene: Phaser.Scene
private tw: number
private th: number
private ignore: (image: Phaser.GameObjects.Image) => void

constructor(
  scene: Phaser.Scene,
  cells: Cell[],
  tw: number,
  th: number,
  ignore: (image: Phaser.GameObjects.Image) => void
) {
  this.scene = scene
  this.tw = tw
  this.th = th
  this.ignore = ignore
    this.grass = scene.textures.get('continuous-grass').getSourceImage() as HTMLImageElement
    this.dirt = scene.textures.get('continuous-dirt').getSourceImage() as HTMLImageElement
    for (const cell of cells) {
      for (let cy = Math.floor((cell.y - th / 2 - PAD) / SIZE); cy <= Math.floor((cell.y + th / 2 + PAD) / SIZE); cy++) {
        for (let cx = Math.floor((cell.x - tw / 2 - PAD) / SIZE); cx <= Math.floor((cell.x + tw / 2 + PAD) / SIZE); cx++) {
          const key = `${cx},${cy}`
          let chunk = this.chunks.get(key)
          if (!chunk) { chunk = { x: cx * SIZE, y: cy * SIZE, cells: [], stamps: [], dirty: true }; this.chunks.set(key, chunk) }
          chunk.cells.push(cell)
          let pages = this.sectorPages.get(cell.sector)
          if (!pages) { pages = new Set<string>(); this.sectorPages.set(cell.sector, pages) }
          pages.add(key)
        }
      }
    }
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE) ?? 'null')
      if (raw?.version === 1 && Array.isArray(raw.stamps) && raw.stamps.length <= LIMIT) {
        for (const s of raw.stamps) if (s && ['grass','dirt'].includes(s.material) && Number.isFinite(s.x) && Number.isFinite(s.y) && Math.abs(s.x) < 1000000 && Math.abs(s.y) < 1000000 && Number.isFinite(s.radius) && s.radius >= 12 && s.radius <= 160) this.addStamp(s)
      }
    } catch (error) { console.warn('Bloodvelt: pintura de terreno não restaurada.', error) }
  }
  private canvas() {
    const index=this.scratchIndex++
    let c=this.scratch[index]
    if (!c) { c=document.createElement('canvas'); c.width=c.height=this.side; this.scratch[index]=c }
    const ctx=c.getContext('2d')!
    ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over'; ctx.filter='none'; ctx.clearRect(0,0,c.width,c.height)
    return c
  }
  private mask(chunk: Chunk, road: boolean) {
    const c = this.canvas(), ctx = c.getContext('2d')!
    ctx.translate(PAD - chunk.x, PAD - chunk.y)
    ctx.fillStyle = '#fff'; ctx.beginPath()
    // Pequena sobreposição subpixel evita franja transparente entre células.
    const hw = this.tw / 2 + 0.8, hh = this.th / 2 + 0.4
    for (const cell of chunk.cells) {
      if (road && !cell.road) continue
      ctx.moveTo(cell.x, cell.y - hh); ctx.lineTo(cell.x + hw, cell.y); ctx.lineTo(cell.x, cell.y + hh); ctx.lineTo(cell.x - hw, cell.y); ctx.closePath()
    }
    ctx.fill()
    return c
  }
  private material(ctx: CanvasRenderingContext2D, chunk: Chunk, material: TerrainMaterial) {
    const image = material === 'grass' ? this.grass : this.dirt
    const pattern = ctx.createPattern(image, 'repeat')
    if (!pattern) return
    // Uma única aplicação opaca: source-in não pode ser repetido sobre a máscara.
    pattern.setTransform(new DOMMatrix().translate(PAD - chunk.x, PAD - chunk.y))
    ctx.save()
    ctx.globalAlpha = 1
    ctx.fillStyle = pattern
    ctx.fillRect(0, 0, this.side, this.side)
    ctx.restore()
  }
  private render(chunk: Chunk) {
    this.scratchIndex=0
    const ground = this.mask(chunk, false), road = this.mask(chunk, true)
    const surface = this.canvas(), ctx = surface.getContext('2d')!
    ctx.imageSmoothingEnabled = true
    this.material(ctx, chunk, 'grass')

    // Estrada: mistura orgânica e contínua, com bordas macias.
    const overlay = this.canvas(), oc = overlay.getContext('2d')!
    oc.imageSmoothingEnabled = true
    oc.filter = 'blur(8px)'
    oc.drawImage(road, 0, 0)
    oc.filter = 'none'
    oc.globalCompositeOperation = 'source-in'
    this.material(oc, chunk, 'dirt')
    ctx.drawImage(overlay, 0, 0)

    // Pincel suave, com textura alinhada à superfície, não à posição do cursor.
    for (const s of chunk.stamps) {
      oc.globalCompositeOperation = 'source-over'
      oc.clearRect(0, 0, this.side, this.side)
      const x = s.x - chunk.x + PAD, y = s.y - chunk.y + PAD
      const gradient = oc.createRadialGradient(x, y, s.radius * 0.58, x, y, s.radius)
      gradient.addColorStop(0, '#fff')
      gradient.addColorStop(0.7, 'rgba(255,255,255,0.45)')
      gradient.addColorStop(1, 'rgba(255,255,255,0)')
      oc.fillStyle = gradient
      oc.fillRect(x - s.radius - 2, y - s.radius - 2, s.radius * 2 + 4, s.radius * 2 + 4)
      oc.globalCompositeOperation = 'source-in'
      this.material(oc, chunk, s.material)
      ctx.drawImage(overlay, 0, 0)
    }

    // Máscara do chão com leve dilatação e suavização para eliminar costuras discretas entre chunks.
    const softGround = this.canvas(), gc = softGround.getContext('2d')!
    gc.imageSmoothingEnabled = true
    gc.filter = 'blur(1.8px)'
    gc.drawImage(ground, 0, 0)
    gc.filter = 'none'
    ctx.globalCompositeOperation = 'destination-in'
    ctx.drawImage(softGround, 0, 0)
    ctx.globalCompositeOperation = 'source-over'

    if (!chunk.textureKey) {
      const key = `bv-continuous-${++this.serial}-${chunk.x}-${chunk.y}`
      const texture = this.scene.textures.createCanvas(key, DRAW_SIZE, DRAW_SIZE)
      if (!texture) return
      chunk.textureKey = key
      chunk.image = this.scene.add.image(chunk.x - BLEED, chunk.y - BLEED, key).setOrigin(0, 0).setDepth(1.1)
      this.ignore(chunk.image)
      texture.setFilter(Phaser.Textures.FilterMode.LINEAR)
    }
    const texture = this.scene.textures.get(chunk.textureKey) as Phaser.Textures.CanvasTexture
    const dest = texture.getContext()
    dest.imageSmoothingEnabled = true
    dest.clearRect(0, 0, DRAW_SIZE, DRAW_SIZE)
    dest.drawImage(surface, PAD - BLEED, PAD - BLEED, DRAW_SIZE, DRAW_SIZE, 0, 0, DRAW_SIZE, DRAW_SIZE)
    texture.refresh()
    chunk.dirty = false
  }
  update(view: Phaser.Geom.Rectangle, maxBuilds = 2) {
    const pending: Chunk[] = [], cached: Chunk[] = []
    const cx=view.x+view.width/2, cy=view.y+view.height/2
    const distance=(c: Chunk)=>Math.abs(c.x+SIZE/2-cx)+Math.abs(c.y+SIZE/2-cy)
    for (const chunk of this.chunks.values()) {
      const needed=chunk.x+SIZE>=view.x-SIZE&&chunk.x<=view.right+SIZE&&chunk.y+SIZE>=view.y-SIZE&&chunk.y<=view.bottom+SIZE
      if (needed) {
        if (chunk.image&&!chunk.image.visible) chunk.image.setVisible(true)
        if (chunk.dirty||!chunk.image) pending.push(chunk)
      } else if (chunk.image) {
        if (chunk.image.visible) chunk.image.setVisible(false)
        cached.push(chunk)
      }
    }
    // Closest missing/dirty pages first. Never rebuild an entire viewport in a wheel event.
    if (pending.length) {
      pending.sort((a,b)=>distance(a)-distance(b))
      const start=performance.now()
      for (let i=0;i<pending.length&&i<maxBuilds;i++) {
        if (i>0&&Number.isFinite(maxBuilds)&&performance.now()-start>5) break
        this.render(pending[i])
      }
    }
    // Hysteresis: keep nearby inactive pages to avoid texture churn when turning/zooming back.
    // Bound the inactive cache, and release gradually instead of blocking one frame.
    if (cached.length>32) {
      cached.sort((a,b)=>distance(a)-distance(b))
      for (let i=cached.length-1;i>=Math.max(32,cached.length-4);i--) this.release(cached[i])
    }
  }
  private release(chunk: Chunk) {
    chunk.image?.destroy(); if (chunk.textureKey) this.scene.textures.remove(chunk.textureKey)
    chunk.image = undefined; chunk.textureKey = undefined; chunk.dirty = true
  }
  private addStamp(s: Stamp) {
    this.stamps.push(s)
    for (let cy = Math.floor((s.y-s.radius-PAD)/SIZE); cy <= Math.floor((s.y+s.radius+PAD)/SIZE); cy++) for (let cx = Math.floor((s.x-s.radius-PAD)/SIZE); cx <= Math.floor((s.x+s.radius+PAD)/SIZE); cx++) {
      const chunk = this.chunks.get(`${cx},${cy}`)
      if (chunk) { chunk.stamps.push(s); chunk.dirty = true }
    }
  }
  paint(x: number, y: number, brush: TerrainBrush) {
    if (this.stamps.length >= LIMIT) return false
    this.addStamp({ x: Math.round(x*2)/2, y: Math.round(y*2)/2, ...brush }); this.changed = true; return true
  }
  save() {
    if (!this.changed) return
    try { localStorage.setItem(STORAGE, JSON.stringify({ version: 1, stamps: this.stamps })); this.changed = false }
    catch (error) { console.warn('Bloodvelt: não foi possível salvar a pintura.', error); window.dispatchEvent(new CustomEvent('bloodvelt:terrain-message', { detail: 'Falha ao salvar a pintura no navegador.' })) }
  }
  destroy() { this.save(); for (const chunk of this.chunks.values()) this.release(chunk); this.chunks.clear(); this.sectorPages.clear(); for (const c of this.scratch) { c.width=0; c.height=0 }; this.scratch.length=0 }
}

import Phaser from 'phaser'
import type { ShadowQuality } from './shadowSettings'

type Actor = Phaser.GameObjects.Image
type Entry = { image: Phaser.GameObjects.Image; key: string; signature?: string; width: number; height: number }
let serial = 0
const SHADOW_DEPTH = 3.35
const PROJECTED_ALPHA = { low: 0.12, medium: 0.23, high: 0.40 } as const

// All qualities use the same ground projection; only opacity changes.
export class CharacterShadows {
  private scene: Phaser.Scene
  private ignore: (image: Phaser.GameObjects.Image) => void
  private entries = new Map<Actor, Entry>()

  constructor(scene: Phaser.Scene, ignore: (image: Phaser.GameObjects.Image) => void) {
    this.scene = scene
    this.ignore = ignore
  }

  private release(actor: Actor) {
    const entry = this.entries.get(actor)
    if (!entry) return
    if (entry.image.scene) entry.image.destroy()
    if (this.scene.textures.exists(entry.key)) this.scene.textures.remove(entry.key)
    this.entries.delete(actor)
  }

  private draw(actor: Actor, quality: Exclude<ShadowQuality, 'off'>, opacity: number, heading?: string): boolean {
    const frame = actor.frame
    // A projected ground shadow uses world-facing art, not the camera-facing sheet.
    // All directional ranger sheets for a clip have identical frame layout.
    const current = actor.texture.key
    const canonicalKey = heading && current.startsWith('ranger-')
      ? current.slice(0, current.lastIndexOf('-') + 1) + heading : current
    const textureKey = this.scene.textures.exists(canonicalKey) ? canonicalKey : current
    const source = this.scene.textures.get(textureKey).getSourceImage(frame.sourceIndex)
    const w = frame.cutWidth * Math.abs(actor.scaleX), h = frame.cutHeight * Math.abs(actor.scaleY)
    if (!(source instanceof HTMLImageElement && source.complete && source.naturalWidth > 0 || source instanceof HTMLCanvasElement) || w <= 0 || h <= 0) return false
    const fx = actor.flipX ? -1 : 1, fy = actor.flipY ? -1 : 1
    const corners = [-w*actor.originX, w*(1-actor.originX)].flatMap(x =>
      [-h*actor.originY, h*(1-actor.originY)].map(y => ({ x: .90*x*fx-.90*y*fy, y: .12*x*fx+.48*y*fy })))
    const pad = 6
    const ax = Math.ceil(-Math.min(0,...corners.map(c=>c.x)))+pad
    const ay = Math.ceil(-Math.min(0,...corners.map(c=>c.y)))+pad
    // Round the allocation up to reduce reallocations as animation origins vary.
    const width = Math.ceil((ax+Math.max(0,...corners.map(c=>c.x))+pad)/64)*64
    const height = Math.ceil((ay+Math.max(0,...corners.map(c=>c.y))+pad)/64)*64
    const signature = [textureKey, frame.name, fx, fy, w, h, actor.originX, actor.originY].join('|')
    let entry = this.entries.get(actor)
    try {
      if (!entry || entry.width < width || entry.height < height) {
        this.release(actor)
        const key = `bv-shadow-projection-${++serial}`
        const texture = this.scene.textures.createCanvas(key,width,height)
        if (!texture) return false
        texture.setFilter(Phaser.Textures.FilterMode.LINEAR)
        const image = this.scene.add.image(actor.x,actor.y,key).setDepth(SHADOW_DEPTH)
        this.ignore(image)
        entry = { image,key,width,height }; this.entries.set(actor,entry)
      }
      if (entry.signature !== signature) {
        const texture = this.scene.textures.get(entry.key) as Phaser.Textures.CanvasTexture
        const ctx = texture.getContext()
        ctx.setTransform(1,0,0,1,0,0); ctx.globalCompositeOperation='source-over'; ctx.clearRect(0,0,entry.width,entry.height)
        ctx.save()
        ctx.setTransform(.90,.12,-.90,.48,ax,ay)
        ctx.scale(fx,fy); ctx.filter='blur(1px)'
        ctx.drawImage(source,frame.cutX,frame.cutY,frame.cutWidth,frame.cutHeight,-w*actor.originX,-h*actor.originY,w,h)
        ctx.restore()
        ctx.globalCompositeOperation='source-in'; ctx.fillStyle='#151a11'; ctx.fillRect(0,0,entry.width,entry.height)
        ctx.globalCompositeOperation='source-over'; texture.refresh()
        entry.image.setOrigin(ax/entry.width,ay/entry.height).setDisplaySize(entry.width,entry.height)
        entry.signature=signature
      }
      entry.image.setPosition(actor.x,actor.y).setVisible(true).setAlpha(PROJECTED_ALPHA[quality]*opacity*actor.alpha)
      return true
    } catch { this.release(actor); return false }
  }

  update(player: Actor, ellipse: Phaser.GameObjects.Ellipse, npcs: Iterable<Actor>, quality: ShadowQuality, headings: ReadonlyMap<Actor, string> = new Map(), intersects?: (actor: Actor) => boolean) {
    const active = new Set<Actor>()
    // Legacy ellipse remains only as an animation opacity reference, never rendered.
    ellipse.setVisible(false)
    if (quality !== 'off') {
      if (player.visible && this.draw(player,quality,ellipse.alpha,headings.get(player))) active.add(player)
      const view = this.scene.cameras.main.worldView
      for (const npc of npcs) {
        if (npc.active && npc.visible && (intersects ? intersects(npc) : npc.x >= view.x-260 && npc.x <= view.right+260 && npc.y >= view.y-260 && npc.y <= view.bottom+260) && this.draw(npc,quality,1,headings.get(npc))) active.add(npc)
      }
    }
    for (const actor of this.entries.keys()) if (!active.has(actor)) this.release(actor)
  }

  imageFor(actor: Actor) { return this.entries.get(actor)?.image }

  destroy() { for (const actor of this.entries.keys()) this.release(actor) }
}

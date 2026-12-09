import Phaser from 'phaser'
import type { IsoGeometry, IsoPoint } from './isoProjection'

type Camera = Phaser.Cameras.Scene2D.Camera
type Matrix = Phaser.GameObjects.Components.TransformMatrix
type Child = Phaser.GameObjects.GameObject
// The renderer step signatures are specific to Phaser 4.2.x. No second canvas or scene.
type RenderMethod = (...args: unknown[]) => void
type Renderable = { x: number; y: number; depth: number; renderWebGLStep?: RenderMethod; renderCanvas?: RenderMethod }
type CameraManagerBridge = { getVisibleChildren(children: Child[], camera: Camera): Child[] }
type Options = {
  scene: Phaser.Scene
  geometry: () => IsoGeometry
  pivot: () => IsoPoint
  canRotate: () => boolean
  prepareOrbit: (angle: number) => boolean
  canWalk: () => boolean
  onWalkStart: () => void
  onRotateStart: () => void
  onContextClick: (x: number, y: number) => void
  onEditorWheel: (deltaY: number, point: IsoPoint) => boolean
  onMinimapWheel: (amount: number) => void
  zoomLimits: () => [number, number]
}
const directions = ['east','southeast','south','southwest','west','northwest','north','northeast']
const normalized = (angle: number) => ((angle % 360) + 360) % 360
const deltaAngle = (angle: number) => normalized(angle+180)-180
const clamp = (value: number, lo: number, hi: number) => Math.min(hi, Math.max(lo,value))

/** Native projection of the existing WorldScene. Canonical object positions, physics and storage are never transformed. */
export class WorldCamera {
  private angle = 0
  private targetAngle = 0
  private targetZoom = 1.53
  private zoomSettling = false
  private lastFrame = 0
  private lastZoom = 1.53
  private dragX: number | null = null
  private walkPointer: IsoPoint | null = null
  private walkOrigin: IsoPoint | null = null
  private walkStarted = 0
  private walking = false
  private facing?: IsoPoint
  private visualOctant?: number
  private readonly storageKey = 'bloodvelt:camera:base-map:v1'
  private readonly sensitivity = 0.45
  private readonly holdMs = 180
  private readonly manager: CameraManagerBridge
  private readonly originalVisible: CameraManagerBridge['getVisibleChildren']
  private readonly camera: Camera
  private readonly canvas: HTMLCanvasElement
  private readonly groundMatrix = new Phaser.GameObjects.Components.TransformMatrix()
  private readonly spriteMatrix = new Phaser.GameObjects.Components.TransformMatrix()
  private readonly hooks = new WeakMap<Child, {web?: RenderMethod; canvas?: RenderMethod}>()
  private cos = 1
  private b = 0
  private c = 0
  private center: IsoPoint = {x:0,y:0}
  private readonly options: Options

  constructor(options: Options) {
    this.options = options
    const scene = options.scene
    this.camera = scene.cameras.main
    this.canvas = scene.game.canvas
    this.manager = scene.cameras as unknown as CameraManagerBridge
    this.originalVisible = this.manager.getVisibleChildren
    this.manager.getVisibleChildren = this.visibleChildren
    this.targetZoom = this.lastZoom = scene.cameras.main.zoom
    this.restore()
    this.updateMatrix()
    this.lastFrame = performance.now()
    // Capture only gestures belonging to the game canvas; all other UI keeps native input.
    window.addEventListener('pointerdown',this.onPointerDown,true)
    window.addEventListener('mousedown',this.onMouseDown,true)
    window.addEventListener('pointermove',this.onMove,true)
    window.addEventListener('pointerup',this.onUp,true)
    window.addEventListener('mouseup',this.onUp,true)
    window.addEventListener('pointercancel',this.endGestures,true)
    window.addEventListener('contextmenu',this.onContextMenu,true)
    window.addEventListener('auxclick',this.onAuxClick,true)
    window.addEventListener('wheel',this.onWheel,{capture:true,passive:false})
    window.addEventListener('keydown',this.onKey,true)
    window.addEventListener('blur',this.endGestures)
    window.addEventListener('pagehide',this.onPageHide)
    document.addEventListener('visibilitychange',this.onVisibility)
    scene.events.on('preupdate',this.tick)
    scene.events.once('shutdown',this.destroy)
  }
  private get main() { return this.camera }
  get viewAngle() { return normalized(this.angle) }
  get isOrbitDragging() { return this.dragX !== null }
  get active() { return Math.abs(deltaAngle(this.angle)) > 0.0001 }

  private restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(this.storageKey) ?? 'null')
      if (saved?.version !== 1 || !Number.isFinite(saved.angle) || !Number.isFinite(saved.zoom)) return
      this.angle = this.targetAngle = normalized(saved.angle)
      const [lo,hi] = this.options.zoomLimits()
      this.targetZoom = this.lastZoom = clamp(saved.zoom,lo,hi)
      this.main.setZoom(this.lastZoom)
    } catch { /* Camera preferences do not affect world persistence. */ }
  }
  private save() {
    try { localStorage.setItem(this.storageKey, JSON.stringify({version:1,angle:normalized(this.targetAngle),zoom:this.targetZoom})) }
    catch { /* Optional preference. */ }
  }
  private onPageHide = () => { this.endGestures(); this.save() }
  private onVisibility = () => { if (document.hidden) this.onPageHide() }
  private tick = () => {
    const now = performance.now(), dt = clamp(now-this.lastFrame,0,80)
    this.lastFrame = now
    if (Math.abs(this.main.zoom-this.lastZoom)>0.00001) {
      this.zoomSettling=false
      // VeltStudio's existing zoom control may set the same native camera directly.
      this.lastZoom = this.targetZoom = this.main.zoom
      this.save()
    }
    if (this.zoomSettling) {
      const [lo,hi] = this.options.zoomLimits()
      this.targetZoom = clamp(this.targetZoom,lo,hi)
      const difference = this.targetZoom-this.main.zoom
      const next = Math.abs(difference)<0.001 ? this.targetZoom : this.main.zoom+difference*(1-Math.exp(-dt/65))
      this.main.setZoom(next)
      this.lastZoom = next
      if (next === this.targetZoom) { this.zoomSettling = false; this.save() }
    }
    const difference = this.targetAngle-this.angle
    // Continuous camera motion: texture readiness must never stop the ground projection.
    // Time-based angular limit; cap long-frame catch-up to avoid a large visual jump.
    const motionDt = Math.min(dt, 1000 / 30)
    const maxAdvance = 300 * motionDt / 1000
    const advance = this.isOrbitDragging || Math.abs(difference)<0.005 ? difference : clamp(difference*(1-Math.exp(-motionDt/65)), -maxAdvance, maxAdvance)
    const next = this.angle + advance
    if (advance !== 0) {
      this.options.prepareOrbit(normalized(next)) // asynchronous demand, never a gate
      this.angle = next
    }
    if (this.dragX === null && Math.abs(this.targetAngle-this.angle)<0.005) this.angle=this.targetAngle=normalized(this.angle)
    this.updateMatrix()
  }
  private updateMatrix() {
    const g = this.options.geometry(), radians = this.viewAngle*Math.PI/180
    this.cos = Math.cos(radians)
    const sin = Math.sin(radians)
    this.b = sin*g.halfHeight/g.halfWidth
    this.c = -sin*g.halfWidth/g.halfHeight
    this.center = this.options.pivot()
    const {x,y}=this.center
    this.groundMatrix.setTransform(this.cos,this.b,this.c,this.cos,x-this.cos*x-this.c*y,y-this.b*x-this.cos*y)
  }
  // Test the proposed camera pose without changing any world coordinates or physics.
  orbitIntersects(point: IsoPoint, radius: number, angle: number): boolean {
    const p = this.options.pivot(), g = this.options.geometry()
    const radians = angle * Math.PI / 180
    const c = Math.cos(radians), sin = Math.sin(radians)
    const x = point.x-p.x, y = point.y-p.y
    const px = p.x+c*x-sin*g.halfWidth/g.halfHeight*y
    const py = p.y+sin*g.halfHeight/g.halfWidth*x+c*y
    const view = this.main.worldView
    return px+radius>=view.x && px-radius<=view.right && py+radius>=view.y && py-radius<=view.bottom
  }
  project(point: IsoPoint): IsoPoint {
    if (!this.active) return {x:point.x,y:point.y}
    const p = this.options.pivot(), x=point.x-p.x, y=point.y-p.y
    return {x:p.x+this.cos*x+this.c*y,y:p.y+this.b*x+this.cos*y}
  }
  inverseVector(x: number,y: number): IsoPoint {
    if (!this.active) return {x,y}
    return {x:this.cos*x-this.c*y,y:-this.b*x+this.cos*y}
  }
  screenToWorld(x: number,y: number): Phaser.Math.Vector2 {
    const point=this.main.getWorldPoint(x,y)
    if (!this.active) return point
    const p=this.options.pivot(), v=this.inverseVector(point.x-p.x,point.y-p.y)
    return new Phaser.Math.Vector2(p.x+v.x,p.y+v.y)
  }
  // The upright sprite keeps its shape, while its ground anchor is projected.
  // Undo that translation, rather than the ground affine matrix, for sprite hit tests.
  spriteHitPoint(sprite: Phaser.GameObjects.Image, x: number,y: number): IsoPoint {
    if (!this.active) return {x,y}
    const point=this.project({x,y}), anchor=this.project(sprite)
    return {x:point.x-anchor.x+sprite.x,y:point.y-anchor.y+sprite.y}
  }
  rememberFacing(x: number,y: number) {
    const length=Math.hypot(x,y)
    if (length>0.0001) this.facing={x:x/length,y:y/length}
  }
  private octant(vector: IsoPoint, previous?: number) {
    const degrees=Math.atan2(this.b*vector.x+this.cos*vector.y,this.cos*vector.x+this.c*vector.y)*180/Math.PI
    if (previous!==undefined && Math.abs(deltaAngle(degrees-previous*45))<=(this.isOrbitDragging ? 22.5 : 26.5)) return previous
    return ((Math.round(degrees/45)%8)+8)%8
  }
  directionIndex(index: number): number {
    if (!this.active) return index
    const angle=index*Math.PI/4
    return this.octant({x:Math.cos(angle),y:Math.sin(angle)})
  }
  playerDirection(base: string,useRemembered=true) {
    if (!this.active) { this.visualOctant=undefined; return base }
    const index=directions.indexOf(base)
    if (index<0) return base
    const radians=index*Math.PI/4
    const vector=useRemembered&&this.facing?this.facing:{x:Math.cos(radians),y:Math.sin(radians)}
    this.visualOctant=this.octant(vector,this.isOrbitDragging ? undefined : this.visualOctant)
    return directions[this.visualOctant]
  }
  get sweepBounds(): Phaser.Geom.Rectangle | undefined {
    if (!this.active) return undefined
    const p=this.options.pivot(), main=this.main
    const cx=main.worldView.x+main.worldView.width/2,cy=main.worldView.y+main.worldView.height/2
    const v=this.inverseVector(cx-p.x,cy-p.y)
    const hw=main.width/(2*main.zoom),hh=main.height/(2*main.zoom)
    const rx=Math.abs(this.cos)*hw+Math.abs(this.c)*hh+128
    const ry=Math.abs(this.b)*hw+Math.abs(this.cos)*hh+128
    return new Phaser.Geom.Rectangle(p.x+v.x-rx,p.y+v.y-ry,rx*2,ry*2)
  }
  private ground(child: Child, depth: number) {
    // Terrain, contact shadows, destination marker, selection rings and paint/chunk graphics
    // are on the ground plane. Trees, grass blades, actors and their sprites stay upright.
    return !(child instanceof Phaser.GameObjects.Image) || (depth<3.5 && depth!==3.1)
  }
  private matrixFor(child: Child): Matrix | undefined {
    if (!this.active) return undefined
    const obj=child as unknown as Renderable
    if (!Number.isFinite(obj.x)||!Number.isFinite(obj.y)) return undefined
    if (this.ground(child,obj.depth)) return this.groundMatrix
    const x=obj.x-this.center.x,y=obj.y-this.center.y
    this.spriteMatrix.setTransform(1,0,0,1,this.cos*x+this.c*y-x,this.b*x+this.cos*y-y)
    return this.spriteMatrix
  }
  private hook(child: Child) {
    if (this.hooks.has(child)) return
    const obj=child as unknown as Renderable, web=obj.renderWebGLStep, canvas=obj.renderCanvas
    this.hooks.set(child,{web,canvas})
    if (web) obj.renderWebGLStep=(...args: unknown[])=>{
      const drawingContext=args[2] as {camera?:Camera}|undefined
      if (drawingContext?.camera===this.main && !args[3] && (args[4]===0||args[4]===undefined)) args[3]=this.matrixFor(child)
      web.apply(child,args)
    }
    if (canvas) obj.renderCanvas=(...args: unknown[])=>{
      if (args[2]===this.main && !args[3]) args[3]=this.matrixFor(child)
      canvas.apply(child,args)
    }
  }
  // One ordering rule for the native render list and the editor hit tests.
  // Keep the fractional selection/ghost bias from actorDepth, and leave ground/HUD bands intact.
  visualDepth(child: Child): number {
    const obj=child as unknown as Renderable
    const depth=Number.isFinite(obj.depth)?obj.depth:0
    if (!this.active || depth<4 || depth>=10 || !Number.isFinite(obj.x) || !Number.isFinite(obj.y)) return depth
    const x=obj.x-this.center.x, y=obj.y-this.center.y
    return depth+(this.center.y+this.b*x+this.cos*y-obj.y)/1000000
  }
  compareVisualDepth(a: Child,b: Child): number {
    const difference=this.visualDepth(a)-this.visualDepth(b)
    if (difference) return difference
    const canonical=(a as unknown as Renderable).depth-(b as unknown as Renderable).depth
    if (canonical) return canonical
    const list=this.options.scene.children.list
    return list.indexOf(a)-list.indexOf(b)
  }
  private visibleChildren = (children: Child[],camera: Camera): Child[] => {
    const visible=this.originalVisible.call(this.manager,children,camera)
    if (camera!==this.main||!this.active) return visible
    // The existing renderer owns the frame. Change its list order and matrices only.
    this.updateMatrix()
    const view=camera.worldView, p=this.center
    const ordered: {child:Child;order:number}[]=[]
    for (const child of visible) {
      const obj=child as unknown as Renderable
      const x=obj.x-p.x,y=obj.y-p.y
      const px=p.x+this.cos*x+this.c*y,py=p.y+this.b*x+this.cos*y
      if (child instanceof Phaser.GameObjects.Image && Number.isFinite(px)&&Number.isFinite(py)) {
        const radius=Math.hypot(child.displayWidth*Math.max(Math.abs(child.originX),Math.abs(1-child.originX)),child.displayHeight*Math.max(Math.abs(child.originY),Math.abs(1-child.originY)))*(this.ground(child,obj.depth)?Math.max(1,Math.hypot(this.cos,this.c,this.b,this.cos)):1)+16
        if (px+radius<view.x||px-radius>view.right||py+radius<view.y||py-radius>view.bottom) continue
      }
      this.hook(child)
      ordered.push({child,order:this.visualDepth(child)})
    }
    ordered.sort((a,b)=>a.order-b.order || this.compareVisualDepth(a.child,b.child))
    return ordered.map(item=>item.child)
  }
  private editable(target: EventTarget|null) {
    return target instanceof Element&&!!target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"]')
  }
  private overScene(target: EventTarget|null) { return target===this.canvas }
  private screen(clientX: number,clientY: number): IsoPoint {
    const rect=this.canvas.getBoundingClientRect()
    return {x:(clientX-rect.left)*this.main.width/Math.max(1,rect.width),y:(clientY-rect.top)*this.main.height/Math.max(1,rect.height)}
  }
  private miniHit(x:number,y:number) { return x>=12&&x<=137&&y>=38&&y<=144 }
  private focusGame() {
    const active=document.activeElement
    if (active instanceof HTMLElement&&this.editable(active)) active.blur()
    window.dispatchEvent(new Event('bloodvelt:resume-gameplay-input'))
  }
  private onKey=(event:KeyboardEvent)=>{
    // Do not intercept Space, C, WASD, arrows, Shift, UI shortcuts or Escape.
    if (event.code!=='KeyR'||event.repeat||event.isComposing||event.ctrlKey||event.altKey||event.metaKey||this.editable(event.target)||this.editable(document.activeElement)) return
    if (!this.active&&this.dragX===null) return
    if (!this.options.scene.input.keyboard?.enabled) return
    event.preventDefault(); event.stopImmediatePropagation()
    this.dragX=null
    this.targetAngle=Math.round(this.angle/360)*360
    this.save()
  }
  private onPointerDown=(event:PointerEvent)=>{ if (event.pointerType==='mouse') this.beginMouse(event) }
  private onMouseDown=(event:MouseEvent)=>this.beginMouse(event)
  private beginMouse(event:MouseEvent) {
    if (!this.overScene(event.target)||!document.hasFocus()||(event.button!==1&&event.button!==2)) return
    const point=this.screen(event.clientX,event.clientY)
    if (this.miniHit(point.x,point.y)) return
    if (event.button===1) {
      if (!this.options.canRotate()) return
      if (!(event instanceof PointerEvent)) event.preventDefault()
      event.stopImmediatePropagation()
      if (this.dragX!==null) return
      this.focusGame()
      this.options.onRotateStart()
      this.dragX=event.clientX
      this.targetAngle=this.angle
    } else {
      // The existing editor cancellation / teleport / brush actions keep priority.
      if (!this.options.canWalk()) return
      if (!(event instanceof PointerEvent)) event.preventDefault()
      event.stopImmediatePropagation()
      if (this.walkPointer) return
      this.focusGame()
      this.walkPointer={x:event.clientX,y:event.clientY}
      this.walkOrigin={...this.walkPointer}
      this.walkStarted=performance.now()
      this.walking=false
    }
  }
  private onMove=(event:PointerEvent)=>{
    if (event.pointerType!=='mouse') return
    if (this.walkPointer) {
      if (!(event.buttons&2)) this.endWalk()
      else {
        this.walkPointer={x:event.clientX,y:event.clientY}
        if (this.walkOrigin&&Math.hypot(event.clientX-this.walkOrigin.x,event.clientY-this.walkOrigin.y)>6&&this.options.canWalk()) this.startWalking()
      }
    }
    if (this.dragX===null) return
    if (!(event.buttons&4)) { this.endRotation(); return }
    // Left/right direction approved in 55.2D.4; the native projection uses the same convention.
    this.targetAngle-=(event.clientX-this.dragX)*this.sensitivity
    this.dragX=event.clientX
    // Do not suppress native pointer moves: editor ghosts and the cursor still need them.
  }
  private onUp=(event:MouseEvent)=>{
    if (event.button===2&&this.walkPointer) {
      const quick=!this.walking&&performance.now()-this.walkStarted<this.holdMs
      this.endWalk()
      event.preventDefault(); event.stopImmediatePropagation()
      if (quick&&this.options.canWalk()&&this.overScene(event.target)) {
        const point=this.screen(event.clientX,event.clientY)
        this.options.onContextClick(point.x,point.y)
      }
    }
    if (event.button===1&&this.dragX!==null) { this.endRotation(); event.preventDefault(); event.stopImmediatePropagation() }
  }
  private onContextMenu=(event:MouseEvent)=>{ if (this.walkPointer||this.overScene(event.target)) event.preventDefault() }
  private onAuxClick=(event:MouseEvent)=>{ if (event.button===1&&this.overScene(event.target)) event.preventDefault() }
  private startWalking() { if (!this.walking) { this.walking=true; this.options.onWalkStart() } }
  private endWalk() { this.walkPointer=null; this.walkOrigin=null; this.walking=false }
  private endRotation() { if (this.dragX!==null) this.save(); this.dragX=null }
  private endGestures=()=>{this.endWalk();this.endRotation()}
  pointerDirection(): IsoPoint|undefined {
    if (!this.walkPointer) return undefined
    if (!this.options.canWalk()) { this.endWalk(); return undefined }
    if (!this.walking) {
      if (performance.now()-this.walkStarted<this.holdMs) return undefined
      this.startWalking()
    }
    if (!this.overScene(document.elementFromPoint(this.walkPointer.x,this.walkPointer.y))) return {x:0,y:0}
    const screen=this.screen(this.walkPointer.x,this.walkPointer.y)
    if (this.miniHit(screen.x,screen.y)) return {x:0,y:0}
    const point=this.screenToWorld(screen.x,screen.y), p=this.options.pivot()
    const x=point.x-p.x,y=point.y-p.y,length=Math.hypot(x,y)
    const visibleDistance=Math.hypot(this.cos*x+this.c*y,this.b*x+this.cos*y)*this.main.zoom
    return length<0.001||visibleDistance<16?{x:0,y:0}:{x:x/length,y:y/length}
  }
  private onWheel=(event:WheelEvent)=>{
    if (!this.overScene(event.target)||event.ctrlKey||!event.deltaY) return
    event.preventDefault();event.stopImmediatePropagation()
    const point=this.screen(event.clientX,event.clientY)
    if (this.miniHit(point.x,point.y)) {this.options.onMinimapWheel(event.deltaY<0?5:-5);return}
    if (this.options.onEditorWheel(event.deltaY,point)) return
    const [lo,hi]=this.options.zoomLimits()
    const base=this.zoomSettling?this.targetZoom:this.main.zoom
    this.targetZoom=clamp(base*(event.deltaY<0?1.1:1/1.1),lo,hi)
    this.zoomSettling=true
    this.save()
  }
  private destroy=()=>{
    this.onPageHide()
    if (this.manager.getVisibleChildren===this.visibleChildren) this.manager.getVisibleChildren=this.originalVisible
    for (const child of this.options.scene.children?.list ?? []) {
      const hook=this.hooks.get(child)
      if (!hook) continue
      const obj=child as unknown as Renderable
      if (hook.web) obj.renderWebGLStep=hook.web
      if (hook.canvas) obj.renderCanvas=hook.canvas
    }
    this.options.scene.events.off('preupdate',this.tick)
    window.removeEventListener('pointerdown',this.onPointerDown,true)
    window.removeEventListener('mousedown',this.onMouseDown,true)
    window.removeEventListener('pointermove',this.onMove,true)
    window.removeEventListener('pointerup',this.onUp,true)
    window.removeEventListener('mouseup',this.onUp,true)
    window.removeEventListener('pointercancel',this.endGestures,true)
    window.removeEventListener('contextmenu',this.onContextMenu,true)
    window.removeEventListener('auxclick',this.onAuxClick,true)
    window.removeEventListener('wheel',this.onWheel,true)
    window.removeEventListener('keydown',this.onKey,true)
    window.removeEventListener('blur',this.endGestures)
    window.removeEventListener('pagehide',this.onPageHide)
    document.removeEventListener('visibilitychange',this.onVisibility)
  }
}

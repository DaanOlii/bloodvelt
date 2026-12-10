import Phaser from 'phaser'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { WORLD_ELEVATION_DEG } from './isoProjection'
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js'
import { readShadowQuality } from './shadowSettings'

export type ModelInstance = { id: number; key: string; x: number; y: number; yaw: number; flip: boolean; variation: number; sprites: Phaser.GameObjects.Image[]; moving: boolean; ghost?: boolean; canopy?: Phaser.GameObjects.Image }
export type ActorInstance = { sprite: Phaser.GameObjects.Image; yaw: number; mode: string; body: number; height: number; shadow?: Phaser.GameObjects.Image }
type Child = Phaser.GameObjects.GameObject
type Camera = Phaser.Cameras.Scene2D.Camera
type Picture = { mesh: THREE.Sprite; frameKey: string }
const ROOT = '/game/f28/'
const EXTRA = '/game/f283/'
const MAX_EXTRA_MODELS = 48
const MAX_PENDING = 8
const LAYER = 'bv-f28-composite'
// F28.5: single public entry; internal asset fallback remains available.
export const wantsWorld3D = () => true
const deg = Math.PI / 180
const SCALE = 48 // 120 Blender pixels/unit * 0.4 established visual scale
const MAX_FRAMES = 384
const MAX_FRAME_BYTES = 96 * 1024 * 1024
const qualityLow = new URLSearchParams(location.search).get('f28quality') === 'low'
const projectedShadows = new URLSearchParams(location.search).get('f28shadows') !== '0'
// F28.1: fallback palette only for the five pack-03 GLBs exported without
// baseColor or vertex colors. Approximation of approved F20 sprite colors.
const PACK03_COLORS: Record<string, number> = {
  Wood: 0x79543a, Green: 0x527743, Berry: 0xa94e37,
  Mushroom_Top: 0x98715a, Mushroom_Bottom: 0xc7b697,
  Cyan: 0x53b4bb, Yellow: 0xd7b96b,
}
const renderSize = (width: number, height: number) => {
  const factor = Math.min(1, (qualityLow ? 1280 : 1920) / Math.max(1,width), (qualityLow ? 720 : 1080) / Math.max(1,height))
  return { width: Math.max(1,Math.round(width*factor)), height: Math.max(1,Math.round(height*factor)) }
}


/** Transitional single-pass 3D world compositor. Phaser still owns terrain,
 * controls, persistence, colliders, HUD and animation state. No angular PNGs
 * are generated or uploaded for the converted objects. One canvas transfer/frame. */
export class World3D {
  readonly layer: Phaser.GameObjects.Image
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene3 = new THREE.Scene()
  private readonly camera3 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40000)
  private readonly templates = new Map<string, THREE.Group>()
  private readonly baseKeys = new Set<string>()
  private readonly extraKeys = new Set<string>()
  private readonly extraFailed = new Set<string>()
  private readonly pending = new Set<string>()
  private extraLoading = false
  private readonly loader = new GLTFLoader()
  private actorTemplate?: { root: THREE.Group; clips: THREE.AnimationClip[] }
  private readonly actors = new Map<Phaser.GameObjects.Image, { root: THREE.Group; mixer: THREE.AnimationMixer; action?: THREE.AnimationAction; mode: string; yaw: number }>()
  private lastActorAt = 0
  private readonly sun = new THREE.DirectionalLight(0xfff8ed, 1.65)
  private readonly shadowMaterial = new THREE.ShadowMaterial({color:0x20251c,opacity:0.16,depthWrite:false})
  private readonly shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(1,1),this.shadowMaterial)
  private shadowMode = ''
  private readonly models = new Map<number, { key: string; root: THREE.Object3D; ghost?: boolean }>()
  private readonly pictures = new Map<Phaser.GameObjects.Image, Picture>()
  private readonly frameTextures = new Map<string, THREE.CanvasTexture>()
  private readonly imageIds = new WeakMap<object, number>()
  private imageId = 0
  private readonly ray = new THREE.Raycaster()
  private readonly texture: Phaser.Textures.CanvasTexture
  private readonly ctx: CanvasRenderingContext2D
  private destroyed = false
  private failed = false
  private loaded = false
  private error = ''
  private visibleModels = 0
  private fallback = 0
  private lastCost = 0
  private readonly onLost = (e: Event) => { e.preventDefault(); this.failed = true; this.error = 'Contexto WebGL 3D perdido'; this.layer.setVisible(false) }
  constructor(gameScene: Phaser.Scene) {
    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !qualityLow, powerPreference: 'high-performance', premultipliedAlpha: true })
    this.renderer.setClearColor(0x000000, 0)
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.setPixelRatio(1)
    // F28.4: neutral fill keeps shaded surfaces readable without changing the terrain.
    this.scene3.add(new THREE.HemisphereLight(0xffffff, 0xc0b6a4, 1.65))
    this.scene3.add(new THREE.AmbientLight(0xffffff, 0.45))
    this.sun.position.set(-300,600,-400); this.scene3.add(this.sun,this.sun.target)
    this.shadowPlane.rotation.x=-Math.PI/2; this.shadowPlane.position.y=-0.35
    this.shadowPlane.receiveShadow=true; this.shadowPlane.renderOrder=-100
    this.shadowPlane.visible=false; this.scene3.add(this.shadowPlane)
    this.renderer.shadowMap.type=THREE.PCFShadowMap
    this.sun.shadow.bias=-0.0003; this.sun.shadow.normalBias=0.6
    this.sun.shadow.camera.near=1; this.sun.shadow.camera.far=5000
    const initial = renderSize(gameScene.cameras.main.width, gameScene.cameras.main.height)
    this.renderer.setSize(initial.width,initial.height,false)
    const tex = gameScene.textures.createCanvas(LAYER, initial.width, initial.height)
    if (!tex) { this.renderer.dispose(); throw new Error('Falha ao criar textura de composicao') }
    this.texture = tex; this.ctx = tex.getContext()
    this.texture.setFilter(Phaser.Textures.FilterMode.LINEAR)
    this.layer = gameScene.add.image(0, 0, LAYER).setName(LAYER).setOrigin(0.5).setScrollFactor(1).setDepth(9.9).setVisible(false)
    this.renderer.domElement.addEventListener('webglcontextlost', this.onLost)
    void this.load()
  }
  get active() { return this.loaded && !this.failed && !this.destroyed }
  get status() { return `${this.active ? '3D ativo F28.5' : this.failed ? 'fallback 2D: '+this.error : 'carregando 3D'} | modelos base ${this.baseKeys.size}/19 | biblioteca ${this.baseKeys.size+this.extraKeys.size} | cache ${this.templates.size} | fila ${this.pending.size} | falhas ${this.extraFailed.size} | atores 3D ${this.actors.size} | instancias ${this.visibleModels} | sprites ${this.fallback} | composicao CPU ${this.lastCost.toFixed(1)}ms` }
  has(key: string) { return this.active && this.templates.has(key) }
  available(key: string) { return this.baseKeys.has(key) || this.extraKeys.has(key) }
  private requestExtra(key: string) {
    if (!this.extraKeys.has(key) || this.templates.has(key) || this.extraFailed.has(key) || this.pending.size>=MAX_PENDING) return
    this.pending.add(key); void this.pumpExtra()
  }
  private async pumpExtra() {
    if (this.extraLoading || this.destroyed) return
    this.extraLoading=true
    try {
      while (this.pending.size && !this.destroyed) {
        const key=this.pending.values().next().value as string
        try {
          const gltf=await this.loader.loadAsync(EXTRA+'models/'+key+'.glb')
          if (this.destroyed) { this.disposeModel(gltf.scene); return }
          this.prepareMaterials(gltf.scene,key); this.templates.set(key,gltf.scene)
        } catch (error) { this.extraFailed.add(key); console.warn('F28.3 recurso indisponivel',key,error) }
        finally { this.pending.delete(key) }
      }
    } finally { this.extraLoading=false }
  }
  private async loadExpansion() {
    try {
      const response=await fetch(EXTRA+'manifest.json')
      if (!response.ok) return
      const m=await response.json() as { models?: string[]; ranger?: boolean }
      if (this.destroyed) return
      if (Array.isArray(m.models)) for (const key of m.models) if (/^bva-\d\d-[a-f0-9]+$/.test(key) && !this.baseKeys.has(key)) this.extraKeys.add(key)
      if (m.ranger && new URLSearchParams(location.search).get('f28actors') !== '0') {
        const gltf=await this.loader.loadAsync(EXTRA+'actors/ranger.glb')
        if (this.destroyed) { this.disposeModel(gltf.scene); return }
        if (!['idle','walk','run'].every(name=>gltf.animations.some(c=>c.name===name && c.duration>0 && c.tracks.length>0))) { this.disposeModel(gltf.scene); throw new Error('Clipes do patrulheiro incompletos') }
        this.prepareMaterials(gltf.scene,'ranger'); this.actorTemplate={root:gltf.scene,clips:gltf.animations}
      }
    } catch (error) { console.warn('F28.3 expansao opcional:',error) }
  }
  private prepareMaterials(root: THREE.Group,key: string) {
        root.traverse(node => {
          if (!(node instanceof THREE.Mesh)) return
          node.castShadow=true; node.receiveShadow=true
          for (const mat of Array.isArray(node.material) ? node.material : [node.material]) {
            if (!(mat instanceof THREE.MeshStandardMaterial)) continue
            // Authored flat wall panels must remain visible from the back.
            if (['bva-08-5d7b41f57de16039b2e9','bva-08-62228c577cbb0c4ea4d8','bva-08-4d3bff385a37d97ec74a'].includes(key)) mat.side=THREE.DoubleSide
            if (key.startsWith('bva-03-') && !mat.map && !mat.vertexColors && Object.hasOwn(PACK03_COLORS,mat.name)) {
              mat.color.setHex(PACK03_COLORS[mat.name]); mat.metalness=0; mat.roughness=0.9
            } else if (key.startsWith('bva-05-') && !mat.map && !mat.metalnessMap) {
              const palette: Record<string, number> = { colorRed:0xb74b43, colorRedDark:0x953a32, wood:0xa77345, woodBark:0x805b3c, stone:0x99988d }
              if (Object.hasOwn(palette,mat.name)) mat.color.setHex(palette[mat.name])
              mat.metalness=0; mat.roughness=0.9
            } else if (mat.name === 'MI_MetalOrnaments' && !mat.metalnessMap) {
              mat.metalness=0.15; mat.roughness=0.75
            }
            // No environment map: a fully metallic surface loses its diffuse lighting.
            // Keep metallic detail but retain a diffuse contribution for stylized assets.
            mat.metalness = Math.min(mat.metalness, 0.35)
            mat.roughness = Math.max(mat.roughness, 0.55)
            if (mat.aoMap) mat.aoMapIntensity = Math.min(mat.aoMapIntensity, 0.65)
            // Preserve authored UVs and normal maps, improve oblique detail.
            for (const map of [mat.map,mat.normalMap,mat.roughnessMap,mat.metalnessMap,mat.aoMap]) {
              if (map) { map.anisotropy=Math.min(qualityLow?2:8,this.renderer.capabilities.getMaxAnisotropy()); map.needsUpdate=true }
            }
          }
        })
  }
  private async load() {
    try {
      const response = await fetch(ROOT+'manifest.json')
      if (!response.ok) throw new Error('Manifesto 3D indisponivel')
      const manifest = await response.json() as { models: string[] }
      if (manifest.models.length !== 19 || new Set(manifest.models).size !== 19 || manifest.models.some(id => !/^bva-\d\d-[a-f0-9]+$/.test(id))) throw new Error('Manifesto 3D invalido')
      // Bounded sequential loading avoids a burst of texture decoding.
      for (const key of manifest.models) {
        if (this.destroyed) return
        const gltf = await this.loader.loadAsync(ROOT+'models/'+key+'.glb')
        if (this.destroyed) { this.disposeModel(gltf.scene); return }
        // glTF defaults to metallic=1 when the exporter omits PBR fields.
        // Matte stylized models without any authored color must not render as metal.
        this.prepareMaterials(gltf.scene,key)
        this.templates.set(key, gltf.scene); this.baseKeys.add(key)
      }
      this.loaded = true
      void this.loadExpansion()
    } catch (error) { this.failed = true; this.error = String(error); console.warn('Bloodvelt F28:', error) }
  }
  private disposeModel(root: THREE.Object3D) {
    const materials = new Set<THREE.Material>(), geometries = new Set<THREE.BufferGeometry>(), textures = new Set<THREE.Texture>()
    root.traverse(o => { if (o instanceof THREE.Mesh) { geometries.add(o.geometry); for (const m of Array.isArray(o.material) ? o.material : [o.material]) materials.add(m) } })
    for (const m of materials) { for (const value of Object.values(m)) if (value instanceof THREE.Texture) textures.add(value); m.dispose() }
    for (const g of geometries) g.dispose(); for (const t of textures) t.dispose()
  }
  private removeModel(entry: { root: THREE.Object3D; ghost?: boolean }) {
    this.scene3.remove(entry.root)
    if (entry.ghost) entry.root.traverse(o=>{ if (o instanceof THREE.Mesh) for (const mat of Array.isArray(o.material)?o.material:[o.material]) mat.dispose() })
  }
  private updateActors(children: Set<Child>, actors: ActorInstance[], hidden: Set<Child>, pivot: {x:number;y:number},ratio:number) {
    const now=performance.now(), dt=Math.min(0.05,Math.max(0,(now-(this.lastActorAt||now))/1000)); this.lastActorAt=now
    const live=new Set<Phaser.GameObjects.Image>()
    if (this.actorTemplate) for (const actor of actors) {
      const s=actor.sprite
      const clip=this.actorTemplate.clips.find(c=>c.name===actor.mode)
      if (!clip || !children.has(s) || !s.visible || !s.active || s.alpha<0.999) continue
      const screen=new THREE.Vector3(s.x-pivot.x,0,(s.y-pivot.y)/ratio).project(this.camera3)
      if(Math.abs(screen.x)>1.5||Math.abs(screen.y)>1.5)continue
      let entry=this.actors.get(s)
      if (!entry) {
        const root=cloneSkinned(this.actorTemplate.root) as THREE.Group; this.scene3.add(root)
        entry={root,mixer:new THREE.AnimationMixer(root),mode:'',yaw:actor.yaw}; this.actors.set(s,entry)
      }
      if (entry.mode!==actor.mode) {
        const next=entry.mixer.clipAction(clip); next.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).play()
        if (entry.action && entry.action!==next) entry.action.crossFadeTo(next,0.12,false)
        entry.action=next; entry.mode=actor.mode
      }
      const delta=Math.atan2(Math.sin(actor.yaw-entry.yaw),Math.cos(actor.yaw-entry.yaw))
      entry.yaw+=delta*(1-Math.exp(-dt*18)); entry.root.rotation.y=entry.yaw
      entry.root.position.set(s.x-pivot.x,0,(s.y-pivot.y)/ratio)
      const scale=256/2.35*0.4; entry.root.scale.set(scale*actor.body,scale*actor.height,scale*actor.body)
      entry.mixer.update(dt); live.add(s); hidden.add(s)
      if(this.shadowPlane.visible&&actor.shadow)hidden.add(actor.shadow)
    }
    for (const [s,entry] of this.actors) if (!live.has(s)) { entry.mixer.stopAllAction(); entry.mixer.uncacheRoot(entry.root); this.scene3.remove(entry.root); this.actors.delete(s) }
  }
  private configureShadows(center: THREE.Vector3,w:number,h:number) {
    const quality=readShadowQuality(), mode=!projectedShadows?'off':qualityLow && quality==='high'?'medium':quality
    const enabled=mode==='medium'||mode==='high'
    if (mode!==this.shadowMode) {
      this.shadowMode=mode; this.renderer.shadowMap.enabled=enabled; this.sun.castShadow=enabled
      const resolution=mode==='high'?1024:512
      this.sun.shadow.map?.dispose(); this.sun.shadow.map=null; this.sun.shadow.mapSize.set(resolution,resolution)
      this.scene3.traverse(o=>{if(o instanceof THREE.Mesh) for(const m of Array.isArray(o.material)?o.material:[o.material])m.needsUpdate=true})
    }
    this.shadowPlane.visible=enabled
    // Keep the sun direction identical across shadow quality modes.
    this.sun.target.position.copy(center); this.sun.position.copy(center).add(new THREE.Vector3(-600,1200,-800))
    if (!enabled) return
    const radius=Math.min(3200,Math.max(500,w,h/Math.sin(WORLD_ELEVATION_DEG*deg))*0.85)
    this.shadowPlane.position.set(center.x,-0.35,center.z); this.shadowPlane.scale.set(radius*3,radius*3,1)
    this.shadowMaterial.opacity=mode==='high'?0.16:0.10
    const cam=this.sun.shadow.camera; cam.left=-radius;cam.right=radius;cam.top=radius;cam.bottom=-radius;cam.updateProjectionMatrix()
  }
  private getFrame(sprite: Phaser.GameObjects.Image) {
    const frame = sprite.frame
    const source = sprite.texture.getSourceImage(frame.sourceIndex) as CanvasImageSource
    if (!source) throw new Error('Fonte do sprite indisponivel')
    let id = this.imageIds.get(source as object)
    if (id === undefined) { id = ++this.imageId; this.imageIds.set(source as object, id) }
    const key = `${id}:${frame.cutX}:${frame.cutY}:${frame.cutWidth}:${frame.cutHeight}:${sprite.flipX}`
    let texture = this.frameTextures.get(key)
    if (texture) { this.frameTextures.delete(key); this.frameTextures.set(key, texture); return { key, texture } }
    const canvas = document.createElement('canvas'); const scale = Math.min(1, 512 / Math.max(frame.cutWidth, frame.cutHeight)); canvas.width = Math.max(1,Math.round(frame.cutWidth*scale)); canvas.height = Math.max(1,Math.round(frame.cutHeight*scale))
    const ctx = canvas.getContext('2d'); if (!ctx || !canvas.width || !canvas.height) throw new Error('Frame invalido')
    if (sprite.flipX) { ctx.translate(canvas.width,0); ctx.scale(-1,1) }
    ctx.drawImage(source, frame.cutX, frame.cutY, frame.cutWidth, frame.cutHeight, 0, 0, canvas.width, canvas.height)
    texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter; texture.magFilter = THREE.LinearFilter
    this.frameTextures.set(key, texture)
    return { key, texture }
  }
  private trimFrames() {
    const live = new Set([...this.pictures.values()].map(p => p.frameKey))
    let bytes=0
    for (const texture of this.frameTextures.values()) { const image=texture.image as HTMLCanvasElement; bytes+=image.width*image.height*4 }
    for (const [key, texture] of this.frameTextures) {
      if (this.frameTextures.size <= MAX_FRAMES && bytes <= MAX_FRAME_BYTES) break
      if (!live.has(key)) { const image=texture.image as HTMLCanvasElement; bytes-=image.width*image.height*4; texture.dispose(); this.frameTextures.delete(key) }
    }
  }
  draw(children: Child[], main: Camera, objects: ModelInstance[], angle: number, pivot: { x: number; y: number }, ratio: number, focus: {x:number;y:number}, actors: ActorInstance[] = []): Set<Child> {
    const hidden = new Set<Child>()
    if (!this.active) { this.layer.setVisible(false); return hidden }
    const begin = performance.now()
    try {
      const width = main.width, height = main.height, zoom = main.zoom
      if (!(width > 0 && height > 0 && zoom > 0 && ratio > 0)) { this.layer.setVisible(false); return hidden }
      const size = renderSize(width,height), rw=size.width, rh=size.height
      if (this.renderer.domElement.width !== rw || this.renderer.domElement.height !== rh) this.renderer.setSize(rw, rh, false)
      if (this.texture.width !== rw || this.texture.height !== rh) {
        this.texture.setSize(rw, rh)
        // CanvasTexture changes its backing frame, not necessarily the Image's
        // cached width/display origin. Rebind before calculating display scale.
        this.layer.setTexture(LAYER).setSizeToFrame().setOrigin(0.5,0.5)
      }
      const w = width/zoom, h = height/zoom, a = angle*deg, e = WORLD_ELEVATION_DEG*deg
      const direction = new THREE.Vector3(Math.sin(a)*Math.cos(e), Math.sin(e), Math.cos(a)*Math.cos(e))
      const center = new THREE.Vector3(focus.x-pivot.x,0,(focus.y-pivot.y)/ratio)
      this.camera3.left=-w/2; this.camera3.right=w/2; this.camera3.top=h/2; this.camera3.bottom=-h/2
      this.camera3.position.copy(center).addScaledVector(direction, 10000); this.camera3.lookAt(center); this.camera3.updateProjectionMatrix(); this.camera3.updateMatrixWorld()
      this.configureShadows(center,w,h)
      const visible = new Set(children)
      const modelSprites = new Set<Child>()
      const liveModels = new Set<number>()
      for (const object of objects) {
        if (object.moving || !object.sprites.some(s => visible.has(s) && s.visible && s.alpha > 0)) continue
        // Conservative projected culling, independent of the old sprite angle.
        const x=object.x-pivot.x, z=(object.y-pivot.y)/ratio
        const sx=Math.cos(a)*(x-center.x)-Math.sin(a)*(z-center.z), sy=Math.sin(e)*(Math.sin(a)*(x-center.x)+Math.cos(a)*(z-center.z))
        const margin = Math.max(200, ...object.sprites.map(s=>Math.hypot(s.displayWidth,s.displayHeight)))
        if (Math.abs(sx)>w/2+margin || Math.abs(sy)>h/2+margin) continue
        const template=this.templates.get(object.key)
        if (!template) { this.requestExtra(object.key); continue }
        if (!this.baseKeys.has(object.key)) { this.templates.delete(object.key); this.templates.set(object.key,template) }
        let entry = this.models.get(object.id)
        if (entry && (entry.key !== object.key || entry.ghost!==object.ghost)) { this.removeModel(entry); this.models.delete(object.id); entry=undefined }
        if (!entry) {
          const root=template.clone(true); root.userData.bvId=object.id
          if (object.ghost) root.traverse(o=>{if(o instanceof THREE.Mesh){o.castShadow=false; o.receiveShadow=false; const copy=(m:THREE.Material)=>{const c=m.clone();c.transparent=true;c.opacity=0.65;c.depthWrite=false;return c};o.material=Array.isArray(o.material)?o.material.map(copy):copy(o.material)}})
          this.scene3.add(root); entry={key:object.key,root,ghost:object.ghost}; this.models.set(object.id,entry)
        }
        if(object.ghost) entry.root.traverse(o=>{if(o instanceof THREE.Mesh) for(const m of Array.isArray(o.material)?o.material:[o.material]) if(m instanceof THREE.MeshStandardMaterial) m.color.setHex(object.sprites[0].tintTopLeft)})
        const size=SCALE*object.variation
        entry.root.position.set(x,0,z); entry.root.rotation.y=object.yaw*deg; entry.root.scale.set(object.flip?-size:size,size,size)
        liveModels.add(object.id)
        for (const sprite of object.sprites) { modelSprites.add(sprite); hidden.add(sprite) }
        if(this.shadowPlane.visible&&object.canopy)hidden.add(object.canopy)
      }
      for (const [id,entry] of this.models) if (!liveModels.has(id)) { this.removeModel(entry); this.models.delete(id) }
      const used=new Set([...this.models.values()].map(m=>m.key))
      for (const [key,template] of this.templates) {
        if (this.templates.size<=this.baseKeys.size+MAX_EXTRA_MODELS) break
        if (!this.baseKeys.has(key)&&!used.has(key)){this.disposeModel(template);this.templates.delete(key)}
      }
      this.updateActors(visible,actors,hidden,pivot,ratio)
      const livePictures = new Set<Phaser.GameObjects.Image>()
      for (const child of children) {
        if (!(child instanceof Phaser.GameObjects.Image) || child===this.layer || modelSprites.has(child) || hidden.has(child) || !child.visible || !child.active || child.alpha<=0 || !(child.depth>=4 && child.depth<9.9 || child.depth===3.1)) continue
        // Existing animated actors, unsupported assets and editor ghosts use their current frame.
        const x=child.x-pivot.x,z=(child.y-pivot.y)/ratio
        const sx=Math.cos(a)*(x-center.x)-Math.sin(a)*(z-center.z), sy=Math.sin(e)*(Math.sin(a)*(x-center.x)+Math.cos(a)*(z-center.z))
        if (Math.abs(sx)>w/2+child.displayWidth+100 || Math.abs(sy)>h/2+child.displayHeight+100) continue
        const { key, texture }=this.getFrame(child)
        let pic=this.pictures.get(child)
        if (!pic) { const mesh=new THREE.Sprite(new THREE.SpriteMaterial({ map:texture, alphaTest:0.08, transparent:false, depthWrite:true, toneMapped:false })); this.scene3.add(mesh); pic={mesh,frameKey:key}; this.pictures.set(child,pic) }
        const mat=pic.mesh.material; mat.map=texture; mat.color.setHex(Number.isFinite(child.tintTopLeft)?child.tintTopLeft:0xffffff); mat.opacity=child.alpha; const transparent=child.alpha<0.999; if(mat.transparent!==transparent){mat.transparent=transparent; mat.needsUpdate=true}; mat.depthWrite=!transparent
        pic.frameKey=key
        pic.mesh.position.set(x,0,z); pic.mesh.center.set(child.originX,1-child.originY)
        pic.mesh.scale.set(Math.abs(child.displayWidth),Math.abs(child.displayHeight),1)
        livePictures.add(child); hidden.add(child)
      }
      for (const [sprite,pic] of this.pictures) if (!livePictures.has(sprite)) { this.scene3.remove(pic.mesh); pic.mesh.material.dispose(); this.pictures.delete(sprite) }
      this.trimFrames()
      this.renderer.render(this.scene3,this.camera3)
      this.ctx.clearRect(0,0,rw,rh); this.ctx.drawImage(this.renderer.domElement,0,0,rw,rh); this.texture.refresh()
      // Native camera origin and scroll must be applied once, exactly as for
      // the projected ground. This compositing image must NOT orbit itself.
      const anchor=main.getWorldPoint(main.x+width/2,main.y+height/2)
      this.layer.setPosition(anchor.x,anchor.y).setDisplaySize(w,h).setVisible(true)
      this.visibleModels=liveModels.size; this.fallback=livePictures.size; this.lastCost=performance.now()-begin
      return hidden
    } catch (error) { this.failed=true; this.error=String(error); this.layer.setVisible(false); console.warn('Bloodvelt F28 fallback:',error); return new Set() }
  }
  pick(screenX: number, screenY: number, width: number, height: number) {
    if (!this.active || !this.layer.visible || width<=0 || height<=0) return undefined
    this.ray.setFromCamera(new THREE.Vector2(2*screenX/width-1,1-2*screenY/height),this.camera3)
    const hits=this.ray.intersectObjects([...this.models.values()].map(e=>e.root),true)
    for (const hit of hits) { let node:THREE.Object3D|null=hit.object; while(node){if(typeof node.userData.bvId==='number'&&node.userData.bvId>=0)return node.userData.bvId as number;node=node.parent} }
    return undefined
  }
  destroy() {
    if (this.destroyed) return; this.destroyed=true
    this.renderer.domElement.removeEventListener('webglcontextlost',this.onLost)
    for (const p of this.pictures.values()) p.mesh.material.dispose()
    for (const t of this.frameTextures.values()) t.dispose()
    for (const t of this.templates.values()) this.disposeModel(t)
    for (const entry of this.models.values()) this.removeModel(entry)
    for (const entry of this.actors.values()) {entry.mixer.stopAllAction();entry.mixer.uncacheRoot(entry.root)}
    if(this.actorTemplate)this.disposeModel(this.actorTemplate.root)
    this.shadowPlane.geometry.dispose(); this.shadowMaterial.dispose(); this.sun.shadow.map?.dispose()
    this.scene3.clear(); this.renderer.dispose(); this.renderer.forceContextLoss()
    const manager=this.layer.scene.textures; this.layer.destroy(); manager.remove(LAYER)
  }
}

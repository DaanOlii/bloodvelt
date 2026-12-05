import { useEffect, useRef, useSyncExternalStore } from 'react'
import { getPlayerAppearance, subscribePlayerAppearance, type CharacterModel } from '../game/playerAppearance'
import { rangerClips, rangerUrl } from '../game/rangerCatalog'
import humanIdle from '../assets/entities/player/animations/human_idle_south.png'

export function usePlayerAppearance() {
  return useSyncExternalStore(subscribePlayerAppearance, getPlayerAppearance)
}

type Crop = { x: number; y: number; w: number; h: number }
type Sheet = { image: HTMLImageElement; frames: number; columns: number; w: number; h: number; fps: number; bounds: Crop }
export const portraitDirections = ['south','southwest','west','northwest','north','northeast','east','southeast'] as const
export type PortraitDirection = typeof portraitDirections[number]
const cache = new Map<string, Promise<Sheet>>()
function loadIdle(model: CharacterModel, direction: PortraitDirection): Promise<Sheet> {
  const key = `${model}:${model === 'ranger' ? direction : 'south'}`
  const existing = cache.get(key)
  if (existing) return existing
  const promise = new Promise<Sheet>((resolve, reject) => {
    const clip = rangerClips.find(c => c.name === 'Idle_Loop')
    const ranger = model === 'ranger'
    if (ranger && !clip) { reject(new Error('Idle_Loop não encontrado')); return }
    const w = ranger ? clip!.width : 256, h = ranger ? clip!.height : 256
    const frames = ranger ? clip!.frames : 4, columns = ranger ? clip!.columns : 4
    const fps = ranger ? clip!.fps : 4
    const image = new Image()
    image.onload = () => {
      try {
        if (image.width < columns * w || image.height < Math.ceil(frames / columns) * h) throw new Error('Folha incompleta')
        const scan = document.createElement('canvas'); scan.width = w; scan.height = h
        const ctx = scan.getContext('2d', { willReadFrequently: true })
        if (!ctx) throw new Error('Canvas indisponível')
        let left = w, top = h, right = -1, bottom = -1
        for (let i = 0; i < (ranger ? frames : 1); i++) {
          ctx.clearRect(0, 0, w, h)
          ctx.drawImage(image, i % columns * w, Math.floor(i / columns) * h, w, h, 0, 0, w, h)
          const pixels = ctx.getImageData(0, 0, w, h).data
          for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (pixels[(y * w + x) * 4 + 3] > 16) {
            left = Math.min(left,x); top = Math.min(top,y); right = Math.max(right,x); bottom = Math.max(bottom,y)
          }
        }
        if (right < left) throw new Error('Folha vazia')
        const bounds = {x:left,y:top,w:right-left+1,h:bottom-top+1}
        resolve({image,frames,columns,w,h,fps,bounds})
      } catch (error) { reject(error) }
    }
    image.onerror = () => reject(new Error('Falha ao carregar repouso'))
    image.src = ranger ? rangerUrl(clip!.directions[direction]) : humanIdle
  })
  cache.set(key,promise)
  void promise.catch(() => { if (cache.get(key) === promise) cache.delete(key) })
  return promise
}
export default function CharacterPortrait({ model, bust = false, animate = true, className, direction = 'south', fixedScale = false }: { model: CharacterModel; bust?: boolean; animate?: boolean; className?: string; direction?: PortraitDirection; fixedScale?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let disposed = false, timer: number | undefined
    const node = canvas.current
    const ctx = node?.getContext('2d')
    if (!node || !ctx) return
    ctx.clearRect(0,0,node.width,node.height)
    const drawSheet = (sheet: Sheet) => {
      if (disposed) return
      const b = sheet.bounds
      // Mesmo recorte para todos os quadros: respiração sem saltos de enquadramento.
      const crop = bust ? {x:b.x,y:b.y,w:b.w,h:Math.ceil(b.h*.49)} : b
      const scale = fixedScale && model === 'ranger' ? Math.min((node.width-6)/160,(node.height-6)/216) : Math.min((node.width-6)/crop.w,(node.height-6)/crop.h)
      const dw = crop.w*scale, dh = crop.h*scale
      let frame = 0
      const draw = () => {
        ctx.clearRect(0,0,node.width,node.height)
        ctx.imageSmoothingEnabled = model !== 'ranger'
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(sheet.image,frame%sheet.columns*sheet.w+crop.x,Math.floor(frame/sheet.columns)*sheet.h+crop.y,crop.w,crop.h,(node.width-dw)/2,fixedScale && model === 'ranger' ? node.height-8-dh : (node.height-dh)/2,dw,dh)
        frame = (frame+1)%sheet.frames
      }
      draw()
      if (animate && model === 'ranger') timer = window.setInterval(() => { if (!document.hidden) draw() },1000/sheet.fps)
    }
    void loadIdle(model,direction).then(drawSheet).catch(() => { if (!disposed) ctx.clearRect(0,0,node.width,node.height) })
    return () => { disposed=true; if(timer!==undefined) window.clearInterval(timer) }
  },[model,bust,animate,direction,fixedScale])
  return <canvas ref={canvas} className={className} width={bust?128:160} height={bust?140:280} role="img" aria-label={model==='ranger'?'Patrulheiro':'Aventureiro'} style={{display:'block',width:'100%',height:'100%',objectFit:'contain',imageRendering:model==='ranger'?'pixelated':'auto',minHeight:0,maxWidth:'100%'}} />
}

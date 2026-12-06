import horseMount from '../assets/entities/mounts/horse_mount.png'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { getPlayerStatus, subscribePlayerStatus } from '../game/playerStatus'
import CharacterPortrait from './CharacterPortrait'
import { usePlayerAppearance } from './characterPortraitHelpers'
import './PlayerHud.css'

function Resource({ label, value, max, kind, exhausted = false }: {
  label: string; value: number; max: number; kind: 'health' | 'mana' | 'stamina'; exhausted?: boolean
}) {
  return <div className="player-hud-resource">
    <div className="player-hud-label"><span>{label}</span><span>{value} / {max}</span></div>
    <div className="player-hud-meter" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <div className={`player-hud-fill player-hud-${kind}${exhausted ? ' exhausted' : ''}`} style={{ width: `${Math.max(0, Math.min(100, value / max * 100))}%` }} />
    </div>
  </div>
}
export default function PlayerHud() {
  const model = usePlayerAppearance()
  const status = useSyncExternalStore(subscribePlayerStatus, getPlayerStatus)
  return <section className="player-hud" aria-label="Estado do personagem">
    <div className="player-hud-portrait" style={{overflow:'hidden'}}><CharacterPortrait model={model} compact /></div>
    <div className="player-hud-info">
      <div className="player-hud-name">Aventureiro</div>
      <div className="player-hud-meta">Humano · Nível 1</div>
      {status && <>
      <Resource label="Vida" value={100} max={100} kind="health" />
      <Resource label="Mana" value={100} max={100} kind="mana" />
      <Resource label={status.exhausted ? 'Estamina · Exausto' : 'Estamina'} value={status.stamina} max={status.maxStamina} kind="stamina" exhausted={status.exhausted} />
      </>}
    </div>
  </section>
}

// Ajusta as margens transparentes do retrato sem cortar a montaria.
function MountPortrait() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let cancelled = false
    const image = new Image()
    image.onload = () => {
      if (cancelled) return
      const canvas = ref.current
      const ctx = canvas?.getContext('2d')
      if (!canvas || !ctx) return
      let x = 0, y = 0, w = image.naturalWidth, h = image.naturalHeight
      try {
        const scan = document.createElement('canvas')
        scan.width = w; scan.height = h
        const scanCtx = scan.getContext('2d', {willReadFrequently: true})
        if (scanCtx) {
          scanCtx.drawImage(image, 0, 0)
          const data = scanCtx.getImageData(0, 0, w, h).data
          let left = w, top = h, right = -1, bottom = -1
          for (let row = 0; row < h; row++) for (let col = 0; col < w; col++) {
            if (data[(row*w+col)*4+3] > 16) {
              left = Math.min(left,col); right = Math.max(right,col)
              top = Math.min(top,row); bottom = Math.max(bottom,row)
            }
          }
          if (right >= left) { x=left; y=top; w=right-left+1; h=bottom-top+1 }
        }
      } catch { /* Se a leitura de pixels falhar, enquadra a imagem inteira. */ }
      const scale = Math.min((canvas.width-10)/w,(canvas.height-10)/h)
      ctx.clearRect(0,0,canvas.width,canvas.height)
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(image,x,y,w,h,(canvas.width-w*scale)/2,(canvas.height-h*scale)/2,w*scale,h*scale)
    }
    image.src = horseMount
    return () => { cancelled = true }
  }, [])
  return <canvas ref={ref} width={128} height={140} role="img" aria-label="Cavalo" className="bv-mount-portrait-canvas" />
}

// A montaria principal já disponível no protótipo. Recursos próprios aguardam o sistema de montarias.
export function MountHud() {
  const status=useSyncExternalStore(subscribePlayerStatus,getPlayerStatus)
  return <section className="player-hud bv-mount-hud" aria-label="Montaria principal">
    <div className="player-hud-portrait"><MountPortrait/></div>
    <div className="player-hud-info"><div className="player-hud-name">Cavalo</div><div className="player-hud-meta">Montaria principal · {status?.posture==='Montado'?'Montado':'Disponível'}</div>
      {(['Vida','Mana','Estamina'] as const).map(label=><div className="player-hud-resource" key={label}><div className="player-hud-label"><span>{label}</span><span>—</span></div><div className="player-hud-meter" title="Recurso próprio da montaria ainda não implementado"/></div>)}
    </div>
  </section>
}

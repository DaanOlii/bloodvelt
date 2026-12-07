import { useEffect, useState } from 'react'
import CharacterPortrait from './CharacterPortrait'
import type { CharacterModel } from '../game/playerAppearance'
import './TargetHud.css'

type ObjectTarget = { id: number; name: string; kind: 'Objeto'; category: string; image: string; collision: boolean; x: number; y: number }

type NpcTarget = {
  id: number
  name: string
  race: string
  level: number
  model?: CharacterModel
  kind: 'NPC'
  disposition: string
  health: number
  maxHealth: number
  mana: number
  maxMana: number
}

type TargetInfo = NpcTarget | ObjectTarget

function TargetBar({ label, value, max, kind }: {
  label: string
  value: number
  max: number
  kind: 'health' | 'mana'
}) {
  const percent = max > 0 ? Math.max(0, Math.min(100, value / max * 100)) : 0
  return (
    <div className="target-hud-bar" role="meter" aria-label={label}
      aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <div className={`target-hud-fill target-hud-${kind}`} style={{ width: `${percent}%` }} />
      <span>{label} · {value} / {max}</span>
    </div>
  )
}

export default function TargetHud() {
  const [target, setTarget] = useState<TargetInfo | null>(null)

  useEffect(() => {
    const handleTarget = (event: Event) => {
      setTarget((event as CustomEvent<TargetInfo | null>).detail)
    }
    window.addEventListener('bloodvelt:target-changed', handleTarget)
    return () => window.removeEventListener('bloodvelt:target-changed', handleTarget)
  }, [])

  if (!target) return null

  return (
    <section className="target-hud" aria-label="Alvo selecionado">
      <div className="target-hud-portrait" aria-hidden="true"
        style={target.kind === 'Objeto' ? { backgroundImage: `url(${target.image})`, backgroundSize: 'contain', backgroundPosition: 'center' } : {overflow:'hidden'}}>
        {target.kind === 'NPC' && <CharacterPortrait model={target.model ?? 'human'} bust />}
      </div>
      <div className="target-hud-info">
        <div className="target-hud-name">{target.name}</div>
        {target.kind === 'Objeto' ? <>
          <div className="target-hud-meta">{target.category} · ID: {target.id}</div>
          <div className="target-hud-kind">{target.collision ? 'Com colisão' : 'Sem colisão'}</div>
          <div className="target-hud-meta">X: {target.x} · Y: {target.y}</div>
        </> : <>
        <div className="target-hud-meta">{target.race} · Nível {target.level}</div>
        <TargetBar label="Vida" value={target.health} max={target.maxHealth} kind="health" />
        <TargetBar label="Mana" value={target.mana} max={target.maxMana} kind="mana" />
        <div className="target-hud-kind">{target.kind} · {target.disposition}</div>
        </>}
      </div>
      <button type="button" className="target-hud-close" title="Desmarcar alvo"
        aria-label="Desmarcar alvo"
        onPointerDown={event => { event.preventDefault(); event.stopPropagation() }}
        onClick={event => {
          event.stopPropagation()
          event.currentTarget.blur()
          window.dispatchEvent(new Event('bloodvelt:resume-gameplay-input'))
          window.dispatchEvent(new CustomEvent('bloodvelt:clear-target'))
        }}>×</button>
    </section>
  )
}

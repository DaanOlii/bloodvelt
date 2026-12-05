import horseMount from '../assets/entities/mounts/horse_mount.png'
import { useSyncExternalStore } from 'react'
import { getPlayerStatus, subscribePlayerStatus } from '../game/playerStatus'
import CharacterPortrait, { usePlayerAppearance } from './CharacterPortrait'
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
    <div className="player-hud-portrait" style={{overflow:'hidden'}}><CharacterPortrait model={model} bust /></div>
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

// A montaria principal já disponível no protótipo. Recursos próprios aguardam o sistema de montarias.
export function MountHud() {
  const status=useSyncExternalStore(subscribePlayerStatus,getPlayerStatus)
  return <section className="player-hud bv-mount-hud" aria-label="Montaria principal">
    <div className="player-hud-portrait"><img src={horseMount} alt="Cavalo"/></div>
    <div className="player-hud-info"><div className="player-hud-name">Cavalo</div><div className="player-hud-meta">Montaria principal · {status?.posture==='Montado'?'Montado':'Disponível'}</div>
      {(['Vida','Mana','Estamina'] as const).map(label=><div className="player-hud-resource" key={label}><div className="player-hud-label"><span>{label}</span><span>—</span></div><div className="player-hud-meter" title="Recurso próprio da montaria ainda não implementado"/></div>)}
    </div>
  </section>
}

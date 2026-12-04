import { useSyncExternalStore } from 'react'
import { getPlayerStatus, subscribePlayerStatus } from '../game/playerStatus'
import portraitSheet from '../assets/entities/player/animations/human_idle_south.png'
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
  const status = useSyncExternalStore(subscribePlayerStatus, getPlayerStatus)
  return <section className="player-hud" aria-label="Estado do personagem">
    <div className="player-hud-portrait" role="img" aria-label="Aventureiro humano" style={{ backgroundImage: `url(${portraitSheet})` }} />
    <div className="player-hud-info">
      <div className="player-hud-name">Aventureiro</div>
      <div className="player-hud-meta">Humano · Nível 1 · {status?.posture ?? 'Carregando…'}</div>
      {status && <>
      <Resource label="Vida" value={100} max={100} kind="health" />
      <Resource label="Mana" value={100} max={100} kind="mana" />
      <Resource label={status.exhausted ? 'Estamina · Exausto' : 'Estamina'} value={status.stamina} max={status.maxStamina} kind="stamina" exhausted={status.exhausted} />
      </>}
    </div>
  </section>
}

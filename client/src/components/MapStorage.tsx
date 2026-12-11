import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import './MapStorage.css'
import { CharacterPanel, WalletPanel, Spellbook } from './RpgFoundation'
import type { RpgView } from '../game/rpg/foundation'
import { getPlayerStatus, subscribePlayerStatus } from '../game/playerStatus'
import horseMount from '../assets/entities/mounts/horse_mount.png'

type Panel = 'inventory' | 'equipment' | 'mount-menu' | 'stable' | 'spellbook'
export default function MapStorage({view,onChange,onAssign}:{view:RpgView;onChange:(v:RpgView)=>void;onAssign:(slot:number,id:string|null)=>void}) {
  const [panel, setPanel] = useState<Panel | null>(null)
  const [bagTab, setBagTab] = useState<'items' | 'coins'>('items')
  const storage = useRef<HTMLDivElement>(null)
  const status = useSyncExternalStore(subscribePlayerStatus, getPlayerStatus)
  const mounted = status?.posture === 'Montado'
  const mountLabel = mounted ? 'Desmontar' : 'Montar'
  const toggle = (next: Panel) => setPanel(previous => previous === next ? null : next)
  useEffect(() => {
    const inventoryKey = (event: KeyboardEvent) => {
      const target = event.target
      if (event.code !== 'KeyB' || event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.isComposing || (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select, [contenteditable="true"], .bv-map-chat')))) return
      event.preventDefault()
      setPanel(previous => previous === 'inventory' ? null : 'inventory')
    }
    window.addEventListener('keydown', inventoryKey, true)
    return () => window.removeEventListener('keydown', inventoryKey, true)
  }, [])
  useEffect(() => {
    if (!panel) return
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !storage.current?.contains(event.target)) setPanel(null)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      // A primeira pressão fecha a janela. Não cancela o alvo ou a edição no mapa.
      event.stopPropagation()
      setPanel(null)
    }
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('keydown', escape, true)
    return () => {
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('keydown', escape, true)
    }
  }, [panel])
  const toggleMount = () => {
    window.dispatchEvent(new CustomEvent('bloodvelt:toggle-mount'))
    setPanel(null)
  }
  const title = panel === 'inventory' ? 'Inventário' : panel === 'equipment' ? 'Equipamentos' : panel === 'stable' ? 'Estábulo' : panel === 'spellbook' ? 'Grimório' : 'Montaria'
  return <div ref={storage} className="map-storage" onPointerDown={e => e.stopPropagation()} onWheel={e => e.stopPropagation()}>
    {panel && <section className={`map-storage-window${panel === 'equipment' ? ' bv-rpg-character-window' : panel === 'stable' ? ' bv-stable-window' : panel === 'mount-menu' ? ' bv-mount-menu' : panel === 'spellbook' ? ' bv-spellbook-window' : ''}`} aria-label={title}>
      <header><h3>{title}</h3><div className="bv-storage-header-actions">{(panel==='inventory'||panel==='equipment')&&<button type="button" title={panel==='inventory'?'Abrir equipamentos':'Abrir inventário (B)'} aria-label={panel==='inventory'?'Abrir equipamentos':'Abrir inventário'} onClick={()=>setPanel(panel==='inventory'?'equipment':'inventory')}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">{panel==='inventory'?<path d="m8 3-5 3-2 6 5 2 1-3v10h10V11l1 3 5-2-2-6-5-3-4 4zM8 3l4 4 4-4"/>:<path d="M8 6V4a4 4 0 0 1 8 0v2M7 6h10l3 6v8H4v-8zM4 13h16M9 13v4h6v-4"/>}</svg></button>}<button type="button" aria-label="Fechar janela" onClick={() => setPanel(null)}>×</button></div></header>
      {panel === 'spellbook' ? <Spellbook view={view} onAssign={onAssign}/> : panel === 'inventory' ? <><div className="bv-rpg bv-bag-tabs"><button aria-pressed={bagTab==='items'} onClick={()=>setBagTab('items')}>Itens</button><button aria-pressed={bagTab==='coins'} onClick={()=>setBagTab('coins')}>Moedas</button></div>{bagTab==='items'?<div className="inventory-grid">
        {Array.from({ length: 40 }, (_, i) => <div className="item-slot" key={i} title={`Espaço ${i + 1}`} />)}
      </div>:<WalletPanel view={view}/>}</> : panel === 'equipment' ? <CharacterPanel view={view} onChange={onChange}/> : panel === 'mount-menu' ? <div className="bv-mount-actions"><button type="button" disabled={!status} onClick={toggleMount}>{mountLabel}</button><button type="button" onClick={()=>setPanel('stable')}>Estábulo</button></div> : <div className="bv-stable-content bv-rpg"><article className="bv-stable-horse"><img src={horseMount} alt="Cavalo atual"/><div><strong>Cavalo</strong><small>Montaria disponível no protótipo</small><small>{mounted ? 'Montado' : 'Disponível'}</small><button type="button" disabled={!status} onClick={toggleMount}>{mountLabel}</button></div></article><h4>Outras montarias</h4>{view.collections.filter(c=>c.category==='Montarias').map(c=><article className="bv-rpg-tile" key={c.id}><strong>{c.name}</strong><small>{c.description}</small><small>Registro da coleção · posse ainda não conectada</small></article>)}{!view.collections.some(c=>c.category==='Montarias')&&<small>Nenhuma outra montaria registrada.</small>}<small>Novas montarias e seleção de favorita serão integradas ao sistema de coleções.</small></div>}
    </section>}
    <div className="map-storage-shortcuts">
      <button type="button" title="Inventário (B)" aria-label="Inventário" aria-expanded={panel === 'inventory'} onClick={() => toggle('inventory')}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true"><path d="M8 6V4a4 4 0 0 1 8 0v2M7 6h10l3 6v8H4v-8zM4 13h16M9 13v4h6v-4"/></svg>
      </button>
      <button type="button" title="Grimório" aria-label="Grimório" aria-expanded={panel === 'spellbook'} onClick={() => toggle('spellbook')}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d="M12 6c-2-2-5-3-9-2v15c4-1 7 0 9 2 2-2 5-3 9-2V4c-4-1-7 0-9 2v15M6 8l3 1M6 12l3 1M15 9l3-1M15 13l3-1"/></svg>
      </button>
      <button type="button" title="Equipamentos" aria-label="Equipamentos" aria-expanded={panel === 'equipment'} onClick={() => toggle('equipment')}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true"><path d="m8 3-5 3-2 6 5 2 1-3v10h10V11l1 3 5-2-2-6-5-3-4 4zM8 3l4 4 4-4M7 17h10"/></svg>
      </button>
      <button type="button" title="Montaria" aria-label="Montaria" aria-expanded={panel === 'mount-menu' || panel === 'stable'} onClick={() => setPanel(previous=>previous==='mount-menu'||previous==='stable'?null:'mount-menu')}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d="M5 21h15M8 21v-5l-3-2 1-5 5-3 1-4 3 3 4 2 2 6-4 2-4-3-2 3 1 6M6 10l-3 1M16 8h.1"/></svg>
      </button>
    </div>
  </div>
}

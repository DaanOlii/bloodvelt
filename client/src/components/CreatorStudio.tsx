import EconomyAdministration from './EconomyAdministration'
import QuestAdministration from './QuestAdministration'
import type { AdminQuest } from '../game/rpg/adminQuests'
import CharacterPortrait from './CharacterPortrait'
import UniversalAnimationLibrary from './UniversalAnimationLibrary'
import EntityConfiguration from './EntityConfiguration'
import { rangerUrl } from '../game/rangerCatalog'
import { normalizeAppearance, type NpcAppearance } from '../game/NpcAppearance'
import { useEffect, useState, useSyncExternalStore } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import './CreatorStudio.css'
import { getPlayerStatus, subscribePlayerStatus } from '../game/playerStatus'
import humanSheet from '../assets/entities/player/animations/human_idle_south.png'

const environmentPath = '/game/sprites/environment/'
const entityModels = [
  { id: 'human', name: 'Aventureiro humano', category: 'Personagens', image: humanSheet, sheet: true, placeable: true },
  { id: 'ranger', name: 'Patrulheiro', category: 'Personagens', image: rangerUrl('ranger_idle_loop_south.png'), sheet: true, placeable: true },
  ...[
    { id: 'oak-adult', name: 'Carvalho adulto', category: 'Vegetação' },
    { id: 'oak-young', name: 'Carvalho jovem', category: 'Vegetação' },
    { id: 'pine', name: 'Pinheiro', category: 'Vegetação' },
    { id: 'bush', name: 'Arbusto', category: 'Vegetação' },
    { id: 'ground-plants', name: 'Plantas rasteiras', category: 'Vegetação' },
    { id: 'rock', name: 'Pedra pequena', category: 'Rochas' },
    { id: 'rock-large', name: 'Pedra grande', category: 'Rochas' },
    { id: 'fallen-log', name: 'Tronco caído', category: 'Objetos naturais' },
  ].map(model => ({ ...model, image: `${environmentPath}${model.id}.png`, sheet: false, placeable: true })),
]
const categories = ['Personagens', 'Ambiente', 'Montarias', 'Objetos']
const modelGroup = (category: string) => category === 'Personagens' ? 'Personagens' : 'Ambiente'
const normalizeSearch = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

type StudioTab = 'home'|'character'|'npc'|'dev'|'quests'|'economy'|'animations'|'world'|'environment'|'items'|'combat'|'debug'|'settings'
const studioGroups: {title:string; items: [StudioTab,string,string][]}[] = [
 {title:'GERAL',items:[['home','◈','Visão geral']]},
 {title:'CRIAÇÃO',items:[['world','▧','Mundo e mapas'],['environment','♧','Ambientes'],['npc','♙','Entidades'],['character','♙','Personagens'],['animations','▷','Animações'],['items','◇','Itens e recursos']]},
 {title:'SISTEMAS',items:[['quests','☷','Missões e eventos'],['combat','⚔','Combate'],['economy','◉','Economia']]},
 {title:'ADMINISTRAÇÃO',items:[['dev','♜','Game Master'],['debug','⌘','Diagnóstico'],['settings','⚙','Configurações']]}
]
const pendingSections: Partial<Record<StudioTab,string>> = {
 items:'Catálogo de itens e equipamentos ainda não implementado.',
 combat:'Editor de combate e efeitos ainda não implementado.',
 settings:'Preferências avançadas ainda não implementadas.'
}
type CreatorStudioProps = { onClose: () => void; onPlace: () => void; visible: boolean; adminQuests: AdminQuest[]; onAdminQuests: (next: AdminQuest[]) => void; draggable?: boolean; onHeaderPointerDown?: (event: ReactPointerEvent<HTMLElement>) => void }
type Npc = { id: number; name: string }

export default function CreatorStudio({ onClose, onPlace, visible, adminQuests, onAdminQuests, draggable = false, onHeaderPointerDown }: CreatorStudioProps) {
  const playerStatus = useSyncExternalStore(subscribePlayerStatus, getPlayerStatus)
  const [staminaInput, setStaminaInput] = useState('100')
  const setPlayerStamina = (value: number) => window.dispatchEvent(new CustomEvent('bloodvelt:editor-player-stamina', { detail: value }))
  const [activeTab, setActiveTab] = useState<StudioTab>('home')
  const [navCompact,setNavCompact] = useState(false)
  const [npcs, setNpcs] = useState<Npc[]>([])
  const [selectedNpc, setSelectedNpc] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const [placement, setPlacement] = useState<string | null>(null)
  const [speed, setSpeed] = useState(1)
  const [teleport, setTeleport] = useState(false)
  const [zoom, setZoom] = useState(153)
  const [followMs, setFollowMs] = useState(110)
  const [coords, setCoords] = useState({ x: 0, y: 0 })
  const [method, setMethod] = useState<'coords' | 'id'>('coords')
  const [x, setX] = useState('')
  const [y, setY] = useState('')
  const [entityId, setEntityId] = useState('')
  const [entityKind, setEntityKind] = useState('npc')
  const [devMessage, setDevMessage] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Personagens')
  const visibleModels = entityModels.filter(model => modelGroup(model.category) === category && normalizeSearch(`${model.name} ${model.category}`).includes(normalizeSearch(search)))
  const [object, setObject] = useState<{ id: number; model: string; moving: boolean } | null>(null)
  const [movingNpc, setMovingNpc] = useState<number | null>(null)
  const [appearance, setAppearance] = useState<NpcAppearance>(() => normalizeAppearance(null))

  useEffect(() => {
    const handleDev = (event: Event) => { const d = (event as CustomEvent<{ x: number; y: number; zoom: number; followMs: number }>).detail; setCoords({ x: d.x, y: d.y }); setZoom(d.zoom); setFollowMs(d.followMs) }
    const handleResult = (event: Event) => setDevMessage((event as CustomEvent<string>).detail)
    window.addEventListener('bloodvelt:editor-nav-state', handleDev)
    window.addEventListener('bloodvelt:editor-nav-result', handleResult)
    const handleState = (event: Event) => {
      const { ids, selectedId, appearance, models } = (event as CustomEvent<{
        ids: number[]
        models?: Record<number,string>
        selectedId: number | null
        appearance?: NpcAppearance
      }>).detail
      setNpcs(ids.map(id => ({ id, name: `${models?.[id] === 'ranger' ? 'Patrulheiro' : 'Aventureiro'} ${id}` })))
      setSelectedNpc(selectedId)
      setAppearance(normalizeAppearance(appearance))
    }
    const handleAdded = (event: Event) => {
      const { id } = (event as CustomEvent<{ id: number | null }>).detail
      setMessage(id === null ? 'Não foi possível adicionar NPC neste terreno.' : 'NPC adicionado ao mapa.')
    }
    const handleRemoved = () => setMessage('NPC removido do mapa.')
    const handlePlacement = (event: Event) => setPlacement((event as CustomEvent<string | null>).detail)
    const handleMove = (event: Event) => setMovingNpc((event as CustomEvent<number | null>).detail)
    const handleObject = (event: Event) => setObject((event as CustomEvent<{ id: number; model: string; moving: boolean } | null>).detail)
    const handleTeleport = (event: Event) => setTeleport((event as CustomEvent<boolean>).detail)
    window.addEventListener('bloodvelt:editor-teleport-state', handleTeleport)
    window.addEventListener('bloodvelt:object-state', handleObject)
    window.addEventListener('bloodvelt:npc-move-state', handleMove)
    window.addEventListener('bloodvelt:placement-state', handlePlacement)
    window.addEventListener('bloodvelt:npc-state', handleState)
    window.addEventListener('bloodvelt:npc-added', handleAdded)
    window.addEventListener('bloodvelt:npc-removed', handleRemoved)
    window.dispatchEvent(new CustomEvent('bloodvelt:npc-editor', { detail: true }))
    return () => {
      window.removeEventListener('bloodvelt:editor-nav-state', handleDev)
      window.removeEventListener('bloodvelt:editor-nav-result', handleResult)
      window.removeEventListener('bloodvelt:editor-teleport-state', handleTeleport)
      window.removeEventListener('bloodvelt:object-state', handleObject)
      window.removeEventListener('bloodvelt:npc-move-state', handleMove)
      window.removeEventListener('bloodvelt:placement-state', handlePlacement)
      window.removeEventListener('bloodvelt:npc-state', handleState)
      window.removeEventListener('bloodvelt:npc-added', handleAdded)
      window.removeEventListener('bloodvelt:npc-removed', handleRemoved)
      window.dispatchEvent(new CustomEvent('bloodvelt:npc-editor', { detail: false }))
    }
  }, [])

  const chooseModel = (id: string | null) => {
    window.dispatchEvent(new CustomEvent('bloodvelt:placement-model', { detail: id }))
    if (id !== null) onPlace()
  }
  const selectNpc = (id: number) => window.dispatchEvent(new CustomEvent('bloodvelt:select-npc', { detail: id }))
  const removeNpc = (id: number) => window.dispatchEvent(new CustomEvent('bloodvelt:remove-npc', { detail: id }))

  const changeAppearance = (next: NpcAppearance) => {
    if (selectedNpc === null) return
    window.dispatchEvent(new CustomEvent('bloodvelt:npc-appearance', { detail: { id: selectedNpc, appearance: next } }))
  }

  return (
    <aside className="creator-studio velt-studio" onPointerDown={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()}>
      <header className={`creator-header${draggable ? ' creator-header-draggable' : ''}`} onPointerDown={draggable ? onHeaderPointerDown : undefined}>
        <div><h2>VeltStudio</h2><small>Painel administrativo · desenvolvimento local</small></div>
        <button type="button" className="creator-close" onClick={onClose} aria-label="Recolher VeltStudio">×</button>
      </header>
      <div className={`vs-workspace${navCompact?' vs-nav-compact':''}`}>
      <nav className="vs-sidebar" aria-label="Ferramentas VeltStudio">
        <button type="button" className="vs-collapse" onClick={()=>setNavCompact(v=>!v)} title="Recolher navegação">{navCompact?'»':'« Recolher'}</button>
        {studioGroups.map(group=><div key={group.title}><div className="vs-group">{group.title}</div>{group.items.map(([id,icon,label])=><button key={id} type="button" title={label} aria-label={label} aria-pressed={activeTab===id} className={activeTab===id?'active':''} onClick={()=>{chooseModel(null);if(id==='environment')setCategory('Ambiente');if(id==='npc')setCategory('Personagens');setActiveTab(id)}}><span aria-hidden="true">{icon}</span><span className="vs-nav-label">{label}</span></button>)}</div>)}
      </nav>
      <div className="creator-content">
        <div className="vs-breadcrumb">VELTSTUDIO / {studioGroups.flatMap(g=>g.items).find(i=>i[0]===activeTab)?.[2]}</div>
        {activeTab==='home' && <section className="vs-overview"><h3>Visão geral</h3><div className="vs-stats"><div><small>Biblioteca V3</small><strong>520</strong> animações</div><div><small>Folhas exportadas</small><strong>4.160</strong> · 8 direções</div><div><small>Pacotes ambientais</small><strong>12</strong> · preparação</div><div><small>NPCs no mapa</small><strong>{npcs.length}</strong> · sessão atual</div></div><h3>Acesso rápido</h3><div className="vs-stats">{([['animations','Biblioteca de animações'],['npc','Gerenciar entidades'],['environment','Posicionar ambiente'],['dev','Game Master']] as const).map(([id,label])=><button key={id} type="button" onClick={()=>{chooseModel(null);if(id==='environment')setCategory('Ambiente');if(id==='npc')setCategory('Personagens');setActiveTab(id)}}>{label} ›</button>)}</div></section>}
        {activeTab==='animations' && <UniversalAnimationLibrary visible={visible}/>}
        {activeTab==='world' && <section><h3>Mundo e mapas</h3><p>Posição atual: X {coords.x} · Y {coords.y}</p><button className="creator-action" type="button" onClick={()=>setActiveTab('dev')}>Abrir controles de câmera e teleporte</button><p>Editor de terreno, colisões e regiões: planejados.</p></section>}
        {activeTab==='debug' && <section><h3>Diagnóstico local</h3><p>Posição: X {coords.x} · Y {coords.y}</p><p>Zoom: {zoom}% · câmera: {followMs} ms</p><p>Estamina: {playerStatus?.stamina ?? '—'} / {playerStatus?.maxStamina ?? '—'}</p><p>NPCs registrados: {npcs.length}</p></section>}
        {pendingSections[activeTab] && <section><h3>Em desenvolvimento</h3><p>{pendingSections[activeTab]}</p></section>}

        {activeTab==='economy' && <EconomyAdministration/>}
        {activeTab==='quests' && <QuestAdministration records={adminQuests} onChange={onAdminQuests}/>}
        {activeTab === 'dev' && <section className="creator-npc creator-appearance">
          <h3>Ferramentas do desenvolvedor</h3>
          <label>Velocidade de movimentação</label>
          <div className="creator-presets">{[1, 3, 5].map(value => <button key={value} type="button" aria-pressed={speed === value} onClick={() => { setSpeed(value); window.dispatchEvent(new CustomEvent('bloodvelt:editor-speed', { detail: value })) }}>{value}×</button>)}</div>
          <button className="creator-action" type="button" aria-pressed={teleport} onClick={() => { window.dispatchEvent(new CustomEvent('bloodvelt:editor-teleport', { detail: !teleport })); if (!teleport) onPlace() }}>{teleport ? 'Desativar teleporte' : 'Ativar teleporte'}</button>
          {teleport && <div className="creator-placement" role="status"><strong>Teleporte ativo</strong><span>Botão direito no mapa · ESC para cancelar.</span></div>}
          <div className="creator-divider" />
          <label htmlFor="creator-zoom">Zoom da câmera: {zoom}%</label>
          <input id="creator-zoom" type="range" min={25} max={300} step={1} value={zoom} onChange={e => window.dispatchEvent(new CustomEvent('bloodvelt:editor-zoom', { detail: Number(e.target.value) }))} />
          <button type="button" className="creator-action" onClick={() => window.dispatchEvent(new CustomEvent('bloodvelt:editor-zoom', { detail: 153 }))}>Restaurar zoom</button>
          <label htmlFor="creator-follow">Suavização da câmera: {followMs} ms</label>
          <input id="creator-follow" type="range" min={0} max={250} step={10} value={followMs} onChange={e=>window.dispatchEvent(new CustomEvent('bloodvelt:editor-camera-follow',{detail:Number(e.target.value)}))}/>
          <small>0 ms: acompanhamento imediato. 110 ms: padrão de teste.</small>
          <div className="creator-divider" />
          <h3>Teleporte direto</h3>
          <small>Posição atual: X {coords.x} · Y {coords.y}</small>
          <div className="creator-method"><button type="button" aria-pressed={method === 'coords'} onClick={() => setMethod('coords')}>Coordenadas</button><button type="button" aria-pressed={method === 'id'} onClick={() => setMethod('id')}>ID</button></div>
          <form onSubmit={e => { e.preventDefault(); window.dispatchEvent(new CustomEvent('bloodvelt:editor-direct', { detail: method === 'coords' ? { kind: 'coords', x: Number(x), y: Number(y) } : { kind: entityKind, id: Number(entityId) } })) }}>
            {method === 'coords' ? <div className="creator-coords"><label>X<input type="number" step="any" required value={x} onChange={e => setX(e.target.value)} /></label><label>Y<input type="number" step="any" required value={y} onChange={e => setY(e.target.value)} /></label></div> : <><label>Tipo<select value={entityKind} onChange={e => setEntityKind(e.target.value)}><option value="npc">NPC</option><option value="object">Objeto</option></select></label><label>ID<input type="number" min={1} step={1} required value={entityId} onChange={e => setEntityId(e.target.value)} /></label></>}
            <button className="creator-action" type="submit">Teleportar</button>
          </form>
          {devMessage && <p role="status">{devMessage}</p>}
        </section>}
        {activeTab === 'character' && <section className="creator-npc creator-appearance">
          <h3>Personagem controlado</h3>
          <small>Desmonte antes de trocar a aparência.</small>
          {['human','ranger'].map(model => <button key={model} type="button" className="creator-action" onClick={()=>window.dispatchEvent(new CustomEvent('bloodvelt:player-model',{detail:model}))}>Assumir {model==='human'?'Aventureiro':'Patrulheiro'}</button>)}
          <EntityConfiguration />
          <div className="creator-divider" />
          <label>Estamina atual: {playerStatus ? `${playerStatus.stamina} / ${playerStatus.maxStamina}` : 'Carregando…'}</label>
          <button type="button" className="creator-action" disabled={!playerStatus} onClick={() => setPlayerStamina(playerStatus?.maxStamina ?? 100)}>Recuperar estamina</button>
          <form onSubmit={e => { e.preventDefault(); if (staminaInput.trim() !== '') setPlayerStamina(Number(staminaInput)) }}>
            <label>Definir estamina<input type="number" min={0} max={playerStatus?.maxStamina ?? 100} step={1} required value={staminaInput} onChange={e => setStaminaInput(e.target.value)} /></label>
            <button type="submit" className="creator-action" disabled={!playerStatus}>Aplicar valor</button>
          </form>
          <div className="creator-divider" />
          <h3>Efeitos e recursos</h3>
          <button type="button" className="creator-action" disabled>Imunidade a danos</button>
          <button type="button" className="creator-action" disabled>Recuperar vida (primário)</button>
          <button type="button" className="creator-action" disabled>Recuperar mana (secundário)</button>
          <small>Aguardando sistema de atributos e combate.</small>
          <div className="creator-divider" />
          <h3>Atributos</h3>
          {['Vida', 'Mana', 'Força', 'Inteligência', 'Destreza', 'Constituição', 'Espírito'].map(label => <label key={label}>{label}<input type="number" disabled placeholder="Etapa 51" /></label>)}
        </section>}
        {(activeTab === 'npc' || activeTab === 'environment') && (
          <section className="creator-npc">
            <h3>Gerenciador de entidades</h3>
            <p>Explore os modelos disponíveis e gerencie as entidades do mapa.</p>
            <h3>Biblioteca de entidades</h3>
            <input className="creator-search" aria-label="Pesquisar entidades" placeholder="Pesquisar entidade..." value={search} onChange={event => setSearch(event.target.value)} />
            <div className="creator-categories">{categories.map(item => <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>
            {visibleModels.length === 0 && <div className="creator-empty">Nenhuma entidade encontrada.</div>}
            <div className="creator-library">
              {visibleModels.map(model => (
                <button type="button" key={model.id} className={`creator-model ${placement === model.id ? 'active' : ''}`} aria-pressed={placement === model.id} disabled={!model.placeable} title={model.placeable ? model.name : "Posicionamento em desenvolvimento"} onClick={() => chooseModel(placement === model.id ? null : model.id)}>
                  {model.sheet ? <span style={{display:'block',width:56,height:64,margin:'0 auto'}}><CharacterPortrait model={model.id === 'ranger' ? 'ranger' : 'human'} animate={false}/></span> : <img className="creator-model-object" src={model.image} alt="" />}
                  {!model.placeable && <small className="creator-model-pending">Em breve</small>}
                  <strong>{model.name}</strong><small>{model.category}</small>
                </button>
              ))}
            </div>
            {placement && <div className="creator-placement" role="status">
              <strong>Modo de posicionamento</strong>
              <span>Clique no mapa para adicionar. Scroll para girar NPC ou espelhar objeto. ESC para cancelar.</span>
              <button type="button" onClick={() => chooseModel(null)}>Cancelar</button>
            </div>}
            {movingNpc !== null && <div className="creator-placement" role="status">
              <strong>Movendo NPC {movingNpc}</strong>
              <span>Clique no mapa para confirmar. Scroll para girar. ESC para cancelar.</span>
              <button type="button" onClick={() => chooseModel(null)}>Cancelar</button>
            </div>}
            <div className="creator-divider" />
            {object && <div className="creator-placement" role="status">
              <strong>{object.moving ? 'Movendo' : 'Selecionado'} — {entityModels.find(model => model.id === object.model)?.name ?? object.model}</strong>
              <span>{object.moving ? 'Clique para posicionar. Scroll para espelhar. ESC para cancelar.' : 'Clique no objeto para mover.'}</span>
              <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('bloodvelt:remove-object', { detail: object.id }))}>Excluir objeto</button>
              {object.moving && <button type="button" onClick={() => chooseModel(null)}>Cancelar</button>}
            </div>}
            <details open><summary>NPCs no mapa ({npcs.length})</summary>
            {npcs.length === 0 ? <div className="creator-empty">Nenhum NPC adicionado.</div> : (
              <div className="creator-npc-list">
                {npcs.map(npc => (
                  <div className="creator-npc-row" key={npc.id}>
                    <button type="button" className={`creator-npc-item ${selectedNpc === npc.id ? 'active' : ''}`} onClick={() => { chooseModel(null); selectNpc(npc.id) }} aria-pressed={selectedNpc === npc.id}>
                      <span>{npc.name}</span><small>ID: {npc.id}</small>
                    </button>
                    <button type="button" className="creator-npc-delete" title={`Excluir ${npc.name}`} aria-label={`Excluir ${npc.name}`} onClick={() => removeNpc(npc.id)}>
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 6h18M8 6V4h8v2M5 6l1 14h12l1-14M10 10v6M14 10v6" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
            </details>
            <div className="creator-divider" />
            {selectedNpc !== null && !placement && (
              <details className="creator-appearance" open>
                <summary>Aparência — {npcs.find(n=>n.id===selectedNpc)?.name ?? selectedNpc}</summary>
                <label>Tipo corporal</label>
                <div className="creator-presets">
                  {([['slim', 'Magro'], ['normal', 'Normal'], ['robust', 'Robusto']] as const).map(([id, name]) => (
                    <button type="button" key={id} aria-pressed={appearance.body === id} onClick={() => changeAppearance({ ...appearance, body: id })}>{name}</button>
                  ))}
                </div>
                <label>Altura</label>
                <div className="creator-presets">
                  {([['short', 'Baixo'], ['medium', 'Médio'], ['tall', 'Alto']] as const).map(([id, name]) => (
                    <button type="button" key={id} aria-pressed={appearance.height === id} onClick={() => changeAppearance({ ...appearance, height: id })}>{name}</button>
                  ))}
                </div>
                <small>Presets de proporção — versão piloto.</small>
                <EntityConfiguration key={selectedNpc} npcId={selectedNpc} />
              </details>
            )}
            {message && <p className="creator-message" role="status">{message}</p>}
          </section>
        )}
      </div>
      </div>
      <footer className="creator-footer">Bloodvelt · Modo administrativo · tecla ' para desativar</footer>
    </aside>
  )
}

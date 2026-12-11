import VeltLogic from './VeltLogic'
import { isAmbientAuxiliary } from '../game/ambientClassification'
import type { ChunkSnapshot } from '../game/worldChunks'
import type { TerrainBrush, TerrainMaterial } from '../game/continuousTerrain'
import { ambientCatalog } from '../game/ambientPilot'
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

// Catálogo ativo: apenas o Patrulheiro e a biblioteca ambiental aprovada.
const entityModels = [
  { id: 'ranger', name: 'Patrulheiro', category: 'Personagens', image: rangerUrl('ranger_idle_loop_south.png'), sheet: true, placeable: true },
  ...ambientCatalog.map(asset => ({ id: asset.key, name: asset.name, category: asset.category, image: asset.url, sheet: false, placeable: true, pack: asset.pack, review: asset.review })),
]
const categories = ['Personagens', 'Ambiente', 'Montarias', 'Objetos']
const modelGroup = (category: string) => category === 'Personagens' ? 'Personagens' : 'Ambiente'
const normalizeSearch = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

type StudioTab = 'home'|'character'|'npc'|'dev'|'quests'|'economy'|'animations'|'world'|'environment'|'items'|'combat'|'debug'|'settings'|'chunks'|'logic'
const studioGroups: {title:string; items: [StudioTab,string,string][]}[] = [
 {title:'GERAL',items:[['home','◈','Visão geral']]},
 {title:'CRIAÇÃO',items:[['world','▧','Mundo e mapas'],['chunks','▦','Chunks'],['environment','♧','Ambientes'],['npc','♙','Entidades'],['character','♙','Personagens'],['animations','▷','Animações'],['items','◇','Itens e recursos']]},
 {title:'SISTEMAS',items:[['logic','⚙','VeltLogic'],['quests','☷','Missões e eventos'],['combat','⚔','Combate'],['economy','◉','Economia']]},
 {title:'ADMINISTRAÇÃO',items:[['dev','♜','Game Master'],['debug','⌘','Diagnóstico'],['settings','⚙','Configurações']]}
]
const pendingSections: Partial<Record<StudioTab,string>> = {
 items:'Catálogo de itens e equipamentos ainda não implementado.',
 combat:'Editor de combate e efeitos ainda não implementado.',
 settings:'Preferências avançadas ainda não implementadas.'
}
type CreatorStudioProps = { onClose: () => void; onPlace: () => void; visible: boolean; adminQuests: AdminQuest[]; onAdminQuests: (next: AdminQuest[]) => void; draggable?: boolean; onHeaderPointerDown?: (event: ReactPointerEvent<HTMLElement>) => void }
type Npc = { id: number; name: string; model: string }

export default function CreatorStudio({ onClose, onPlace, visible, adminQuests, onAdminQuests, draggable = false, onHeaderPointerDown }: CreatorStudioProps) {
  const playerStatus = useSyncExternalStore(subscribePlayerStatus, getPlayerStatus)
  const [staminaInput, setStaminaInput] = useState('100')
  const setPlayerStamina = (value: number) => window.dispatchEvent(new CustomEvent('bloodvelt:editor-player-stamina', { detail: value }))
  const [chunkInfo,setChunkInfo] = useState<ChunkSnapshot|null>(null)
  useEffect(()=>{const update=(e:Event)=>setChunkInfo((e as CustomEvent<ChunkSnapshot>).detail);window.addEventListener('bloodvelt:chunk-state',update);return()=>window.removeEventListener('bloodvelt:chunk-state',update)},[])
  const chunkCommand=(detail:{overlay?:boolean;activeRadius?:number;prepareRadius?:number})=>window.dispatchEvent(new CustomEvent('bloodvelt:chunk-command',{detail}))
  const [terrainMaterial, setTerrainMaterial] = useState<TerrainMaterial>('grass')
  const [terrainRadius, setTerrainRadius] = useState(48)
  const [terrainActive, setTerrainActive] = useState(false)
  const [terrainMessage, setTerrainMessage] = useState('')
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
  const [ambientFilter, setAmbientFilter] = useState('Todas')
  const [packFilter, setPackFilter] = useState('Todos')
  const [page, setPage] = useState(0)
    const visibleModels = entityModels.filter(model =>
    !isAmbientAuxiliary(model.id) &&
    modelGroup(model.category) === category &&
    (category !== 'Ambiente' || ambientFilter === 'Todas' ||
      (ambientFilter === 'Originais' ? !model.id.startsWith('bva-') :
        model.id.startsWith('bva-') && model.category === ambientFilter)) &&
    (category !== 'Ambiente' || packFilter === 'Todos' ||
      ('pack' in model && model.pack === packFilter)) &&
    normalizeSearch(`${model.name} ${model.category} ${model.id}`).includes(normalizeSearch(search))
  )

  const pageCount = Math.max(1, Math.ceil(visibleModels.length / 48))
  const currentPage = Math.min(page, pageCount - 1)
  const [object, setObject] = useState<{ id: number; model: string; moving: boolean; variation: number } | null>(null)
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
      setNpcs(ids.map(id => ({ id, model: models?.[id] ?? 'human', name: `${models?.[id] === 'ranger' ? 'Patrulheiro' : 'Aventureiro'} ${id}` })))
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
    const handleObject = (event: Event) => setObject((event as CustomEvent<{ id: number; model: string; moving: boolean; variation: number } | null>).detail)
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

  useEffect(() => {
    const state = (event: Event) => setTerrainActive(Boolean((event as CustomEvent<TerrainBrush | null>).detail))
    const message = (event: Event) => setTerrainMessage((event as CustomEvent<string>).detail)
    window.addEventListener('bloodvelt:terrain-state',state)
    window.addEventListener('bloodvelt:terrain-message',message)
    return () => { window.removeEventListener('bloodvelt:terrain-state',state); window.removeEventListener('bloodvelt:terrain-message',message) }
  }, [])
  const stopTerrain = () => window.dispatchEvent(new CustomEvent('bloodvelt:terrain-brush',{detail:null}))
  const startTerrain = () => {
    setTerrainMessage('')
    window.dispatchEvent(new CustomEvent('bloodvelt:terrain-brush',{detail:{material:terrainMaterial,radius:terrainRadius}}))
    onPlace()
  }
  const chooseModel = (id: string | null) => {
    stopTerrain()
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
        {activeTab==='logic' && <VeltLogic coords={coords} selected={object ? {kind:'object',id:object.id,model:object.model} : selectedNpc!==null ? {kind:'npc',id:selectedNpc,model:npcs.find(n=>n.id===selectedNpc)?.model??'human'} : null}/>}
        {activeTab==='world' && <section><h3>Mundo e mapas</h3><p>Posição atual: X {coords.x} · Y {coords.y}</p><button className="creator-action" type="button" onClick={()=>setActiveTab('dev')}>Abrir controles de câmera e teleporte</button><h3>Terrenos · pincel visual</h3>
          <p>Selecione uma textura e pinte com o botão esquerdo. Esc ou botão direito encerra a pintura.</p>
          <div className="creator-categories">{(['grass','dirt'] as const).map(material=><button key={material} type="button" aria-pressed={terrainMaterial===material} onClick={()=>setTerrainMaterial(material)}><img alt="" src={`/game/tilesets/bloodvelt-terrain-${material}-continuous-${material==='grass'?'v6':'v3'}.png`} style={{width:48,height:36,objectFit:'cover',display:'block',margin:'0 auto 4px'}}/>{material==='grass'?'Grama':'Terra'}</button>)}</div>
          <label>Raio do pincel: {terrainRadius} px <input type="range" min={12} max={160} step={4} value={terrainRadius} onChange={e=>setTerrainRadius(Number(e.target.value))}/></label>
          <button className="creator-action" type="button" onClick={startTerrain}>{terrainActive?'Aplicar ajustes e voltar ao mapa':'Ativar pincel'}</button>
          {terrainActive&&<button className="creator-action" type="button" onClick={stopTerrain}>Desativar pincel</button>}
          {terrainMessage&&<p role="status">{terrainMessage}</p>}
          <p>Salvamento local automático ao soltar o pincel. Água, colisões e regras de terreno permanecem inalteradas.</p></section>}
        {activeTab==='chunks' && <section><h3>Gerenciador mundial · Velt</h3><p>Região de Veltúria · chunks lógicos 16 × 16</p>{chunkInfo ? <>
          <p>Chunk atual: {chunkInfo.current ?? 'Fora dos setores'} · FPS: {chunkInfo.fps}</p>
          <p>Ativos: {chunkInfo.chunks.filter(c=>c.state==='active').length} · Preparação: {chunkInfo.chunks.filter(c=>c.state==='prepare').length} · Distantes: {chunkInfo.chunks.filter(c=>c.state==='distant').length}</p>
          <p>Objetos visíveis: {chunkInfo.visibleObjects}/{chunkInfo.objects} (culling; não é descarregamento de memória).</p>
          <label><input type="checkbox" checked={chunkInfo.overlay} onChange={e=>chunkCommand({overlay:e.target.checked})}/> Mostrar limites no jogo</label>
          <label>Raio ativo: {chunkInfo.activeRadius}<input type="range" min={1} max={3} value={chunkInfo.activeRadius} onChange={e=>chunkCommand({activeRadius:Number(e.target.value)})}/></label>
          <label>Raio de preparação: {chunkInfo.prepareRadius}<input type="range" min={2} max={4} value={chunkInfo.prepareRadius} onChange={e=>chunkCommand({prepareRadius:Number(e.target.value)})}/></label>
          {chunkInfo.sectors.map(map=><div key={map.id}><h4>{map.id} · {map.width} × {map.height}</h4><div style={{display:'grid',gridTemplateColumns:`repeat(${Math.ceil(map.width/16)},minmax(0,1fr))`,gap:4}}>{chunkInfo.chunks.filter(c=>c.mapId===map.id).map(c=><div key={c.id} title={`${c.id}: ${c.width} × ${c.height}`} style={{padding:5,border:'1px solid #817452',background:c.id===chunkInfo.current?'#775d2d':c.state==='active'?'#365b36':c.state==='prepare'?'#62502b':'#303030'}}>{c.col},{c.row}<br/>{c.width}×{c.height}</div>)}</div></div>)}
          <p>Verde: ativo · ocre: preparação · cinza: distante. O terreno continua em páginas gráficas independentes.</p>
        </>:<p>Aguardando dados da cena.</p>}<h4>Expansões planejadas</h4><p>Criação de continentes, regiões e mapas; edição de colisões, clima, iluminação, streaming de entidades e exportação regional ainda dependem de módulos próprios.</p><button type="button" className="creator-action" onClick={()=>setActiveTab('world')}>Abrir pincel de terrenos</button></section>}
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
          {['ranger'].map(model => <button key={model} type="button" className="creator-action" onClick={()=>window.dispatchEvent(new CustomEvent('bloodvelt:player-model',{detail:model}))}>Assumir {model==='human'?'Aventureiro':'Patrulheiro'}</button>)}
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
            <input className="creator-search" aria-label="Pesquisar entidades" placeholder="Pesquisar entidade..." value={search} onChange={event => { setSearch(event.target.value); setPage(0) }} />
            <div className="creator-categories">{categories.map(item => <button type="button" key={item} aria-pressed={category === item} onClick={() => { setCategory(item); setPage(0) }}>{item}</button>)}</div>
            {category === 'Ambiente' && <label>Categoria ambiental<select value={ambientFilter} onChange={e => { setAmbientFilter(e.target.value); setPage(0) }}>{['Todas','Originais',...Array.from(new Set(ambientCatalog.map(a => a.category))).sort()].map(value => <option key={value}>{value}</option>)}</select></label>}
             {category === 'Ambiente' && <label>Pacote de origem<select value={packFilter} onChange={e => { setPackFilter(e.target.value); setPage(0) }}>{['Todos',...Array.from(new Set(ambientCatalog.map(a=>a.pack))).sort()].map(value=><option key={value}>{value}</option>)}</select></label>}
            <div className="creator-categories"><button type="button" disabled={currentPage===0} onClick={()=>setPage(currentPage-1)}>Anterior</button><small>{visibleModels.length} recursos · {currentPage+1}/{pageCount}</small><button type="button" disabled={currentPage+1>=pageCount} onClick={()=>setPage(currentPage+1)}>Próxima</button></div>
            {visibleModels.length === 0 && <div className="creator-empty">Nenhuma entidade encontrada.</div>}
            <div className="creator-library">
              {visibleModels.slice(currentPage*48,(currentPage+1)*48).map(model => (
                <button type="button" key={model.id} className={`creator-model ${placement === model.id ? 'active' : ''}`} aria-pressed={placement === model.id} disabled={!model.placeable} title={model.placeable ? model.name : "Posicionamento em desenvolvimento"} onClick={() => chooseModel(placement === model.id ? null : model.id)}>
                  {model.sheet ? <span style={{display:'block',width:56,height:64,margin:'0 auto'}}><CharacterPortrait model={model.id === 'ranger' ? 'ranger' : 'human'} animate={false}/></span> : <img className="creator-model-object" src={model.image} loading="lazy" decoding="async" alt="" />}
                  {!model.placeable && <small className="creator-model-pending">Em breve</small>}
                  <strong>{model.name}</strong><small>{model.category}</small>{'review' in model && model.review && <small>Licença: revisar</small>}
                </button>
              ))}
            </div>
            {placement && <div className="creator-placement" role="status">
              <strong>Modo de posicionamento</strong>
              <span>Clique no mapa para adicionar. Scroll para girar (modelos 3D giram em passos de 5°; recursos 2D mantêm o modo anterior). ESC para cancelar.</span>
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
              <span>{object.moving ? 'Clique para posicionar. Scroll para girar (ou espelhar sem vistas direcionais). ESC para cancelar.' : 'Clique no objeto para mover.'}</span>
              <span>Escala: {Math.round(object.variation * 100)}% (ajuste sujeito à área livre)</span>
              <div className="creator-presets">{[0.5, 0.75, 1, 1.25, 1.5, 2].map(value => <button key={value} type="button" aria-pressed={object.variation === value} onClick={() => window.dispatchEvent(new CustomEvent('bloodvelt:resize-object', { detail: { id: object.id, variation: value } }))}>{value}×</button>)}</div>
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
      <footer className="creator-footer">Bloodvelt · Modo administrativo · tecla ' para abrir/fechar · Sair para desativar</footer>
    </aside>
  )
}

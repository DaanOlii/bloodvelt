import { readShadowQuality, saveShadowQuality, type ShadowQuality } from './game/shadowSettings'
import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import GameCanvas from './game/GameCanvas'
import CreatorStudio from './components/CreatorStudio'
import StudioWindow from './components/StudioWindow'
import TargetHud from './components/TargetHud'
import { readAdminQuests, saveAdminQuests, visibleAdminQuests, type AdminQuest } from './game/rpg/adminQuests'
import PlayerHud from './components/PlayerHud'
import MapStorage from './components/MapStorage'
import { ActiveEffects, MapDetails, QuestTracker, QuestJournal, Collections, DevelopmentPanel, Spellbook } from './components/RpgFoundation'
import { initialRpgView, createDemoView } from './game/rpg/foundation'
import type { RpgView } from './game/rpg/foundation'
import './App.css'
import './components/HudLayout.css'
import './components/VeltStudio.css'
import './components/Layout522.css'
import './components/WorldHudF292.css'

const menuItems = [
  'Personagem',
  'Desenvolvimento',
  'Grimório',
  'Coleções',
  'Profissões',
  'Mapa mundial',
  'Masmorras',
  'Raides',
  'Clã',
  'Residências',
  'Conquistas',
]

function App() {
  const [journalOpen,setJournalOpen]=useState(false)
  const [settingsOpen,setSettingsOpen]=useState(false)
  const [shadowQuality,setShadowQuality] = useState(readShadowQuality)
  const changeShadowQuality = (value: ShadowQuality) => { setShadowQuality(value); saveShadowQuality(value) }
  const [studioLocked,setStudioLocked]=useState(false)
  const [activeMenu, setActiveMenu] = useState('Personagem')
  const [demoEnabled, setDemoEnabled] = useState(false)
  const [rpgView, setRpgView] = useState<RpgView>(() => ({...initialRpgView, quests: visibleAdminQuests(readAdminQuests())}))
  const [adminQuests,setAdminQuests] = useState(readAdminQuests)
  const updateAdminQuests = (next: AdminQuest[]) => {
    saveAdminQuests(next); setAdminQuests(next)
    setRpgView(previous => ({...previous, quests:[...previous.quests.filter(q=>!q.id.startsWith('adm-')), ...visibleAdminQuests(next).map(q=>previous.quests.find(old=>old.id===q.id) ?? q)]}))
  }
  const [bindings, setBindings] = useState<(string | null)[]>(Array(9).fill(null))
  const [activeSlot,setActiveSlot] = useState<number|null>(null)
  useEffect(() => {
    const choose=(e:KeyboardEvent)=>{
      const target=e.target
      if(e.repeat||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||(target instanceof HTMLElement&&(target.isContentEditable||target.closest('input, textarea, select, .bv-map-chat'))))return
      if(!/^[1-9]$/.test(e.key))return
      setActiveSlot(Number(e.key)-1)
    }
    window.addEventListener('keydown',choose)
    return ()=>window.removeEventListener('keydown',choose)
  },[])
  const assignSkill = (slot: number, id: string | null) => {
    if (!Number.isInteger(slot) || slot < 0 || slot >= 9) return
    if (id !== null && !rpgView.skills.some(s => s.id === id && s.unlocked && !s.passive)) return
    setBindings(previous => previous.map((value, index) => index === slot ? id : value))
  }
  const toggleDemo = () => {
    setRpgView(previous => { const base=demoEnabled ? initialRpgView : createDemoView(Date.now()); return {...base,quests:[...base.quests,...previous.quests.filter(q=>q.id.startsWith('adm-'))]} })
    setBindings(Array(9).fill(null))
    setDemoEnabled(!demoEnabled)
  }
  const [adminMode, setAdminMode] = useState(false)
  const [creatorOpen, setCreatorOpen] = useState(false)
  const [studioStarted, setStudioStarted] = useState(false)
  const mapPanelRef = useRef<HTMLElement>(null)
  const studioHostRef = useRef<HTMLDivElement>(null)
  const studioFrameRef = useRef<HTMLDivElement>(null)
  const studioDragRef = useRef<{x:number;y:number;offsetX:number;offsetY:number}|null>(null)
  const [studioOffset,setStudioOffset] = useState({x:0,y:0})
  useEffect(() => {
    if (!import.meta.env.DEV) return
    const toggleAdmin = (event: KeyboardEvent) => {
      const target = event.target
      if (event.repeat || event.isComposing || event.ctrlKey || event.altKey || event.metaKey ||
          (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select, .bv-map-chat')))) return
      if (event.key !== "'" && event.code !== 'Quote' && event.code !== 'Backquote') return
      event.preventDefault()
      event.stopPropagation()
      if (!adminMode) {
        setAdminMode(true)
        setStudioStarted(true)
        setCreatorOpen(true)
        setStudioOffset({x:0,y:0})
        setStudioLocked(false)
      } else {
        studioDragRef.current = null
        setStudioStarted(true)
        setCreatorOpen(open => !open)
      }
      window.dispatchEvent(new Event('bloodvelt:resume-gameplay-input'))
    }
    window.addEventListener('keydown', toggleAdmin, true)
    return () => window.removeEventListener('keydown', toggleAdmin, true)
  }, [adminMode])
  useEffect(() => {
    if (!creatorOpen) return
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      const target = event.target
      if (target instanceof HTMLElement && target.closest('.bv-map-chat')) return
      if (target instanceof HTMLElement && target.closest('input, textarea, select') && !target.closest('.creator-studio, .bv-studio-portal-mount')) return
      event.preventDefault()
      event.stopPropagation()
      event.stopImmediatePropagation()
      studioDragRef.current = null
      setCreatorOpen(false)
      setStudioLocked(false)
      window.dispatchEvent(new Event('bloodvelt:resume-gameplay-input'))
    }
    window.addEventListener('keydown', close, true)
    return () => window.removeEventListener('keydown', close, true)
  }, [creatorOpen])
  useEffect(()=>{
    const handle=(e:KeyboardEvent)=>{
      const target=document.activeElement;
      if(e.key==='Escape'){
        if(target instanceof HTMLElement && target.closest('.bv-map-chat,.bv-rpg-tracker')) {target.blur(); window.dispatchEvent(new Event('bloodvelt:resume-gameplay-input')); e.preventDefault(); e.stopImmediatePropagation(); return}
        if(journalOpen||settingsOpen){setJournalOpen(false);setSettingsOpen(false);e.preventDefault();e.stopImmediatePropagation()}
        return
      }
      if(e.code==='KeyJ'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.isComposing&&!(target instanceof HTMLElement&&(target.isContentEditable||target.closest('input,textarea,select')))){e.preventDefault();setSettingsOpen(false);setJournalOpen(v=>!v)}
    };window.addEventListener('keydown',handle,true);return()=>window.removeEventListener('keydown',handle,true)
  },[journalOpen,settingsOpen])
  useEffect(() => {
    if (!settingsOpen) return
    const closeForMovement = () => setSettingsOpen(false)
    const handleDirection = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.altKey || event.metaKey || event.isComposing ||
          !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'].includes(event.code)) return
      const target = event.target
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input,textarea,select,.bv-map-chat')) && !target.closest('.bv-settings-dialog')) return
      if (document.activeElement instanceof HTMLElement && document.activeElement.closest('.bv-settings-dialog')) document.activeElement.blur()
      window.dispatchEvent(new Event('bloodvelt:resume-gameplay-input'))
      closeForMovement()
    }
    window.addEventListener('keydown', handleDirection, true)
    window.addEventListener('bloodvelt:map-move-request', closeForMovement)
    return () => {
      window.removeEventListener('keydown', handleDirection, true)
      window.removeEventListener('bloodvelt:map-move-request', closeForMovement)
    }
  }, [settingsOpen])
  const exitAdminMode = () => {
    studioDragRef.current = null
    setCreatorOpen(false)
    setStudioStarted(false)
    setAdminMode(false)
    setStudioLocked(false)
    setStudioOffset({x:0,y:0})
    window.dispatchEvent(new CustomEvent('bloodvelt:npc-editor', { detail: false }))
    window.dispatchEvent(new Event('bloodvelt:resume-gameplay-input'))
  }
  const [communicationTab, setCommunicationTab] = useState<'chat' | 'combat' | 'group' | 'clan' | 'private'>('chat')

  const [chatCollapsed, setChatCollapsed] = useState(false)
  const [chatDraft, setChatDraft] = useState('')
  const [chatMessages, setChatMessages] = useState<{channel: string; text: string; author?: string}[]>([])
  const chatHistory = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!import.meta.env.DEV) return
    const receive = (event: Event) => {
      const message = (event as CustomEvent<unknown>).detail
      if (typeof message === 'string' && message.length <= 240) setChatMessages(previous => [...previous.slice(-199), {channel:'chat',text:message,author:'Mundo'}])
    }
    window.addEventListener('bloodvelt:logic-message',receive)
    return () => window.removeEventListener('bloodvelt:logic-message',receive)
  }, [])
  const startStudioDrag = (e:ReactPointerEvent<HTMLElement>) => {
    if (studioLocked || e.button !== 0) return
    if (e.target instanceof HTMLElement && e.target.closest('button, input, select, textarea, a')) return
    e.preventDefault()
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    studioDragRef.current = { x: e.clientX, y: e.clientY, offsetX: studioOffset.x, offsetY: studioOffset.y }
  }

  useEffect(() => {
    const handleMove = (event: PointerEvent) => {
      const drag = studioDragRef.current
      const frame = studioFrameRef.current
      const host = frame?.closest<HTMLElement>('.bv-studio-floating-host') ?? studioHostRef.current
      if (!drag || !host || !frame) return
      const nextX = drag.offsetX + (event.clientX - drag.x)
      const nextY = drag.offsetY + (event.clientY - drag.y)
      const floating = host.classList.contains('bv-studio-floating-host')
      const minX = floating ? 0 : Math.min(0, -(host.clientWidth - frame.offsetWidth))
      const maxX = floating ? Math.max(0, host.clientWidth - frame.offsetWidth) : 0
      const minY = 0
      const maxY = Math.max(0, host.clientHeight - frame.offsetHeight)
      setStudioOffset({
        x: Math.min(maxX, Math.max(minX, nextX)),
        y: Math.min(maxY, Math.max(minY, nextY)),
      })
    }
    const stopDrag = () => {
      studioDragRef.current = null
    }
    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', stopDrag)
    window.addEventListener('pointercancel', stopDrag)
    window.addEventListener('blur', stopDrag)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', stopDrag)
      window.removeEventListener('pointercancel', stopDrag)
      window.removeEventListener('blur', stopDrag)
    }
  }, [])

  useEffect(() => {
    if (!creatorOpen || !studioStarted) return
    const frame = studioFrameRef.current
    if (!frame) return
    const clampFloating = () => {
      const host = frame.closest<HTMLElement>('.bv-studio-floating-host')
      if (!host || host.hidden) return
      setStudioOffset(previous => {
        const x = Math.max(0, Math.min(previous.x, host.clientWidth - frame.offsetWidth))
        const y = Math.max(0, Math.min(previous.y, host.clientHeight - frame.offsetHeight))
        return x === previous.x && y === previous.y ? previous : {x,y}
      })
    }
    const observer = new ResizeObserver(clampFloating)
    observer.observe(frame)
    window.addEventListener('resize', clampFloating)
    return () => { observer.disconnect(); window.removeEventListener('resize', clampFloating) }
  }, [creatorOpen, studioStarted])

  useEffect(() => {
    if (chatHistory.current) chatHistory.current.scrollTop = chatHistory.current.scrollHeight
  }, [chatMessages, communicationTab, chatCollapsed])
  const sendChat = () => {
    const message = chatDraft.trim()
    if (!message) return
    setChatMessages(previous => [...previous.slice(-199), {channel: communicationTab, text: message}])
    setChatDraft('')
  }

  return (
    <div className="game-shell bv-hud-512 bv-layout-522">
      <header className="game-header">
        <h1>BLOOD<span>VELT</span></h1>
        <div className="location">
          <strong>Veltúria</strong>
          <small>Capital principal de Velt</small>
        </div>
        <div className="server-status">
          <span className="status-dot" />
          Desenvolvimento local

        </div>
      </header>

      <div className="game-layout">
          <section ref={mapPanelRef} className="map-panel">
            <div className="map-heading">
              <span>VELTÚRIA</span>
              <small>Zona segura</small>
            </div>
            <GameCanvas />
            <div className="bv-action-cluster bv-map-action-bar" aria-label="Barra de ações" onPointerDown={event=>event.stopPropagation()} onClick={event=>event.stopPropagation()} onWheel={event=>event.stopPropagation()}>
              <div className="bv-action-center">
                <div className="bv-quick-row" aria-label="Acessos rápidos sem atalhos">{Array.from({length:9},(_,i)=><button type="button" className="skill-slot" key={i} title={`Acesso rápido ${i+1} · vazio`} aria-label={`Acesso rápido ${i+1} vazio`}/>)}</div>
                <div className="skill-slots">{Array.from({length:9},(_,i)=><button type="button" className="skill-slot" key={i} aria-pressed={activeSlot===i} onClick={()=>setActiveSlot(i)} title={rpgView.skills.find(s=>s.id===bindings[i])?.name??`Espaço ${i+1}`}>{i+1}{bindings[i]&&<small>{rpgView.skills.find(s=>s.id===bindings[i])?.name}</small>}</button>)}</div>
              </div>
            </div>
        <div className={`bv-map-chat${chatCollapsed ? ' is-collapsed' : ''}`} aria-label="Chat do mundo" onKeyDown={e=>e.stopPropagation()} onKeyUp={e=>e.stopPropagation()} onPointerDown={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()}>

          <div className="bv-chat-title"><span>Comunicação</span><button type="button" aria-expanded={!chatCollapsed} aria-controls="bv-world-chat-content" onClick={() => setChatCollapsed(v => !v)} title={chatCollapsed?'Expandir chat':'Recolher chat'}>{chatCollapsed ? 'Expandir +' : 'Recolher −'}</button></div>
          <section id="bv-world-chat-content" className="communication-panel" hidden={chatCollapsed}>
            <div className="communication-tabs" role="group" aria-label="Painel de comunicação">
              <button type="button" aria-pressed={communicationTab === 'chat'} onClick={() => setCommunicationTab('chat')}>Chat</button>
              <button type="button" aria-pressed={communicationTab === 'group'} onClick={() => setCommunicationTab('group')}>Grupo</button>
              <button type="button" aria-pressed={communicationTab === 'clan'} onClick={() => setCommunicationTab('clan')}>Clã</button>
              <button type="button" aria-pressed={communicationTab === 'private'} onClick={() => setCommunicationTab('private')}>MP</button>
              <button type="button" aria-pressed={communicationTab === 'combat'} onClick={() => setCommunicationTab('combat')}>Combate</button>
            </div>
            <div className="communication-content" ref={chatHistory} role="log" aria-live="polite">
              {communicationTab !== 'combat' ? (
                <>{communicationTab === 'chat' && <p className="bv-chat-system">Bem-vindo ao universo de Velt.</p>}{chatMessages.filter(m=>m.channel===communicationTab).map((message, index) => <p key={index} className={message.author === 'Mundo' ? 'bv-chat-world' : undefined}><strong>{message.author ?? 'Você'}:</strong> {message.text}</p>)}</>
              ) : (
                <p>Nenhum combate registrado.</p>
              )}
            </div>
            {communicationTab !== 'combat' && <form className="bv-chat-form" onSubmit={event => { event.preventDefault(); sendChat() }}>
              <small>{communicationTab==='chat'?'Geral':communicationTab==='group'?'Grupo':communicationTab==='clan'?'Clã':'MP'} · teste local, sem envio remoto</small>
              <div className="bv-chat-compose">
                <input aria-label="Mensagem do chat" placeholder="Digite uma mensagem..." maxLength={250} value={chatDraft} onChange={event => setChatDraft(event.target.value)} onKeyDown={event => event.stopPropagation()} onKeyUp={event => event.stopPropagation()} />
                <button type="submit" disabled={!chatDraft.trim()}>Enviar</button>
              </div>
            </form>}
          </section>
          {(chatCollapsed || communicationTab !== 'chat') && chatMessages.some(m => m.author === 'Mundo') && <button type="button" className="bv-chat-world-preview" onClick={() => {setCommunicationTab('chat');setChatCollapsed(false)}}>Mundo: {chatMessages.slice().reverse().find(m => m.author === 'Mundo')?.text}</button>}
        </div>
          <section className="bv-player-sidebar" aria-label="Estado do personagem">
            <PlayerHud />
          </section>
            <TargetHud />
            <MapStorage view={rpgView} onChange={setRpgView} onAssign={assignSkill} />
            <MapDetails view={rpgView} onSettings={()=>{setJournalOpen(false);setSettingsOpen(v=>!v)}} />
            {journalOpen&&<section className="bv-local-dialog bv-rpg" onPointerDown={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()}><button className="bv-dialog-close" onClick={()=>setJournalOpen(false)} aria-label="Fechar diário">×</button><QuestJournal view={rpgView} onChange={setRpgView}/></section>}
            {settingsOpen&&<section className="bv-local-dialog bv-rpg bv-settings-dialog" onPointerDown={e=>e.stopPropagation()}><button className="bv-dialog-close" onClick={()=>setSettingsOpen(false)} aria-label="Fechar configurações">×</button><h3>Configurações</h3><p>Atalhos: B — mochila; J — diário; ESC — fechar.</p><label>Sombras dos personagens <select value={shadowQuality} onChange={e=>changeShadowQuality(e.target.value as ShadowQuality)}><option value="off">Desativadas</option><option value="low">Baixa — silhueta leve</option><option value="medium">Média — silhueta moderada</option><option value="high">Alta — silhueta projetada</option></select></label><p>Sombras ambientais e iluminação dinâmica em desenvolvimento.</p></section>}
            <QuestTracker view={rpgView} />
            <ActiveEffects view={rpgView} />
            {import.meta.env.DEV && adminMode && <div className="velt-admin-launch" style={{display:"flex",alignItems:"center",gap:8}}>
              <button type="button" title="VeltStudio · modo administrativo ativo" aria-label="Abrir VeltStudio" aria-expanded={creatorOpen} onClick={() => { setStudioStarted(true); setCreatorOpen(open => !open) }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M12 2 3 6v6c0 5 4 8 9 10 5-2 9-5 9-10V6z"/><path d="m8 9 4 7 4-7"/></svg>
                <span>VeltStudio</span><span className="velt-admin-dot" />
              </button>
              <button type="button" title="Sair do modo administrador" aria-label="Sair do modo administrador" onClick={exitAdminMode}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M10 17l5-5-5-5m5 5H3m11-9h7v18h-7"/></svg>
                <span>Sair</span>
              </button>
            </div>}
            {import.meta.env.DEV && adminMode && studioStarted && <div ref={studioHostRef} className="velt-studio-host bv-studio-right" hidden={!creatorOpen}>
              <StudioWindow visible={creatorOpen}>{({detached,toggleWindow,focusGame}) =>
                <div ref={studioFrameRef} className={`bv-studio-frame ${studioLocked?'locked':'unlocked'}`} style={{ transform: `translate(${studioOffset.x}px, ${studioOffset.y}px)` }}>
                  <button className="bv-studio-lock" type="button" title={studioLocked?'Desbloquear mover e redimensionar':'Bloquear mover e redimensionar'} aria-label={studioLocked?'Desbloquear mover e redimensionar':'Bloquear mover e redimensionar'} aria-pressed={studioLocked} onClick={()=>{ studioDragRef.current = null; setStudioLocked(v=>!v) }}>{studioLocked?'🔒':'🔓'}</button>
                  <button className="bv-studio-detach" type="button" title={detached?'Voltar ao mapa':'Flutuar dentro do jogo'} aria-label={detached?'Acoplar VeltStudio':'Desacoplar VeltStudio'} onClick={()=>{studioDragRef.current=null;setStudioOffset({x:0,y:0});setStudioLocked(false);toggleWindow()}}>{detached?'Acoplar':'↗ Flutuar'}</button>
                  <CreatorStudio onClose={() => {setCreatorOpen(false)}} onPlace={() => {if(detached)focusGame();else setCreatorOpen(false)}} visible={creatorOpen} adminQuests={adminQuests} onAdminQuests={updateAdminQuests} draggable={!studioLocked} onHeaderPointerDown={startStudioDrag} />
                </div>
              }</StudioWindow>
            </div>}
          </section>
        <main className="central-panel">
          <section className="information-panel">
            {import.meta.env.DEV && <div className="bv-rpg bv-rpg-demo"><button type="button" aria-pressed={demoEnabled} onClick={toggleDemo}>{demoEnabled ? 'Limpar dados de demonstração' : 'Carregar dados de demonstração (DEV)'}</button>{demoEnabled && <small>Dados fictícios · sem efeitos na progressão.</small>}</div>}
            {activeMenu === 'Desenvolvimento' ? <DevelopmentPanel /> : activeMenu === 'Missões' ? <QuestJournal view={rpgView} onChange={setRpgView} /> : activeMenu === 'Coleções' || activeMenu === 'Residências' ? <Collections key={activeMenu} view={rpgView} initialCategory={activeMenu === 'Residências' ? 'Residências' : 'Montarias'} /> : activeMenu === 'Grimório' ? <Spellbook view={rpgView} onAssign={assignSkill} /> : <><h3>{activeMenu}</h3><p>{activeMenu === 'Personagem' ? 'Abra a janela de equipamentos no canto inferior direito do mapa.' : 'Conteúdo em desenvolvimento.'}</p></>}
          </section>
        </main>
        <aside className="left-panel bv-menu-right">

          <nav className="game-menu">
            {menuItems.map(item => <button key={item} className={activeMenu === item ? 'active' : ''} onClick={() => setActiveMenu(item)}>{item}</button>)}
          </nav>
        </aside>



      </div>
      <footer className="game-footer">
        Bloodvelt — Protótipo de desenvolvimento
      </footer>
    </div>
  )
}

export default App

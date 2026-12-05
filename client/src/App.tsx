import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import GameCanvas from './game/GameCanvas'
import CreatorStudio from './components/CreatorStudio'
import TargetHud from './components/TargetHud'
import { MountHud } from './components/PlayerHud'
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
  'Mercado',
  'Residências',
  'Conquistas',
]

function App() {
  const [journalOpen,setJournalOpen]=useState(false)
  const [settingsOpen,setSettingsOpen]=useState(false)
  const [studioLocked,setStudioLocked]=useState(true)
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
      if(e.repeat||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||(target instanceof HTMLElement&&(target.isContentEditable||target.closest('input, textarea, select'))))return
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
          (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select')))) return
      if (event.key !== "'" && event.code !== 'Quote' && event.code !== 'Backquote') return
      event.preventDefault()
      event.stopPropagation()
      setAdminMode(previous => !previous)
      setCreatorOpen(false)
      setStudioStarted(false)
    }
    window.addEventListener('keydown', toggleAdmin, true)
    return () => window.removeEventListener('keydown', toggleAdmin, true)
  }, [])
  useEffect(() => {
    if (!creatorOpen) return
    const close = (e: KeyboardEvent) => { if(e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); setCreatorOpen(false) } }
    window.addEventListener('keydown',close,true)
    return () => window.removeEventListener('keydown',close,true)
  },[creatorOpen])
  useEffect(()=>{
    const handle=(e:KeyboardEvent)=>{
      const target=document.activeElement;
      if(e.key==='Escape'){
        if(target instanceof HTMLElement && target.closest('.bv-map-chat,.bv-rpg-tracker')) {target.blur(); e.preventDefault(); e.stopImmediatePropagation(); return}
        if(journalOpen||settingsOpen){setJournalOpen(false);setSettingsOpen(false);e.preventDefault();e.stopImmediatePropagation()}
        return
      }
      if(e.code==='KeyJ'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.isComposing&&!(target instanceof HTMLElement&&(target.isContentEditable||target.closest('input,textarea,select')))){e.preventDefault();setSettingsOpen(false);setJournalOpen(v=>!v)}
    };window.addEventListener('keydown',handle,true);return()=>window.removeEventListener('keydown',handle,true)
  },[journalOpen,settingsOpen])
  const [communicationTab, setCommunicationTab] = useState<'chat' | 'combat' | 'group' | 'clan' | 'private'>('chat')

  const [chatWidth,setChatWidth] = useState(280)
  const [chatHeight,setChatHeight] = useState(125)
  const [chatLocked,setChatLocked] = useState(true)
  const chatDrag = useRef<{x:number;y:number;width:number;height:number;axis:'x'|'y'|'both'}|null>(null)
  const startChatResize = (e:ReactPointerEvent<HTMLElement>,axis:'x'|'y'|'both') => {
    if(chatLocked) return
    e.preventDefault(); e.stopPropagation()
    const panel = e.currentTarget.parentElement
    if (!panel) return
    const rect = panel.getBoundingClientRect()
    chatDrag.current={x:e.clientX,y:e.clientY,width:rect.width,height:rect.height,axis}
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const moveChatResize = (e:ReactPointerEvent<HTMLElement>) => {
    const d=chatDrag.current; if(!d)return
    const map = e.currentTarget.closest('.map-panel')
    if (!map) return
    const maxWidth = Math.max(0, Math.min(620, map.clientWidth - 28))
    const maxHeight = Math.max(0, Math.min(500, map.clientHeight - 64))
    if(d.axis!=='y')setChatWidth(Math.max(Math.min(220,maxWidth),Math.min(maxWidth,d.width+e.clientX-d.x)))
    if(d.axis!=='x')setChatHeight(Math.max(Math.min(110,maxHeight),Math.min(maxHeight,d.height+d.y-e.clientY)))
  }
  const stopChatResize = () => {chatDrag.current=null}
  const [chatDraft, setChatDraft] = useState('')
  const [chatMessages, setChatMessages] = useState<{channel: string; text: string}[]>([])
  const chatHistory = useRef<HTMLDivElement>(null)
  const startStudioDrag = (e:ReactPointerEvent<HTMLElement>) => {
    if (studioLocked || e.button !== 0) return
    if (e.target instanceof HTMLElement && e.target.closest('button, input, select, textarea, a')) return
    e.preventDefault()
    e.stopPropagation()
    studioDragRef.current = { x: e.clientX, y: e.clientY, offsetX: studioOffset.x, offsetY: studioOffset.y }
  }

  useEffect(() => {
    const handleMove = (event: PointerEvent) => {
      const drag = studioDragRef.current
      const host = studioHostRef.current
      const frame = studioFrameRef.current
      if (!drag || !host || !frame) return
      const nextX = drag.offsetX + (event.clientX - drag.x)
      const nextY = drag.offsetY + (event.clientY - drag.y)
      const minX = -(host.clientWidth - frame.offsetWidth)
      const maxX = 0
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
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', stopDrag)
      window.removeEventListener('pointercancel', stopDrag)
    }
  }, [])

  useEffect(() => {
    if (chatHistory.current) chatHistory.current.scrollTop = chatHistory.current.scrollHeight
  }, [chatMessages, communicationTab])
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
        <main className="central-panel">
          <section ref={mapPanelRef} className="map-panel">
            <div className="map-heading">
              <span>VELTÚRIA</span>
              <small>Zona segura</small>
            </div>
            <GameCanvas />
        <div className="bv-map-chat" style={{width:chatWidth,height:chatHeight}} onPointerDown={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()}>
          {!chatLocked && (['x','y','both'] as const).map(axis=><div key={axis} className={`bv-chat-resize bv-chat-resize-${axis}`} title="Arraste para redimensionar o chat" onPointerDown={e=>startChatResize(e,axis)} onPointerMove={moveChatResize} onPointerUp={stopChatResize} onPointerCancel={stopChatResize} onLostPointerCapture={stopChatResize}/>)}

          <section className="communication-panel">
            <div className="communication-tabs" role="group" aria-label="Painel de comunicação">
              <button type="button" aria-pressed={communicationTab === 'chat'} onClick={() => setCommunicationTab('chat')}>Chat</button>
              <button type="button" aria-pressed={communicationTab === 'group'} onClick={() => setCommunicationTab('group')}>Grupo</button>
              <button type="button" aria-pressed={communicationTab === 'clan'} onClick={() => setCommunicationTab('clan')}>Clã</button>
              <button type="button" aria-pressed={communicationTab === 'private'} onClick={() => setCommunicationTab('private')}>MP</button>
              <button type="button" aria-pressed={communicationTab === 'combat'} onClick={() => setCommunicationTab('combat')}>Combate</button>
              <button type="button" className="bv-chat-lock" aria-label={chatLocked?'Desbloquear tamanho do chat':'Bloquear tamanho do chat'} title={chatLocked?'Desbloquear tamanho':'Bloquear tamanho'} aria-pressed={chatLocked} onClick={()=>{stopChatResize();setChatLocked(v=>!v)}}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="10" width="14" height="11" rx="2"/><path d={chatLocked?'M8 10V6a4 4 0 0 1 8 0v4':'M8 10V6a4 4 0 0 1 8 0'}/></svg></button>
            </div>
            <div className="communication-content" ref={chatHistory} role="log" aria-live="polite">
              {communicationTab !== 'combat' ? (
                <><p className="bv-chat-system">Bem-vindo ao universo de Velt.</p>{chatMessages.filter(m=>m.channel===communicationTab).map((message, index) => <p key={index}><strong>Você:</strong> {message.text}</p>)}</>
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
        </div>

            <TargetHud />
            <MapStorage view={rpgView} onChange={setRpgView} />
            <MapDetails view={rpgView} onSettings={()=>{setJournalOpen(false);setSettingsOpen(v=>!v)}} />
            {journalOpen&&<section className="bv-local-dialog bv-rpg" onPointerDown={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()}><button className="bv-dialog-close" onClick={()=>setJournalOpen(false)} aria-label="Fechar diário">×</button><QuestJournal view={rpgView} onChange={setRpgView}/></section>}
            {settingsOpen&&<section className="bv-local-dialog bv-rpg bv-settings-dialog" onPointerDown={e=>e.stopPropagation()}><button className="bv-dialog-close" onClick={()=>setSettingsOpen(false)} aria-label="Fechar configurações">×</button><h3>Configurações</h3><p>Atalhos: B — mochila; J — diário; ESC — fechar.</p><p>Mais opções em desenvolvimento.</p></section>}
            <QuestTracker view={rpgView} />
            <ActiveEffects view={rpgView} />
            {import.meta.env.DEV && adminMode && <div className="velt-admin-launch">
              <button type="button" title="VeltStudio · modo administrativo ativo" aria-label="Abrir VeltStudio" aria-expanded={creatorOpen} onClick={() => { setStudioStarted(true); setCreatorOpen(open => !open) }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M12 2 3 6v6c0 5 4 8 9 10 5-2 9-5 9-10V6z"/><path d="m8 9 4 7 4-7"/></svg>
                <span>VeltStudio</span><span className="velt-admin-dot" />
              </button>
            </div>}
            {import.meta.env.DEV && adminMode && studioStarted && <div ref={studioHostRef} className="velt-studio-host bv-studio-right" hidden={!creatorOpen}>
              <div ref={studioFrameRef} className={`bv-studio-frame ${studioLocked?'locked':'unlocked'}`} style={{ transform: `translate(${studioOffset.x}px, ${studioOffset.y}px)` }}><button className="bv-studio-lock" type="button" title={studioLocked?'Desbloquear mover e redimensionar':'Bloquear mover e redimensionar'} aria-label={studioLocked?'Desbloquear mover e redimensionar':'Bloquear mover e redimensionar'} aria-pressed={studioLocked} onClick={()=>{ studioDragRef.current = null; setStudioLocked(v=>!v) }}>{studioLocked?'🔒':'🔓'}</button>
              <CreatorStudio onClose={() => setCreatorOpen(false)} onPlace={() => setCreatorOpen(false)} visible={creatorOpen} adminQuests={adminQuests} onAdminQuests={updateAdminQuests} draggable={!studioLocked} onHeaderPointerDown={startStudioDrag} /></div>
            </div>}
          </section>
          <section className="action-panel bloodvelt-action-hud">
            <PlayerHud />
            <MountHud />
            <div className="bv-action-cluster">
              <div className="bv-action-consumables" aria-label="Consumíveis 1 e 2">{[1,2].map(i=><button type="button" className="item-slot" key={i} title={`Consumível ${i} · vazio`} aria-label={`Consumível ${i} vazio`}/>)}</div>
              <div className="bv-action-center">
                <div className="bv-quick-row" aria-label="Acessos rápidos sem atalhos">{Array.from({length:9},(_,i)=><button type="button" className="skill-slot" key={i} title={`Acesso rápido ${i+1} · vazio`} aria-label={`Acesso rápido ${i+1} vazio`}/>)}</div>
                <div className="skill-slots">{Array.from({length:9},(_,i)=><button type="button" className="skill-slot" key={i} aria-pressed={activeSlot===i} onClick={()=>setActiveSlot(i)} title={rpgView.skills.find(s=>s.id===bindings[i])?.name??`Espaço ${i+1}`}>{i+1}{bindings[i]&&<small>{rpgView.skills.find(s=>s.id===bindings[i])?.name}</small>}</button>)}</div>
              </div>
              <div className="bv-action-consumables" aria-label="Consumíveis 3 e 4">{[3,4].map(i=><button type="button" className="item-slot" key={i} title={`Consumível ${i} · vazio`} aria-label={`Consumível ${i} vazio`}/>)}</div>
            </div>
          </section>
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

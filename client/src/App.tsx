import { useState } from 'react'
import GameCanvas from './game/GameCanvas'
import CreatorStudio from './components/CreatorStudio'
import TargetHud from './components/TargetHud'
import PlayerHud from './components/PlayerHud'
import './App.css'
import './components/HudLayout.css'

const menuItems = [
  'Personagem',
  'Desenvolvimento',
  'Profissões',
  'Missões',
  'Mapa mundial',
  'Masmorras',
  'Raides',
  'Clã',
  'Mercado',
  'Residências',
  'Conquistas',
  'Configurações',
]

function App() {
  const [activeMenu, setActiveMenu] = useState('Personagem')
  const [creatorOpen, setCreatorOpen] = useState(false)
  const [communicationTab, setCommunicationTab] = useState<'chat' | 'combat'>('chat')

  return (
    <div className="game-shell">
      <header className="game-header">
        <h1>BLOOD<span>VELT</span></h1>
        <div className="location">
          <strong>Veltúria</strong>
          <small>Capital principal de Velt</small>
        </div>
        <div className="server-status">
          <span className="status-dot" />
          Desenvolvimento local
          {import.meta.env.DEV && (
            <button className="creator-toggle" onClick={() => setCreatorOpen(!creatorOpen)}>
              Creator Studio
            </button>
          )}
        </div>
      </header>

      <div className="game-layout">
        <aside className="left-panel">
          <section className="left-equipment">
            <h3>Equipamentos</h3>
            <div className="equipment-grid">
              {Array.from({ length: 14 }, (_, i) => (
                <div className="item-slot" key={i} />
              ))}
            </div>
          </section>
          <nav className="game-menu">
            {menuItems.map((item) => (
              <button key={item} className={activeMenu === item ? 'active' : ''}
                onClick={() => setActiveMenu(item)}>
                {item}
              </button>
            ))}
          </nav>
        </aside>

        <main className="central-panel">
          <section className="map-panel">
            <div className="map-heading">
              <span>VELTÚRIA</span>
              <small>Zona segura</small>
            </div>
            <GameCanvas />
            <TargetHud />
          </section>
          <section className="action-panel bloodvelt-action-hud">
            <PlayerHud />
            <section className="quick-consumables" aria-label="Bolsa de consumíveis">
              <h3>Consumíveis</h3>
              <div className="quick-consumables-grid">
                {Array.from({ length: 4 }, (_, i) => (
                  <div className="item-slot" key={i} title={`Consumível ${i + 1}`} />
                ))}
              </div>
            </section>
            <h3 className="bloodvelt-skill-heading">Habilidades</h3>
            <div className="skill-slots">
              {Array.from({ length: 8 }, (_, i) => (
                <div className="skill-slot" key={i}>{i + 1}</div>
              ))}
            </div>
          </section>
          <section className="information-panel">
            <h3>{activeMenu}</h3>
            <p>Conteúdo em desenvolvimento.</p>
          </section>
        </main>

        <aside className="right-panel">
          <section>
            <h3>Inventário</h3>
            <div className="inventory-grid">
              {Array.from({ length: 40 }, (_, i) => (
                <div className="item-slot" key={i} />
              ))}
            </div>
          </section>
          <section className="communication-panel">
            <div className="communication-tabs" role="group" aria-label="Painel de comunicação">
              <button type="button" aria-pressed={communicationTab === 'chat'} onClick={() => setCommunicationTab('chat')}>Chat</button>
              <button type="button" aria-pressed={communicationTab === 'combat'} onClick={() => setCommunicationTab('combat')}>Combate</button>
            </div>
            <div className="communication-content" aria-live="polite">
              {communicationTab === 'chat' ? (
                <p>Bem-vindo ao universo de Velt.</p>
              ) : (
                <p>Nenhum combate registrado.</p>
              )}
            </div>
          </section>
        </aside>
      </div>
      {import.meta.env.DEV && creatorOpen && (
        <CreatorStudio onClose={() => setCreatorOpen(false)} />
      )}
      <footer className="game-footer">
        Bloodvelt — Protótipo de desenvolvimento
      </footer>
    </div>
  )
}

export default App

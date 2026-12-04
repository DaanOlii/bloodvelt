import CreatorStudio from './components/CreatorStudio'
import { useState } from 'react'
import GameCanvas from './game/GameCanvas'
import './App.css'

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
  <button
    className="creator-toggle"
    onClick={() => setCreatorOpen(!creatorOpen)}
  >
    Creator Studio
  </button>
)}
        </div>
      </header>

      <div className="game-layout">
        <aside className="left-panel">
          <section className="character-panel">
            <div className="character-portrait">
              <span>Retrato do personagem</span>
            </div>

            <h2>Aventureiro</h2>
            <p>Humano · Nível 1</p>

            <div className="resource-label">
              <span>Vida</span>
              <span>100 / 100</span>
            </div>
            <div className="resource-bar health" />

            <div className="resource-label">
              <span>Mana</span>
              <span>100 / 100</span>
            </div>
            <div className="resource-bar mana" />

            <div className="resource-label">
              <span>Estamina</span>
              <span>100 / 100</span>
            </div>
            <div className="resource-bar stamina" />
          </section>

          <nav className="game-menu">
            {menuItems.map((item) => (
              <button
                key={item}
                className={activeMenu === item ? 'active' : ''}
                onClick={() => setActiveMenu(item)}
              >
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


          </section>

          <section className="action-panel">
            <h3>Habilidades</h3>

            <div className="skill-slots">
              {Array.from({ length: 8 }, (_, i) => (
                <div className="skill-slot" key={i}>
                  {i + 1}
                </div>
              ))}
            </div>
          </section>

          <div className="information-grid">
            <section className="information-panel">
              <h3>Chat</h3>
              <p>Bem-vindo ao universo de Velt.</p>
            </section>

            <section className="information-panel">
              <h3>Registro de combate</h3>
              <p>Nenhum combate registrado.</p>
            </section>
          </div>

          <section className="information-panel">
            <h3>{activeMenu}</h3>
            <p>Conteúdo em desenvolvimento.</p>
          </section>
        </main>

        <aside className="right-panel">
          <section>
            <h3>Equipamentos</h3>

            <div className="equipment-grid">
              {Array.from({ length: 14 }, (_, i) => (
                <div className="item-slot" key={i} />
              ))}
            </div>
          </section>

          <section>
            <h3>Inventário</h3>

            <div className="inventory-grid">
              {Array.from({ length: 40 }, (_, i) => (
                <div className="item-slot" key={i} />
              ))}
            </div>
          </section>

          <section>
            <h3>Bolsa de consumíveis</h3>

            <div className="inventory-grid">
              {Array.from({ length: 10 }, (_, i) => (
                <div className="item-slot" key={i} />
              ))}
            </div>
          </section>

          <section className="target-panel">
            <h3>Alvo selecionado</h3>
            <p>Nenhum alvo.</p>
          </section>
        </aside>
      </div>

{import.meta.env.DEV && creatorOpen && (
  <CreatorStudio
    onClose={() => setCreatorOpen(false)}
  />
)}

      <footer className="game-footer">
        Bloodvelt — Protótipo de desenvolvimento
      </footer>
    </div>
  )
}

export default App

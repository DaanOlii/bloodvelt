import { useEffect, useState } from 'react'
import './CreatorStudio.css'

type CreatorStudioProps = {
  onClose: () => void
}

type Npc = {
  id: number
  name: string
}

export default function CreatorStudio({
  onClose,
}: CreatorStudioProps) {
  const [activeTab, setActiveTab] = useState<
    'character' | 'npc'
  >('npc')

  const [npcs, setNpcs] = useState<Npc[]>([])
  const [selectedNpc, setSelectedNpc] = useState<number | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const handleState = (event: Event) => {
      const { ids, selectedId } = (
        event as CustomEvent<{
          ids: number[]
          selectedId: number | null
        }>
      ).detail

      setNpcs(
        ids.map(id => ({
          id,
          name: `Aventureiro ${id}`,
        }))
      )

      setSelectedNpc(selectedId)
    }

    const handleAdded = (event: Event) => {
      const { id } = (
        event as CustomEvent<{ id: number | null }>
      ).detail

      setMessage(
        id === null
          ? 'Não foi possível adicionar NPC neste terreno.'
          : 'NPC adicionado ao mapa.'
      )
    }

    const handleRemoved = () => {
      setMessage('NPC removido do mapa.')
    }

    window.addEventListener('bloodvelt:npc-state', handleState)
    window.addEventListener('bloodvelt:npc-added', handleAdded)
    window.addEventListener('bloodvelt:npc-removed', handleRemoved)

    window.dispatchEvent(
      new CustomEvent('bloodvelt:npc-editor', {
        detail: true,
      })
    )

    return () => {
      window.removeEventListener('bloodvelt:npc-state', handleState)
      window.removeEventListener('bloodvelt:npc-added', handleAdded)
      window.removeEventListener('bloodvelt:npc-removed', handleRemoved)

      window.dispatchEvent(
        new CustomEvent('bloodvelt:npc-editor', {
          detail: false,
        })
      )
    }
  }, [])

  const addNpc = () => {
    window.dispatchEvent(
      new CustomEvent('bloodvelt:add-npc')
    )
  }

  const selectNpc = (id: number) => {
    window.dispatchEvent(
      new CustomEvent('bloodvelt:select-npc', {
        detail: id,
      })
    )
  }

  const removeNpc = () => {
    if (selectedNpc === null) return

    window.dispatchEvent(
      new CustomEvent('bloodvelt:remove-npc', {
        detail: selectedNpc,
      })
    )
  }

  return (
    <aside className="creator-studio">
      <header className="creator-header">
        <div>
          <h2>Creator Studio</h2>
          <small>Ferramentas de desenvolvimento</small>
        </div>

        <button
          className="creator-close"
          onClick={onClose}
          aria-label="Fechar Creator Studio"
        >
          ×
        </button>
      </header>

      <nav className="creator-tabs">
        <button
          className={activeTab === 'character' ? 'active' : ''}
          onClick={() => setActiveTab('character')}
        >
          Personagens
        </button>

        <button
          className={activeTab === 'npc' ? 'active' : ''}
          onClick={() => setActiveTab('npc')}
        >
          NPCs
        </button>
      </nav>

      <div className="creator-content">
        {activeTab === 'character' && (
          <section className="creator-character" />
        )}

        {activeTab === 'npc' && (
          <section className="creator-npc">
            <h3>Gerenciador de NPCs</h3>

            <p>Gerencie os personagens presentes no mapa.</p>

            <label>Modelo de personagem</label>

            <select>
              <option>Aventureiro humano</option>
            </select>

            <button
              className="creator-action"
              onClick={addNpc}
            >
              + Adicionar NPC
            </button>

            <div className="creator-divider" />

            <h3>NPCs no mapa ({npcs.length})</h3>

            {npcs.length === 0 ? (
              <div className="creator-empty">
                Nenhum NPC adicionado.
              </div>
            ) : (
              <div className="creator-npc-list">
                {npcs.map(npc => (
                  <button
                    key={npc.id}
                    className={`creator-npc-item ${
                      selectedNpc === npc.id ? 'active' : ''
                    }`}
                    onClick={() => selectNpc(npc.id)}
                  >
                    <span>{npc.name}</span>
                    <small>ID: {npc.id}</small>
                  </button>
                ))}
              </div>
            )}

            <button
              className="creator-remove"
              disabled={selectedNpc === null}
              onClick={removeNpc}
            >
              Remover NPC selecionado
            </button>

            <div className="creator-divider" />

            <h3>Controles do editor</h3>

            <div className="creator-controls">
              <span>Clique — Selecionar</span>
              <span>Arrastar — Movimentar</span>
              <span>Scroll — Rotacionar</span>
              <span>ESC — Desmarcar</span>
              <span>Delete — Remover</span>
            </div>

            {message && (
              <p className="creator-message">{message}</p>
            )}
          </section>
        )}
      </div>

      <footer className="creator-footer">
        Bloodvelt · Modo desenvolvedor
      </footer>
    </aside>
  )
}

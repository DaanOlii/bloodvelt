import { useEffect, useRef, useState } from 'react'
import './SidebarMinimap.css'

export default function SidebarMinimap() {
  const [zoom, setZoom] = useState(25)
  const panel = useRef<HTMLElement>(null)
  const changeZoom = (amount: number) => window.dispatchEvent(new CustomEvent('bloodvelt:minimap-zoom', { detail: amount }))

  useEffect(() => {
    const element = panel.current
    const onZoom = (event: Event) => setZoom((event as CustomEvent<number>).detail)
    const onWheel = (event: WheelEvent) => {
      if (!event.deltaY) return
      event.preventDefault()
      changeZoom(event.deltaY < 0 ? 5 : -5)
    }
    window.addEventListener('bloodvelt:minimap-zoom-state', onZoom)
    element?.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      window.removeEventListener('bloodvelt:minimap-zoom-state', onZoom)
      element?.removeEventListener('wheel', onWheel)
    }
  }, [])

  return (
    <section className="sidebar-minimap" ref={panel} aria-label="Minimapa">
      <canvas id="bloodvelt-sidebar-minimap" width={280} height={190} aria-label="Mapa da região e posição do jogador" />
      <div className="sidebar-minimap-controls">
        <button type="button" aria-label="Diminuir zoom do minimapa" onClick={() => changeZoom(-5)} disabled={zoom <= 0}>−</button>
        <span>{zoom}%</span>
        <button type="button" aria-label="Aumentar zoom do minimapa" onClick={() => changeZoom(5)} disabled={zoom >= 100}>+</button>
      </div>
    </section>
  )
}

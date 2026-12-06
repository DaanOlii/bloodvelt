import { useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

type Controls = {
  detached: boolean
  toggleWindow: () => void
  dock: () => void
  focusGame: () => void
}

type Props = {
  visible: boolean
  children: (controls: Controls) => ReactNode
}

// Move one persistent portal container inside the same document.
// No popup, second game instance, or editor remount is needed.
export default function StudioWindow({ visible, children }: Props) {
  const inline = useRef<HTMLDivElement>(null)
  const [mount] = useState(() => {
    const element = document.createElement('div')
    element.className = 'bv-studio-portal-mount'
    return element
  })
  const floatingHost = useRef<HTMLDivElement>(null)
  const [detached, setDetached] = useState(true)

  useLayoutEffect(() => {
    const destination = detached ? floatingHost.current : inline.current
    destination?.appendChild(mount)
    return () => { mount.remove() }
  }, [detached, mount])

  const dock = () => setDetached(false)
  const toggleWindow = () => setDetached(value => !value)
  const focusGame = () => {
    const focused = document.activeElement
    if (focused instanceof HTMLElement && mount.contains(focused)) focused.blur()
  }

  return <>
    <div ref={inline} className="bv-studio-inline-mount" />
    {createPortal(
      <div ref={floatingHost} hidden={!visible || !detached} className="bv-layout-522 bv-hud-512 velt-studio-host bv-studio-floating-host" />,
      document.body
    )}
    {createPortal(children({ detached, toggleWindow, dock, focusGame }), mount)}
  </>
}

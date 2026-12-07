import { useEffect, useRef } from 'react'
import Phaser from 'phaser'
import { WorldScene } from './scenes/WorldScene'

export default function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current

    if (!container) return

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width: 1000,
      height: 500,
      backgroundColor: '#303b29',

      physics: {
        default: 'arcade',
        arcade: {
          gravity: {
            x: 0,
            y: 0,
          },
          debug: false,
        },
      },

      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },

      scene: [WorldScene],
    })

    // Soft input focus: leaving the canvas by moving the mouse alone does
    // not release gameplay input. Clicking elsewhere does; no pointer lock.
    let gameplayFocused = true
    const syncKeyboard = () => {
      if (!game.scene.isActive('WorldScene')) return
      const scene = game.scene.getScene('WorldScene') as WorldScene
      const keyboard = scene.input.keyboard
      if (!keyboard) return
      if (!gameplayFocused) keyboard.resetKeys()
      keyboard.enabled = gameplayFocused
    }
    const isEditable = (target: EventTarget | null) =>
      target instanceof Element && !!target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]')
    const isStudio = (target: EventTarget | null) =>
      target instanceof Element && !!target.closest('.creator-studio, .bv-studio-portal-mount')
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target
      gameplayFocused = !isEditable(target) &&
        (target instanceof Node && container.contains(target) || isStudio(target) || (target instanceof Element && !!target.closest('.target-hud-close')))
      syncKeyboard()
    }
    const onFocusIn = (event: FocusEvent) => {
      if (isEditable(event.target)) {
        gameplayFocused = false
        syncKeyboard()
      } else if (isStudio(event.target)) {
        gameplayFocused = true
        syncKeyboard()
      }
    }
    const onPlacementState = (event: Event) => {
      if (!(event as CustomEvent<string | null>).detail) return
      // O botão da miniatura não deve capturar as setas nem manter foco de digitação.
      const active = document.activeElement
      if (active instanceof HTMLElement && isStudio(active) && !isEditable(active)) active.blur()
      gameplayFocused = !isEditable(document.activeElement)
      syncKeyboard()
    }
    const resumeGameplayInput = () => {
      gameplayFocused = true
      syncKeyboard()
    }
    const onBlur = () => {
      if (game.scene.isActive('WorldScene')) {
        const scene = game.scene.getScene('WorldScene') as WorldScene
        scene.input.keyboard?.resetKeys()
      }
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('focusin', onFocusIn)
    window.addEventListener('bloodvelt:placement-state', onPlacementState)
    window.addEventListener('blur', onBlur)
    window.addEventListener('bloodvelt:resume-gameplay-input', resumeGameplayInput)

    const addNpc = () => {
      if (!game.scene.isActive('WorldScene')) return

      const scene = game.scene.getScene('WorldScene') as WorldScene
      const camera = scene.cameras.main

      const point = camera.getWorldPoint(
        camera.width / 2 + 70,
        camera.height / 2
      )

      const id = scene.addNpc(point.x, point.y)

      window.dispatchEvent(
        new CustomEvent('bloodvelt:npc-added', {
          detail: { id },
        })
      )
    }

    const removeNpc = (event: Event) => {
      if (!game.scene.isActive('WorldScene')) return

      const scene = game.scene.getScene('WorldScene') as WorldScene
      const id = (event as CustomEvent<number>).detail

      if (scene.removeNpc(id)) {
        window.dispatchEvent(
          new CustomEvent('bloodvelt:npc-removed', {
            detail: { id },
          })
        )
      }
    }

    const editorState = (event: Event) => {
  if (!game.scene.isActive('WorldScene')) return

  const scene = game.scene.getScene('WorldScene') as WorldScene

  scene.setNpcEditorEnabled(
    (event as CustomEvent<boolean>).detail
  )
}

const selectNpc = (event: Event) => {
  if (!game.scene.isActive('WorldScene')) return

  const scene = game.scene.getScene('WorldScene') as WorldScene

  scene.selectNpc(
    (event as CustomEvent<number | null>).detail
  )
}

window.addEventListener('bloodvelt:npc-editor', editorState)
window.addEventListener('bloodvelt:select-npc', selectNpc)


    window.addEventListener('bloodvelt:add-npc', addNpc)
    window.addEventListener('bloodvelt:remove-npc', removeNpc)

    return () => {
      window.removeEventListener('bloodvelt:add-npc', addNpc)
      window.removeEventListener('bloodvelt:remove-npc', removeNpc)
      window.removeEventListener('bloodvelt:npc-editor', editorState)
      window.removeEventListener('bloodvelt:select-npc', selectNpc)
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('focusin', onFocusIn)
      window.removeEventListener('bloodvelt:placement-state', onPlacementState)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('bloodvelt:resume-gameplay-input', resumeGameplayInput)
      game.destroy(true)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="game-canvas"
    />
  )
}

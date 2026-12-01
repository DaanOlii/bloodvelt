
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

    return () => {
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

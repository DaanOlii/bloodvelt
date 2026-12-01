
import Phaser from 'phaser'

export class WorldScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys
  private movementKeys?: Record<string, Phaser.Input.Keyboard.Key>

  constructor() {
    super('WorldScene')
  }

  create() {
    const worldWidth = 1600
    const worldHeight = 1200

    this.physics.world.setBounds(0, 0, worldWidth, worldHeight)

    // Terreno provisório
    for (let y = 0; y < worldHeight; y += 40) {
      for (let x = 0; x < worldWidth; x += 40) {
        const color =
          (x / 40 + y / 40) % 2 === 0
            ? 0x303b29
            : 0x343f2d

        this.add.rectangle(
          x + 20,
          y + 20,
          40,
          40,
          color
        )
      }
    }

    // Caminhos
    this.add.rectangle(800, 600, 1600, 100, 0x776b50)
    this.add.rectangle(800, 600, 100, 1200, 0x776b50)

    // Construções provisórias
    const buildings = [
      { x: 550, y: 400, width: 160, height: 130 },
      { x: 1050, y: 400, width: 180, height: 150 },
      { x: 550, y: 800, width: 180, height: 140 },
      { x: 1050, y: 800, width: 160, height: 130 },
    ]

    const obstacles = buildings.map((building) => {
      const object = this.add.rectangle(
        building.x,
        building.y,
        building.width,
        building.height,
        0x51483b
      )

      object.setStrokeStyle(4, 0x81745b)

      this.physics.add.existing(object, true)

      return object
    })

    // Personagem provisório
    this.player = this.add.rectangle(
      800,
      600,
      26,
      34,
      0xb49a6c
    )

    this.player.setStrokeStyle(2, 0xe1d0a7)
    this.player.setDepth(10)

    this.physics.add.existing(this.player)

    const body = this.player.body as Phaser.Physics.Arcade.Body

    body.setCollideWorldBounds(true)

    // Colisões com construções
    this.physics.add.collider(this.player, obstacles)

    // Controles
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys()

      this.movementKeys = this.input.keyboard.addKeys(
        'W,A,S,D'
      ) as Record<string, Phaser.Input.Keyboard.Key>
    }

    // Câmera
    this.cameras.main.setBounds(
      0,
      0,
      worldWidth,
      worldHeight
    )

    this.cameras.main.startFollow(
      this.player,
      true,
      0.12,
      0.12
    )
    

// Minimapa
const minimap = this.cameras.add(
  0,
  12,
  160,
  120
)

minimap.setName('minimap')
minimap.setZoom(0.1)
minimap.setScroll(0, 0)
minimap.centerOn(worldWidth / 2, worldHeight / 2)
minimap.setBackgroundColor('#171c16')

// Marcador da posição do personagem
const playerMarker = this.add.circle(
  this.player.x,
  this.player.y,
  30,
  0xe9cf89
)

playerMarker.setStrokeStyle(8, 0x171c16)
playerMarker.setDepth(100)

// O marcador aparece somente no minimapa
this.cameras.main.ignore(playerMarker)

// Atualização do minimapa
const updateMinimap = () => {
  minimap.setPosition(
    Math.max(0, this.scale.width - 172),
    12
  )
}

const updateMarker = () => {
  playerMarker.setPosition(
    this.player.x,
    this.player.y
  )
}

updateMinimap()

this.scale.on('resize', updateMinimap)
this.events.on('update', updateMarker)

this.events.once('shutdown', () => {
  this.scale.off('resize', updateMinimap)
  this.events.off('update', updateMarker)
})


  }

  update() {
    if (!this.player || !this.cursors || !this.movementKeys) {
      return
    }

    const body = this.player.body as Phaser.Physics.Arcade.Body
    const speed = 180

    let horizontal = 0
    let vertical = 0

    if (this.cursors.left.isDown || this.movementKeys.A.isDown) {
      horizontal -= 1
    }

    if (this.cursors.right.isDown || this.movementKeys.D.isDown) {
      horizontal += 1
    }

    if (this.cursors.up.isDown || this.movementKeys.W.isDown) {
      vertical -= 1
    }

    if (this.cursors.down.isDown || this.movementKeys.S.isDown) {
      vertical += 1
    }

    const direction = new Phaser.Math.Vector2(
      horizontal,
      vertical
    )

    direction.normalize().scale(speed)

    body.setVelocity(direction.x, direction.y)
  }
}

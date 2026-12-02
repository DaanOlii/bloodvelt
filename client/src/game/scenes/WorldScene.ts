import Phaser from 'phaser'

export class WorldScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys
  private movementKeys?: Record<string, Phaser.Input.Keyboard.Key>

  private map!: Phaser.Tilemaps.Tilemap
  private ground!: Phaser.Tilemaps.TilemapLayer
  private water!: Phaser.Tilemaps.TilemapLayer
  private collision?: Phaser.Tilemaps.TilemapLayer

  private minimap!: Phaser.Cameras.Scene2D.Camera
  private hudCamera!: Phaser.Cameras.Scene2D.Camera

  private destination?: Phaser.Math.Vector2
  private destinationMarker!: Phaser.GameObjects.Arc

  private minimapBaseZoom = 1
  private minimapZoom = 25
  private zoomLabel!: Phaser.GameObjects.Text

  private originX = 0
  private originY = 0

  constructor() {
    super('WorldScene')
  }

  preload() {
        // Recursos gráficos ambientais
    const environmentPath =
      '/game/sprites/environment/'

    this.load.image('oak-adult', environmentPath + 'oak-adult.png')
    this.load.image('oak-young', environmentPath + 'oak-young.png')
    this.load.image('pine', environmentPath + 'pine.png')
    this.load.image('bush', environmentPath + 'bush.png')
    this.load.image('rock', environmentPath + 'rock.png')
    this.load.image('ground-plants', environmentPath + 'ground-plants.png')

    this.load.tilemapTiledJSON(
      'velturia',
      '/game/maps/velturia-iso.json'
    )

    this.load.image(
      'terrain',
      '/game/tilesets/bloodvelt-terrain-iso.png'
    )
  }

  create() {
    this.input.mouse?.disableContextMenu()
    this.destination = undefined
    this.minimapZoom = 25

    // Filtro de textura
    this.textures.get('terrain').setFilter(
      Phaser.Textures.FilterMode.NEAREST
    )

    this.map = this.make.tilemap({
      key: 'velturia'
    })

    const tileset = this.map.addTilesetImage(
      'bloodvelt-terrain-iso',
      'terrain'
    )

    if (!tileset) {
      throw new Error('Tileset não encontrado.')
    }

    const halfWidth = this.map.tileWidth / 2
    const halfHeight = this.map.tileHeight / 2

    this.originX =
      (this.map.height - 1) * halfWidth

    this.originY = 0

    const worldWidth =
      (this.map.width + this.map.height) * halfWidth

    const worldHeight =
      (this.map.width + this.map.height) * halfHeight

    // Fundo contínuo para reduzir emendas escuras
    const terrainBackground = this.add.graphics()

    terrainBackground.fillStyle(0x52653f, 1)

    terrainBackground.fillPoints([
      new Phaser.Math.Vector2(
        this.originX + halfWidth,
        0
      ),
      new Phaser.Math.Vector2(
        this.originX + halfWidth +
          this.map.width * halfWidth,
        this.map.width * halfHeight
      ),
      new Phaser.Math.Vector2(
        this.originX + halfWidth +
          (this.map.width - this.map.height) * halfWidth,
        worldHeight
      ),
      new Phaser.Math.Vector2(
        this.originX + halfWidth -
          this.map.height * halfWidth,
        this.map.height * halfHeight
      )
    ], true)

    terrainBackground.setDepth(-1)
    // Extensão ambiental do cenário
    const environmentKey = 'environment-grass'

    if (!this.textures.exists(environmentKey)) {
      const texture = this.textures.createCanvas(
        environmentKey,
        128,
        128
      )

      if (!texture) {
        throw new Error('Erro ao criar textura ambiental.')
      }

      const context = texture.getContext()

      const source = this.textures
        .get('terrain')
        .getSourceImage() as HTMLImageElement

      context.fillStyle = '#52653f'
      context.fillRect(0, 0, 128, 128)

      // Reaproveita a textura da grama
      for (let y = 0; y < 128; y += 32) {
        for (let x = 0; x < 128; x += 64) {
          context.drawImage(
            source,
            32, 16, 64, 32,
            x, y, 64, 32
          )
        }
      }

      texture.refresh()
    }

    const environment = this.add.tileSprite(
      worldWidth / 2,
      worldHeight / 2,
      worldWidth + 6000,
      worldHeight + 6000,
      environmentKey
    )

    environment.setTint(0xe0e5d7)
    environment.setDepth(-3)

    // Camadas do mapa
    const ground = this.map.createLayer(
      'Ground',
      tileset,
      this.originX,
      this.originY
    )

    const road = this.map.createLayer(
      'Road',
      tileset,
      this.originX,
      this.originY
    )

    const water = this.map.createLayer(
      'Water',
      tileset,
      this.originX,
      this.originY
    )

    const details = this.map.createLayer(
      'Details',
      tileset,
      this.originX,
      this.originY
    )

    const collision = this.map.createLayer(
      'Collision',
      tileset,
      this.originX,
      this.originY
    )

    if (
      !(ground instanceof Phaser.Tilemaps.TilemapLayer) ||
      !(water instanceof Phaser.Tilemaps.TilemapLayer)
    ) {
      throw new Error('Camadas obrigatórias não encontradas.')
    }

    this.ground = ground
    this.water = water

    this.collision =
      collision instanceof Phaser.Tilemaps.TilemapLayer
        ? collision
        : undefined

    ground.setDepth(0)
    road?.setDepth(1)
    water.setDepth(2)
    details?.setDepth(3)

    collision?.setVisible(false)

    // Personagem
    const spawn = this.tileCenter(24, 19)

    this.player = this.add.rectangle(
      spawn.x,
      spawn.y,
      24,
      34,
      0xb49a6c
    )

    this.player.setOrigin(0.5, 1)
    this.player.setStrokeStyle(2, 0xe1d0a7)
    this.player.setDepth(10)

    // Marcador de destino
    this.destinationMarker = this.add.circle(
      spawn.x,
      spawn.y,
      12,
      0xc7ad75,
      0.18
    )

    this.destinationMarker.setStrokeStyle(
      2,
      0xe9cf89,
      0.9
    )

    this.destinationMarker.setScale(1, 0.5)
    this.destinationMarker.setDepth(9)
    this.destinationMarker.setVisible(false)

    // Teclado
    if (this.input.keyboard) {
      this.cursors =
        this.input.keyboard.createCursorKeys()

      this.movementKeys =
        this.input.keyboard.addKeys('W,A,S,D,SHIFT') as
        Record<string, Phaser.Input.Keyboard.Key>
    }

    // Câmera principal
    const main = this.cameras.main

    main.setBackgroundColor('#161b15')

    

    main.setZoom(0.85)

    main.startFollow(
  this.player,
  true,
  0.12,
  0.12
)

    // Configuração visual do minimapa
    const miniX = 12
    const miniY = 12

    const miniW = 140
    const miniH = 105

    const barH = 24
    const barY = miniY + miniH - barH

    const buttonW = 32

    // Área exclusiva de renderização
    this.minimap = this.cameras.add(
      miniX + 1,
      miniY + 1,
      miniW - 2,
      miniH - barH - 1
    )

    this.minimap.setName('minimap')
    this.minimap.setBackgroundColor('#242c20')

    // Aproximação mínima
    this.minimapBaseZoom = Math.min(
      130 / worldWidth,
      95 / worldHeight
    ) * 3

    this.minimap.setZoom(
      this.minimapBaseZoom *
        (1 + this.minimapZoom / 100 * 2)
    )

    this.minimap.centerOn(
      this.player.x,
      this.player.y
    )

    // Indicador do jogador no minimapa
    const playerMarker = this.add.circle(
      spawn.x,
      spawn.y,
      65,
      0xe9cf89
    )

    playerMarker.setDepth(100)

    main.ignore(playerMarker)

    this.minimap.ignore([
      this.player,
      this.destinationMarker
    ])

    // Fundo exclusivo do minimapa
    const miniBackground = this.add.rectangle(
      worldWidth / 2,
      worldHeight / 2,
      worldWidth * 4,
      worldHeight * 4,
      0x242c20
    )

    miniBackground.setDepth(-4)

    main.ignore(miniBackground)

    // Câmera exclusiva da interface
    this.hudCamera = this.cameras.add(
      0,
      0,
      this.scale.width,
      this.scale.height
    )

    this.hudCamera.setName('hud')

    const worldObjects = [
      environment,
      terrainBackground,
      miniBackground,
      ground,
      road,
      water,
      details,
      collision,
      this.player,
      playerMarker,
      this.destinationMarker
    ]

    for (const object of worldObjects) {
      if (object) {
        this.hudCamera.ignore(object)
      }
    }

    // Moldura e barra única
    const frame = this.add.graphics()

    frame.fillStyle(0x22241e, 1)

    frame.fillRect(
      miniX,
      barY,
      miniW,
      barH
    )

    frame.lineStyle(1, 0x9a8766, 1)

    frame.strokeRect(
      miniX + 0.5,
      miniY + 0.5,
      miniW - 1,
      miniH - 1
    )

    frame.lineBetween(
      miniX,
      barY,
      miniX + miniW,
      barY
    )

    frame.lineStyle(1, 0x514737, 1)

    frame.lineBetween(
      miniX + buttonW,
      barY,
      miniX + buttonW,
      barY + barH
    )

    frame.lineBetween(
      miniX + miniW - buttonW,
      barY,
      miniX + miniW - buttonW,
      barY + barH
    )

    frame.setDepth(1000)

    const buttonStyle = {
      fontFamily: 'Arial',
      fontSize: '18px',
      color: '#e1d0a7'
    }

    const zoomOut = this.add.text(
      miniX + buttonW / 2,
      barY + barH / 2,
      '−',
      buttonStyle
    )

    zoomOut.setOrigin(0.5)
    zoomOut.setDepth(1001)

    const zoomIn = this.add.text(
      miniX + miniW - buttonW / 2,
      barY + barH / 2,
      '+',
      buttonStyle
    )

    zoomIn.setOrigin(0.5)
    zoomIn.setDepth(1001)

    this.zoomLabel = this.add.text(
      miniX + miniW / 2,
      barY + barH / 2,
      `${this.minimapZoom}%`,
      {
        fontFamily: 'Arial',
        fontSize: '12px',
        color: '#e1d0a7'
      }
    )

    this.zoomLabel.setOrigin(0.5)
    this.zoomLabel.setDepth(1001)

    const hudObjects = [
      frame,
      zoomOut,
      zoomIn,
      this.zoomLabel
    ]

    for (const object of hudObjects) {
      main.ignore(object)
      this.minimap.ignore(object)
    }

    // Região de interação do minimapa
    const overMinimap = (
      pointer: Phaser.Input.Pointer
    ) => {
      return (
        pointer.x >= miniX &&
        pointer.x <= miniX + miniW &&
        pointer.y >= miniY &&
        pointer.y <= miniY + miniH
      )
    }

    // Movimentação por clique
    const handlePointer = (
      pointer: Phaser.Input.Pointer
    ) => {
      if (pointer.button !== 0) return

      if (overMinimap(pointer)) {
        if (pointer.y >= barY) {
          if (
            pointer.x <= miniX + buttonW
          ) {
            this.changeMinimapZoom(-5)
          } else if (
            pointer.x >=
              miniX + miniW - buttonW
          ) {
            this.changeMinimapZoom(5)
          }
        }

        return
      }

      const point = main.getWorldPoint(
        pointer.x,
        pointer.y
      )

      if (!this.canMoveTo(point.x, point.y)) {
        this.clearDestination()
        return
      }

      this.destination =
        new Phaser.Math.Vector2(
          point.x,
          point.y
        )

      this.destinationMarker.setPosition(
        point.x,
        point.y
      )

      this.destinationMarker.setVisible(true)
    }

    // Zoom independente por scroll
    const handleWheel = (
      pointer: Phaser.Input.Pointer,
      _objects: Phaser.GameObjects.GameObject[],
      _deltaX: number,
      deltaY: number
    ) => {
      if (deltaY === 0) return

      pointer.event?.preventDefault()

      if (overMinimap(pointer)) {
        this.changeMinimapZoom(
          deltaY < 0 ? 5 : -5
        )

        return
      }

      const factor =
        deltaY < 0 ? 1.1 : 1 / 1.1

      main.setZoom(
        Phaser.Math.Clamp(
          main.zoom * factor,
          0.45,
          1.5
        )
      )
    }

    // Atualização do minimapa
    const updateMarker = () => {
      playerMarker.setPosition(
        this.player.x,
        this.player.y
      )

      playerMarker.setRadius(
        2 / this.minimap.zoom
      )

      this.minimap.centerOn(
        this.player.x,
        this.player.y
      )
    }

    const layoutMinimap = () => {
      this.hudCamera.setSize(
        this.scale.width,
        this.scale.height
      )
    }

    layoutMinimap()
    updateMarker()

    this.createEnvironment()

    this.input.on(
      'pointerdown',
      handlePointer
    )

    this.input.on(
      'wheel',
      handleWheel
    )

    this.scale.on(
      'resize',
      layoutMinimap
    )

    this.events.on(
      'postupdate',
      updateMarker
    )

    // Limpeza dos eventos
    this.events.once('shutdown', () => {
      this.input.off(
        'pointerdown',
        handlePointer
      )

      this.input.off(
        'wheel',
        handleWheel
      )

      this.scale.off(
        'resize',
        layoutMinimap
      )

      this.events.off(
        'postupdate',
        updateMarker
      )
    })
  }

  update(_time: number, delta: number) {
    if (!this.player) return

    let horizontal = 0
    let vertical = 0

    if (
      this.cursors?.left.isDown ||
      this.movementKeys?.A.isDown
    ) horizontal -= 1

    if (
      this.cursors?.right.isDown ||
      this.movementKeys?.D.isDown
    ) horizontal += 1

    if (
      this.cursors?.up.isDown ||
      this.movementKeys?.W.isDown
    ) vertical -= 1

    if (
      this.cursors?.down.isDown ||
      this.movementKeys?.S.isDown
    ) vertical += 1

    const isRunning =
  this.movementKeys?.SHIFT.isDown ?? false

const speed = isRunning ? 380 : 240

    const step =
      speed * Math.min(delta, 50) / 1000

    // Movimentação manual
    if (
      horizontal !== 0 ||
      vertical !== 0
    ) {
      this.clearDestination()

      const direction =
        new Phaser.Math.Vector2(
          horizontal,
          vertical
        ).normalize()

      this.movePlayer(
        direction.x * step,
        direction.y * step
      )

      return
    }

    // Movimentação automática
    if (this.destination) {
      const dx =
        this.destination.x - this.player.x

      const dy =
        this.destination.y - this.player.y

      const distance = Math.hypot(dx, dy)

      if (distance <= 1) {
        this.clearDestination()
        return
      }

      const movement = Math.min(
        step,
        distance
      )

      const previousX = this.player.x
      const previousY = this.player.y

      this.movePlayer(
        dx / distance * movement,
        dy / distance * movement
      )

      const moved = Math.hypot(
        this.player.x - previousX,
        this.player.y - previousY
      )

      if (
        moved < 0.01 ||
        Math.hypot(
          this.destination.x - this.player.x,
          this.destination.y - this.player.y
        ) <= 1
      ) {
        this.clearDestination()
      }
    }
  }

  // Centro do tile isométrico

    // Vegetação e elementos naturais
    // Vegetação e continuidade ambiental
  private createEnvironment() {
    const random = new Phaser.Math.RandomDataGenerator([
      'bloodvelt-environment-v2'
    ])

    const assets = [
      { key: 'oak-adult', height: 210, radius: 58 },
      { key: 'oak-young', height: 135, radius: 38 },
      { key: 'pine', height: 230, radius: 48 },
      { key: 'bush', height: 48, radius: 20 },
      { key: 'rock', height: 65, radius: 30 },
      { key: 'ground-plants', height: 30, radius: 12 }
    ]

    const roadLayer = this.map.getLayer('Road')

    const margin = 24

    const occupied: {
      x: number
      y: number
      radius: number
    }[] = []

    const roadCells = new Map<string, number>()

    const extendedRoads: {
      x: number
      y: number
    }[] = []

    // Identifica as saídas das estradas
    const extendRoad = (
      tileX: number,
      tileY: number,
      dx: number,
      dy: number
    ) => {
      const tile = roadLayer?.data[tileY]?.[tileX]

      if (!tile || tile.index < 0) return

      for (let step = 1; step <= margin; step++) {
        const x = tileX + dx * step
        const y = tileY + dy * step

        roadCells.set(`${x},${y}`, tile.index)
      }
    }

    for (let x = 0; x < this.map.width; x++) {
      extendRoad(x, 0, 0, -1)

      extendRoad(
        x,
        this.map.height - 1,
        0,
        1
      )
    }

    for (let y = 0; y < this.map.height; y++) {
      extendRoad(0, y, -1, 0)

      extendRoad(
        this.map.width - 1,
        y,
        1,
        0
      )
    }

    // Cria as extensões visuais das estradas
    for (const [cell, index] of roadCells) {
      const [tileX, tileY] =
        cell.split(',').map(Number)

      const position = this.tileCenter(tileX, tileY)

      const frame = `environment-road-${index}`

      const texture = this.textures.get('terrain')

      if (!texture.has(frame)) {
        const tileWidth = this.map.tileWidth
        const tileHeight = this.map.tileHeight

        const columns = Math.floor(
          texture.getSourceImage().width / tileWidth
        )

        const localIndex = index - 1

        texture.add(
          frame,
          0,
          (localIndex % columns) * tileWidth,
          Math.floor(localIndex / columns) * tileHeight,
          tileWidth,
          tileHeight
        )
      }

      const roadSprite = this.add.image(
        position.x,
        position.y,
        'terrain',
        frame
      )

      roadSprite.setDepth(-1.5)

      this.hudCamera.ignore(roadSprite)

      extendedRoads.push({
        x: position.x,
        y: position.y
      })
    }

    // Distribuição dos elementos naturais
    for (
      let tileY = -margin;
      tileY < this.map.height + margin;
      tileY++
    ) {
      for (
        let tileX = -margin;
        tileX < this.map.width + margin;
        tileX++
      ) {
        const insideMap =
          tileX >= 0 &&
          tileY >= 0 &&
          tileX < this.map.width &&
          tileY < this.map.height

        if (insideMap) continue

        if (roadCells.has(`${tileX},${tileY}`)) {
          continue
        }

        if (random.frac() > 0.48) continue

        const position = this.tileCenter(tileX, tileY)

        const asset = random.pick(assets)

        const x =
          position.x + random.between(-18, 18)

        const y =
          position.y + random.between(-8, 8)

        const variation =
          random.realInRange(0.85, 1.15)

        const radius = asset.radius * variation

        // Mantém as árvores afastadas das estradas
        const nearRoad = extendedRoads.some(road =>
          Math.hypot(
            (x - road.x) / 2,
            y - road.y
          ) < radius + 30
        )

        if (nearRoad) continue

        // Evita sobreposição excessiva dos objetos
        const overlapping = occupied.some(object =>
          Math.hypot(
            (x - object.x) / 2,
            y - object.y
          ) < radius + object.radius
        )

        if (overlapping) continue

        const sprite = this.add.image(
          x,
          y,
          asset.key
        )

        sprite.setOrigin(0.5, 1)

        sprite.setScale(
          asset.height / sprite.height * variation
        )

        sprite.setFlipX(random.frac() > 0.5)

        sprite.setTint(0xe0e5d7)

        sprite.setDepth(
          4 + (y + 100000) / 1000000
        )

        occupied.push({
          x,
          y,
          radius
        })

        this.hudCamera.ignore(sprite)
        this.minimap.ignore(sprite)
      }
    }
  }

  private tileCenter(
    tileX: number,
    tileY: number
  ): Phaser.Math.Vector2 {
    const hw = this.map.tileWidth / 2
    const hh = this.map.tileHeight / 2

    return new Phaser.Math.Vector2(
      this.originX +
        (tileX - tileY) * hw + hw,

      this.originY +
        (tileX + tileY) * hh + hh
    )
  }

  // Conversão de coordenadas
  private worldToGrid(
    x: number,
    y: number
  ) {
    const hw = this.map.tileWidth / 2
    const hh = this.map.tileHeight / 2

    const relativeX =
      x - this.originX - hw

    const relativeY =
      y - this.originY

    return {
      x: Math.floor(
        (relativeX / hw + relativeY / hh) / 2
      ),

      y: Math.floor(
        (relativeY / hh - relativeX / hw) / 2
      )
    }
  }

  // Verificação de terreno e obstáculos
  private isWalkable(
    x: number,
    y: number
  ): boolean {
    const tile = this.worldToGrid(x, y)

    if (
      tile.x < 0 ||
      tile.y < 0 ||
      tile.x >= this.map.width ||
      tile.y >= this.map.height
    ) {
      return false
    }

    const groundTile =
      this.ground.getTileAt(tile.x, tile.y)

    const waterTile =
      this.water.getTileAt(tile.x, tile.y)

    const blockedTile =
      this.collision?.getTileAt(tile.x, tile.y)

    if (
      !groundTile ||
      groundTile.index < 0
    ) {
      return false
    }

    if (
      waterTile &&
      waterTile.index >= 0
    ) {
      return false
    }

    if (
      blockedTile &&
      blockedTile.index >= 0
    ) {
      return false
    }

    return true
  }

  // Área de colisão nos pés
  private canMoveTo(
    x: number,
    y: number
  ): boolean {
    const radius = 5

    const points = [
      [0, 0],
      [-radius, 0],
      [radius, 0],
      [0, -radius],
      [0, radius],
      [-3, -3],
      [3, -3],
      [-3, 3],
      [3, 3]
    ]

    return points.every(([dx, dy]) =>
      this.isWalkable(x + dx, y + dy)
    )
  }

  // Movimentação com colisões
  private movePlayer(
    dx: number,
    dy: number
  ) {
    const parts = Math.max(
      1,
      Math.ceil(Math.hypot(dx, dy) / 3)
    )

    const stepX = dx / parts
    const stepY = dy / parts

    for (let i = 0; i < parts; i++) {
      const nextX =
        this.player.x + stepX

      const nextY =
        this.player.y + stepY

      if (
        this.canMoveTo(nextX, nextY)
      ) {
        this.player.setPosition(
          nextX,
          nextY
        )
      } else {
        if (
          this.canMoveTo(
            nextX,
            this.player.y
          )
        ) {
          this.player.x = nextX
        }

        if (
          this.canMoveTo(
            this.player.x,
            nextY
          )
        ) {
          this.player.y = nextY
        }
      }
    }
  }

  private clearDestination() {
    this.destination = undefined
    this.destinationMarker?.setVisible(false)
  }

  // Zoom do minimapa
  private changeMinimapZoom(
    amount: number
  ) {
    this.minimapZoom =
      Phaser.Math.Clamp(
        this.minimapZoom + amount,
        0,
        100
      )

    const zoomFactor =
      1 + (this.minimapZoom / 100) * 2

    this.minimap.setZoom(
      this.minimapBaseZoom * zoomFactor
    )

    this.zoomLabel.setText(
      `${this.minimapZoom}%`
    )
  }
}
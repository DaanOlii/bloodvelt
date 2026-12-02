import Phaser from 'phaser'

type WorldSector = {
  map: Phaser.Tilemaps.Tilemap
  gridX: number
  gridY: number
  ground: Phaser.Tilemaps.TilemapLayer
  water: Phaser.Tilemaps.TilemapLayer
  collision?: Phaser.Tilemaps.TilemapLayer
  layers: Phaser.GameObjects.GameObject[]
}

export class WorldScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys
  private movementKeys?: Record<string, Phaser.Input.Keyboard.Key>

  private map!: Phaser.Tilemaps.Tilemap
  private sectors: WorldSector[] = []
  private objectColliders = new Map<string, { x: number; y: number; rx: number; ry: number }[]>()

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

    this.load.tilemapTiledJSON(
      'forest-transition-01',
      '/game/maps/forest-transition-01.json'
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

    const halfWidth = this.map.tileWidth / 2
    const halfHeight = this.map.tileHeight / 2

    this.originX = (this.map.height - 1) * halfWidth
    this.originY = 0
    this.sectors = []

    // Coordenadas globais em tiles. Os dois setores são carregados
    // juntos neste primeiro teste; o streaming virá depois.
    const forest = this.make.tilemap({ key: 'forest-transition-01' })
    if (forest.tileWidth !== this.map.tileWidth ||
        forest.tileHeight !== this.map.tileHeight ||
        forest.width !== this.map.width ||
        forest.height !== this.map.height) {
      throw new Error('Dimensões incompatíveis entre os setores.')
    }
    const totalWidth = this.map.width + forest.width
    const worldWidth = (totalWidth + this.map.height) * halfWidth
    const worldHeight = (totalWidth + this.map.height) * halfHeight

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
          totalWidth * halfWidth,
        totalWidth * halfHeight
      ),
      new Phaser.Math.Vector2(
        this.originX + halfWidth +
          (totalWidth - this.map.height) * halfWidth,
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

    // Camadas dos setores, na mesma cena e sistema de coordenadas.
    this.sectors.push(this.createSector(this.map, 0, 0))
    this.sectors.push(this.createSector(forest, this.map.width, 0))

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
    this.player.setDepth(this.actorDepth(this.player.y))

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
    this.destinationMarker.setDepth(3.5)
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
      130 / ((this.map.width + this.map.height) * halfWidth),
      95 / ((this.map.width + this.map.height) * halfHeight)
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
      ...this.sectors.flatMap(sector => sector.layers),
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
      this.player.setDepth(this.actorDepth(this.player.y))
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

  private createSector(
    map: Phaser.Tilemaps.Tilemap,
    gridX: number,
    gridY: number
  ): WorldSector {
    const tileset = map.addTilesetImage('bloodvelt-terrain-iso', 'terrain')
    if (!tileset) throw new Error('Tileset não encontrado no setor.')

    const x = this.originX + (gridX - gridY) * map.tileWidth / 2
    const y = this.originY + (gridX + gridY) * map.tileHeight / 2
    const ground = map.createLayer('Ground', tileset, x, y)
    const road = map.createLayer('Road', tileset, x, y)
    const water = map.createLayer('Water', tileset, x, y)
    const details = map.createLayer('Details', tileset, x, y)
    const collision = map.createLayer('Collision', tileset, x, y)

    if (!(ground instanceof Phaser.Tilemaps.TilemapLayer) ||
        !(water instanceof Phaser.Tilemaps.TilemapLayer)) {
      throw new Error('Camadas obrigatórias não encontradas no setor.')
    }
    ground.setDepth(0)
    road?.setDepth(1)
    water.setDepth(2)
    details?.setDepth(3)
    collision?.setVisible(false)
    const layers: Phaser.GameObjects.GameObject[] = [ground, water]
    if (road) layers.push(road)
    if (details) layers.push(details)
    if (collision) layers.push(collision)
    return {
      map, gridX, gridY, ground, water, layers,
      collision: collision instanceof Phaser.Tilemaps.TilemapLayer
        ? collision : undefined
    }
  }

  private sectorAt(x: number, y: number): WorldSector | undefined {
    return this.sectors.find(sector =>
      x >= sector.gridX && y >= sector.gridY &&
      x < sector.gridX + sector.map.width &&
      y < sector.gridY + sector.map.height
    )
  }

  // Vegetação e continuidade ambiental
  private createEnvironment() {
    this.objectColliders.clear()
    const random = new Phaser.Math.RandomDataGenerator([
      'bloodvelt-environment-v2'
    ])

    const assets = [
      { key: 'oak-adult', height: 210, radius: 58, rx: 17, ry: 9 },
      { key: 'oak-young', height: 135, radius: 38, rx: 11, ry: 6 },
      { key: 'pine', height: 230, radius: 48, rx: 15, ry: 8 },
      { key: 'bush', height: 48, radius: 20, rx: 0, ry: 0 },
      { key: 'rock', height: 65, radius: 30, rx: 27, ry: 14 },
      { key: 'ground-plants', height: 30, radius: 12, rx: 0, ry: 0 }
    ]

    const margin = 24
    const occupied: { x: number; y: number; radius: number }[] = []
    const roadCells = new Map<string, number>()
    const extendedRoads: { x: number; y: number }[] = []

    // Registra estradas reais para manter a vegetação afastada.
    for (const sector of this.sectors) {
      const roadLayer = sector.map.getLayer('Road')
      const extendRoad = (tileX: number, tileY: number, dx: number, dy: number) => {
        const tile = roadLayer?.data[tileY]?.[tileX]
        if (!tile || tile.index < 0) return
        for (let step = 1; step <= margin; step++) {
          const x = sector.gridX + tileX + dx * step
          const y = sector.gridY + tileY + dy * step
          // Nunca sobrepor uma estrada decorativa a um setor real.
          if (this.sectorAt(x, y)) break
          roadCells.set(`${x},${y}`, tile.index)
        }
      }
      for (let y = 0; y < sector.map.height; y++) {
        for (let x = 0; x < sector.map.width; x++) {
          const tile = roadLayer?.data[y]?.[x]
          if (tile && tile.index >= 0) {
            extendedRoads.push(this.tileCenter(sector.gridX + x, sector.gridY + y))
          }
        }
        extendRoad(0, y, -1, 0)
        extendRoad(sector.map.width - 1, y, 1, 0)
      }
      for (let x = 0; x < sector.map.width; x++) {
        extendRoad(x, 0, 0, -1)
        extendRoad(x, sector.map.height - 1, 0, 1)
      }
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
        tileX < Math.max(...this.sectors.map(s => s.gridX + s.map.width)) + margin;
        tileX++
      ) {
        const insideMap =
          tileX >= 0 &&
          tileY >= 0 &&
          tileX < this.map.width &&
          tileY < this.map.height

        if (insideMap) continue

        const sector = this.sectorAt(tileX, tileY)
        if (sector) {
          const x = tileX - sector.gridX
          const y = tileY - sector.gridY
          const ground = sector.ground.getTileAt(x, y)
          const water = sector.water.getTileAt(x, y)
          const blocked = sector.collision?.getTileAt(x, y)
          if (!ground || ground.index < 0 ||
              (water && water.index >= 0) ||
              (blocked && blocked.index >= 0)) continue
        }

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

        sprite.setDepth(this.actorDepth(y))

        // Colisão apenas na base física, não na copa.
        if (sector && asset.rx > 0) {
          const footY = y - asset.ry * variation * 0.5
          const collider = { x, y: footY, rx: asset.rx * variation, ry: asset.ry * variation }
          const key = `${Math.floor(x / 128)},${Math.floor(footY / 128)}`
          const bucket = this.objectColliders.get(key) ?? []
          bucket.push(collider)
          this.objectColliders.set(key, bucket)
        }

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

  // Mesma ordenação de profundidade para personagens e cenário.
  private actorDepth(y: number): number {
    return 4 + (y + 100000) / 1000000
  }

  private hitsObject(x: number, y: number): boolean {
    const bx = Math.floor(x / 128)
    const by = Math.floor(y / 128)
    for (let iy = by - 1; iy <= by + 1; iy++) {
      for (let ix = bx - 1; ix <= bx + 1; ix++) {
        const bucket = this.objectColliders.get(`${ix},${iy}`)
        if (!bucket) continue
        for (const object of bucket) {
          if (((x - object.x) / object.rx) ** 2 +
              ((y - object.y) / object.ry) ** 2 < 1) return true
        }
      }
    }
    return false
  }

  // Verificação de terreno e obstáculos
  private isWalkable(
    x: number,
    y: number
  ): boolean {
    const tile = this.worldToGrid(x, y)

    const sector = this.sectorAt(tile.x, tile.y)
    if (!sector) return false

    const localX = tile.x - sector.gridX
    const localY = tile.y - sector.gridY
    const groundTile = sector.ground.getTileAt(localX, localY)
    const waterTile = sector.water.getTileAt(localX, localY)
    const blockedTile = sector.collision?.getTileAt(localX, localY)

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
      this.isWalkable(x + dx, y + dy) && !this.hitsObject(x + dx, y + dy)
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
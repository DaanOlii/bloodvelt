import { attachLogic, tickLogic, hasInteraction, interactLogic, forgetTarget } from '../rpg/veltLogic/local'
import type { Target } from '../rpg/veltLogic/engine'
import { tileCenterWorld, worldToTile, orbitProjection, WORLD_GROUND_RATIO, WORLD_ELEVATION_DEG, type IsoGeometry } from '../isoProjection'
import { normalizeAngle, relativeAzimuth, rotatedBounds, insideFootprint, footprintCells, groundYawFor } from '../environmentGeometry'
import { WorldCamera } from '../worldCamera'
import { World3D, wantsWorld3D, type ActorInstance, type ModelInstance } from '../world3D'
import { chooseWorldOrbitPose, worldAngleDistance, type WorldOrbitPose } from '../worldOrbitPose'
import { baseMapObjects, baseMapKeys } from '../testBaseMap'
import { CharacterShadows } from '../characterShadows'
import { readShadowQuality, shadowQualityEvent, type ShadowQuality } from '../shadowSettings'
import { angularLOD, type AngularLOD } from '../veltLOD'
import { buildChunks, locateChunk, classifyChunks, type ChunkSnapshot, type ChunkSector } from '../worldChunks'
import { detailSource, ContinuousTerrain, type TerrainBrush } from '../continuousTerrain'
import { ambientPilot, ambientCatalog, ambientVisual, ambientVisualUrl } from '../ambientPilot'
import { ambientMultidirectionalFor, ambientMultidirectionalTextureEntries, ambientResidentRing, resolveAmbientMultidirectionalView, type AmbientMultidirectionalView } from '../ambientMultidirectionalPilot'
import { setPlayerAppearance } from '../playerAppearance'
import { rangerClips, rangerKey, rangerUrl, allRangerClips, rangerV3Name } from '../rangerCatalog'
import { publishWorldLocation, resetWorldLocation } from '../rpg/worldLocation'
import { publishPlayerStatus, resetPlayerStatus } from '../playerStatus'
import { bodyPresets, heightPresets, normalizeAppearance, type NpcAppearance } from '../NpcAppearance'
import seatsittransitionnortheast from '../../assets/entities/player/animations/human_sit_transition_northeast.png'
import seatsitnortheast from '../../assets/entities/player/animations/human_sit_northeast.png'
import seatsittransitionsoutheast from '../../assets/entities/player/animations/human_sit_transition_southeast.png'
import seatsitsoutheast from '../../assets/entities/player/animations/human_sit_southeast.png'
import seatsittransitionsouth from '../../assets/entities/player/animations/human_sit_transition_south.png'
import seatsitsouth from '../../assets/entities/player/animations/human_sit_south.png'
import seatsittransitionnorth from '../../assets/entities/player/animations/human_sit_transition_north.png'
import seatsitnorth from '../../assets/entities/player/animations/human_sit_north.png'
import humancrouchidlenortheast from '../../assets/entities/player/animations/human_crouch_idle_northeast.png'
import humancrouchwalknortheast from '../../assets/entities/player/animations/human_crouch_walk_northeast.png'
import humancrouchrunnortheast from '../../assets/entities/player/animations/human_crouch_run_northeast.png'
import humancrouchidlesoutheast from '../../assets/entities/player/animations/human_crouch_idle_southeast.png'
import humancrouchwalksoutheast from '../../assets/entities/player/animations/human_crouch_walk_southeast.png'
import humancrouchrunsoutheast from '../../assets/entities/player/animations/human_crouch_run_southeast.png'
import humancrouchidlenorth from '../../assets/entities/player/animations/human_crouch_idle_north.png'
import humancrouchwalknorth from '../../assets/entities/player/animations/human_crouch_walk_north.png'
import humancrouchrunnorth from '../../assets/entities/player/animations/human_crouch_run_north.png'
import humancrouchidlesouth from '../../assets/entities/player/animations/human_crouch_idle_south.png'
import humancrouchwalksouth from '../../assets/entities/player/animations/human_crouch_walk_south.png'
import humancrouchrunsouth from '../../assets/entities/player/animations/human_crouch_run_south.png'
import runsoutheast from '../../assets/entities/player/animations/human_run_southeast.png'
import runsouth from '../../assets/entities/player/animations/human_run_south.png'
import runnortheast from '../../assets/entities/player/animations/human_run_northeast.png'
import runnorth from '../../assets/entities/player/animations/human_run_north.png'
import Phaser from 'phaser'
import idlenorth from '../../assets/entities/player/animations/human_idle_north.png'
import idlenortheast from '../../assets/entities/player/animations/human_idle_northeast.png'
import idlesouth from '../../assets/entities/player/animations/human_idle_south.png'
import idlesoutheast from '../../assets/entities/player/animations/human_idle_southeast.png'
import walknorth from '../../assets/entities/player/animations/human_walk_north.png'
import walknortheast from '../../assets/entities/player/animations/human_walk_northeast.png'
import walksouth from '../../assets/entities/player/animations/human_walk_south.png'
import walksoutheast from '../../assets/entities/player/animations/human_walk_southeast.png'
import humanWalk from '../../assets/entities/player/animations/human_walk_east.png'
import humanRun from '../../assets/entities/player/animations/human_run_east.png'
import humanIdle from '../../assets/entities/player/animations/human_idle_east.png'
import humanCrouchWalk from '../../assets/entities/player/animations/human_crouch_walk_east.png'
import humanCrouchIdle from '../../assets/entities/player/animations/human_crouch_idle_east.png'
import humanCrouchRun from '../../assets/entities/player/animations/human_crouch_run_east.png'
import humanSitTransition from '../../assets/entities/player/animations/human_sit_transition_east.png'
import humanSit from '../../assets/entities/player/animations/human_sit_east.png'
import jumpNorth from '../../assets/entities/player/animations/human_jump_north.png'
import jumpSouth from '../../assets/entities/player/animations/human_jump_south.png'
import jumpNortheast from '../../assets/entities/player/animations/human_jump_northeast.png'
import jumpSoutheast from '../../assets/entities/player/animations/human_jump_southeast.png'
import humanJump from '../../assets/entities/player/animations/human_jump_east.png'
import playerBase from '../../assets/entities/player/player_base.png'
import playerMounted from '../../assets/entities/player/player_mounted.png'
import horseMount from '../../assets/entities/mounts/horse_mount.png'

type WorldSector = {
  map: Phaser.Tilemaps.Tilemap
  gridX: number
  gridY: number
  ground: Phaser.Tilemaps.TilemapLayer
  water: Phaser.Tilemaps.TilemapLayer
  collision?: Phaser.Tilemaps.TilemapLayer
  layers: Phaser.GameObjects.GameObject[]
}

const ORBIT_PROXY_SUFFIX = '-bvproxy'
const ORBIT_PROXY_SIDE = 128
const orbitProxyKey = (key: string) => key + ORBIT_PROXY_SUFFIX
// The Phaser texture manager can outlive a scene, so retain scale metadata for
// its proxy keys until eviction. Never modify the published PNGs.
const orbitProxyScales = new Map<string, number>()

const originalEnvironmentAssets = [
      { key: 'oak-adult', height: 210, radius: 58, rx: 24, ry: 14, foot: 0.88 },
      { key: 'oak-young', height: 135, radius: 38, rx: 14, ry: 9, foot: 0.82 },
      { key: 'pine', height: 230, radius: 48, rx: 18, ry: 12, foot: 0.91 },
      { key: 'bush', height: 60, radius: 24, rx: 0, ry: 0, foot: 0.77 },
      { key: 'rock', height: 95, radius: 38, rx: 32, ry: 19, foot: 0.72 },
      { key: 'rock-large', height: 160, radius: 65, rx: 54, ry: 31, foot: 0.77 },
      { key: 'fallen-log', height: 85, radius: 55, rx: 43, ry: 16, foot: 0.64 },
      { key: 'ground-plants', height: 40, radius: 14, rx: 0, ry: 0, foot: 0.73 }
    ]
const environmentAssets = [...originalEnvironmentAssets, ...ambientCatalog]
type EnvironmentAsset = typeof environmentAssets[number]
type EnvironmentCollider = { x: number; y: number; rx: number; ry: number; jumpable: boolean; yaw: number; ratio: number; cells: string[] }
type EnvironmentObject = {
  id: number
  asset: EnvironmentAsset
  x: number
  y: number
  variation: number
  flip: boolean
  yaw: number
  sprites: Phaser.GameObjects.Image[]
  grounding: Phaser.GameObjects.Image[]
  logicOpen?: boolean
  collider?: EnvironmentCollider
  angularLOD?: AngularLOD
  chunkState?: 'active' | 'prepare' | 'distant'
  renderAngle?: number
  renderFoot?: number
  renderTextureKey?: string
}

export class WorldScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Image
  private worldCamera?: WorldCamera
  private world3D?: World3D
  private world3DStarted = false
  private player3DMode = 'idle'
  private player3DYaw: number | undefined
  private readonly npcRenderedDirections = new Map<number, number>()
  private npcs = new Map<number, Phaser.GameObjects.Image>()
  private nextNpcId = 1
  private readonly npcStorageKey = 'bloodvelt:world:base-map:npcs:v1'
  private npcStorageDirty = false
  private placementModel: string | null = null
  private placementDirection = 0
  private placementGhost?: Phaser.GameObjects.Image
  private editorSpeed = 1
  private editorNavAt = 0
  private teleportEnabled = false
  private teleportGhost?: Phaser.GameObjects.Image
  private targetObjectId: number | null = null
  private targetNpcId: number | null = null
  private targetRing?: Phaser.GameObjects.Ellipse
  private npcEditorEnabled = false
private selectedNpcId: number | null = null
private movingNpc?: { id: number; direction: number; ghost: Phaser.GameObjects.Image }
private npcModels = new Map<number, string>()
private playerModel = 'ranger'
  private v3PreviewGeneration = 0
  private lastEnvironmentViewAngle = Number.NaN
  private readonly ambientPending = new Set<string>()
  private readonly ambientRequests = new Map<string, { image: HTMLImageElement; started: number }>()
  private readonly ambientResident = new Set<string>()
  private readonly ambientWanted = new Set<string>()
  private ambientOrbitVelocity = 0
  private lastOrbitIntent = Number.NaN
  private lastOrbitIntentAt = -Infinity
  private lastOrbitMotionAt = -Infinity
  private lastAmbientCacheSweepAt = -Infinity
  private ambientCacheBytes = 0
  private ambientCacheFloor = 0
  private orbitWarmUntil = 0
  private orbitWarmRemaining = 0
  private orbitWarmLabel?: HTMLDivElement
  private lastAmbientWarmAt = -Infinity
  private readonly ambientUploadQueue = new Map<string, HTMLImageElement>()
  private readonly ambientLastUsed = new Map<string, number>()
  private ambientGeneration = 0
  private ambientLastUploadAt = -Infinity
  private forceAngularDetail = true
  private orbitPose: WorldOrbitPose = { angle: 0, requestedPose: 0, count: 0, missing: 0 }
  private angularPanel?: HTMLDivElement
  private angularStats?: HTMLPreElement
  private angularFrameTimes: number[] = []
  private angularLastFrame = 0
  private angularLastReport = 0
  private readonly ambientFailed = new Set<string>()
  private ambientRefreshNeeded = true
  private ambientPrefetchCursor = 0
  private readonly orbitRequired = new Set<string>()
  private orbitWaiting = false
  private lastOrbitRefreshX = Number.NaN
  private lastOrbitRefreshY = Number.NaN
  private lastOrbitRefreshZoom = Number.NaN
  private lastAmbientRefreshAt = -Infinity
  private v3Preview?: { actor: Phaser.GameObjects.Image; clip: (typeof allRangerClips)[number]; started: number; speed: number; loop: boolean }
  private rangerRequested = new Set<string>()
private rangerPrepared = new Set<string>()
private cameraFollowMs = 110
private npcDirections = new Map<number, number>()
private npcAppearances = new Map<number, NpcAppearance>()
private npcSelection?: Phaser.GameObjects.Ellipse
private npcWheelTime = -Infinity
  private walkDistance = 0
  private walkIdleMs = 0
  private jumpMs = -1
  private previousSpeed = 0
  private previousDX = 0
  private previousDY = 0
  private vault?: { x: number; y: number; dx: number; dy: number }
  private jumpKey?: Phaser.Input.Keyboard.Key
  private playerShadow!: Phaser.GameObjects.Ellipse
  private animationMode = ''
  private facingLeft = false
  private facingDirection: 'east' | 'north' | 'northeast' | 'south' | 'southeast' = 'east'
  private directionFlip = false
  private seatDirection: typeof this.facingDirection = 'east'
  private seatFlip = false
  private isMounted = false
  private isCrouched = false
  private crouchPhase = 0
  private crouchTransition: 'down' | 'up' | undefined
  private isSeated = false
  private seatedMs = 0
  private seatPhase = 0
  private seatTransition: 'down' | 'up' | undefined
  private contextMenu?: HTMLDivElement
  private stamina = 100
  private exhausted = false
  private movementMode: 'idle' | 'walk' | 'run' | 'crouch' | 'crouch-run' | 'mount' = 'idle'
  private crouchKey?: Phaser.Input.Keyboard.Key
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys
  private movementKeys?: Record<string, Phaser.Input.Keyboard.Key>

  private continuousTerrain?: ContinuousTerrain
  private terrainBrush?: TerrainBrush
  private terrainCursor?: Phaser.GameObjects.Graphics
  private terrainLastPoint?: { x: number; y: number }
  private terrainPainting = false
  private map!: Phaser.Tilemaps.Tilemap
  private sectors: WorldSector[] = []
  private objectColliders = new Map<string, EnvironmentCollider[]>()

  private environmentObjects = new Map<number, EnvironmentObject>()
  private environmentShadowQuality: ShadowQuality = 'high'
  private nextEnvironmentId = 1
  // 52.4A: snapshot independente; o cenário anterior permanece intacto.
  private readonly environmentStorageKey = 'bloodvelt:world:base-map:environment:v1'

  private readEnvironmentSnapshot() {
    return localStorage.getItem(this.environmentStorageKey)
  }
  private readonly playerStorageKey = 'bloodvelt:world:base-map:player:v1'
  private playerSaveAt = 0
  private lastPlayerSave = ''
  private stablePlayer?: { x: number; y: number; direction: string; flip: boolean; stamina: number; exhausted: boolean; mounted: boolean }
  private persistenceReady = false
  private movingObject?: EnvironmentObject
  private selectedObjectId: number | null = null
  private objectSelection?: Phaser.GameObjects.Ellipse
  private objectFlip = false
  private objectYaw = 0

  private minimap!: Phaser.Cameras.Scene2D.Camera
  private hudCamera!: Phaser.Cameras.Scene2D.Camera

  private destination?: Phaser.Math.Vector2
  private destinationRun = false
  private lastGroundClickAt?: number
  private readonly runClickInterval = 300
  private destinationMarker!: Phaser.GameObjects.Arc

  private minimapBaseZoom = 1
  private minimapZoom = 0
  private zoomLabel!: Phaser.GameObjects.Text

  private originX = 0
  private originY = 0

  constructor() {
    super('WorldScene')
  }

  preload() {
    for (const [direction,file] of Object.entries(rangerClips[0].directions)) this.load.image(rangerKey('Idle_Loop',direction),rangerUrl(file))
    // Only the three gameplay bindings, not the universal animation catalog.
    // Eight complete directional sheets per clip avoid angular streaming on orbit.
    for (const name of ['Idle_Loop', 'Walk_Loop', 'Sprint_Loop']) {
      const clip = allRangerClips.find(c => c.name === (import.meta.env.DEV ? rangerV3Name(name) : name))
      if (!clip) continue
      for (const [direction, file] of Object.entries(clip.directions)) {
        const key = rangerKey(clip.name, direction)
        if (clip.name === 'Idle_Loop') continue
        if (!this.textures.exists(key)) this.load.image(key, rangerUrl(file))
      }
    }
    for (const clip of rangerClips.filter(c => c.name.startsWith('Ground_Sit_'))) {
      for (const [direction, file] of Object.entries(clip.directions)) this.load.image(rangerKey(clip.name, direction), rangerUrl(file))
    }

    this.load.image('human-crouch-idle-northeast', humancrouchidlenortheast)
    this.load.image('human-crouch-walk-northeast', humancrouchwalknortheast)
    this.load.image('human-crouch-run-northeast', humancrouchrunnortheast)
    this.load.image('human-crouch-idle-southeast', humancrouchidlesoutheast)
    this.load.image('human-crouch-walk-southeast', humancrouchwalksoutheast)
    this.load.image('human-crouch-run-southeast', humancrouchrunsoutheast)
    this.load.image('human-crouch-idle-north', humancrouchidlenorth)
    this.load.image('human-crouch-walk-north', humancrouchwalknorth)
    this.load.image('human-crouch-run-north', humancrouchrunnorth)
    this.load.image('human-crouch-idle-south', humancrouchidlesouth)
    this.load.image('human-crouch-walk-south', humancrouchwalksouth)
    this.load.image('human-crouch-run-south', humancrouchrunsouth)
    this.load.image('human-run-southeast', runsoutheast)
    this.load.image('human-run-south', runsouth)
    this.load.image('human-run-northeast', runnortheast)
    this.load.image('human-run-north', runnorth)
    this.load.image('human-idle-north', idlenorth)
    this.load.image('human-idle-northeast', idlenortheast)
    this.load.image('human-idle-south', idlesouth)
    this.load.image('human-idle-southeast', idlesoutheast)
    this.load.image('human-walk-north', walknorth)
    this.load.image('human-walk-northeast', walknortheast)
    this.load.image('human-walk-south', walksouth)
    this.load.image('human-walk-southeast', walksoutheast)
    this.load.image('human-walk', humanWalk)
    this.load.image('human-run', humanRun)
    this.load.image('human-idle', humanIdle)
    this.load.image('human-crouch-walk', humanCrouchWalk)
    this.load.image('human-crouch-idle', humanCrouchIdle)
    this.load.image('human-crouch-run', humanCrouchRun)
    this.load.image('human-sit-northeast', seatsitnortheast)
    this.load.image('human-sit-transition-northeast', seatsittransitionnortheast)
    this.load.image('human-sit-southeast', seatsitsoutheast)
    this.load.image('human-sit-transition-southeast', seatsittransitionsoutheast)
    this.load.image('human-sit-north', seatsitnorth)
    this.load.image('human-sit-transition-north', seatsittransitionnorth)
    this.load.image('human-sit-south', seatsitsouth)
    this.load.image('human-sit-transition-south', seatsittransitionsouth)
    this.load.image('human-sit', humanSit)
    this.load.image('human-sit-transition', humanSitTransition)
    this.load.image('human-jump', humanJump)
    this.load.image('human-jump-north', jumpNorth)
    this.load.image('human-jump-south', jumpSouth)
    this.load.image('human-jump-northeast', jumpNortheast)
    this.load.image('human-jump-southeast', jumpSoutheast)
    this.load.image('player-base-source', playerBase)
    this.load.image('player-mounted-source', playerMounted)
    this.load.image('horse-mount-source', horseMount)
        // Recursos gráficos ambientais
    const environmentPath =
      '/game/sprites/environment/'

    this.load.image('oak-adult', environmentPath + 'oak-adult.png')
    this.load.image('oak-young', environmentPath + 'oak-young.png')
    this.load.image('pine', environmentPath + 'pine.png')
    this.load.image('bush', environmentPath + 'bush.png')
    this.load.image('rock', environmentPath + 'rock.png')
    this.load.image('rock-large', environmentPath + 'rock-large.png')
    this.load.image('fallen-log', environmentPath + 'fallen-log.png')
    this.load.image('ground-plants', environmentPath + 'ground-plants.png')
    for (const asset of ambientPilot) this.load.image(asset.key, asset.url)
    // Pré-carrega apenas a paleta da floresta e os modelos do cenário salvo.
    for (const asset of ambientCatalog) if (baseMapKeys.has(asset.key) && !ambientPilot.some(p => p.key === asset.key)) this.load.image(asset.key, asset.url)
    try {
      const saved = JSON.parse(this.readEnvironmentSnapshot() ?? 'null')
      const keys = new Set<string>(Array.isArray(saved?.objects) ? saved.objects.map((o: {model: string}) => o.model) : [])
      for (const asset of ambientCatalog) if (keys.has(asset.key) && !baseMapKeys.has(asset.key) && !ambientPilot.some(p=>p.key===asset.key)) this.load.image(asset.key, asset.url)
    } catch { /* restoreEnvironment handles invalid data */ }
    // Only the 19 models in the experimental map get a complete 32-view ring.
    // Do not preload the full catalog or duplicate the old 32-view textures.
    this.ambientResident.clear()
    const entries = new Map(ambientMultidirectionalTextureEntries().map(entry => [entry.key, entry.url]))
    if (!wantsWorld3D()) for (const key of baseMapKeys) for (const view of ambientResidentRing(key)) {
      this.ambientResident.add(view.key)
      entries.set(view.key, view.url)
    }
    for (const [key, url] of entries) if (!this.textures.exists(key)) this.load.image(key, url)

    this.load.tilemapTiledJSON(
      'velturia',
      '/game/maps/base-map-01.json'
    )


    this.load.image('continuous-grass', '/game/tilesets/bloodvelt-terrain-grass-continuous-v6.png')
    this.load.image('continuous-dirt', '/game/tilesets/bloodvelt-terrain-dirt-continuous-v3.png')
    this.load.image('terrain-hd', '/game/tilesets/bloodvelt-terrain-stylized-v4-hd.png')

    this.load.image(
      'terrain',
      '/game/tilesets/bloodvelt-terrain-stylized-v1-iso.png'
    )
  }

  create() {
    setPlayerAppearance(this.playerModel === 'ranger' ? 'ranger' : 'human')
    resetPlayerStatus()
    resetWorldLocation()
    this.input.mouse?.disableContextMenu()
    this.persistenceReady = false
    this.stablePlayer = undefined
    this.lastPlayerSave = ''
    this.playerSaveAt = 0
    this.destination = undefined
    this.destinationRun = false
    this.lastGroundClickAt = undefined
    this.minimapZoom = 0
    this.isMounted = false
    this.isCrouched = false
    this.crouchPhase = 0
    this.crouchTransition = undefined
    this.isSeated = false
    this.seatPhase = 0
    this.seatTransition = undefined

    this.stamina = 100
    this.exhausted = false
    this.movementMode = 'idle'
    this.crouchKey = undefined
    this.walkDistance = 0
    this.walkIdleMs = 100
    this.facingLeft = false
    this.player3DMode = 'idle'; this.player3DYaw=undefined
    this.facingDirection = 'east'
    this.directionFlip = false
    this.lastEnvironmentViewAngle = Number.NaN
    this.orbitPose = { angle: 0, requestedPose: 0, count: 0, missing: 0 }
    this.ambientRefreshNeeded = true
    this.ambientPrefetchCursor = 0
    this.orbitRequired.clear()
    this.orbitWaiting = false
    this.lastOrbitRefreshX = Number.NaN
    this.lastOrbitRefreshY = Number.NaN
    this.lastOrbitRefreshZoom = Number.NaN
    this.lastAmbientRefreshAt = -Infinity
    this.ambientGeneration++
    this.cancelAmbientRequests()
    this.ambientWanted.clear()
    this.ambientOrbitVelocity = 0
    this.lastOrbitIntent = Number.NaN
    this.lastOrbitIntentAt = -Infinity
    this.lastOrbitMotionAt = -Infinity
    this.lastAmbientCacheSweepAt = -Infinity
    this.ambientCacheBytes = 0
    this.ambientCacheFloor = 0
    this.orbitWarmUntil = 0
    this.orbitWarmRemaining = 0
    this.lastAmbientWarmAt = -Infinity
    this.ambientUploadQueue.clear()
    this.ambientLastUsed.clear()
    this.ambientFailed.clear()
    this.ambientLastUploadAt = -Infinity
    this.seatDirection = 'east'
    this.seatFlip = false
    this.jumpMs = -1
    this.previousSpeed = 0
    this.previousDX = 0
    this.previousDY = 0
    this.vault = undefined
    this.animationMode = ''
    this.prepareHumanFrames()
    this.prepareActorTexture('player-base-source', 'player-base')
    this.prepareActorTexture('player-mounted-source', 'player-mounted')
    this.prepareActorTexture('horse-mount-source', 'horse-mount')

    // Filtro de textura
    this.textures.get('terrain').setFilter(
      Phaser.Textures.FilterMode.LINEAR
    )

    this.prepareHDTerrain()

    this.map = this.make.tilemap({
      key: 'velturia'
    })

    const halfWidth = this.map.tileWidth / 2
    const halfHeight = this.map.tileHeight / 2

    this.originX = (this.map.height - 1) * halfWidth
    this.originY = 0
    this.sectors = []

    const totalWidth = this.map.width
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
    const environmentKey = 'continuous-grass'

    const environment = this.add.tileSprite(
      worldWidth / 2,
      worldHeight / 2,
      worldWidth + 6000,
      worldHeight + 6000,
      environmentKey
    )

    // Alinha a repetição do fundo decorativo ao mundo.
    environment.tilePositionX = worldWidth / 2 - (worldWidth + 6000) / 2
    environment.tilePositionY = worldHeight / 2 - (worldHeight + 6000) / 2
    environment.setDepth(-3)

    // Camadas dos setores, na mesma cena e sistema de coordenadas.
    this.sectors.push(this.createSector(this.map, 0, 0))

    // Personagem
    // Ponto inicial oficial: cruzamento de Veltúria (52.4H).
    // A posição de jogadores existentes continua sendo restaurada normalmente.
    const spawn = this.tileCenter(16, 16)

    this.playerShadow = this.add.ellipse(spawn.x, spawn.y, 22, 9, 0x15160e, 0.32)
    this.playerShadow.setDepth(3.4)
    this.player = this.add.image(spawn.x, spawn.y, 'player-base')
    this.applyPlayerAppearance()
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
      this.crouchKey = this.input.keyboard.addKey('C')
      this.jumpKey = this.input.keyboard.addKey('SPACE')
    }

    // Câmera principal
    const main = this.cameras.main

    main.setBackgroundColor('#161b15')

    

    main.setZoom(1.53)

    main.startFollow(
  this.player,
  true,
  0.15,
  0.15
)

    // Configuração visual do minimapa
    const miniX = 12
    const miniY = 38
    const miniW = 106
    const miniH = 106
    const buttonW = 18
    const zoomX = miniX + miniW + 10
    const zoomY = miniY + miniH / 2 - 11.5
    const zoomInY = zoomY
    const zoomOutY = zoomY + 23

    // Viewport normal: evita o filtro de máscara que ocultava o mapa.
    this.minimap = this.cameras.add(miniX, miniY, miniW, miniH)
    this.minimap.setName('minimap')
    this.minimap.visible = false
    this.minimap.setBackgroundColor('#242c20')

    // Aproximação mínima
    this.minimapBaseZoom = Math.min(
      130 / ((this.map.width + this.map.height) * halfWidth),
      95 / ((this.map.width + this.map.height) * halfHeight)
    ) * 3 * (miniW / 120)

    this.minimap.setZoom(
      this.minimapBaseZoom *
        (1.6 + this.minimapZoom / 100 * 1.4)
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
      this.playerShadow,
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
    this.hudCamera.ignore(this.playerShadow)
    const characterShadows = new CharacterShadows(this, image => { this.hudCamera.ignore(image); this.minimap.ignore(image) })
    let shadowQuality: ShadowQuality = readShadowQuality()
    this.environmentShadowQuality = shadowQuality
    const changeShadowQuality = (event: Event) => {
      const value = (event as CustomEvent<unknown>).detail
      if (value === 'off' || value === 'low' || value === 'medium' || value === 'high') {
        shadowQuality = value
        this.environmentShadowQuality = value
        for (const object of this.environmentObjects.values()) this.updateEnvironmentGrounding(object)
      }
    }
    const refreshCharacterShadows = () => {
      const order = ['east','southeast','south','southwest','west','northwest','north','northeast']
      const seated = this.isSeated || !!this.seatTransition
      const facing = seated ? this.seatDirection : this.facingDirection
      const flip = seated ? this.seatFlip : this.directionFlip
      const canonical = flip ? ({east:'west',northeast:'northwest',southeast:'southwest'} as Record<string,string>)[facing] ?? facing : facing
      const headings = new Map<Phaser.GameObjects.Image, string>()
      if (!this.v3Preview) headings.set(this.player, canonical)
      for (const [id, npc] of this.npcs) headings.set(npc, order[this.npcDirections.get(id) ?? 0] ?? 'east')
      characterShadows.update(this.v3Preview?.actor ?? this.player, this.playerShadow, this.npcs.values(), shadowQuality, headings,
        actor => this.worldCamera?.orbitIntersects(actor, 260, this.worldCamera.viewAngle) ?? true)
    }
    window.addEventListener(shadowQualityEvent, changeShadowQuality)
    this.events.once('shutdown', () => {
      window.removeEventListener(shadowQualityEvent, changeShadowQuality)
      this.events.off('postupdate', refreshCharacterShadows)
      characterShadows.destroy()
    })


    // HUD será publicado somente após a restauração do jogador.

    // O mapa lógico continua no minimapa; a câmera principal usa arte HD.
    for (const sector of this.sectors) {
      main.ignore(sector.layers)
      this.renderHDSector(sector)
    }

    this.renderTerrainBorders()
    const terrainCells: { x: number; y: number; road: boolean; sector: number }[] = []
    for (const [sectorIndex, sector] of this.sectors.entries()) {
      for (let y = 0; y < sector.map.height; y++) for (let x = 0; x < sector.map.width; x++) {
        const ground = sector.map.getLayer('Ground')?.data[y]?.[x]?.index ?? -1
        const road = sector.map.getLayer('Road')?.data[y]?.[x]?.index ?? -1
        if (ground < 1 || (ground > 4 && !(road >= 5 && road <= 12))) continue
        const center = this.tileCenter(sector.gridX + x, sector.gridY + y)
        terrainCells.push({ x: center.x, y: center.y, road: road >= 5 && road <= 12, sector: sectorIndex })
      }
    }
    this.continuousTerrain = new ContinuousTerrain(this, terrainCells, this.map.tileWidth, this.map.tileHeight, image => { this.hudCamera.ignore(image); this.minimap.ignore(image) })
    this.terrainCursor = this.add.graphics().setDepth(100).setVisible(false)
    this.hudCamera.ignore(this.terrainCursor); this.minimap.ignore(this.terrainCursor)
    const refreshTerrain = () => {
      this.continuousTerrain?.update(this.worldCamera?.sweepBounds ?? main.worldView)
    }
    this.events.on('postupdate', refreshTerrain)
    // Chunks lógicos independentes das páginas gráficas de 512 px.
    const chunkSectors: ChunkSector[] = this.sectors.map((sector, i) => ({id: `base-map-${i}`,x:sector.gridX,y:sector.gridY,width:sector.map.width,height:sector.map.height}))
    const logicalChunks = buildChunks(chunkSectors)
    let activeRadius = 1, prepareRadius = 2, showChunks = false, lastReport = -Infinity
    const chunkOverlay = this.add.graphics().setDepth(99).setVisible(false)
    this.hudCamera.ignore(chunkOverlay); this.minimap.ignore(chunkOverlay)
    const commandChunks = (event: Event) => {
      if (!import.meta.env.DEV) return
      const d = (event as CustomEvent<{overlay?:boolean;activeRadius?:number;prepareRadius?:number}>).detail
      if (!d) return
      if (typeof d.overlay==='boolean') showChunks=d.overlay
      if (Number.isInteger(d.activeRadius)) activeRadius=Math.max(1,Math.min(3,d.activeRadius!))
      if (Number.isInteger(d.prepareRadius)) prepareRadius=Math.max(2,Math.min(4,d.prepareRadius!))
      prepareRadius=Math.max(activeRadius,prepareRadius); lastReport=-Infinity
    }
    const refreshChunks = () => {
      const grid = this.worldToGrid(this.player.x,this.player.y)
      const current = locateChunk(logicalChunks,grid.x,grid.y)
      classifyChunks(logicalChunks,current,activeRadius,prepareRadius)
      // Culling conservador: mantém colisões, IDs, texturas e seleção intactos.
      const view=this.worldCamera?.sweepBounds ?? main.worldView
      let visibleObjects=0
      for(const object of this.environmentObjects.values()) {
        const g=this.worldToGrid(object.x,object.y), c=locateChunk(logicalChunks,g.x,g.y)
        const chunkState = c?.state ?? 'active'
        if (object.chunkState !== chunkState) { object.chunkState = chunkState; this.ambientRefreshNeeded = true }
        let visible=this.npcEditorEnabled || !c || c.state!=='distant'
        if(!visible) visible=object.sprites.some(sprite=>{const b=sprite.getBounds();return b.right>=view.x-256 && b.x<=view.right+256 && b.bottom>=view.y-256 && b.y<=view.bottom+256})
        if (object.logicOpen) visible=false
        for(const sprite of object.sprites) if(sprite.visible!==visible) { sprite.setVisible(visible); if (visible) this.ambientRefreshNeeded = true }
        for (const shadow of object.grounding) shadow.setVisible(visible && this.environmentShadowQuality !== 'off')
        if(visible) visibleObjects++
      }
      chunkOverlay.setVisible(import.meta.env.DEV && showChunks)
      if(this.time.now-lastReport<250) return
      lastReport=this.time.now
      if(import.meta.env.DEV && showChunks){
        chunkOverlay.clear()
        const hw=this.map.tileWidth/2, hh=this.map.tileHeight/2
        const point=(x:number,y:number)=>new Phaser.Math.Vector2(this.originX+(x-y)*hw+hw,this.originY+(x+y)*hh)
        for(const c of logicalChunks){
          const corners=[point(c.x,c.y),point(c.x+c.width,c.y),point(c.x+c.width,c.y+c.height),point(c.x,c.y+c.height)]
          chunkOverlay.lineStyle(2/main.zoom,c.id===current?.id?0xffe39b:c.state==='active'?0x79d78b:c.state==='prepare'?0xe0b865:0x9a9a9a,0.85)
          chunkOverlay.strokePoints(corners,true)
        }
      }
      if(import.meta.env.DEV){const snapshot:ChunkSnapshot={sectors:chunkSectors,chunks:logicalChunks.map(c=>({...c})),current:current?.id??null,activeRadius,prepareRadius,overlay:showChunks,fps:Math.round(this.game.loop.actualFps),objects:this.environmentObjects.size,visibleObjects};window.dispatchEvent(new CustomEvent('bloodvelt:chunk-state',{detail:snapshot}))}
    }
    window.addEventListener('bloodvelt:chunk-command',commandChunks)
    this.events.on('postupdate',refreshChunks)
    this.events.once('shutdown',()=>{window.removeEventListener('bloodvelt:chunk-command',commandChunks);this.events.off('postupdate',refreshChunks);chunkOverlay.destroy()})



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

    // Mapa lógico pré-renderizado em Canvas 2D: recorte circular real, sem
    // pintar os cantos do cenário principal nem usar máscaras de câmera.
    const atlas = document.createElement('canvas')
    const rasterScale = 0.25
    atlas.width = Math.ceil(worldWidth * rasterScale)
    atlas.height = Math.ceil(worldHeight * rasterScale)
    const atlasCtx = atlas.getContext('2d')!
    const terrainSource = this.textures.get('terrain-hd').getSourceImage() as HTMLImageElement
    atlasCtx.scale(rasterScale, rasterScale)
    for (const name of ['Ground', 'Road', 'Water', 'Details']) {
      for (const sector of this.sectors) {
        const layer = sector.map.getLayer(name)
        if (!layer) continue
        for (let y = 0; y < sector.map.height; y++) {
          for (let x = 0; x < sector.map.width; x++) {
            const tile = layer.data[y]?.[x]
            if (!tile || tile.index < 1 || tile.index > 16) continue
            const center = this.tileCenter(sector.gridX + x, sector.gridY + y)
            const index = this.forestTerrainFrame(name, tile.index, sector.gridX + x, sector.gridY + y) - 1
            const w = sector.map.tileWidth, h = sector.map.tileHeight
            atlasCtx.save()
            atlasCtx.translate(center.x, center.y)
            atlasCtx.rotate(tile.rotation || 0)
            atlasCtx.scale(tile.flipX ? -1 : 1, tile.flipY ? -1 : 1)
            atlasCtx.globalAlpha = tile.alpha
            atlasCtx.drawImage(terrainSource, (index % 4) * 512, Math.floor(index / 4) * 256, 512, 256, -w / 2, -h / 2, w, h)
            atlasCtx.restore()
          }
        }
      }
    }
    const miniSurface = document.createElement('canvas')
    miniSurface.className = 'bv-minimap-surface'
    miniSurface.width = miniW * 2
    miniSurface.height = miniH * 2
    Object.assign(miniSurface.style, { position: 'absolute', left: `${miniX}px`, top: `${miniY}px`, width: `${miniW}px`, height: `${miniH}px`, borderRadius: '50%', pointerEvents: 'none' })
    miniSurface.setAttribute('aria-hidden', 'true')
    this.game.canvas.parentElement?.appendChild(miniSurface)
    const miniCtx = miniSurface.getContext('2d')!
    let lastMiniX = NaN, lastMiniY = NaN, lastMiniZoom = NaN, lastMiniDraw = -Infinity, lastMiniAngle = NaN
    const drawMinimap = (angle = this.worldCamera?.viewAngle ?? 0) => {
      const zoom = this.minimap.zoom
      if (lastMiniX === this.player.x && lastMiniY === this.player.y && lastMiniZoom === zoom && lastMiniAngle === angle) return
      if (lastMiniZoom === zoom && this.time.now - lastMiniDraw < 33) return
      lastMiniDraw = this.time.now
      lastMiniX = this.player.x; lastMiniY = this.player.y; lastMiniZoom = zoom; lastMiniAngle = angle
      const size = miniSurface.width, radius = size / 2
      miniCtx.clearRect(0, 0, size, size)
      miniCtx.save()
      miniCtx.beginPath(); miniCtx.arc(radius, radius, radius - 1, 0, Math.PI * 2); miniCtx.clip()
      miniCtx.fillStyle = '#242c20'; miniCtx.fillRect(0, 0, size, size)
      const scale = zoom * 2 / rasterScale
      // Renderiza somente o recorte visível do atlas, inclusive nas bordas do mundo.
      const m = orbitProjection(angle, this.isoGeometry())
      miniCtx.save()
      miniCtx.translate(radius,radius)
      miniCtx.scale(scale,scale)
      miniCtx.transform(m.a,m.b,m.c,m.d,0,0)
      miniCtx.translate(-this.player.x*rasterScale,-this.player.y*rasterScale)
      const cx=this.player.x*rasterScale, cy=this.player.y*rasterScale
      const rx=(Math.abs(m.inverse.a)+Math.abs(m.inverse.c))*radius/scale+2
      const ry=(Math.abs(m.inverse.b)+Math.abs(m.inverse.d))*radius/scale+2
      const sx=Math.max(0,Math.floor(cx-rx)), sy=Math.max(0,Math.floor(cy-ry))
      const sw=Math.min(atlas.width,Math.ceil(cx+rx))-sx, sh=Math.min(atlas.height,Math.ceil(cy+ry))-sy
      if (sw>0&&sh>0) miniCtx.drawImage(atlas,sx,sy,sw,sh,sx,sy,sw,sh)
      miniCtx.restore()
      // Silhueta humana dourada com contorno, em escala de tela (independente do zoom).
      miniCtx.save(); miniCtx.translate(radius, radius)
      miniCtx.strokeStyle = '#252417'; miniCtx.fillStyle = '#f0d794'; miniCtx.lineWidth = 2.5
      miniCtx.beginPath(); miniCtx.arc(0,-7,3.3,0,Math.PI*2); miniCtx.fill(); miniCtx.stroke()
      miniCtx.beginPath(); miniCtx.moveTo(-3.8,-2.5); miniCtx.lineTo(-7,4); miniCtx.lineTo(-4.4,5.5); miniCtx.lineTo(-2.7,2.5); miniCtx.lineTo(-2.8,10); miniCtx.lineTo(-0.5,10); miniCtx.lineTo(0,4.5); miniCtx.lineTo(0.5,10); miniCtx.lineTo(2.8,10); miniCtx.lineTo(2.7,2.5); miniCtx.lineTo(4.4,5.5); miniCtx.lineTo(7,4); miniCtx.lineTo(3.8,-2.5); miniCtx.closePath(); miniCtx.stroke(); miniCtx.fill(); miniCtx.restore()
      miniCtx.restore()
      miniCtx.strokeStyle = '#9a8766'; miniCtx.lineWidth = 1.5
      miniCtx.beginPath(); miniCtx.arc(radius, radius, radius - 1, 0, Math.PI * 2); miniCtx.stroke()
    }
    const frame = this.add.graphics()
    frame.fillStyle(0x181b17, 0.48)
    for (const y of [zoomInY, zoomOutY]) frame.fillRoundedRect(zoomX-buttonW/2,y-buttonW/2,buttonW,buttonW,3)
    frame.setDepth(1000)
    const buttonStyle = { fontFamily: 'Arial', fontSize: '13px', color: '#e1d0a7' }
    const zoomOut = this.add.text(zoomX,zoomOutY,'−',buttonStyle).setOrigin(0.5).setDepth(1001)
    const zoomIn = this.add.text(zoomX,zoomInY,'+',buttonStyle).setOrigin(0.5).setDepth(1001)
    this.zoomLabel = this.add.text(zoomX,zoomOutY+17,`${this.minimapZoom}%`,{fontFamily:'Arial',fontSize:'9px',color:'#e1d0a7',backgroundColor:'#181b1755'}).setOrigin(0.5).setDepth(1001)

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
        pointer.x <= zoomX + buttonW / 2 &&
        pointer.y >= miniY &&
        pointer.y <= miniY + miniH
      )
    }

    // Two consecutive clicks on the same editor entity, not a ground-run double click.
    let editorClick: { key: string; at: number; x: number; y: number } | undefined
    const confirmEditorClick = (key: string, pointer: Phaser.Input.Pointer) => {
      const at = performance.now()
      const confirmed = editorClick?.key === key && at - editorClick.at <= 400 &&
        Math.hypot(pointer.x - editorClick.x, pointer.y - editorClick.y) <= 12
      editorClick = confirmed ? undefined : { key, at, x: pointer.x, y: pointer.y }
      return confirmed
    }
    // Movimentação por clique
    const handlePointer = (
      pointer: Phaser.Input.Pointer
    ) => {
      if (this.terrainBrush && !overMinimap(pointer)) {
        editorClick = undefined
        if (pointer.button === 0) { this.terrainPainting = true; this.terrainLastPoint = undefined; this.paintTerrainPointer(pointer) }
        else if (pointer.button === 2) this.stopTerrainBrush()
        return
      }
      // Apenas cliques válidos no terreno participam da sequência de corrida.
      const previousGroundClickAt = this.lastGroundClickAt
      this.lastGroundClickAt = undefined
      if (pointer.button === 2) {
        editorClick = undefined
        if (this.npcEditorEnabled && this.teleportEnabled) {
          if (!overMinimap(pointer)) {
            const point = this.screenToWorld(pointer.x, pointer.y)
            this.teleportPlayer(point.x, point.y)
          }
          return
        }
        if (this.npcEditorEnabled && (
          this.selectedObjectId !== null ||
          this.selectedNpcId !== null ||
          this.targetObjectId !== null ||
          this.targetNpcId !== null ||
          !!this.movingObject ||
          !!this.movingNpc
        )) {
          this.closeContextMenu()
          this.cancelObjectMove()
          this.cancelNpcMove()
          this.selectNpc(null)
          this.selectEnvironmentObject(null)
          this.setTargetNpc(null)
          return
        }
        if (!overMinimap(pointer)) this.openContextMenu(pointer, this.screenToWorld(pointer.x, pointer.y))
        return
      }
      this.closeContextMenu()
      if (pointer.button !== 0) return

      if (overMinimap(pointer)) {
        editorClick = undefined
        if (Math.abs(pointer.x-zoomX)<=buttonW/2) {
          if (Math.abs(pointer.y-zoomInY)<=buttonW/2) this.changeMinimapZoom(5)
          else if (Math.abs(pointer.y-zoomOutY)<=buttonW/2) this.changeMinimapZoom(-5)
        }

        return
      }

      const point = this.screenToWorld(pointer.x, pointer.y)

      if (this.placementModel && this.npcEditorEnabled) {
        editorClick = undefined
        if (!['human','ranger'].includes(this.placementModel)) {
          const asset = environmentAssets.find(item => item.key === this.placementModel)
          if (asset && this.textures.exists(this.environmentVisual(asset).key) && this.canPlaceObject(asset, point.x, point.y, 1, undefined, this.objectYaw)) {
            this.spawnEnvironmentObject(asset, point.x, point.y, 1, this.objectFlip, undefined, this.objectYaw)
            this.saveEnvironment()
          }
          this.updatePlacementGhost(pointer)
          return
        }
        const id = this.addNpc(point.x, point.y, this.placementDirection, this.placementModel)
        if (id !== null) this.selectNpc(null)
        this.updatePlacementGhost(pointer)
        window.dispatchEvent(new CustomEvent('bloodvelt:npc-added', { detail: { id } }))
        return
      }
      if (this.npcEditorEnabled && this.movingNpc) {
        editorClick = undefined
        this.confirmNpcMove(point.x, point.y)
        this.updateNpcMoveGhost(pointer)
        return
      }
      if (this.npcEditorEnabled && this.movingObject) {
        editorClick = undefined
        const object = this.movingObject
        if (this.canPlaceObject(object.asset, point.x, point.y, object.variation, object.id, this.objectYaw)) {
          this.detachEnvironmentCollider(object)
          object.x = point.x
          object.y = point.y
          object.flip = this.objectFlip
          object.yaw = this.objectYaw
          object.renderAngle = undefined
          this.ambientRefreshNeeded = true
          this.positionEnvironmentObject(object)
          this.attachEnvironmentCollider(object)
          this.saveEnvironment()
          this.cancelObjectMove()
          this.selectEnvironmentObject(object.id)
        }
        this.updatePlacementGhost(pointer)
        return
      }
      const npcId = this.findNpcAt(point.x, point.y)
      if (this.npcEditorEnabled) {
        if (npcId !== null) {
          if (!confirmEditorClick(`npc:${npcId}`, pointer)) return
          this.setTargetNpc(npcId)
          this.selectEnvironmentObject(null)
          this.selectNpc(npcId)
          if (this.teleportEnabled) this.setEditorTeleport(false)
          this.beginNpcMove(npcId)
          this.updateNpcMoveGhost(pointer)
          this.clearDestination()
          return
        }
        const object = this.findEnvironmentObject(point.x, point.y)
        if (object) {
          if (!confirmEditorClick(`object:${object.id}`, pointer)) return
          this.selectNpc(null)
          if (this.teleportEnabled) this.setEditorTeleport(false)
          this.beginObjectMove(object)
          this.updatePlacementGhost(pointer)
          this.clearDestination()
          return
        }
        this.selectNpc(null)
        this.selectEnvironmentObject(null)
      } else if (npcId !== null) {
        editorClick = undefined
        this.setTargetNpc(npcId)
        this.clearDestination()
        return
      }
      editorClick = undefined
      this.setTargetNpc(null)
      this.selectEnvironmentObject(null)
      window.dispatchEvent(new Event('bloodvelt:map-move-request'))

      if (!this.canMoveTo(point.x, point.y)) {
        this.clearDestination()
        return
      }

      this.standFromSeat()
      const now = performance.now()
      this.destinationRun = previousGroundClickAt !== undefined &&
        now - previousGroundClickAt <= this.runClickInterval &&
        (this.isMounted || !this.exhausted)
      this.lastGroundClickAt = now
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

    const movePlacement = (pointer: Phaser.Input.Pointer) => {
      if (this.terrainBrush) {
        if (overMinimap(pointer)) { this.terrainCursor?.setVisible(false); this.terrainLastPoint = undefined; return }
        this.paintTerrainPointer(pointer); return
      }
      this.updatePlacementGhost(pointer)
      this.updateNpcMoveGhost(pointer)
      this.updateTeleportGhost(pointer)
    }
    const hidePlacement = () => {
      this.terrainCursor?.setVisible(false); this.finishTerrainStroke()
      this.placementGhost?.setVisible(false)
      this.movingNpc?.ghost.setVisible(false)
      this.teleportGhost?.setVisible(false)
    }
    this.input.on('pointermove', movePlacement)
    this.input.on('gameout', hidePlacement)
    const finishStroke = () => this.finishTerrainStroke()
    const terrainCommand = (event: Event) => this.setTerrainBrush((event as CustomEvent<TerrainBrush | null>).detail)
    this.input.on('pointerup', finishStroke)
    window.addEventListener('pointerup', finishStroke)
    window.addEventListener('blur', finishStroke)
    window.addEventListener('pagehide', finishStroke)
    window.addEventListener('bloodvelt:terrain-brush', terrainCommand)

    // Zoom independente por scroll
    const handleEditorWheel = (pointer: {x: number; y: number}, deltaY: number): boolean => {
      if (deltaY === 0) return false


if (this.npcEditorEnabled && (this.movingObject || (this.placementModel && !['human','ranger'].includes(this.placementModel)))) {
  const now = performance.now()
  if (now - this.npcWheelTime >= 100) {
    const asset = this.movingObject?.asset ?? environmentAssets.find(item => item.key === this.placementModel)
    const count = asset ? (this.world3D?.available(this.environmentVisual(asset).key) ? 72 : ambientMultidirectionalFor(this.environmentVisual(asset).key)?.views.length ?? 0) : 0
    if (count > 1) this.objectYaw = normalizeAngle(this.objectYaw + (deltaY < 0 ? 1 : -1) * 360 / count)
    else this.objectFlip = !this.objectFlip
    this.ambientRefreshNeeded = true
    this.updatePlacementGhost(pointer)
    this.npcWheelTime = now
  }
  return true
}
if (this.npcEditorEnabled && this.placementModel) {
  const now = performance.now()
  if (now - this.npcWheelTime >= 100) {
    this.placementDirection = (this.placementDirection + (deltaY < 0 ? 1 : -1) + 8) % 8
    this.updatePlacementGhost(pointer)
    this.npcWheelTime = now
  }
  return true
}
if (this.npcEditorEnabled && this.movingNpc) {
  const now = performance.now()
  if (now - this.npcWheelTime >= 100) {
    this.movingNpc.direction = (this.movingNpc.direction + (deltaY < 0 ? 1 : -1) + 8) % 8
    this.updateNpcMoveGhost(pointer)
    this.npcWheelTime = now
  }
  return true
}
if (
  this.npcEditorEnabled &&
  this.selectedNpcId !== null
) {
  const now = performance.now()

  if (now - this.npcWheelTime >= 100) {
    this.rotateSelectedNpc(deltaY < 0 ? 1 : -1)
    this.npcWheelTime = now
  }

  return true
}


      return false
    }

    // Atualização do minimapa
    let locationPublishedAt = -Infinity, lastNpcCameraAngle = NaN, lastNpcIdleTick = -1
    const updateMarker = () => {
      const angle = this.worldCamera?.viewAngle ?? 0
      if (angle !== lastNpcCameraAngle) {
        lastNpcCameraAngle = angle
        for (const id of this.npcs.keys()) {
          const canonical = this.npcDirections.get(id) ?? 0
          const visual = this.worldCamera?.directionIndex(canonical, this.npcRenderedDirections.get(id)) ?? canonical
          if (this.npcRenderedDirections.get(id) !== visual) this.applyNpcDirection(id, canonical)
        }
        const pointer = this.input.activePointer
        this.updatePlacementGhost(pointer)
        this.updateNpcMoveGhost(pointer)
        this.updateTeleportGhost(pointer)
      }
      const idleTick = Math.floor(this.time.now * 12 / 1000)
      if (idleTick !== lastNpcIdleTick) {
        lastNpcIdleTick = idleTick
        for (const id of this.npcs.keys()) this.applyNpcDirection(id, this.npcDirections.get(id) ?? 0)
      }
      const cameraBlend = this.cameraFollowMs === 0 ? 1 : 1 - Math.exp(-Math.max(0, Math.min(this.game.loop.delta, 100)) / this.cameraFollowMs)
      main.setLerp(cameraBlend, cameraBlend)
      if (this.time.now - locationPublishedAt >= 250) {
        locationPublishedAt = this.time.now
        publishWorldLocation(this.player.x, this.player.y)
      }
      if (this.persistenceReady) {
        this.capturePlayer()
        if (this.time.now >= this.playerSaveAt) {
          this.playerSaveAt = this.time.now + 2000
          this.savePlayer()
        }
      }
      if (this.npcEditorEnabled && this.time.now >= this.editorNavAt) {
        this.editorNavAt = this.time.now + 150
        this.publishEditorNav()
      }
      this.updateTargetRing()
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
      drawMinimap()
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
    this.restoreNpcs()
    this.restorePlayer(spawn.x, spawn.y)
    this.persistenceReady = true
    this.capturePlayer()
    main.centerOn(this.player.x, this.player.y)
    // Monta o terreno definitivo antes do primeiro quadro da câmera.
    const initialWidth = main.width / main.zoom
    const initialHeight = main.height / main.zoom
    this.continuousTerrain.update(new Phaser.Geom.Rectangle(
      this.player.x - initialWidth / 2, this.player.y - initialHeight / 2,
      initialWidth, initialHeight
    ), Infinity)
    updateMarker()
    this.drawStamina()
    if (wantsWorld3D()) {
      try { this.world3D = new World3D(this); this.hudCamera.ignore(this.world3D.layer); this.minimap.ignore(this.world3D.layer) }
      catch (error) { console.warn('Bloodvelt F28 indisponivel; use modo 2D',error) }
    }
    this.worldCamera = new WorldCamera({
      scene: this,
      geometry: () => this.isoGeometry(),
      pivot: () => ({ x: this.player.x, y: this.player.y }),
      canRotate: () => !this.terrainPainting && this.orbitWarmUntil === 0,
      prepareOrbit: (angle, previous) => this.prepareEnvironmentOrbit(angle, previous),
      composite: (children, camera) => {
        const world=this.world3D, orbit=this.worldCamera
        if (!world || !orbit) return {hidden:new Set()}
        const pivot={x:this.player.x,y:this.player.y}
        const center=orbit.screenToWorld(camera.x+camera.width/2,camera.y+camera.height/2)
        const ratio=this.isoGeometry().halfHeight/this.isoGeometry().halfWidth
        const modelScale=(asset:EnvironmentAsset,variation:number)=>{const v=this.environmentVisual(asset);return variation*v.height/((ambientMultidirectionalFor(v.key)?.originalHeight ?? (v.height/0.4))*0.4)}
        const objects:ModelInstance[]=[...this.environmentObjects.values()].map(o=>({id:o.id,key:this.environmentVisual(o.asset).key,x:o.x,y:o.y,yaw:o.yaw,flip:o.flip,variation:modelScale(o.asset,o.variation),sprites:o.sprites,moving:this.movingObject===o,canopy:o.grounding[1]}))
        const ghost=this.placementGhost, asset=this.movingObject?.asset??environmentAssets.find(o=>o.key===this.placementModel)
        if(ghost?.visible&&asset) objects.push({id:-1,key:this.environmentVisual(asset).key,x:ghost.x,y:ghost.y,yaw:this.objectYaw,flip:this.objectFlip,variation:modelScale(asset,this.movingObject?.variation??1),sprites:[ghost],moving:false,ghost:true})
        const actors:ActorInstance[]=[]
        const yaw=(index:number)=>Math.atan2(Math.cos(index*Math.PI/4),Math.sin(index*Math.PI/4)/ratio)
        const directions=['east','southeast','south','southwest','west','northwest','north','northeast']
        if(this.playerModel==='ranger'&&!this.isMounted&&!this.v3Preview&&!this.isSeated&&!this.seatTransition&&!this.isCrouched&&this.jumpMs<0){
          const heading=this.directionFlip?({east:'west',northeast:'northwest',southeast:'southwest'} as Record<string,string>)[this.facingDirection]??this.facingDirection:this.facingDirection
          const canonical=yaw(Math.max(0,directions.indexOf(heading)))
          actors.push({sprite:this.player,yaw:this.player3DYaw??canonical,mode:this.player3DMode,body:1,height:1,shadow:characterShadows.imageFor(this.player)})
        }
        for(const [id,sprite] of this.npcs) if(this.npcModels.get(id)==='ranger'){
          const appearance=normalizeAppearance(this.npcAppearances.get(id))
          actors.push({sprite,yaw:yaw(this.npcDirections.get(id)??0),mode:'idle',body:bodyPresets[appearance.body],height:heightPresets[appearance.height],shadow:characterShadows.imageFor(sprite)})
        }
        const hidden=world.draw(children,camera,objects,orbit.viewAngle,pivot,ratio,center,actors)
        return {hidden,layer:world.layer}
      },
      canWalk: () => !this.placementModel && !this.terrainBrush && !this.movingObject && !this.movingNpc && !this.teleportEnabled && !this.v3Preview,
      onWalkStart: () => { this.closeContextMenu(); this.clearDestination(); this.standFromSeat() },
      onRotateStart: () => this.closeContextMenu(),
      onContextClick: (x, y) => {
        if (this.npcEditorEnabled && (this.selectedObjectId !== null || this.selectedNpcId !== null || this.targetObjectId !== null || this.targetNpcId !== null)) {
          this.closeContextMenu()
          this.cancelObjectMove()
          this.cancelNpcMove()
          this.selectNpc(null)
          this.selectEnvironmentObject(null)
          this.setTargetNpc(null)
          return
        }
        this.openContextMenu({ x, y }, this.screenToWorld(x, y))
      },
      onEditorWheel: (deltaY, point) => handleEditorWheel(point, deltaY),
      onMinimapWheel: amount => this.changeMinimapZoom(amount),
      zoomLimits: () => this.npcEditorEnabled ? [0.25, 3] : [0.91, 1.53],
    })
    // Prepare the starting pose and its neighbours, not the whole library.
    // A bounded wait protects camera input without blocking movement or the UI.
    this.orbitWarmUntil = performance.now() + 4000
    const warmLabel = document.createElement('div')
    warmLabel.textContent = 'Preparando rotacao do cenario...'
    warmLabel.style.cssText = 'position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:9999;pointer-events:none;background:#151918e8;color:#eee;border:1px solid #777;border-radius:6px;padding:8px 12px;font:13px sans-serif'
    warmLabel.setAttribute('role', 'status')
    document.body.appendChild(warmLabel)
    this.orbitWarmLabel = warmLabel
    this.installAngularDiagnostics()
    this.events.once('shutdown', () => {
      this.world3D?.destroy(); this.world3D=undefined; this.world3DStarted=false
      this.worldCamera = undefined
      this.orbitWarmLabel?.remove()
      this.orbitWarmLabel = undefined
      this.orbitWarmUntil = 0
      this.npcRenderedDirections.clear()
      this.ambientGeneration++
      this.cancelAmbientRequests()
      this.ambientWanted.clear()
      this.ambientUploadQueue.clear()
      this.ambientLastUsed.clear()
    })
    const choosePlacement = (event: Event) => {
      const model = (event as CustomEvent<string | null>).detail
      this.setPlacementModel(model)
    }
    const changeAppearance = (event: Event) => {
      if (!this.npcEditorEnabled) return
      const { id, appearance } = (event as CustomEvent<{ id: number; appearance: NpcAppearance }>).detail
      if (id !== this.selectedNpcId || !this.npcs.has(id)) return
      this.npcAppearances.set(id, normalizeAppearance(appearance))
      this.applyNpcDirection(id, this.npcDirections.get(id) ?? 0)
      this.npcStorageDirty = true
      this.saveNpcs()
      this.publishNpcState()
    }
    const changePlayerStamina = (event: Event) => {
      const value = (event as CustomEvent<number>).detail
      if (!import.meta.env.DEV || !this.npcEditorEnabled || !this.persistenceReady || !Number.isFinite(value)) return
      this.stamina = Phaser.Math.Clamp(value, 0, 100)
      if (this.stamina <= 0) { this.exhausted = true; this.destinationRun = false }
      else if (this.stamina >= 10) this.exhausted = false
      this.drawStamina()
      this.savePlayer()
    }
    const changeModel = (event: Event) => {
      const model = (event as CustomEvent<string>).detail
      if (!this.npcEditorEnabled || model !== 'ranger' || this.isMounted) return
      this.isSeated = false
      this.seatTransition = undefined
      this.seatPhase = 0

      this.stopV3Preview()
      this.playerModel = model
      setPlayerAppearance(model === 'ranger' ? 'ranger' : 'human')
      this.showHumanFrame('idle',0)
      window.dispatchEvent(new CustomEvent('bloodvelt:player-model-state',{detail:model}))
    }
    const previewV3 = (event: Event) => this.startV3Preview((event as CustomEvent).detail)
    const stopPreviewV3 = () => this.stopV3Preview()
    window.addEventListener('bloodvelt:v3-preview', previewV3)
    window.addEventListener('bloodvelt:v3-preview-stop', stopPreviewV3)
    const toggleMount = () => this.togglePlayerMount()
    window.addEventListener('bloodvelt:toggle-mount', toggleMount)
    window.addEventListener('bloodvelt:player-model',changeModel)
    window.addEventListener('bloodvelt:editor-player-stamina', changePlayerStamina)
    const changeSpeed = (event: Event) => {
      const speed = (event as CustomEvent<number>).detail
      if (this.npcEditorEnabled && [1, 3, 5].includes(speed)) this.editorSpeed = speed
    }
    const changeTeleport = (event: Event) => this.setEditorTeleport((event as CustomEvent<boolean>).detail === true)
    const changeZoom = (event: Event) => {
      const value = (event as CustomEvent<number>).detail
      if (!this.npcEditorEnabled || !import.meta.env.DEV || !Number.isFinite(value)) return
      this.cameras.main.setZoom(Phaser.Math.Clamp(value / 100, 0.25, 3))
      this.publishEditorNav()
    }
    const directTeleport = (event: Event) => this.editorDirectTeleport((event as CustomEvent<{ kind: string; x?: number; y?: number; id?: number }>).detail)
    const changeFollow = (event: Event) => {
      const value = (event as CustomEvent<number>).detail
      if (!this.npcEditorEnabled || !import.meta.env.DEV || !Number.isFinite(value)) return
      this.cameraFollowMs = Phaser.Math.Clamp(value, 0, 250)
      this.publishEditorNav()
    }
    window.addEventListener('bloodvelt:editor-camera-follow', changeFollow)
    window.addEventListener('bloodvelt:editor-zoom', changeZoom)
    window.addEventListener('bloodvelt:editor-direct', directTeleport)
    window.addEventListener('bloodvelt:editor-speed', changeSpeed)
    window.addEventListener('bloodvelt:editor-teleport', changeTeleport)
    const removeObject = (event: Event) => this.removeEnvironmentObject((event as CustomEvent<number>).detail)
    window.addEventListener('bloodvelt:remove-object', removeObject)
    const resizeObject = (event: Event) => {
      const { id, variation } = (event as CustomEvent<{ id: number; variation: number }>).detail
      const object = this.environmentObjects.get(id)
      if (!this.npcEditorEnabled || !object || object.id !== this.selectedObjectId || !Number.isFinite(variation) || variation < 0.25 || variation > 4) return
      if (!this.canPlaceObject(object.asset, object.x, object.y, variation, id, object.yaw)) return
      this.detachEnvironmentCollider(object)
      object.variation = variation
      for (const sprite of object.sprites) sprite.setScale(this.environmentScale(object.asset, sprite, variation))
      this.updateEnvironmentGrounding(object)
      this.attachEnvironmentCollider(object)
      this.saveEnvironment()
      this.selectEnvironmentObject(id)
    }
    window.addEventListener('bloodvelt:resize-object', resizeObject)
    window.addEventListener('bloodvelt:npc-appearance', changeAppearance)
    window.addEventListener('bloodvelt:placement-model', choosePlacement)
    const flushNpcStorage = () => { this.saveNpcs(); this.savePlayer() }
    const onVisibility = () => { if (document.visibilityState === 'hidden') flushNpcStorage() }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', flushNpcStorage)
    const clearTarget = () => { this.setTargetNpc(null); if (this.selectedObjectId !== null) this.selectEnvironmentObject(null) }
    window.addEventListener('bloodvelt:clear-target', clearTarget)

    this.input.on(
      'pointerdown',
      handlePointer
    )

    this.scale.on(
      'resize',
      layoutMinimap
    )

    this.events.on(
      'postupdate',
      updateMarker
    )
    // NPC directions and player animation are finalized before shadows.
    this.events.on('postupdate', refreshCharacterShadows)
    if (import.meta.env.DEV) {
      const detachLogic = attachLogic({
        targets:()=>[...Array.from(this.environmentObjects.values(),o=>({kind:'object' as const,id:o.id,model:o.asset.key})), ...Array.from(this.npcs.keys(),id=>({kind:'npc' as const,id,model:this.npcModels.get(id)??'human'}))],
        exists: target => this.logicTargetExists(target),
        barrier: (target,open) => this.setLogicBarrier(target,open),
        message: text => window.dispatchEvent(new CustomEvent('bloodvelt:logic-message',{detail:text})),
      })
      let lastLogicSample=-Infinity
      const refreshLogic=()=>{
        const now=performance.now()
        if(document.hidden||now-lastLogicSample<100)return
        lastLogicSample=now
        tickLogic({x:this.player.x,y:this.player.y,stamina:this.stamina},now)
      }
      this.events.on('postupdate',refreshLogic)
      this.events.once('shutdown',()=>{this.events.off('postupdate',refreshLogic);detachLogic()})
    }

    // Limpeza dos eventos
    const escapeMenu = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    if (this.terrainBrush) { this.stopTerrainBrush(); return }
    if (this.movingObject) { this.cancelObjectMove(); return }
    if (this.movingNpc) { this.cancelNpcMove(); return }
    if (this.placementModel) { this.setPlacementModel(null); return }
    if (this.teleportEnabled) { this.setEditorTeleport(false); return }
    this.closeContextMenu()
    this.setTargetNpc(null)

    if (this.npcEditorEnabled) {
      this.selectNpc(null)
      this.selectEnvironmentObject(null)
    }
  }

  if (
    event.target instanceof HTMLInputElement ||
    event.target instanceof HTMLTextAreaElement ||
    event.target instanceof HTMLSelectElement
  ) return

  if (event.key === 'Delete' && this.npcEditorEnabled && this.selectedObjectId !== null) {
    event.preventDefault()
    this.removeEnvironmentObject(this.selectedObjectId)
    return
  }
  if (
    event.key === 'Delete' &&
    this.npcEditorEnabled &&
    this.selectedNpcId !== null
  ) {
    event.preventDefault()
    this.removeNpc(this.selectedNpcId)
  }
}

    const resetTypingKeys = (event: FocusEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) this.input.keyboard?.resetKeys()
    }
    document.addEventListener('focusin', resetTypingKeys)
    window.addEventListener('keydown', escapeMenu)
    this.events.once('shutdown', () => {
      this.stopTerrainBrush()
      this.events.off('postupdate', refreshTerrain)
      this.continuousTerrain?.destroy(); this.continuousTerrain = undefined
      this.terrainCursor?.destroy(); this.terrainCursor = undefined
      this.input.off('pointerup', finishStroke)
      window.removeEventListener('pointerup', finishStroke)
      window.removeEventListener('blur', finishStroke)
      window.removeEventListener('pagehide', finishStroke)
      window.removeEventListener('bloodvelt:terrain-brush', terrainCommand)
      miniSurface.remove()
      atlas.width = atlas.height = 0
      document.removeEventListener('focusin', resetTypingKeys)
      this.savePlayer()
      this.persistenceReady = false
      resetPlayerStatus()
      resetWorldLocation()
      this.setEditorTeleport(false)
      this.editorSpeed = 1
      window.removeEventListener('bloodvelt:v3-preview', previewV3)
      window.removeEventListener('bloodvelt:v3-preview-stop', stopPreviewV3)
      this.stopV3Preview()
      window.removeEventListener('bloodvelt:toggle-mount', toggleMount)
      window.removeEventListener('bloodvelt:player-model',changeModel)
      window.removeEventListener('bloodvelt:editor-player-stamina', changePlayerStamina)
      window.removeEventListener('bloodvelt:editor-camera-follow', changeFollow)
      window.removeEventListener('bloodvelt:editor-zoom', changeZoom)
      window.removeEventListener('bloodvelt:editor-direct', directTeleport)
      window.removeEventListener('bloodvelt:editor-speed', changeSpeed)
      window.removeEventListener('bloodvelt:editor-teleport', changeTeleport)
      document.removeEventListener('visibilitychange', onVisibility)
      this.cancelObjectMove()
      this.selectEnvironmentObject(null)
      this.environmentObjects.clear()
      this.cancelNpcMove()
      this.saveNpcs()
      this.setPlacementModel(null)
      window.removeEventListener('bloodvelt:remove-object', removeObject)
      window.removeEventListener('bloodvelt:resize-object', resizeObject)
      window.removeEventListener('bloodvelt:npc-appearance', changeAppearance)
      window.removeEventListener('bloodvelt:placement-model', choosePlacement)
      this.input.off('pointermove', movePlacement)
      this.input.off('gameout', hidePlacement)
      window.removeEventListener('bloodvelt:clear-target', clearTarget)
      this.targetNpcId = null
      this.targetRing = undefined
      this.publishTarget()
      window.removeEventListener('pagehide', flushNpcStorage)

this.npcs.clear()
this.npcDirections.clear()
this.npcModels.clear()
this.rangerRequested.clear()
this.rangerPrepared.clear()
this.npcAppearances.clear()
this.nextNpcId = 1
this.npcStorageDirty = false
this.npcSelection = undefined
this.selectedNpcId = null
this.npcEditorEnabled = false
      this.closeContextMenu()
      window.removeEventListener('keydown', escapeMenu)
      this.input.off(
        'pointerdown',
        handlePointer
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
    this.updateAngularDiagnostics()
    this.flushAmbientUpload()
    this.refreshEnvironmentMultidirectional()
    this.updateV3Preview()
    const x = this.player.x
    const y = this.player.y
    const elapsed = Math.max(0, Math.min(delta, 50))
    const spacePressed = this.jumpKey && Phaser.Input.Keyboard.JustDown(this.jumpKey)

    if (this.crouchTransition) {
      // Não acumula comandos de postura durante a transição.
      if (this.crouchKey) Phaser.Input.Keyboard.JustDown(this.crouchKey)
      this.crouchPhase = Phaser.Math.Clamp(this.crouchPhase + (this.crouchTransition === 'down' ? elapsed / 400 : -elapsed / 350), 0, 1)
      this.showCrouchTransition()
      if (this.crouchPhase === 1 && this.crouchTransition === 'down') {
        this.isCrouched = true
        this.crouchTransition = undefined
      } else if (this.crouchPhase === 0 && this.crouchTransition === 'up') {
        this.isCrouched = false
        this.crouchTransition = undefined
      }
      this.updateStamina(0, elapsed)
      return
    }
    if (spacePressed && (this.isSeated || this.seatTransition)) {
      this.standFromSeat()
    } else if (spacePressed &&
        this.jumpMs < 0 && !this.isMounted && !this.isCrouched && !this.isSeated &&
        !this.exhausted && this.stamina >= 5) {
      const running = this.movementMode === 'run' && this.previousSpeed >= 100 && this.stamina >= 7
      const cost = running ? 7 : 5
      this.stamina -= cost
      if (this.stamina <= 0) this.exhausted = true
      this.jumpMs = 0
      this.vault = this.planVault(running)
      const jumpInput = this.readDirectionInput()
      if (this.vault) this.setFacingFromVector(this.vault.dx, this.vault.dy)
      else if (jumpInput.x || jumpInput.y) this.setFacingFromVector(jumpInput.x, jumpInput.y)
      this.clearDestination()
    }
    if (this.seatTransition) {
      const moving = this.hasDirectionInput() || !!this.destination
      if (this.seatTransition === 'down' && moving) this.standFromSeat()
      // Consume other posture keys during transition, preventing delayed toggles.
      if (this.crouchKey) Phaser.Input.Keyboard.JustDown(this.crouchKey)
      this.seatPhase = Phaser.Math.Clamp(this.seatPhase + (this.seatTransition === 'down' ? elapsed / (this.playerModel === 'ranger' ? 1500 : 800) : -elapsed / (this.playerModel === 'ranger' ? 1500 : 600)), 0, 1)
      this.previousSpeed = 0
      this.previousDX = 0
      this.previousDY = 0
      this.movementMode = 'idle'
      this.showHumanFrame('sit-transition', Math.round(this.seatPhase * 7))
      this.drawStamina()
      if (this.seatPhase === 1 && this.seatTransition === 'down') {
        this.isSeated = true
        this.seatedMs = 0
        this.seatTransition = undefined
        this.showHumanFrame('sit', 0)
      } else if (this.seatPhase === 0 && this.seatTransition === 'up') {
        this.isSeated = false
        this.seatTransition = undefined
        this.player3DYaw=undefined
        this.facingDirection = this.seatDirection
        this.directionFlip = this.seatFlip
        this.facingLeft = this.seatFlip
        this.worldCamera?.resetFacing()
        this.showHumanFrame('idle', 0)
      }
      return
    }
    if (this.jumpMs >= 0) {
      if (this.vault) {
        const t = this.vaultFraction(Math.min(1, (this.jumpMs + elapsed) / 650))
        this.player.setPosition(this.vault.x + this.vault.dx * t, this.vault.y + this.vault.dy * t)
      }
    } else {
      this.updateMovement(delta)
    }
    if (this.seatTransition || this.crouchTransition) { this.drawStamina(); return }
    const dx = this.player.x - x
    const dy = this.player.y - y
    const distance = Math.hypot(dx, dy)
    if (this.jumpMs < 0) {
      this.previousSpeed = elapsed > 0 ? distance * 1000 / elapsed : 0
      this.previousDX = dx
      this.previousDY = dy
    }
    // F28.2: actual displacement owns heading, including collision sliding.
    // Keep the last heading while blocked/stationary; camera only projects it.
    if (!this.isSeated && !this.seatTransition && this.jumpMs < 0 && distance > 0.01) {
      this.setFacingFromVector(dx, dy)
    }
    this.updateStamina(distance, delta)
    this.playerShadow.setPosition(this.player.x, this.player.y)
    this.playerShadow.setScale(this.isMounted ? 1.7 : 1)
    this.playerShadow.setAlpha(1)
    if (this.isMounted) {
      this.walkDistance = 0
      this.walkIdleMs = 100
      this.animationMode = ''
      this.player.setFlipX(this.worldCamera?.active ? this.playerVisualDirection('idle').flip : this.facingLeft)
      return
    }
    if (this.jumpMs >= 0) {
      const progress = Math.min(1, (this.jumpMs + elapsed) / 650)
      const lift = 24 * 4 * progress * (1 - progress)
      const frame = Math.min(7, Math.floor(progress * 8))
      this.showHumanFrame('jump', frame, lift)
      this.playerShadow.setScale(1 - lift / 80)
      this.playerShadow.setAlpha(1 - lift / 60)
      this.jumpMs += elapsed
      if (progress >= 1) { this.jumpMs = -1; this.vault = undefined }
      return
    }
    if (this.isSeated) {
      this.seatedMs += elapsed
      this.showHumanFrame('sit', 0)
      return
    }
    const mode = this.isCrouched ? (this.movementMode === 'crouch-run' ? 'crouch-run' : 'crouch-walk') : this.movementMode === 'run' ? 'run' : 'walk'
    const cycle = mode === 'run' ? 86 : mode === 'crouch-run' ? 58 : mode === 'crouch-walk' ? 44 : 68
    if (distance > 0.01) {
      if (this.animationMode !== mode) {
        this.walkDistance = 0
        this.animationMode = mode
      }
      this.walkIdleMs = 0
      this.walkDistance = (this.walkDistance + distance) % cycle
    } else {
      this.walkIdleMs = Math.min(100, this.walkIdleMs + elapsed)
    }
    if (this.walkIdleMs >= 100 || (distance <= 0.01 && this.animationMode !== mode)) {
      this.showHumanFrame(this.isCrouched ? 'crouch-idle' : 'idle', 0)
    } else {
      const count = this.humanFrameCount(this.directionalMode(mode))
      this.showHumanFrame(mode, Math.floor(this.walkDistance / (cycle / count)) % count)
    }
  }

  // Travessia validada antes de iniciar: somente troncos, nunca água ou árvores.
  private vaultFraction(t: number): number {
    return Phaser.Math.Clamp((t - 0.14) / 0.72, 0, 1)
  }

  private planVault(running: boolean): { x: number; y: number; dx: number; dy: number } | undefined {
    const x = this.player.x, y = this.player.y
    let { x: dx, y: dy } = this.readDirectionInput()
    if (!dx && !dy && this.destination) { dx = this.destination.x - x; dy = this.destination.y - y }
    if (!dx && !dy && this.previousSpeed > 1) { dx = this.previousDX; dy = this.previousDY }
    const length = Math.hypot(dx, dy)
    if (!length) return
    dx /= length; dy /= length
    const baseReach = running ? 78 : 52
    // Preserva a travessia assistida de troncos da etapa anterior.
    for (let reach = baseReach; reach <= (running ? 158 : 132); reach += 2) {
      if (!this.canMoveTo(x + dx * reach, y + dy * reach, false)) continue
      let crossed = false, valid = true
      for (let i = 0; i <= 132; i++) {
        const t = i / 132
        const fraction = this.vaultFraction(t)
        const px = x + dx * reach * fraction, py = y + dy * reach * fraction
        const lift = 96 * t * (1 - t)
        if (!this.canMoveTo(px, py, false)) {
          if (lift < 10 || !this.canMoveTo(px, py, false, true)) { valid = false; break }
          crossed = true
        }
      }
      if (valid && (crossed || reach === baseReach)) return { x, y, dx: dx * reach, dy: dy * reach }
    }
  }

  private canPreviewV3() {
    return import.meta.env.DEV && this.npcEditorEnabled && this.playerModel === 'ranger' &&
      !this.isMounted && !this.isSeated && !this.seatTransition && !this.isCrouched &&
      !this.crouchTransition && this.jumpMs < 0 && !this.destination && !this.hasDirectionInput()
  }

  private previewV3Message(message: string) {
    window.dispatchEvent(new CustomEvent('bloodvelt:v3-preview-result', { detail: message }))
  }

  private stopV3Preview() {
    this.v3PreviewGeneration++
    if (!this.v3Preview) return
    this.v3Preview.actor.destroy()
    this.v3Preview = undefined
    this.player?.setVisible(true)
    if (this.textures.exists('ranger-v3-temporary-preview')) this.textures.remove('ranger-v3-temporary-preview')
  }

  private startV3Preview(data: {id?:string;direction?:string;speed?:number;loop?:boolean} | undefined) {
    this.stopV3Preview()
    if (!this.canPreviewV3()) { this.previewV3Message('Assuma o Patrulheiro e permaneça parado em pé para testar no mapa.'); return }
    const clip = allRangerClips.find(c=>c.name===`V3:${data?.id}`)
    const file = clip?.directions[data?.direction ?? '']
    if (!clip || !file) return
    const generation = this.v3PreviewGeneration
    const img = new Image()
    const key = 'ranger-v3-temporary-preview'
    this.previewV3Message('Carregando prévia no mapa…')
    img.onload = () => {
      if (generation !== this.v3PreviewGeneration || !this.canPreviewV3()) return
      if (img.naturalWidth !== clip.columns*clip.width || img.naturalHeight !== Math.ceil(clip.frames/clip.columns)*clip.height) {
        this.previewV3Message('Dimensões da prévia incompatíveis.'); return
      }
      const texture = this.textures.addImage(key,img)
      if (!texture) { this.previewV3Message('Não foi possível preparar a textura.'); return }
      texture.setFilter(Phaser.Textures.FilterMode.NEAREST)
      const actor = this.add.image(this.player.x,this.player.y,key).setOrigin(clip.originX,clip.originY).setScale(.4).setDepth(this.player.depth)
      this.v3Preview = {actor,clip,started:this.time.now,speed:Math.max(.25,Math.min(2,Number(data?.speed)||1)),loop:!!data?.loop}
      this.updateV3Preview()
      this.previewV3Message('Prévia ativa no mapa. Mova o personagem ou interrompa para sair.')
    }
    img.onerror = () => { if (generation===this.v3PreviewGeneration) this.previewV3Message('Falha ao carregar a folha local.') }
    img.src = rangerUrl(file)
  }

  private updateV3Preview() {
    const p = this.v3Preview
    if (!p) return
    if (!this.canPreviewV3()) { this.stopV3Preview(); this.previewV3Message('Prévia encerrada: controle normal restaurado.'); return }
    const n = Math.floor(Math.max(0,this.time.now-p.started)*p.clip.fps*p.speed/1000)
    if (!p.loop && n>=p.clip.frames) { this.stopV3Preview(); this.previewV3Message('Prévia concluída.'); return }
    const frame = n%p.clip.frames, name = `frame-${frame}`
    const key = 'ranger-v3-temporary-preview'
    const texture = this.textures.get(key)
    if (!texture.has(name)) texture.add(name,0,frame%p.clip.columns*p.clip.width,Math.floor(frame/p.clip.columns)*p.clip.height,p.clip.width,p.clip.height)
    p.actor.setTexture(key,name).setPosition(this.player.x,this.player.y).setDepth(this.player.depth)
    this.player.setVisible(false)
  }

  private showRanger(actor: Phaser.GameObjects.Image, name: string, direction: string, index: number, lift = 0): boolean {
    const clip = allRangerClips.find(c => c.name === name)
    const file = clip?.directions[direction]
    if (!clip || !file) return false
    const key = rangerKey(name,direction)
    if (!this.textures.exists(key)) {
      if (!this.rangerRequested.has(key)) {
        this.rangerRequested.add(key)
        this.load.image(key,rangerUrl(file))
        if (!this.load.isLoading()) this.load.start()
      }
      return false
    }
    const texture = this.textures.get(key)
    if (!this.rangerPrepared.has(key)) {
      texture.setFilter(Phaser.Textures.FilterMode.LINEAR)
      this.rangerPrepared.add(key)
    }
    const n = Math.max(0,Math.min(clip.frames-1,Math.floor(index)))
    const f = `frame-${n}`
    if (!texture.has(f)) texture.add(f,0,(n%clip.columns)*clip.width,Math.floor(n/clip.columns)*clip.height,clip.width,clip.height)
    if (actor.texture.key !== key || actor.frame.name !== f) actor.setTexture(key,f)
    if (actor.flipX) actor.setFlipX(false)
    if (actor.scaleX !== 0.40 || actor.scaleY !== 0.40) actor.setScale(0.40)
    const originY = clip.originY + lift/(0.40*clip.height)
    if (actor.originX !== clip.originX || actor.originY !== originY) actor.setOrigin(clip.originX,originY)
    return true
  }

  // Preserve animation phase and use the same Phaser texture cache for camera-relative views.
  private showPlayerRanger(name: string, direction: string, index: number, lift: number): boolean {
    if (this.showRanger(this.player,name,direction,index,lift)) return true
    if (!this.worldCamera?.active) return false
    const clip = allRangerClips.find(c=>c.name===name)
    if (!clip) return false
    const order = ['east','southeast','south','southwest','west','northwest','north','northeast']
    const wanted = order.indexOf(direction)
    const prior = order.find(d=>this.player.texture.key===rangerKey(name,d))
    const ready = order.filter(d=>clip.directions[d] && this.textures.exists(rangerKey(name,d)))
    const distance = (d: string) => Math.min(Math.abs(order.indexOf(d)-wanted),8-Math.abs(order.indexOf(d)-wanted))
    ready.sort((a,b)=>distance(a)-distance(b))
    const fallback = prior && ready.includes(prior) && ready.length && distance(prior) === distance(ready[0]) ? prior : ready[0]
    return !!fallback && this.showRanger(this.player,name,fallback,index,lift)
  }

  private showHumanFrame(mode: string, frame: number, lift = 0) {
    this.player3DMode=mode
    if (mode !== 'idle' && this.v3Preview) this.stopV3Preview()
    if (this.playerModel === 'ranger' && !this.isMounted) {
      const base = mode.startsWith('sit') ? this.seatDirection : this.facingDirection
      const flip = mode.startsWith('sit') ? this.seatFlip : this.directionFlip
      const canonicalDirection = flip ? ({east:'west',northeast:'northwest',southeast:'southwest'} as Record<string,string>)[base] ?? base : base
      const direction = this.cameraRelativePlayerDirection(canonicalDirection, mode)
      const names: Record<string,string> = {idle:'Idle_Loop',walk:'Walk_Loop',run:'Sprint_Loop','crouch-idle':'Crouch_Idle_Loop','crouch-walk':'Crouch_Fwd_Loop','crouch-run':'Crouch_Fwd_Loop',jump:'Jump_Start',sit:'Ground_Sit_Loop','sit-transition':this.seatTransition === 'up' ? 'Ground_Sit_Exit' : 'Ground_Sit_Enter'}
      const legacyName = names[mode] ?? 'Idle_Loop'
      const name = import.meta.env.DEV ? rangerV3Name(legacyName) : legacyName
      const clip = allRangerClips.find(c=>c.name===name)
      if (clip) {
        const count = this.humanFrameCount(this.directionalMode(mode))
        const index = mode === 'sit-transition'
          ? Math.min(clip.frames - 1, Math.floor((this.seatTransition === 'up' ? 1 - this.seatPhase : this.seatPhase) * clip.frames))
          : mode === 'sit' ? Math.floor(this.seatedMs * clip.fps / 1000) % clip.frames
          : mode === 'idle' || mode === 'crouch-idle' ? Math.floor(this.time.now * clip.fps / 1000) % clip.frames
          : name.startsWith('V3:') && (mode === 'walk' || mode === 'run') ? Math.floor(this.walkDistance / (mode === 'run' ? 86 : 68) * clip.frames) % clip.frames
          : Math.floor(frame * clip.frames / Math.max(1, count))
        if (this.showRanger(this.player, name, direction, index, lift)) return
        const legacy = rangerClips.find(c=>c.name===legacyName)
        if (legacy && this.showRanger(this.player, legacyName, direction, Math.floor(index * legacy.frames / clip.frames), lift)) return
        if (this.showPlayerRanger(name, direction, index, lift)) return
        if (legacy && this.showPlayerRanger(legacyName, direction, Math.floor(index * legacy.frames / clip.frames), lift)) return
      }
      if (this.showPlayerRanger('Idle_Loop', direction, 0, lift)) return
    }
    const selectedMode = this.directionalMode(mode)
    const textureKey = `human-${selectedMode}`
    const texture = this.textures.get(textureKey)
    this.player.setTexture(textureKey, texture.has(`frame-${frame}`) ? `frame-${frame}` : `frame-${Math.max(0, Math.min(this.humanFrameCount(selectedMode)-1, frame))}`)
    // Calibração pela largura aproximada da cabeça, não pela altura da pose.
    // Mantém a referência em pé (40 px de arte * 0.36 = 14.4 px no mundo).
    // A flexão dos joelhos deve reduzir a altura, não o tamanho corporal.
    const scale = mode === 'idle' ? 0.40
  : mode === 'run' ? 0.40
  : mode === 'walk' ? 0.39
  : mode === 'crouch-idle' ? 0.40
  : mode === 'crouch-walk' ? 0.40
  : mode === 'crouch-run' ? 0.40
  : mode === 'jump' ? 0.40
  : mode === 'sit' ? 0.40
  : mode === 'sit-transition' ? 0.40
  : 72 / 220
    const visual = this.playerVisualDirection(mode)
    const idleDiagonal = mode === 'idle' && visual.facing === 'northeast'

this.player.setScale(
  idleDiagonal ? scale * 1.40 : scale,
  idleDiagonal ? scale * 1.25
    : mode === 'idle' ? scale * 1.11
    : scale
)
    this.player.setOrigin(0.5, (240 + lift / scale) / 256)
    this.player.setFlipX(visual.flip)
  }

  private updateStamina(distance: number, delta: number) {
    const seconds = Math.max(0, Math.min(delta, 50)) / 1000
    if (!this.isMounted && this.jumpMs < 0) {
      if (distance > 0.01) {
        const cost = this.movementMode === 'run' ? 4 : this.movementMode === 'crouch-run' ? 6 : this.movementMode === 'crouch' ? 2 : -1
        this.stamina = Phaser.Math.Clamp(this.stamina - cost * seconds, 0, 100)
        if (this.stamina <= 0) {
          this.exhausted = true
          this.destinationRun = false
        }
      } else if (!this.seatTransition && !this.crouchTransition && !document.hidden &&
                 (this.isSeated || (!this.hasDirectionInput() && !this.destination))) {
        // Repouso em pé/agachado recupera estamina; sentar continua mais eficiente.
        const recovery = this.isSeated ? 6 : 3
        this.stamina = Math.min(100, this.stamina + recovery * seconds)
      }
      // Evita alternar corrida/repouso a cada quadro quando chega a zero.
      if (this.exhausted && this.stamina >= 10) this.exhausted = false
    }
    this.drawStamina()
  }

  private drawStamina() {
    const posture = this.crouchTransition ? (this.crouchTransition === 'down' ? 'Agachando' : 'Levantando') : this.seatTransition ? (this.seatTransition === 'down' ? 'Sentando' : 'Levantando') : this.isMounted ? 'Montado' : this.isSeated ? 'Descansando' : this.isCrouched ? 'Agachado' : 'Em pé'
    publishPlayerStatus({ stamina: Math.floor(this.stamina), maxStamina: 100, exhausted: this.exhausted, posture })
  }

  private cameraRelativePlayerDirection(canonical: string, mode: string) {
    const seated = mode.startsWith('sit')
    // A stationary actor retains its world heading, not a screen-facing sprite.
    return this.worldCamera?.playerDirection(canonical, !seated) ?? canonical
  }

  private playerVisualDirection(mode: string): { facing: 'east'|'north'|'northeast'|'south'|'southeast'; flip: boolean } {
    const seated = mode.startsWith('sit')
    const facing = seated ? this.seatDirection : this.facingDirection
    const flip = seated ? this.seatFlip : this.directionFlip
    const canonical = flip ? ({east:'west',northeast:'northwest',southeast:'southwest'} as Record<string,string>)[facing] ?? facing : facing
    const visual = this.cameraRelativePlayerDirection(canonical, mode)
    const index = ['east','southeast','south','southwest','west','northwest','north','northeast'].indexOf(visual)
    const art = ['east','southeast','south','southeast','east','northeast','north','northeast'] as const
    return index < 0 ? {facing,flip} : {facing:art[index],flip:index===3||index===4||index===5}
  }

  private directionalMode(mode: string): string {
    const { facing } = this.playerVisualDirection(mode)
    return (mode === 'jump' || mode.startsWith('sit') || mode.startsWith('crouch-') || mode === 'idle' || mode === 'walk' || mode === 'run') && facing !== 'east' ? `${mode}-${facing}` : mode
  }

  private humanFrameCount(mode: string): number {
    if (/^crouch-idle-(north|south|northeast|southeast)$/.test(mode)) return 1
    if (/^crouch-(walk|run)-(northeast|southeast)$/.test(mode)) return 3
    if (/^crouch-(walk|run)-(north|south)$/.test(mode)) return 4
    if (mode === 'sit' || mode === 'sit-north' || mode === 'sit-south' || mode === 'sit-southeast' || mode === 'sit-northeast') return 1
    if (mode === 'walk-south' || mode === 'walk-southeast') return 6
    if (mode.startsWith('run-')) return 8
    if (mode === 'walk-north' || mode === 'walk-northeast') return 4
    return mode.endsWith('idle') || mode.startsWith('idle-') ? 4 : 8
  }

  private prepareHumanFrames() {
    for (const mode of ['walk', 'run', 'idle', 'crouch-walk', 'crouch-idle', 'crouch-run', 'sit', 'sit-transition', 'sit-transition-northeast', 'sit-northeast', 'sit-transition-southeast', 'sit-southeast', 'sit-transition-south', 'sit-south', 'sit-transition-north', 'sit-north', 'jump', 'jump-north', 'jump-south', 'jump-northeast', 'jump-southeast', 'idle-north', 'idle-northeast', 'idle-south', 'idle-southeast', 'walk-north', 'walk-northeast', 'walk-south', 'walk-southeast', 'run-north', 'run-northeast', 'run-south', 'run-southeast', 'crouch-idle-north', 'crouch-walk-north', 'crouch-run-north', 'crouch-idle-south', 'crouch-walk-south', 'crouch-run-south', 'crouch-idle-northeast', 'crouch-walk-northeast', 'crouch-run-northeast', 'crouch-idle-southeast', 'crouch-walk-southeast', 'crouch-run-southeast']) {
      const texture = this.textures.get(`human-${mode}`)
      const source = texture.getSourceImage()
      const count = this.humanFrameCount(mode)
      if (source.width !== Math.min(count, 4) * 256 || source.height !== Math.ceil(count / 4) * 256) {
        throw new Error(`Spritesheet inválido: human-${mode}`)
      }
      texture.setFilter(Phaser.Textures.FilterMode.LINEAR)
      for (let i = 0; i < count; i++) {
        const name = `frame-${i}`
        if (!texture.has(name)) texture.add(name, 0, (i % 4) * 256, Math.floor(i / 4) * 256, 256, 256)
      }
    }
  }

  private readDirectionInput(): { x: number; y: number } {
    const direction = {
      x: Number(!!(this.cursors?.right.isDown || this.movementKeys?.D.isDown)) - Number(!!(this.cursors?.left.isDown || this.movementKeys?.A.isDown)),
      y: Number(!!(this.cursors?.down.isDown || this.movementKeys?.S.isDown)) - Number(!!(this.cursors?.up.isDown || this.movementKeys?.W.isDown))
    }
    if (!direction.x && !direction.y) {
      const pointer = this.worldCamera?.pointerDirection()
      if (pointer) return pointer
    }
    return this.worldCamera?.inverseVector(direction.x,direction.y) ?? direction
  }

  private setFacingFromVector(dx: number, dy: number) {
    if (Math.hypot(dx, dy) <= 0.01) return
    this.worldCamera?.rememberFacing(dx,dy)
    const ratio=this.isoGeometry().halfHeight/this.isoGeometry().halfWidth
    this.player3DYaw=Math.atan2(dx,dy/ratio)
    if (Math.abs(dx) > 0.01) this.facingLeft = dx < 0
    const octant = (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8
    const directions = ['east', 'southeast', 'south', 'southeast', 'east', 'northeast', 'north', 'northeast'] as const
    this.facingDirection = directions[octant]
    this.directionFlip = octant === 3 || octant === 4 || octant === 5
  }

  private hasDirectionInput(): boolean {
    if (this.cursors?.left.isDown || this.cursors?.right.isDown || this.cursors?.up.isDown || this.cursors?.down.isDown || this.movementKeys?.W.isDown || this.movementKeys?.A.isDown || this.movementKeys?.S.isDown || this.movementKeys?.D.isDown) return true
    const pointer = this.worldCamera?.pointerDirection()
    return !!(pointer?.x || pointer?.y)
  }

  private toggleCrouch() {
    if (this.isMounted || this.jumpMs >= 0 || this.crouchTransition) return
    if (this.isSeated || this.seatTransition) { this.standFromSeat(); return }
    this.clearDestination()
    this.previousSpeed = 0
    this.previousDX = 0
    this.previousDY = 0
    this.movementMode = 'idle'
    this.walkDistance = 0
    this.walkIdleMs = 100
    this.animationMode = ''
    this.crouchPhase = this.isCrouched ? 1 : 0
    this.crouchTransition = this.isCrouched ? 'up' : 'down'
    this.showCrouchTransition()
  }

  private showCrouchTransition() {
    if (this.playerModel === 'ranger') { this.showHumanFrame(this.crouchPhase < 0.5 ? 'idle' : 'crouch-idle',0); return }
    const frame = Math.round(this.crouchPhase * 3)
    if (frame === 0) { this.showHumanFrame('idle', 0); return }
    if (frame === 3) { this.showHumanFrame('crouch-idle', 0); return }
    // Reutiliza somente as duas poses iniciais de flexão da transição de sentar.
    const visual = this.playerVisualDirection('crouch-idle')
    const suffix = visual.facing === 'east' ? '' : `-${visual.facing}`
    const endScale = visual.facing === 'east' ? 14.4 / 44 : 0.36
    const scale = 0.36 + (endScale - 0.36) * (frame / 3)
    this.player.setTexture(`human-sit-transition${suffix}`, `frame-${frame}`)
    this.player.setScale(scale)
    this.player.setOrigin(0.5, 240 / 256)
    this.player.setFlipX(visual.flip)
  }

  private startRest() {
    if (this.isMounted || this.jumpMs >= 0 || this.isCrouched || this.crouchTransition || this.isSeated || this.seatTransition) return
    if (this.playerModel === 'ranger' && !['Ground_Sit_Enter', 'Ground_Sit_Loop', 'Ground_Sit_Exit'].every(name => rangerClips.some(c => c.name === name))) return
    this.clearDestination()
    this.seatDirection = this.facingDirection
    this.seatFlip = this.directionFlip
    this.seatPhase = 0
    this.seatedMs = 0
    this.seatTransition = 'down'
    this.previousSpeed = this.previousDX = this.previousDY = 0
    this.movementMode = 'idle'
    this.animationMode = ''
    this.showHumanFrame('sit-transition', 0)
    this.drawStamina()
  }

  private standFromSeat() {
    if (!this.isSeated && this.seatTransition !== 'down') return
    if (this.seatTransition === 'up') return
    this.seatTransition = 'up'
    this.isSeated = false
    this.isCrouched = false
    this.animationMode = ''
    this.walkDistance = 0
    this.walkIdleMs = 100
  }

  // Local DEV adapter. Existing map IDs and collision index remain authoritative.
  private logicTargetExists(target: Target) {
    return target.kind==='npc' ? this.npcs.has(target.id) && (this.npcModels.get(target.id)??'human')===target.model : this.environmentObjects.get(target.id)?.asset.key===target.model
  }

  private setLogicBarrier(target: Target, open: boolean): string | null {
    if (!import.meta.env.DEV || target.kind!=='object' || !this.logicTargetExists(target)) return 'Alvo de passagem inválido.'
    const object=this.environmentObjects.get(target.id)
    if (!object || object.asset.rx<=0 || object.asset.ry<=0) return 'Selecione um objeto com colisão.'
    if (this.movingObject===object) return 'Finalize ou cancele a edição do objeto primeiro.'
    if (!!object.logicOpen===open) return null
    if (!open) {
      const ratio=this.isoGeometry().halfHeight/this.isoGeometry().halfWidth
      const bounds=rotatedBounds(object.asset.rx*object.variation,object.asset.ry*object.variation,object.yaw,ratio)
      const occupied=(x:number,y:number,rx:number,ry:number)=>Math.abs(x-object.x)<=bounds.rx+rx&&Math.abs(y-object.y)<=bounds.ry+ry
      if (occupied(this.player.x,this.player.y,15,10)||[...this.npcs.values()].some(n=>occupied(n.x,n.y,6,6))) return 'Passagem ocupada por personagem ou NPC.'
    }
    this.detachEnvironmentCollider(object)
    object.logicOpen=open
    if (!open) this.attachEnvironmentCollider(object)
    for (const sprite of object.sprites) sprite.setVisible(!open)
    this.updateEnvironmentGrounding(object)
    if(open && this.selectedObjectId===object.id) this.selectEnvironmentObject(null)
    this.ambientRefreshNeeded=true
    return null
  }

  private closeContextMenu() {
    this.contextMenu?.remove()
    this.contextMenu = undefined
  }

  private openContextMenu(pointer: Pick<Phaser.Input.Pointer, 'x' | 'y'>, point: Phaser.Math.Vector2) {
    this.closeContextMenu()
    const menu = document.createElement('div')
    this.contextMenu = menu
    Object.assign(menu.style, { position: 'fixed', zIndex: '9999', background: '#202019', color: '#e1d0a7', border: '1px solid #8e7950', padding: '6px', minWidth: '150px', font: '13px Arial', boxShadow: '0 4px 12px #0008' })
    menu.addEventListener('contextmenu', e => e.preventDefault())
    menu.addEventListener('pointerdown', e => e.stopPropagation())
    const title = document.createElement('div')
    const hit = this.worldCamera?.spriteHitPoint(this.player, point.x, point.y) ?? point
    const own = this.player.getBounds().contains(hit.x, hit.y)
    const npcId = own ? null : this.findNpcAt(point.x, point.y)
    title.textContent = npcId !== null ? `${this.npcModels.get(npcId) === 'ranger' ? 'Patrulheiro' : 'Aventureiro'} ${npcId}` : own ? 'Aventureiro' : 'Terreno'
    title.style.padding = '6px'
    menu.appendChild(title)
    const add = (label: string, action: () => void, enabled = true) => {
      const button = document.createElement('button')
      button.textContent = label
      button.disabled = !enabled
      Object.assign(button.style, { display: 'block', width: '100%', textAlign: 'left', color: 'inherit', background: '#303026', border: '0', margin: '3px 0', padding: '7px', cursor: enabled ? 'pointer' : 'default', opacity: enabled ? '1' : '.45' })
      button.onclick = () => { this.closeContextMenu(); action() }
      menu.appendChild(button)
    }
    if (import.meta.env.DEV && !own) {
      const object=npcId===null?this.findEnvironmentObject(point.x,point.y):undefined
      const target:Target|undefined=npcId!==null?{kind:'npc',id:npcId,model:this.npcModels.get(npcId)??'human'}:object?{kind:'object',id:object.id,model:object.asset.key}:undefined
      if(target&&hasInteraction(target)) {
        const actor=()=>target.kind==='npc'?this.npcs.get(target.id):this.environmentObjects.get(target.id)
        const nearby=()=>{const current=actor();return !!current&&Math.hypot(this.player.x-current.x,this.player.y-current.y)<=100}
        title.textContent=target.kind==='object'?`Objeto ${target.id}`:title.textContent
        add(nearby()?'Interagir (VeltLogic)':'Interagir — aproxime-se',()=>{if(nearby())interactLogic(target)},nearby())
      }
    }
    if (npcId !== null) {
      add('Selecionar alvo', () => this.setTargetNpc(npcId))
    } else if (own) {
      const resting = this.isSeated || !!this.seatTransition
      add(resting ? 'Levantar' : 'Descansar', () => resting ? this.standFromSeat() : this.startRest(), !this.isMounted && this.jumpMs < 0 && !this.isCrouched && !this.crouchTransition && this.seatTransition !== 'up')
      if (!resting) add(this.isCrouched ? 'Levantar' : 'Agachar', () => this.toggleCrouch(), !this.isMounted && this.jumpMs < 0 && !this.crouchTransition)
      add(this.isMounted ? 'Desmontar' : 'Montar', () => this.togglePlayerMount(), this.jumpMs < 0)
    } else {
      add('Mover até aqui', () => {
        if (!this.canMoveTo(point.x, point.y)) return
        this.standFromSeat()
        this.clearDestination()
        this.destination = new Phaser.Math.Vector2(point.x, point.y)
        this.destinationMarker.setPosition(point.x, point.y).setVisible(true)
      }, this.canMoveTo(point.x, point.y))
    }
    document.body.appendChild(menu)
    const bounds = this.game.canvas.getBoundingClientRect()
    const px = bounds.left + pointer.x * bounds.width / this.scale.width
    const py = bounds.top + pointer.y * bounds.height / this.scale.height
    menu.style.left = `${Math.max(0, Math.min(px, window.innerWidth - menu.offsetWidth))}px`
    menu.style.top = `${Math.max(0, Math.min(py, window.innerHeight - menu.offsetHeight))}px`
  }

  private togglePlayerMount() {
    if (!this.player || !this.persistenceReady || this.jumpMs >= 0 || this.crouchTransition) return
    if (this.isSeated || this.seatTransition) { this.standFromSeat(); return }
    const nextMounted = !this.isMounted
    if (!this.canMoveTo(this.player.x, this.player.y, nextMounted)) return

    this.isMounted = nextMounted
    this.isSeated = false
    this.isCrouched = false
    this.walkDistance = 0
    this.walkIdleMs = 100
    this.clearDestination()
    this.applyPlayerAppearance()
    if (!nextMounted) this.showHumanFrame('idle', 0)
    this.drawStamina()
  }

  private updateMovement(delta: number) {
    if (!this.player) return

    this.movementMode = 'idle'
    if (this.seatTransition) return
    if (this.crouchKey && Phaser.Input.Keyboard.JustDown(this.crouchKey) && !this.isMounted && this.jumpMs < 0) {
      this.toggleCrouch()
      return
    }

    const { x: horizontal, y: vertical } = this.readDirectionInput()

    if (this.isSeated) {
      if (horizontal || vertical || this.destination) this.standFromSeat()
      return
    }
    // O teclado tem prioridade; o pedido de corrida por clique vale só para o destino atual.
    if (horizontal || vertical) this.clearDestination()
    if (!this.isMounted && this.exhausted) this.destinationRun = false
    const wantsRun = (this.movementKeys?.SHIFT.isDown ?? false) ||
      (!!this.destination && this.destinationRun)
    const isRunning = wantsRun && this.jumpMs < 0 && (this.isMounted || !this.exhausted)
    if (this.isCrouched && this.exhausted) {
      this.clearDestination()
      return
    }
    this.movementMode = this.isMounted ? 'mount' : this.isCrouched ? (isRunning ? 'crouch-run' : 'crouch') : isRunning ? 'run' : 'walk'
    const speed = this.isMounted
      ? (isRunning ? 220 : 160)
      : this.isCrouched ? (isRunning ? 65 : 40) : (isRunning ? 120 : 72)

    const step =
      speed * (this.npcEditorEnabled ? this.editorSpeed : 1) * Math.min(delta, 50) / 1000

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
        // Um destino muito próximo pode ser atingido antes do segundo clique.
        this.clearDestination(true)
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

      if (Math.hypot(this.destination.x - this.player.x, this.destination.y - this.player.y) <= 1) {
        this.clearDestination(true)
      } else if (moved < 0.01) {
        this.clearDestination()
      }
    }
  }

  // Retira as margens transparentes dos sprites sem editar os PNGs.
  private prepareActorTexture(sourceKey: string, key: string) {
    if (this.textures.exists(key)) return
    if (!this.textures.exists(sourceKey)) {
      throw new Error(`Sprite não encontrado: ${sourceKey}`)
    }
    const source = this.textures.get(sourceKey).getSourceImage() as HTMLImageElement
    const canvas = document.createElement('canvas')
    canvas.width = source.width
    canvas.height = source.height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Não foi possível preparar o sprite.')
    ctx.drawImage(source, 0, 0)
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    let left = canvas.width, top = canvas.height, right = -1, bottom = -1
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        if (pixels[(y * canvas.width + x) * 4 + 3] < 32) continue
        left = Math.min(left, x)
        top = Math.min(top, y)
        right = Math.max(right, x)
        bottom = Math.max(bottom, y)
      }
    }
    if (right < left || bottom < top) throw new Error(`Sprite vazio: ${sourceKey}`)
    const width = right - left + 1
    const height = bottom - top + 1
    const texture = this.textures.createCanvas(key, width, height)
    if (!texture) throw new Error(`Não foi possível criar ${key}`)
    texture.getContext().drawImage(canvas, left, top, width, height, 0, 0, width, height)
    texture.refresh()
    texture.setFilter(Phaser.Textures.FilterMode.LINEAR)
  }

// Alvo de jogo independente da seleção de edição de NPCs.
private publishTarget() {
  const id = this.targetNpcId
  const object = this.targetObjectId === null ? undefined : this.environmentObjects.get(this.targetObjectId)
  const objectNames: Record<string, [string, string]> = {
    'oak-adult': ['Carvalho adulto', 'Vegetação'], 'oak-young': ['Carvalho jovem', 'Vegetação'],
    pine: ['Pinheiro', 'Vegetação'], bush: ['Arbusto', 'Vegetação'], 'ground-plants': ['Plantas rasteiras', 'Vegetação'],
    rock: ['Pedra pequena', 'Rochas'], 'rock-large': ['Pedra grande', 'Rochas'], 'fallen-log': ['Tronco caído', 'Objetos naturais'],
  }
  if (object && this.npcEditorEnabled) {
    const pilot = ambientCatalog.find(asset => asset.key === object.asset.key)
    const [name, category] = pilot ? [pilot.name, pilot.category] : (objectNames[object.asset.key] ?? [object.asset.key, 'Objeto'])
    window.dispatchEvent(new CustomEvent('bloodvelt:target-changed', { detail: {
      id: object.id, name, category, kind: 'Objeto', image: ambientVisualUrl(object.asset.key) ?? `/game/sprites/environment/${object.asset.key}.png`,
      collision: !!object.collider, x: Math.round(object.x), y: Math.round(object.y),
    } }))
    return
  }
  window.dispatchEvent(new CustomEvent('bloodvelt:target-changed', {
    detail: id === null ? null : {
      id, name: `${this.npcModels.get(id) === 'ranger' ? 'Patrulheiro' : 'Aventureiro'} ${id}`, race: 'Humano', level: 1,
      model: this.npcModels.get(id) === 'ranger' ? 'ranger' : 'human',
      kind: 'NPC', disposition: 'Neutro',
      health: 100, maxHealth: 100, mana: 100, maxMana: 100,
    },
  }))
}

private setTargetNpc(id: number | null) {
  this.targetObjectId = null
  const npc = id === null ? undefined : this.npcs.get(id)
  this.targetNpcId = npc ? id : null
  this.targetRing?.destroy()
  this.targetRing = undefined
  if (npc) {
    this.targetRing = this.add.ellipse(npc.x, npc.y, 32, 14, 0xc2a779, 0.10)
      .setStrokeStyle(2, 0xc2a779, 1)
    this.minimap.ignore(this.targetRing)
    this.hudCamera.ignore(this.targetRing)
    this.updateTargetRing()
  }
  this.publishTarget()
}

private updateTargetRing() {
  if (this.targetNpcId === null || !this.targetRing) return
  const npc = this.npcs.get(this.targetNpcId)
  if (!npc) { this.setTargetNpc(null); return }
  this.targetRing.setPosition(npc.x, npc.y)
  this.targetRing.setDepth(this.actorDepth(npc.y) - 0.0000001)
  // Evita sobreposição com o círculo dourado do editor.
  this.targetRing.setVisible(!(this.npcEditorEnabled && this.selectedNpcId === this.targetNpcId))
}

private setEditorTeleport(enabled: boolean) {
  if (enabled) this.stopTerrainBrush()
  this.teleportEnabled = enabled && this.npcEditorEnabled && import.meta.env.DEV
  this.teleportGhost?.destroy()
  this.teleportGhost = undefined
  if (this.teleportEnabled) {
    this.setPlacementModel(null)
    this.clearDestination()
    this.closeContextMenu()
    this.teleportGhost = this.add.image(0, 0, this.player.texture.key, this.player.frame.name).setAlpha(0.65).setVisible(false)
    this.minimap.ignore(this.teleportGhost)
    this.hudCamera.ignore(this.teleportGhost)
  }
  window.dispatchEvent(new CustomEvent('bloodvelt:editor-teleport-state', { detail: this.teleportEnabled }))
}

private updateTeleportGhost(pointer: Phaser.Input.Pointer) {
  const ghost = this.teleportGhost
  if (!ghost || !this.teleportEnabled) return
  if (pointer.x < 0 || pointer.y < 0 || pointer.x >= this.scale.width || pointer.y >= this.scale.height ||
    (pointer.x >= 12 && pointer.x <= 132 && pointer.y >= 12 && pointer.y <= 152)) {
    ghost.setVisible(false); return
  }
  const point = this.screenToWorld(pointer.x, pointer.y)
  ghost.setTexture(this.player.texture.key, this.player.frame.name)
    .setOrigin(this.player.originX, this.player.originY).setScale(this.player.scaleX, this.player.scaleY)
    .setFlipX(this.player.flipX).setPosition(point.x, point.y).setDepth(this.actorDepth(point.y) + 0.000001)
    .setTint(this.canTeleportTo(point.x, point.y) ? 0x92ef9a : 0xff6666).setVisible(true)
}

private canTeleportTo(x: number, y: number) {
  return this.jumpMs < 0 && !this.seatTransition && !this.crouchTransition && this.validPlayerPosition(x, y, this.isMounted)
}

private publishEditorNav() {
  window.dispatchEvent(new CustomEvent('bloodvelt:editor-nav-state', { detail: { x: Math.round(this.player.x), y: Math.round(this.player.y), zoom: Math.round(this.cameras.main.zoom * 100), followMs: this.cameraFollowMs } }))
}

private editorDirectTeleport(data: { kind: string; x?: number; y?: number; id?: number }) {
  if (!this.npcEditorEnabled || !import.meta.env.DEV || !data) return
  const result = (message: string) => window.dispatchEvent(new CustomEvent('bloodvelt:editor-nav-result', { detail: message }))
  let destination: { x: number; y: number } | undefined
  if (data.kind === 'coords') {
    if (typeof data.x !== 'number' || typeof data.y !== 'number' || !this.canTeleportTo(data.x, data.y)) { result('Coordenadas bloqueadas ou inválidas.'); return }
    destination = { x: data.x, y: data.y }
  } else if (data.kind === 'npc' || data.kind === 'object') {
    if (typeof data.id !== 'number' || !Number.isSafeInteger(data.id) || data.id < 1) { result('ID inválido.'); return }
    const entity = data.kind === 'npc' ? this.npcs.get(data.id) : this.environmentObjects.get(data.id)
    if (!entity) { result('Entidade não encontrada.'); return }
    for (let radius = 24; radius <= 300 && !destination; radius += 12) {
      for (let i = 0; i < 24; i++) {
        const angle = i * Math.PI / 12
        const x = entity.x + Math.cos(angle) * radius, y = entity.y + Math.sin(angle) * radius
        if (this.canTeleportTo(x, y)) { destination = { x, y }; break }
      }
    }
  }
  if (!destination) { result('Nenhum destino válido encontrado.'); return }
  this.setEditorTeleport(false)
  this.setPlacementModel(null)
  this.teleportPlayer(destination.x, destination.y, true)
  this.publishEditorNav()
  result('Teleporte concluído.')
}

private teleportPlayer(x: number, y: number, direct = false) {
  if (!this.npcEditorEnabled || !import.meta.env.DEV || (!direct && !this.teleportEnabled) || !this.canTeleportTo(x, y)) return

  this.clearDestination()
  this.closeContextMenu()
  this.player.setPosition(x, y).setDepth(this.actorDepth(y))
  this.playerShadow.setPosition(x, y)
  this.previousSpeed = this.previousDX = this.previousDY = 0
  this.cameras.main.centerOn(x, y)
  this.savePlayer()
}

private setPlacementModel(model: string | null) {
  if (model !== null) this.stopTerrainBrush()
  if (model !== null && this.teleportEnabled) this.setEditorTeleport(false)
  this.cancelObjectMove()
  this.cancelNpcMove()
  this.selectEnvironmentObject(null)
  this.placementModel = this.npcEditorEnabled && (['human','ranger'].includes(model ?? '') || environmentAssets.some(asset => asset.key === model)) ? model : null
  this.placementGhost?.destroy()
  this.placementGhost = undefined
  if (this.placementModel) {
    this.selectNpc(null)
    this.clearDestination()
    this.placementDirection = 0
    this.objectFlip = false
    this.objectYaw = 0
    const modelKey = this.placementModel
    const makeGhost = () => {
      if (this.placementModel !== modelKey || !this.npcEditorEnabled || !this.sys.isActive() || this.placementGhost) return
      const asset = environmentAssets.find(a => a.key === modelKey)
      const renderState = asset ? this.environmentRenderState(asset, this.objectFlip, this.objectYaw) : undefined
      const ghost = asset ? this.add.image(0, 0, renderState?.textureKey ?? this.environmentVisual(asset).key) : this.add.image(0, 0, 'human-idle', 'frame-0')
      ghost.setAlpha(0.55).setVisible(false)
      this.minimap.ignore(ghost)
      this.hudCamera.ignore(ghost)
      this.placementGhost = ghost
    }
    const resource = ambientCatalog.find(a => a.key === modelKey)
    if (resource && !this.textures.exists(resource.key)) {
      const image = new Image()
      image.onload = () => {
        if (!this.sys.isActive()) return
        if (!this.textures.exists(resource.key)) this.textures.addImage(resource.key, image)
        makeGhost()
      }
      image.onerror = () => {
        if (this.placementModel === modelKey && this.sys.isActive()) {
          this.setPlacementModel(null)
          window.dispatchEvent(new CustomEvent('bloodvelt:editor-nav-result', {detail: 'Não foi possível carregar o recurso ambiental.'}))
        }
      }
      image.src = resource.url
    } else makeGhost()
  }
  window.dispatchEvent(new CustomEvent('bloodvelt:placement-state', {
    detail: this.placementModel,
  }))
}

private updatePlacementGhost(pointer: { x: number; y: number }) {
  const ghost = this.placementGhost
  if (!ghost || (!this.placementModel && !this.movingObject)) return
  // A região do minimapa não aceita posicionamento.
  if (pointer.x < 0 || pointer.y < 0 || pointer.x >= this.scale.width ||
      pointer.y >= this.scale.height ||
      (pointer.x >= 12 && pointer.x <= 132 && pointer.y >= 12 && pointer.y <= 152)) {
    ghost.setVisible(false)
    return
  }
  const point = this.screenToWorld(pointer.x, pointer.y)
  const asset = this.movingObject?.asset ?? environmentAssets.find(item => item.key === this.placementModel)
  if (asset) {
    const variation = this.movingObject?.variation ?? 1
    const state = this.environmentRenderState(asset, this.objectFlip, this.objectYaw)
    if (ghost.texture.key !== state.textureKey) ghost.setTexture(state.textureKey)
    ghost.setOrigin(0.5, state.foot).setScale(this.environmentScale(asset, ghost, variation)).setFlipX(this.objectFlip)
      .setPosition(point.x, point.y).setDepth(this.actorDepth(point.y) + 0.000001)
      .setTint(this.canPlaceObject(asset, point.x, point.y, variation, this.movingObject?.id, this.objectYaw) ? 0x92ef9a : 0xff6666).setVisible(true)
    return
  }
  this.applyNpcVisual(ghost, this.placementDirection, this.placementModel ?? 'human')
  ghost.setPosition(point.x, point.y).setDepth(this.actorDepth(point.y) + 0.000001)
    .setTint(this.canPlaceNpc(point.x, point.y) ? 0x92ef9a : 0xff6666)
    .setVisible(true)
}

public setNpcEditorEnabled(enabled: boolean) {
  this.npcEditorEnabled = enabled && import.meta.env.DEV
  if (!this.npcEditorEnabled) { this.stopV3Preview(); this.stopTerrainBrush() }
  if (this.npcEditorEnabled) this.publishEditorNav()

  if (!this.npcEditorEnabled) {
    this.editorSpeed = 1
    this.cameras.main.setZoom(Phaser.Math.Clamp(this.cameras.main.zoom, 0.91, 1.53))
    this.setEditorTeleport(false)
    this.setPlacementModel(null)
    this.selectNpc(null)
    this.selectEnvironmentObject(null)
    this.setTargetNpc(null)
    this.closeContextMenu()
  }

  this.publishNpcState()
}

public publishNpcState() {
  window.dispatchEvent(
    new CustomEvent('bloodvelt:npc-state', {
      detail: {
        ids: Array.from(this.npcs.keys()),
        models: Object.fromEntries(this.npcModels),
        selectedId: this.selectedNpcId,
        appearance: normalizeAppearance(this.selectedNpcId === null ? null : this.npcAppearances.get(this.selectedNpcId)),
      },
    })
  )
}

public selectNpc(id: number | null) {
  this.cancelNpcMove()
  if (id !== null) { this.cancelObjectMove(); this.selectEnvironmentObject(null) }
  this.saveNpcs()
  
  const npc = id === null ? undefined : this.npcs.get(id)

  this.selectedNpcId = npc ? id : null

  if (this.npcSelection) {
    this.npcSelection.destroy()
    this.npcSelection = undefined
  }

  if (npc && this.npcEditorEnabled) {
    this.npcSelection = this.add.ellipse(
      npc.x,
      npc.y,
      36,
      16,
      0xc2a779,
      0.15
    )

    this.npcSelection.setStrokeStyle(2, 0xe1c58b)
    this.npcSelection.setDepth(this.actorDepth(npc.y) - 0.0000001)

    this.minimap.ignore(this.npcSelection)
    this.hudCamera.ignore(this.npcSelection)
  }

  this.publishNpcState()
}

private beginNpcMove(id: number) {
  const npc = this.npcs.get(id)
  if (!npc || !this.npcEditorEnabled) return
  this.cancelNpcMove()
  const ghost = this.add.image(npc.x, npc.y, 'human-idle', 'frame-0').setAlpha(0.65)
  this.minimap.ignore(ghost)
  this.hudCamera.ignore(ghost)
  this.movingNpc = { id, direction: this.npcDirections.get(id) ?? 0, ghost }
  npc.setAlpha(0.25)
  this.clearDestination()
  window.dispatchEvent(new CustomEvent('bloodvelt:npc-move-state', { detail: id }))
}

private updateNpcMoveGhost(pointer: { x: number; y: number }) {
  const move = this.movingNpc
  if (!move) return
  const { ghost, id, direction } = move
  if (pointer.x < 0 || pointer.y < 0 || pointer.x >= this.scale.width ||
      pointer.y >= this.scale.height ||
      (pointer.x >= 12 && pointer.x <= 132 && pointer.y >= 12 && pointer.y <= 152)) {
    ghost.setVisible(false)
    return
  }
  const point = this.screenToWorld(pointer.x, pointer.y)
  this.applyNpcVisual(ghost, direction, this.npcModels.get(id))
  const appearance = normalizeAppearance(this.npcAppearances.get(id))
  ghost.setScale(ghost.scaleX * bodyPresets[appearance.body], ghost.scaleY * heightPresets[appearance.height])
  ghost.setPosition(point.x, point.y).setDepth(this.actorDepth(point.y) + 0.000001)
    .setTint(this.canPlaceNpc(point.x, point.y, id) ? 0x92ef9a : 0xff6666).setVisible(true)
}

private confirmNpcMove(x: number, y: number) {
  const move = this.movingNpc
  if (!move || !this.canPlaceNpc(x, y, move.id)) return
  const npc = this.npcs.get(move.id)
  if (!npc) { this.cancelNpcMove(); return }
  npc.setPosition(x, y).setDepth(this.actorDepth(y))
  this.applyNpcDirection(move.id, move.direction)
  this.npcSelection?.setPosition(x, y).setDepth(this.actorDepth(y) - 0.0000001)
  this.cancelNpcMove()
  this.npcStorageDirty = true
  this.saveNpcs()
  this.publishNpcState()
}

private cancelNpcMove() {
  const move = this.movingNpc
  if (!move) return
  this.movingNpc = undefined
  this.npcs.get(move.id)?.setAlpha(1)
  move.ghost.destroy()
  window.dispatchEvent(new CustomEvent('bloodvelt:npc-move-state', { detail: null }))
}

private findNpcAt(x: number, y: number): number | null {
  const candidates = Array.from(this.npcs.entries())
    .sort((a, b) => this.worldCamera?.compareVisualDepth(b[1], a[1]) ?? b[1].depth - a[1].depth)

  for (const [id, npc] of candidates) {
    if (!npc.visible || !npc.active || npc.alpha <= 0) continue
    const hit = this.worldCamera?.spriteHitPoint(npc, x, y) ?? { x, y }
    if (npc.getBounds().contains(hit.x, hit.y)) {
      return id
    }
  }

  return null
}

private rotateSelectedNpc(step: number) {
  if (this.selectedNpcId === null) return
  const id = this.selectedNpcId
  if (!this.npcs.has(id)) return

  const direction = ((this.npcDirections.get(id) ?? 0) + step + 8) % 8
  this.applyNpcDirection(id, direction)
  this.npcStorageDirty = true
  this.saveNpcs()
}

private applyNpcDirection(id: number, direction: number) {
  const npc = this.npcs.get(id)
  if (!npc) return

  const previous = this.npcDirections.get(id) === direction ? this.npcRenderedDirections.get(id) : undefined
  const visual = this.worldCamera?.directionIndex(direction, previous) ?? direction
  this.applyNpcVisual(npc, visual, this.npcModels.get(id), true, true)
  const appearance = normalizeAppearance(this.npcAppearances.get(id))
  npc.setScale(npc.scaleX * bodyPresets[appearance.body], npc.scaleY * heightPresets[appearance.height])
  this.npcDirections.set(id, direction)
  this.npcRenderedDirections.set(id, visual)
}

private applyNpcVisual(npc: Phaser.GameObjects.Image, direction: number, model = 'human', animated = false, alreadyProjected = false) {
  if (!alreadyProjected) direction = this.worldCamera?.directionIndex(direction) ?? direction
  const idle = rangerClips[0]
  const rangerFrame = animated ? Math.floor(this.time.now * idle.fps / 1000) % idle.frames : 0
  if (model === 'ranger' && this.showRanger(npc, 'Idle_Loop', ['east','southeast','south','southwest','west','northwest','north','northeast'][direction], rangerFrame)) return
  const directions = [
    'east', 'southeast', 'south', 'southeast',
    'east', 'northeast', 'north', 'northeast',
  ]
  const facing = directions[direction]
  const texture = facing === 'east' ? 'human-idle' : `human-idle-${facing}`

  const frame = animated ? Math.floor(this.time.now * 4 / 1000) % this.humanFrameCount(facing === 'east' ? 'idle' : `idle-${facing}`) : 0
  const frameName = `frame-${frame}`
  if (npc.texture.key !== texture || npc.frame.name !== frameName) npc.setTexture(texture, frameName)
  npc.setFlipX([3, 4, 5].includes(direction))
  const diagonal = facing === 'northeast'
  // Mesma calibração do personagem principal (showHumanFrame).
  npc.setScale(diagonal ? 0.40 * 1.40 : 0.40, diagonal ? 0.40 * 1.25 : 0.40 * 1.11)
  npc.setOrigin(0.5, 240 / 256)
}

private spawnNpc(id: number, x: number, y: number, direction: number, appearance?: NpcAppearance, model = 'human') {
  this.npcModels.set(id, model)
  this.npcAppearances.set(id, normalizeAppearance(appearance))
  const npc = this.add.image(x, y, 'human-idle', 'frame-0')
  npc.setDepth(this.actorDepth(y))
  this.minimap.ignore(npc)
  this.hudCamera.ignore(npc)
  this.npcs.set(id, npc)
  this.applyNpcDirection(id, direction)
}

private saveNpcs() {
  if (!import.meta.env.DEV || !this.npcStorageDirty) return
  try {
    const npcs = Array.from(this.npcs, ([id, npc]) => ({
      id,
      model: this.npcModels.get(id) ?? 'human',
      x: npc.x,
      y: npc.y,
      direction: this.npcDirections.get(id) ?? 0,
      appearance: normalizeAppearance(this.npcAppearances.get(id)),
    }))
    localStorage.setItem(this.npcStorageKey, JSON.stringify({
      version: 1,
      nextId: this.nextNpcId,
      npcs,
    }))
    this.npcStorageDirty = false
  } catch (error) {
    console.warn('Bloodvelt: não foi possível salvar os NPCs.', error)
  }
}

private restoreNpcs() {
  if (!import.meta.env.DEV) return
  try {
    const raw = localStorage.getItem(this.npcStorageKey)
    if (raw === null) {
      for (const [gx, gy] of [[14, 13], [19, 15], [17, 22]]) {
        const point = this.tileCenter(gx, gy)
        if (this.canMoveOnTerrain(point.x, point.y, false)) this.spawnNpc(this.nextNpcId++, point.x, point.y, 0)
      }
      this.npcStorageDirty = true
      this.saveNpcs()
      this.publishNpcState()
      return
    }
    const data = JSON.parse(raw)
    if (!data || data.version !== 1 || !Array.isArray(data.npcs)) {
      console.warn('Bloodvelt: formato de NPCs salvos inválido.')
      return
    }
    let nextId = Number.isSafeInteger(data.nextId) && data.nextId > 0 && data.nextId < Number.MAX_SAFE_INTEGER
      ? data.nextId : 1
    for (const entry of data.npcs) {
      if (!entry || !Number.isSafeInteger(entry.id) || entry.id < 1 || entry.id >= Number.MAX_SAFE_INTEGER - 1 ||
          !['human','ranger'].includes(entry.model) || !Number.isFinite(entry.x) || !Number.isFinite(entry.y) ||
          !Number.isInteger(entry.direction) || entry.direction < 0 || entry.direction > 7) {
        console.warn('Bloodvelt: registro de NPC inválido ignorado.')
        continue
      }
      nextId = Math.max(nextId, entry.id + 1)
      if (this.npcs.has(entry.id) || !this.canMoveOnTerrain(entry.x, entry.y, false)) {
        console.warn('Bloodvelt: NPC duplicado ou em terreno inválido ignorado.', entry.id)
        continue
      }
      this.spawnNpc(entry.id, entry.x, entry.y, entry.direction, normalizeAppearance(entry.appearance), entry.model)
    }
    this.nextNpcId = nextId
    this.publishNpcState()
  } catch (error) {
    console.warn('Bloodvelt: não foi possível restaurar os NPCs.', error)
  }
}

public addNpc(x: number, y: number, direction = 0, model = 'human'): number | null {
  if (!this.player || !this.canPlaceNpc(x, y)) return null
  const id = this.nextNpcId++
  this.spawnNpc(id, x, y, direction, undefined, model)
  this.npcStorageDirty = true
  this.saveNpcs()
  this.selectNpc(id)
  return id
}

public removeNpc(id: number): boolean {
  const npc = this.npcs.get(id)
  if (!npc) return false
  if (this.movingNpc?.id === id) this.cancelNpcMove()
  if (this.targetNpcId === id) this.setTargetNpc(null)
  npc.destroy()
  this.npcs.delete(id)
  this.npcDirections.delete(id)
  this.npcRenderedDirections.delete(id)
  if(import.meta.env.DEV) forgetTarget({kind:'npc',id,model:this.npcModels.get(id)??'human'})
  this.npcModels.delete(id)
  this.npcAppearances.delete(id)
  this.npcStorageDirty = true
  this.saveNpcs()
  if (this.selectedNpcId === id) {
    this.selectNpc(null)
  } else {
    this.publishNpcState()
  }
  return true
}


  private applyPlayerAppearance() {
    this.player.setTexture(this.isMounted ? 'player-mounted' : 'player-base')
    const height = this.isMounted ? 94 : 64
    this.player.setScale(height / this.player.height)
    this.player.setOrigin(0.5, 1)
    this.player.setDepth(this.actorDepth(this.player.y))
  }

  private finishTerrainStroke() {
    this.terrainPainting = false; this.terrainLastPoint = undefined; this.continuousTerrain?.save()
  }

  private stopTerrainBrush() {
    this.finishTerrainStroke(); this.terrainBrush = undefined; this.terrainCursor?.setVisible(false)
    window.dispatchEvent(new CustomEvent('bloodvelt:terrain-state', { detail: null }))
  }

  private setTerrainBrush(brush: TerrainBrush | null) {
    if (!brush) { this.stopTerrainBrush(); return }
    if (!import.meta.env.DEV || !this.npcEditorEnabled || !this.continuousTerrain || !['grass','dirt'].includes(brush.material) || !Number.isFinite(brush.radius)) return
    this.finishTerrainStroke(); this.setPlacementModel(null); this.setEditorTeleport(false); this.clearDestination(); this.closeContextMenu()
    this.terrainBrush = { material: brush.material, radius: Phaser.Math.Clamp(brush.radius, 12, 160) }
    window.dispatchEvent(new CustomEvent('bloodvelt:terrain-state', { detail: this.terrainBrush }))
  }

  private paintTerrainPointer(pointer: Phaser.Input.Pointer) {
    const brush = this.terrainBrush, cursor = this.terrainCursor
    if (!brush || !cursor) return
    const point = this.screenToWorld(pointer.x, pointer.y)
    const valid = (x: number, y: number) => {
      const g = this.worldToGrid(x,y), sector = this.sectorAt(g.x,g.y)
      if (!sector) return false
      const ix = g.x-sector.gridX, iy = g.y-sector.gridY
      const ground = sector.map.getLayer('Ground')?.data[iy]?.[ix]?.index ?? -1
      const road = sector.map.getLayer('Road')?.data[iy]?.[ix]?.index ?? -1
      const water = sector.map.getLayer('Water')?.data[iy]?.[ix]?.index ?? -1
      return water < 1 && ground > 0 && (ground <= 4 || (road >= 5 && road <= 12))
    }
    const allowed = valid(point.x,point.y)
    cursor.clear().lineStyle(2 / this.cameras.main.zoom, allowed ? 0xffe6a3 : 0xff6666, 0.95).strokeCircle(point.x,point.y,brush.radius).setVisible(true)
    if (!pointer.isDown) { this.finishTerrainStroke(); return }
    if (!this.terrainPainting || !allowed) { this.terrainLastPoint = undefined; return }
    const previous = this.terrainLastPoint ?? point
    const distance = Math.hypot(point.x-previous.x,point.y-previous.y)
    const step = Math.max(4,brush.radius*0.35)
    if (this.terrainLastPoint && distance < step) return
    const count = Math.max(1,Math.min(100,Math.ceil(distance/step)))
    for (let i=1;i<=count;i++) {
      const x=previous.x+(point.x-previous.x)*i/count, y=previous.y+(point.y-previous.y)*i/count
      if (valid(x,y) && !this.continuousTerrain?.paint(x,y,brush)) {
        this.finishTerrainStroke(); window.dispatchEvent(new CustomEvent('bloodvelt:terrain-message',{detail:'Limite de pintura desta versão atingido.'})); break
      }
    }
    if (this.terrainPainting) this.terrainLastPoint = {x:point.x,y:point.y}
  }

  private prepareHDTerrain() {
    const texture = this.textures.get('terrain-hd')
    const source = texture.getSourceImage()
    if (source.width !== 2048 || source.height !== 1024) {
      throw new Error('Atlas HD precisa ter 2048 x 1024 pixels.')
    }
    const key='terrain-hd-f283'
    if(!this.textures.exists(key)&&source instanceof HTMLImageElement){
      const detail=detailSource(source,512,256)
      if(detail instanceof HTMLCanvasElement){const refined=this.textures.createCanvas(key,detail.width,detail.height);if(refined){refined.getContext().drawImage(detail,0,0);refined.refresh()}}
    }
    const targets=[texture];if(this.textures.exists(key))targets.push(this.textures.get(key))
    for(const target of targets){target.setFilter(Phaser.Textures.FilterMode.LINEAR);for(let i=0;i<16;i++){const frame=`tile-${i+1}`;if(!target.has(frame))target.add(frame,0,(i%4)*512,Math.floor(i/4)*256,512,256)}}
  }

  private renderHDSector(sector: WorldSector) {
    const names = ['Ground', 'Road', 'Water', 'Details']
    for (let depth = 0; depth < names.length; depth++) {
      const layer = sector.map.getLayer(names[depth])
      if (!layer) continue
      for (let y = 0; y < sector.map.height; y++) {
        for (let x = 0; x < sector.map.width; x++) {
          const tile = layer.data[y]?.[x]
          if (!tile || tile.index < 1 || tile.index > 16) continue
          // Grama e terra pertencem exclusivamente à camada contínua.
          const groundIndex = sector.map.getLayer('Ground')?.data[y]?.[x]?.index ?? -1
          const roadIndex = sector.map.getLayer('Road')?.data[y]?.[x]?.index ?? -1
          const continuous = groundIndex >= 1 && (groundIndex <= 4 || (roadIndex >= 5 && roadIndex <= 12))
          if (continuous && (names[depth] === 'Ground' || (names[depth] === 'Road' && roadIndex >= 5 && roadIndex <= 12))) continue
          const center = this.tileCenter(sector.gridX + x, sector.gridY + y)
          const frame = this.forestTerrainFrame(names[depth], tile.index, sector.gridX + x, sector.gridY + y)
          const sprite = this.add.image(center.x, center.y, this.textures.exists('terrain-hd-f283')?'terrain-hd-f283':'terrain-hd', `tile-${frame}`)
          sprite.setDisplaySize(sector.map.tileWidth, sector.map.tileHeight)
          sprite.setDepth(depth)
          sprite.setAlpha(tile.alpha)
          sprite.setFlip(tile.flipX, tile.flipY)
          sprite.setRotation(tile.rotation)
          this.hudCamera.ignore(sprite)
          this.minimap.ignore(sprite)
        }
      }
    }
  }

  // Margens visuais sobre o terreno existente; não alteram o mapa lógico.
  private renderTerrainBorders() {
    const source = this.textures.get('terrain-hd').getSourceImage() as HTMLImageElement
    const w = 512, h = 256
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]]
    const tileAt = (name: string, gx: number, gy: number) => {
      const sector = this.sectorAt(gx, gy)
      if (!sector) return -1
      return sector.map.getLayer(name)?.data[gy - sector.gridY]?.[gx - sector.gridX]?.index ?? -1
    }
    // Sobreposições dos dois lados da margem, com largura e opacidade variáveis.
    const edgeTexture = (kind: string, mask: number, variant: number) => {
      const key = `terrain-border-v6-${kind}-${mask}-${variant}`
      if (this.textures.exists(key)) return key
      const texture = this.textures.createCanvas(key, w, h)
      if (!texture) throw new Error('Não foi possível criar margem.')
      const ctx = texture.getContext()
      const grass = kind === 'road-inside'
      ctx.drawImage(source, variant * w, grass ? 0 : h, w, h, 0, 0, w, h)
      const pixels = ctx.getImageData(0, 0, w, h)
      for (let py = 0; py < h; py++) {
        for (let px = 0; px < w; px++) {
          const u = (px + 0.5 - w / 2) / w + (py + 0.5) / h
          const v = -(px + 0.5 - w / 2) / w + (py + 0.5) / h
          const i = (py * w + px) * 4
          if (u < 0 || u > 1 || v < 0 || v > 1) {
            pixels.data[i + 3] = 0
            continue
          }
          const distances = [u, 1 - u, v, 1 - v]
          let opacity = 0
          for (let side = 0; side < 4; side++) {
            if (!(mask & (1 << side))) continue
            const t = side < 2 ? v : u
            const wave = Math.sin(t * Math.PI * 2) * 0.065 + Math.sin(t * Math.PI * 6) * 0.034 + Math.sin(t * Math.PI * 14) * 0.013
            const base = kind === 'water-inside' ? 0.12 : kind === 'water-outside' ? 0.23 : kind === 'road-inside' ? 0.25 : 0.17
            const grain = Math.sin(u * 187 + v * 91) * Math.sin(v * 153 - u * 57) * 0.014
            const width = Math.max(0.035, base + wave + grain)
            const fade = kind === 'water-inside' ? 0.055 : 0.17
            const a = Math.max(0, Math.min(1, (width - distances[side]) / fade))
            opacity = Math.max(opacity, a * a * (3 - 2 * a))
          }
          if (kind.startsWith('water')) {
            pixels.data[i] = Math.round(pixels.data[i] * 0.78)
            pixels.data[i + 1] = Math.round(pixels.data[i + 1] * 0.80)
            pixels.data[i + 2] = Math.round(pixels.data[i + 2] * 0.74)
          }
          pixels.data[i + 3] = Math.round(pixels.data[i + 3] * opacity * (kind === 'road-outside' ? 0.65 : 1))
        }
      }
      ctx.putImageData(pixels, 0, 0)
      texture.refresh()
      texture.setFilter(Phaser.Textures.FilterMode.LINEAR)
      return key
    }
    for (const sector of this.sectors) {
      for (let y = 0; y < sector.map.height; y++) {
        for (let x = 0; x < sector.map.width; x++) {
          const gx = sector.gridX + x, gy = sector.gridY + y
          if (tileAt('Ground', gx, gy) < 1) continue
          const water = tileAt('Water', gx, gy) > 0
          let waterMask = 0
          directions.forEach(([dx, dy], i) => {
            const nx = gx + dx, ny = gy + dy
            if (tileAt('Ground', nx, ny) < 1) return
            const nw = tileAt('Water', nx, ny) > 0
            if (water !== nw) waterMask |= 1 << i
          })
          const center = this.tileCenter(gx, gy)
          const variant = ((gx * 17 + gy * 31) % 4 + 4) % 4
          for (const [kind, mask] of [[water ? 'water-inside' : 'water-outside', waterMask]] as const) {
            if (!mask) continue
            const sprite = this.add.image(center.x, center.y, edgeTexture(kind, mask, variant))
            sprite.setDisplaySize(this.map.tileWidth, this.map.tileHeight)
            sprite.setDepth(kind.startsWith('water') ? 2.2 : 1.2)
            this.hudCamera.ignore(sprite)
            this.minimap.ignore(sprite)
          }
        }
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
    this.environmentObjects.clear()
    this.nextEnvironmentId = 1
    if (this.restoreEnvironment()) return
    const catalog = new Map(environmentAssets.map(asset => [asset.key, asset]))
    let added = 0
    for (const entry of baseMapObjects) {
      const asset = catalog.get(entry.key)
      const directional = ambientMultidirectionalFor(entry.key)
      const position = this.tileCenter(entry.gx, entry.gy)
      if (!asset || !this.textures.exists(asset.key) || (!directional || directional.views.length < 32) ||
          !this.canPlaceObject(asset, position.x, position.y, entry.variation)) {
        console.warn('Bloodvelt: objeto base nao posicionado', entry.key, entry.gx, entry.gy)
        continue
      }
      this.spawnEnvironmentObject(asset, position.x, position.y, entry.variation, false)
      added++
    }
    console.info(`Bloodvelt: mapa-base ${added}/${baseMapObjects.length} objetos posicionados.`)
    this.saveEnvironment()
  }

  // Variação visual determinística, sem alterar índices do mapa lógico.
  private forestTerrainFrame(layer: string, index: number, x: number, y: number) {
    if (index < 1 || index > 16) return index
    const variant = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 0
    if (layer === 'Ground' && index <= 4) return 1 + variant % 4
    if (layer === 'Road' && index >= 5 && index <= 12) return 5 + variant % 4
    return index
  }

  // Snapshot independente: inclui objetos originais, novos e exclusões.
  private saveEnvironment() {
    if (!import.meta.env.DEV) return
    try {
      const objects = Array.from(this.environmentObjects.values(), o => ({ id: o.id, model: o.asset.key, x: o.x, y: o.y, variation: o.variation, flip: o.flip, yaw: o.yaw }))
      localStorage.setItem(this.environmentStorageKey, JSON.stringify({ version: 1, nextId: this.nextEnvironmentId, objects }))
    } catch (error) { console.warn('Bloodvelt: não foi possível salvar o cenário.', error) }
  }

  private restoreEnvironment(): boolean {
    try {
      const raw = this.readEnvironmentSnapshot()
      if (raw === null) return false
      const data = JSON.parse(raw)
      if (data?.version !== 1 || !Array.isArray(data.objects) || data.objects.length > 50000) throw new Error('Formato inválido')
      const ids = new Set<number>()
      const records: { id: number; asset: EnvironmentAsset; x: number; y: number; variation: number; flip: boolean; yaw: number }[] = []
      for (const entry of data.objects) {
        const asset = environmentAssets.find(a => a.key === entry?.model)
        if (!asset || !Number.isSafeInteger(entry.id) || entry.id < 1 || entry.id >= Number.MAX_SAFE_INTEGER - 1 || ids.has(entry.id) ||
          !Number.isFinite(entry.x) || !Number.isFinite(entry.y) || Math.abs(entry.x) > 1000000 || Math.abs(entry.y) > 1000000 ||
          !Number.isFinite(entry.variation) || entry.variation <= 0 || entry.variation > 4 || typeof entry.flip !== 'boolean') throw new Error('Objeto inválido')
        ids.add(entry.id)
        records.push({ ...entry, asset, yaw: Number.isFinite(entry.yaw) ? normalizeAngle(entry.yaw) : 0 })
      }
      for (const o of records) {
        this.spawnEnvironmentObject(o.asset, o.x, o.y, o.variation, o.flip, o.id, o.yaw)
      }
      this.nextEnvironmentId = records.reduce((next, o) => Math.max(next, o.id + 1), 1)
      if (Number.isSafeInteger(data.nextId) && data.nextId >= this.nextEnvironmentId && data.nextId < Number.MAX_SAFE_INTEGER - 1) this.nextEnvironmentId = data.nextId
      return true
    } catch (error) {
      console.warn('Bloodvelt: cenário salvo indisponível; usando cenário original.', error)
      for (const o of this.environmentObjects.values()) for (const sprite of [...o.sprites, ...o.grounding]) sprite.destroy()
      this.environmentObjects.clear(); this.objectColliders.clear(); this.nextEnvironmentId = 1
      return false
    }
  }

  private validPlayerPosition(x: number, y: number, mounted: boolean): boolean {
    return Number.isFinite(x) && Number.isFinite(y) && this.canMoveOnTerrain(x, y, mounted) &&
      Array.from(this.npcs.values()).every(npc => this.npcFootDistance(x, y, npc.x, npc.y, mounted) >= 1)
  }

  private findSafePlayerPosition(x: number, y: number, mounted: boolean): { x: number; y: number } | undefined {
    if (this.validPlayerPosition(x, y, mounted)) return { x, y }
    for (let radius = 12; radius <= 300; radius += 12) {
      const count = Math.ceil(2 * Math.PI * radius / 12)
      for (let i = 0; i < count; i++) {
        const angle = i * 2 * Math.PI / count
        const px = x + radius * Math.cos(angle), py = y + radius * Math.sin(angle)
        if (this.validPlayerPosition(px, py, mounted)) return { x: px, y: py }
      }
    }
    return undefined
  }

  private restorePlayer(spawnX: number, spawnY: number) {
    try {
      const raw = localStorage.getItem(this.playerStorageKey)
      const data = raw === null ? null : JSON.parse(raw)
      const valid = data?.version === 1 && Number.isFinite(data.x) && Number.isFinite(data.y) && Math.abs(data.x) <= 1000000 && Math.abs(data.y) <= 1000000
      const mounted = false
      const x = valid ? data.x : spawnX, y = valid ? data.y : spawnY
      let position = this.findSafePlayerPosition(x, y, mounted)
      if (!position) position = this.findSafePlayerPosition(spawnX, spawnY, false)
      if (!position) { console.warn('Bloodvelt: nenhuma posição segura próxima encontrada.'); return }
      this.player.setPosition(position.x, position.y)
      this.playerShadow.setPosition(position.x, position.y).setScale(mounted ? 1.7 : 1)
      this.isMounted = mounted
      if (valid) {
        const directions = ['east', 'north', 'northeast', 'south', 'southeast'] as const
        const direction = directions.find(d => d === data.direction)
        this.player3DYaw=undefined
        if (direction) this.facingDirection = direction
        this.directionFlip = data.flip === true
        this.facingLeft = this.directionFlip
        if (Number.isFinite(data.stamina)) this.stamina = Phaser.Math.Clamp(data.stamina, 0, 100)
        this.exhausted = this.stamina <= 0 || (data.exhausted === true && this.stamina < 10)
      }
      this.applyPlayerAppearance()
      if (!mounted) this.showHumanFrame('idle', 0)
      else this.player.setFlipX(this.facingLeft)
    } catch (error) { console.warn('Bloodvelt: não foi possível restaurar o jogador.', error) }
  }

  private capturePlayer() {
    if (!this.player || this.jumpMs >= 0 || !this.validPlayerPosition(this.player.x, this.player.y, this.isMounted)) return
    this.stablePlayer = { x: this.player.x, y: this.player.y, direction: this.facingDirection, flip: this.directionFlip, stamina: this.stamina, exhausted: this.exhausted, mounted: this.isMounted }
  }

  private savePlayer() {
    if (!this.persistenceReady) return
    this.capturePlayer()
    if (!this.stablePlayer) return
    try {
      const serialized = JSON.stringify({ version: 1, ...this.stablePlayer })
      if (serialized !== this.lastPlayerSave) {
        localStorage.setItem(this.playerStorageKey, serialized)
        this.lastPlayerSave = serialized
      }
    } catch (error) { console.warn('Bloodvelt: não foi possível salvar o jogador.', error) }
  }

  private environmentVisual(asset: EnvironmentAsset) {
    const visual = ambientVisual(asset)
    return this.textures.exists(visual.key) ? visual : asset
  }

  private installAngularDiagnostics() {
    if (!import.meta.env.DEV) return
    const panel = document.createElement('div')
    panel.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:10000;background:#151918ed;color:#fff;border:1px solid #888;border-radius:6px;padding:10px;font:12px monospace;max-width:360px;display:none'
    const heading = document.createElement('div')
    heading.textContent = 'VeltStudio | Diagnostico angular (F8)'
    panel.appendChild(heading)
    const addToggle = (label: string, get: () => boolean, toggle: () => void) => {
      const button = document.createElement('button')
      const update = () => { button.textContent = label + ': ' + (get() ? 'ON' : 'OFF') }
      button.style.cssText = 'margin:6px 4px 4px 0;padding:5px;cursor:pointer;color:#fff;background:#343b37;border:1px solid #999'
      button.onclick = () => { toggle(); update(); this.ambientRefreshNeeded = true }
      update(); panel.appendChild(button)
    }
    addToggle('Texturas HD', () => this.forceAngularDetail, () => { this.forceAngularDetail = !this.forceAngularDetail })
    const stats = document.createElement('pre')
    stats.style.cssText = 'margin:5px 0;white-space:pre-wrap'
    panel.appendChild(stats)
    document.body.appendChild(panel)
    this.angularPanel = panel; this.angularStats = stats
    this.angularFrameTimes = []; this.angularLastFrame = 0; this.angularLastReport = 0
    const keydown = (e: KeyboardEvent) => {
      if (e.code !== 'F8' || e.repeat) return
      e.preventDefault(); panel.style.display = panel.style.display === 'none' ? 'block' : 'none'
    }
    window.addEventListener('keydown', keydown)
    this.events.once('shutdown', () => {
      window.removeEventListener('keydown', keydown); panel.remove()
      this.angularPanel = undefined; this.angularStats = undefined
    })
  }

  private updateAngularDiagnostics() {
    if (!this.angularStats || !this.angularPanel) return
    const now = performance.now()
    if (this.angularLastFrame > 0) {
      this.angularFrameTimes.push(now - this.angularLastFrame)
      if (this.angularFrameTimes.length > 120) this.angularFrameTimes.shift()
    }
    this.angularLastFrame = now
    if (this.angularPanel.style.display === 'none' || now - this.angularLastReport < 500) return
    this.angularLastReport = now
    const frames = [...this.angularFrameTimes].sort((a,b) => a-b)
    const mean = frames.reduce((a,b) => a+b, 0) / Math.max(1, frames.length)
    const p95 = frames[Math.max(0, Math.ceil(frames.length * .95) - 1)] ?? 0
    const p99 = frames[Math.max(0, Math.ceil(frames.length * .99) - 1)] ?? 0
    const slow = frames.filter(ms => ms > 25).length
    const keys = this.textures.getTextureKeys().filter(k => /-md(?:32|128)?-/.test(k))
    let bytes = 0
    for (const k of keys) { const source = this.textures.get(k).getSourceImage(); bytes += source.width * source.height * 4 }
    const levels = new Map<number, number>()
    let fallback = 0, visible = 0, proxies = 0, available128 = 0, legacy = 0
    let maxError = 0
    for (const object of this.environmentObjects.values()) {
      if (!object.sprites[0]?.visible || !this.worldCamera?.orbitIntersects(object, this.environmentVisual(object.asset).height * object.variation * 1.5 + 96, this.worldCamera.viewAngle)) continue
      if (this.world3D?.has(this.environmentVisual(object.asset).key)) continue
      const asset = ambientMultidirectionalFor(this.environmentVisual(object.asset).key)
      if (!asset) { legacy++; continue }
      visible++
      if (asset.views.length === 128) available128++
      const level = asset.views.length
      levels.set(level, (levels.get(level) ?? 0) + 1)
      const angle = this.environmentPerspectiveAngle(object.flip, undefined, object.yaw)
      const desired = resolveAmbientMultidirectionalView(asset.key, angle, undefined, level)
      if (!desired || !this.exactAmbientTexture(desired) || object.renderAngle === undefined || worldAngleDistance(object.renderAngle, desired.angle) > 1e-6) fallback++
      if (object.renderTextureKey?.endsWith(ORBIT_PROXY_SUFFIX)) proxies++
      if (object.renderAngle !== undefined) maxError = Math.max(maxError, Math.abs(((object.renderAngle-angle+540)%360)-180))
    }
    this.angularStats.textContent = [
      this.world3D?.status ?? 'Modo 2D original',
      `FPS medio: ${mean > 0 ? (1000/mean).toFixed(1) : '--'} | p95: ${p95.toFixed(1)} ms`,
      `p99: ${p99.toFixed(1)} ms | quadros >25ms: ${slow}/${frames.length} | max: ${(frames[frames.length - 1] ?? 0).toFixed(1)} ms`,
      `Preparacao inicial: ${this.orbitWarmUntil ? this.orbitWarmRemaining + ' vistas pendentes' : 'liberada'}`,
      `Angulo solicitado: ${(this.worldCamera?.requestedAngle ?? 0).toFixed(2)} deg`,
      `Pose unica do mundo: ${(this.worldCamera?.viewAngle ?? 0).toFixed(2)} deg | amostras: ${this.orbitPose.count || 'continuo'}`,
      `Pose exata indisponivel: ${this.orbitPose.missing} | ajuste por cache: ${this.orbitWaiting ? "SIM" : "NAO"} | legados: ${legacy}`,
      `Velocidade entrada: ${this.ambientOrbitVelocity.toFixed(0)} deg/s | atraso pose: ${worldAngleDistance(this.worldCamera?.requestedAngle ?? 0, this.worldCamera?.viewAngle ?? 0).toFixed(2)} deg`,
      `Projecao visual: ${WORLD_ELEVATION_DEG} deg | H/W: ${WORLD_GROUND_RATIO.toFixed(4)} | mapa canonico: ${(this.isoGeometry().halfHeight / this.isoGeometry().halfWidth).toFixed(4)}`,
      `Objetos direcionais: ${visible} | com 128: ${available128}`,
      `Vistas por modelo: ${[...levels].map(([k,v]) => k+':'+v).join(' / ')}`,
      `Sem vista exata: ${fallback} | proxies no mesmo angulo: ${proxies}`,
      `Erro angular real max: ${maxError.toFixed(2)} deg`,
      `Texturas direcionais: ${keys.length} | ${(bytes/1048576).toFixed(1)} MiB RGBA`,
      `Base residente: ${[...this.ambientResident].filter(k => this.textures.exists(k)).length}/${this.ambientResident.size}`,
      `Pendentes: ${this.ambientPending.size} | fila GPU: ${this.ambientUploadQueue.size} | falhas: ${this.ambientFailed.size}`,
    ].join('\n')
  }

  private cancelAmbientRequests() {
    for (const { image } of this.ambientRequests.values()) {
      image.onload = null; image.onerror = null; image.removeAttribute('src')
    }
    this.ambientRequests.clear()
    this.ambientPending.clear()
  }

  private pruneAmbientRequests() {
    if (!this.worldCamera?.isOrbitDragging && Math.abs(this.ambientOrbitVelocity) < 10) return
    for (const [key, request] of this.ambientRequests) {
      if (this.ambientWanted.has(key) || this.orbitRequired.has(key) || this.ambientResident.has(key) || this.time.now - request.started < 120) continue
      request.image.onload = null; request.image.onerror = null; request.image.removeAttribute('src')
      this.ambientRequests.delete(key)
      this.ambientPending.delete(key)
      this.ambientUploadQueue.delete(key)
    }
  }

  private requestAmbientView(key: string, url: string) {
    // Reserve slots for the next shared world pose, ahead of HD upgrades and warming.
    const limit = this.orbitRequired.has(key) ? 32 : 20
    if (this.textures.exists(key) || this.ambientPending.has(key) || this.ambientFailed.has(key) || this.ambientPending.size >= limit) return
    this.ambientPending.add(key)
    const generation = this.ambientGeneration
    const image = new Image()
    image.decoding = 'async'
    this.ambientRequests.set(key, { image, started: this.time.now })
    image.onload = () => {
      if (generation !== this.ambientGeneration || !this.sys.isActive()) return
      this.ambientUploadQueue.set(key, image)
    }
    image.onerror = () => {
      if (generation !== this.ambientGeneration || !this.sys.isActive()) return
      this.ambientPending.delete(key)
      this.ambientRequests.delete(key)
      this.ambientFailed.add(key)
      this.ambientRefreshNeeded = true
      console.warn('Bloodvelt: perspectiva indisponível', key)
    }
    image.src = url
  }

  // Bounded GPU upload: at most three per update, with a soft CPU-time budget.
  private flushAmbientUpload() {
    if (!this.ambientUploadQueue.size || this.time.now - this.ambientLastUploadAt < 8) return
    const started = performance.now()
    const moving = !!this.worldCamera?.isOrbitDragging || this.time.now - this.lastOrbitMotionAt < 180
    const warming = this.orbitWarmUntil !== 0
    const limit = moving ? 2 : warming ? 3 : 1
    for (let uploaded = 0; uploaded < limit && this.ambientUploadQueue.size; uploaded++) {
      if (uploaded > 0 && performance.now() - started >= (moving ? 1 : 2)) break
      const keys = [...this.ambientUploadQueue.keys()]
      const key = keys.find(k => this.orbitRequired.has(k)) ?? keys.find(k => this.ambientWanted.has(k)) ?? (moving ? undefined : keys[0])
      if (key === undefined) break
      const image = this.ambientUploadQueue.get(key)
      this.ambientUploadQueue.delete(key)
      this.ambientPending.delete(key)
      this.ambientRequests.delete(key)
      if (!image) continue
      if (!this.textures.exists(key)) {
        try {
          if (key.endsWith(ORBIT_PROXY_SUFFIX)) {
            const width = image.naturalWidth || image.width, height = image.naturalHeight || image.height
            if (!(width > 0 && height > 0)) throw new Error('imagem sem dimensoes')
            const ratio = Math.min(1, ORBIT_PROXY_SIDE / Math.max(width, height))
            const w = Math.max(1, Math.round(width * ratio)), h = Math.max(1, Math.round(height * ratio))
            const texture = this.textures.createCanvas(key, w, h)
            if (!texture) throw new Error('proxy indisponivel')
            const ctx = texture.getContext()
            ctx.imageSmoothingEnabled = true
            ctx.imageSmoothingQuality = 'high'
            ctx.drawImage(image, 0, 0, w, h)
            texture.refresh()
            texture.setFilter(Phaser.Textures.FilterMode.LINEAR)
            orbitProxyScales.set(key, height / h)
          } else this.textures.addImage(key, image)
        } catch (error) {
          if (this.textures.exists(key)) this.textures.remove(key)
          orbitProxyScales.delete(key)
          this.ambientFailed.add(key)
          console.warn('Bloodvelt: falha ao publicar perspectiva', key, error)
        }
      }
      this.ambientLastUsed.set(key, this.time.now)
      this.ambientLastUploadAt = this.time.now
      this.ambientRefreshNeeded = true
    }
  }

  private environmentScale(asset: EnvironmentAsset, sprite: Phaser.GameObjects.Image, variation: number) {
    const visual = this.environmentVisual(asset)
    const directional = ambientMultidirectionalFor(visual.key)
    const key = sprite.texture.key
    const factor = orbitProxyScales.get(key) ?? 1
    const originalKey = key.endsWith(ORBIT_PROXY_SUFFIX) ? key.slice(0, -ORBIT_PROXY_SUFFIX.length) : key
    const isView = directional?.views.some(view => view.key === originalKey)
    return visual.height / (isView && directional ? directional.originalHeight : sprite.height) * factor * variation
  }

  // Blender azimuth +A moves the camera from -Y toward +X. Its screen-right
  // vector is (cos A, sin A), matching the ground projection in WorldCamera.
  // Mirrored objects need the opposite azimuth before the existing flipX.
  private environmentPerspectiveAngle(flip: boolean, angle = this.worldCamera?.viewAngle ?? 0, yaw = 0) {
    return relativeAzimuth(angle, yaw, flip)
  }

  private objectAngularLOD(object: EnvironmentObject) {
    if (this.forceAngularDetail) return 128 as const
    const pixels = this.environmentVisual(object.asset).height * object.variation * this.cameras.main.zoom
    const next = angularLOD(pixels, object.chunkState ?? 'active', object.angularLOD)
    object.angularLOD = next
    return next
  }

  private orbitParticipants(angle: number) {
    return [...this.environmentObjects.values()].filter(object =>
      object.sprites.some(sprite => sprite.visible) &&
      (this.worldCamera?.orbitIntersects(object, this.environmentVisual(object.asset).height * object.variation * 1.5 + 96, angle) ?? true))
  }

  private exactAmbientTexture(view: AmbientMultidirectionalView) {
    if (this.textures.exists(view.key)) return view.key
    const proxy = orbitProxyKey(view.key)
    return this.textures.exists(proxy) && orbitProxyScales.has(proxy) ? proxy : undefined
  }

  private demandAmbientView(view: AmbientMultidirectionalView, required = false, full = false) {
    const proxy = orbitProxyKey(view.key)
    if (required) {
      this.orbitRequired.add(view.key)
      this.orbitRequired.add(proxy)
    } else {
      this.ambientWanted.add(view.key)
      this.ambientWanted.add(proxy)
    }
    if (this.textures.exists(view.key)) return
    if (this.textures.exists(proxy) && !orbitProxyScales.has(proxy)) this.textures.remove(proxy)
    const ready = this.exactAmbientTexture(view)
    if (ready) {
      if (full) this.requestAmbientView(view.key, view.url)
      return
    }
    if (this.ambientPending.has(view.key)) return
    // Same azimuth first, even if lower pixel density. Upgrade pixels without
    // rotating the model when the HD texture arrives.
    if (!this.ambientFailed.has(proxy)) this.requestAmbientView(proxy, view.url)
    else this.requestAmbientView(view.key, view.url)
  }

  private prepareEnvironmentOrbit(angle: number, previous: number) {
    this.orbitRequired.clear()
    this.ambientWanted.clear()
    if (this.world3D?.active) {
      this.orbitWarmUntil=0; this.orbitWarmLabel?.remove(); this.orbitWarmLabel=undefined
      this.orbitPose={angle,requestedPose:angle,count:0,missing:0}; this.orbitWaiting=false
      return angle
    }
    // Measure input intent, not the quantized presentation (which can stop at a cache miss).
    const now = this.time.now
    const dt = now - this.lastOrbitIntentAt
    if (Number.isFinite(this.lastOrbitIntent) && dt > 0) {
      const delta = ((angle - this.lastOrbitIntent + 540) % 360) - 180
      const instant = Math.max(-720, Math.min(720, delta * 1000 / dt))
      this.ambientOrbitVelocity = Math.abs(delta) < 0.001 ? this.ambientOrbitVelocity * Math.exp(-dt / 45) : instant
      if (Math.abs(delta) > 0.001) this.lastOrbitMotionAt = now
    }
    this.lastOrbitIntent = angle
    this.lastOrbitIntentAt = now
    const moving = !!this.worldCamera?.isOrbitDragging || now - this.lastOrbitMotionAt < 180
    // Include objects about to enter the viewport, not only those visible
    // in the previous pose. The margin covers the shared-pose search radius.
    const participants = [...this.environmentObjects.values()].filter(object => {
      const radius = this.environmentVisual(object.asset).height * object.variation * 1.5 + 160
      return this.worldCamera?.orbitIntersects(object, radius, angle) || this.worldCamera?.orbitIntersects(object, radius, previous) ||
        this.worldCamera?.orbitIntersects(object, radius, angle - 6) || this.worldCamera?.orbitIntersects(object, radius, angle + 6)
    })
    const unique = new Map<string, { key: string; flip: boolean; yaw: number; count: number; full: boolean }>()
    for (const object of participants) {
      const key = this.environmentVisual(object.asset).key
      const count = ambientMultidirectionalFor(key)?.views.length ?? 0
      if (count < 2) continue
      const id = `${key}:${object.flip}:${object.yaw}`
      const full = this.objectAngularLOD(object) >= 64
      const old = unique.get(id)
      if (old) old.full ||= full
      else unique.set(id, { key, flip: object.flip, yaw: object.yaw, count, full })
    }
    const entries = [...unique.values()]
    const viewAt = (entry: typeof entries[number], pose: number) => resolveAmbientMultidirectionalView(
      entry.key, this.environmentPerspectiveAngle(entry.flip, pose, entry.yaw), undefined, entry.count)
    const pose = chooseWorldOrbitPose(angle, previous, entries.map(entry => entry.count), candidate => {
      let missing = 0
      for (const entry of entries) {
        const view = viewAt(entry, candidate)
        if (!view || !this.exactAmbientTexture(view)) missing++
      }
      return missing
    })
    // Target and presented pose take precedence over speculative loading.
    for (const entry of entries) {
      const view = viewAt(entry, pose.requestedPose)
      if (view) this.demandAmbientView(view, true)
    }
    for (const entry of entries) {
      const view = viewAt(entry, pose.angle)
      if (view) this.demandAmbientView(view, true)
    }
    // Complete future poses as groups across all participating models. Never
    // spend the reserved slots on individual HD upgrades while moving.
    if (moving && pose.count > 0) {
      const step = 360 / pose.count
      const sign = Math.sign(this.ambientOrbitVelocity) || 1
      const lead = Math.max(1, Math.min(4, Math.ceil(Math.abs(this.ambientOrbitVelocity) * 0.09 / step)))
      const offsets = [...new Set([sign, sign * lead, sign * (lead + 1), -sign])]
      for (const offset of offsets) {
        for (const entry of entries) {
          const view = viewAt(entry, pose.requestedPose + offset * step)
          if (view) this.demandAmbientView(view)
        }
      }
    } else if (this.orbitWarmUntil === 0 && pose.missing === 0 && worldAngleDistance(pose.angle, pose.requestedPose) < 1e-6 && this.ambientPending.size < 12 && this.ambientCacheBytes < this.ambientCacheFloor + 128 * 1024 * 1024) {
      for (const entry of entries) {
        if (this.ambientPending.size >= 12) break
        const view = viewAt(entry, pose.angle)
        if (view && entry.full) this.demandAmbientView(view, false, true)
      }
    }
    if (this.orbitWarmUntil !== 0) {
      const step = pose.count > 0 ? 360 / pose.count : 0
      const initialViews = new Map<string, AmbientMultidirectionalView>()
      for (const offset of [0, -step, step]) for (const entry of entries) {
        const view = viewAt(entry, pose.requestedPose + offset)
        if (view) initialViews.set(view.key, view)
      }
      this.orbitWarmRemaining = 0
      for (const view of initialViews.values()) {
        if (this.exactAmbientTexture(view)) continue
        this.orbitWarmRemaining++
        this.demandAmbientView(view, true)
      }
      if (this.orbitWarmRemaining === 0 || performance.now() >= this.orbitWarmUntil) {
        this.orbitWarmUntil = 0
        this.orbitWarmLabel?.remove()
        this.orbitWarmLabel = undefined
      }
    }
    this.orbitPose = pose
    this.orbitWaiting = pose.missing > 0 || worldAngleDistance(pose.angle, pose.requestedPose) > 1e-6
    return pose.angle
  }

  private environmentRenderState(asset: EnvironmentAsset, flip = false, yaw = 0) {
    const visual = this.environmentVisual(asset)
    if (this.world3D?.has(visual.key)) return {visual,textureKey:visual.key,foot:visual.foot,angle:undefined as number | undefined}
    const directional = ambientMultidirectionalFor(visual.key)
    if (!directional) return { visual, textureKey: visual.key, foot: visual.foot, angle: undefined as number | undefined }
    const angle = this.environmentPerspectiveAngle(flip, undefined, yaw)
    const view = resolveAmbientMultidirectionalView(visual.key, angle, undefined, directional.views.length)
    if (view) {
      this.demandAmbientView(view, true)
      const key = this.exactAmbientTexture(view)
      if (key) {
        this.ambientLastUsed.set(key, this.time.now)
        return { visual, textureKey: key, foot: view.foot, angle: view.angle }
      }
    }
    // Only for new/unavailable assets which could not participate in a common
    // ready pose. Keep a visible preview, and expose the exception in F8.
    let best: AmbientMultidirectionalView | undefined
    for (const candidate of directional.views) {
      if (!this.exactAmbientTexture(candidate)) continue
      if (!best || worldAngleDistance(candidate.angle, angle) < worldAngleDistance(best.angle, angle)) best = candidate
    }
    const readyKey = best && this.exactAmbientTexture(best)
    if (readyKey) this.ambientLastUsed.set(readyKey, this.time.now)
    return { visual, textureKey: readyKey ?? visual.key, foot: best?.foot ?? visual.foot, angle: best?.angle }
  }

  private refreshEnvironmentObjectVisual(object: EnvironmentObject) {
    if (!ambientMultidirectionalFor(this.environmentVisual(object.asset).key)) return
    const sprite = object.sprites[0]
    if (!sprite) return
    const overlay = object.sprites[1]
    if (overlay) overlay.setAlpha(0)
    sprite.setAlpha(this.movingObject === object ? 0.25 : 1)
    const state = this.environmentRenderState(object.asset, object.flip, object.yaw)
    if (state.angle === undefined && object.renderAngle === undefined) return
    const textureChanged = sprite.texture.key !== state.textureKey
    const footChanged = object.renderFoot === undefined || Math.abs(object.renderFoot - state.foot) > 0.000001
    const angleChanged = object.renderAngle !== state.angle
    if (!textureChanged && !footChanged && !angleChanged) return
    if (textureChanged) sprite.setTexture(state.textureKey)
    sprite.setOrigin(0.5, state.foot)
    sprite.setScale(this.environmentScale(object.asset, sprite, object.variation))
    object.renderTextureKey = state.textureKey
    object.renderFoot = state.foot
    object.renderAngle = state.angle
    this.positionEnvironmentObject(object)
  }

  private refreshEnvironmentMultidirectional() {
    const viewAngle = this.worldCamera?.viewAngle ?? 0
    if (this.world3D?.active) {
      if (!this.world3DStarted) { this.world3DStarted=true; this.cancelAmbientRequests(); this.ambientUploadQueue.clear() }
      for (const object of this.orbitParticipants(viewAngle)) if (!this.world3D.has(this.environmentVisual(object.asset).key) || this.movingObject===object) this.refreshEnvironmentObjectVisual(object)
      if (this.placementGhost && (this.placementModel || this.movingObject)) this.updatePlacementGhost(this.input.activePointer)
      return
    }

    const moved = !Number.isFinite(this.lastOrbitRefreshX) || Math.hypot(this.player.x-this.lastOrbitRefreshX, this.player.y-this.lastOrbitRefreshY) >= 24
    const zoom = this.cameras.main.zoom
    const zoomChanged = !Number.isFinite(this.lastOrbitRefreshZoom) || Math.abs(zoom-this.lastOrbitRefreshZoom) >= 0.01
    if (!moved && !zoomChanged && !this.ambientRefreshNeeded && Number.isFinite(this.lastEnvironmentViewAngle)) {
      const delta = Math.abs(
        (((viewAngle - this.lastEnvironmentViewAngle) % 360) + 540) % 360 - 180,
      )
      // Continue filling nearby perspectives while stationary, at a bounded cadence.
      if (delta < 0.00001 && this.time.now - this.lastAmbientRefreshAt < 120) return
    }

    const participants = this.orbitParticipants(viewAngle)
    this.lastAmbientRefreshAt = this.time.now
    this.lastEnvironmentViewAngle = viewAngle
    this.lastOrbitRefreshX = this.player.x
    this.lastOrbitRefreshY = this.player.y
    this.lastOrbitRefreshZoom = zoom
    this.ambientRefreshNeeded = false

    // Protect exact poses and nearby predictions before canceling old requests.
    const desiredAngle = this.worldCamera?.requestedAngle ?? viewAngle
    const nearby = new Map<string, AmbientMultidirectionalView>()
    const warm = new Map<string, AmbientMultidirectionalView>()
    const canWarm = this.orbitWarmUntil === 0 && !this.worldCamera?.isOrbitDragging && this.time.now - this.lastOrbitMotionAt >= 300 &&
      this.time.now - this.lastAmbientWarmAt >= 240 && this.ambientPending.size < 8 && this.ambientCacheBytes < this.ambientCacheFloor + 128 * 1024 * 1024
    const warmKeys = new Set<string>()
    if (canWarm) this.lastAmbientWarmAt = this.time.now
    for (const object of participants) {
      const key = this.environmentVisual(object.asset).key
      const directional = ambientMultidirectionalFor(key)
      if (!directional) continue
      const angle = this.environmentPerspectiveAngle(object.flip, desiredAngle, object.yaw)
      const step = 360 / directional.views.length
      const prediction = Math.max(-30, Math.min(30, this.ambientOrbitVelocity * (object.flip ? -1 : 1) * .10))
      for (const offset of [0, prediction, step, -step, prediction + step, prediction - step]) {
        const view = resolveAmbientMultidirectionalView(key, angle + offset, undefined, directional.views.length)
        if (!view) continue
        this.ambientWanted.add(view.key); this.ambientWanted.add(orbitProxyKey(view.key))
        if (!this.exactAmbientTexture(view)) nearby.set(view.key, view)
      }
      // Only active models, not the entire library. Small same-angle proxies
      // warm in the background so subsequent orbits need no coarse fallback.
      if (canWarm && !warmKeys.has(key)) {
        warmKeys.add(key)
        for (const view of directional.views) if (!this.exactAmbientTexture(view)) warm.set(view.key, view)
      }
    }
    const ghostAsset = this.movingObject?.asset ?? environmentAssets.find(item => item.key === this.placementModel)
    if (this.placementGhost && ghostAsset) {
      const view = resolveAmbientMultidirectionalView(this.environmentVisual(ghostAsset).key, this.environmentPerspectiveAngle(this.objectFlip, undefined, this.objectYaw))
      if (view) this.demandAmbientView(view, true, !this.worldCamera?.isOrbitDragging && this.time.now - this.lastOrbitMotionAt >= 180)
    }
    this.pruneAmbientRequests()
    for (const object of participants) this.refreshEnvironmentObjectVisual(object)
    if (this.placementGhost && (this.placementModel || this.movingObject)) this.updatePlacementGhost(this.input.activePointer)

    // Cache accounting and LRU sorting are not needed on every angular frame.
    const sweep = this.time.now - this.lastAmbientCacheSweepAt >= 120
    const cached = sweep ? this.textures.getTextureKeys().filter(key => /-md(?:32|128)?-/.test(key)) : []
    const bytes = (key: string) => {
      const source = this.textures.get(key).getSourceImage()
      return source.width * source.height * 4
    }
    if (sweep) {
      this.lastAmbientCacheSweepAt = this.time.now
      this.ambientCacheBytes = cached.reduce((total, key) => total + bytes(key), 0)
      this.ambientCacheFloor = cached.reduce((total, key) => total + (this.ambientResident.has(key) ? bytes(key) : 0), 0)
    }
    let residentBytes = this.ambientCacheBytes
    const residentFloor = this.ambientCacheFloor
    const softLimit = residentFloor + 128 * 1024 * 1024
    const hardLimit = residentFloor + 192 * 1024 * 1024
    if (canWarm && residentBytes < softLimit && this.ambientPending.size < 8) {
      for (const view of nearby.values()) {
        if (this.ambientPending.size >= 8) break
        this.demandAmbientView(view)
      }
      const entries = [...warm.values()].filter(view => !nearby.has(view.key) && !this.ambientFailed.has(view.key))
      const start = this.ambientPrefetchCursor % Math.max(1, entries.length)
      for (let i = 0; i < entries.length && this.ambientPending.size < 8; i++) {
        const view = entries[(start + i) % entries.length]
        this.demandAmbientView(view)
        this.ambientPrefetchCursor++
      }
    }
    if (sweep && residentBytes > hardLimit) {
      const inUse = new Set<string>([...this.orbitRequired, ...this.ambientResident, ...this.ambientWanted])
      for (const object of this.environmentObjects.values()) for (const sprite of object.sprites) inUse.add(sprite.texture.key)
      if (this.placementGhost) inUse.add(this.placementGhost.texture.key)
      let evicted = 0
      const evictable = cached.filter(key => !inUse.has(key)).sort((a,b) => Number(a.endsWith(ORBIT_PROXY_SUFFIX)) - Number(b.endsWith(ORBIT_PROXY_SUFFIX)) || (this.ambientLastUsed.get(a) ?? -Infinity) - (this.ambientLastUsed.get(b) ?? -Infinity))
      for (const key of evictable) {
        if (evicted >= 4 || residentBytes <= hardLimit) break
        residentBytes -= bytes(key)
        this.textures.remove(key)
        orbitProxyScales.delete(key)
        this.ambientLastUsed.delete(key)
        evicted++
      }
      this.ambientCacheBytes = residentBytes
    }
  }

  private spawnEnvironmentObject(asset: EnvironmentAsset, x: number, y: number, variation: number, flip: boolean, id = this.nextEnvironmentId++, yaw = 0) {
    const state = this.environmentRenderState(asset, flip, yaw)
    const visual = state.visual
    const tree = ['oak-adult', 'oak-young', 'pine'].includes(asset.key) || ambientCatalog.some(a => a.key === visual.key && a.category === 'Árvores')
    const baseKey = state.angle === undefined && tree ? this.prepareNaturalTree(state.textureKey) : state.textureKey
    const parts = [baseKey]
    const object: EnvironmentObject = {
      id,
      asset,
      x,
      y,
      variation,
      flip,
      yaw,
      sprites: [],
      grounding: [],
      renderAngle: state.angle,
      renderFoot: state.foot,
      renderTextureKey: baseKey,
    }

    for (const part of parts) {
      const sprite = this.add.image(x, y, part)
        .setOrigin(0.5, state.foot)
        .setTint(visual.key.startsWith('bva-') ? 0xffffff : 0xe0e5d7)

      sprite.setScale(this.environmentScale(asset, sprite, variation))
      this.hudCamera.ignore(sprite)
      this.minimap.ignore(sprite)
      object.sprites.push(sprite)
    }

    this.createEnvironmentGrounding(object, tree)
    this.positionEnvironmentObject(object)
    this.attachEnvironmentCollider(object)
    this.environmentObjects.set(object.id, object)
    return object
  }

  private positionEnvironmentObject(object: EnvironmentObject) {
    for (const sprite of object.sprites) {
      sprite.setPosition(object.x, object.y).setFlipX(object.flip)
      sprite.setDepth(object.asset.key === 'ground-plants' ? 3.1 : this.actorDepth(object.y))
    }
    this.updateEnvironmentGrounding(object)
  }

  // Shared soft contact mask: no per-object canvas, no changes to sprite pixels or hit tests.
  private createEnvironmentGrounding(object: EnvironmentObject, tree: boolean) {
    const key = 'bv-environment-grounding-v1'
    if (!this.textures.exists(key)) {
      const texture = this.textures.createCanvas(key, 128, 128)
      if (!texture) return
      const ctx = texture.getContext()
      const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 63)
      gradient.addColorStop(0, 'rgba(255,255,255,0.95)')
      gradient.addColorStop(0.20, 'rgba(255,255,255,0.76)')
      gradient.addColorStop(0.48, 'rgba(255,255,255,0.32)')
      gradient.addColorStop(0.78, 'rgba(255,255,255,0.07)')
      gradient.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, 128, 128)
      texture.refresh()
      texture.setFilter(Phaser.Textures.FilterMode.LINEAR)
    }
    // Trees get a diffuse canopy footprint in addition to a root contact shadow.
    for (let i = 0; i < (tree ? 2 : 1); i++) {
      const shade = this.add.image(object.x, object.y, key).setDepth(i === 0 ? 3.23 : 3.21).setTint(0x202919)
      this.hudCamera.ignore(shade)
      this.minimap.ignore(shade)
      object.grounding.push(shade)
    }
  }

  private updateEnvironmentGrounding(object: EnvironmentObject) {
    const contact = object.grounding[0]
    if (!contact) return
    const visual = this.environmentVisual(object.asset)
    const h = visual.height * object.variation
    const rx = object.asset.rx * object.variation
    const ry = object.asset.ry * object.variation
    const tree = object.grounding.length > 1
    const strength = { off: 0, low: 0.42, medium: 0.72, high: 1 }[this.environmentShadowQuality]
    const moving = this.movingObject === object ? 0.25 : 1
    const visible = !!object.sprites[0]?.visible && strength > 0
    // Size is based on footprint, not the transparent sprite rectangle.
    const width = tree ? Math.max(18, rx * 3.2, h * 0.20) : Math.max(7, rx * 2.9, h * 0.34)
    const height = tree ? Math.max(9, ry * 3.0, h * 0.085) : Math.max(4, ry * 2.7, h * 0.15)
    groundYawFor.set(contact, object.yaw)
    contact.setPosition(object.x, object.y).setDisplaySize(width, height)
      .setAlpha((tree || rx > 0 ? 0.66 : 0.48) * strength * moving).setVisible(visible)
    const canopy = object.grounding[1]
    if (canopy) canopy.setPosition(object.x + h * 0.16, object.y - h * 0.08)
      .setDisplaySize(h * 0.82, h * 0.42).setRotation(-0.34)
      .setAlpha(0.27 * strength * moving).setVisible(visible)
  }

  private attachEnvironmentCollider(object: EnvironmentObject) {
    const { asset, x, y, variation } = object
    if (object.logicOpen || asset.rx <= 0) return
    const ratio = this.isoGeometry().halfHeight / this.isoGeometry().halfWidth
    const rx = asset.rx * variation, ry = asset.ry * variation
    if (ry <= 0) return
    const bounds = rotatedBounds(rx, ry, object.yaw, ratio)
    const cells = footprintCells(x, y, bounds.rx, bounds.ry)
    const collider: EnvironmentCollider = { x, y, rx, ry, yaw: object.yaw, ratio, cells,
      jumpable: asset.key === 'fallen-log' || asset.key === 'bva-03-ba0ba156bdc6af192f99' }
    for (const key of cells) {
      const bucket = this.objectColliders.get(key) ?? []
      bucket.push(collider)
      this.objectColliders.set(key, bucket)
    }
    object.collider = collider
  }

  private detachEnvironmentCollider(object: EnvironmentObject) {
    const collider = object.collider
    if (!collider) return
    for (const key of collider.cells) {
      const bucket = (this.objectColliders.get(key) ?? []).filter(item => item !== collider)
      if (bucket.length) this.objectColliders.set(key, bucket)
      else this.objectColliders.delete(key)
    }
    object.collider = undefined
  }

  private canPlaceObject(asset: EnvironmentAsset, x: number, y: number, variation: number, ignoreId?: number, yaw = 0) {
    const ratio = this.isoGeometry().halfHeight / this.isoGeometry().halfWidth
    const { rx, ry } = rotatedBounds(Math.max(6, asset.rx * variation), Math.max(5, asset.ry * variation), yaw, ratio)
    const overlaps = (ox: number, oy: number, orx: number, ory: number) => ((x - ox) / (rx + orx)) ** 2 + ((y - oy) / (ry + ory)) ** 2 < 1
    if (!this.isWalkable(x, y)) return false
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6
      if (!this.isWalkable(x + Math.cos(angle) * rx, y + Math.sin(angle) * ry)) return false
    }
    if (overlaps(this.player.x, this.player.y, this.isMounted ? 15 : 6, this.isMounted ? 10 : 6)) return false
    for (const npc of this.npcs.values()) if (overlaps(npc.x, npc.y, 6, 6)) return false
    for (const object of this.environmentObjects.values()) {
      if (object.id === ignoreId) continue
      const bounds = rotatedBounds(Math.max(6, object.asset.rx * object.variation), Math.max(5, object.asset.ry * object.variation), object.yaw, ratio)
      if (overlaps(object.x, object.y, bounds.rx, bounds.ry)) return false
    }
    return true
  }

  private findEnvironmentObject(x: number, y: number) {
    const world=this.world3D, camera=this.cameras.main
    if (world?.active && this.worldCamera) {
      const p=this.worldCamera.project({x,y})
      const id=world.pick((p.x-camera.worldView.x)*camera.zoom,(p.y-camera.worldView.y)*camera.zoom,camera.width,camera.height)
      if (id!==undefined && this.environmentObjects.has(id) && !this.environmentObjects.get(id)?.logicOpen) return this.environmentObjects.get(id)
    }
    const hits: { object: EnvironmentObject; sprite: Phaser.GameObjects.Image }[] = []
    for (const object of this.environmentObjects.values()) for (const sprite of object.sprites) {
      if (world?.has(this.environmentVisual(object.asset).key) && this.movingObject!==object) continue
      if (!sprite.visible || !sprite.active || sprite.alpha <= 0) continue
      const hit = this.worldCamera?.spriteHitPoint(sprite, x, y) ?? { x, y }
      if (!sprite.getBounds().contains(hit.x, hit.y)) continue
      // Hit test on the opaque pixels of the original layer, not its transparent rectangle.
      const localX = (hit.x - sprite.x) / sprite.scaleX + sprite.displayOriginX
      const localY = (hit.y - sprite.y) / sprite.scaleY + sprite.displayOriginY
      const px = Math.floor(sprite.flipX ? sprite.width - 1 - localX : localX)
      const py = Math.floor(localY)
      if ((this.textures.getPixelAlpha(px, py, sprite.texture.key) ?? 0) > 32) hits.push({object, sprite})
    }
    hits.sort((a,b) => this.worldCamera?.compareVisualDepth(b.sprite,a.sprite) ?? b.sprite.depth-a.sprite.depth)
    return hits[0]?.object
  }

  private selectEnvironmentObject(id: number | null) {
    this.objectSelection?.destroy()
    this.objectSelection = undefined
    const object = id === null ? undefined : this.environmentObjects.get(id)
    this.selectedObjectId = object?.id ?? null
    if (object && this.npcEditorEnabled) {
      this.objectSelection = this.add.ellipse(object.x, object.y, Math.max(28, object.asset.rx * object.variation * 2), Math.max(14, object.asset.ry * object.variation * 2), 0xc2a779, 0.15)
        .setStrokeStyle(2, 0xe1c58b).setDepth(this.actorDepth(object.y) - 0.0000001)
      groundYawFor.set(this.objectSelection, object.yaw)
      this.minimap.ignore(this.objectSelection)
      this.hudCamera.ignore(this.objectSelection)
    }
    if (object && this.npcEditorEnabled) {
      this.setTargetNpc(null)
      this.targetObjectId = object.id
      this.publishTarget()
    } else if (this.targetObjectId !== null) {
      this.targetObjectId = null
      this.publishTarget()
    }
    window.dispatchEvent(new CustomEvent('bloodvelt:object-state' , { detail: object ? { id: object.id, model: object.asset.key, moving: this.movingObject?.id === object.id, variation: object.variation } : null }))
  }

  private beginObjectMove(object: EnvironmentObject) {
    this.setPlacementModel(null)
    this.movingObject = object
    this.objectFlip = object.flip
    this.objectYaw = object.yaw
      this.placementGhost = this.add.image(object.x, object.y, this.environmentRenderState(object.asset, object.flip, object.yaw).textureKey).setAlpha(0.65)
    this.minimap.ignore(this.placementGhost)
    this.hudCamera.ignore(this.placementGhost)
    object.sprites[0]?.setAlpha(0.25)
    object.sprites[1]?.setAlpha(0)
    this.updateEnvironmentGrounding(object)
    this.selectEnvironmentObject(object.id)
  }

  private cancelObjectMove() {
    const object = this.movingObject
    if (!object) return
    this.movingObject = undefined
    object.sprites[0]?.setAlpha(1)
    object.sprites[1]?.setAlpha(0)
    this.ambientRefreshNeeded = true
    this.updateEnvironmentGrounding(object)
    this.placementGhost?.destroy()
    this.placementGhost = undefined
    this.selectEnvironmentObject(object.id)
  }

  private removeEnvironmentObject(id: number) {
    const object = this.environmentObjects.get(id)
    if (!object || !this.npcEditorEnabled) return
    if (this.movingObject?.id === id) this.cancelObjectMove()
    this.detachEnvironmentCollider(object)
    for (const sprite of [...object.sprites, ...object.grounding]) sprite.destroy()
    this.environmentObjects.delete(id)
    if(import.meta.env.DEV) forgetTarget({kind:'object',id,model:object.asset.key})
    this.saveEnvironment()
    this.selectEnvironmentObject(null)
  }

  // Preserva a árvore inteira; limpa halos escuros/quadrados das bordas
  // e evita transparência excessiva em copas delicadas.
  private prepareNaturalTree(key: string) {
    if (['bva-01-62a25563d140206a2a9e', 'bva-01-6dd986124bfc21248319', 'bva-01-83c27d56558fbf3f54ad', 'bva-01-46f131e3d909f73e318b', 'bva-01-22556dd2da3446fecdd0', 'bva-01-efa496f8340fe14e380b', 'bva-01-4e8329e6726ad18a34f1', 'bva-01-c5855c461ca97b8aa023', 'bva-01-b9c6b25078b59fd92634', 'bva-01-4618c15956ed9331acd6', 'bva-01-4bb7f0d795efc5f1399c', 'bva-01-9885ed9d1efd05ed903a', 'bva-01-e16b0087689c5cdda70c', 'bva-01-40248cd892a34859e985', 'bva-01-bf3b28056da432815730', 'bva-01-0b9fa15d5bfce1a2b2d7', 'bva-01-33b5ec183ab459455983', 'bva-01-db7e4458e0de91b561f9', 'bva-01-0d5e2414fb1c0b0316ed', 'bva-01-0d9fcc5ddb887d8aaf8d', 'bva-01-4e2a39da3bcf2ac58a65', 'bva-01-92c9afe47f0444309f29', 'bva-01-937a65f6fa3e2bc43791', 'bva-01-a4ad8f39028d45dd142b', 'bva-01-d8e6061c5f7172a1ab3a', 'bva-01-fbee0fa9daa8d9d667f2', 'bva-01-acaa0838d086e22ea703', 'bva-01-f0d3536b82e0770f6003', 'bva-01-ccd6b91b2a01c3380462', 'bva-01-443a17ce01a4ce1b70be', 'bva-01-7451ea2d13a27cd649ca', 'bva-01-9a85140b9f811de8d4c8', 'bva-01-a01a2ebba9a3e477beed', 'bva-08-913ca9a5f79768baa8d3', 'bva-08-ab56cdb5be79a311cef2', 'bva-08-fea549876e121167e33b', 'bva-08-85a12421f73479ff9f89', 'bva-08-f91e051be1dd31a41b75', 'bva-08-0fc9dfe0c86b09c5f6fa', 'bva-02-6cac4b8052578db8495a', 'bva-02-59b71ec03376cb8b06be', 'bva-02-327c2d63e7df4105f3b5', 'bva-02-d367f8eefeee564ae1af', 'bva-02-98c4f2f64bf5de8ba543', 'bva-02-76dc606aa8617e3960f3', 'bva-02-1c769db384b91be3fa9c', 'bva-02-1e172df59167e8f9dfd8', 'bva-02-86d6147e8a5420e092bf', 'bva-02-78df51795060fe432d8a', 'bva-02-61ba55e9918f1219710a', 'bva-02-5595c02f485817f03f9f', 'bva-02-02a328e1ede50c44298b', 'bva-02-2692ef2f453f257febd2', 'bva-02-3aa4d54313957a82ca69', 'bva-02-7d600b2e16324e51c9ce', 'bva-02-04406ad78f557c8f1a27', 'bva-02-96d9f412ea49c3dd06d9', 'bva-02-b9205a2f7c9da1b7acb1', 'bva-02-4324a3e43673f8eaa6bb', 'bva-02-8f8eadaf1516d6e330ed', 'bva-02-ee13abd85cf0d7fa892b', 'bva-02-5b515b73aa5ad6f78376', 'bva-02-f8cefa53e62463b3cc40', 'bva-02-b9a79871df54e8d7afc8', 'bva-02-cb30bf9da31d8b0c411b', 'bva-02-18faab3da7c3f91c008a', 'bva-02-7f4ae508b219a0dc7bb5', 'bva-02-6f194335335a51f66502', 'bva-02-f6de829c666a44ecf378', 'bva-02-4eb0e15e635f65b03f94', 'bva-02-972d6858f30df78afaf6', 'bva-02-8202703ff7170299f124', 'bva-02-2d3a10c525b0c3c49955', 'bva-02-f35c73ce11085c94a993', 'bva-02-23a5531133d07a86fa72', 'bva-02-9ac985f18fe7fec1d2e2', 'bva-02-4ff38f03ac8631ec64fb', 'bva-02-1fcfaaa03a3795f34745', 'bva-02-6723a57628b6af9a3d64', 'bva-02-3c2f44985ebc2e68dbe7', 'bva-02-d7270aab746ff6375cb6', 'bva-02-deaf05ca231caa915b98', 'bva-02-dda346b2a5238c182dfb', 'bva-02-68c8718d27d2055f5e7d', 'bva-02-7477d57fd6d8819f6ca1', 'bva-02-f5b6797128437d15661f', 'bva-02-a3e53fed08a0707622f9', 'bva-02-23a9a1e55322db9ad3bd', 'bva-02-fba8965087265a25581b', 'bva-02-6869f14c1e4814b0fe09', 'bva-02-32021b7ee78ebb2e4e51', 'bva-02-1e44d39af27777efac0b', 'bva-02-d7310b596b374d91dd3d', 'bva-02-999c9e4e50f5958ebc1f', 'bva-02-ef778215f0b7772ba100', 'bva-02-d4aafe3a50e1fdde7dc2', 'bva-02-e0d3595cc627d17690b5', 'bva-02-f5d1d604b24293b5e219', 'bva-02-d13ab74fad2b910677ae', 'bva-02-8ac159bebbd51967f10b', 'bva-02-14c284094a2adf2fb804', 'bva-02-6cdfbcec419fb9a82531', 'bva-10-e7edaac004e06d450c2f', 'bva-10-3e62487558aa1c8f3ca8', 'bva-10-d52402f7780c95d05b8b', 'bva-10-3db70347a336f73e0c2e', 'bva-10-35391f3a91451936a708', 'bva-10-ec84fc994233dc718cc0', 'bva-10-818d37c7c319e3766126', 'bva-10-f8131806da32d02ac846', 'bva-10-5d9d0e2c6e01cd962f4d', 'bva-10-5751995740301c5e400b', 'bva-10-f2d0a5c10678f01e666e'].includes(key)) return key
    const cleanedKey = `${key}-natural-52.4c`
    if (this.textures.exists(cleanedKey)) return cleanedKey
    const source = this.textures.get(key).getSourceImage() as HTMLImageElement
    const w = source.width, h = source.height
    if (!w || !h) return key
    const texture = this.textures.createCanvas(cleanedKey, w, h)
    if (!texture) return key
    const ctx = texture.getContext()
    ctx.drawImage(source, 0, 0)
    const image = ctx.getImageData(0, 0, w, h)
    const original = new Uint8ClampedArray(image.data)
    const indexAt = (x: number, y: number) => (y * w + x) * 4
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = indexAt(x, y)
        const a = original[i + 3]
        if (a === 0) continue
        const r = original[i], g = original[i + 1], b = original[i + 2]
        const light = r * 0.21 + g * 0.72 + b * 0.07
        let transparent = 0
        let sumR = 0, sumG = 0, sumB = 0, sumA = 0, donors = 0
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            if (ox === 0 && oy === 0) continue
            const j = indexAt(x + ox, y + oy)
            const na = original[j + 3]
            if (na < 20) {
              transparent++
              continue
            }
            if (na > 72) {
              sumR += original[j]
              sumG += original[j + 1]
              sumB += original[j + 2]
              sumA += na
              donors++
            }
          }
        }
        const edgePixel = transparent >= 2
        if (!edgePixel) continue
        // Remove cantos quadrados quase isolados sem afetar galhos internos.
        if (transparent >= 5 && a < 168) {
          image.data[i + 3] = Math.round(a * 0.18)
          continue
        }
        // Corrige halos pretos/cinza-escuros nas bordas recolorindo com vizinhos reais.
        const veryDark = light < 52
        if (veryDark && donors >= 3) {
          image.data[i] = Math.round(sumR / donors)
          image.data[i + 1] = Math.round(sumG / donors)
          image.data[i + 2] = Math.round(sumB / donors)
          image.data[i + 3] = Math.max(a, Math.round(sumA / donors * 0.82))
          continue
        }
        // Borda delicada de folhagem: manter cor/volume, sem transparência excessiva.
        if (a < 144 && donors >= 3) {
          image.data[i] = Math.round(r * 0.35 + (sumR / donors) * 0.65)
          image.data[i + 1] = Math.round(g * 0.35 + (sumG / donors) * 0.65)
          image.data[i + 2] = Math.round(b * 0.35 + (sumB / donors) * 0.65)
          image.data[i + 3] = Math.max(a, Math.round(sumA / donors * 0.74))
        }
      }
    }
    ctx.putImageData(image, 0, 0)
    texture.refresh()
    texture.setFilter(Phaser.Textures.FilterMode.LINEAR)
    return cleanedKey
  }

  private tileCenter(
    tileX: number,
    tileY: number
  ): Phaser.Math.Vector2 {
    const point = tileCenterWorld(tileX, tileY, this.isoGeometry())
    return new Phaser.Math.Vector2(point.x, point.y)
  }

  private isoGeometry(): IsoGeometry {
    return {
      originX: this.originX,
      originY: this.originY,
      halfWidth: this.map.tileWidth / 2,
      halfHeight: this.map.tileHeight / 2,
    }
  }

  // Conversão de coordenadas
  public screenToWorld(x: number, y: number): Phaser.Math.Vector2 {
    return this.worldCamera?.screenToWorld(x, y) ?? this.cameras.main.getWorldPoint(x, y)
  }

  private worldToGrid(
    x: number,
    y: number
  ) {
    return worldToTile(x, y, this.isoGeometry())
  }

  // Mesma ordenação de profundidade para personagens e cenário.
  private actorDepth(y: number): number {
    return 4 + (y + 100000) / 1000000
  }

  private hitsObject(x: number, y: number, allowLog = false): boolean {
    const bucket = this.objectColliders.get(`${Math.floor(x / 128)},${Math.floor(y / 128)}`) ?? []
    for (const object of bucket) {
      if (allowLog && object.jumpable) continue
      if (insideFootprint(x - object.x, y - object.y, object.rx, object.ry, object.yaw, object.ratio)) return true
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

  // Colisão de personagens na região dos pés, em coordenadas do mundo.
  private npcFootDistance(x: number, y: number, otherX: number, otherY: number, mounted = false): number {
    const rx = (mounted ? 15 : 6) + 6
    const ry = (mounted ? 10 : 6) + 6
    return ((x - otherX) / rx) ** 2 + ((y - otherY) / ry) ** 2
  }

  private canPlaceNpc(x: number, y: number, ignoreId?: number): boolean {
    if (!this.canMoveOnTerrain(x, y, false)) return false
    if (this.npcFootDistance(x, y, this.player.x, this.player.y, this.isMounted) < 1) return false
    for (const [id, npc] of this.npcs) {
      if (id !== ignoreId && this.npcFootDistance(x, y, npc.x, npc.y) < 1) return false
    }
    return true
  }

  private canMoveTo(x: number, y: number, mounted = this.isMounted, allowLog = false): boolean {
    if (!this.canMoveOnTerrain(x, y, mounted, allowLog)) return false
    for (const npc of this.npcs.values()) {
      const distance = this.npcFootDistance(x, y, npc.x, npc.y, mounted)
      if (distance >= 1) continue
      // Permite sair de uma sobreposição antiga ou no ponto de nascimento,
      // mas nunca aproximar-se mais do NPC enquanto houver colisão.
      const previous = this.npcFootDistance(this.player.x, this.player.y, npc.x, npc.y, mounted)
      if (distance <= previous) return false
    }
    return true
  }

  // Área de colisão nos pés contra terreno e objetos.
  private canMoveOnTerrain(
    x: number,
    y: number,
    mounted = this.isMounted,
    allowLog = false
  ): boolean {
    const rx = mounted ? 15 : 6
    const ry = mounted ? 10 : 6
    const points = [[0, 0]]
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6
      points.push([Math.cos(angle) * rx, Math.sin(angle) * ry])
    }

    return points.every(([dx, dy]) =>
      this.isWalkable(x + dx, y + dy) && !this.hitsObject(x + dx, y + dy, allowLog)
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

  private clearDestination(keepClickSequence = false) {
    this.destination = undefined
    this.destinationRun = false
    if (!keepClickSequence) this.lastGroundClickAt = undefined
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
      1.6 + (this.minimapZoom / 100) * 1.4

    this.minimap.setZoom(
      this.minimapBaseZoom * zoomFactor
    )

    this.zoomLabel.setText(
      `${this.minimapZoom}%`
    )
  }
}
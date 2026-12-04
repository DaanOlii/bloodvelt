// Estado de apresentação compartilhado entre Phaser e React.
export type PlayerStatus = {
  stamina: number
  maxStamina: number
  exhausted: boolean
  posture: string
}
let snapshot: PlayerStatus | null = null
const listeners = new Set<() => void>()
export function getPlayerStatus() { return snapshot }
export function subscribePlayerStatus(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
export function publishPlayerStatus(next: PlayerStatus) {
  if (snapshot && next.stamina === snapshot.stamina && next.maxStamina === snapshot.maxStamina &&
      next.exhausted === snapshot.exhausted && next.posture === snapshot.posture) return
  snapshot = next
  listeners.forEach(listener => listener())
}

export function resetPlayerStatus() {
  if (snapshot === null) return
  snapshot = null
  listeners.forEach(listener => listener())
}

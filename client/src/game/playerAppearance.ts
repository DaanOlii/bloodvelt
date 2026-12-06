export type CharacterModel = 'human' | 'ranger'
let current: CharacterModel = 'ranger'
const listeners = new Set<() => void>()
export const getPlayerAppearance = () => current
export function subscribePlayerAppearance(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
export function setPlayerAppearance(model: CharacterModel) {
  if (current === model) return
  current = model
  listeners.forEach(listener => listener())
}

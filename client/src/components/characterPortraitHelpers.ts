import { useSyncExternalStore } from 'react'
import { getPlayerAppearance, subscribePlayerAppearance } from '../game/playerAppearance'

export function usePlayerAppearance() {
  return useSyncExternalStore(subscribePlayerAppearance, getPlayerAppearance)
}
export const portraitDirections = ['south','southwest','west','northwest','north','northeast','east','southeast'] as const
export type PortraitDirection = typeof portraitDirections[number]

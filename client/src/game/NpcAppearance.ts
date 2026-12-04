export const bodyPresets = { slim: 0.90, normal: 1, robust: 1.10 } as const
export const heightPresets = { short: 0.92, medium: 1, tall: 1.08 } as const
export type NpcAppearance = { body: keyof typeof bodyPresets; height: keyof typeof heightPresets }
export function normalizeAppearance(value: unknown): NpcAppearance {
  const v = value as Partial<NpcAppearance> | null | undefined
  return {
    body: v?.body === 'slim' || v?.body === 'robust' ? v.body : 'normal',
    height: v?.height === 'short' || v?.height === 'tall' ? v.height : 'medium',
  }
}

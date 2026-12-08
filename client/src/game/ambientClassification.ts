export const ambientAuxiliaryIds: ReadonlySet<string> = new Set([
  'bva-04-aa9275458aea4e3fef7d',
  'bva-04-7751ce8f8979f6534a42',
  'bva-04-76c4242f0e79f859b4e2',
  'bva-04-764090b147cd52339461',
])

export const ambientAuxiliaryClassification = {
  classification: 'auxiliary_mesh',
  reason: 'original_sem_material',
  preserve: true,
} as const

export function isAmbientAuxiliary(id: string): boolean {
  return ambientAuxiliaryIds.has(id)
}

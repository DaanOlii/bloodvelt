export type EntityControl = 'npc' | 'player'
export type EquipmentAudience = EntityControl | 'shared'
export interface EntityProfile {
 model: string
 race: string
 control: EntityControl
 weapon: string
 audience: EquipmentAudience
}
// Sem autorização expressa, o equipamento pertence ao catálogo de seu público.
export function canUseEquipment(control: EntityControl, audience: EquipmentAudience): boolean {
 return audience === control || audience === 'shared'
}

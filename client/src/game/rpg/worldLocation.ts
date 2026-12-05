// Ponte de leitura independente do Creator Studio.
export type WorldLocation = { x: number; y: number } | null
let current: WorldLocation = null
const listeners = new Set<() => void>()
export const getWorldLocation = () => current
export function subscribeWorldLocation(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener) } }
export function publishWorldLocation(x: number, y: number) {
 const next = {x:Math.round(x),y:Math.round(y)}
 if (current?.x===next.x && current?.y===next.y) return
 current=next; listeners.forEach(listener=>listener())
}
export function resetWorldLocation() { if (current===null) return; current=null; listeners.forEach(listener=>listener()) }

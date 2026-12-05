import type { Quest } from './foundation'
export type AdminQuest = { quest: Quest; recipient: 'all' | 'player'; playerId: string }
export const LOCAL_PLAYER_ID = 'local-player'
const key = 'bloodvelt.admin-quests.v1'
export function readAdminQuests(): AdminQuest[] {
  try {
    const rows: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (!Array.isArray(rows)) return []
    return rows.filter((r): r is AdminQuest => !!r && typeof r.quest?.id === 'string' && r.quest.id.startsWith('adm-') && typeof r.quest.name === 'string' && ['Campanha','Missões'].includes(r.quest.group) && Array.isArray(r.quest.objectives) && r.quest.objectives.every((o: Quest['objectives'][number])=>!!o && typeof o.text==='string' && Number.isInteger(o.target) && o.target>0 && Number.isInteger(o.current)) && ['all','player'].includes(r.recipient) && typeof r.playerId==='string')
  } catch { return [] }
}
export function saveAdminQuests(rows: AdminQuest[]) { localStorage.setItem(key, JSON.stringify(rows)) }
export function visibleAdminQuests(rows: AdminQuest[]): Quest[] { return rows.filter(r=>r.recipient==='all'||r.playerId===LOCAL_PLAYER_ID).map(r=>r.quest) }

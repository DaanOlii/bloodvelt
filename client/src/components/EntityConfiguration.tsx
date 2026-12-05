import { useState } from 'react'
import { canUseEquipment, type EquipmentAudience, type EntityControl, type EntityProfile } from '../game/rpg/entityProfile'

export default function EntityConfiguration({npcId}:{npcId?:number}) {
 const key = `bloodvelt:entity-profile:${npcId===undefined?'player-template':`npc-${npcId}`}`
 const [profile,setProfile]=useState<EntityProfile>(()=> {
   const initial:EntityProfile={model:'ranger',race:'Humano',control:npcId===undefined?'player':'npc',weapon:'Desarmado',audience:npcId===undefined?'player':'npc'}
   try {const value=JSON.parse(localStorage.getItem(key)??'null'); if(value && ['npc','player'].includes(value.control) && ['npc','player','shared'].includes(value.audience)) return {...initial,...value}} catch { /* storage unavailable */ }
   return initial
 })
 const [saved,setSaved]=useState('')
 const update=(next:Partial<EntityProfile>)=>{setProfile(p=>({...p,...next}));setSaved('')}
 return <details className="creator-appearance bv-entity-config"><summary>Configuração de entidade</summary>
 <label>Modelo de referência<select value={profile.model} onChange={e=>update({model:e.target.value})}><option value="ranger">Patrulheiro</option><option value="human">Aventureiro (legado)</option></select></label>
 <label>Raça<select value={profile.race} onChange={e=>update({race:e.target.value})}>{['Humano','Vampiro','Lobisomem','Infernal'].map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Controle previsto<select value={profile.control} onChange={e=>{const control=e.target.value as EntityControl;update({control,audience:control})}}><option value="npc">NPC</option><option value="player">Jogador</option></select></label>
 <label>Arma prevista<select value={profile.weapon} onChange={e=>update({weapon:e.target.value})}>{['Desarmado','Arco','Espada','Cajado','Lança','Machado'].map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Catálogo de equipamento<select value={profile.audience} onChange={e=>update({audience:e.target.value as EquipmentAudience})}><option value="npc">Exclusivo NPC</option><option value="player">Exclusivo jogador</option><option value="shared">Compartilhado — autorização explícita</option></select></label>
 <small>{canUseEquipment(profile.control,profile.audience)?'Catálogo compatível com o controle escolhido.':'Catálogo incompatível com o controle escolhido.'}</small>
 <button type="button" className="creator-action" disabled={!canUseEquipment(profile.control,profile.audience)} onClick={()=>{try{localStorage.setItem(key,JSON.stringify(profile));setSaved('Configuração de referência salva.')}catch{setSaved('Não foi possível salvar localmente.')}}}>Salvar configuração</button>
 <small role="status">{saved}</small><small>Base administrativa: não equipa itens, não altera raça real nem transfere controle de NPC.</small></details>
}

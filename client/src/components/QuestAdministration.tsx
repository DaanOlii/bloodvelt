import { useState } from 'react'
import { LOCAL_PLAYER_ID, type AdminQuest } from '../game/rpg/adminQuests'
import type { Quest } from '../game/rpg/foundation'
export default function QuestAdministration({records,onChange}:{records:AdminQuest[];onChange:(next:AdminQuest[])=>void}) {
  const [name,setName]=useState(''),[group,setGroup]=useState<Quest['group']>('Missões'),[recipient,setRecipient]=useState<AdminQuest['recipient']>('all'),[playerId,setPlayerId]=useState(LOCAL_PLAYER_ID)
  const [steps,setSteps]=useState([{text:'',target:1}]),[message,setMessage]=useState('')
  const save=(next:AdminQuest[])=>{try{onChange(next);return true}catch{setMessage('Não foi possível salvar no armazenamento local.');return false}}
  const create=()=>{
    if(!name.trim()||steps.some(s=>!s.text.trim()||!Number.isInteger(s.target)||s.target<1||s.target>100000)||(recipient==='player'&&!playerId.trim())){setMessage('Preencha o nome, destinatário e objetivos válidos.');return}
    const id='adm-'+crypto.randomUUID()
    const quest:Quest={id,name:name.trim(),group,tracked:true,objectives:steps.map((s,i)=>({id:`${id}-${i}`,text:s.text.trim(),target:s.target,current:0}))}
    if(save([...records,{quest,recipient,playerId:recipient==='player'?playerId.trim():''}])){setName('');setSteps([{text:'',target:1}]);setMessage(recipient==='all'||playerId.trim()===LOCAL_PLAYER_ID?'Missão adicionada ao diário e objetivos locais.':'Missão registrada para destinatário futuro; servidor ainda não conectado.')}
  }
  return <section className="creator-npc bv-admin-quests bv-rpg"><h3>Administração de missões</h3><small>Modo local. ID do jogador atual: {LOCAL_PLAYER_ID}. Distribuição remota requer servidor.</small>
    <form onSubmit={e=>{e.preventDefault();create()}}>
      <label>Nome da missão<input value={name} maxLength={100} required onChange={e=>setName(e.target.value)}/></label>
      <label>Categoria<select value={group} onChange={e=>setGroup(e.target.value as Quest['group'])}><option>Missões</option><option>Campanha</option></select></label>
      <label>Destinatário<select value={recipient} onChange={e=>setRecipient(e.target.value as AdminQuest['recipient'])}><option value="all">Todos os jogadores (local: jogador atual)</option><option value="player">Jogador específico por ID</option></select></label>
      {recipient==='player'&&<label>ID do jogador<input required maxLength={100} value={playerId} onChange={e=>setPlayerId(e.target.value)}/></label>}
      <h4>Objetivos</h4>{steps.map((s,i)=><div className="bv-admin-step" key={i}><input aria-label={`Objetivo ${i+1}`} placeholder="Descrição do objetivo" required maxLength={160} value={s.text} onChange={e=>setSteps(a=>a.map((v,j)=>j===i?{...v,text:e.target.value}:v))}/><input aria-label="Quantidade" type="number" required min={1} max={100000} value={s.target||''} onChange={e=>setSteps(a=>a.map((v,j)=>j===i?{...v,target:Number(e.target.value)}:v))}/><button type="button" disabled={steps.length===1} onClick={()=>setSteps(a=>a.filter((_,j)=>j!==i))}>×</button></div>)}
      <div className="bv-admin-actions"><button type="button" disabled={steps.length>=12} onClick={()=>setSteps(a=>[...a,{text:'',target:1}])}>Adicionar objetivo</button><button type="submit">Criar e atribuir</button></div>
    </form><p role="status">{message}</p><h4>Missões criadas ({records.length})</h4>{records.map(r=><article className="bv-rpg-tile" key={r.quest.id}><strong>{r.quest.name}</strong><small>{r.quest.group} · {r.recipient==='all'?'Todos (local)':r.playerId} · {r.recipient==='player'&&r.playerId!==LOCAL_PLAYER_ID?'Aguardando servidor':'Disponível localmente'}</small>{r.quest.objectives.map(o=><div key={o.id}>{o.text} · {o.target}</div>)}<button type="button" onClick={()=>{if(save(records.filter(v=>v.quest.id!==r.quest.id)))setMessage('Missão removida.')}}>Remover missão</button></article>)}
  </section>
}

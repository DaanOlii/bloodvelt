import { useEffect, useRef, useState } from 'react'
import { rangerClips, rangerUrl } from '../game/rangerCatalog'
import './AnimationLab.css'

const humanFiles = import.meta.glob('../assets/entities/player/animations/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string,string>
const directions = ['south','southwest','west','northwest','north','northeast','east','southeast']
const directionNames = ['Sul','Sudoeste','Oeste','Noroeste','Norte','Nordeste','Leste','Sudeste']
const humanModes = ['idle','walk','run','crouch_idle','crouch_walk','crouch_run','jump','sit_transition','sit']
const labels: Record<string,string> = {
 idle:'Parado',walk:'Andar',run:'Correr',crouch_idle:'Agachado parado',crouch_walk:'Andar agachado',crouch_run:'Correr agachado',jump:'Pular',sit_transition:'Transição para sentar',sit:'Sentado',
 Idle_Loop:'Parado',Walk_Loop:'Andar',A_TPose:'Pose T',Crouch_Fwd_Loop:'Andar agachado',Crouch_Idle_Loop:'Agachado parado',Dance_Loop:'Dançar',Driving_Loop:'Dirigir',Hit_Chest:'Receber golpe no peito',Hit_Head:'Receber golpe na cabeça',Idle_Talking_Loop:'Conversar em pé',Idle_Torch_Loop:'Segurar tocha',Interact:'Interagir',Jog_Fwd_Loop:'Trotar',Jump_Land:'Aterrissar',Jump_Loop:'Permanecer no ar',PickUp_Table:'Pegar objeto na mesa',Pistol_Aim_Down:'Mirar pistola para baixo',Pistol_Aim_Neutral:'Mirar pistola à frente',Pistol_Aim_Up:'Mirar pistola para cima',Pistol_Idle_Loop:'Segurar pistola',Pistol_Reload:'Recarregar pistola',Pistol_Shoot:'Disparar pistola',Punch_Cross:'Soco cruzado',Punch_Jab:'Soco direto',Sitting_Enter:'Sentar em assento',Sitting_Exit:'Levantar do assento',Sitting_Idle_Loop:'Sentado em assento',Sitting_Talking_Loop:'Conversar sentado',Spell_Simple_Enter:'Preparar magia',Spell_Simple_Exit:'Encerrar magia',Spell_Simple_Idle_Loop:'Sustentar magia',Spell_Simple_Shoot:'Lançar magia',Sprint_Loop:'Correr',Sword_Attack:'Atacar com espada',Sword_Idle:'Postura de espada',Walk_Formal_Loop:'Caminhar formalmente',Death01:'Morrer',Fixing_Kneeling:'Consertar ajoelhado',Jump_Start:'Iniciar salto',Push_Loop:'Empurrar',Roll:'Rolar',Swim_Fwd_Loop:'Nadar para frente',Swim_Idle_Loop:' Boiar parado',Ground_Sit_Enter:'Sentar no chão',Ground_Sit_Loop:'Descansar sentado no chão',Ground_Sit_Exit:'Levantar do chão'
}
const label = (id:string) => labels[id] ?? id.replace(/_/g,' ')
function sheet(model:string,action:string,direction:string){
 const clip=model==='ranger'?rangerClips.find(c=>c.name===action):undefined
 const mirrored=model==='human'&&direction.includes('west')
 const facing=mirrored?direction.replace('west','east'):direction
 return {clip,mirrored,facing,url:model==='ranger'?(clip?.directions[direction]?rangerUrl(clip.directions[direction]):undefined):humanFiles[`../assets/entities/player/animations/human_${action}_${facing}.png`]}
}
function Thumbnail({model,action,direction}:{model:string;action:string;direction:string}){
 const ref=useRef<HTMLCanvasElement>(null)
 const {url,clip,mirrored}=sheet(model,action,direction)
 useEffect(()=>{
  let cancelled=false
  const ctx=ref.current?.getContext('2d');ctx?.clearRect(0,0,96,96)
  if(!url||!ctx)return
  const img=new Image()
  img.onload=()=>{if(cancelled)return;const w=clip?.width??256,h=clip?.height??256,r=Math.min(96/w,96/h); const n=clip?Math.floor((clip.frames-1)/2):0;const cols=Math.max(1,Math.floor(img.width/w));ctx.save();if(mirrored){ctx.translate(96,0);ctx.scale(-1,1)}ctx.drawImage(img,n%cols*w,Math.floor(n/cols)*h,w,h,(96-w*r)/2,(96-h*r)/2,w*r,h*r);ctx.restore()}
  img.src=url
  return()=>{cancelled=true;img.onload=null}
 },[url,clip,mirrored])
 return <canvas ref={ref} width={96} height={96} aria-hidden="true"/>
}
export default function AnimationLab(){
 const [model,setModel]=useState('ranger'),[action,setAction]=useState('Idle_Loop'),[direction,setDirection]=useState('south'),[speed,setSpeed]=useState(1),[playing,setPlaying]=useState(false),[loop,setLoop]=useState(true),[frame,setFrame]=useState(0),[count,setCount]=useState(1),[error,setError]=useState(''),[search,setSearch]=useState('')
 const canvas=useRef<HTMLCanvasElement>(null),image=useRef<HTMLImageElement|null>(null),columns=useRef(1),width=useRef(256),height=useRef(256)
 const {clip,mirrored,facing,url}=sheet(model,action,direction)
 const catalog=model==='ranger'?rangerClips.map(c=>c.name):humanModes
 const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 const resetPreview=()=>{setPlaying(false);setFrame(0);setCount(1);setError('')}
 const filtered=catalog.filter(a=>normalize(label(a)+' '+a).includes(normalize(search)))
 useEffect(()=>{let cancelled=false;image.current=null;const ctx=canvas.current?.getContext('2d');ctx?.clearRect(0,0,256,256);if(!url)return;const img=new Image();img.onload=()=>{if(cancelled)return;image.current=img;width.current=clip?.width??256;height.current=clip?.height??256;columns.current=Math.max(1,Math.floor(img.width/width.current));let n=clip?clip.frames:columns.current*Math.floor(img.height/height.current);if(model==='human'){if(action==='sit'||(action==='crouch_idle'&&facing!=='east'))n=1;else if(action.startsWith('crouch_')&&action!=='crouch_idle'&&['northeast','southeast'].includes(facing))n=3;else if(action==='walk'&&['south','southeast'].includes(facing))n=6;}setCount(Math.max(1,n));draw(0)};img.onerror=()=>{if(!cancelled)setError('Falha ao carregar imagem')};img.src=url;function draw(n:number){const ctx=canvas.current?.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,256,256);ctx.save();if(mirrored){ctx.translate(256,0);ctx.scale(-1,1)}const w=width.current,h=height.current,r=Math.min(1,256/w,256/h);ctx.drawImage(img,n%columns.current*w,Math.floor(n/columns.current)*h,w,h,(256-w*r)/2,(256-h*r)/2,w*r,h*r);ctx.restore()}return()=>{cancelled=true}},[url,model,action,facing,mirrored,clip]);
 useEffect(()=>{const img=image.current,ctx=canvas.current?.getContext('2d');if(!img||!ctx)return;const w=width.current,h=height.current,r=Math.min(1,256/w,256/h);ctx.clearRect(0,0,256,256);ctx.save();if(mirrored){ctx.translate(256,0);ctx.scale(-1,1)}ctx.drawImage(img,frame%columns.current*w,Math.floor(frame/columns.current)*h,w,h,(256-w*r)/2,(256-h*r)/2,w*r,h*r);ctx.restore()},[frame,mirrored,count]);
 useEffect(()=>{if(!playing)return;const timer=window.setInterval(()=>setFrame(n=>n+1<count?n+1:loop?0:n),1000/((clip?.fps??12)*speed));return()=>window.clearInterval(timer)},[playing,count,loop,speed,clip]);
 return <details className="creator-appearance animation-lab" open><summary>Laboratório de animações</summary>
 <div className="animation-lab-toolbar"><label>Modelo<select value={model} onChange={e=>{resetPreview();setModel(e.target.value);setAction(e.target.value==='ranger'?'Idle_Loop':'idle');setSearch('')}}><option value="human">Aventureiro</option><option value="ranger">Patrulheiro</option></select></label><label>Direção<select value={direction} onChange={e=>{resetPreview();setDirection(e.target.value)}}>{directions.map((d,i)=><option key={d} value={d}>{directionNames[i]}</option>)}</select></label><label>Velocidade<select value={speed} onChange={e=>setSpeed(Number(e.target.value))}>{[0.25,0.5,1,1.5,2].map(n=><option key={n} value={n}>{n}x</option>)}</select></label></div>
 <div className="animation-lab-preview"><canvas ref={canvas} width={256} height={256}/><div className="animation-lab-meta"><strong>{label(action)}</strong><small>{action}</small><small>{(!url?'Folha não encontrada':error)||`Quadro ${frame+1}/${count} · ${clip?.fps??12} FPS`}</small><input aria-label="Quadro" type="range" min={0} max={count-1} value={frame} onChange={e=>{setPlaying(false);setFrame(Number(e.target.value))}}/><div className="animation-lab-actions"><button type="button" disabled={!url||!!error} onClick={()=>{if(!playing&&frame===count-1)setFrame(0);setPlaying(!playing)}}>{playing?'Pausar':'Reproduzir'}</button><button type="button" onClick={()=>{setPlaying(false);setFrame(n=>(n+1)%count)}}>Próximo quadro</button></div><label><input type="checkbox" checked={loop} onChange={e=>setLoop(e.target.checked)}/> Repetir</label></div></div>
 <h3>Biblioteca de animações ({catalog.length})</h3><input className="creator-search" aria-label="Pesquisar animações" placeholder="Pesquisar: sentar, correr, pular..." value={search} onChange={e=>setSearch(e.target.value)}/><div className="animation-lab-grid">{filtered.map(a=><button type="button" key={a} className={`animation-card ${a===action?'active':''}`} aria-pressed={a===action} title={a} onClick={()=>{if(a!==action){resetPreview();setAction(a)}else{setPlaying(false);setFrame(0)}}}><Thumbnail model={model} action={a} direction={direction}/><strong>{label(a)}</strong><small>{a}</small></button>)}</div>{!filtered.length&&<div className="creator-empty">Nenhuma animação encontrada.</div>}</details>
}

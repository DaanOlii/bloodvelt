import { useEffect, useMemo, useRef, useState } from 'react'
import { universalClips } from './universalAnimationCatalog'
import { rangerClips, rangerUrl, rangerV3Bindings } from '../game/rangerCatalog'
import './UniversalAnimationLibrary.css'

const directions = ['south','southwest','west','northwest','north','northeast','east','southeast']
const labels = ['Sul','Sudoeste','Oeste','Noroeste','Norte','Nordeste','Leste','Sudeste']
const humanFiles = import.meta.glob('../assets/entities/player/animations/*.png',{eager:true,query:'?url',import:'default'}) as Record<string,string>
type HumanMeta = {columns:number;rows:number;frames:number}
const humanMeta: Record<string,Record<string,HumanMeta>> = {"crouch_idle": {"east": {"columns": 4, "rows": 1, "frames": 4}, "north": {"columns": 1, "rows": 1, "frames": 1}, "northeast": {"columns": 1, "rows": 1, "frames": 1}, "south": {"columns": 1, "rows": 1, "frames": 1}, "southeast": {"columns": 1, "rows": 1, "frames": 1}}, "crouch_run": {"east": {"columns": 4, "rows": 2, "frames": 8}, "north": {"columns": 4, "rows": 1, "frames": 4}, "northeast": {"columns": 3, "rows": 1, "frames": 3}, "south": {"columns": 4, "rows": 1, "frames": 4}, "southeast": {"columns": 3, "rows": 1, "frames": 3}}, "crouch_walk": {"east": {"columns": 4, "rows": 2, "frames": 8}, "north": {"columns": 4, "rows": 1, "frames": 4}, "northeast": {"columns": 3, "rows": 1, "frames": 3}, "south": {"columns": 4, "rows": 1, "frames": 4}, "southeast": {"columns": 3, "rows": 1, "frames": 3}}, "idle": {"east": {"columns": 4, "rows": 1, "frames": 4}, "north": {"columns": 4, "rows": 1, "frames": 4}, "northeast": {"columns": 4, "rows": 1, "frames": 4}, "south": {"columns": 4, "rows": 1, "frames": 4}, "southeast": {"columns": 4, "rows": 1, "frames": 4}}, "jump": {"east": {"columns": 4, "rows": 2, "frames": 8}, "north": {"columns": 4, "rows": 2, "frames": 8}, "northeast": {"columns": 4, "rows": 2, "frames": 8}, "south": {"columns": 4, "rows": 2, "frames": 8}, "southeast": {"columns": 4, "rows": 2, "frames": 8}}, "run": {"east": {"columns": 4, "rows": 2, "frames": 8}, "north": {"columns": 4, "rows": 2, "frames": 8}, "northeast": {"columns": 4, "rows": 2, "frames": 8}, "south": {"columns": 4, "rows": 2, "frames": 8}, "southeast": {"columns": 4, "rows": 2, "frames": 8}}, "sit": {"east": {"columns": 1, "rows": 1, "frames": 1}, "north": {"columns": 1, "rows": 1, "frames": 1}, "northeast": {"columns": 1, "rows": 1, "frames": 1}, "south": {"columns": 1, "rows": 1, "frames": 1}, "southeast": {"columns": 1, "rows": 1, "frames": 1}}, "sit_transition": {"east": {"columns": 4, "rows": 2, "frames": 8}, "north": {"columns": 4, "rows": 2, "frames": 8}, "northeast": {"columns": 4, "rows": 2, "frames": 8}, "south": {"columns": 4, "rows": 2, "frames": 8}, "southeast": {"columns": 4, "rows": 2, "frames": 8}}, "walk": {"east": {"columns": 4, "rows": 2, "frames": 8}, "north": {"columns": 4, "rows": 1, "frames": 4}, "northeast": {"columns": 4, "rows": 1, "frames": 4}, "south": {"columns": 4, "rows": 2, "frames": 6}, "southeast": {"columns": 4, "rows": 2, "frames": 6}}}
const normalize = (s:string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function functionGroup(name:string,category:string) {
 const n=normalize(name),c=normalize(category)
 if (/tpose|pose/.test(n)||c.includes('pose')) return 'Poses técnicas'
 if (/ground_sit|sitting|sit_|^sit$|crouch|kneel/.test(n)) return 'Posturas e descanso'
 if (/jump|roll|swim|vault|land/.test(n)||c==='jump') return 'Saltos e movimentos especiais'
 if (/combat|bow|pistol|sword|attack|punch|shield|spear|throw|weapon|unsheathe|hit_|death|boomerang|ball|spell|polearm|^1h$|^2h$/.test(n+' '+c)) return 'Combate e magia'
 if (/dance|talk|conversation|call|interact|wave/.test(n+' '+c)) return 'Interação e social'
 if (/farm|fish|mining|gather|hammer|fixing|pickup|torch|push/.test(n+' '+c)) return 'Trabalho e coleta'
 if (/walk|run|sprint|jog|step|turn|strafe|directional|rootmotion/.test(n+' '+c)) return 'Locomoção'
 if (/idle|repouso/.test(n+' '+c)) return 'Repouso'
 return 'Outras ações'
}
type Entry = {id:string;name:string;source:string;group:string;category:string;fps:number;loop:boolean;description:string;sheet:(direction:string)=>{url:string;frames:number;columns:number;rows:number;w:number;h:number;ax:number;ay:number;mirror?:boolean}}
const entries:Entry[] = [
 ...universalClips.map(c=>({id:c.id,name:c.name,source:'Universal V3',group:functionGroup(c.name,c.category),category:c.category,fps:c.fps,loop:c.loop,description:c.packages.join(' · '),sheet:(d:string)=>({url:rangerUrl('v3/'+c.directions[d]),frames:c.frames,columns:c.columns,rows:c.rows,w:c.cellWidth,h:c.cellHeight,ax:c.anchorX,ay:c.anchorY})})),
 ...rangerClips.map(c=>({id:'legacy:'+c.name,name:c.name,source:'Patrulheiro original',group:functionGroup(c.name,''),category:'Original',fps:c.fps,loop:c.loop,description:'Animação preservada',sheet:(d:string)=>({url:rangerUrl(c.directions[d]),frames:c.frames,columns:c.columns,rows:Math.ceil(c.frames/c.columns),w:c.width,h:c.height,ax:c.originX*c.width,ay:c.originY*c.height})})),
 ...Object.keys(humanMeta).map(name=>({id:'human:'+name,name,source:'Aventureiro',group:functionGroup(name,''),category:'Original',fps:12,loop:!['jump','sit_transition'].includes(name),description:'Animação original do aventureiro',sheet:(d:string)=>{const mirror=d.includes('west'),f=mirror?d.replace('west','east'):d;const meta=humanMeta[name][f];return {...meta,url:humanFiles[`../assets/entities/player/animations/human_${name}_${f}.png`],w:256,h:256,ax:128,ay:224,mirror}}}))
]
const groups = ['Repouso','Locomoção','Posturas e descanso','Saltos e movimentos especiais','Combate e magia','Trabalho e coleta','Interação e social','Poses técnicas','Outras ações']
const sources = ['Universal V3','Patrulheiro original','Aventureiro']
const bindings = Object.entries(rangerV3Bindings)
const bindingLabels:Record<string,string>={Idle_Loop:'Parado',Walk_Loop:'Andar',Sprint_Loop:'Correr'}
export default function UniversalAnimationLibrary({visible=true}:{visible?:boolean}) {
 const [source,setSource]=useState(''),[group,setGroup]=useState(''),[search,setSearch]=useState(''),[selected,setSelected]=useState(bindings[0][1]),[direction,setDirection]=useState('south'),[speed,setSpeed]=useState(1),[playing,setPlaying]=useState(true),[loop,setLoop]=useState('auto'),[frame,setFrame]=useState(0),[error,setError]=useState(''),[loadedResult,setLoadedResult]=useState<{url:string;image:HTMLImageElement}|null>(null)
 const [mapStatus,setMapStatus]=useState('')
 const resetPreview=()=>{setFrame(0);setError('');setMapStatus('')}
 const canvas=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{const handle=(e:Event)=>setMapStatus((e as CustomEvent<string>).detail);window.addEventListener('bloodvelt:v3-preview-result',handle);return()=>{window.removeEventListener('bloodvelt:v3-preview-result',handle);window.dispatchEvent(new Event('bloodvelt:v3-preview-stop'))}},[])
 useEffect(()=>{if(!visible)window.dispatchEvent(new Event('bloodvelt:v3-preview-stop'))},[visible])
 const filtered=useMemo(()=>entries.filter(c=>(!source||c.source===source)&&(!group||c.group===group)&&normalize(c.name+' '+c.description+' '+c.category+' '+c.group).includes(normalize(search))),[source,group,search])
 const clip=filtered.find(c=>c.id===selected)??filtered[0]
 const sheet=useMemo(()=>clip?.sheet(direction),[clip,direction])
 useEffect(()=>{window.dispatchEvent(new Event('bloodvelt:v3-preview-stop'))},[clip?.id,direction])
 const loaded=visible&&loadedResult?.url===sheet?.url?loadedResult?.image??null:null
 const repeat=loop==='yes'||(loop==='auto'&&(!!clip?.loop||bindings.some(([,id])=>id===clip?.id)))
 useEffect(()=>{if(!visible||!sheet?.url)return;let alive=true;const img=new Image();img.onload=()=>{if(!alive)return;if(img.naturalWidth<sheet.columns*sheet.w||img.naturalHeight<sheet.rows*sheet.h){setLoadedResult(null);setError('Dimensões incompatíveis.');return}setError('');setFrame(0);setLoadedResult({url:sheet.url,image:img})};img.onerror=()=>{if(alive){setLoadedResult(null);setError('Folha indisponível. Confira a pasta local e reinicie o servidor Vite.')}};img.src=sheet.url;return()=>{alive=false;img.onload=null;img.onerror=null}},[sheet,visible])
 useEffect(()=>{if(!visible||!playing||!loaded||!sheet||!clip)return;const t=window.setInterval(()=>setFrame(n=>n+1<sheet.frames?n+1:repeat?0:n),1000/(clip.fps*speed));return()=>window.clearInterval(t)},[visible,playing,loaded,sheet,clip,repeat,speed])
 useEffect(()=>{const ctx=canvas.current?.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,320,300);ctx.strokeStyle='#9b896044';ctx.beginPath();ctx.moveTo(8,238);ctx.lineTo(312,238);ctx.stroke();if(!loaded||!sheet)return;const n=Math.min(frame,sheet.frames-1),s=Math.min(.72,310/sheet.w,280/sheet.h);ctx.save();if(sheet.mirror){ctx.translate(320,0);ctx.scale(-1,1)}ctx.drawImage(loaded,n%sheet.columns*sheet.w,Math.floor(n/sheet.columns)*sheet.h,sheet.w,sheet.h,160-sheet.ax*s,238-sheet.ay*s,sheet.w*s,sheet.h*s);ctx.restore()},[loaded,sheet,frame])
 return <section className="bv-universal"><h3>Biblioteca de animações</h3><small>{entries.length} movimentos · 520 V3 · 46 originais do patrulheiro · 9 do aventureiro</small>
 <div className="bv-universal-body"><div className="vs-stats">{bindings.map(([name,id])=><button key={id} type="button" onClick={()=>{resetPreview();setSource('');setGroup('');setSearch('');setSelected(id);setPlaying(true)}}>{bindingLabels[name]} · V3</button>)}</div>
 <label>Pesquisar<input value={search} onChange={e=>{resetPreview();setSearch(e.target.value)}} placeholder="Nome ou função"/></label>
 <label>Origem<select value={source} onChange={e=>{resetPreview();setSource(e.target.value)}}><option value="">Todas</option>{sources.map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Função<select value={group} onChange={e=>{resetPreview();setGroup(e.target.value)}}><option value="">Todas</option>{groups.map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Movimento ({filtered.length})<select value={clip?.id??''} onChange={e=>{resetPreview();setSelected(e.target.value)}}>{filtered.map(c=><option key={c.id} value={c.id}>{c.name} · {c.source} · {c.id.slice(0,8)}</option>)}</select></label>
 {clip&&sheet&&<><small>{clip.group} · {clip.description}</small><label>Direção<select value={direction} onChange={e=>{resetPreview();setDirection(e.target.value)}}>{directions.map((d,i)=><option key={d} value={d}>{labels[i]}</option>)}</select></label><canvas ref={canvas} width={320} height={300} aria-label="Prévia da animação"/><small role="status">{error||(!loaded?'Carregando folha…':`${sheet.frames} quadros · ${clip.fps} FPS · ${sheet.w}×${sheet.h}`)}</small>
 <div className="bv-universal-controls"><button type="button" disabled={!loaded} onClick={()=>{if(!playing&&frame===sheet.frames-1)setFrame(0);setPlaying(v=>!v)}}>{playing?'Pausar':'Reproduzir'}</button><button type="button" onClick={()=>{setPlaying(false);setFrame(n=>Math.max(0,n-1))}}>◀</button><button type="button" onClick={()=>{setPlaying(false);setFrame(n=>Math.min(sheet.frames-1,n+1))}}>▶</button><button type="button" onClick={()=>setFrame(0)}>Reiniciar</button></div>
 <label>Quadro {Math.min(frame+1,sheet.frames)}/{sheet.frames}<input type="range" min={0} max={sheet.frames-1} value={Math.min(frame,sheet.frames-1)} onChange={e=>{setPlaying(false);setFrame(Number(e.target.value))}}/></label>
 <label>Velocidade<select value={speed} onChange={e=>setSpeed(Number(e.target.value))}>{[.25,.5,1,1.5,2].map(v=><option key={v} value={v}>{v}×</option>)}</select></label>
 <label>Repetição<select value={loop} onChange={e=>setLoop(e.target.value)}><option value="auto">Padrão ({clip.loop||bindings.some(([,id])=>id===clip.id)?'contínua':'única'})</option><option value="yes">Contínua</option><option value="no">Única</option></select></label>
 {clip.source==='Universal V3'&&<><div className="bv-universal-controls"><button type="button" disabled={!loaded} onClick={()=>window.dispatchEvent(new CustomEvent('bloodvelt:v3-preview',{detail:{id:clip.id,direction,speed,loop:repeat}}))}>Testar no patrulheiro</button><button type="button" onClick={()=>{window.dispatchEvent(new Event('bloodvelt:v3-preview-stop'));setMapStatus('Prévia interrompida.')}}>Interromper teste</button></div>{mapStatus&&<small role="status">{mapStatus}</small>}</>}
 <small>{bindings.some(([,id])=>id===clip.id)?'Vinculada à movimentação básica do patrulheiro.':'Disponível para inspeção; não vinculada automaticamente à jogabilidade.'}</small></>}
 {!clip&&<small>Nenhuma animação encontrada.</small>}</div></section>
}

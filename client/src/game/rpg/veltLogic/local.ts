import { Engine, validRules, type Adapter, type Rule, type Sample, type Target } from './engine'
// V2: independently reconstructed schema; never overwrite any historical F27 v1 data.
const KEY='bloodvelt:veltlogic:velturia:v2'
let adapter:Adapter|null=null
let engine:Engine|null=null
let rules:Rule[]=[]
let error=''
let loaded=false
const listeners=new Set<()=>void>()
let snapshot={rules, error, ready:false, logs:[] as Engine['logs'], variables:[] as [string,number][], states:[] as [string,boolean][]}
function notify(){snapshot={rules,error,ready:!!engine,logs:engine?.logs??[],variables:[...(engine?.variables??[])],states:[...(engine?.states??[])]};listeners.forEach(l=>l())}
function load(){if(loaded)return;loaded=true;try{const raw=localStorage.getItem(KEY);if(raw!==null){const data:unknown=JSON.parse(raw);if(!validRules(data))throw new Error('Formato inválido');rules=data}}catch{error='Não foi possível ler as regras. Dados preservados; gravação bloqueada.'}}
export const getLogic=()=>snapshot
export const readTargets=()=>adapter?.targets?.()??[]
export function subscribeLogic(l:()=>void){listeners.add(l);return()=>{listeners.delete(l)}}
export function saveRules(next:Rule[]):string|null {
  if(!engine)return 'Mapa indisponível.'
  if(error)return error
  if(!validRules(next))return 'Regra inválida: confira limites, alvos, nomes e números (máximo uma ação de passagem por regra).'
  try{localStorage.setItem(KEY,JSON.stringify(next))}catch{return 'Falha ao salvar. As regras anteriores foram mantidas.'}
  rules=structuredClone(next);engine.replace(rules);return null
}
export function attachLogic(world:Adapter){load();adapter=world;engine=new Engine(world,notify);engine.replace(rules);return()=>{if(adapter===world){adapter=null;engine=null;notify()}}}
export function tickLogic(s:Sample,now:number){engine?.tick(s,now)}
export function testRule(id:string){return engine?.run(id,performance.now(),true)??false}
export function hasInteraction(t:Target){return engine?.hasInteraction(t)??false}
export function interactLogic(t:Target){engine?.interact(t,performance.now())}
export function forgetTarget(t:Target){engine?.forget(t)}

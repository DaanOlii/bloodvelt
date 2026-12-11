// Independent local rule engine. No rendering, eval, network or reward authority.
export const MAP_ID = 'base-map-01'
export const LIMIT = 100
export type Target = { kind: 'object' | 'npc'; id: number; model: string }
export type Trigger = { kind: 'manual' } | { kind: 'timer'; seconds: number } | { kind: 'enter' | 'exit'; x: number; y: number; radius: number } | { kind: 'interact'; target: Target }
export type Condition = { kind: 'always' } | { kind: 'variable'; name: string; value: number } | { kind: 'stamina'; value: number } | { kind: 'state'; target: Target; value: boolean }
export type Action = { kind: 'message'; text: string } | { kind: 'set' | 'add'; name: string; value: number } | { kind: 'state' | 'barrier'; target: Target; mode: 'on' | 'off' | 'toggle' }
export type Rule = { id: string; name: string; enabled: boolean; mapId: string; trigger: Trigger; conditions: Condition[]; actions: Action[]; cooldown: number; once: boolean }
export type Sample = { x: number; y: number; stamina: number }
export type Log = { id: string; name: string; status: 'ok' | 'blocked' | 'error'; detail: string; time: number }
export type Adapter = { targets?(): Target[]; exists(target: Target): boolean; barrier(target: Target, open: boolean): string | null; message(text: string): void }
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const number = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max
const text = (v: unknown, max: number): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= max
const variable = (v: unknown): v is string => typeof v === 'string' && /^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(v)
export const validTarget = (v: unknown): v is Target => record(v) && (v.kind === 'object' || v.kind === 'npc') && number(v.id, 1, Number.MAX_SAFE_INTEGER - 1) && Number.isSafeInteger(v.id) && text(v.model, 160)
const validTrigger = (v: unknown): v is Trigger => record(v) && (v.kind === 'manual' || (v.kind === 'timer' && number(v.seconds, 2, 3600)) || ((v.kind === 'enter' || v.kind === 'exit') && number(v.x,-1e6,1e6) && number(v.y,-1e6,1e6) && number(v.radius, 8, 5000)) || (v.kind === 'interact' && validTarget(v.target)))
const validCondition = (v: unknown): v is Condition => record(v) && (v.kind === 'always' || (v.kind === 'variable' && variable(v.name) && number(v.value,-1e6,1e6)) || (v.kind === 'stamina' && number(v.value,0,100)) || (v.kind === 'state' && validTarget(v.target) && typeof v.value === 'boolean'))
const validAction = (v: unknown): v is Action => record(v) && ((v.kind === 'message' && text(v.text,240)) || ((v.kind === 'set' || v.kind === 'add') && variable(v.name) && number(v.value,-1e6,1e6)) || ((v.kind === 'state' || v.kind === 'barrier') && validTarget(v.target) && (v.kind !== 'barrier' || v.target.kind === 'object') && ['on','off','toggle'].some(m=>m===v.mode)))
export function validRule(v: unknown): v is Rule {
  return record(v) && text(v.id,80) && text(v.name,80) && typeof v.enabled==='boolean' && v.mapId===MAP_ID && validTrigger(v.trigger) && Array.isArray(v.conditions) && v.conditions.length<=8 && v.conditions.every(validCondition) && Array.isArray(v.actions) && v.actions.length>0 && v.actions.length<=8 && v.actions.every(validAction) && v.actions.filter(a=>a.kind==='barrier').length<=1 && number(v.cooldown,0,3600) && typeof v.once==='boolean'
}
export function validRules(v: unknown): v is Rule[] { return Array.isArray(v) && v.length<=LIMIT && v.every(validRule) && new Set(v.map(r=>r.id)).size===v.length }
export const targetKey = (t: Target) => `${t.kind}:${t.id}:${t.model}`
export class Engine {
  rules: Rule[] = []
  variables = new Map<string,number>()
  states = new Map<string,boolean>()
  logs: Log[] = []
  private last = new Map<string,number>()
  private due = new Map<string,number>()
  private inside = new Map<string,boolean>()
  private completed = new Set<string>()
  sample: Sample | null = null
private adapter: Adapter
private changed: () => void

constructor(adapter: Adapter, changed: () => void = () => {}) {
  this.adapter = adapter
  this.changed = changed
}
  replace(rules: Rule[]) {
    if (!validRules(rules)) throw new Error('Regras inválidas')
    const old = new Map(this.rules.map(r=>[r.id,JSON.stringify(r)]))
    const next = new Map(rules.map(r=>[r.id,JSON.stringify(r)]))
    for(const [id,signature] of old) {
      if(next.get(id)!==signature) { this.due.delete(id);this.inside.delete(id) }
      if(!next.has(id)) { this.last.delete(id);this.completed.delete(id) }
    }
    this.rules = structuredClone(rules)
    this.changed()
  }
  private log(rule: Rule,status:Log['status'],detail:string) {
    this.logs=[{id:rule.id,name:rule.name,status,detail,time:Date.now()},...this.logs].slice(0,LIMIT)
    this.changed()
    return status==='ok'
  }
  run(id:string, now:number, explicit=false):boolean {
    const r=this.rules.find(rule=>rule.id===id)
    if(!r || !r.enabled || !this.sample) return false
    if((r.once&&this.completed.has(id)) || now-(this.last.get(id)??-Infinity)<r.cooldown*1000) return false
    // Throttle repeated blocked/error executions too (minimum 250 ms).
    if(now-(this.last.get(id)??-Infinity)<250) return false
    this.last.set(id,now)
    if(r.trigger.kind==='interact'&&!this.adapter.exists(r.trigger.target)) return this.log(r,'error','Alvo do gatilho não encontrado')
    for(const c of r.conditions) {
      const ok=c.kind==='always'||(c.kind==='variable'&&(this.variables.get(c.name)??0)>=c.value)||(c.kind==='stamina'&&this.sample.stamina>=c.value)||(c.kind==='state'&&this.adapter.exists(c.target)&&(this.states.get(targetKey(c.target))??false)===c.value)
      if(!ok) return this.log(r,'blocked','Condição não satisfeita')
    }
    const vars=new Map(this.variables), states=new Map(this.states), messages:string[]=[]
    let barrier: {target:Target;open:boolean}|undefined
    for(const a of r.actions) {
      if(a.kind==='message') messages.push(a.text)
      else if(a.kind==='set'||a.kind==='add') {
        const value=a.kind==='set'?a.value:(vars.get(a.name)??0)+a.value
        if(!number(value,-1e6,1e6)) return this.log(r,'error','Limite numérico excedido')
        vars.set(a.name,value)
      } else if(a.kind==='state'||a.kind==='barrier') {
        if(!this.adapter.exists(a.target)) return this.log(r,'error','Objeto/NPC não encontrado ou modelo alterado')
        const key=(a.kind==='barrier'?'passage:':'')+targetKey(a.target), value=a.mode==='toggle'?!states.get(key):a.mode==='on'
        states.set(key,value)
        if(a.kind==='barrier') barrier={target:a.target,open:value}
      }
    }
    if(vars.size>LIMIT||states.size>LIMIT) return this.log(r,'error','Limite de variáveis ou estados excedido')
    if(barrier) { const error=this.adapter.barrier(barrier.target,barrier.open); if(error) return this.log(r,'error',error) }
    this.variables=vars; this.states=states
    this.completed.add(id)
    for(const message of messages) this.adapter.message(message)
    return this.log(r,'ok',explicit?'Teste manual executado':'Evento executado')
  }
  tick(sample:Sample,now:number) {
    this.sample=sample
    for(const r of this.rules) {
      if(!r.enabled) continue
      const t=r.trigger
      if(t.kind==='timer') {
        const due=this.due.get(r.id)
        if(due===undefined||now>=due) {this.due.set(r.id,now+t.seconds*1000);if(due!==undefined)this.run(r.id,now)}
      } else if(t.kind==='enter'||t.kind==='exit') {
        const inside=(sample.x-t.x)**2+(sample.y-t.y)**2<=t.radius**2, previous=this.inside.get(r.id)
        this.inside.set(r.id,inside)
        if(previous!==undefined&&previous!==inside&&inside===(t.kind==='enter'))this.run(r.id,now)
      }
    }
  }
  hasInteraction(t:Target) { return this.rules.some(r=>r.enabled&&r.trigger.kind==='interact'&&targetKey(r.trigger.target)===targetKey(t)) }
  interact(t:Target,now:number) { if(!this.adapter.exists(t))return; for(const r of this.rules)if(r.enabled&&r.trigger.kind==='interact'&&targetKey(r.trigger.target)===targetKey(t))this.run(r.id,now) }
  forget(t:Target){this.states.delete(targetKey(t));this.states.delete('passage:'+targetKey(t));this.changed()}
}

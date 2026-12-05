// Base de apresentação e contratos locais. Nenhuma recompensa ou regra de combate é concedida aqui.
export const racialBranches = { Humano: ['Disciplina','Resiliência','Conhecimento'], Vampiro: ['Hemomancia','Vitalidade','Predação'], Lobisomem: ['Ferocidade','Resistência','Instinto'], Infernal: ['Devastação','Corrupção','Domínio'] } as const
export const classBranches = { Guerreiro: ['Berserker','Duelista','Mestre de Armas'], Guardião: ['Fortaleza','Vingador','Sentinela'], Assassino: ['Executor','Sombras','Venenos'], Atirador: ['Precisão','Caçada','Armadilhas'], Mago: ['Elementalismo','Domínio Arcano','Controle'], Templário: ['Julgamento','Restauração','Consagração'] } as const
export const treeLevels = { Racial: 15, Classe: 20, Universal: 30 } as const
export const primaryAttributes = ['Força','Constituição','Destreza','Agilidade','Inteligência','Sabedoria','Percepção','Sorte'] as const
export const equipmentSlots = ['Elmo','Ombreiras','Peitoral','Manoplas','Cinto','Calças','Botas','Amuleto','Brinco','Anel I','Anel II','Manto','Arma principal','Mão secundária'] as const
export const collectionCategories = ['Montarias','Mascotes','Brinquedos','Aparências','Residências'] as const
export type CollectionCategory = typeof collectionCategories[number]
export type CollectionEntry = { id: string; name: string; category: CollectionCategory; description: string; unlocked: boolean; origin?: string; rarity?: string }
export type Objective = { id: string; text: string; current: number; target: number }
export type Quest = { id: string; name: string; group: 'Campanha' | 'Missões'; objectives: Objective[]; tracked: boolean }
export type Effect = { id: string; name: string; kind: 'positive' | 'negative' | 'debilitating'; description: string; expiresAt?: number; stacks: number }
export type Reputation = { id: string; name: string; region?: string; current: number; target: number }
export type Currency = { id: string; name: string; region?: string; amount: number }
export type Title = { id: string; name: string; unlocked: boolean; bonus?: string }
export type Skill = { id: string; name: string; category: 'Racial' | 'Classe' | 'Talentos' | 'Geral' | 'Profissões'; description: string; unlocked: boolean; passive: boolean; cooldown?: number; cost?: string; range?: string }
export type Talent = { id: string; name: string; requires: string[]; description: string; maxRank: number }
export type CalendarEvent = { id: string; title: string; startsAt: number; endsAt?: number }
export type TerrainKind = 'ground' | 'shallow-water' | 'deep-water' | 'blocked-water'
export const terrainDefinitions: Record<TerrainKind, { movement: 'walk' | 'swim' | 'blocked'; mountAllowed: boolean }> = { ground: { movement:'walk',mountAllowed:true }, 'shallow-water':{movement:'walk',mountAllowed:false}, 'deep-water':{movement:'swim',mountAllowed:false}, 'blocked-water':{movement:'blocked',mountAllowed:false} }
export type RpgView = { quests: Quest[]; effects: Effect[]; reputations: Reputation[]; currencies: Currency[]; titles: Title[]; collections: CollectionEntry[]; skills: Skill[]; calendar: CalendarEvent[]; visualTitle: string | null; activeBonusTitle: string | null }
export const initialRpgView: RpgView = { quests: [], effects: [], reputations: [], currencies: [], titles: [], collections: [], skills: [], calendar: [], visualTitle: null, activeBonusTitle: null }
// Dados de demonstração exclusivamente para testes da interface. Não fazem parte da progressão oficial.
export const demoQuest: Quest = {id:'preview',name:'Teste de acompanhamento',group:'Missões',tracked:true,objectives:[{id:'preview-step',text:'Validar objetivo de teste',current:0,target:3}]}
export const demoTalents: Talent[] = [
 {id:'root',name:'Fundamento',requires:[],description:'Nó inicial de demonstração.',maxRank:1},
 {id:'a',name:'Ramo A',requires:['root'],description:'Exemplo de aprimoramento.',maxRank:2},
 {id:'b',name:'Ramo B',requires:['root'],description:'Exemplo de caminho alternativo.',maxRank:1},
 {id:'end',name:'Convergência',requires:['a','b'],description:'Exemplo de pré-requisitos múltiplos.',maxRank:1},
]
export function canLearn(node: Talent, nodes: Talent[], ranks: Record<string,number>, points: number): boolean {
 return points>0 && (ranks[node.id]??0)<node.maxRank && node.requires.every(id=> { const prerequisite=nodes.find(t=>t.id===id); return !!prerequisite && (ranks[id]??0)>=prerequisite.maxRank })
}

// Fixtures descartáveis, só habilitadas pelo usuário em DEV; não criam bens reais.
export function createDemoView(now: number): RpgView {
 return {
  ...initialRpgView,
  quests:[demoQuest],
  effects:[{id:'demo-positive',name:'Benefício (teste)',kind:'positive',description:'Exemplo visual; sem bônus real.',expiresAt:now+90000,stacks:2},{id:'demo-negative',name:'Penalidade (teste)',kind:'negative',description:'Exemplo visual; sem penalidade real.',expiresAt:now+60000,stacks:1}],
  reputations:[{id:'demo-rep',name:'Facção de teste',region:'Veltúria',current:30,target:100}],
  currencies:[{id:'demo-gold',name:'Ouro de teste',amount:100},{id:'demo-regional',name:'Moeda regional de teste',region:'Veltúria',amount:12}],
  titles:[{id:'demo-title',name:'Título de teste',unlocked:true},{id:'demo-title-locked',name:'Título bloqueado de teste',unlocked:false}],
  collections:collectionCategories.map((category,i)=>({id:`demo-collection-${i}`,name:`Exemplo de ${category.toLocaleLowerCase('pt-BR')}`,category,description:'Registro de demonstração, sem posse ou recompensa real.',unlocked:i===0,origin:'Ambiente de teste'})),
  skills:[{id:'demo-active',name:'Ação racial de teste',category:'Racial',description:'Demonstra somente o vínculo com a barra de ações.',unlocked:true,passive:false},{id:'demo-passive',name:'Passiva de teste',category:'Racial',description:'Não pode ser vinculada à barra de ações.',unlocked:true,passive:true}],
  calendar:[{id:'demo-event',title:'Evento de teste (local)',startsAt:now}],
 }
}

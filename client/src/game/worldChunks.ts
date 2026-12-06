export const CHUNK_SIZE = 16
export type ChunkSector = { id: string; x: number; y: number; width: number; height: number }
export type WorldChunk = ChunkSector & { mapId: string; col: number; row: number; state: 'active'|'prepare'|'distant' }
export type ChunkSnapshot = { sectors: ChunkSector[]; chunks: WorldChunk[]; current: string|null; activeRadius: number; prepareRadius: number; overlay: boolean; fps: number; objects: number; visibleObjects: number }
export function buildChunks(sectors: ChunkSector[]): WorldChunk[] {
  return sectors.flatMap(s => {
    const result: WorldChunk[] = []
    for (let y=0;y<s.height;y+=CHUNK_SIZE) for(let x=0;x<s.width;x+=CHUNK_SIZE) result.push({id:`${s.id}:${x/CHUNK_SIZE},${y/CHUNK_SIZE}`,mapId:s.id,col:x/CHUNK_SIZE,row:y/CHUNK_SIZE,x:s.x+x,y:s.y+y,width:Math.min(CHUNK_SIZE,s.width-x),height:Math.min(CHUNK_SIZE,s.height-y),state:'distant'})
    return result
  })
}
export function locateChunk(chunks: WorldChunk[], x:number,y:number) { return chunks.find(c=>x>=c.x && y>=c.y && x<c.x+c.width && y<c.y+c.height) }
// Distância topológica entre retângulos, incluindo vizinhos diagonais e setores adjacentes.
export function classifyChunks(chunks: WorldChunk[], current: WorldChunk|undefined, active:number, prepare:number) {
  const distance = new Map<string,number>()
  if(current){distance.set(current.id,0); const queue=[current]; for(let i=0;i<queue.length;i++) {const a=queue[i], d=distance.get(a.id)!; if(d>=prepare) continue; for(const b of chunks) if(!distance.has(b.id) && a.x<=b.x+b.width && b.x<=a.x+a.width && a.y<=b.y+b.height && b.y<=a.y+a.height){distance.set(b.id,d+1);queue.push(b)}}}
  for(const c of chunks){const d=distance.get(c.id)??Infinity;c.state=d<=active?'active':d<=prepare?'prepare':'distant'}
}

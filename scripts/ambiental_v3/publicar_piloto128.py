import argparse, json, hashlib, shutil, struct, re
from pathlib import Path
P=Path(__file__).resolve().parents[2]
ACTIVE=P/'client/public/game/sprites/ambiental-ativo'
TARGET=P/'client/public/game/sprites/ambiental-multidirecional128'
CAT=P/'client/src/game/ambientMultidirectional128.ts'
HEADER="import type { AmbientMultidirectionalAsset } from './ambientMultidirectionalPilot'\n\nexport const ambientMultidirectional128: AmbientMultidirectionalAsset[] = "
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def need(ok,msg):
    if not ok: raise RuntimeError(msg)
def main():
    ap=argparse.ArgumentParser(); ap.add_argument('folder',type=Path); ap.add_argument('--apply',action='store_true'); ap.add_argument('--report',type=Path); o=ap.parse_args()
    folder=o.folder.resolve(); report=json.loads((o.report or folder/'relatorio_render.json').read_text(encoding='utf-8-sig'))
    need(report['mode']=='multidirectional_128_no_publication','Lote invalido')
    need(bool(report['assets']),'Lote sem modelos completos')
    need(report['manifestSha256']==sha(ACTIVE/'manifest.json'),'Manifesto ativo mudou')
    active={a['id']:a for a in json.loads((ACTIVE/'manifest.json').read_text(encoding='utf-8-sig'))['assets']}
    text=CAT.read_text(encoding='utf-8-sig'); entries=json.loads(text.split(' = ',1)[1]); catalog={a['key']:a for a in entries}; copies=[]
    for a in report['assets']:
        ident=a['id']; ref=active[ident]; need(re.fullmatch(r'bva-\d+-[a-f0-9]+',ident),'ID invalido')
        need(sha(ACTIVE/ref['png'])==a['activeSha256']==ref['pngSha256'],'PNG ativo divergente')
        need(a['originalWidth']==ref['height'] and len(a['views'])==128,'Dimensao ou quantidade divergente')
        views=[]
        for i,v in enumerate(a['views']):
            need(v['angle']==i*2.8125 and not v['stats']['toca_borda'],'Angulo ou borda invalida')
            src=(folder/v['png']).resolve(); need(src.is_relative_to(folder) and sha(src)==v['sha256'],'Hash divergente')
            need(struct.unpack('>IIBB',src.read_bytes()[16:26])==(a['width'],a['height'],8,6),'PNG invalido')
            need(abs(v['anchor']['x']/a['width']-.5)<.00001,'Ancora X divergente')
            dest=TARGET/ident/f'{i:03d}.png'; need(not dest.exists() or sha(dest)==v['sha256'],'Destino existente diferente; nao sobrescrever')
            copies.append((src,dest)); views.append(dict(angle=v['angle'],key=f'{ident}-md128-{i:03d}',url=f'/game/sprites/ambiental-multidirecional128/{ident}/{i:03d}.png',foot=v['anchor']['y']/a['height']))
        catalog[ident]=dict(key=ident,hysteresis=0.25,originalHeight=ref['height'],views=views)
    print('VALIDADOS',len(copies),'PNG; modelos no catalogo:',len(catalog))
    if not o.apply: return
    for src,dest in copies:
        dest.parent.mkdir(parents=True,exist_ok=True)
        if not dest.exists():
            tmp=dest.with_suffix('.png.tmp'); shutil.copy2(src,tmp); need(sha(src)==sha(tmp),'Falha de copia temporaria'); tmp.replace(dest)
        need(sha(src)==sha(dest),'Falha de copia')
    tmp=CAT.with_suffix('.tmp'); tmp.write_text(HEADER+json.dumps(list(catalog.values()),ensure_ascii=False,indent=2)+'\n',encoding='utf-8'); tmp.replace(CAT)
    print('PUBLICADO',len(copies),'PNG')
if __name__=='__main__': main()

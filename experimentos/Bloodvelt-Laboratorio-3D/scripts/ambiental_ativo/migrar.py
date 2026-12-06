from pathlib import Path
import argparse, hashlib, json, shutil, re, struct
from datetime import datetime

HERE = Path(__file__).resolve().parent
LAB = HERE.parent.parent
PROJECT = LAB.parent.parent
CLIENT = PROJECT / 'client'
PROD = LAB / 'sprites/ambiental_v1/producao_v1'
PUBLIC = CLIENT / 'public/game/sprites'
ACTIVE = PUBLIC / 'ambiental-ativo'
LEGACY = PUBLIC / 'ambiental-v1'
PINE = 'bva-01-62a25563d140206a2a9e'
ROUTES = ('/game/sprites/ambiental-v1', '/game/sprites/ambiental-producao')
NEW = '/game/sprites/ambiental-ativo'

def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def png_info(p):
    with p.open('rb') as f: b=f.read(26)
    if b[:8]!=b'\x89PNG\r\n\x1a\n' or b[12:16]!=b'IHDR': raise ValueError(f'PNG invalido: {p}')
    return struct.unpack('>IIBB',b[16:26])

def main():
    parser=argparse.ArgumentParser(); parser.add_argument('--apply',action='store_true'); opt=parser.parse_args()
    assert not ACTIVE.exists(), 'Biblioteca ativa ja existe: nenhuma alteracao realizada.'
    manifest=json.loads((PROD/'manifest.json').read_text(encoding='utf-8-sig'))
    assets=manifest['assets']; by_path={a['png']:a for a in assets}
    assert len(assets)==len(by_path)==len({a['id'] for a in assets}) and len(assets)>0
    for rel,a in by_path.items():
        assert re.fullmatch(r'[a-z_]+/bva-\d{2}-[a-f0-9]{20}\.png',rel), rel
        p=PROD/rel
        assert sha(p)==a['pngSha256'].lower(), f'Hash divergente: {p}'
        assert png_info(p)==(a['width'],a['height'],8,6), f'Formato divergente: {p}'
    pine=next(a for a in assets if a['id']==PINE); fixed=HERE/'Pine_1_final_896.png'
    assert png_info(fixed)==(pine['width'],pine['height'],8,6)
    # A copia publica antiga pode conter metadados; preservar integralmente no backup.
    unknown=[p.relative_to(LEGACY).as_posix() for p in LEGACY.rglob('*.png') if p.relative_to(LEGACY).as_posix() not in by_path] if LEGACY.exists() else []
    assert not unknown, f'PNGs publicos sem registro de producao: {unknown}'
    changes={}; vite=CLIENT/'vite.config.ts'
    original=vite.read_text(encoding='utf-8-sig')
    pattern=r'(?ms)^function localAmbientLibrary\(\): Plugin \{\n.*?^\}\s*(?=export default)'
    updated,n=re.subn(pattern,'',original)
    assert n==1 and ', localAmbientLibrary()' in updated, 'Configuracao Vite diferente da esperada; revisar manualmente.'
    changes[vite]=updated.replace(', localAmbientLibrary()','')
    for root in (CLIENT/'src',CLIENT/'public'):
        for p in root.rglob('*'):
            if not p.is_file() or p.suffix.lower() not in {'.ts','.tsx','.js','.jsx','.json','.css','.html','.mjs'} or LEGACY in p.parents: continue
            old=p.read_text(encoding='utf-8-sig'); new=old
            for route in ROUTES: new=new.replace(route,NEW)
            if new!=old: changes[p]=new
    assert any(p.name=='ambientPilot.ts' for p in changes), 'Referencias piloto nao encontradas.'
    assert any(p.name=='ambientProduction.ts' for p in changes), 'Referencias producao nao encontradas.'
    # Nao aplicar filtro antigo ao unico sprite ja corrigido na fonte.
    world=CLIENT/'src/game/scenes/WorldScene.ts'; old=changes.get(world,world.read_text(encoding='utf-8-sig'))
    needle='private prepareNaturalTree(key: string) {'
    assert old.count(needle)==1, 'Filtro de arvores mudou; revisar.'
    changes[world]=old.replace(needle,needle+f"\n    if (key === '{PINE}') return key",1)
    print('RECURSOS:',len(assets),'| ARQUIVOS DE CODIGO:',len(changes))
    for p in changes: print('ALTERAR:',p.relative_to(PROJECT))
    print('DESTINO:',ACTIVE,'| PINHEIRO V2:',pine['png'])
    if not opt.apply: print('SIMULACAO OK. Execute novamente com --apply.'); return
    backup=LAB/'historico_ambiental'/('migracao_'+datetime.now().strftime('%Y%m%d-%H%M%S-%f')); backup.mkdir(parents=True)
    stage=ACTIVE
    published=False; written=[]
    try:
        stage.mkdir(exist_ok=False); published=True
        for rel,a in by_path.items():
            dest=stage/rel; dest.parent.mkdir(parents=True,exist_ok=True); shutil.copy2(PROD/rel,dest)
        shutil.copy2(fixed,stage/pine['png']); pine['previousPngSha256']=pine['pngSha256']; pine['pngSha256']=sha(fixed); pine['visualStatus']='v2_pending_game_review'; pine['alphaBoundsStatus']='pending_recalculation'; pine['renderRevision']='alpha_supersampling_2x'
        manifest['status']='active'; (stage/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
        for rel,a in by_path.items(): assert sha(stage/rel)==a['pngSha256'].lower(),rel
        for p in changes:
            b=backup/p.relative_to(PROJECT); b.parent.mkdir(parents=True,exist_ok=True); shutil.copy2(p,b)
        # A biblioteca antiga permanece intacta ate a validacao no jogo.
        for p,new in changes.items():
            written.append(p); tmp=p.with_name(p.name+'.bvtmp'); tmp.write_text(new,encoding='utf-8'); tmp.replace(p)
        (backup/'migration.json').write_text(json.dumps({'active':str(ACTIVE),'resources':len(assets),'changed':[str(p.relative_to(PROJECT)) for p in changes],'pine':pine['png']},indent=2),encoding='utf-8')
    except BaseException:
        for p in written: shutil.copy2(backup/p.relative_to(PROJECT),p)
        if published and ACTIVE.exists(): shutil.rmtree(ACTIVE)
        for p in written:
            tmp=p.with_name(p.name+'.bvtmp')
            if tmp.exists(): tmp.unlink()
        raise
    print('MIGRACAO OK | BACKUP:',backup)
    print('Biblioteca publica antiga preservada, sem referencias dos catalogos.')
    print('Reinicie Vite e execute lint/build. Biblioteca V1 original preservada.')

if __name__=='__main__': main()

import json, hashlib, shutil, struct, sys, re
from pathlib import Path
from datetime import datetime
HERE=Path(__file__).resolve().parent
LAB=HERE.parent.parent
PROJECT=LAB.parent.parent
ACTIVE=PROJECT/'client/public/game/sprites/ambiental-ativo'
SOURCE=LAB/'historico_ambiental/render_v2_20261206-151035-495831'
MAN=ACTIVE/'manifest.json'
WORLD=PROJECT/'client/src/game/scenes/WorldScene.ts'
PINE='bva-01-62a25563d140206a2a9e'
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
    report=json.loads((HERE/'lote_publicacao_01.json').read_text(encoding='utf-8'))
    rows=[r for r in report['assets'] if r['status']=='pending_visual_review']
    assert len(rows)==14 and len({r['id'] for r in rows})==14 and all(r['id']!=PINE for r in rows)
    data=json.loads(MAN.read_text(encoding='utf-8-sig')); byid={a['id']:a for a in data['assets']}; assert len(byid)==len(data['assets'])==1348
    code=WORLD.read_text(encoding='utf-8-sig'); old=f"if (key === '{PINE}') return key"; assert code.count(old)==1, 'Filtro mudou; revisar antes de publicar'
    ids=[PINE]+[r['id'] for r in rows]; new='if (['+', '.join(repr(i) for i in ids)+'].includes(key)) return key'; code=code.replace(old,new)
    pairs=[]
    for r in rows:
        a=byid[r['id']]; rel=Path(a['png']); assert rel.as_posix()==f"arvores/{r['id']}.png"
        src=SOURCE/r['png']; dst=ACTIVE/rel
        assert src.is_file() and dst.is_file(), str(src)
        assert sha(src)==r['sha256'] and sha(dst)==r['activeBeforeSha256'], 'Hash divergente: '+r['name']
        hdr=src.read_bytes()[:29]; assert hdr[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>IIBB',hdr[16:26])==(r['width'],r['height'],8,6)
        assert (a['width'],a['height'])==(r['width'],r['height']) and all(abs(a['anchor'][k]-r['anchor'][k])<=.02 for k in ('x','y'))
        assert not r['after']['toca_borda']
        a.update(previousPngSha256=r['activeBeforeSha256'],pngSha256=r['sha256'],alphaBounds=dict(zip(('left','top','right','bottom'),r['after']['bounds'])),alphaBoundsStatus='recalculated',renderRevision='alpha_supersampling_2x',visualStatus='v2_pending_game_review',touchesEdge=False)
        pairs.append((src,dst)); print('OK',r['name'])
    print('VALIDADOS:',len(pairs))
    if '--apply' not in sys.argv: print('SIMULACAO OK'); return
    backup=LAB/'historico_ambiental'/('publicacao_v2_'+datetime.now().strftime('%Y%m%d-%H%M%S-%f')); backup.mkdir(parents=True,exist_ok=False)
    targets=[dst for _,dst in pairs]+[MAN,WORLD]
    for dst in targets:
        b=backup/dst.relative_to(PROJECT); b.parent.mkdir(parents=True,exist_ok=True); shutil.copy2(dst,b)
    shutil.copy2(__file__,backup/'script_executado.py'); shutil.copy2(HERE/'lote_publicacao_01.json',backup/'relatorio_entrada.json')
    try:
        for src,dst in pairs: shutil.copyfile(src,dst); assert sha(src)==sha(dst)
        MAN.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
        WORLD.write_text(code,encoding='utf-8')
        (backup/'resultado.json').write_text(json.dumps({'status':'published_pending_game_review','ids':ids[1:]},indent=2),encoding='utf-8')
    except BaseException:
        for dst in targets: shutil.copy2(backup/dst.relative_to(PROJECT),dst)
        raise
    print('PUBLICACAO OK | BACKUP:',backup)
if __name__=='__main__': main()

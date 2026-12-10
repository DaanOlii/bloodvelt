"""Bloodvelt F.26: expansion using the existing validated ambient renderer.
Run from Blender background. No changes to source models or gameplay.
"""
import argparse
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import shutil
import struct
import subprocess
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[2]
ACTIVE = ROOT / 'client/public/game/sprites/ambiental-ativo'
MAN = ACTIVE / 'manifest.json'
CAT = ROOT / 'client/src/game/ambientMultidirectional128.ts'
TARGET = ROOT / 'client/public/game/sprites/ambiental-multidirecional128'
LAB = ROOT / 'experimentos/Bloodvelt-Laboratorio-3D'
HIST = LAB / 'historico_ambiental/F26-biblioteca128'
SCRIPTS = ROOT / 'scripts/ambiental_v3'
RENDER = SCRIPTS / 'render_piloto128.py'
PUBLISH = SCRIPTS / 'publicar_piloto128.py'
GIB = 1024**3


def load(p):
    return json.loads(p.read_text(encoding='utf-8-sig'))


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def save(p, data):
    tmp = p.with_suffix(p.suffix + '.tmp')
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
    tmp.replace(p)


def catalog():
    return json.loads(CAT.read_text(encoding='utf-8-sig').split(' = ', 1)[1])


def png_header_valid(p):
    try:
        with p.open('rb') as f:
            h = f.read(26)
        if len(h) != 26 or h[:8] != b'\x89PNG\r\n\x1a\n' or h[12:16] != b'IHDR':
            return False
        w,h,depth,color = struct.unpack('>IIBB',h[16:26])
        return w > 0 and h > 0 and depth == 8 and color == 6
    except OSError:
        return False


def complete(entry):
    ident = entry['key']
    views = entry.get('views', [])
    if len(views) != 128:
        return False
    for i,v in enumerate(views):
        expected = f'/game/sprites/ambiental-multidirecional128/{ident}/{i:03d}.png'
        if v.get('angle') != i*2.8125 or v.get('url') != expected or not png_header_valid(TARGET/ident/f'{i:03d}.png'):
            return False
    return True


def source_bundle():
    """Collect actual character exporters and related scripts; no binary models/images."""
    out = ROOT.parent / 'Bloodvelt-F26-Fontes-Producao.zip'
    tmp = out.with_suffix('.zip.tmp')
    paths = set()
    for folder in (LAB/'scripts', ROOT/'scripts/ambiental_v3', ROOT/'scripts/renderizacao-angular'):
        if folder.is_dir():
            paths.update(p for p in folder.rglob('*') if p.is_file() and p.suffix.lower() in {'.py','.ps1','.md','.json'} and p.stat().st_size < 30*1024**2)
    for name in ('WorldScene.ts','../rangerCatalog.ts','../playerAppearance.ts','../NpcAppearance.ts','../characterShadows.ts','../worldOrbitPose.ts','../worldCamera.ts'):
        p=(ROOT/'client/src/game/scenes'/name).resolve()
        if p.is_file(): paths.add(p)
    for rel in ('client/src/components/universalAnimationCatalog.ts','client/src/components/AnimationLab.tsx','client/public/game/sprites/ranger/manifest.json','client/public/game/maps/base-map-01.json','experimentos/Bloodvelt-Laboratorio-3D/projetos/manifesto-biblioteca-universal.json'):
        p=ROOT/rel
        if p.is_file(): paths.add(p)
    sprites=LAB/'sprites'
    if sprites.is_dir():
        paths.update(p for p in sprites.rglob('manifest.json') if p.is_file() and p.stat().st_size < 100*1024**2)
    required=[LAB/'scripts'/n for n in ('exportar_biblioteca_universal_v02.py','exportar_sprites.py','exportar_ground_sit.py')]
    with zipfile.ZipFile(tmp,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for p in sorted(paths):
            if p.resolve().is_relative_to(ROOT.resolve()): z.write(p,p.relative_to(ROOT).as_posix())
        z.writestr('F26-cobertura.json',json.dumps({'included':len(paths),'missing_character_exporters':[str(p.relative_to(ROOT)) for p in required if p not in paths]},indent=2))
    with zipfile.ZipFile(tmp) as z:
        if z.testzip(): raise RuntimeError('ZIP de fontes invalido')
    tmp.replace(out)
    print('ENVIAR ZIP DE FONTES:',out,flush=True)


def main():
    argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
    ap=argparse.ArgumentParser(); ap.add_argument('--mode',choices=['collect','render','status'],default='collect'); ap.add_argument('--batch',type=int,default=5); ap.add_argument('--retry',action='store_true'); args=ap.parse_args(argv)
    if not 1<=args.batch<=20: raise RuntimeError('Lote deve ter 1 a 20 modelos')
    if not (ROOT/'client/src/game/scenes/WorldScene.ts').is_file(): raise RuntimeError('Instale o script na raiz correta')
    if args.mode=='collect':
        source_bundle()
        return
    import bpy
    if not bpy.app.background: raise RuntimeError('Use Blender background')
    for p in (MAN,CAT,RENDER,PUBLISH):
        if not p.is_file(): raise RuntimeError('Arquivo ausente: '+str(p))
    m=load(MAN); assets={a['id']:a for a in m['assets']}
    if len(assets)!=len(m['assets']): raise RuntimeError('IDs duplicados no manifesto')
    if (m['pixelsPerUnit'],m['elevation'],m['azimuth'])!=(120,25,0): raise RuntimeError('Convencao angular divergente')
    mh=sha(MAN); hist=HIST/mh[:16]; hist.mkdir(parents=True,exist_ok=True)
    report=hist/'status.json'
    prev=load(report) if report.exists() else {}
    failed=prev.get('failed',{})
    entries={a['key']:a for a in catalog()}
    published={i for i,a in entries.items() if i in assets and complete(a)}
    # Respect the existing renderer's explicit protection for material revisions.
    protected={i:a['renderRevision'] for i,a in assets.items() if i not in published and a.get('renderRevision') and not (a['renderRevision']=='alpha_supersampling_2x' and i in {'bva-03-d789bf234da6e7737cfc','bva-05-a2e6c4efe420b690f2a8','bva-08-ca350275f35772ff9614'})}
    # Do not overwrite any existing, incomplete publication automatically.
    conflicts={i for i in assets if i not in published and (i in entries or (TARGET/i).exists())}
    def status():
        pending=sorted(set(assets)-published-set(protected)-conflicts-set(failed))
        d={'manifestSha256':mh,'total_models':len(assets),'target_views':len(assets)*128,'published_complete_headers':len(published),'protected':protected,'publication_conflicts':sorted(conflicts),'failed':{i:e for i,e in failed.items() if i not in published},'pending':pending,'all_complete':len(published)==len(assets),'note':'Existing views checked for file presence and RGBA PNG header, not full pixel integrity. New views checked by the original renderer/publisher.'}
        save(report,d)
        print('F26:',len(published),'/',len(assets),'publicados | protegidos',len(protected),'| conflitos',len(conflicts),'| falhas',len(d['failed']),'| pendentes',len(pending),flush=True)
        print('RELATORIO:',report,flush=True)
    status()
    if args.mode=='status': return
    # Save current catalog once, outside project, before publishing any additions.
    backup=ROOT.parent/('Bloodvelt-F26-catalogo128-'+mh[:16]+'.ts')
    if not backup.exists(): shutil.copy2(CAT,backup)
    lock=hist/'render.lock'
    try:
        fd=os.open(str(lock),os.O_CREAT|os.O_EXCL|os.O_WRONLY)
    except FileExistsError:
        raise RuntimeError('Outra producao em andamento, ou lock de uma interrupcao. Verifique antes de retirar: '+str(lock))
    with os.fdopen(fd,'w') as f: f.write(str(os.getpid()))
    try:
        todo=[i for i in assets if i not in published and i not in protected and i not in conflicts and (args.retry or i not in failed)]
        for start in range(0,len(todo),args.batch):
            if sha(MAN)!=mh: raise RuntimeError('Manifesto alterado durante producao')
            if shutil.disk_usage(ROOT).free<20*GIB: raise RuntimeError('Menos de 20 GiB livres; producao interrompida com seguranca')
            ids=todo[start:start+args.batch]; tag=dt.datetime.now().strftime('%Y%m%d-%H%M%S-%f'); folder=hist/('lote_'+tag); idsfile=hist/('ids_'+tag+'.json'); save(idsfile,ids)
            print('LOTE',start+1,'-',start+len(ids),'/',len(todo),flush=True)
            cmd=[bpy.app.binary_path,'-b','--factory-startup','--python-exit-code','1','--python',str(RENDER),'--','--ids-file',str(idsfile),'--limit',str(len(ids)),'--output',str(folder)]
            with (hist/('render_'+tag+'.log')).open('wb') as log: result=subprocess.run(cmd,stdout=log,stderr=subprocess.STDOUT)
            rp=folder/'relatorio_render.json'
            if not rp.is_file():
                for i in ids: failed[i]=f'Render sem relatorio: {result.returncode}; {tag}'
                status(); continue
            r=load(rp)
            good=[a for a in r.get('assets',[]) if a['id'] in ids and len(a.get('views',[]))==128]
            for f in r.get('failures',[]): failed[f['id']]=f['error']
            for i in set(ids)-{a['id'] for a in good}: failed.setdefault(i,'Render incompleto: '+tag)
            if good and sha(MAN)==mh:
                if shutil.disk_usage(ROOT).free<20*GIB: raise RuntimeError('Espaco livre insuficiente antes de publicar')
                review=folder/'relatorio_publicacao.json'; save(review,dict(r,assets=good))
                # The publisher is plain Python; invoke through Blender for same local runtime.
                expr='import runpy,sys; sys.argv='+repr([str(PUBLISH),str(folder),'--apply','--report',str(review)])+'; runpy.run_path('+repr(str(PUBLISH))+',run_name="__main__")'
                with (hist/('publish_'+tag+'.log')).open('wb') as log: pub=subprocess.run([bpy.app.binary_path,'-b','--factory-startup','--python-exit-code','1','--python-expr',expr],stdout=log,stderr=subprocess.STDOUT)
                if pub.returncode:
                    for a in good: failed[a['id']]='Publicacao interrompida; revisar log '+tag
                    status(); raise RuntimeError('Falha de publicacao. Nao sobrescrever os arquivos parciais; consulte log '+tag)
                now={a['key']:a for a in catalog()}
                for a in good:
                    i=a['id']
                    if i not in now or not complete(now[i]): raise RuntimeError('Publicacao nao confirmada: '+i)
                    published.add(i); failed.pop(i,None)
            status()
    finally:
        lock.unlink(missing_ok=True)
    if len(published)!=len(assets): print('F26 PARCIAL: pendencias protegidas/falhas exigem revisao; nao declarar biblioteca completa.',flush=True)
    else: print('F26 AMBIENTAL COMPLETO (cabecalhos verificados).',flush=True)

if __name__=='__main__': main()

# Bloodvelt 55.2F.5 - coordenador integral, executado pelo Blender.
import bpy, sys, argparse, json, hashlib, subprocess, shutil, runpy, traceback, os
from pathlib import Path
from datetime import datetime
P=Path(__file__).resolve().parents[2]
HERE=Path(__file__).resolve().parent
ACTIVE=P/'client/public/game/sprites/ambiental-ativo'
MAN=ACTIVE/'manifest.json'
HIST=P/'experimentos/Bloodvelt-Laboratorio-3D/historico_ambiental'
CAT=P/'client/src/game/ambientMultidirectional32.ts'
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def save(p,d):
    tmp=p.with_suffix('.tmp'); tmp.write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8'); tmp.replace(p)
def main():
    ap=argparse.ArgumentParser(); ap.add_argument('--mode',choices=['pilot','render','publish','status'],required=True); ap.add_argument('--batch',type=int,default=10); ap.add_argument('--retry',action='store_true'); o=ap.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
    if not 1<=o.batch<=50: raise RuntimeError('Lote deve ter 1 a 50 modelos')
    m=json.loads(MAN.read_text(encoding='utf-8-sig')); assets={a['id']:a for a in m['assets']}; assert len(assets)==len(m['assets'])==1348
    mh=sha(MAN); root=HIST/('biblioteca32_'+mh[:16]); root.mkdir(parents=True,exist_ok=True)
    pilot=['bva-01-6dd986124bfc21248319','bva-01-99e0fd4aa2530ab6e208','bva-01-10e011c555b2a4e9e8f8','bva-03-ba0ba156bdc6af192f99','bva-08-ca350275f35772ff9614']
    protected={i:a['renderRevision'] for i,a in assets.items() if a.get('renderRevision') and i!=pilot[0]}
    def reports():
        rows=[]
        for f in sorted(root.glob('lote_*/relatorio_render.json')):
            try:
                r=json.loads(f.read_text(encoding='utf-8-sig'))
                if r['manifestSha256']==mh and r['mode']=='multidirectional_32_no_publication': rows.append((f.parent,r))
            except (ValueError,KeyError): print('RELATORIO INCOMPLETO:',f,flush=True)
        return rows
    def state():
        done={}; failed={}
        for folder,r in reports():
            for a in r['assets']:
                if len(a['views'])==32 and all((folder/v['png']).is_file() for v in a['views']): done[a['id']]=folder
            for f in r['failures']: failed[f['id']]=f['error']
        return done,{i:e for i,e in failed.items() if i not in done}
    def summary():
        done,failed=state(); text=CAT.read_text(encoding='utf-8-sig'); published=json.loads(text.split(' = ',1)[1]); pubids={a['key'] for a in published}
        data={'total':len(assets),'meta_png':len(assets)*32,'renderizados':len(done),'publicados':len(pubids & assets.keys()),'falhas':failed,'revisoes_protegidas':protected,'pendentes':[i for i in assets if i not in done and i not in protected]}
        save(root/'resumo.json',data); print('BV RESUMO',len(done),'renderizados;',data['publicados'],'publicados;',len(failed),'falhas;',len(protected),'revisoes protegidas. Relatorio:',root/'resumo.json',flush=True)
    if o.mode in ('pilot','render'):
        if shutil.disk_usage(root).free<20*1024**3: raise RuntimeError('Menos de 20 GiB livres; liberar espaco')
        done,failed=state(); selected=pilot if o.mode=='pilot' else list(assets)
        todo=[i for i in selected if i not in protected and i not in done and (o.retry or i not in failed)]
        for start in range(0,len(todo),o.batch):
            if sha(MAN)!=mh: raise RuntimeError('Manifesto alterado durante producao')
            if shutil.disk_usage(root).free<20*1024**3: raise RuntimeError('Espaco livre abaixo de 20 GiB')
            ids=todo[start:start+o.batch]; tag=datetime.now().strftime('%Y%m%d-%H%M%S-%f'); folder=root/('lote_'+tag); idsfile=root/('ids_'+tag+'.json'); save(idsfile,ids)
            print('BV LOTE',start+1,'-',start+len(ids),'/',len(todo),flush=True)
            with (root/('log_'+tag+'.txt')).open('wb') as log:
                proc=subprocess.run([bpy.app.binary_path,'--background','--factory-startup','--python-exit-code','1','--python',str(HERE/'render_biblioteca32.py'),'--','--ids-file',str(idsfile),'--limit',str(len(ids)),'--output',str(folder)],stdout=log,stderr=subprocess.STDOUT)
            if proc.returncode: print('Lote com pendencias:',folder,flush=True)
            summary()
    elif o.mode=='publish':
        if sha(MAN)!=mh: raise RuntimeError('Manifesto alterado')
        done,_=state(); published=json.loads(CAT.read_text(encoding='utf-8-sig').split(' = ',1)[1]); pubids={a['key'] for a in published}
        # publish only complete batches of views; partial failures remain original.
        if not done: raise RuntimeError('Nenhum modelo completo para publicar')
        if shutil.disk_usage(P).free<20*1024**3: raise RuntimeError('Espaco insuficiente')
        backup=Path('D:/Bloodvelt-Backups')/('catalogo32_'+datetime.now().strftime('%Y%m%d-%H%M%S-%f')); backup.mkdir(parents=True); shutil.copy2(CAT,backup/CAT.name)
        oldargv=sys.argv[:]
        try:
            for folder,r in reports():
                if not any(a['id'] in done and done[a['id']]==folder and a['id'] not in pubids for a in r['assets']): continue
                # filter duplicate or incomplete assets in a temporary report; original report is preserved.
                filtered=dict(r,assets=[a for a in r['assets'] if done.get(a['id'])==folder and a['id'] not in pubids])
                if not filtered['assets']: continue
                # Publisher consumes a separate report file, avoiding modification of render evidence.
                review=folder/'relatorio_publicacao.json'; save(review,filtered)
                sys.argv=['publicar',str(folder),'--apply','--report',str(review)]
                runpy.run_path(str(HERE/'publicar_biblioteca32.py'),run_name='__main__')
                pubids.update(a['id'] for a in filtered['assets'])
        finally: sys.argv=oldargv
    summary()
if __name__=='__main__': main()

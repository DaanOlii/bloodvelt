"""Bloodvelt 52.5E.3. Read-only triage of existing audit; no game writes."""
import json, csv, hashlib, html, shutil
from pathlib import Path
from datetime import datetime
from collections import Counter
HERE=Path(__file__).resolve().parent
LAB=HERE.parent.parent
HISTORY=LAB/'historico_ambiental'
ACTIVE=LAB.parent.parent/'client/public/game/sprites/ambiental-ativo'
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def read(p): return json.loads(p.read_text(encoding='utf-8-sig'))
def safe(root,rel):
    p=(root/rel).resolve()
    if not p.is_relative_to(root.resolve()): raise ValueError('Caminho externo: '+str(p))
    return p

def classify(r):
    status=r['status']; flags=set(r.get('flags',[])); s=r.get('pngStats',{}); mats=r.get('materialDiagnostics',r.get('materials',[])); mats=[m for m in mats if isinstance(m,dict)]
    detail=[]
    if status=='preserved_approved': return 'preservado_aprovado','Piloto protegido',0
    if status=='pending_visual_review': return 'candidato_visual','Comparar candidato com PNG ativo',1
    if status in {'error','missing_textures'} or r.get('missing') or s.get('toca_borda') or flags & {'edge','magenta_suspect'}: return 'integridade_prioritaria','Falha ou indicador forte: '+str(flags),1
    if status=='no_candidate': return 'sem_indicio_detectado','Nenhuma regra anterior acionada; nao equivale a aprovacao artistica',0
    if status!='manual_review': return 'integridade_prioritaria','Estado inesperado: '+status,1
    if r.get('reason') or any(m.get('status')=='manual_review' for m in mats):
        for m in mats:
            if m.get('status')!='manual_review': continue
            if m.get('source_type')=='TEX_IMAGE' and m.get('socket')=='Color' and m.get('alpha_stats'):
                detail.append(m['material']+': comparar mascara e UV; base distinta ou criterio nao atendido')
            elif 'glass' in m.get('material','').casefold(): detail.append(m['material']+': vidro, possivel transparencia intencional')
            else: detail.append(m.get('material','?')+': inspecionar opacidade e grafo')
        return 'material_especial','; '.join(detail) or 'Sem Principled direto ou recuperacao especial; inspecionar fonte',1
    if 'partial_alpha' in flags:
        return 'alpha_prioritario','Alpha interno '+str(s.get('interior_parcial_pct'))+'%; distinguir mascara, geometria fina e transparencia intencional',1
    if flags and flags <= {'halo_suspect','straight_edge_suspect'}:
        cat=r.get('category',''); reason='Indicador isolado, nao prova de defeito. '
        reason+= 'Silhueta organica: revisar amostras de contorno.' if cat in {'arvores','vegetacao','fungos','agricultura'} else 'Bordas geometricas e tons neutros podem ser naturais.'
        return 'triagem_contorno',' '.join([reason,','.join(sorted(flags))]),2
    return 'integridade_prioritaria','Motivo nao reconhecido',1

def main():
    source=Path((HISTORY/'auditoria_integral_atual.txt').read_text(encoding='utf-8-sig').strip()).resolve()
    if not source.is_relative_to(HISTORY.resolve()): raise ValueError('Auditoria fora do historico')
    report=read(source/'relatorio_integral.json'); rows=report['assets']; manifest=read(ACTIVE/'manifest.json')['assets']; byid={a['id']:a for a in manifest}
    assert len(rows)==len(byid)==len(manifest)==1348 and {r['id'] for r in rows}==set(byid) and len({r['id'] for r in rows})==len(rows)
    results=[]
    for r in rows:
        a=byid[r['id']]; old=safe(ACTIVE,a['png']); digest=sha(old)
        if digest!=r.get('activeSha256'): raise ValueError('PNG mudou desde auditoria: '+r['id'])
        group,reason,priority=classify(r)
        candidate=None
        if r['status']=='pending_visual_review':
            candidate=safe(source,r['png']); assert sha(candidate)==r['sha256'],r['id']
        results.append(dict(id=r['id'],name=r['name'],category=r['category'],pack=r.get('pack'),group=group,priority=priority,reason=reason,old_status=r['status'],flags=r.get('flags',[]),pngStats=r.get('pngStats',{}),materials=r.get('materials',[]),source=r.get('source'),activeSha256=digest,active_png=a['png'],candidate=str(candidate) if candidate else None,candidate_sha=r.get('sha256'),licenseStatus=r.get('licenseStatus')))
    out=HISTORY/('triagem_v21_'+datetime.now().strftime('%Y%m%d-%H%M%S-%f')); out.mkdir()
    summary=dict(Counter(r['group'] for r in results)); priority=[r for r in results if r['group'] in {'material_especial','alpha_prioritario','integridade_prioritaria'}]
    def save(name,obj): (out/name).write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding='utf-8')
    save('relatorio_v21.json',{'source':str(source),'summary':summary,'assets':results}); save('fila_prioritaria.json',priority); save('fila_materiais.json',[byid[r['id']] for r in priority if r['group']=='material_especial'])
    with (out/'resumo_v21.csv').open('w',encoding='utf-8-sig',newline='') as f:
        keys=['id','name','category','group','priority','reason','licenseStatus']; w=csv.DictWriter(f,fieldnames=keys,extrasaction='ignore',delimiter=';'); w.writeheader(); w.writerows(results)
    e=html.escape
    parts=['<!doctype html><meta charset="utf-8"><title>Bloodvelt V2.1</title><style>body{font:15px Arial;background:#222;color:#eee;padding:20px}article{display:inline-block;width:320px;vertical-align:top;background:#333;padding:12px;margin:5px}img{width:145px;height:170px;object-fit:contain;background:#75864f}small{display:block;overflow-wrap:anywhere}details{margin:20px 0}</style><h1>Bloodvelt - Triagem V2.1</h1><p>'+e(str(summary))+'</p><p>Sem publicacao. Indicadores nao equivalem a defeitos confirmados.</p>']
    for group in ['candidato_visual','alpha_prioritario','material_especial','integridade_prioritaria','triagem_contorno']:
        subset=[r for r in results if r['group']==group]; parts.append('<details'+(' open' if group=='candidato_visual' else '')+'><summary>'+e(group)+' ('+str(len(subset))+')</summary>')
        for r in subset:
            parts.append('<article><b>'+e(r['name'])+'</b><small>'+e(r['category']+' | '+r['id'])+'</small><img loading="lazy" src="'+e(safe(ACTIVE,r['active_png']).as_uri(),quote=True)+'" alt="Ativo">'+('<img loading="lazy" src="'+e(Path(r['candidate']).as_uri(),quote=True)+'" alt="Candidato">' if r['candidate'] else '')+'<small>'+e(r['reason'])+'</small></article>')
        parts.append('</details>')
    (out/'revisao_v21.html').write_text('\n'.join(parts),encoding='utf-8'); shutil.copy2(__file__,out/'script_reclassificacao.py'); (HISTORY/'triagem_v21_atual.txt').write_text(str(out),encoding='utf-8'); print('TRIAGEM V2.1 OK:',summary,'| PRIORITARIOS:',len(priority),'| DESTINO:',out)
if __name__=='__main__': main()

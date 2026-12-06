"""Bloodvelt 52.5E.4: six vine experiments; no publication."""
import bpy, runpy, json, hashlib, shutil, traceback, html
from pathlib import Path
from datetime import datetime
from collections import Counter
assert bpy.app.background, 'Execute em background'
HERE=Path(__file__).resolve().parent; LAB=HERE.parent.parent; HISTORY=LAB/'historico_ambiental'; ACTIVE=LAB.parent.parent/'client/public/game/sprites/ambiental-ativo'
def read(p): return json.loads(p.read_text(encoding='utf-8-sig'))
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def safe(root,rel):
    p=(root/rel).resolve(); assert p.is_relative_to(root.resolve()); return p
tri=Path((HISTORY/'triagem_v21_atual.txt').read_text(encoding='utf-8').strip()).resolve(); assert tri.is_relative_to(HISTORY.resolve())
rows=read(tri/'relatorio_v21.json')['assets']; diag=read(tri/'relatorio_materiais_v21.json')['assets']; manifest=read(ACTIVE/'manifest.json')['assets']; byid={a['id']:a for a in manifest}; tr={a['id']:a for a in rows}
assert len(byid)==len(tr)==1348 and set(byid)==set(tr)
expected={'Prop_Vine1','Prop_Vine2','Prop_Vine4','Prop_Vine5','Prop_Vine6','Prop_Vine9'}
selected=[a for a in diag if a['name'] in expected and a['id'].startswith('bva-08-')]; assert len(selected)==6 and {a['name'] for a in selected}==expected
for a in selected:
    assert a['status']=='diagnostico_registrado' and not a['missing']; assert sha(safe(ACTIVE,byid[a['id']]['png']))==tr[a['id']]['activeSha256']
out=HISTORY/('refinamento_v22_'+datetime.now().strftime('%Y%m%d-%H%M%S-%f')); out.mkdir(); (HISTORY/'refinamento_v22_atual.txt').write_text(str(out),encoding='utf-8'); shutil.copy2(__file__,out/'script_executado.py')
old=runpy.run_path(str(HERE/'auditar_integral.py')); render=old['render_asset']; render.__globals__['OUT']=out; load=old['load_asset']; stats=old['stats']; write=old['atomic_json']
results=[]
for d in selected:
    a=byid[d['id']]; r={'id':a['id'],'name':a['name']}
    try:
        assert not a.get('recoveryMode') and not a.get('materialOverride')
        scene,objects,meshes,source,repairs,missing=load(a); assert not missing
        changes=[]
        for m in {s.material for o in meshes for s in o.material_slots if s.material}:
            if m.name!='MI_Vine' or not m.node_tree: continue
            for n in m.node_tree.nodes:
                if n.type!='BSDF_PRINCIPLED': continue
                alpha=n.inputs['Alpha']; base=n.inputs['Base Color']; assert not base.links
                assert len(alpha.links)==1; l=alpha.links[0]; t=l.from_node
                assert t.type=='TEX_IMAGE' and t.image and l.from_socket.identifier=='Color'
                p=Path(bpy.path.abspath(t.image.filepath)); assert p.name.lower()=='t_vineleaf.png'
                assert sha(p)=='8c80a9835d29cf7b1360ca46c2a96cedc0bfffee59f09db892f64db6825e3188'
                s=stats(t.image); assert s['transparent']>.01 and s['opaque']>.01 and s['partial']<.1
                changes.append((m,n,t))
        assert len(changes)==1, 'Material divergente'
        for m,n,t in changes: m.node_tree.links.new(t.outputs['Alpha'],n.inputs['Alpha'])
        r.update(render(a,scene,objects,meshes,[m.name for m,n,t in changes]))
    except Exception as e:
        r.update(status='manual_review',reason=str(e)); traceback.print_exc()
    results.append(r); write(out/'relatorio_v22.json',{'summary':dict(Counter(x['status'] for x in results)),'assets':results}); print('BV V2.2',r['name'],r['status'],flush=True)
# HTML shows candidates alongside current images and priority alpha cases, no approval implied.
e=html.escape
parts=['<!doctype html><meta charset="utf-8"><title>Bloodvelt V2.2</title><style>body{font:15px Arial;background:#222;color:#eee;padding:20px}article{display:inline-block;width:330px;vertical-align:top;background:#333;padding:10px;margin:4px}img{width:150px;height:170px;object-fit:contain;background:#75864f}small{display:block;overflow-wrap:anywhere}</style><h1>Bloodvelt V2.2 — Revisao visual</h1>']
def image(p): return '<img loading="lazy" src="'+e(p.as_uri(),quote=True)+'">'
def item(t,candidate=None,reason=''):
    return '<article><b>'+e(t['name'])+'</b><small>'+e(t['id'])+'</small>'+image(safe(ACTIVE,t['active_png']))+(image(candidate) if candidate else '')+'<small>'+e(reason)+'</small></article>'
for label,group in [('18 candidatos anteriores','candidato_visual'),('55 indicadores alpha','alpha_prioritario'),('38 outros materiais especiais','material_especial')]:
    parts.append('<details><summary>'+label+'</summary>')
    for t in rows:
        if t['group']!=group or t['id'] in {d['id'] for d in selected}: continue
        c=Path(t['candidate']) if t.get('candidate') else None
        if c and (not c.is_file() or sha(c)!=t['candidate_sha']): c=None
        parts.append(item(t,c,t['reason']))
    parts.append('</details>')
parts.append('<h2>6 trepadeiras experimentais</h2>')
for r in results: parts.append(item(tr[r['id']],safe(out,r['png']) if r.get('png') else None,r['status']+' '+r.get('reason','')))
(out/'revisao_v22.html').write_text('\n'.join(parts),encoding='utf-8')
print('REFINAMENTO V2.2 CONCLUIDO | SEM PUBLICACAO |',dict(Counter(x['status'] for x in results)), '|',out,flush=True)

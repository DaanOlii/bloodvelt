"""Second pass, only complex materials. No rendering or publication."""
import bpy, json, runpy, traceback, shutil, hashlib
from pathlib import Path
from collections import Counter
assert bpy.app.background, 'Execute em background'
HERE=Path(__file__).resolve().parent
LAB=HERE.parent.parent; HISTORY=LAB/'historico_ambiental'
OUT=Path((HISTORY/'triagem_v21_atual.txt').read_text(encoding='utf-8').strip()).resolve()
assert OUT.is_relative_to(HISTORY.resolve())
BATCH=json.loads((OUT/'fila_materiais.json').read_text(encoding='utf-8'))
assert len({a['id'] for a in BATCH})==len(BATCH)
old=runpy.run_path(str(HERE/'auditar_integral.py'))
load=old['load_asset']; stats=old['stats']; same=old['same_image']
checkpoint=OUT/'diagnostico_materiais'; checkpoint.mkdir(exist_ok=True)
shutil.copy2(__file__,OUT/'script_materiais_v21.py')
def write(p,r):
    t=p.with_suffix('.tmp'); t.write_text(json.dumps(r,ensure_ascii=False,indent=2),encoding='utf-8'); t.replace(p)
def sock(s):
    return {'identifier':s.identifier,'links':[{'node':l.from_node.name,'type':l.from_node.type,'socket':l.from_socket.identifier} for l in s.links]}
def image_info(n):
    i=n.image
    if not i: return None
    p=Path(bpy.path.abspath(i.filepath)); return {'name':i.name,'path':str(p),'packed':bool(i.packed_file),'size':list(i.size),'alpha_mode':i.alpha_mode,'color_space':i.colorspace_settings.name,'sha256':hashlib.sha256(p.read_bytes()).hexdigest() if p.is_file() else None}
def inspect(a):
    scene,objects,meshes,source,repairs,missing=load(a)
    r={'id':a['id'],'name':a['name'],'source':str(source),'repairs':repairs,'missing':missing,'meshes':[],'materials':[],'materialOverride':a.get('materialOverride'),'recoveryMode':a.get('recoveryMode')}
    for o in meshes:
        r['meshes'].append({'name':o.name,'vertices':len(o.data.vertices),'polygons':len(o.data.polygons),'uv_layers':[x.name for x in o.data.uv_layers],'material_slots':[s.material.name if s.material else None for s in o.material_slots]})
    for m in sorted({s.material for o in meshes for s in o.material_slots if s.material},key=lambda m:m.name):
        q={'material':m.name,'nodes':[],'principled':[]}; r['materials'].append(q)
        if not m.node_tree: continue
        for n in m.node_tree.nodes:
            d={'name':n.name,'type':n.type}; q['nodes'].append(d)
            if n.type=='TEX_IMAGE':
                d['image']=image_info(n); d['vector']=sock(n.inputs[0]); d['extension']=n.extension
            if n.type!='BSDF_PRINCIPLED': continue
            alpha=n.inputs.get('Alpha'); base=n.inputs.get('Base Color')
            if not alpha or not base: continue
            v={'alpha_default':alpha.default_value,'alpha':sock(alpha),'base':sock(base)}; q['principled'].append(v)
            if alpha.links:
                t=alpha.links[0].from_node
                if t.type=='TEX_IMAGE' and t.image and not missing:
                    v['mask_stats']=stats(t.image); v['mask_image']=image_info(t)
                    if base.links:
                        b=base.links[0].from_node
                        if b.type=='TEX_IMAGE' and b.image:
                            v['base_image']=image_info(b); v['same_image']=same(t.image,b.image); v['base_alpha_stats']=stats(b.image)
    r['status']='diagnostico_registrado' if not missing else 'texturas_pendentes'; return r
for idx,a in enumerate(BATCH,1):
    p=checkpoint/(a['id']+'.json')
    if p.exists(): continue
    try: r=inspect(a)
    except Exception as e: r={'id':a['id'],'name':a['name'],'status':'error','error':str(e)}; traceback.print_exc()
    write(p,r); print('BV V2.1',idx,'/',len(BATCH),a['name'],r['status'],flush=True)
rows=[json.loads((checkpoint/(a['id']+'.json')).read_text(encoding='utf-8')) for a in BATCH]
write(OUT/'relatorio_materiais_v21.json',{'summary':dict(Counter(r['status'] for r in rows)),'assets':rows}); print('DIAGNOSTICO V2.1 CONCLUIDO | SEM PUBLICACAO',flush=True)

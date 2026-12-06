# Bloodvelt 52.5D.2 - somente diagnostico, Blender background
import bpy, numpy as np, json, hashlib, traceback
from pathlib import Path
from datetime import datetime
if not bpy.app.background: raise RuntimeError("Execute em background")
HERE=Path(__file__).resolve().parent
LAB=HERE.parent.parent
ROOT=LAB/"Biblioteca-Ambiental"
BATCH=json.loads((HERE/"lote_arvores_01.json").read_text(encoding="utf-8-sig"))
assert len(BATCH)==15 and len({a['id'] for a in BATCH})==15
OUT=LAB/"historico_ambiental"/("diagnostico_v2_"+datetime.now().strftime("%Y%m%d-%H%M%S-%f"))
OUT.mkdir(parents=True,exist_ok=False)
REPORT={"mode":"diagnostico_sem_publicacao","assets":[]}
texture_indexes = {}
def repair_textures(src):
    pack=ROOT / src.relative_to(ROOT).parts[0] / src.relative_to(ROOT).parts[1]
    if pack not in texture_indexes:
        index={}
        for f in pack.rglob("*"):
            if f.is_file() and f.suffix.lower() in {".png",".jpg",".jpeg",".tga",".bmp",".exr",".tif",".tiff",".webp",".dds"}:
                index.setdefault(f.name.casefold(),[]).append(f)
        texture_indexes[pack]=index
    index=texture_indexes[pack]
    repairs=[]; missing=[]
    for img in bpy.data.images:
        if img.source!="FILE" or img.packed_file: continue
        old=img.filepath
        if Path(bpy.path.abspath(old)).is_file(): continue
        name=old.replace(chr(92),"/").rsplit("/",1)[-1]
        candidates=index.get(name.casefold(),[])
        def priority(f):
            parts=[x.casefold() for x in f.relative_to(pack).parts[:-1]]
            if "normals godot-unity" in parts: return 5
            if f.parent==src.parent: return 0
            if parts==["textures"]: return 1
            if "textures" in parts: return 2
            if "gltf" in parts: return 3
            return 4
        if candidates:
            best=min(map(priority,candidates))
            choices=sorted(f for f in candidates if priority(f)==best)
            if len(choices)==1 or len({hashlib.sha256(f.read_bytes()).hexdigest() for f in choices})==1:
                f=choices[0]
                try:
                    img.filepath=str(f); img.reload()
                    if not img.has_data: _=img.pixels[0]
                    if not img.has_data: raise ValueError("Imagem sem dados")
                    repairs.append({"old":old,"new":str(f.relative_to(ROOT))})
                    print("TEXTURA OK",name,str(f),flush=True)
                    continue
                except Exception as e:
                    print("TEXTURA FALHOU",name,str(e),flush=True)
        missing.append({"path":old,"candidates":[str(f.relative_to(ROOT)) for f in candidates]})
    return repairs,missing

def stats(img):
    if not img.has_data: _=img.pixels[0]
    w,h=img.size
    if not w or not h or len(img.pixels)!=w*h*4: return None
    p=np.empty(w*h*4,dtype=np.float32); img.pixels.foreach_get(p); a=p[3::4]
    return {"transparent":float(np.mean(a<=.01)),"opaque":float(np.mean(a>=.99)),"partial":float(np.mean((a>.01)&(a<.99)))}
def same_image(a,b):
    if a==b: return True
    if not a or not b: return False
    x=Path(bpy.path.abspath(a.filepath)); y=Path(bpy.path.abspath(b.filepath))
    return x.is_file() and y.is_file() and x.resolve()==y.resolve()
for a in BATCH:
    r={"id":a['id'],"name":a['name'],"materials":[]}
    try:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        src=(ROOT/a['source']).resolve()
        if not src.is_relative_to(ROOT.resolve()) or not src.is_file(): raise ValueError("Fonte invalida")
        if hashlib.sha256(src.read_bytes()).hexdigest().lower()!=a['sha256'].lower(): raise ValueError("Hash da fonte divergente")
        bpy.ops.import_scene.fbx(filepath=str(src))
        r['repairs'],r['missing']=repair_textures(src)
        mats={s.material for o in bpy.context.scene.objects if o.type=='MESH' for s in o.material_slots if s.material}
        if not mats: raise ValueError("Sem materiais")
        for m in sorted(mats,key=lambda m:m.name):
            if not m.node_tree: continue
            for n in m.node_tree.nodes:
                if n.type!='BSDF_PRINCIPLED': continue
                alpha=n.inputs.get('Alpha'); base=n.inputs.get('Base Color')
                q={'material':m.name,'node':n.name,'status':'no_direct_alpha_link'}
                if alpha and alpha.links:
                    l=alpha.links[0]; t=l.from_node
                    q.update({'socket':l.from_socket.name,'source_type':t.type,'status':'manual_review'})
                    if t.type=='TEX_IMAGE' and t.image:
                        q['image']=t.image.name; q['path']=t.image.filepath
                        q['alpha_stats']=stats(t.image) if not r['missing'] else None
                        b=base.links[0].from_node if base and base.links else None
                        q['same_base_image']=bool(b and b.type=='TEX_IMAGE' and same_image(t.image,b.image))
                        s=q['alpha_stats']
                        if l.from_socket.name=='Alpha': q['status']='already_alpha'
                        elif l.from_socket.name=='Color' and q['same_base_image'] and s and s['transparent']>.01 and s['opaque']>.01 and s['partial']<.10 and not r['missing']: q['status']='candidate_review'
                r['materials'].append(q)
        r['status']='missing_textures' if r['missing'] else ('candidate_review' if any(q['status']=='candidate_review' for q in r['materials']) else 'manual_review' if any(q['status']=='manual_review' for q in r['materials']) else 'no_candidate')
    except Exception as e:
        r['status']='error'; r['error']=str(e); traceback.print_exc()
    REPORT['assets'].append(r)
    (OUT/'diagnostico_lote.json').write_text(json.dumps(REPORT,ensure_ascii=False,indent=2),encoding='utf-8')
    print('BV',a['name'],r['status'],flush=True)
from collections import Counter
REPORT['summary']=dict(Counter(r['status'] for r in REPORT['assets']))
(OUT/'diagnostico_lote.json').write_text(json.dumps(REPORT,ensure_ascii=False,indent=2),encoding='utf-8')
print('BV FINAL',REPORT['summary'],'DESTINO',OUT,flush=True)
if any(r['status']=='error' for r in REPORT['assets']): raise RuntimeError('Existem erros no lote; consultar relatorio')

"""F28.3 local GLB preparation. Read-only source files, no sprite rendering.
Only publishes validated new resources under client/public/game/f283.
Run inside Blender background. --all expands the whole active environmental manifest.
"""
import bpy, hashlib, json, sys, struct, traceback, math
from pathlib import Path
from datetime import datetime
from mathutils import Vector

ROOT=Path(r'E:\PROJETO\002 BloodVelt').resolve()
LAB=ROOT/'experimentos'/'Bloodvelt-Laboratorio-3D'
LIB=LAB/'Biblioteca-Ambiental'
ACTIVE=ROOT/'client/public/game/sprites/ambiental-ativo/manifest.json'
BASE=ROOT/'client/public/game/f28/manifest.json'
OUT=ROOT/'client/public/game/f283'
REPORT=ROOT/'client/docs/F28.3-Recursos.json'
CHECKPOINT=LAB/'projetos/conversao-retarget-v3-20261205-140411-711756/BV3-Checkpoint-520-150028-705050.blend'
BINDINGS={'idle':'028548346482d96d79edadc895b1385a355494b99b273bd012868eaf78890bce','walk':'80e14453a1d725a2b4d17c54757d5f8ef038105309c1c95ec2647f5e07c434f5','run':'462b19137eabc47470a37d0367627a627f4182e90343ee797ff9091c5e534eb2'}


def atomic_json(path,data):
    path.parent.mkdir(parents=True,exist_ok=True)
    temp=path.with_suffix('.tmp');temp.write_text(json.dumps(data,ensure_ascii=False,indent=2,allow_nan=False),encoding='utf-8');temp.replace(path)

def optimize_images(cap):
    for image in bpy.data.images:
        w,h=map(int,image.size)
        if max(w,h)>cap and min(w,h)>0:
            factor=cap/max(w,h);image.scale(max(1,round(w*factor)),max(1,round(h*factor)))
            # Pack modified pixels into the exported GLB without writing the original.
            if image.source in {'FILE','GENERATED'}:image.pack()

def externalize(raw,dest):
    blob=raw.read_bytes(); n,kind=struct.unpack_from('<I4s',blob,12)
    if kind!=b'JSON':raise ValueError('GLB JSON ausente')
    doc=json.loads(blob[20:20+n]); payload=blob[28+n:]
    views=doc.get('bufferViews',[]); removed=set()
    if len(doc.get('buffers',[]))!=1 or doc.get('extensionsRequired'):raise ValueError('GLB com buffers/extensoes nao suportados pelo compactador')
    for img in doc.get('images',[]):
        idx=img.pop('bufferView');v=views[idx];start=v.get('byteOffset',0);data=payload[start:start+v['byteLength']]
        mime=img.pop('mimeType',None);suffix={'image/png':'.png','image/jpeg':'.jpg','image/webp':'.webp'}.get(mime)
        if not suffix or len(data)!=v['byteLength']:raise ValueError('Imagem GLB invalida')
        name=hashlib.sha256(data).hexdigest()+suffix;target=OUT/'textures'/name
        if not target.exists():
            temp=target.with_suffix('.tmp');temp.write_bytes(data);temp.replace(target)
        elif sha(target)!=hashlib.sha256(data).hexdigest():raise ValueError('Textura compartilhada divergente')
        img['uri']='../textures/'+name;removed.add(idx)
    used={a.get('bufferView') for a in doc.get('accessors',[])}
    for a in doc.get('accessors',[]):
        if 'sparse' in a:used.update((a['sparse']['indices']['bufferView'],a['sparse']['values']['bufferView']))
    if removed&used:raise ValueError('Buffer de imagem compartilhado com geometria')
    buf=bytearray()
    for i,v in enumerate(views):
        if v.get('buffer',0)!=0:raise ValueError('Buffer externo inesperado')
        start=v.get('byteOffset',0);data=payload[start:start+v['byteLength']] if i not in removed else b'\0'*4
        if i not in removed and len(data)!=v['byteLength']:raise ValueError('Buffer truncado')
        buf.extend(b'\0'*(-len(buf)%4));v['byteOffset']=len(buf);v['byteLength']=len(data);buf.extend(data)
    buf.extend(b'\0'*(-len(buf)%4));doc['buffers'][0]['byteLength']=len(buf)
    j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    result=struct.pack('<4sII',b'glTF',2,28+len(j)+len(buf))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf
    tmp=dest.with_suffix('.tmp');tmp.write_bytes(result);tmp.replace(dest)
    return doc

def inside(root,rel):
    p=(root/rel.replace('\\','/')).resolve()
    if not p.is_relative_to(root.resolve()) or not p.is_file(): raise ValueError('Fonte ausente ou invalida: '+str(p))
    return p

def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def bounds(meshes):
    bpy.context.view_layer.update()
    pts=[o.matrix_world@Vector(c) for o in meshes for c in o.bound_box]
    return Vector(tuple(min(p[i] for p in pts) for i in range(3))),Vector(tuple(max(p[i] for p in pts) for i in range(3)))

def fix_images(src):
    pack=LIB.joinpath(*src.relative_to(LIB).parts[:2]); missing=[]; repaired=[]
    for img in bpy.data.images:
        if img.source!='FILE' or img.packed_file: continue
        old=img.filepath
        if Path(bpy.path.abspath(old)).is_file(): continue
        name=old.replace('\\','/').rsplit('/',1)[-1]
        candidates=[p for p in pack.rglob('*') if p.is_file() and p.name.casefold()==name.casefold()] if name else []
        def rank(p):
            parts=[x.casefold() for x in p.relative_to(pack).parts[:-1]]
            if 'normals godot-unity' in parts:return 5
            if p.parent==src.parent:return 0
            if parts==['textures']:return 1
            if 'textures' in parts:return 2
            if 'gltf' in parts:return 3
            return 4
        if candidates:
            best=min(map(rank,candidates)); choices=sorted(p for p in candidates if rank(p)==best)
            if len(choices)==1 or len({sha(p) for p in choices})==1:
                img.filepath=str(choices[0]); img.reload()
                if img.size[0]>0 and img.size[1]>0:
                    repaired.append({'old':old,'new':str(choices[0].relative_to(LIB))});continue
        missing.append({'image':img.name,'path':old,'candidates':[str(p.relative_to(LIB)) for p in candidates]})
    if missing: raise ValueError('Texturas nao resolvidas: '+json.dumps(missing,ensure_ascii=False))
    return repaired

def inspect_glb(p):
    raw=p.read_bytes(); magic,version,size=struct.unpack_from('<4sII',raw)
    if magic!=b'glTF' or version!=2 or size!=len(raw):raise ValueError('GLB invalido')
    n,kind=struct.unpack_from('<I4s',raw,12)
    if kind!=b'JSON':raise ValueError('GLB sem JSON')
    d=json.loads(raw[20:20+n]); external=[x['uri'] for k in ('images','buffers') for x in d.get(k,[]) if 'uri' in x and not x['uri'].startswith('data:')]
    if external or not d.get('meshes'):raise ValueError('GLB incompleto: '+str(external))
    return {'meshes':len(d['meshes']),'materials':len(d.get('materials',[])),'images':len(d.get('images',[])),'bytes':len(raw),'sha256':sha(p)}

def export_one(model,ref):
    ident=model['id']; src=inside(LIB,ref['source']); expected=ref.get('sha256') or model['sha256']
    if sha(src).lower()!=expected.lower():raise ValueError('Hash da fonte FBX divergente')
    used=ref.get('sourceUsed')
    if used=='fbx':source=src
    elif used=='blend_alternative':
        variants=[f['path'] for f in ref.get('formats',model['formats']) if f['format']=='.blend']
        if len(variants)!=1:raise ValueError('Fonte blend ambigua')
        source=inside(LIB,variants[0])
    elif isinstance(used,str) and used.lower().endswith(('.blend','.fbx','.glb','.gltf')):source=inside(LIB,used)
    else:raise ValueError('Fonte visual aprovada nao identificada: '+str(used))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if source.suffix.lower()=='.blend':
        with bpy.data.libraries.load(str(source),link=False) as (a,b):b.objects=list(a.objects)
        for obj in b.objects:
            if obj and obj.name not in bpy.context.scene.objects:bpy.context.scene.collection.objects.link(obj)
    elif source.suffix.lower()=='.fbx':bpy.ops.import_scene.fbx(filepath=str(source))
    else:bpy.ops.import_scene.gltf(filepath=str(source))
    repaired=fix_images(src)
    imported=list(bpy.context.scene.objects); meshes=[o for o in imported if o.type=='MESH' and len(o.data.vertices)]
    if not meshes:raise ValueError('Sem malhas')
    lo,hi=bounds(meshes); dim=hi-lo; scale=float(ref['scaleFactor'])
    if scale<=0 or max(abs(dim[i]-ref['originalDimensions'][i]) for i in range(3))>.001:raise ValueError('Dimensoes/escala original divergentes')
    pivot=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z))
    parent=bpy.data.objects.new('BV_Pivot',None);bpy.context.scene.collection.objects.link(parent)
    for o in imported:
        if o.parent is None:
            mat=o.matrix_world.copy();o.parent=parent;o.matrix_world=mat
    parent.scale=(scale,)*3;parent.location=-pivot*scale
    lo,hi=bounds(meshes)
    if max(abs((hi-lo)[i]-ref['worldDimensions'][i]) for i in range(3))>.001:raise ValueError('Dimensoes mundiais divergentes')
    bpy.ops.object.select_all(action='DESELECT')
    selected=[parent]+[o for o in imported if o.type in {'MESH','EMPTY','ARMATURE'}]
    # Link imported objects to the active scene root if excluded by a source collection.
    for o in selected:
        if o.name not in bpy.context.view_layer.objects:
            if o.name not in bpy.context.scene.collection.objects:
                bpy.context.scene.collection.objects.link(o)
        o.hide_viewport=False
    bpy.context.view_layer.update()
    for o in selected:
        if o.name not in bpy.context.view_layer.objects:
            raise ValueError('Objeto ainda fora da camada ativa: '+o.name)
        o.hide_set(False)
        o.select_set(True)
    if any(not o.select_get() for o in meshes):
        raise ValueError('Malha nao selecionada para exportacao')
    bpy.context.view_layer.objects.active=parent
    dest=OUT/'models'/f'{ident}.raw.glb'
    try:
        optimize_images(1024)
        result=bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',use_selection=True,export_animations=False,export_cameras=False,export_lights=False)
        if 'FINISHED' not in result:raise ValueError('Exportacao incompleta')
        inspect_glb(dest)
        final=OUT/'models'/f'{ident}.glb'
        externalize(dest,final)
        info={'bytes':final.stat().st_size,'sha256':sha(final)}
        dest.unlink(missing_ok=True)
    except Exception:
        dest.unlink(missing_ok=True);raise
    for o in meshes:o.data.calc_loop_triangles()
    return {'id':ident,'name':model['name'],'source':str(source.relative_to(LIB)),'sourceUsed':used,'renderRevision':ref.get('renderRevision'),'dimensionsBlender':list(hi-lo),'pivotBlender':list(pivot),'scale':scale,'triangles':sum(len(o.data.loop_triangles) for o in meshes),'textureRepairs':repaired,'glb':info,'visualValidation':'pending; source render-specific material fixes not automatically reproduced'}


def export_ranger():
    if not CHECKPOINT.is_file():raise ValueError('Checkpoint V3 ausente: '+str(CHECKPOINT))
    bpy.ops.wm.open_mainfile(filepath=str(CHECKPOINT))
    scene=bpy.context.scene;rigs=[bpy.data.objects[n] for n in ('Armature','Armature.001')]
    meshes=[o for o in scene.objects if o.type=='MESH' and (o.name.startswith('Male_Ranger') or o.name in ('Bloodvelt_Head','Eyes','Eyebrows')) and not o.hide_render]
    if len(meshes)!=12:raise ValueError('Conjunto visual do patrulheiro divergente: '+str([o.name for o in meshes]))
    if any('root' not in r.pose.bones for r in rigs):raise ValueError('Rig sem raiz validada')
    actions={}
    for name,ident in BINDINGS.items():
        pair=[bpy.data.actions.get(f'BV3__{ident[:40]}__T{i}') for i in (1,2)]
        if any(a is None or a.get('bv_sha256')!=ident or a.get('bv_status')!='convertido_validacao_numerica' for a in pair):raise ValueError('Acao V3 nao validada: '+name)
        if tuple(pair[0].frame_range)!=tuple(pair[1].frame_range):raise ValueError('Duracao dos esqueletos divergente: '+name)
        actions[name]=pair
    # The original sprite exporter removed horizontal root motion. For these three
    # in-place clips, reject appreciable translation rather than let movement drift.
    for r in rigs:
        ad=r.animation_data_create();ad.use_nla=False
        for track in list(ad.nla_tracks):ad.nla_tracks.remove(track)
    for name,pair in actions.items():
        for r,act in zip(rigs,pair):
            ad=r.animation_data;ad.action=act;ad.action_slot=act.slots[0];r.data.pose_position='POSE'
        start,end=map(float,pair[0].frame_range)
        for i in range(13):
            f=start+(end-start)*i/12;scene.frame_set(math.floor(f),subframe=f-math.floor(f));bpy.context.view_layer.update()
            roots=[r.matrix_world@r.pose.bones['root'].head for r in rigs]
            if (roots[0]-roots[1]).length>.01 or max(math.hypot(v.x,v.y) for v in roots)>.10:
                raise ValueError('Root motion/ancoragem fora da tolerancia: '+name)
    scene.render.fps=30;scene.render.fps_base=1
    for r in rigs:r.animation_data.action=None
    for name,pair in actions.items():
        for r,act in zip(rigs,pair):
            ad=r.animation_data;fps=float(act['bv_source_fps'])
            if not fps>0:raise ValueError('FPS original invalido')
            track=ad.nla_tracks.new();track.name=name
            strip=track.strips.new(name,1,act);strip.action_slot=act.slots[0];strip.scale=30/fps
    for r in rigs:r.animation_data.use_nla=True
    # NLA track names are the shared animation names for both skeletons.
    for o in list(bpy.context.view_layer.objects):o.select_set(False)
    for o in rigs+meshes:
        if o.name not in bpy.context.view_layer.objects:scene.collection.objects.link(o)
        o.hide_viewport=False
    bpy.context.view_layer.update()
    for o in rigs+meshes:o.hide_set(False);o.select_set(True)
    bpy.context.view_layer.objects.active=rigs[0]
    # Missing texture references on selected materials are not safe to publish.
    for o in meshes:
        for mat in o.data.materials:
            if not mat or not mat.node_tree:continue
            for node in mat.node_tree.nodes:
                if node.type=='TEX_IMAGE' and node.image and not node.image.packed_file and node.image.source=='FILE' and not Path(bpy.path.abspath(node.image.filepath)).is_file():raise ValueError('Textura do patrulheiro ausente: '+node.image.filepath)
    optimize_images(1024)
    raw=OUT/'actors/ranger.raw.glb';dest=OUT/'actors/ranger.glb'
    try:
        result=bpy.ops.export_scene.gltf(filepath=str(raw),export_format='GLB',use_selection=True,export_animations=True,export_animation_mode='NLA_TRACKS',export_force_sampling=True,export_cameras=False,export_lights=False)
        if 'FINISHED' not in result:raise ValueError('Exportacao de personagem interrompida')
        inspect_glb(raw)
        n=struct.unpack_from('<I',raw.read_bytes(),12)[0];doc=json.loads(raw.read_bytes()[20:20+n])
        names={a.get('name') for a in doc.get('animations',[])}
        if not set(BINDINGS)<=names or len(doc.get('skins',[]))<2:raise ValueError('GLB nao contem os dois rigs e os tres clipes: '+str(names))
        joints=[set(s['joints']) for s in doc['skins']]
        for clip in doc['animations']:
            if clip.get('name') not in BINDINGS:continue
            targets={c['target'].get('node') for c in clip['channels']}
            if sum(bool(targets&j) for j in joints)<2:raise ValueError('Animacao sem os dois esqueletos: '+clip['name'])
        externalize(raw,dest)
        return {'clips':sorted(names),'skins':len(doc['skins']),'bytes':dest.stat().st_size,'sha256':sha(dest)}
    finally:raw.unlink(missing_ok=True)


def main():
    for sub in ('models','textures','actors'):(OUT/sub).mkdir(parents=True,exist_ok=True)
    base=json.loads(BASE.read_text(encoding='utf-8-sig'));basekeys=set(base['models'])
    if len(basekeys)!=19:raise ValueError('Base F28.2 divergente; nenhuma expansao publicada')
    active=json.loads(ACTIVE.read_text(encoding='utf-8-sig'))
    if active.get('pixelsPerUnit')!=120 or active.get('elevation')!=25:raise ValueError('Manifesto ativo divergente')
    manifest_path=OUT/'manifest.json'
    current=json.loads(manifest_path.read_text(encoding='utf-8-sig')) if manifest_path.exists() else {'models':[],'ranger':False}
    report=json.loads(REPORT.read_text(encoding='utf-8-sig')) if REPORT.exists() else {'models':{},'errors':{},'ranger':{}}
    valid={a['id'] for a in active['assets'] if isinstance(a.get('id'),str)}-basekeys
    import re
    keys={k for k in current.get('models',[]) if k in valid and re.fullmatch(r'bva-\d\d-[a-f0-9]+',k) and (OUT/'models'/f'{k}.glb').is_file()}
    ranger=bool(current.get('ranger') and (OUT/'actors/ranger.glb').is_file())
    def publish():
        atomic_json(manifest_path,{'models':sorted(keys),'ranger':ranger,'version':'F28.3'})
        report['summary']={'base':len(basekeys),'eligible':len(valid),'exported':len(keys),'failures':len(report['errors']),'ranger':ranger}
        atomic_json(REPORT,report)
    if not ranger:
        try:report['ranger']=export_ranger();ranger=True;print('F28.3 PATRULHEIRO GLB OK',flush=True)
        except Exception as e:report['ranger']={'error':str(e)};print('F28.3 PATRULHEIRO 2D PRESERVADO:',e,flush=True)
    publish()
    if '--all' in sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else False:
        catalog=json.loads((LAB/'projetos/manifesto-biblioteca-ambiental-v1.json').read_text(encoding='utf-8-sig'))
        records={a['id']:a for a in catalog['assets']}
        todo=[a for a in active['assets'] if a.get('id') in valid-keys]
        for n,ref in enumerate(todo,1):
            k=ref['id'];print(f'F28.3 {n}/{len(todo)} {ref.get("name",k)}',flush=True)
            try:
                if not re.fullmatch(r'bva-\d\d-[a-f0-9]+',k):raise ValueError('ID invalido')
                if k not in records:raise ValueError('Sem fonte no manifesto original')
                report['models'][k]=export_one(records[k],ref);report['errors'].pop(k,None);keys.add(k)
            except Exception as e:report['errors'][k]=str(e);print('FALLBACK 2D:',e,flush=True)
            finally:publish()
    print('F28.3 RESULTADO:',report['summary'],flush=True);print('RELATORIO:',REPORT,flush=True)

if __name__=='__main__':main()

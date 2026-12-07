# Bloodvelt 52.7B6: piloto de recorte de vegetacao, sem publicacao.
import bpy, numpy as np, json, hashlib, traceback, math, sys, zlib, struct, shutil
from pathlib import Path
from datetime import datetime
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
if not bpy.app.background: raise RuntimeError('Use Blender em background')
HERE=Path(__file__).resolve().parent
LAB=HERE.parent.parent
ROOT=LAB/'Biblioteca-Ambiental'
ACTIVE=LAB.parent.parent/'client/public/game/sprites/ambiental-ativo'
import argparse, html
from collections import Counter
args=argparse.ArgumentParser()
opt=args.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
A=json.loads((ACTIVE/'manifest.json').read_text(encoding='utf-8-sig'))['assets']
assert len(A)==len({a['id'] for a in A})==1348
pack_assets=[a for a in A if a['id'].startswith('bva-02-')]
assert len(pack_assets)==63
PILOT={'bva-02-02a328e1ede50c44298b','bva-02-6cdfbcec419fb9a82531','bva-02-327c2d63e7df4105f3b5'}
BATCH=[a for a in pack_assets if a['id'] in PILOT]
assert len(BATCH)==3
previous_dir=Path((LAB/'historico_ambiental/recuperacao_pack02_atual.txt').read_text(encoding='utf-8').strip())
previous=json.loads((previous_dir/'relatorio_render.json').read_text(encoding='utf-8'))
assert len(previous['assets'])==63 and {r['id'] for r in previous['assets']}=={a['id'] for a in pack_assets}
assert all(r['status']=='pending_visual_review' for r in previous['assets'])
prior={r['id']:r for r in previous['assets']}
for a in BATCH:
    r=prior[a['id']]; p=previous_dir/r['png']
    assert p.is_file() and hashlib.sha256(p.read_bytes()).hexdigest()==r['sha256']
    assert hashlib.sha256((ACTIVE/a['png']).read_bytes()).hexdigest()==r['activeBeforeSha256']
OUT=LAB/'historico_ambiental'/('recorte_pack02_piloto_'+datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
OUT.mkdir(parents=True,exist_ok=False)
shutil.copy2(__file__,OUT/'script_executado.py')
REPORT={'mode':'vegetation_cutout_pilot_no_publication','baseline':str(previous_dir),'assets':[]}
for a in BATCH:
    r=prior[a['id']]; dst=OUT/'antes'/a['category']/(a['id']+'.png'); dst.parent.mkdir(parents=True,exist_ok=True); shutil.copy2(previous_dir/r['png'],dst)
print('BASELINE PRESERVADA: 63 | PILOTO: 3',flush=True)
def bounds(meshes):
    bpy.context.view_layer.update()
    pts=[o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
    return Vector(tuple(min(p[i] for p in pts) for i in range(3))), Vector(tuple(max(p[i] for p in pts) for i in range(3)))
def light(scene,name,location,energy,size,target):
    d=bpy.data.lights.new(name,"AREA"); d.energy=energy; d.shape="DISK"; d.size=size
    o=bpy.data.objects.new(name,d); scene.collection.objects.link(o)
    o.location=location; o.rotation_euler=(target-o.location).to_track_quat("-Z","Y").to_euler()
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

def read_rgba(path):
    # PNG RGBA8 nao entrelacado; preserva amostras de cor originais sem conversao Blender.
    raw=path.read_bytes(); assert raw[:8]==b'\x89PNG\r\n\x1a\n'
    pos=8; blocks=[]; w=h=0
    while pos<len(raw):
        n=struct.unpack_from('>I',raw,pos)[0]; tag=raw[pos+4:pos+8]; data=raw[pos+8:pos+8+n]; pos+=12+n
        if tag==b'IHDR':
            w,h,depth,color,comp,filt,inter=struct.unpack('>IIBBBBB',data)
            if (depth,color,comp,filt,inter)!=(8,6,0,0,0): raise ValueError('PNG fora do padrao RGBA8')
        elif tag==b'IDAT': blocks.append(data)
        elif tag==b'IEND': break
    stride=w*4; src=zlib.decompress(b''.join(blocks)); assert len(src)==h*(stride+1)
    out=np.empty((h,stride),np.uint8); prev=bytearray(stride)
    for y in range(h):
        p=y*(stride+1); f=src[p]; row=bytearray(src[p+1:p+1+stride])
        if f==1: row=bytearray(np.cumsum(np.frombuffer(row,np.uint8).reshape(-1,4),axis=0,dtype=np.uint32).astype(np.uint8).tobytes())
        elif f==2: row=bytearray((np.frombuffer(row,np.uint8)+np.frombuffer(prev,np.uint8)).tobytes())
        elif f in (3,4):
            for i in range(stride):
                a=row[i-4] if i>=4 else 0; b=prev[i]; c=prev[i-4] if i>=4 else 0
                if f==3: v=(a+b)//2
                else:
                    p=a+b-c; pa=abs(p-a); pb=abs(p-b); pc=abs(p-c); v=a if pa<=pb and pa<=pc else b if pb<=pc else c
                row[i]=(row[i]+v)&255
        elif f!=0: raise ValueError('Filtro PNG desconhecido')
        out[y]=np.frombuffer(row,np.uint8); prev=row
    return out.reshape(h,w,4)
def write_rgba(path, a):
    h,w,_=a.shape
    def chunk(tag,data): return struct.pack('>I',len(data))+tag+data+struct.pack('>I',zlib.crc32(tag+data)&0xffffffff)
    path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,6,0,0,0))+chunk(b'sRGB',b'\x00')+chunk(b'IDAT',zlib.compress(b''.join(b'\x00'+row.tobytes() for row in a),6))+chunk(b'IEND',b''))
def downsample(a):
    h,w,_=a.shape; assert h%2==w%2==0
    p=a.astype(np.float32)/255; alpha=p[:,:,3:4]; rgb=p[:,:,:3]*alpha
    aa=alpha.reshape(h//2,2,w//2,2,1).mean((1,3)); rr=rgb.reshape(h//2,2,w//2,2,3).mean((1,3))
    rr=np.divide(rr,aa,out=np.zeros_like(rr),where=aa>0)
    return np.rint(np.concatenate((rr,aa),axis=2)*255).clip(0,255).astype(np.uint8)
def pngstats(p):
    a=p[:,:,3]; v=a>2; inner=np.zeros_like(v)
    h,w=v.shape; inner[2:-2,2:-2]=np.logical_and.reduce([v[2+y:h-2+y,2+x:w-2+x] for y in range(-2,3) for x in range(-2,3)])
    yy,xx=np.where(v)
    if not len(xx) or not (~v).any(): raise ValueError('Silhueta invalida')
    return {'interior_parcial_pct':round(float(np.mean(a[inner]<253))*100,2) if inner.any() else None,'pixels_visiveis':int(v.sum()),'toca_borda':bool(v[0].any() or v[-1].any() or v[:,0].any() or v[:,-1].any()),'bounds':[int(xx.min()),int(yy.min()),int(xx.max()),int(yy.max())]}
def fix_cutout(m):
    # Use original diffuse branch (including tint/normal) and a single texture alpha mask.
    # Discard additive glossy/refraction branches only for the selected pilot materials.
    nt=m.node_tree
    if nt is None: raise ValueError('Material sem nodes: '+m.name)
    outputs=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL' and n.is_active_output]
    if len(outputs)!=1: raise ValueError('Output ambiguo: '+m.name)
    out=outputs[0]; surface=out.inputs['Surface']
    seen=set(); todo=[l.from_node for l in surface.links]
    while todo:
        n=todo.pop()
        if n in seen: continue
        seen.add(n); todo.extend(l.from_node for i in n.inputs for l in i.links)
    diffuse=[n for n in seen if n.type=='BSDF_DIFFUSE']
    masks=[n for n in seen if n.type=='TEX_IMAGE' and n.image and n.outputs.get('Alpha') and n.outputs['Alpha'].is_linked and n.outputs['Color'].is_linked]
    if len(diffuse)!=1 or len(masks)!=1: raise ValueError('Diffuse ou mascara ambigua: '+m.name)
    tex=masks[0]; info=stats(tex.image)
    if not info or info['transparent']<0.001 or info['opaque']<0.001: raise ValueError('Textura sem mascara alpha verificavel: '+m.name+' '+str(info))
    # Soft remap removes faint leakage while retaining fractional edge coverage.
    remap=nt.nodes.new('ShaderNodeMapRange'); remap.label='BV alpha recorte piloto'; remap.clamp=True
    remap.inputs['From Min'].default_value=.12; remap.inputs['From Max'].default_value=.75
    remap.inputs['To Min'].default_value=0; remap.inputs['To Max'].default_value=1
    nt.links.new(tex.outputs['Alpha'],remap.inputs['Value'])
    transparent=nt.nodes.new('ShaderNodeBsdfTransparent'); mix=nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(remap.outputs['Result'],mix.inputs[0]); nt.links.new(transparent.outputs[0],mix.inputs[1]); nt.links.new(diffuse[0].outputs[0],mix.inputs[2])
    for l in list(surface.links): nt.links.remove(l)
    nt.links.new(mix.outputs[0],surface)
    # Displacement from legacy shader not needed for planar vegetation sprites.
    for l in list(out.inputs['Displacement'].links): nt.links.remove(l)
    if hasattr(m,'surface_render_method'): m.surface_render_method='DITHERED'
    return {'material':m.name,'texture':tex.image.name,'alphaStats':info,'alphaRange':[.12,.75],'method':'original_diffuse_single_alpha'}

def run(a):
    ref=a; name=a['name']
    bpy.ops.wm.read_factory_settings(use_empty=True); scene=bpy.context.scene
    fbx=(ROOT/a['source']).resolve(); assert fbx.is_relative_to(ROOT.resolve()) and fbx.is_file()
    pack=fbx.parent.parent
    choices=[f for f in (pack/'Blends').rglob('*.blend') if f.stem.casefold()==fbx.stem.casefold()]
    assert len(choices)==1, str(choices)
    src=choices[0]
    with bpy.data.libraries.load(str(src),link=False) as (source,dest):
        dest.objects=source.objects
    imported=[o for o in dest.objects if o is not None and o.type not in {'CAMERA','LIGHT'}]
    for o in imported:
        if o.name not in scene.objects: scene.collection.objects.link(o)
    meshes=[o for o in imported if o.type=='MESH' and len(o.data.vertices)]
    assert meshes, 'Sem malhas'
    mats={s.material for o in meshes for s in o.material_slots if s.material}
    changed=sorted(m.name for m in mats); repairs=[]
    # Follow connected nodes upstream of the material output; do not replace shaders.
    for m in mats:
        if not m.node_tree: continue
        nt=m.node_tree
        outputs=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL' and n.is_active_output]
        seen=set(); todo=list(outputs)
        while todo:
            n=todo.pop()
            if n in seen: continue
            seen.add(n); todo.extend(l.from_node for i in n.inputs for l in i.links)
        for n in seen:
            if n.type!='TEX_IMAGE': continue
            img=n.image
            if img is None: raise ValueError('No de imagem conectado sem imagem: '+m.name)
            if img.source!='FILE' or img.packed_file: continue
            old=img.filepath; base=old.replace(chr(92),'/').rsplit('/',1)[-1]
            candidates=[f for f in (pack/'Textures').rglob('*') if f.is_file() and f.name.casefold()==base.casefold()]
            alias=False
            aliases={'pinetree_normal.png':'pinetree_bark_normal.png','normaltree_normal.png':'normaltree_bark_normal.png','birchbark_normal.png':'birchtree_bark_normal.png'}
            if not candidates and base.casefold() in aliases and any(l.from_node==n for l in nt.links) and all(l.to_node.type=='NORMAL_MAP' and l.to_socket.name=='Color' and l.from_socket.name=='Color' for l in nt.links if l.from_node==n):
                candidates=[f for f in (pack/'Textures').rglob('*') if f.is_file() and f.name.casefold()==aliases[base.casefold()]]
                alias=True
            if len(candidates)==1:
                img.filepath=str(candidates[0])
                if alias: img.colorspace_settings.name='Non-Color'
                img.reload(); repairs.append({'old':old,'new':str(candidates[0]),'normalAlias':alias})
            elif not Path(bpy.path.abspath(old)).is_file(): raise ValueError('Textura conectada ausente ou ambigua: '+old)
            if not img.has_data: _=img.pixels[0]
            if not img.has_data or not all(img.size): raise ValueError('Textura sem dados: '+old)
    cutout=[]
    for m in mats:
        if m.name.split('.')[0] in {'Flowers','Bush_Leaves'}: cutout.append(fix_cutout(m))
        else: raise ValueError('Material inesperado no piloto: '+m.name)
    if not cutout: raise ValueError('Nenhum material de vegetacao tratado')
    print('RECORTE:', name, cutout, flush=True)
    lo,hi=bounds(meshes); original=hi-lo; scale=float(ref['scaleFactor']); pivot=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z))
    correction=1.0
    if max(abs(original[i]-ref['originalDimensions'][i]) for i in range(3))>0.001:
        if a['id']!='bva-02-6cdfbcec419fb9a82531' or min(original)<=0 or max(abs(original[i]*0.75-ref['originalDimensions'][i]) for i in range(3))>0.001:
            raise ValueError('Dimensoes de origem divergentes: BLEND='+str(tuple(original))+' MANIFESTO='+str(ref['originalDimensions']))
        correction=0.75
        scale*=correction
        print('CORRECAO UNIFORME VALIDADA:',name,correction,flush=True)
    parent=bpy.data.objects.new('BV_Pivot',None); scene.collection.objects.link(parent)
    for o in imported:
        if o.type in {'CAMERA','LIGHT'}: o.hide_render=True
        if o.parent is None:
            mat=o.matrix_world.copy(); o.parent=parent; o.matrix_world=mat
    parent.scale=(scale,)*3; parent.location=-pivot*scale
    lo,hi=bounds(meshes); target=(lo+hi)/2
    w,h=int(ref['width']),int(ref['height']); assert w==h
    cd=bpy.data.cameras.new('BV_Camera'); cam=bpy.data.objects.new('BV_Camera',cd); scene.collection.objects.link(cam); scene.camera=cam; cd.type='ORTHO'; cd.ortho_scale=w/120
    theta=math.radians(25); dist=max(10,(hi-lo).length*3); cam.location=target+Vector((0,-math.cos(theta),math.sin(theta)))*dist; cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler(); cd.clip_start=.001; cd.clip_end=dist*4
    scene.render.engine='BLENDER_EEVEE'; scene.render.resolution_x=w; scene.render.resolution_y=h; scene.render.resolution_percentage=100; scene.render.film_transparent=True; scene.render.image_settings.file_format='PNG'; scene.render.image_settings.color_mode='RGBA'; scene.render.image_settings.color_depth='8'; scene.view_settings.view_transform='Standard'
    world=bpy.data.worlds.new('BV_World'); scene.world=world; world.use_nodes=True; nt=world.node_tree; bg=next((n for n in nt.nodes if n.type=='BACKGROUND'),None) or nt.nodes.new('ShaderNodeBackground'); wo=next((n for n in nt.nodes if n.type=='OUTPUT_WORLD'),None) or nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(bg.outputs[0],wo.inputs[0]); bg.inputs[0].default_value=(.65,.65,.65,1); bg.inputs[1].default_value=.45
    s=max(1,(hi-lo).length); light(scene,'Key',target+Vector((-3,-4,6))*s,350*s*s,4*s,target); light(scene,'Fill',target+Vector((4,-1,3))*s,140*s*s,5*s,target); light(scene,'Rim',target+Vector((1,4,5))*s,200*s*s,4*s,target)
    bpy.context.view_layer.update(); p=world_to_camera_view(scene,cam,Vector((0,0,0))); anchor={'x':round(p.x*w,3),'y':round((1-p.y)*h,3)}
    if max(abs(anchor[k]-ref['anchor'][k]) for k in ('x','y'))>.02: raise ValueError('Ancora divergente: '+str(anchor))
    oldpath=ACTIVE/ref['png']; assert hashlib.sha256(oldpath.read_bytes()).hexdigest()==ref['pngSha256']; old=read_rgba(oldpath); assert old.shape==(h,w,4)
    raw=OUT/(a['id']+'_2x.png'); scene.render.resolution_percentage=200; scene.render.filepath=str(raw); bpy.ops.render.render(write_still=True)
    p=read_rgba(raw); assert p.shape==(h*2,w*2,4); final=downsample(p); before=pngstats(old); after=pngstats(final)
    if after['toca_borda']: raise ValueError('Sprite toca borda')
    alerts=[]
    if after['interior_parcial_pct'] is not None and before['interior_parcial_pct'] is not None and after['interior_parcial_pct']>before['interior_parcial_pct']+10: alerts.append('aumento_transparencia_interna')
    if after['pixels_visiveis']<before['pixels_visiveis']*.8: alerts.append('reducao_silhueta')
    folder=OUT/'candidatos'/ref['category']; folder.mkdir(parents=True,exist_ok=True); dest=folder/(a['id']+'.png'); write_rgba(dest,final); assert np.array_equal(read_rgba(dest),final)
    return {'id':a['id'],'name':name,'status':'pending_visual_review','materials':changed,'cutout':cutout,'baselineV5':prior[a['id']]['after'],'baselineV5Sha256':prior[a['id']]['sha256'],'sourceScaleCorrection':correction,'repairs':repairs,'sourceBlend':str(src.relative_to(ROOT)),'sourceBlendSha256':hashlib.sha256(src.read_bytes()).hexdigest(),'anchor':anchor,'width':w,'height':h,'before':before,'after':after,'alerts':alerts,'png':dest.relative_to(OUT).as_posix(),'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'activeBeforeSha256':hashlib.sha256(oldpath.read_bytes()).hexdigest()}
for a in BATCH:
    try: r=run(a)
    except Exception as e:
        traceback.print_exc(); r={'id':a['id'],'name':a['name'],'status':'error','error':str(e)}
    REPORT['assets'].append(r)
    (OUT/'relatorio_render.json').write_text(json.dumps(REPORT,ensure_ascii=False,indent=2),encoding='utf-8')
    print('BV',r['name'],r['status'],flush=True)
REPORT['summary']=dict(Counter(r['status'] for r in REPORT['assets']))
(OUT/'relatorio_render.json').write_text(json.dumps(REPORT,ensure_ascii=False,indent=2),encoding='utf-8')
(LAB/'historico_ambiental/recorte_pack02_piloto_atual.txt').write_text(str(OUT),encoding='utf-8')
print('BV FINAL',REPORT['summary'],'DESTINO',OUT,flush=True)
if REPORT['summary'].get('error'): print('ATENCAO: existem erros individuais; consultar relatorio.',flush=True)

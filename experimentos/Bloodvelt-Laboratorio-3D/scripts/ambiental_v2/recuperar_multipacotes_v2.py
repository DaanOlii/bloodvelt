# Bloodvelt 52.7B8 V2: recuperacao seletiva, sem publicacao.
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
args.add_argument('--all',action='store_true')
args.add_argument('--mushroom',action='store_true')
opt=args.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
A=json.loads((ACTIVE/'manifest.json').read_text(encoding='utf-8-sig'))['assets']
assert len(A)==len({a['id'] for a in A})==1348
TARGETS = {'bva-03-0e20dd36a2c4874d7ee3': '4f2c2e4cd37e53900e9be9f70cf6fc2b95f57913f7aa7f7f937d02fc6c7d90c0', 'bva-03-9c2ab095a79f32202d05': '7e47b30806955aebc5c822d6e121bc6f91797d1b2e0bbf327dca2ce30b2ba4eb', 'bva-03-9d92a74d08d6d7cfd3e5': 'bc16e80f9cf1e908c54eab096adbe587300c8282d0b01100e4040af58cd58366', 'bva-03-99b39349ec28195fcfc1': '2a6b74ed9ae668bce01926fe9d3fa741cca3bf1fb4f16f67985ff4dfa46374e4', 'bva-03-407e18c9fb52a979a188': '218bb1e2d65cdff172be352d43e63965cd6b9ce9cf395bbd454399f5231d0e84', 'bva-03-0a206168a7845092e398': 'b3f8b754a065b086b5032743c426621996413b565251715fb35f2941428370d2', 'bva-03-7dbe6bcf9abc0a71d118': 'ff88579c58d4d1377ca1d53bbe9abbea17c49067d185d9c942bcd954cddb38ad', 'bva-03-47dc79faf95d2efb19e3': '137bb08bd7af5685c23f84514096eecef45f12f9b9caec07b8fa597e7b4d9cb4', 'bva-03-c9dbe0621524c5a8b9c3': '4b1ef0df2787f47edd687ac57feba43dba943795ea954aecb4e7322389d54479', 'bva-03-4a00e72e96f1f8f3af33': 'e8009bf726445066a859c36720b9b2c81ec462c2fb6e64860c27f2395d6ff42c', 'bva-04-aa9275458aea4e3fef7d': '2ad91855a715f411aa9f480b94ea3bee4b89252b9abf49a25b6b5cc111c1e191', 'bva-04-7751ce8f8979f6534a42': '8cfac9f32b7e3bb359bd71111dbac23518a85ef1df56fe66a901ac24308a3e66', 'bva-04-76c4242f0e79f859b4e2': '96b055494cc73abcca0bacee989bc9d1c556e07bad6394c1f5743a4deb4e5d29', 'bva-04-764090b147cd52339461': 'd76b1217f56841725f9172b0192e8a162b54fec4f369dc9574dbeba644adcd5f', 'bva-10-e7edaac004e06d450c2f': '92abfe3fe78c3e252ba4ce4678240d388e914f38fd4db0c37675da6053aa222a', 'bva-10-3e62487558aa1c8f3ca8': 'b3f331dc65d54c97706202e07314b51cabb845ea5290818c641fdc3e7c58bf9d', 'bva-10-d52402f7780c95d05b8b': 'f5776488c8f03d1e1692b37ad982e83ea6378b4bc05d646e7fa5aa21818d8a2d', 'bva-10-3db70347a336f73e0c2e': '1449f5e630554ac15ae57933b364dad4172c0245bf65be65c879c41a03df9182', 'bva-10-35391f3a91451936a708': '367d007e1d6c914b803f87893a19196adcd8fdde93d1e7b7f5245ede0e9058b8', 'bva-10-ec84fc994233dc718cc0': 'e4daa2b495d91d2e38ccb1ff036d2ad29333a1a6808a87ff37c634f08e08b561', 'bva-10-818d37c7c319e3766126': 'cebe57323a835500b22159704a378a1af4730c310ba2c517bf7e229365606016', 'bva-10-f8131806da32d02ac846': '1d56b572d0ca3675ca70e6699dfd268e2d34c50d717c2e2363a06ba1976336ed', 'bva-10-5d9d0e2c6e01cd962f4d': '9613eea7f6c29c6140269bc159b753ba4e320e70d9653b577f46f173b043712b', 'bva-10-5751995740301c5e400b': '0e4b469583a6b9d9e24691321f2fa99acc35d981c7cbeabeded9f6853fd07379', 'bva-10-f2d0a5c10678f01e666e': '2feba0edc38b74f3b97ec52515cf71a82e17fcb2c6df4f384b5c24560b7c26c3', 'bva-12-2574ab24c677c2d379c4': '19672d4bea3d9e523e2662a1db26c36ea4ee65713701bbecefedf9c853c503e5'}
BATCH=[a for a in A if a['id'] in TARGETS]
assert len(BATCH)==26
if opt.all and opt.mushroom: args.error("Escolha apenas um modo")
# Preserve the pilot directory before writing a new pointer.
POINTER=LAB/'historico_ambiental/recuperacao_multipacotes_atual.txt'
PILOT=Path(POINTER.read_text(encoding='utf-8').strip()).resolve()
if not PILOT.is_relative_to((LAB/'historico_ambiental').resolve()): raise ValueError('Pasta piloto invalida')
# Locate the original pilot even after a V2 run.
prior={}
if (PILOT/'relatorio_render.json').is_file():
    prior=json.loads((PILOT/'relatorio_render.json').read_text(encoding='utf-8'))
    if prior.get('pilotDirectory'): PILOT=Path(prior['pilotDirectory']).resolve()
if not PILOT.is_relative_to((LAB/'historico_ambiental').resolve()): raise ValueError('Pasta piloto invalida')
PILOT_DATA=json.loads((PILOT/'relatorio_render.json').read_text(encoding='utf-8'))
if not opt.all:
    BATCH=[a for a in BATCH if a['id']=='bva-12-2574ab24c677c2d379c4']
OUT=LAB/'historico_ambiental'/('recuperacao_multipacotes_v2_'+datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
OUT.mkdir(parents=True,exist_ok=False)
shutil.copy2(__file__,OUT/'script_executado.py')
REPORT={'mode':'multipack_v2_no_publication','pilotDirectory':str(PILOT),'assets':[]}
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
def run(a):
    ref=a; name=a['name']
    bpy.ops.wm.read_factory_settings(use_empty=True); scene=bpy.context.scene
    fbx=(ROOT/a['source']).resolve(); assert fbx.is_relative_to(ROOT.resolve()) and fbx.is_file()
    pack=ROOT.joinpath(*fbx.relative_to(ROOT).parts[:2])
    ext='.gltf' if a['id'].startswith('bva-04-') else '.blend'
    choices=[f for f in pack.rglob('*') if f.is_file() and f.suffix.casefold()==ext and f.stem.casefold()==fbx.stem.casefold()]
    assert len(choices)==1, 'Fonte ausente ou ambigua: '+str(choices)
    src=choices[0]
    if ext=='.blend':
        with bpy.data.libraries.load(str(src),link=False) as (source,dest):
            dest.objects=source.objects
        imported=[o for o in dest.objects if o is not None and o.type not in {'CAMERA','LIGHT'}]
        for o in imported:
            if o.name not in scene.objects: scene.collection.objects.link(o)
    else:
        bpy.ops.import_scene.gltf(filepath=str(src))
        imported=list(scene.objects)
    assert a['pngSha256']==TARGETS[a['id']], 'Ativo mudou desde auditoria; revisar antes de renderizar'
    meshes=[o for o in imported if o.type=='MESH' and len(o.data.vertices)]
    assert meshes, 'Sem malhas'
    oldpath=ACTIVE/ref['png']
    assert hashlib.sha256(oldpath.read_bytes()).hexdigest()==ref['pngSha256']
    # Only the selected source meshes are enabled, not unrelated scene objects.
    hidden=[o.name for o in meshes if o.hide_render]
    for o in meshes: o.hide_render=False
    if a['id'].startswith('bva-04-') and not any(s.material for o in meshes for s in o.material_slots):
        return {'id':a['id'],'name':name,'status':'auxiliary_no_material','sourceModel':str(src.relative_to(ROOT)),'activeBeforeSha256':ref['pngSha256']}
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
            if img.packed_file:
                if not img.has_data: _=img.pixels[0]
                if not img.has_data or not all(img.size): raise ValueError('Textura empacotada sem dados: '+img.name)
                continue
            if img.source!='FILE': continue
            old=img.filepath; base=old.replace(chr(92),'/').rsplit('/',1)[-1]
            candidates=[f for f in pack.rglob('*') if f.is_file() and f.name.casefold()==base.casefold()]
            alias=False
            aliases={'pinetree_normal.png':'pinetree_bark_normal.png','normaltree_normal.png':'normaltree_bark_normal.png','birchbark_normal.png':'birchtree_bark_normal.png'}
            if not candidates and base.casefold() in aliases and any(l.from_node==n for l in nt.links) and all(l.to_node.type=='NORMAL_MAP' and l.to_socket.name=='Color' and l.from_socket.name=='Color' for l in nt.links if l.from_node==n):
                candidates=[f for f in pack.rglob('*') if f.is_file() and f.name.casefold()==aliases[base.casefold()]]
                alias=True
            if len(candidates)==1:
                img.filepath=str(candidates[0])
                if alias: img.colorspace_settings.name='Non-Color'
                img.reload(); repairs.append({'old':old,'new':str(candidates[0]),'normalAlias':alias})
            elif len(candidates)>1: raise ValueError('Textura ambigua: '+old)
            elif not Path(bpy.path.abspath(old)).is_file(): raise ValueError('Textura conectada ausente: '+old)
            if not img.has_data: _=img.pixels[0]
            if not img.has_data or not all(img.size): raise ValueError('Textura sem dados: '+old)
    lo,hi=bounds(meshes); original=hi-lo; scale=float(ref['scaleFactor']); pivot=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z))
    correction=1.0
    if max(abs(original[i]-ref['originalDimensions'][i]) for i in range(3))>0.001:
        raise ValueError('Dimensoes de origem divergentes: '+str(tuple(original))+' MANIFESTO='+str(ref['originalDimensions']))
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
    return {'id':a['id'],'name':name,'status':'pending_visual_review','materials':changed,'enabledForRender':hidden,'sourceScaleCorrection':correction,'repairs':repairs,'sourceModel':str(src.relative_to(ROOT)),'sourceModelSha256':hashlib.sha256(src.read_bytes()).hexdigest(),'anchor':anchor,'width':w,'height':h,'before':before,'after':after,'alerts':alerts,'png':dest.relative_to(OUT).as_posix(),'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'activeBeforeSha256':hashlib.sha256(oldpath.read_bytes()).hexdigest()}
for a in BATCH:
    try:
        if a['id']=='bva-03-0e20dd36a2c4874d7ee3':
            assert hashlib.sha256((ACTIVE/a['png']).read_bytes()).hexdigest()==TARGETS[a['id']]==a['pngSha256']
            r={'id':a['id'],'name':a['name'],'status':'preserve_original','reason':'Birch pilot: original colour retained'}
        elif a['id']=='bva-10-e7edaac004e06d450c2f':
            r=dict(next(x for x in PILOT_DATA['assets'] if x['id']==a['id'] and x['status']=='pending_visual_review'))
            assert hashlib.sha256((ACTIVE/a['png']).read_bytes()).hexdigest()==TARGETS[a['id']]==r['activeBeforeSha256']==a['pngSha256']
            src=(PILOT/r['png']).resolve(); assert src.is_relative_to(PILOT)
            assert hashlib.sha256(src.read_bytes()).hexdigest()==r['sha256']
            dest=OUT/r['png']; dest.parent.mkdir(parents=True,exist_ok=True); shutil.copy2(src,dest)
            r['reusedPilot']=True
        elif opt.all and a['id']=='bva-12-2574ab24c677c2d379c4' and prior.get('mode')=='multipack_v2_no_publication' and any(x['id']==a['id'] and x['status']=='pending_visual_review' for x in prior['assets']):
            r=dict(next(x for x in prior['assets'] if x['id']==a['id'] and x['status']=='pending_visual_review'))
            assert hashlib.sha256((ACTIVE/a['png']).read_bytes()).hexdigest()==TARGETS[a['id']]==r['activeBeforeSha256']==a['pngSha256']
            prev_dir=Path(POINTER.read_text(encoding='utf-8').strip()).resolve()
            src=(prev_dir/r['png']).resolve(); assert src.is_relative_to(prev_dir)
            assert hashlib.sha256(src.read_bytes()).hexdigest()==r['sha256']
            dest=OUT/r['png']; dest.parent.mkdir(parents=True,exist_ok=True); shutil.copy2(src,dest)
            r['reusedPilot']=True
        else:
            r=run(a)
    except Exception as e:
        traceback.print_exc(); r={'id':a['id'],'name':a['name'],'status':'error','error':str(e)}
    REPORT['assets'].append(r)
    (OUT/'relatorio_render.json').write_text(json.dumps(REPORT,ensure_ascii=False,indent=2),encoding='utf-8')
    print('BV',r['name'],r['status'],flush=True)
REPORT['summary']=dict(Counter(r['status'] for r in REPORT['assets']))
(OUT/'relatorio_render.json').write_text(json.dumps(REPORT,ensure_ascii=False,indent=2),encoding='utf-8')
(LAB/'historico_ambiental/recuperacao_multipacotes_atual.txt').write_text(str(OUT),encoding='utf-8')
print('BV FINAL',REPORT['summary'],'DESTINO',OUT,flush=True)
if REPORT['summary'].get('error'): print('ATENCAO: existem erros individuais; consultar relatorio.',flush=True)

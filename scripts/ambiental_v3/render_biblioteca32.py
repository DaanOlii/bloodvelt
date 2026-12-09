# Bloodvelt 55.2F.2 — piloto multidirecional, sem publicacao.
import bpy, numpy as np, json, hashlib, traceback, math, sys, zlib, struct, shutil, argparse
from pathlib import Path
from datetime import datetime
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
if not bpy.app.background: raise RuntimeError('Use Blender em background')
PROJECT=Path(__file__).resolve().parents[2]
LAB=PROJECT/'experimentos'/'Bloodvelt-Laboratorio-3D'
ROOT=LAB/'Biblioteca-Ambiental'
ACTIVE=PROJECT/'client/public/game/sprites/ambiental-ativo'
MAN=ACTIVE/'manifest.json'
M=json.loads(MAN.read_text(encoding='utf-8-sig'))
A={a['id']:a for a in M['assets']}
EXPECTED={'bva-01-6dd986124bfc21248319':32,'bva-01-99e0fd4aa2530ab6e208':32,'bva-01-10e011c555b2a4e9e8f8':32,'bva-03-ba0ba156bdc6af192f99':32,'bva-08-ca350275f35772ff9614':32}
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def require(ok,msg):
    if not ok: raise RuntimeError(msg)
def inside(root,rel):
    p=(root/rel).resolve(); require(p.is_relative_to(root.resolve()),'Caminho invalido: '+str(p)); return p
parser=argparse.ArgumentParser()
parser.add_argument('--ids-file',type=Path)
parser.add_argument('--output',type=Path)
parser.add_argument('--all',action='store_true',help='Seleciona o manifesto inteiro em lotes')
parser.add_argument('--offset',type=int,default=0)
parser.add_argument('--limit',type=int,default=5)
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
require(args.offset>=0 and args.limit>0,'Intervalo invalido')
ids=json.loads(args.ids_file.read_text(encoding="utf-8-sig")) if args.ids_file else (list(A) if args.all else list(EXPECTED))
require(len(ids)==len(set(ids)) and all(i in A for i in ids),"IDs invalidos")
BATCH=[dict(A[i],angles=[j*11.25 for j in range(32)]) for i in ids[args.offset:args.offset+args.limit]]
require(bool(BATCH),'Lote vazio')
require(M['pixelsPerUnit']==120 and M['elevation']==25 and M['azimuth']==0,'Configuracao original divergente')
OUT=args.output.resolve() if args.output else LAB/'historico_ambiental'/('multidirecional_55.2F.5_'+datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
require(OUT.is_relative_to((LAB/'historico_ambiental').resolve()),'Destino invalido')
OUT.mkdir(parents=True,exist_ok=False)
shutil.copy2(__file__,OUT/'script_executado.py')
(OUT/'lote.json').write_text(json.dumps(BATCH,ensure_ascii=False,indent=2),encoding='utf-8')
REPORT={'mode':'multidirectional_32_no_publication','manifestSha256':sha(MAN),'assets':[],'failures':[]}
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
    ref=A[a['id']]; name=a['name']; ident=a['id']
    require(sha(inside(ROOT,ref['source'])).lower()==ref['sha256'].lower(),'Hash FBX divergente')
    require(sha(inside(ACTIVE,ref['png']))==ref['pngSha256'],'Hash PNG ativo divergente')
    require(ref.get('renderRevision') in (None,'alpha_supersampling_2x') and (not ref.get('renderRevision') or ident in EXPECTED),'Material revisado exige adaptacao especifica antes de renderizar')
    bpy.ops.wm.read_factory_settings(use_empty=True); scene=bpy.context.scene
    src=inside(ROOT,ref['source']); used=src
    if ref['sourceUsed']=='blend_alternative' or ref['sourceUsed'].lower().endswith('.blend'):
        variants=[ref['sourceUsed']] if ref['sourceUsed'].lower().endswith('.blend') else [f['path'] for f in ref['formats'] if f['format']=='.blend']
        require(len(variants)==1,'Blend alternativo ambiguo')
        used=inside(ROOT,variants[0]); require(used.is_file(),'Blend ausente')
        with bpy.data.libraries.load(str(used),link=False) as (data_from,data_to):
            data_to.objects=list(data_from.objects)
        for obj in data_to.objects:
            if obj is not None and obj.name not in scene.objects: scene.collection.objects.link(obj)
    elif ref['sourceUsed']=='fbx': bpy.ops.import_scene.fbx(filepath=str(src))
    elif ref['sourceUsed'].lower().endswith(('.glb','.gltf')):
        used=inside(ROOT,ref['sourceUsed']); require(used.is_file(),'glTF ausente'); bpy.ops.import_scene.gltf(filepath=str(used))
    else: raise RuntimeError('Fonte nao suportada')
    repairs,missing=repair_textures(src); require(not missing,'Texturas pendentes: '+str(missing))
    imported=list(scene.objects); meshes=[o for o in imported if o.type=='MESH' and len(o.data.vertices)]
    require(bool(meshes),'Sem malhas')
    changed=[]
    if ident=='bva-01-6dd986124bfc21248319':
        mats={s.material for o in meshes for s in o.material_slots if s.material}
        m=next(m for m in mats if m.name=='Leaves_NormalTree'); nt=m.node_tree
        n=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); alpha=n.inputs['Alpha']; base=n.inputs['Base Color']
        l=alpha.links[0]; t=l.from_node; b=base.links[0].from_node; st=stats(t.image)
        require(l.from_socket.identifier=='Color' and t.type=='TEX_IMAGE' and b.type=='TEX_IMAGE' and same_image(t.image,b.image) and st and st['transparent']>.01 and st['opaque']>.01 and st['partial']<.10,'Material de folhas divergente')
        nt.links.new(t.outputs['Alpha'],alpha); changed.append(m.name)
    lo,hi=bounds(meshes); original=hi-lo; scale=float(ref['scaleFactor'])
    require(max(abs(original[i]-ref['originalDimensions'][i]) for i in range(3))<=.001,'Dimensoes de origem divergentes')
    pivot=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z))
    parent=bpy.data.objects.new('BV_Pivot',None); scene.collection.objects.link(parent)
    for o in imported:
        if o.type in {'CAMERA','LIGHT'}: o.hide_render=True
        if o.parent is None:
            mat=o.matrix_world.copy(); o.parent=parent; o.matrix_world=mat
    parent.scale=(scale,)*3; parent.location=-pivot*scale
    lo,hi=bounds(meshes); target=(lo+hi)/2
    require(max(abs((hi-lo)[i]-ref['worldDimensions'][i]) for i in range(3))<=.001,'Escala mundial divergente')
    cd=bpy.data.cameras.new('BV_Camera'); cam=bpy.data.objects.new('BV_Camera',cd); scene.collection.objects.link(cam); scene.camera=cam; cd.type='ORTHO'
    theta=math.radians(25); dist=max(10,(hi-lo).length*3); cd.clip_start=.001; cd.clip_end=dist*4
    def aim(angle):
        t=math.radians(angle); cam.location=target+Vector((math.sin(t)*math.cos(theta),-math.cos(t)*math.cos(theta),math.sin(theta)))*dist
        cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler(); bpy.context.view_layer.update()
    w=int(ref['width']); require(w==int(ref['height']),'Canvas original nao quadrado')
    cd.ortho_scale=w/120; scene.render.resolution_x=w; scene.render.resolution_y=w; scene.render.resolution_percentage=100
    aim(0); p=world_to_camera_view(scene,cam,Vector((0,0,0)))
    require(max(abs(p.x*w-ref['anchor']['x']),abs((1-p.y)*w-ref['anchor']['y']))<.05,'Ancora original divergente')
    extent=0
    for angle in a['angles']:
        aim(angle); inv=cam.matrix_world.inverted()
        for o in meshes:
            for c in o.bound_box:
                q=inv @ (o.matrix_world @ Vector(c)); extent=max(extent,abs(q.x),abs(q.y))
    side=max(w,math.ceil((2*extent*120+48)/16)*16); require(side<=2048,'Canvas excede limite')
    cd.ortho_scale=side/120
    scene.render.engine='BLENDER_EEVEE'; scene.render.resolution_x=side; scene.render.resolution_y=side
    scene.render.film_transparent=True; scene.render.image_settings.file_format='PNG'; scene.render.image_settings.color_mode='RGBA'; scene.render.image_settings.color_depth='8'; scene.view_settings.view_transform='Standard'
    world=bpy.data.worlds.new('BV_World'); scene.world=world; world.use_nodes=True; nt=world.node_tree; bg=next((n for n in nt.nodes if n.type=='BACKGROUND'),None) or nt.nodes.new('ShaderNodeBackground'); wo=next((n for n in nt.nodes if n.type=='OUTPUT_WORLD'),None) or nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(bg.outputs[0],wo.inputs[0]); bg.inputs[0].default_value=(.65,.65,.65,1); bg.inputs[1].default_value=.45
    s=max(1,(hi-lo).length); light(scene,'Key',target+Vector((-3,-4,6))*s,350*s*s,4*s,target); light(scene,'Fill',target+Vector((4,-1,3))*s,140*s*s,5*s,target); light(scene,'Rim',target+Vector((1,4,5))*s,200*s*s,4*s,target)
    folder=OUT/'candidatos'/ident; folder.mkdir(parents=True)
    old=inside(ACTIVE,ref['png']); shutil.copy2(old,folder/'referencia_ativa.png')
    views=[]
    for angle in a['angles']:
        aim(angle); p=world_to_camera_view(scene,cam,Vector((0,0,0))); anchor={'x':round(p.x*side,3),'y':round((1-p.y)*side,3)}
        require(max(abs(anchor[k]-(ref['anchor'][k]+(side-w)/2)) for k in ('x','y'))<.05,'Ancora divergente')
        index=round(angle/11.25); dest=folder/f'{index:02d}.png'; raw=folder/f'{index:02d}_raw.png' if changed else dest
        scene.render.resolution_percentage=200 if changed else 100; scene.render.filepath=str(raw); bpy.ops.render.render(write_still=True)
        if changed:
            pixels=downsample(read_rgba(raw)); write_rgba(dest,pixels); raw.unlink()
        if angle==0:
            # Preserve the approved original pixel-for-pixel, with transparent padding.
            refpixels=read_rgba(old); pad=(side-w)//2
            require(side-w==2*pad,'Margem assimetrica')
            pixels=np.zeros((side,side,4),np.uint8); pixels[pad:pad+w,pad:pad+w]=refpixels; write_rgba(dest,pixels)
        pixels=read_rgba(dest); require(pixels.shape==(side,side,4),'Dimensao PNG divergente'); st=pngstats(pixels); require(not st['toca_borda'],'Sprite toca borda')
        rgb=pixels[pixels[:,:,3]>127,:3]; require(len(rgb)>0,'Sem pixels opacos'); magenta=float(np.mean((rgb[:,0]>127)&(rgb[:,2]>127)&(rgb[:,1]<38))); require(magenta<=.15,'Magenta suspeito')
        views.append({'angle':angle,'png':dest.relative_to(OUT).as_posix(),'sha256':sha(dest),'anchor':anchor,'stats':st,'magenta_fraction':magenta})
        print('BV OK',name,angle,flush=True)
    return {'id':ident,'name':name,'sourceModel':str(used.relative_to(ROOT)),'sourceModelSha256':sha(used),'activeSha256':sha(old),'width':side,'height':side,'originalWidth':w,'scaleFactor':scale,'materialsCorrected':changed,'repairs':repairs,'views':views}
for a in BATCH:
    try: REPORT['assets'].append(run(a))
    except Exception as e:
        traceback.print_exc(); REPORT['failures'].append({'id':a['id'],'name':a['name'],'error':str(e)})
    (OUT/'relatorio_render.json').write_text(json.dumps(REPORT,ensure_ascii=False,indent=2),encoding='utf-8')
require(sha(MAN)==REPORT['manifestSha256'],'Manifesto ativo alterado durante teste')
REPORT['totalViews']=sum(len(a['views']) for a in REPORT['assets'])
(OUT/'relatorio_render.json').write_text(json.dumps(REPORT,ensure_ascii=False,indent=2),encoding='utf-8')
print('BV FINAL',REPORT['totalViews'],f'/{32*len(BATCH)} | FALHAS',len(REPORT['failures']),'| DESTINO',OUT,flush=True)
if REPORT['failures']: raise RuntimeError('Falhas no lote; consulte relatorio')

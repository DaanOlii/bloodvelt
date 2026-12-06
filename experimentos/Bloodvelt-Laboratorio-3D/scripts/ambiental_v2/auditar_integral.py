# Bloodvelt 52.5E - auditoria integral e renderizacao seletiva, sem publicacao.
import bpy, numpy as np, json, hashlib, traceback, math, sys, zlib, struct, shutil, subprocess, csv, html, os
from pathlib import Path
from datetime import datetime
from collections import Counter
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
if not bpy.app.background: raise RuntimeError('Use Blender em background')
HERE=Path(os.environ.get("BV_AUTOMATION_DIR",str(Path(__file__).resolve().parent)))
LAB=HERE.parent.parent
ROOT=LAB/'Biblioteca-Ambiental'
ACTIVE=LAB.parent.parent/'client/public/game/sprites/ambiental-ativo'
HISTORY=LAB/'historico_ambiental'
APPROVED=set(['bva-01-6dd986124bfc21248319', 'bva-01-62a25563d140206a2a9e', 'bva-01-83c27d56558fbf3f54ad', 'bva-01-46f131e3d909f73e318b', 'bva-01-22556dd2da3446fecdd0', 'bva-01-efa496f8340fe14e380b', 'bva-01-4e8329e6726ad18a34f1', 'bva-01-c5855c461ca97b8aa023', 'bva-01-b9c6b25078b59fd92634', 'bva-01-4618c15956ed9331acd6', 'bva-01-4bb7f0d795efc5f1399c', 'bva-01-9885ed9d1efd05ed903a', 'bva-01-e16b0087689c5cdda70c', 'bva-01-40248cd892a34859e985', 'bva-01-bf3b28056da432815730'])
ARGS=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
MAN=ACTIVE/'manifest.json'
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def atomic_json(path,obj):
    tmp=path.with_suffix(path.suffix+'.tmp'); tmp.write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding='utf-8'); os.replace(tmp,path)
def safe(root,rel):
    p=(root/rel).resolve()
    if not p.is_relative_to(root.resolve()): raise ValueError('Caminho fora da biblioteca')
    return p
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
        if Path(bpy.path.abspath(old)).is_file():
            try:
                if not img.has_data: _=img.pixels[0]
                if img.has_data and all(img.size): continue
            except Exception: pass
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

def inspect_png(a):
    path=safe(ACTIVE,a['png']); digest=sha(path)
    px=read_rgba(path)
    if px.shape!=(int(a['height']),int(a['width']),4): raise ValueError('Dimensoes PNG divergentes')
    s=pngstats(px); alpha=px[:,:,3]; visible=alpha>2
    # Indicadores de triagem, nao provas de defeito artistico.
    rgb=px[:,:,:3]; partial=(alpha>2)&(alpha<253)
    dark=(rgb.max(axis=2)<45)&partial
    gray=((rgb.max(axis=2).astype(int)-rgb.min(axis=2).astype(int))<12)&partial
    magenta=(rgb[:,:,0]>150)&(rgb[:,:,2]>150)&(rgb[:,:,1]<60)&(alpha>127)
    s.update(dark_partial_pct=round(100*float(dark.sum())/max(1,int(partial.sum())),2),gray_partial_pct=round(100*float(gray.sum())/max(1,int(partial.sum())),2),magenta_pct=round(100*float(magenta.sum())/max(1,int(visible.sum())),2))
    # Longas linhas de alpha parcial nas bordas: possivel recorte reto, nao conclusivo.
    mask=partial.copy(); threshold=max(12,int(min(alpha.shape)*.08))
    def long_run(m):
        return any(np.diff(np.flatnonzero(np.diff(np.r_[False,row,False])))[::2].max(initial=0)>=threshold for row in m)
    s['straight_partial_run']=bool(long_run(mask) or long_run(mask.T))
    return digest,s

def load_asset(a):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    src=safe(ROOT,a['source']); assert src.is_file()
    if sha(src).lower()!=a['sha256'].lower(): raise ValueError('Hash FBX divergente')
    used=a.get('sourceUsed','fbx'); actual=src
    if used=='blend_alternative':
        choices=[f['path'] for f in a.get('formats',[]) if f['format'].lower()=='.blend']
        if len(choices)!=1: raise ValueError('Blend alternativo ambiguo')
        actual=safe(ROOT,choices[0])
    elif used!='fbx': actual=safe(ROOT,used)
    if not actual.is_file(): raise ValueError('Fonte de exportacao ausente')
    ext=actual.suffix.lower()
    if ext=='.fbx': bpy.ops.import_scene.fbx(filepath=str(actual))
    elif ext in {'.glb','.gltf'}: bpy.ops.import_scene.gltf(filepath=str(actual))
    elif ext=='.blend':
        with bpy.data.libraries.load(str(actual),link=False) as (src_data,dst_data): dst_data.objects=list(src_data.objects)
        for obj in dst_data.objects:
            if obj is not None and obj.name not in scene.objects: scene.collection.objects.link(obj)
    else: raise ValueError('Formato nao suportado: '+ext)
    repairs,missing=repair_textures(actual)
    imported=list(scene.objects); meshes=[o for o in imported if o.type=='MESH' and len(o.data.vertices)]
    if not meshes: raise ValueError('Sem malhas')
    return scene,imported,meshes,actual,repairs,missing

def process(a):
    r={'id':a['id'],'name':a['name'],'category':a['category'],'pack':a.get('pack'),'licenseStatus':a.get('licenseStatus')}
    try:
        digest,s=inspect_png(a); r.update(activeSha256=digest,pngStats=s)
        if a['id'] in APPROVED:
            r['status']='preserved_approved' if digest.lower()==a['pngSha256'].lower() else 'manual_review'; r['reason']='Piloto protegido; nenhuma alteracao'; return r
        if digest.lower()!=a['pngSha256'].lower(): r['status']='manual_review'; r['reason']='Hash ativo difere do manifesto'; return r
        scene,imported,meshes,actual,repairs,missing=load_asset(a)
        r.update(source=str(actual.relative_to(ROOT)),sourceSha256=sha(actual),repairs=repairs,missing=missing,materials=[])
        mats={slot.material for o in meshes for slot in o.material_slots if slot.material}; changes=[]; manual=[]
        for m in sorted(mats,key=lambda m:m.name):
            if not m.node_tree: continue
            for n in m.node_tree.nodes:
                if n.type!='BSDF_PRINCIPLED': continue
                alpha=n.inputs.get('Alpha'); base=n.inputs.get('Base Color')
                if not alpha: continue
                q={'material':m.name,'node':n.name,'status':'no_direct_alpha_link'}
                if alpha.links:
                    l=alpha.links[0]; t=l.from_node; b=base.links[0].from_node if base and base.links else None
                    q.update(socket=l.from_socket.identifier,source_type=t.type,status='manual_review')
                    if t.type=='TEX_IMAGE' and t.image and not missing:
                        q['image']=t.image.name; q['alpha_stats']=stats(t.image); q['same_base_image']=bool(b and b.type=='TEX_IMAGE' and same_image(t.image,b.image))
                        st=q['alpha_stats']
                        if l.from_socket.identifier=='Alpha': q['status']='already_alpha'
                        elif l.from_socket.identifier=='Color' and q['same_base_image'] and st and st['transparent']>.01 and st['opaque']>.01 and st['partial']<.10:
                            q['status']='candidate_review'; changes.append((m,n,t))
                    if q['status']=='manual_review': manual.append(q)
                elif alpha.default_value<.99: q['status']='manual_review'; manual.append(q)
                r['materials'].append(q)
        if missing: r['status']='missing_textures'; return r
        if not mats or manual or a.get('materialOverride') or a.get('recoveryMode') or not r['materials']:
            r['status']='manual_review'; r['reason']='Material complexo ou recuperacao especial'; return r
        flags=[]
        if s['toca_borda']: flags.append('edge')
        if (s['interior_parcial_pct'] or 0)>10: flags.append('partial_alpha')
        if s['dark_partial_pct']>20 or s['gray_partial_pct']>40: flags.append('halo_suspect')
        if s['straight_partial_run']: flags.append('straight_edge_suspect')
        if s['magenta_pct']>1: flags.append('magenta_suspect')
        r['flags']=flags
        if not changes:
            r['status']='manual_review' if flags else 'no_candidate'; return r
        for m,n,t in changes: m.node_tree.links.new(t.outputs['Alpha'],n.inputs['Alpha'])
        result=render_asset(a,scene,imported,meshes,[m.name for m,n,t in changes]); r['materialDiagnostics']=r['materials']; r.update(result)
        return r
    except Exception as e:
        r.update(status='error',error=str(e)); traceback.print_exc(); return r

def render_asset(a,scene,imported,meshes,changed):
    ref=a; name=a['name']
    lo,hi=bounds(meshes); original=hi-lo; scale=float(ref['scaleFactor']); pivot=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z))
    if max(abs(original[i]-ref['originalDimensions'][i]) for i in range(3))>0.001: raise ValueError('Dimensoes de origem divergentes')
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
    oldpath=ACTIVE/ref['png']; old=read_rgba(oldpath); assert old.shape==(h,w,4)
    raw=OUT/'temporarios'/(a['id']+'_2x.png'); raw.parent.mkdir(exist_ok=True); scene.render.resolution_percentage=200; scene.render.filepath=str(raw); bpy.ops.render.render(write_still=True)
    p=read_rgba(raw); assert p.shape==(h*2,w*2,4); final=downsample(p); before=pngstats(old); after=pngstats(final)
    if after['toca_borda']: raise ValueError('Sprite toca borda')
    if before['interior_parcial_pct'] is None or after['interior_parcial_pct'] is None or after['interior_parcial_pct']>=before['interior_parcial_pct']: raise ValueError('Sem melhora mensuravel; revisar manualmente')
    if not .5 <= after['pixels_visiveis']/before['pixels_visiveis'] <= 1.5: raise ValueError('Mudanca grande de silhueta; revisar manualmente')
    folder=OUT/'candidatos'/a['category']; folder.mkdir(parents=True,exist_ok=True); dest=folder/(a['id']+'.png'); write_rgba(dest,final); assert np.array_equal(read_rgba(dest),final)
    raw.unlink(); return {'id':a['id'],'name':name,'status':'pending_visual_review','materials':changed,'anchor':anchor,'width':w,'height':h,'before':before,'after':after,'png':dest.relative_to(OUT).as_posix(),'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'activeBeforeSha256':hashlib.sha256(oldpath.read_bytes()).hexdigest()}

def report(out, assets):
    rows=[]
    for a in assets:
        f=out/'checkpoint'/(a['id']+'.json')
        if f.is_file(): rows.append(json.loads(f.read_text(encoding='utf-8')))
    summary=dict(Counter(r['status'] for r in rows)); dup={}
    for r in rows:
        if r.get('activeSha256'): dup.setdefault(r['activeSha256'],[]).append(r['id'])
    duplicates=[v for v in dup.values() if len(v)>1]
    atomic_json(out/'relatorio_integral.json',{'total':len(assets),'processed':len(rows),'summary':summary,'duplicate_png_groups':duplicates,'assets':rows})
    with (out/'resumo.csv').open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f,delimiter=';'); w.writerow(['id','name','category','status','before_partial','after_partial','flags','reason'])
        for r in rows: w.writerow([r['id'],r['name'],r['category'],r['status'],r.get('pngStats',{}).get('interior_parcial_pct'),r.get('after',{}).get('interior_parcial_pct'),','.join(r.get('flags',[])),r.get('error',r.get('reason',''))])
    # HTML local, sem dependencias externas. Mostra todos os candidatos e casos manuais.
    byid={a['id']:a for a in assets}; esc=html.escape
    parts=['<!doctype html><meta charset="utf-8"><title>Bloodvelt - Revisao ambiental</title><style>body{background:#242922;color:#e9e9df;font:15px Arial;margin:24px}article{display:inline-block;width:320px;vertical-align:top;margin:8px;padding:12px;background:#343b30}img{width:150px;height:150px;object-fit:contain;background:#738653}small{display:block;overflow-wrap:anywhere}</style><h1>Bloodvelt - Revisao ambiental</h1><p>'+esc(str(summary))+'</p>']
    for r in rows:
        if r['status'] not in {'pending_visual_review','manual_review','missing_textures','error'}: continue
        a=byid[r['id']]; old=safe(ACTIVE,a['png']); new=r.get('png'); parts.append('<article><b>'+esc(r['name'])+'</b><small>'+esc(r['id']+' | '+r['status'])+'</small><img loading="lazy" src="'+esc(old.as_uri(),quote=True)+'" alt="Ativo">'+('<img loading="lazy" src="'+esc(new,quote=True)+'" alt="Candidato">' if new else '')+'<small>'+esc(str(r.get('flags',[]))+' '+str(r.get('error',r.get('reason',''))))+'</small></article>')
    (out/'revisao.html').write_text('\n'.join(parts),encoding='utf-8')
    print('BV PROGRESSO',len(rows),'/',len(assets),summary,flush=True)

def worker(out, limit):
    global OUT
    OUT=out; assets=json.loads((out/'manifesto_entrada.json').read_text(encoding='utf-8-sig'))['assets']
    pending=[a for a in assets if not (out/'checkpoint'/(a['id']+'.json')).exists()][:limit]
    for a in pending:
        atomic_json(out/'em_execucao.json',{'id':a['id']}); r=process(a); atomic_json(out/'checkpoint'/(a['id']+'.json'),r); print('BV',a['name'],r['status'],flush=True)
        (out/'em_execucao.json').unlink(missing_ok=True)

def main():
    if ARGS and ARGS[0]=='--worker': worker(Path(ARGS[1]),int(ARGS[2])); return
    if '--resume' in ARGS:
        out=Path(ARGS[ARGS.index('--resume')+1]).resolve(); assert out.is_relative_to(HISTORY.resolve())
        if sha(MAN)!=sha(out/'manifesto_entrada.json'): raise RuntimeError('Manifesto ativo mudou; iniciar nova auditoria')
    else:
        out=HISTORY/('auditoria_integral_v2_'+datetime.now().strftime('%Y%m%d-%H%M%S-%f')); out.mkdir(parents=True,exist_ok=False); (out/'checkpoint').mkdir(); shutil.copy2(MAN,out/'manifesto_entrada.json'); shutil.copy2(__file__,out/'script_executado.py')
    assets=json.loads((out/'manifesto_entrada.json').read_text(encoding='utf-8-sig'))['assets']; assert len(assets)==len({a['id'] for a in assets})==1348
    assert all(a['id'].startswith('bva-') and all(c.isalnum() or c=='-' for c in a['id']) for a in assets)
    print('DESTINO:',out,flush=True)
    (HISTORY/'auditoria_integral_atual.txt').write_text(str(out),encoding='utf-8')
    # Lock exclusivo: evita dois supervisores no mesmo checkpoint.
    lock=out/'execucao.lock'; fd=os.open(lock,os.O_CREAT|os.O_EXCL|os.O_WRONLY); os.write(fd,str(os.getpid()).encode()); os.close(fd)
    try:
        atomic_json(out/('configuracao_'+datetime.now().strftime('%Y%m%d-%H%M%S-%f')+'.json'),{'batch_size':32,'approved_ids':sorted(APPROVED),'command':sys.argv,'publication':False})
        while True:
            pending=[a for a in assets if not (out/'checkpoint'/(a['id']+'.json')).exists()]
            if not pending: break
            marker=out/'em_execucao.json'; marker.unlink(missing_ok=True)
            cmd=[bpy.app.binary_path,'--background','--factory-startup','--python-exit-code','1','--python',str(out/'script_executado.py'),'--','--worker',str(out),'32']
            # Worker snapshot must retain canonical LAB paths via environment.
            env=dict(os.environ,BV_AUTOMATION_DIR=str(HERE)); rc=subprocess.call(cmd,env=env)
            if rc:
                if not marker.exists(): raise RuntimeError('Worker falhou antes de identificar recurso: '+str(rc))
                id_=json.loads(marker.read_text())['id']; a=next(a for a in assets if a['id']==id_); f=out/'checkpoint'/(id_+'.json')
                if not f.exists(): atomic_json(f,{'id':id_,'name':a['name'],'category':a['category'],'status':'error','error':'Worker interrompido, codigo '+str(rc)})
                marker.unlink(missing_ok=True)
            elif len(list((out/'checkpoint').glob('*.json'))) <= len(assets)-len(pending): raise RuntimeError('Worker nao avancou')
            report(out,assets)
        report(out,assets); print('AUDITORIA INTEGRAL CONCLUIDA | SEM PUBLICACAO',flush=True)
    finally: lock.unlink(missing_ok=True)
if __name__=='__main__': main()

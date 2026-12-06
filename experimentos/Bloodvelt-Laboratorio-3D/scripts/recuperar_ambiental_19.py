# Bloodvelt - piloto ambiental independente. Execute apenas em Blender background.
import bpy, json, math, hashlib, traceback, sys, shutil, argparse
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from datetime import datetime

if not bpy.app.background:
    raise RuntimeError("Execute em processo Blender separado, com --background")
LAB = Path(__file__).resolve().parent.parent
ROOT = LAB / "Biblioteca-Ambiental"
OUT = LAB / "sprites" / "ambiental_v1" / "producao_v1"
OUT.mkdir(parents=True, exist_ok=True)
PPU = 120
args = argparse.ArgumentParser()
args.add_argument("--limit", type=int, default=0, help="Limite de recursos novos nesta execucao; 0 = todos")
args.add_argument("--retry-failed", action="store_true")
args.add_argument("--allow-opaque-review", action="store_true", help="Ultimo recurso: remover conexoes de alpha; exige revisao visual")
opt = args.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
source_manifest = json.loads((LAB/"projetos"/"manifesto-biblioteca-ambiental-v1.json").read_text(encoding="utf-8-sig"))
categories = {"vegetacao_arvores":"arvores", "vegetacao_baixa":"vegetacao", "rochas":"rochas",
    "estruturas":"construcoes","nao_classificado":"nao_classificados","agricultura":"agricultura",
    "objetos":"objetos","terreno":"terrenos","profissoes":"profissoes","madeira":"madeiras",
    "fungos":"fungos","revisao_especial":"especiais"}
PILOT = []
for item in source_manifest["assets"]:
    a = dict(item)
    a["originalCategory"] = a["category"]
    a["category"] = categories.get(a["category"],"nao_classificados")
    name = a["name"].lower()
    if "roof" in name or "telhado" in name: a["category"]="construcoes"
    if "ruin" in name: a["category"]="ruinas"
    if "woodlog" in name or "fallenlog" in name or "fallen_log" in name: a["category"]="madeiras"
    PILOT.append(a)
assert len(PILOT)==source_manifest["totalModels"] and len({a["id"] for a in PILOT})==len(PILOT)
manifest_hash=hashlib.sha256((LAB/"projetos"/"manifesto-biblioteca-ambiental-v1.json").read_bytes()).hexdigest()
report_path=OUT/"manifest.json"
report = {"schemaVersion":1,"status":"production_v1","sourceManifestSha256":manifest_hash,
    "pixelsPerUnit":PPU,"elevation":25,"azimuth":0,"assets":[],"failures":[],"totalModels":len(PILOT)}
if not report_path.is_file():
    raise RuntimeError("Manifesto de producao ausente; nenhuma renderizacao iniciada")
report=json.loads(report_path.read_text(encoding="utf-8"))
if report.get("sourceManifestSha256")!=manifest_hash:
    raise RuntimeError("Manifesto original mudou")
TARGETS=set(['bva-03-2294821835b82679b174', 'bva-03-46a1f0ab00e76400db2e', 'bva-03-bd0f979730698f3da643', 'bva-03-f8dbf18bd9fca2ac4825', 'bva-03-dcaac20bceb93bd37eec', 'bva-10-bc9bcd33dd08e72df4b3', 'bva-10-e4ea9aaca71a97ac595a', 'bva-10-8194103d129310b3a9d0', 'bva-10-bf0a8c9fc325f63983da', 'bva-11-a0ba760089bf23a6adfd', 'bva-11-35096e3a178f1171d9f1', 'bva-11-8f1b51afe4cc689ee4ec', 'bva-11-a9d31817be08948f2bfc', 'bva-11-c69021bb132669857b28', 'bva-11-5806fa64ce3cf5c55a24', 'bva-12-076f90c62c1a2d502bbf', 'bva-12-bcae184a1c13ecd049a1', 'bva-12-e2c10f60c4b0e4673deb', 'bva-12-2574ab24c677c2d379c4'])
known={r["id"] for r in report["assets"]}
failed_ids={r["id"] for r in report["failures"]}
if not failed_ids <= TARGETS or known & failed_ids or len(known)!=len(report["assets"]) or len(known|failed_ids)!=len(PILOT):
    raise RuntimeError("Estado de producao inesperado; nenhuma renderizacao iniciada")
for r in report["assets"]:
    p=(OUT/r["png"]).resolve()
    if not p.is_relative_to(OUT.resolve()) or not p.is_file() or hashlib.sha256(p.read_bytes()).hexdigest()!=r.get("pngSha256"):
        raise RuntimeError("PNG existente ausente ou alterado: "+str(p))
print("PREFLIGHT OK",len(known),"preservados",len(failed_ids),"a recuperar",flush=True)
def save_report():
    tmp=OUT/"manifest.tmp"
    tmp.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
    tmp.replace(OUT/"manifest.json")
def bounds(meshes, evaluated=False):
    bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get()
    objects=[o.evaluated_get(dg) for o in meshes] if evaluated else meshes
    pts=[o.matrix_world @ Vector(c) for o in objects for c in o.bound_box]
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

def render(a, alternative=None, mode="baseline"):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    src=(ROOT / a["source"]).resolve()
    if not src.is_relative_to(ROOT.resolve()) or not src.is_file():
        raise ValueError("FBX ausente ou caminho invalido: "+str(src))
    if hashlib.sha256(src.read_bytes()).hexdigest().lower()!=a["sha256"].lower():
        raise ValueError("SHA256 diferente do manifesto")
    if alternative:
        alt=(ROOT/alternative).resolve()
        if not alt.is_relative_to(ROOT.resolve()) or not alt.is_file(): raise ValueError("Fonte alternativa ausente")
        if alt.suffix.lower()==".blend":
            with bpy.data.libraries.load(str(alt), link=False) as (data_from,data_to):
                data_to.objects=list(data_from.objects)
            for obj in data_to.objects:
                if obj is not None and obj.name not in scene.objects: scene.collection.objects.link(obj)
        elif alt.suffix.lower() in {".gltf",".glb"}:
            bpy.ops.import_scene.gltf(filepath=str(alt))
        else: raise ValueError("Formato alternativo invalido")
        print("FONTE ALTERNATIVA",str(alt),flush=True)
    else:
        bpy.ops.import_scene.fbx(filepath=str(src))
    repairs, missing=repair_textures(src)
    if missing:
        print("TEXTURAS PENDENTES",json.dumps(missing,ensure_ascii=False),flush=True)
        raise ValueError("Texturas pendentes: "+str(len(missing)))
    imported=list(scene.objects)
    meshes=[o for o in imported if o.type=="MESH" and len(o.data.vertices)]
    if not meshes: raise ValueError("Sem malhas")
    for o in imported:
        if o.type in {"CAMERA","LIGHT"}: o.hide_render=True
    if mode!="baseline":
        # Use a single, explicit frame and enable imported mesh visibility.
        scene.frame_set(1)
        for o in imported:
            if o.type not in {"CAMERA","LIGHT"}:
                o.hide_render=False
                o.hide_viewport=False
                o.hide_set(False)
        bpy.context.view_layer.update()
        if mode=="opaque_review":
            for mat in {slot.material for o in meshes for slot in o.material_slots if slot.material}:
                if mat.use_nodes and mat.node_tree:
                    for node in mat.node_tree.nodes:
                        if node.type=="BSDF_PRINCIPLED":
                            alpha_input=node.inputs.get("Alpha")
                            if alpha_input:
                                for link in list(alpha_input.links): mat.node_tree.links.remove(link)
                                alpha_input.default_value=1.0
    lo,hi=bounds(meshes,mode!="baseline")
    original=hi-lo
    if max(original)<1e-6: raise ValueError("Dimensao nula")
    # Escalas provisórias por categoria; preserva proporções e tamanho relativo quando plausível.
    category=a["category"]; name=a["name"].lower()
    ranges={"arvores":(2.0,7.0),"vegetacao":(.15,1.4),"rochas":(.15,3.5),
        "madeiras":(.3,2.0),"construcoes":(.25,9.0),"ruinas":(.3,9.0),
        "agricultura":(.1,2.0),"objetos":(.1,3.0),"profissoes":(.1,3.5),
        "fungos":(.1,.7),"especiais":(.1,5.0),"nao_classificados":(.1,5.0)}
    flat=category=="terrenos" or original.z < max(original.x,original.y)*.08
    dimension=max(original.x,original.y) if flat else original.z
    if dimension<1e-6: raise ValueError("Dimensao de referencia nula")
    low,high=(1.,4.) if category=="terrenos" else ranges.get(category,(.1,5.))
    if "pebble" in name: low,high=.1,.35
    if "grass" in name and category=="vegetacao": low,high=.15,.5
    target=max(low,min(high,dimension))
    scale=target/dimension
    # Evita cortes em objetos muito largos sem alterar a proporção.
    scale=min(scale, 9.5/max(original))
    a=dict(a,targetHeight=float(original.z*scale),scaleStatus="provisional_category")
    pivot=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z))
    parent=bpy.data.objects.new("BV_Pivot",None); scene.collection.objects.link(parent)
    for o in imported:
        if o.parent is None:
            mat=o.matrix_world.copy(); o.parent=parent; o.matrix_world=mat
    parent.scale=(scale,)*3; parent.location=-pivot*scale
    lo,hi=bounds(meshes,mode!="baseline")
    target=(lo+hi)/2
    camdata=bpy.data.cameras.new("BV_Camera"); cam=bpy.data.objects.new("BV_Camera",camdata)
    scene.collection.objects.link(cam); scene.camera=cam; camdata.type="ORTHO"
    theta=math.radians(25); dist=max(10,(hi-lo).length*3)
    cam.location=target+Vector((0,-math.cos(theta),math.sin(theta)))*dist
    cam.rotation_euler=(target-cam.location).to_track_quat("-Z","Y").to_euler()
    camdata.clip_end=dist*4
    camdata.clip_start=.001
    bpy.context.view_layer.update()
    inv=cam.matrix_world.inverted()
    dg=bpy.context.evaluated_depsgraph_get()
    framed=[o.evaluated_get(dg) for o in meshes] if mode!="baseline" else meshes
    corners=[inv @ (o.matrix_world @ Vector(c)) for o in framed for c in o.bound_box]
    # Square canvas, same density for all models. Padding at least 24 pixels.
    extent=max(max(abs(p.x),abs(p.y)) for p in corners)*2
    side=max(64, math.ceil((extent*PPU+48)/16)*16)
    if side>2048: raise ValueError("Sprite acima de 2048 px; revisar escala")
    camdata.ortho_scale=side/PPU
    scene.render.engine="CYCLES" if mode=="cycles" else "BLENDER_EEVEE"
    if mode=="cycles":
        scene.cycles.device="CPU"
        scene.cycles.samples=16
    scene.render.resolution_x=side; scene.render.resolution_y=side; scene.render.resolution_percentage=100
    scene.render.film_transparent=True
    scene.render.image_settings.file_format="PNG"; scene.render.image_settings.color_mode="RGBA"
    scene.render.image_settings.color_depth="8"
    scene.view_settings.view_transform="Standard"
    world=bpy.data.worlds.new("BV_World"); scene.world=world; world.use_nodes=True
    world.node_tree.nodes["Background"].inputs[0].default_value=(.65,.65,.65,1)
    world.node_tree.nodes["Background"].inputs[1].default_value=.45
    s=max(1,(hi-lo).length)
    light(scene,"Key",target+Vector((-3,-4,6))*s,350*s*s,4*s,target)
    light(scene,"Fill",target+Vector((4,-1,3))*s,140*s*s,5*s,target)
    light(scene,"Rim",target+Vector((1,4,5))*s,200*s*s,4*s,target)
    folder=OUT/a["category"]; folder.mkdir(parents=True,exist_ok=True)
    dest=folder/(a["id"]+".png")
    scene.render.filepath=str(dest)
    bpy.ops.render.render(write_still=True)
    if not dest.is_file(): raise ValueError("PNG nao gravado")
    image=bpy.data.images.load(str(dest),check_existing=False)
    if tuple(image.size)!=(side,side): raise ValueError("Dimensoes incorretas")
    # Verify real transparent and nontransparent pixels.
    import numpy as np
    rgba=np.empty(side*side*4,dtype=np.float32); image.pixels.foreach_get(rgba)
    alpha=rgba[3::4].reshape(side,side)
    ys,xs=np.where(alpha>.01)
    if not len(xs):
        raise ValueError("Alpha vazio")
    if not np.any(alpha<.01): raise ValueError("Alpha opaco")
    edge=bool(alpha[0,:].max()>.01 or alpha[-1,:].max()>.01 or alpha[:,0].max()>.01 or alpha[:,-1].max()>.01)
    if edge: raise ValueError("Sprite toca borda")
    pixels=rgba.reshape(-1,4)
    visible=pixels[:,3]>.5
    rgb=pixels[visible,:3]
    magenta=float(np.mean((rgb[:,0]>.5)&(rgb[:,2]>.5)&(rgb[:,1]<.15))) if len(rgb) else 0
    if magenta>.15: raise ValueError("Magenta suspeito: "+str(magenta))
    anchor=world_to_camera_view(scene,cam,Vector((0,0,0)))
    result=dict(a, png=dest.relative_to(OUT).as_posix(),width=side,height=side,
        anchor={"x":round(anchor.x*side,3),"y":round((1-anchor.y)*side,3)},
        originalDimensions=list(original),worldDimensions=list(hi-lo),scaleFactor=scale,
        alphaBounds={"left":int(xs.min()),"top":int(side-1-ys.max()),"right":int(xs.max()),"bottom":int(side-1-ys.min())},
        missingTextures=missing, repairedTextures=repairs, sourceUsed=(str(alternative) if alternative else "fbx"), touchesEdge=edge,visualStatus="pending",collisionStatus="pending",recoveryMode=mode,materialOverride=(mode=="opaque_review"))
    bpy.data.images.remove(image)
    return result
done={r["id"] for r in report["assets"]}
failed={r["id"] for r in report["failures"]}
attempts=0
for i,a in enumerate(PILOT,1):
    if a["id"] in done or a["id"] not in failed or a["id"] not in TARGETS: continue
    if opt.limit and attempts>=opt.limit: break
    attempts+=1
    report["failures"]=[r for r in report["failures"] if r["id"]!=a["id"]]
    try:
        errors=[]
        alternatives=[f["path"] for f in a.get("formats",[]) if f["format"].lower() in {".blend",".gltf",".glb"}]
        alternatives.sort(key=lambda path: 0 if path.lower().endswith(".blend") else 1)
        r=None
        modes=["baseline","evaluated","cycles"]
        if opt.allow_opaque_review: modes.append("opaque_review")
        for mode in modes:
            for alternative in [None]+alternatives:
                try:
                    r=render(a,alternative,mode)
                    break
                except Exception as e:
                    errors.append({"source":alternative or a["source"],"mode":mode,"error":str(e)})
                    print("TENTATIVA FALHOU",a["name"],mode,str(e),flush=True)
            if r is not None: break
        if r is None: raise ValueError(json.dumps(errors,ensure_ascii=False))
        r["pngSha256"]=hashlib.sha256((OUT/r["png"]).read_bytes()).hexdigest()
        r["reviewRequired"]=True
        report["assets"].append(r); done.add(a["id"])
        print("BV AMBIENTAL",len(done),"/",len(PILOT),"OK",a["name"],flush=True)
    except Exception as e:
        report["failures"].append({"id":a["id"],"name":a["name"],"error":str(e)})
        traceback.print_exc()
        # Não deixe um PNG inválido disponível no catálogo de produção.
        bad=OUT/a["category"]/(a["id"]+".png")
        if bad.is_file():
            rejected=OUT/"rejeitados"/a["category"]; rejected.mkdir(parents=True,exist_ok=True)
            bad.replace(rejected/(bad.stem+"-retry-"+datetime.now().strftime("%Y%m%d-%H%M%S-%f")+bad.suffix))
    save_report()
pending=len(PILOT)-len(report["assets"])-len(report["failures"])
print("BV FINAL",len(report["assets"]),"/",len(PILOT),"FALHAS",len(report["failures"]),"PENDENTES",pending,"DESTINO",OUT,flush=True)
import struct
audit={"expected":len(PILOT),"registered":len(report["assets"]),"failures":len(report["failures"]),"issues":[]}
for item in report["assets"]:
    p=OUT/item["png"]
    try:
        raw=p.read_bytes()
        if hashlib.sha256(raw).hexdigest()!=item["pngSha256"]: raise ValueError("SHA256 divergente")
        if raw[:8]!=b"\\x89PNG\\r\\n\\x1a\\n" or raw[12:16]!=b"IHDR": raise ValueError("Cabecalho PNG invalido")
        w,h,depth,color=struct.unpack(">IIBB",raw[16:26])
        if (w,h)!=(item["width"],item["height"]) or color!=6 or depth!=8: raise ValueError("Dimensoes ou RGBA divergentes")
    except Exception as e:
        audit["issues"].append({"id":item["id"],"error":str(e)})
audit["valid"]=audit["registered"]-len(audit["issues"])
(OUT/"auditoria-recuperacao.json").write_text(json.dumps(audit,ensure_ascii=False,indent=2),encoding="utf-8")
print("AUDITORIA",audit["valid"],"VALIDOS",len(audit["issues"]),"PROBLEMAS",flush=True)
if report["failures"] or audit["issues"]: sys.exit(1)

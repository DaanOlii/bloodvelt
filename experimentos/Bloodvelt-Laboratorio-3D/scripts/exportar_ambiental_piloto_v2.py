# Bloodvelt - piloto ambiental independente. Execute apenas em Blender background.
import bpy, json, math, hashlib, traceback, sys
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from datetime import datetime

if not bpy.app.background:
    raise RuntimeError("Execute em processo Blender separado, com --background")
LAB = Path(__file__).resolve().parent.parent
ROOT = LAB / "Biblioteca-Ambiental"
OUT = LAB / "sprites" / "ambiental_v1" / ("piloto_v2_" + datetime.now().strftime("%Y%m%d-%H%M%S-%f"))
OUT.mkdir(parents=True, exist_ok=False)
PILOT = json.loads(Path(__file__).with_name("lote_ambiental_piloto.json").read_text(encoding="utf-8"))
PPU = 120
report = {"schemaVersion":1,"status":"pilot_v2","pixelsPerUnit":PPU,"elevation":25,"azimuth":0,"assets":[],"failures":[]}
def save_report():
    tmp=OUT/"manifest.tmp"
    tmp.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
    tmp.replace(OUT/"manifest.json")
def bounds(meshes):
    bpy.context.view_layer.update()
    pts=[o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
    return Vector(tuple(min(p[i] for p in pts) for i in range(3))), Vector(tuple(max(p[i] for p in pts) for i in range(3)))
def light(scene,name,location,energy,size,target):
    d=bpy.data.lights.new(name,"AREA"); d.energy=energy; d.shape="DISK"; d.size=size
    o=bpy.data.objects.new(name,d); scene.collection.objects.link(o)
    o.location=location; o.rotation_euler=(target-o.location).to_track_quat("-Z","Y").to_euler()
def repair_textures(src):
    pack=ROOT / src.relative_to(ROOT).parts[0] / src.relative_to(ROOT).parts[1]
    index={}
    for f in pack.rglob("*"):
        if f.is_file() and f.suffix.lower() in {".png",".jpg",".jpeg",".tga",".bmp",".exr",".tif",".tiff",".webp",".dds"}:
            index.setdefault(f.name.casefold(),[]).append(f)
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

def render(a, alternative=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    src=(ROOT / a["source"]).resolve()
    if not src.is_relative_to(ROOT.resolve()) or not src.is_file():
        raise ValueError("FBX ausente ou caminho invalido: "+str(src))
    if hashlib.sha256(src.read_bytes()).hexdigest().lower()!=a["sha256"].lower():
        raise ValueError("SHA256 diferente do manifesto")
    if alternative:
        alt=src.parent.parent / "Blends" / (src.stem+".blend")
        if not alt.is_file(): raise ValueError("Blend alternativo ausente")
        with bpy.data.libraries.load(str(alt), link=False) as (data_from,data_to):
            data_to.objects=list(data_from.objects)
        for obj in data_to.objects:
            if obj is not None: scene.collection.objects.link(obj)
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
    lo,hi=bounds(meshes)
    original=hi-lo
    if original.z<1e-6: raise ValueError("Altura nula")
    scale=a["targetHeight"]/original.z
    pivot=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z))
    parent=bpy.data.objects.new("BV_Pivot",None); scene.collection.objects.link(parent)
    for o in imported:
        if o.parent is None:
            mat=o.matrix_world.copy(); o.parent=parent; o.matrix_world=mat
    parent.scale=(scale,)*3; parent.location=-pivot*scale
    lo,hi=bounds(meshes)
    target=(lo+hi)/2
    camdata=bpy.data.cameras.new("BV_Camera"); cam=bpy.data.objects.new("BV_Camera",camdata)
    scene.collection.objects.link(cam); scene.camera=cam; camdata.type="ORTHO"
    theta=math.radians(25); dist=max(10,(hi-lo).length*3)
    cam.location=target+Vector((0,-math.cos(theta),math.sin(theta)))*dist
    cam.rotation_euler=(target-cam.location).to_track_quat("-Z","Y").to_euler()
    camdata.clip_end=dist*4
    bpy.context.view_layer.update()
    inv=cam.matrix_world.inverted()
    corners=[inv @ (o.matrix_world @ Vector(c)) for o in meshes for c in o.bound_box]
    # Square canvas, same density for all models. Padding at least 24 pixels.
    extent=max(max(abs(p.x),abs(p.y)) for p in corners)*2
    side=max(64, math.ceil((extent*PPU+48)/16)*16)
    if side>2048: raise ValueError("Sprite acima de 2048 px; revisar escala")
    camdata.ortho_scale=side/PPU
    scene.render.engine="BLENDER_EEVEE"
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
    folder=OUT/a["category"]; folder.mkdir(exist_ok=True)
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
        missingTextures=missing, repairedTextures=repairs, sourceUsed=("blend_alternative" if alternative else "fbx"), touchesEdge=edge,visualStatus="pending",collisionStatus="pending")
    bpy.data.images.remove(image)
    return result
for i,a in enumerate(PILOT,1):
    try:
        try:
            r=render(a)
        except Exception as first:
            if a["name"]!="WoodLog": raise
            print("WOODLOG FBX FALHOU",str(first),flush=True)
            r=render(a,alternative=True)
        report["assets"].append(r)
        print("BV AMBIENTAL",i,"/",len(PILOT),"OK",a["name"],"review",bool(r["missingTextures"] or r["touchesEdge"]),flush=True)
    except Exception as e:
        report["failures"].append({"id":a["id"],"name":a["name"],"error":str(e)})
        traceback.print_exc()
    save_report()
print("BV FINAL",len(report["assets"]),"/",len(PILOT),"FALHAS",len(report["failures"]), "DESTINO",OUT,flush=True)
if report["failures"]: sys.exit(1)

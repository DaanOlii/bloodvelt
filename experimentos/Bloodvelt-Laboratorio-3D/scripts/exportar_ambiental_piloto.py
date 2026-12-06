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
OUT = LAB / "sprites" / "ambiental_v1" / ("piloto_" + datetime.now().strftime("%Y%m%d-%H%M%S-%f"))
OUT.mkdir(parents=True, exist_ok=False)
PILOT = json.loads(Path(__file__).with_name("lote_ambiental_piloto.json").read_text(encoding="utf-8"))
PPU = 120
report = {"schemaVersion":1,"status":"pilot","pixelsPerUnit":PPU,"elevation":25,"azimuth":0,"assets":[],"failures":[]}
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
def render(a):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    src=(ROOT / a["source"]).resolve()
    if not src.is_relative_to(ROOT.resolve()) or not src.is_file():
        raise ValueError("FBX ausente ou caminho invalido: "+str(src))
    if hashlib.sha256(src.read_bytes()).hexdigest().lower()!=a["sha256"].lower():
        raise ValueError("SHA256 diferente do manifesto")
    bpy.ops.import_scene.fbx(filepath=str(src))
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
    missing=[]
    for img in bpy.data.images:
        if img.source=="FILE" and not img.packed_file:
            path=Path(bpy.path.abspath(img.filepath))
            if not path.is_file(): missing.append(img.filepath)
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
    if not len(xs) or not np.any(alpha<.01): raise ValueError("Alpha vazio ou opaco")
    edge=bool(alpha[0,:].max()>.01 or alpha[-1,:].max()>.01 or alpha[:,0].max()>.01 or alpha[:,-1].max()>.01)
    anchor=world_to_camera_view(scene,cam,Vector((0,0,0)))
    result=dict(a, png=dest.relative_to(OUT).as_posix(),width=side,height=side,
        anchor={"x":round(anchor.x*side,3),"y":round((1-anchor.y)*side,3)},
        originalDimensions=list(original),worldDimensions=list(hi-lo),scaleFactor=scale,
        alphaBounds={"left":int(xs.min()),"top":int(side-1-ys.max()),"right":int(xs.max()),"bottom":int(side-1-ys.min())},
        missingTextures=missing, touchesEdge=edge,visualStatus="pending",collisionStatus="pending")
    bpy.data.images.remove(image)
    return result
for i,a in enumerate(PILOT,1):
    try:
        r=render(a); report["assets"].append(r)
        print("BV AMBIENTAL",i,"/",len(PILOT),"OK",a["name"],"review",bool(r["missingTextures"] or r["touchesEdge"]),flush=True)
    except Exception as e:
        report["failures"].append({"id":a["id"],"name":a["name"],"error":str(e)})
        traceback.print_exc()
    save_report()
print("BV FINAL",len(report["assets"]),"/",len(PILOT),"FALHAS",len(report["failures"]), "DESTINO",OUT,flush=True)
if report["failures"]: sys.exit(1)

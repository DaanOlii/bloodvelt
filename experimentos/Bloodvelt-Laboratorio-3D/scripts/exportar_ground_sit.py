"""Bloodvelt: exportacao complementar incremental, densidade de pixels fixa V3. Executar no Blender."""
import bpy
import math
import json
from pathlib import Path
from array import array
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

# Piloto: 2 movimentos, 8 direcoes. Mude para True somente apos aprovar.
PENDENTES = ("Ground_Sit_Enter", "Ground_Sit_Exit",)
MAX_CELL = 512
FPS = 12
N = 256
ANCHOR_Y = 224
BASE_SCALE = 2.35
LAB = Path(r'E:\PROJETO\002 BloodVelt\experimentos\Bloodvelt-Laboratorio-3D')
OUT = LAB / 'sprites' / 'ranger_piloto_v3'
assert OUT.is_dir(), 'Pasta V3 aprovada nao encontrada'
assert (OUT/'manifest.json').is_file(), 'Manifesto V3 nao encontrado'
scene = bpy.context.scene
cam = scene.camera
assert cam and cam.data.type == 'ORTHO', 'Camera ortografica nao encontrada'
rigs = [bpy.data.objects[n] for n in ('Armature', 'Armature.001')]
actions = [bpy.data.actions[n] for n in PENDENTES]
# Frente do modelo = -Y. O nome indica a direcao na tela do jogo.
dirs = [('south',0),('southwest',45),('west',90),('northwest',135),('north',180),('northeast',225),('east',270),('southeast',315)]
# A camera olha para um ponto fixo; a origem no chao e a ancora.
center = Vector((0,0,1))
old = (cam.location.copy(),cam.rotation_euler.copy(),cam.data.shift_x,cam.data.shift_y,scene.frame_current,scene.frame_start,scene.frame_end,scene.render.filepath,cam.data.ortho_scale)
old_render = (scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage, scene.render.film_transparent, scene.render.image_settings.file_format, scene.render.image_settings.color_mode)
old_actions = [(r.animation_data.action, r.animation_data.action_slot) for r in rigs]
scene.render.resolution_x = scene.render.resolution_y = N
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
manifest = json.loads((OUT/'manifest.json').read_text(encoding='utf-8'))
assert manifest['cellWidth']==256 and manifest['cellHeight']==256 and abs(manifest['originY']-224/256)<1e-6
assert abs(manifest['orthoScale']-BASE_SCALE)<1e-5
assert all(bpy.data.actions.get(n) for n in PENDENTES), 'Animacoes ausentes'
entries = {e['name']:e for e in manifest['animations']}
for name in ('Idle_Loop','Walk_Loop'):
    assert name in entries and len(entries[name]['directions'])==8, 'Piloto incompleto'
    for d in entries[name]['directions'].values():
        assert not d['edgeFrames'] and (OUT/d['file']).is_file(), 'Piloto invalido'
manifest.setdefault('pendingReview', {})
# Preserve every other animation; refuse to run on an incomplete prior export.
other = [e for e in manifest['animations'] if not e['name'].startswith('Ground_Sit_')]
assert len(other) == 43 and len({e['name'] for e in other}) == 43, 'Esperadas 43 animacoes anteriores'
for e in other:
    assert set(e['directions']) == {d for d,_ in dirs}, 'Direcoes incompletas: '+e['name']
    assert all(not v['edgeFrames'] and (OUT/v['file']).is_file() for v in e['directions'].values()), 'Folha anterior ausente ou invalida: '+e['name']
print('PRESERVADAS: 344 folhas anteriores', flush=True)
print('PENDENCIA ANTERIOR:', manifest['pendingReview'].get('Ground_Sit_Loop'), flush=True)

def checkpoint():
    tmp=OUT/'manifest.tmp'
    tmp.write_text(json.dumps(manifest,indent=2),encoding='utf-8')
    tmp.replace(OUT/'manifest.json')


def set_action(a):
    for r in rigs:
        ad = r.animation_data_create()
        ad.action = a
        slots = ad.action_suitable_slots
        if not slots: raise RuntimeError('Sem slot: '+a.name)
        ad.action_slot = slots[0]
        ad.use_nla = False
        r.data.pose_position = 'POSE'

def point_camera(angle):
    t = math.radians(angle)
    cam.location = center + Vector((6*math.sin(t),-6*math.cos(t),6*math.tan(math.radians(25))))
    cam.rotation_euler = (center-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.shift_x = cam.data.shift_y = 0
    bpy.context.view_layer.update()
    p = world_to_camera_view(scene,cam,Vector((0,0,0)))
    cam.data.shift_x = p.x - .5
    cam.data.shift_y = p.y - (1-ANCHOR_Y/N)
    bpy.context.view_layer.update()

def sample_frames(a):
    start,end = map(float,a.frame_range)
    loop = a.name.endswith('_Loop')
    fps_src = scene.render.fps / scene.render.fps_base
    count = max(1, math.ceil((end-start)*FPS/fps_src)+(0 if loop else 1))
    return [start+(end-start)*i/max(1,count if loop else count-1) for i in range(count)]

def fits(a):
    # Keep the approved pixel scale and anchor. Defer oversized motions.
    cam.data.ortho_scale=BASE_SCALE
    meshes=[o for o in scene.objects if o.type=='MESH' and not o.hide_render
            and (o.name.startswith('Male_Ranger') or o.name in ('Bloodvelt_Head','Eyes','Eyebrows'))]
    assert meshes, 'Malhas nao encontradas'
    set_action(a)
    bounds=[float('inf'),float('inf'),-float('inf'),-float('inf')]
    for f in sample_frames(a):
        scene.frame_set(math.floor(f),subframe=f-math.floor(f))
        dg=bpy.context.evaluated_depsgraph_get()
        points=[]
        for o in meshes:
            eo=o.evaluated_get(dg); mesh=eo.to_mesh()
            try: points.extend(eo.matrix_world @ v.co for v in mesh.vertices)
            finally: eo.to_mesh_clear()
        for _,angle in dirs:
            point_camera(angle)
            inv=cam.matrix_world.inverted(); origin=inv @ Vector((0,0,0))
            for p in points:
                q=inv @ p-origin
                x=128+q.x*256/BASE_SCALE; y=224-q.y*256/BASE_SCALE
                bounds=[min(bounds[0],x),min(bounds[1],y),max(bounds[2],x),max(bounds[3],y)]
    return bounds

def choose_cell(limits):
    # Symmetric padding retains the world origin and pixels per world unit.
    # Four pixels of safety on all sides, rounded to 32-pixel increments.
    if not all(math.isfinite(v) for v in limits):
        raise RuntimeError('Limites geometricos invalidos')
    pad=max(0,4-limits[0],4-limits[1],limits[2]-252,limits[3]-252)
    return max(256,32*math.ceil((256+2*pad)/32))

def export():
    global N, ANCHOR_Y
    fps_src = scene.render.fps / scene.render.fps_base
    temp = OUT / '_frame.png'
    for a in actions:
        if a.name in ('Idle_Loop','Walk_Loop'):
            print('PRESERVADO:',a.name,flush=True); continue
        existing=entries.get(a.name)
        if existing and all(d in existing['directions'] and (OUT/existing['directions'][d]['file']).is_file() and not existing['directions'][d]['edgeFrames'] for d,_ in dirs):
            manifest['pendingReview'].pop(a.name,None); checkpoint()
            print('JA EXPORTADO:',a.name,flush=True); continue
        N=256; ANCHOR_Y=224
        scene.render.resolution_x=scene.render.resolution_y=N
        limits=fits(a)
        N=choose_cell(limits)
        if N>MAX_CELL:
            manifest['pendingReview'][a.name]={'reason':'cell exceeds safety cap','bounds':limits,'requiredCell':N}
            checkpoint(); print('PENDENTE LIMITE:',a.name,N,flush=True); continue
        ANCHOR_Y=224+(N-256)//2
        scene.render.resolution_x=scene.render.resolution_y=N
        cam.data.ortho_scale=BASE_SCALE*N/256
        print('ENQUADRAMENTO:',a.name,N,'ancora:',N//2,ANCHOR_Y,'escala:',cam.data.ortho_scale,flush=True)
        set_action(a)
        start,end = map(float,a.frame_range)
        loop = a.name.endswith('_Loop')
        count = max(1, math.ceil((end-start)*FPS/fps_src)+(0 if loop else 1))
        frames = [start+(end-start)*i/max(1,count if loop else count-1) for i in range(count)]
        # A folha anterior tinha largura limitada a 2048: 40 quadros de 512
        # exigiam 10 linhas (5120 px). Ampliar a largura, nao a celula.
        cols = min(8,4096//N,count); rows = math.ceil(count/cols)
        if existing and existing.get('directions'):
            cols, rows = existing['columns'], existing['rows']
        elif existing:
            # Entrada sem folhas pode ser recalculada com a nova grade.
            manifest['animations'].remove(existing)
            entries.pop(a.name, None)
            existing = None
        print('GRADE:',cols,'x',rows,'folha:',cols*N,'x',rows*N,'quadros:',count,flush=True)
        if rows*N>4096 or cols*N>4096 or cols*rows<count:
            manifest["pendingReview"][a.name]={"reason":"sheet exceeds 4096 pixels", "requiredHeight":rows*N}
            checkpoint(); continue
        entry = {'name':a.name,'fps':FPS,'frames':count,'columns':cols,'rows':rows,'loop':loop,'cellWidth':N,'cellHeight':N,'originX':0.5,'originY':ANCHOR_Y/N,'anchorX':N//2,'anchorY':ANCHOR_Y,'orthoScale':BASE_SCALE*N/256,'directions':{}}
        if existing:
            assert all(existing[k]==entry[k] for k in ('frames','columns','rows','fps','cellWidth','cellHeight','originX','originY')), 'Manifesto incompativel'
            entry=existing
        else:
            manifest['animations'].append(entry); entries[a.name]=entry
        for direction,angle in dirs:
            previous=entry['directions'].get(direction)
            if previous and not previous['edgeFrames'] and (OUT/previous['file']).is_file():
                print('PRESERVADO:',previous['file'],flush=True); continue
            point_camera(angle)
            w,h = cols*N,rows*N
            pixels = array('f',[0])*(w*h*4)
            clipped = []
            heights = []
            bounds = []
            for i,f in enumerate(frames):
                scene.frame_set(math.floor(f),subframe=f-math.floor(f))
                scene.render.filepath = str(temp)
                bpy.ops.render.render(write_still=True)
                img = bpy.data.images.load(str(temp),check_existing=False)
                try:
                    buf = array('f',[0])*(N*N*4)
                    img.pixels.foreach_get(buf)
                    # Medir a area visivel em coordenadas PNG (topo para baixo).
                    visible = [k for k in range(N*N) if buf[k*4+3] > .05]
                    if visible:
                        ys = [k//N for k in visible]
                        xs = [k%N for k in visible]
                        heights.append(max(ys)-min(ys)+1)
                        bounds.append([min(xs), N-1-max(ys), max(xs), N-1-min(ys)])
                    else:
                        heights.append(0)
                        bounds.append(None)
                    # PNG image pixels are bottom-up in Blender.
                    x=(i%cols)*N; y=h-(i//cols+1)*N
                    for j in range(N):
                        off=((y+j)*w+x)*4
                        pixels[off:off+N*4]=buf[j*N*4:(j+1)*N*4]
                    if any(buf[(j*N+k)*4+3]>.05 for j,k in [(0,k) for k in range(N)]+[(N-1,k) for k in range(N)]+[(j,0) for j in range(N)]+[(j,N-1) for j in range(N)]):
                        clipped.append(i)
                finally:
                    bpy.data.images.remove(img)
            filename=f'ranger_{a.name.lower()}_{direction}.png'
            assert not (OUT/filename).exists(), 'PNG existente sem registro valido: '+filename
            if clipped or min(heights)==0:
                manifest['pendingReview'][a.name]={'reason':'render edge or empty frame','direction':direction,'edgeFrames':clipped}
                checkpoint(); print('PENDENTE RENDER:',a.name,direction,flush=True); break
            sheet=bpy.data.images.new('BV_sheet',width=w,height=h,alpha=True,float_buffer=False)
            try:
                sheet.pixels.foreach_set(pixels)
                sheet.update()
                sheet.filepath_raw=str(OUT/('_partial_'+filename))
                sheet.file_format='PNG'
                sheet.save()
                (OUT/('_partial_'+filename)).replace(OUT/filename)
            finally:
                bpy.data.images.remove(sheet)
            entry['directions'][direction]={'file':filename,'edgeFrames':clipped,'minHeight':min(heights),'maxHeight':max(heights),'frameBounds':bounds}
            print('EXPORTADO:',filename,'quadros:',count,'bordas:',clipped,'altura:',min(heights),'-',max(heights),flush=True)
            checkpoint()
        if len(entry['directions'])==8 and all(not d['edgeFrames'] and (OUT/d['file']).is_file() for d in entry['directions'].values()):
            manifest['pendingReview'].pop(a.name,None)
            checkpoint()
    if temp.exists(): temp.unlink()

try:
    cam.data.ortho_scale=BASE_SCALE
    export()
finally:
    scene.render.resolution_x,scene.render.resolution_y,scene.render.resolution_percentage,scene.render.film_transparent,scene.render.image_settings.file_format,scene.render.image_settings.color_mode=old_render
    cam.location,cam.rotation_euler,cam.data.shift_x,cam.data.shift_y=old[:4]
    cam.data.ortho_scale=old[8]
    for r,(a,s) in zip(rigs,old_actions):
        r.animation_data.action=a
        if a and s: r.animation_data.action_slot=s
    scene.frame_start,scene.frame_end=old[5:7]
    scene.frame_set(old[4]); scene.render.filepath=old[7]
print('EXPORTACAO FINALIZADA:',OUT,flush=True)
print('Folhas registradas:',sum(len(e['directions']) for e in manifest['animations']),'de 368 previstas',flush=True)
print('PENDENCIAS:',list(manifest['pendingReview']),flush=True)

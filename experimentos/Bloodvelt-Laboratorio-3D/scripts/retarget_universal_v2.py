"""Bloodvelt — Retarget V2, piloto isolado. Executar apenas sobre o backup 01.
Não modifica o backup nem os arquivos do jogo. Não executar o retarget original.
"""
import bpy
import math
import json
import hashlib
import traceback
from pathlib import Path
from mathutils import Matrix

PILOTO = ('028548346482', '39ccd21d52c1', 'd05c240d3504')
TARGETS = ('Armature', 'Armature.001')
MAP = {'root':'B-root', 'pelvis':'B-hips', 'spine_01':'B-spine',
       'spine_03':'B-chest', 'neck_01':'B-neck', 'Head':'B-head'}
for side in ('l','r'):
    suf = '.' + side.upper()
    for a,b in [('clavicle','shoulder'),('upperarm','upperArm'),('lowerarm','forearm'),('hand','hand'),('thigh','thigh'),('calf','shin'),('foot','foot'),('ball','toe')]:
        MAP[a+'_'+side] = 'B-'+b+suf
    for finger in ('index','middle','ring','pinky','thumb'):
        prefix = finger+'Finger' if finger in ('index','middle','ring') else finger
        for i in range(1,4):
            MAP[f'{finger}_{i:02d}_{side}'] = f'B-{prefix}{i:02d}{suf}'

def retarget(src, dst, name, record):
    assert name not in bpy.data.actions, 'Colisao: '+name
    assert src.animation_data and src.animation_data.action, 'Origem sem action'
    missing = [(d,s) for d,s in MAP.items() if d not in dst.pose.bones or s not in src.pose.bones]
    assert not missing, f'Ossos ausentes: {missing}'
    scene = bpy.context.scene
    start,end = map(int,(math.floor(src.animation_data.action.frame_range[0]), math.ceil(src.animation_data.action.frame_range[1])))
    assert end >= start
    action = bpy.data.actions.new(name)
    assert action.name == name
    action.use_fake_user = True
    action['bv_sha256'] = record['id']
    action['bv_origens'] = json.dumps(record['origens'],ensure_ascii=False)
    action['bv_target'] = dst.name
    action['bv_status'] = 'piloto_pendente_validacao'
    slot = action.slots.new(id_type='OBJECT',name=dst.name)
    ad = dst.animation_data_create()
    ad.use_nla = False
    ad.action = action
    ad.action_slot = slot
    for pb in dst.pose.bones:
        pb.matrix_basis = Matrix.Identity(4)
        pb.rotation_mode = 'QUATERNION'
    previous = {}
    for frame in range(start,end+1):
        scene.frame_set(frame)
        bpy.context.view_layer.update()
        for pb in dst.pose.bones:
            pb.matrix_basis = Matrix.Identity(4)
        bpy.context.view_layer.update()
        for dn,sn in MAP.items():
            sb,tb = src.pose.bones[sn],dst.pose.bones[dn]
            sr = (src.matrix_world @ sb.bone.matrix_local).to_quaternion()
            sp = (src.matrix_world @ sb.matrix).to_quaternion()
            tr = (dst.matrix_world @ tb.bone.matrix_local).to_quaternion()
            desired = sp @ sr.inverted() @ tr
            local = dst.matrix_world.to_quaternion().inverted() @ desired
            mat = local.to_matrix().to_4x4()
            mat.translation = tb.head.copy()
            tb.matrix = mat
            if dn == 'pelvis':
                delta = src.matrix_world.to_3x3() @ (sb.head - sb.bone.head_local)
                pos = tb.matrix.copy()
                pos.translation = tb.bone.head_local + dst.matrix_world.to_3x3().inverted() @ delta
                tb.matrix = pos
            q = tb.rotation_quaternion.copy()
            if dn in previous and q.dot(previous[dn]) < 0:
                q.negate()
            tb.rotation_quaternion = q
            previous[dn] = q.copy()
            tb.scale = (1,1,1)
            assert tb.keyframe_insert(data_path='rotation_quaternion',frame=frame), dn
            if dn == 'pelvis':
                assert tb.keyframe_insert(data_path='location',frame=frame), dn
        bpy.context.view_layer.update()
    assert tuple(action.frame_range) == (start,end), (action.name,tuple(action.frame_range))
    return action, (start,end)

def main():
    path = Path(bpy.data.filepath)
    assert path.name == 'Bloodvelt-Biblioteca-Universal-Backup-01.blend', 'Abra somente o backup 01'
    out = path.parent / 'Bloodvelt-Biblioteca-Universal-Piloto-V2.blend'
    report = path.parent / 'relatorio-retarget-piloto-v2.json'
    assert not out.exists() and not report.exists(), 'Piloto ou relatorio ja existe; nao sobrescrever'
    root = path.parent.parent
    data = json.loads((path.parent/'manifesto-biblioteca-universal.json').read_text(encoding='utf-8'))
    assert len(data)==520 and sum(len(r['origens']) for r in data)==639
    assert len(MAP)==52
    targets = [bpy.data.objects[n] for n in TARGETS]
    assert all(t.type=='ARMATURE' and len(t.data.bones)==65 for t in targets)
    old = {a.name:a.as_pointer() for a in bpy.data.actions}
    assert len(old)==1408 and sum(n.startswith('BV__') for n in old)==714
    records=[]
    for prefix in PILOTO:
        matches=[r for r in data if r['id'].startswith(prefix)]
        assert len(matches)==1, prefix
        r=matches[0]; source=root/r['origens'][0]
        assert hashlib.sha256(source.read_bytes()).hexdigest()==r['id'], source
        records.append((r,source))
    scene=bpy.context.scene
    frame,subframe=scene.frame_current,scene.frame_subframe
    saved=[]
    for dst in targets:
        ad=dst.animation_data
        assert ad is not None
        saved.append((dst,ad.action,ad.action_slot,ad.use_nla,[(b.name,b.rotation_mode,b.matrix_basis.copy()) for b in dst.pose.bones]))
    results=[]
    for r,source in records:
        print('PILOTO:',source,flush=True)
        before_objects=set(bpy.data.objects)
        before_actions=set(bpy.data.actions)
        result=bpy.ops.import_scene.fbx(filepath=str(source))
        assert 'FINISHED' in result
        imported=set(bpy.data.objects)-before_objects
        sources=[o for o in imported if o.type=='ARMATURE' and o.animation_data and o.animation_data.action]
        assert len(sources)==1, f'Armatures animadas: {len(sources)}'
        src=sources[0]
        for i,dst in enumerate(targets):
            name=f"BV2__{r['id'][:24]}__T{i+1}"
            action,frames=retarget(src,dst,name,r)
            results.append({'action':action.name,'source':str(source.relative_to(root)),'sha256':r['id'],'target':dst.name,'frames':frames})
        for obj in imported:
            bpy.data.objects.remove(obj,do_unlink=True)
        for act in set(bpy.data.actions)-before_actions:
            if not act.name.startswith('BV2__') and act.users==0 and not act.use_fake_user:
                bpy.data.actions.remove(act)
    for dst,act,slot,use_nla,bones in saved:
        ad=dst.animation_data
        ad.action=act
        if act and slot: ad.action_slot=slot
        ad.use_nla=use_nla
        for name,mode,basis in bones:
            b=dst.pose.bones[name]; b.rotation_mode=mode; b.matrix_basis=basis
    scene.frame_set(frame,subframe=subframe)
    bpy.context.view_layer.update()
    assert all(bpy.data.actions.get(n) is not None and bpy.data.actions[n].as_pointer()==p for n,p in old.items()), 'Acoes anteriores alteradas na identidade'
    assert len(results)==6 and sum(a.name.startswith('BV2__') for a in bpy.data.actions)==6
    result=bpy.ops.wm.save_as_mainfile(filepath=str(out))
    assert 'FINISHED' in result and out.is_file() and out.stat().st_size>0
    report.write_text(json.dumps({'status':'piloto_gerado_pendente_validacao_visual','acoes_anteriores_preservadas':len(old),'novas_acoes':results,'total_acoes':len(bpy.data.actions),'arquivo':str(out)},indent=2,ensure_ascii=False),encoding='utf-8')
    print('PILOTO CONCLUIDO:',out,flush=True)
    print('RELATORIO:',report,flush=True)

if __name__=='__main__':
    try:
        main()
    except Exception:
        traceback.print_exc()
        raise

"""Bloodvelt: auditoria somente de leitura dos FBX. Blender em background, sem .blend aberto.
Não converte ações, não salva .blend, não altera manifesto ou arquivos do jogo.
"""
import bpy
import sys
import json
import math
import hashlib
import traceback
from pathlib import Path
from datetime import datetime
from collections import Counter
from mathutils import Quaternion

MAP = {'root':'B-root','pelvis':'B-hips','spine_01':'B-spine','spine_03':'B-chest','neck_01':'B-neck','Head':'B-head'}
for side in ('l','r'):
    suf = '.' + side.upper()
    for a,b in [('clavicle','shoulder'),('upperarm','upperArm'),('lowerarm','forearm'),('hand','hand'),('thigh','thigh'),('calf','shin'),('foot','foot'),('ball','toe')]:
        MAP[a+'_'+side] = 'B-'+b+suf
    for finger in ('index','middle','ring','pinky','thumb'):
        prefix = finger+'Finger' if finger in ('index','middle','ring') else finger
        for i in range(1,4):
            MAP[f'{finger}_{i:02d}_{side}'] = f'B-{prefix}{i:02d}{suf}'

Q0 = Quaternion((1,0,0,0))
QP = Quaternion((1,0,0),math.pi/2)
QM = Quaternion((1,0,0),-math.pi/2)

def near_vec(v, expected, tol):
    return all(math.isfinite(float(x)) and abs(x-y)<=tol for x,y in zip(v,expected))

def near_rot(a,b,tol=0.002):
    return abs(a.normalized().dot(b.normalized())) >= math.cos(tol/2)

def sha(path):
    h=hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda:f.read(1024*1024),b''):
            h.update(chunk)
    return h.hexdigest()

def atomic_json(path,data):
    tmp=path.with_suffix('.tmp')
    tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2,allow_nan=False),encoding='utf-8')
    tmp.replace(path)

def audit(record,lab):
    result={k:record[k] for k in ('id','categoria','movimento','pacotes','origens')}
    result['origens_verificadas']=[]
    for rel in record['origens']:
        p=(lab / Path(rel.replace('\\','/'))).resolve()
        if not p.is_relative_to(lab) or not p.is_file() or sha(p)!=record['id']:
            raise RuntimeError('Origem ausente ou hash divergente: '+rel)
        result['origens_verificadas'].append(rel)
    source=lab / Path(record['origens'][0].replace('\\','/'))
    result['fbx_version']=None
    with source.open('rb') as f:
        header=f.read(27)
    if header.startswith(b'Kaydara FBX Binary') and len(header)==27:
        result['fbx_version']=int.from_bytes(header[23:27],'little')
    imported=bpy.ops.import_scene.fbx(filepath=str(source))
    if 'FINISHED' not in imported: raise RuntimeError('Importacao cancelada')
    candidates=[o for o in bpy.data.objects if o.type=='ARMATURE' and o.animation_data and o.animation_data.action]
    if len(candidates)!=1: raise RuntimeError(f'Armatures animadas: {len(candidates)}')
    src=candidates[0]
    missing=sorted(set(MAP.values())-set(src.pose.bones.keys()))
    result['ossos_ausentes']=missing
    result['total_ossos']=len(src.pose.bones)
    if missing:
        result.update(perfil='REVISAR',motivos=['ossos ausentes'])
        return result
    action=src.animation_data.action
    start,end=math.floor(action.frame_range[0]),math.ceil(action.frame_range[1])
    if end<start or end-start>100000: raise RuntimeError('Intervalo de quadros inesperado')
    result.update(acao=action.name,quadros=[start,end],total_quadros=end-start+1)
    scene=bpy.context.scene
    result['fps_importacao']=scene.render.fps/scene.render.fps_base
    a=True; b=True; root_zero=True; root_rot_identity=True; finite=True
    root_min=[float('inf')]*3;root_max=[-float('inf')]*3
    hip_min=[float('inf')]*3;hip_max=[-float('inf')]*3
    samples=[]; flags=[]
    for frame in range(start,end+1):
        scene.frame_set(frame)
        bpy.context.view_layer.update()
        root=src.pose.bones['B-root']; hip=src.pose.bones['B-hips']
        world=src.matrix_world
        scale=world.to_scale(); rotation=world.to_quaternion()
        rq=root.matrix_basis.to_quaternion(); rs=root.scale
        rp=world@root.head; hp=world@hip.head
        values=[*scale,*rotation,*rq,*rs,*rp,*hp,*world.translation]
        if not all(math.isfinite(float(v)) for v in values):
            finite=False;break
        common=near_vec(scale,(.01,.01,.01),.00005) and near_vec(world.translation,(0,0,0),.001)
        a &= common and near_rot(rotation,QP) and near_vec(rs,(100,100,100),.1) and near_rot(rq,QM)
        b &= common and near_rot(rotation,Q0) and near_vec(rs,(1,1,1),.001)
        root_zero &= near_vec(root.location,(0,0,0),.001)
        root_rot_identity &= near_rot(rq,Q0)
        for i in range(3):
            root_min[i]=min(root_min[i],rp[i]);root_max[i]=max(root_max[i],rp[i])
            hip_min[i]=min(hip_min[i],hp[i]);hip_max[i]=max(hip_max[i],hp[i])
        if frame in (start,(start+end)//2,end):
            samples.append(dict(frame=frame,root=list(rp),hips=list(hp),escala_root=list(rs),rotacao_root=list(rq),escala_objeto=list(scale),rotacao_objeto=list(rotation)))
    if not finite:
        result.update(perfil='REVISAR',motivos=['transformacao nao finita'],amostras=samples)
        return result
    if a and root_zero:
        profile='A';flags.append('assinatura A constante em todos os quadros; root sem translacao local')
    elif b:
        profile='B'
        if not root_rot_identity: flags.append('root com rotacao: validar preservacao antes da conversao em massa')
        if not root_zero: flags.append('root com translacao: preservar')
    else:
        profile='REVISAR'
        flags.append('assinatura A/B nao confirmada em todos os quadros ou root A com translacao')
    result.update(perfil=profile,motivos=flags,root_translacao_local_zero=root_zero,root_rotacao_identidade=root_rot_identity,root_global_min=root_min,root_global_max=root_max,hips_global_min=hip_min,hips_global_max=hip_max,amostras=samples)
    return result

def main():
    if not bpy.app.background or bpy.data.filepath:
        raise RuntimeError('Execute somente em Blender background sem abrir arquivo blend')
    lab=Path(__file__).resolve().parent.parent
    manifest=lab/'projetos'/'manifesto-biblioteca-universal.json'
    records=json.loads(manifest.read_text(encoding='utf-8-sig'))
    assert len(records)==520 and len({r['id'] for r in records})==520
    assert sum(len(r['origens']) for r in records)==639 and len(MAP)==52
    out=lab/'projetos'/('auditoria-retarget-v3-'+datetime.now().strftime('%Y%m%d-%H%M%S'))
    out.mkdir(exist_ok=False)
    report=out/'relatorio.json'
    data={'status':'em_andamento','versao_script':'1.0','blender':bpy.app.version_string,'manifesto_sha256':sha(manifest),'total_recursos':520,'total_origens':639,'resultados':[]}
    atomic_json(report,data)
    print('RELATORIO:',report,flush=True)
    for i,record in enumerate(records,1):
        # Processo independente: descarta somente os dados temporarios em memoria.
        bpy.ops.wm.read_factory_settings(use_empty=True)
        try:
            row=audit(record,lab)
        except Exception as e:
            row={k:record[k] for k in ('id','categoria','movimento','pacotes','origens')}
            row.update(perfil='ERRO',motivos=[str(e)],traceback=traceback.format_exc())
        data['resultados'].append(row)
        data['contagem']=dict(Counter(r['perfil'] for r in data['resultados']))
        atomic_json(report,data)
        print(f"[{i}/520] {row['perfil']} | {record['movimento']} | {record['id'][:12]}",flush=True)
    data['status']='auditoria_concluida_pendente_revisao'
    atomic_json(report,data)
    print('AUDITORIA CONCLUIDA:',data['contagem'],flush=True)
    print('RELATORIO:',report,flush=True)

if __name__=='__main__':
    main()

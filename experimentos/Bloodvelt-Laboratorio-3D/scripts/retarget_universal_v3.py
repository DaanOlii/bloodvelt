"""Bloodvelt: conversor V3, piloto ou biblioteca completa, Blender 5.3.
Executar em processo background sobre checkpoint V3, nunca sobre o original.
Reinicio: abrir ultimo checkpoint gerado e executar com --full.
"""
import bpy
import json, math, hashlib, sys, traceback
from pathlib import Path
from datetime import datetime
from mathutils import Matrix, Quaternion

MAP = {'root':'B-root','pelvis':'B-hips','spine_01':'B-spine','spine_03':'B-chest','neck_01':'B-neck','Head':'B-head'}
for side in ('l','r'):
    suf='.'+side.upper()
    for a,b in [('clavicle','shoulder'),('upperarm','upperArm'),('lowerarm','forearm'),('hand','hand'),('thigh','thigh'),('calf','shin'),('foot','foot'),('ball','toe')]:
        MAP[a+'_'+side]='B-'+b+suf
    for finger in ('index','middle','ring','pinky','thumb'):
        prefix=finger+'Finger' if finger in ('index','middle','ring') else finger
        for i in range(1,4): MAP[f'{finger}_{i:02d}_{side}']=f'B-{prefix}{i:02d}{suf}'
Q0=Quaternion((1,0,0,0)); QP=Quaternion((1,0,0),math.pi/2); QM=Quaternion((1,0,0),-math.pi/2)
PILOT=('028548346482','1c2a3b83900a','c9ebcd4af91d','d989a33fcac0','bd7a80db491f','a3ccf3a7996b')
VERSION='3.0.0'

def sha(p):
    h=hashlib.sha256()
    with p.open('rb') as f:
        for chunk in iter(lambda:f.read(1048576),b''): h.update(chunk)
    return h.hexdigest()

def near(v,w,t): return all(math.isfinite(float(x)) and abs(x-y)<=t for x,y in zip(v,w))
def rot(a,b): return abs(a.normalized().dot(b.normalized()))>=math.cos(.002/2)
def atomic_json(p,d):
    tmp=p.with_suffix('.tmp');tmp.write_text(json.dumps(d,ensure_ascii=False,indent=2,allow_nan=False),encoding='utf-8');tmp.replace(p)
def require(ok,msg):
    if not ok: raise RuntimeError(msg)
def names(r): return [f"BV3__{r['id'][:40]}__T{i}" for i in (1,2)]
def profile(r): return 'A-RM' if r['perfil']=='REVISAR' else r['perfil']

def bind(dst,action):
    ad=dst.animation_data_create();ad.use_nla=False;ad.action=action;ad.action_slot=action.slots[0]

def existing(r):
    acts=[bpy.data.actions.get(n) for n in names(r)]
    if not any(acts): return False
    require(all(acts),'Par incompleto: '+r['id'])
    for i,a in enumerate(acts,1):
        require(a.get('bv_sha256')==r['id'] and a.get('bv_target_index')==i and a.get('bv_version')==VERSION and a.get('bv_status')=='convertido_validacao_numerica' and a.use_fake_user and len(a.slots)==1 and tuple(a.frame_range)==(1,r['total_quadros']), 'Acao existente divergente: '+a.name)
    return True

def convert(r,lab,targets):
    scene=bpy.context.scene; pf=profile(r)
    require(pf in ('A','B','A-RM'),'Perfil desconhecido')
    source=(lab/Path(r['origens'][0].replace('\\','/'))).resolve()
    require(source.is_relative_to(lab) and source.is_file() and sha(source)==r['id'],'FBX ausente/hash divergente')
    before_objects=set(bpy.data.objects); before_actions=set(bpy.data.actions)
    pools=[bpy.data.meshes,bpy.data.armatures,bpy.data.materials,bpy.data.images,bpy.data.curves]
    old_pools=[set(p) for p in pools]
    saved=[]; created=[]; samples=[]; success=False
    scene_state=(scene.frame_start,scene.frame_end,scene.frame_current,scene.frame_subframe,scene.render.fps,scene.render.fps_base)
    for dst in targets:
        ad=dst.animation_data_create()
        saved.append((dst,ad.action,ad.action_slot,ad.use_nla,[(b.name,b.rotation_mode,b.matrix_basis.copy()) for b in dst.pose.bones]))
    try:
        require('FINISHED' in bpy.ops.import_scene.fbx(filepath=str(source)),'Importacao falhou')
        candidates=[o for o in set(bpy.data.objects)-before_objects if o.type=='ARMATURE' and o.animation_data and o.animation_data.action]
        require(len(candidates)==1,'Numero inesperado de armatures animadas')
        src=candidates[0]; act=src.animation_data.action
        start,end=math.floor(act.frame_range[0]),math.ceil(act.frame_range[1]); count=end-start+1
        require([start,end]==r['quadros'] and count==r['total_quadros'],'Intervalo diverge da auditoria')
        fps=scene.render.fps/scene.render.fps_base
        require(abs(fps-r['fps_importacao'])<.001,'FPS diverge da auditoria')
        require(set(MAP.values())<=set(src.pose.bones.keys()),'Ossos de origem ausentes')
        for i,dst in enumerate(targets,1):
            name=names(r)[i-1]; require(name not in bpy.data.actions,'Colisao de nome')
            a=bpy.data.actions.new(name);created.append(a);require(a.name==name,'Nome alterado pelo Blender')
            a.use_fake_user=True;a.slots.new(id_type='OBJECT',name=dst.name);bind(dst,a)
            a['bv_sha256']=r['id'];a['bv_target_index']=i;a['bv_target']=dst.name;a['bv_version']=VERSION
            a['bv_perfil']=pf;a['bv_source_fps']=fps;a['bv_source_start']=start;a['bv_source_end']=end
            a['bv_duration_seconds']=(count-1)/fps;a['bv_movimento']=r['movimento'];a['bv_categoria']=r['categoria'];a['bv_origens']=json.dumps(r['origens'],ensure_ascii=False)
        prev={}; max_root_error=0.; max_hip_error=0.
        for f in range(start,end+1):
            scene.frame_set(f);bpy.context.view_layer.update()
            root=src.pose.bones['B-root']; w=src.matrix_world.copy(); rb=root.matrix_basis.copy(); ob=src.matrix_basis.copy(); om=src.rotation_mode; rm=root.rotation_mode
            rq=rb.to_quaternion(); raw=w@root.head
            common=near(w.to_scale(),(.01,.01,.01),.00005) and near(w.translation,(0,0,0),.001)
            if pf in ('A','A-RM'):
                require(common and rot(w.to_quaternion(),QP) and near(root.scale,(100,100,100),.1) and rot(rq,QM),f'Assinatura A divergente no quadro {f}')
                if pf=='A': require(near(root.location,(0,0,0),.001),'Root A com deslocamento inesperado')
                corrected=raw/100.0
                src.rotation_mode='XYZ';src.rotation_euler=(0,0,0);root.rotation_mode='QUATERNION';root.rotation_quaternion=(1,0,0,0);root.scale=(1,1,1);root.location=(0,0,0)
                bpy.context.view_layer.update()
                m=root.matrix.copy();m.translation=src.matrix_world.inverted()@corrected;root.matrix=m
                bpy.context.view_layer.update()
                require((src.matrix_world@root.head-corrected).length<.0001,'Normalizacao root divergente')
            else:
                require(common and rot(w.to_quaternion(),Q0) and near(root.scale,(1,1,1),.001),f'Assinatura B divergente no quadro {f}')
            try:
                for i,dst in enumerate(targets):
                    for b in dst.pose.bones: b.rotation_mode='QUATERNION';b.matrix_basis=Matrix.Identity(4)
                    bpy.context.view_layer.update(); expected={}
                    for dn,sn in MAP.items():
                        sb,tb=src.pose.bones[sn],dst.pose.bones[dn]
                        sr=(src.matrix_world@sb.bone.matrix_local).to_quaternion();sp=(src.matrix_world@sb.matrix).to_quaternion();tr=(dst.matrix_world@tb.bone.matrix_local).to_quaternion()
                        local=dst.matrix_world.to_quaternion().inverted()@sp@sr.inverted()@tr
                        m=local.to_matrix().to_4x4();m.translation=tb.head.copy()
                        if dn in ('root','pelvis'):
                            delta=src.matrix_world.to_3x3()@(sb.head-sb.bone.head_local)
                            m.translation=tb.bone.head_local+dst.matrix_world.to_3x3().inverted()@delta
                            expected[dn]=dst.matrix_world@m.translation
                        tb.matrix=m;tb.scale=(1,1,1);q=tb.rotation_quaternion.copy();key=(i,dn)
                        require(all(math.isfinite(float(x)) for x in q),'Quaternion nao finito')
                        if key in prev and q.dot(prev[key])<0:q.negate()
                        tb.rotation_quaternion=q;prev[key]=q.copy();outframe=f-start+1
                        require(tb.keyframe_insert(data_path='rotation_quaternion',frame=outframe),'Falha keyframe rotacao')
                        if dn in expected: require(tb.keyframe_insert(data_path='location',frame=outframe),'Falha keyframe posicao')
                        bpy.context.view_layer.update()
                    for dn in ('root','pelvis'):
                        err=(dst.matrix_world@dst.pose.bones[dn].head-expected[dn]).length
                        require(math.isfinite(err) and err<.001,f'Erro {dn} quadro {f}: {err}')
                        if dn=='root':max_root_error=max(max_root_error,err)
                        else:max_hip_error=max(max_hip_error,err)
                    if f in (start,(start+end)//2,end):samples.append((i,outframe,expected['root'].copy(),expected['pelvis'].copy()))
            finally:
                # Restaurar as transformacoes de origem antes da proxima avaliacao.
                if pf!='B':
                    src.rotation_mode=om;src.matrix_basis=ob;root.rotation_mode=rm;root.matrix_basis=rb
                    bpy.context.view_layer.update()
        # Reavaliar acoes gravadas, nao apenas as poses durante a conversao.
        for i,f,er,eh in samples:
            scene.frame_set(f);bpy.context.view_layer.update();dst=targets[i]
            for dn,ex in [('root',er),('pelvis',eh)]:
                err=(dst.matrix_world@dst.pose.bones[dn].head-ex).length
                require(math.isfinite(err) and err<.001,f'Falha na reproducao {dn} quadro {f}: {err}')
        for a in created:
            require(tuple(a.frame_range)==(1,count),'Intervalo de saida incorreto')
            a['bv_status']='convertido_validacao_numerica';a['bv_root_error_max']=max_root_error;a['bv_hip_error_max']=max_hip_error
        success=True
        return dict(id=r['id'],movimento=r['movimento'],perfil=pf,acoes=[a.name for a in created],quadros=count,fps=fps,root_error_max=max_root_error,hip_error_max=max_hip_error,status='convertido_validacao_numerica')
    finally:
        for dst,act,slot,nla,bones in saved:
            ad=dst.animation_data;ad.action=act
            if act and slot:ad.action_slot=slot
            ad.use_nla=nla
            for n,mode,basis in bones:
                b=dst.pose.bones[n];b.rotation_mode=mode;b.matrix_basis=basis
        for obj in set(bpy.data.objects)-before_objects:bpy.data.objects.remove(obj,do_unlink=True)
        for a in set(bpy.data.actions)-before_actions:
            if not(success and a in created):bpy.data.actions.remove(a,do_unlink=True)
        for pool,old in zip(pools,old_pools):
            for block in set(pool)-old:
                if block.users==0:pool.remove(block)
        fs,fe,fc,sub,fps,base=scene_state
        scene.frame_start=fs;scene.frame_end=fe;scene.render.fps=fps;scene.render.fps_base=base;scene.frame_set(fc,subframe=sub);bpy.context.view_layer.update()

def main():
    args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    require(args in (['--pilot'],['--full']),'Use --pilot ou --full')
    pilot=args==['--pilot']; inp=Path(bpy.data.filepath).resolve();lab=Path(__file__).resolve().parent.parent
    require(bpy.app.background and inp.is_relative_to(lab/'projetos') and (inp.name.startswith('Bloodvelt-Retarget-V3-Validado-') or inp.name.startswith('BV3-Checkpoint-')),'Execute em background sobre checkpoint V3 autorizado')
    manifest=lab/'projetos'/'manifesto-biblioteca-universal.json';mh=sha(manifest)
    records=json.loads(manifest.read_text(encoding='utf-8-sig'));byid={r['id']:r for r in records}
    require(len(records)==len(byid)==520 and sum(len(r['origens']) for r in records)==639,'Manifesto divergente')
    reports=[]
    for p in (lab/'projetos').glob('auditoria-retarget-v3-*/relatorio.json'):
        d=json.loads(p.read_text(encoding='utf-8-sig'))
        if d.get('manifesto_sha256')==mh and d.get('status')=='auditoria_concluida_pendente_revisao':reports.append((p,d))
    require(bool(reports),'Auditoria completa correspondente nao encontrada')
    auditpath,audit=sorted(reports,key=lambda x:str(x[0]))[-1];rows=audit['resultados']; ar={r['id']:r for r in rows}
    require(len(rows)==len(ar)==520 and set(ar)==set(byid),'Auditoria divergente')
    require(len({n for r in rows for n in names(r)})==1040,'Colisao de identificadores')
    for r in rows:
        require(r['origens']==byid[r['id']]['origens']==r['origens_verificadas'] and not r['ossos_ausentes'],'Auditoria incompleta')
        require(r['perfil'] in ('A','B','REVISAR'),'Perfil nao suportado')
        if r['perfil']=='REVISAR':require(r['fbx_version']==7300 and not r['root_translacao_local_zero'],'Excecao inesperada')
    targets=[bpy.data.objects[n] for n in ('Armature','Armature.001')]
    require(len(MAP)==52 and all(t.type=='ARMATURE' and len(t.data.bones)==65 and set(MAP)<=set(t.pose.bones.keys()) for t in targets),'Esqueletos divergentes')
    require(sum(a.name.startswith('BV3_TEST_') for a in bpy.data.actions)>=22,'Checkpoint sem os 22 testes')
    old={a.name:a.as_pointer() for a in bpy.data.actions}
    for a in bpy.data.actions:a.use_fake_user=True
    completed={r['id'] for r in rows if existing(r)}
    if pilot:
        selected=[next(r for r in rows if r['id'].startswith(p)) for p in PILOT]
    else:selected=rows
    out=lab/'projetos'/('conversao-retarget-v3-'+datetime.now().strftime('%Y%m%d-%H%M%S-%f'));out.mkdir()
    report=out/'relatorio-conversao.json';data=dict(status='em_andamento',versao=VERSION,modo=args[0],entrada=str(inp),auditoria=str(auditpath),manifesto_sha256=mh,total=520,acoes_anteriores=len(old),resultados=[],ja_convertidos=sorted(completed),ultimo_checkpoint=None)
    atomic_json(report,data);print('RELATORIO:',report,flush=True)
    dirty=0; failures=0
    def checkpoint():
        require(all(bpy.data.actions.get(n) is not None and bpy.data.actions[n].as_pointer()==p for n,p in old.items()),'Acao anterior perdida')
        require(all(existing(ar[k]) for k in completed),'Par convertido divergente')
        path=out/f'BV3-Checkpoint-{len(completed):03d}-{datetime.now().strftime("%H%M%S-%f")}.blend'
        require(not path.exists(),'Checkpoint existente');require('FINISHED' in bpy.ops.wm.save_as_mainfile(filepath=str(path),copy=True),'Falha ao salvar')
        require(path.is_file() and path.stat().st_size>0,'Checkpoint ausente')
        data['ultimo_checkpoint']=str(path);data['recursos_salvos']=len(completed);data['acoes_v3_salvas']=2*len(completed);atomic_json(report,data);print('CHECKPOINT:',path,flush=True)
    for idx,r in enumerate(selected,1):
        if r['id'] in completed:continue
        try:
            result=convert(r,lab,targets);completed.add(r['id']);dirty+=1
        except Exception as e:
            failures+=1;result=dict(id=r['id'],movimento=r['movimento'],status='erro',erro=str(e),traceback=traceback.format_exc())
        data['resultados'].append(result);data['recursos_convertidos_memoria']=len(completed);data['falhas']=failures;atomic_json(report,data)
        print(f"[{idx}/{len(selected)}] {result['status']} | {r['movimento']} | {r['id'][:12]}",flush=True)
        if dirty>=25:checkpoint();dirty=0
        if pilot and failures:break
    if dirty or data['ultimo_checkpoint'] is None:checkpoint()
    data['status']='piloto_pendente_validacao_visual' if pilot and not failures else ('conversao_concluida_pendente_validacao_visual' if len(completed)==520 and not failures else 'conversao_incompleta_revisar')
    atomic_json(report,data);print('STATUS:',data['status'],flush=True);print('RECURSOS SALVOS:',len(completed),'FALHAS:',failures,flush=True);print('RELATORIO:',report,flush=True)

if __name__=='__main__':main()

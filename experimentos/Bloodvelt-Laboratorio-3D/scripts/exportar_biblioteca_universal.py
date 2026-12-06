"""Bloodvelt Universal 2D v0.1: piloto somente; executar em Blender background.
Nao salva .blend, nao altera sprites anteriores. Saida exclusiva por execucao.
"""
import bpy, math, json, sys
from pathlib import Path
from datetime import datetime
from array import array
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

FPS=12; BASE=256; SCALE=2.35; ANCHOR=224; CAP=512
DIRS=[('south',0),('southwest',45),('west',90),('northwest',135),('north',180),('northeast',225),('east',270),('southeast',315)]
PILOT=[('028548346482','loop'),('d9214c38a8de','once'),('c9ebcd4af91d','loop')]
def require(ok,msg):
    if not ok: raise RuntimeError(msg)
def atomic_json(path,data):
    tmp=path.with_suffix('.tmp');tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2,allow_nan=False),encoding='utf-8');tmp.replace(path)
def main():
    require('--pilot' in sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else False,'Somente --pilot nesta versao')
    source=Path(bpy.data.filepath)
    require(source.name.startswith('BV3-Checkpoint-520-'),'Abra o checkpoint final V3')
    lab=source.parent.parent.parent
    require(lab.name=='Bloodvelt-Laboratorio-3D','Pasta do laboratorio divergente')
    scene=bpy.context.scene;cam=scene.camera
    require(cam and cam.name=='Bloodvelt_Camera' and cam.data.type=='ORTHO','Camera divergente')
    require(scene.render.engine=='BLENDER_EEVEE','Motor divergente')
    rigs=[bpy.data.objects[n] for n in ('Armature','Armature.001')]
    base=[r.matrix_world.copy() for r in rigs]
    acts=[a for a in bpy.data.actions if a.name.startswith('BV3__')]
    require(len(acts)==1040 and all(a.use_fake_user for a in acts),'Acoes V3 incompletas')
    groups={}
    for a in acts:
        h=a.get('bv_sha256');i=a.get('bv_target_index');require(isinstance(h,str) and len(h)==64 and i in (1,2),'Metadados invalidos '+a.name)
        require(a.name==f'BV3__{h[:40]}__T{i}' and a.get('bv_status')=='convertido_validacao_numerica','Acao divergente '+a.name)
        require(i not in groups.setdefault(h,{}),'Par duplicado');groups[h][i]=a
    require(len(groups)==520 and all(set(p)=={1,2} for p in groups.values()),'Pares incompletos')
    meshes=[];hidden=[]
    for o in scene.objects:
        if o.type=='MESH':
            allowed=o.name.startswith('Male_Ranger') or o.name in ('Bloodvelt_Head','Eyes','Eyebrows')
            if allowed and not o.hide_render: meshes.append(o)
            elif not allowed and not o.hide_render: o.hide_render=True;hidden.append(o.name)
    require(len(meshes)==12,'Malhas autorizadas divergentes')
    require(all(not bpy.data.objects[n].hide_render for n in ('Bloodvelt_Principal','Bloodvelt_Preenchimento','Bloodvelt_Contorno')),'Luz oculta')
    out=lab/'sprites'/('universal_v3_piloto_'+datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
    out.mkdir(parents=True,exist_ok=False)
    manifest={'version':'0.1.0','status':'piloto_em_andamento','source':str(source),'fps':FPS,'baseCell':BASE,'baseOrthoScale':SCALE,'excludedMeshes':hidden,'animations':[],'pendingReview':[]}
    mp=out/'manifest.json';atomic_json(mp,manifest)
    print('SAIDA:',out,flush=True)
    print('MALHAS EXCLUIDAS:',hidden,flush=True)
    scene.render.resolution_percentage=100;scene.render.film_transparent=True
    scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.image_settings.color_depth='8'
    scene.render.use_file_extension=True
    center=Vector((0,0,1)); origin=Vector((0,0,0))
    def camera(angle,n):
        t=math.radians(angle);cam.location=center+Vector((6*math.sin(t),-6*math.cos(t),6*math.tan(math.radians(25))))
        cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=SCALE*n/BASE
        scene.render.resolution_x=scene.render.resolution_y=n;cam.data.shift_x=cam.data.shift_y=0
        bpy.context.view_layer.update();p=world_to_camera_view(scene,cam,origin)
        cam.data.shift_x=p.x-.5;cam.data.shift_y=p.y-(1-(ANCHOR+(n-BASE)//2)/n);bpy.context.view_layer.update()
    def pose(f):
        for r,m in zip(rigs,base): r.matrix_world=m.copy()
        scene.frame_set(math.floor(f),subframe=f-math.floor(f));bpy.context.view_layer.update()
        root=rigs[0].matrix_world@rigs[0].pose.bones['root'].head
        root2=rigs[1].matrix_world@rigs[1].pose.bones['root'].head
        require((root-root2).length<.001,'Raizes corpo/roupas divergentes')
        # Remove translation horizontal in the rendered sprite, preserves vertical motion.
        delta=Vector((root.x,root.y,0))
        for r,m in zip(rigs,base):
            m2=m.copy();m2.translation-=delta;r.matrix_world=m2
        bpy.context.view_layer.update()
        return list(root)
    def geometry_bounds(frames):
        limits=[float('inf'),float('inf'),-float('inf'),-float('inf')]
        transforms=[]
        for _,angle in DIRS:
            camera(angle,BASE); inv=cam.matrix_world.inverted();transforms.append((inv,inv@origin))
        for f in frames:
            pose(f);dg=bpy.context.evaluated_depsgraph_get();points=[]
            for o in meshes:
                eo=o.evaluated_get(dg);mesh=eo.to_mesh()
                try: points.extend(eo.matrix_world@v.co for v in mesh.vertices)
                finally: eo.to_mesh_clear()
            require(points,'Malha vazia')
            for inv,zero in transforms:
                for p in points:
                    q=inv@p-zero;x=128+q.x*BASE/SCALE;y=ANCHOR-q.y*BASE/SCALE
                    limits[0]=min(limits[0],x);limits[1]=min(limits[1],y);limits[2]=max(limits[2],x);limits[3]=max(limits[3],y)
        require(all(math.isfinite(v) for v in limits),'Limites invalidos')
        pad=max(0,4-limits[0],4-limits[1],limits[2]-252,limits[3]-252)
        return limits,max(BASE,32*math.ceil((BASE+2*pad)/32))
    temp=out/'_frame.png'
    for prefix,kind in PILOT:
        matches=[h for h in groups if h.startswith(prefix)];require(len(matches)==1,'ID piloto divergente')
        h=matches[0];a,b=[groups[h][i] for i in (1,2)]
        for r,act in zip(rigs,(a,b)):
            ad=r.animation_data_create();ad.use_nla=False;ad.action=act;ad.action_slot=act.slots[0];r.data.pose_position='POSE'
        start,end=map(float,a.frame_range);fps=float(a['bv_source_fps']);require(fps>0 and tuple(b.frame_range)==tuple(a.frame_range) and float(b['bv_source_fps'])==fps,'Par divergente')
        scene.frame_start=math.floor(start);scene.frame_end=math.ceil(end)
        scene.render.fps=round(fps);scene.render.fps_base=round(fps)/fps
        duration=(end-start)/fps;loop=kind=='loop';count=max(1,math.ceil(duration*FPS)+(0 if loop else 1))
        frames=[start+(end-start)*i/max(1,count if loop else count-1) for i in range(count)]
        print('PREPARANDO:',a['bv_movimento'],count,'quadros',flush=True)
        limits,n=geometry_bounds(frames)
        if n>CAP:
            manifest['pendingReview'].append({'id':h,'reason':'cell exceeds cap','requiredCell':n,'bounds':limits});atomic_json(mp,manifest);continue
        cols=min(8,4096//n,count);rows=math.ceil(count/cols);w=cols*n;hh=rows*n
        if hh>4096:
            manifest['pendingReview'].append({'id':h,'reason':'sheet exceeds 4096'});atomic_json(mp,manifest);continue
        root_samples=[pose(f) for f in frames]
        entry={'id':h,'name':a['bv_movimento'],'actions':[a.name,b.name],'sourceFps':fps,'sourceDuration':duration,'fps':FPS,'frames':count,'loop':loop,'sampleFrames':frames,'rootSamplesWorld':root_samples,'horizontalRootRemoved':True,'columns':cols,'rows':rows,'cellWidth':n,'cellHeight':n,'anchorX':n//2,'anchorY':ANCHOR+(n-BASE)//2,'originX':.5,'originY':(ANCHOR+(n-BASE)//2)/n,'orthoScale':SCALE*n/BASE,'directions':{}}
        manifest['animations'].append(entry);atomic_json(mp,manifest)
        for direction,angle in DIRS:
            camera(angle,n);pixels=array('f',[0])*(w*hh*4);bounds=[];heights=[];clipped=[]
            for i,f in enumerate(frames):
                pose(f);scene.render.filepath=str(temp);bpy.ops.render.render(write_still=True)
                img=bpy.data.images.load(str(temp),check_existing=False)
                try:
                    require(tuple(img.size)==(n,n),'Dimensao de quadro divergente')
                    buf=array('f',[0])*(n*n*4);img.pixels.foreach_get(buf)
                    visible=[k for k in range(n*n) if buf[k*4+3]>.05]
                    if not visible: heights.append(0);bounds.append(None)
                    else:
                        xs=[k%n for k in visible];ys=[k//n for k in visible];x0,x1=min(xs),max(xs);y0,y1=min(ys),max(ys)
                        heights.append(y1-y0+1);bounds.append([x0,n-1-y1,x1,n-1-y0])
                        if x0==0 or x1==n-1 or y0==0 or y1==n-1: clipped.append(i)
                    x=(i%cols)*n;y=hh-(i//cols+1)*n
                    for j in range(n):
                        off=((y+j)*w+x)*4;pixels[off:off+n*4]=buf[j*n*4:(j+1)*n*4]
                finally: bpy.data.images.remove(img)
            if clipped or min(heights)==0:
                manifest['pendingReview'].append({'id':h,'direction':direction,'reason':'edge or empty','edgeFrames':clipped});atomic_json(mp,manifest);break
            filename=f'bv3_{h[:40]}_{direction}.png';dest=out/filename;partial=out/('_partial_'+filename)
            require(not dest.exists(),'Arquivo existente')
            sheet=bpy.data.images.new('BV_sheet',width=w,height=hh,alpha=True,float_buffer=False)
            try:
                sheet.pixels.foreach_set(pixels);sheet.update();sheet.filepath_raw=str(partial);sheet.file_format='PNG';sheet.save();partial.replace(dest)
            finally: bpy.data.images.remove(sheet)
            entry['directions'][direction]={'file':filename,'edgeFrames':clipped,'minHeight':min(heights),'maxHeight':max(heights),'frameBounds':bounds}
            atomic_json(mp,manifest);print('EXPORTADO:',filename,flush=True)
    if temp.exists():temp.unlink()
    total=sum(len(e['directions']) for e in manifest['animations']);manifest['totalSheets']=total;manifest['status']='piloto_pendente_validacao_visual' if total==24 and not manifest['pendingReview'] else 'piloto_com_pendencias';atomic_json(mp,manifest)
    print('FINAL:',manifest['status'],'FOLHAS:',total,'/24',flush=True)
    print('MANIFESTO:',mp,flush=True)

if __name__=='__main__': main()

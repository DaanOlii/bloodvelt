# Bloodvelt 52.7B12 - publicacao 4x, simulacao por padrao
import json, hashlib, shutil, struct, sys, os
from pathlib import Path
from datetime import datetime
LAB=Path(__file__).resolve().parent.parent.parent
PROJECT=LAB.parent.parent
ACTIVE=PROJECT/'client/public/game/sprites/ambiental-ativo'
MAN=ACTIVE/'manifest.json'
HIST=LAB/'historico_ambiental'
CAT=PROJECT/'client/src/game/ambientProduction.ts'
WORLD=PROJECT/'client/src/game/scenes/WorldScene.ts'
ROWS=[{'id': 'bva-11-2b33fb8b19a119fe18e0', 'name': 'Cobweb', 'status': 'pending_visual_review', 'materials': ['Cobweb'], 'enabledForRender': [], 'sourceScaleCorrection': 1.0, 'repairs': [], 'sourceModel': 'Bibliotecas complementares\\11 — Modular Dungeons Pack\\Blends\\Cobweb.blend', 'sourceModelSha256': '4d9c2a1674d8446c8c0734d827a40f1295992b358fe2b30f6b0f32a5d93d35e1', 'anchor': {'x': 416.0, 'y': 580.16}, 'originalAnchor': {'x': 104.0, 'y': 145.04}, 'width': 832, 'height': 832, 'originalWidth': 208, 'originalHeight': 208, 'before': {'interior_parcial_pct': 100.0, 'pixels_visiveis': 4062, 'toca_borda': False, 'bounds': [31, 40, 176, 167], 'opaque_pixels': 0, 'alpha_max': 0.7568627450980392}, 'after': {'interior_parcial_pct': 31.01, 'pixels_visiveis': 28575, 'toca_borda': False, 'bounds': [126, 163, 705, 669], 'opaque_pixels': 1855, 'alpha_max': 1.0}, 'downsampled': {'interior_parcial_pct': None, 'pixels_visiveis': 2915, 'toca_borda': False, 'bounds': [31, 40, 176, 167], 'opaque_pixels': 0, 'alpha_max': 0.8823529411764706}, 'alerts': ['reducao_silhueta'], 'png': 'candidatos/nao_classificados/bva-11-2b33fb8b19a119fe18e0.png', 'sha256': '8e9dcd2846a97fe147559c76d0af06796216515af0ec3bf18e57528f9ca3ff2d', 'activeBeforeSha256': '038623c42fefdc414a7662560c395ba2dce67adef63852bcaeb60969b5ce191f'}, {'id': 'bva-12-313799c60f4172b14a1a', 'name': 'Flower_1', 'status': 'pending_visual_review', 'materials': ['DarkGreen2'], 'enabledForRender': [], 'sourceScaleCorrection': 1.0, 'repairs': [], 'sourceModel': 'Bibliotecas complementares\\12 — Ultimate Crops Pack\\Blends\\Flower_1.blend', 'sourceModelSha256': '11a04005baa37574c9f8c7e46e80ff02e079eb76adfcb629bb7eae5605987abf', 'anchor': {'x': 128.0, 'y': 151.908}, 'originalAnchor': {'x': 32.0, 'y': 37.977}, 'width': 256, 'height': 256, 'originalWidth': 64, 'originalHeight': 64, 'before': {'interior_parcial_pct': None, 'pixels_visiveis': 70, 'toca_borda': False, 'bounds': [24, 25, 39, 38], 'opaque_pixels': 0, 'alpha_max': 0.7058823529411765}, 'after': {'interior_parcial_pct': 52.0, 'pixels_visiveis': 478, 'toca_borda': False, 'bounds': [97, 104, 158, 151], 'opaque_pixels': 54, 'alpha_max': 1.0}, 'downsampled': {'interior_parcial_pct': None, 'pixels_visiveis': 47, 'toca_borda': False, 'bounds': [24, 26, 39, 37], 'opaque_pixels': 0, 'alpha_max': 0.7803921568627451}, 'alerts': ['reducao_silhueta'], 'png': 'candidatos/agricultura/bva-12-313799c60f4172b14a1a.png', 'sha256': '9b27aeeb6f801181ce41ace5c6ab00000f873b3240e2497944d140d4615540cd', 'activeBeforeSha256': '61ef1da1013e94193b91564a0bf6c27843dcbb47d08a7fef322b4891fce22211'}, {'id': 'bva-12-c22b3464432ea4442b70', 'name': 'Rice_1', 'status': 'pending_visual_review', 'materials': ['Green'], 'enabledForRender': [], 'sourceScaleCorrection': 1.0, 'repairs': [], 'sourceModel': 'Bibliotecas complementares\\12 — Ultimate Crops Pack\\Blends\\Rice_1.blend', 'sourceModelSha256': '8df4b8e6736a51f96adc4653f820419af0e87d5eb1468232f4845eb826cccd51', 'anchor': {'x': 192.0, 'y': 272.016}, 'originalAnchor': {'x': 48.0, 'y': 68.004}, 'width': 384, 'height': 384, 'originalWidth': 96, 'originalHeight': 96, 'before': {'interior_parcial_pct': 100.0, 'pixels_visiveis': 166, 'toca_borda': False, 'bounds': [38, 28, 57, 68], 'opaque_pixels': 0, 'alpha_max': 0.8862745098039215}, 'after': {'interior_parcial_pct': 15.02, 'pixels_visiveis': 1370, 'toca_borda': False, 'bounds': [153, 112, 230, 272], 'opaque_pixels': 380, 'alpha_max': 1.0}, 'downsampled': {'interior_parcial_pct': None, 'pixels_visiveis': 129, 'toca_borda': False, 'bounds': [38, 28, 57, 67], 'opaque_pixels': 0, 'alpha_max': 0.984313725490196}, 'alerts': ['reducao_silhueta'], 'png': 'candidatos/agricultura/bva-12-c22b3464432ea4442b70.png', 'sha256': '177436d1f06bbd800c937451691b4a99b132913939562d0a7ac802cdf4b291b6', 'activeBeforeSha256': '32cc9d8eaea5ebeb9b2b3790a855f60794d6f54d17e6cfa3d4c755aa3854e53c'}]
CAT_EXPECTED={'bva-11-2b33fb8b19a119fe18e0': {'key': 'bva-11-2b33fb8b19a119fe18e0', 'name': 'Cobweb', 'category': 'A classificar', 'url': '/game/sprites/ambiental-ativo/nao_classificados/bva-11-2b33fb8b19a119fe18e0.png', 'height': 83.2, 'foot': 0.697308, 'radius': 6, 'rx': 0, 'ry': 0, 'pack': '11 — Modular Dungeons Pack', 'review': False}, 'bva-12-313799c60f4172b14a1a': {'key': 'bva-12-313799c60f4172b14a1a', 'name': 'Flower 1', 'category': 'Agricultura', 'url': '/game/sprites/ambiental-ativo/agricultura/bva-12-313799c60f4172b14a1a.png', 'height': 25.6, 'foot': 0.593391, 'radius': 6, 'rx': 0, 'ry': 0, 'pack': '12 — Ultimate Crops Pack', 'review': False}, 'bva-12-c22b3464432ea4442b70': {'key': 'bva-12-c22b3464432ea4442b70', 'name': 'Rice 1', 'category': 'Agricultura', 'url': '/game/sprites/ambiental-ativo/agricultura/bva-12-c22b3464432ea4442b70.png', 'height': 38.4, 'foot': 0.708375, 'radius': 6, 'rx': 0, 'ry': 0, 'pack': '12 — Ultimate Crops Pack', 'review': False}}
PACK10={'bva-10-e7edaac004e06d450c2f': 'd4a89409eec0321f38a92309bb0666f805cb833a74161241af8c8c36f031bb0c', 'bva-10-3e62487558aa1c8f3ca8': '6cc61565a6bb2890b7f95b500932a18177299c844c76dfd01a43f4182ed6548d', 'bva-10-d52402f7780c95d05b8b': '3629c78b44f2cc60c5b8cbfb3cb204f9d14844be23df3bb065f225ee2b6f9ebb', 'bva-10-3db70347a336f73e0c2e': '1607fe31d6f98e667ec81f85a2ffdd63016f21483576cda137063ca39a1accd5', 'bva-10-35391f3a91451936a708': 'b40f9ea52beb9ea1eb62015ced9e94cd0d72650edb870225547d2c4842a29b2d', 'bva-10-ec84fc994233dc718cc0': 'da46a39a165f22169bd264509627c10ce5acd9c66bf9ef833bceb31b56f65d42', 'bva-10-818d37c7c319e3766126': 'cfc97fededb8134f3704b45b288f3c7f8c68c0aac3adf798616ec31a1647b33b', 'bva-10-f8131806da32d02ac846': 'aa645c3dc2fe2809457749a1db2add2fbc9d0ed34729ba4162e1a3c5623e24e7', 'bva-10-5d9d0e2c6e01cd962f4d': 'd651dfe76fd1a28f5cece8aac495fe3b530b71148de146e2f5ef58cec8f7927a', 'bva-10-5751995740301c5e400b': 'd0ac7f1e0a990be3411b2644516419339f002349bb9c4d45ee3021fb3b7f5d9e', 'bva-10-f2d0a5c10678f01e666e': '1b94a9529c8137efe3d20f7c2d164beab0880b39c0292ff3720ac230dfe9cad3'}

def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def require(ok,msg):
    if not ok: raise RuntimeError(msg)
def inside(root,rel):
    p=(root/rel).resolve(); require(p.is_relative_to(root.resolve()), 'Caminho invalido: '+str(p)); return p
def info(p):
    h=p.read_bytes()[:29]; require(h[:8]==b'\x89PNG\r\n\x1a\n' and h[12:16]==b'IHDR','PNG invalido: '+str(p)); return struct.unpack('>IIBB',h[16:26])
def main():
    require(set(sys.argv[1:]) <= {'--apply'},'Argumento desconhecido')
    folder=Path((HIST/'opacidade_4x_atual.txt').read_text(encoding='utf-8').strip()).resolve()
    require(folder.is_relative_to(HIST.resolve()),'Pasta de candidatos invalida')
    report=json.loads((folder/'relatorio_render.json').read_text(encoding='utf-8-sig'))
    require(report['mode']=='opacity_4x_no_publication' and report['assets']==ROWS,'Relatorio diferente do lote revisado')
    data=json.loads(MAN.read_text(encoding='utf-8-sig')); byid={a['id']:a for a in data['assets']}
    require(len(byid)==len(data['assets'])==1348,'Manifesto invalido')
    cat=json.loads(CAT.read_text(encoding='utf-8-sig').split('=',1)[1].strip().rstrip(';')); catalog={a['key']:a for a in cat}
    code=WORLD.read_text(encoding='utf-8-sig')
    require('visual.height / sprite.height * variation' in code and 'visual.height / ghost.height * variation' in code and 'setOrigin(0.5, visual.foot)' in code,'Motor grafico mudou: revisar antes de publicar')
    verified10=sum(i in byid and byid[i]['pngSha256']==h and sha(inside(ACTIVE,byid[i]['png']))==h for i,h in PACK10.items())
    print('PACK10 CONFIRMADOS:',verified10,'/ 11')
    require(verified10==11,'Publicacao Pack10 incompleta: verificar antes de prosseguir')
    pairs=[]
    for r in ROWS:
        i=r['id']; a=byid[i]; c=catalog[i]; src=inside(folder,r['png']); dst=inside(ACTIVE,a['png'])
        require(c==CAT_EXPECTED[i],'Catalogo alterado: '+i)
        require(c['url']=='/game/sprites/ambiental-ativo/'+a['png'].replace(chr(92),'/'),'URL divergente')
        require(src.name==dst.name==i+'.png','Nome divergente')
        require(sha(src)==r['sha256'],'Hash candidato divergente')
        require(info(src)==(r['width'],r['height'],8,6),'Formato candidato divergente')
        require(not r['after']['toca_borda'] and r['after']['opaque_pixels']>0,'Candidato invalido')
        require(r['width']==4*r['originalWidth'] and r['height']==4*r['originalHeight'],'Fator divergente')
        require(all(abs(r['anchor'][k]-4*r['originalAnchor'][k])<0.01 for k in ('x','y')),'Ancora divergente')
        require(abs(c['foot']-r['anchor']['y']/r['height'])<0.00001 and abs(r['anchor']['x']/r['width']-.5)<0.00001,'Origem normalizada divergente')
        if a['pngSha256']==r['sha256'] and sha(dst)==r['sha256']:
            require((a['width'],a['height'])==(r['width'],r['height']) and a['anchor']==r['anchor'],'Metadados publicados divergentes')
            print('JA PUBLICADO:',r['name']); continue
        require(sha(dst)==r['activeBeforeSha256']==a['pngSha256'],'Hash ativo divergente: '+r['name'])
        require(info(dst)[:2]==(r['originalWidth'],r['originalHeight']) and (a['width'],a['height'])==(r['originalWidth'],r['originalHeight']),'Dimensoes anteriores divergentes')
        require(all(abs(a['anchor'][k]-r['originalAnchor'][k])<0.01 for k in ('x','y')),'Ancora anterior divergente')
        a.update(width=r['width'],height=r['height'],anchor=r['anchor'],logicalWidth=r['originalWidth'],logicalHeight=r['originalHeight'],pixelDensity=4,previousPngSha256=r['activeBeforeSha256'],pngSha256=r['sha256'],alphaBounds=dict(zip(('left','top','right','bottom'),r['after']['bounds'])),alphaBoundsStatus='recalculated',renderRevision='opacity_4x',visualStatus='pending_game_review',touchesEdge=False)
        pairs.append((src,dst)); print('OK:',r['name'],'| ALTURA NO JOGO:',c['height'])
    print('VALIDADOS: 3 | PENDENTES DE COPIA:',len(pairs))
    if '--apply' not in sys.argv: print('SIMULACAO OK'); return
    if not pairs: print('PUBLICACAO JA CONCLUIDA: 3/3'); return
    backup=HIST/('publicacao_opacidade_4x_'+datetime.now().strftime('%Y%m%d-%H%M%S-%f')); backup.mkdir()
    targets=[d for s,d in pairs]+[MAN]
    for dst in targets:
        b=backup/dst.relative_to(PROJECT); b.parent.mkdir(parents=True,exist_ok=True); shutil.copy2(dst,b); require(sha(b)==sha(dst),'Backup invalido')
    shutil.copy2(__file__,backup/'script_executado.py')
    def replace(dst,content):
        tmp=dst.with_name(dst.name+'.bv52b12.tmp'); require(not tmp.exists(),'Temporario existente: '+str(tmp))
        try:
            tmp.write_bytes(content); os.replace(tmp,dst)
        finally:
            if tmp.exists(): tmp.unlink()
    require(all(not d.with_name(d.name+'.bv52b12.tmp').exists() for d in targets),'Temporario existente')
    changed=[]
    try:
        for src,dst in pairs:
            replace(dst,src.read_bytes()); changed.append(dst); require(sha(src)==sha(dst),'Falha de copia')
        replace(MAN,(json.dumps(data,ensure_ascii=False,indent=2)+'\n').encode('utf-8')); changed.append(MAN)
        fresh=json.loads(MAN.read_text(encoding='utf-8')); index={a['id']:a for a in fresh['assets']}
        require(all(index[r['id']]['pngSha256']==r['sha256']==sha(inside(ACTIVE,index[r['id']]['png'])) for r in ROWS),'Verificacao final falhou')
        (backup/'resultado.json').write_text(json.dumps({'status':'published_pending_game_review','assets':ROWS},ensure_ascii=False,indent=2),encoding='utf-8')
    except BaseException:
        for dst in reversed(changed): replace(dst,(backup/dst.relative_to(PROJECT)).read_bytes())
        raise
    print('PUBLICACAO OK | BACKUP:',backup); print('ATUALIZADOS: 3/3')
if __name__=='__main__': main()

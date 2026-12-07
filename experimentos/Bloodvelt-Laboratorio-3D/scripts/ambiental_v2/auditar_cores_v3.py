"""Bloodvelt: read-only screening of active sprite colors, no publication."""
import bpy, numpy as np, json, csv, html, shutil, hashlib
from pathlib import Path
from datetime import datetime
from collections import Counter
HERE=Path(__file__).resolve().parent
LAB=HERE.parent.parent
ACTIVE=LAB.parent.parent/'client/public/game/sprites/ambiental-ativo'
HISTORY=LAB/'historico_ambiental'

def metrics(p):
    img=bpy.data.images.load(str(p),check_existing=False)
    try:
        w,h=map(int,img.size)
        if not w or not h: raise ValueError('Imagem vazia')
        pix=np.empty(len(img.pixels),dtype=np.float32); img.pixels.foreach_get(pix)
        if pix.size!=w*h*4: raise ValueError('Formato de pixels inesperado')
        pix=pix.reshape(-1,4); alpha=pix[:,3]; mask=alpha>=.90
        if not mask.any(): raise ValueError('Sem pixels suficientemente opacos')
        rgb=np.clip(pix[mask,:3],0,1)
        # Blender returns scene-linear float values for color-managed images;
        # relative chroma and brightness are screening indicators, not proof.
        mx=rgb.max(axis=1); mn=rgb.min(axis=1); chroma=(mx-mn)/np.maximum(mx,.01)
        neutral=chroma<=.12
        return {'width':w,'height':h,'opaque_pixels':int(mask.sum()),'neutral_pct':round(float(neutral.mean()*100),2),'bright_neutral_pct':round(float((neutral&(mn>=.55)).mean()*100),2),'median_brightness':round(float(np.median(mx)),4)}
    finally: bpy.data.images.remove(img)

def classify(m,cat):
    if m['neutral_pct']>=90 and m['median_brightness']>=.35:
        return 'prioridade_alta' if cat in {'arvores','vegetacao','agricultura','fungos','madeiras'} else 'revisar_neutro'
    if m['neutral_pct']>=75: return 'revisar_neutro'
    return 'sem_alerta_de_cor'

def main():
    manifest=ACTIVE/'manifest.json'; data=json.loads(manifest.read_text(encoding='utf-8-sig')); assets=data['assets']
    if len(assets)!=1348 or len({a['id'] for a in assets})!=len(assets): raise ValueError('Inventario diferente do marco esperado')
    out=HISTORY/('auditoria_cores_v3_'+datetime.now().strftime('%Y%m%d-%H%M%S-%f')); out.mkdir(parents=True,exist_ok=False)
    shutil.copy2(manifest,out/'manifesto_entrada.json'); shutil.copy2(__file__,out/'script_executado.py')
    rows=[]
    for i,a in enumerate(assets,1):
        r={k:a.get(k) for k in ('id','name','category','png','source','sourceUsed','pack','licenseStatus')}
        try:
            p=(ACTIVE/a['png']).resolve()
            if not p.is_relative_to(ACTIVE.resolve()): raise ValueError('Caminho invalido')
            r.update(metrics(p)); r['activeSha256']=hashlib.sha256(p.read_bytes()).hexdigest(); r['status']=classify(r,a['category']); r['manifest_hash_match']=r['activeSha256']==a.get('pngSha256')
        except Exception as e: r.update(status='erro_ou_sem_opacidade',error=str(e))
        rows.append(r)
        if i%50==0 or i==len(assets): print('BV CORES',i,'/',len(assets),dict(Counter(x['status'] for x in rows)),flush=True)
    summary=dict(Counter(r['status'] for r in rows)); report={'summary':summary,'assets':rows,'publication':False}
    (out/'relatorio_cores.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    fields=list(dict.fromkeys(k for r in rows for k in r))
    with (out/'resumo_cores.csv').open('w',encoding='utf-8-sig',newline='') as f:
        wr=csv.DictWriter(f,fieldnames=fields,delimiter=';'); wr.writeheader(); wr.writerows(rows)
    esc=lambda x:html.escape(str(x),quote=True)
    cards=[]
    for r in sorted(rows,key=lambda r:({'prioridade_alta':0,'revisar_neutro':1}.get(r['status'],2),r['category'],r['name'])):
        if r['status'] not in {'prioridade_alta','revisar_neutro'}: continue
        p=(ACTIVE/r['png']).resolve(); uri=p.as_uri(); cards.append(f'<article><img loading="lazy" src="{esc(uri)}"><b>{esc(r["name"])}</b><small>{esc(r["category"])} | {esc(r["status"])} | {r["neutral_pct"]}% neutro</small><code>{esc(r["id"])}</code></article>')
    (out/'revisao_visual.html').write_text('<!doctype html><meta charset="utf-8"><title>Bloodvelt - auditoria de cores</title><style>body{background:#20251e;color:#eee;font:15px sans-serif}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}article{background:#363e32;padding:10px;display:grid;gap:5px;overflow-wrap:anywhere}img{width:100%;height:150px;object-fit:contain;background:#718451}small,code{font-size:11px}</style><h1>Triagem de materiais — nao implica defeito</h1><p>'+esc(summary)+'</p><main>'+''.join(cards)+'</main>',encoding='utf-8')
    (HISTORY/'auditoria_cores_atual.txt').write_text(str(out),encoding='utf-8')
    print('AUDITORIA DE CORES CONCLUIDA | SEM PUBLICACAO',summary,'DESTINO:',out,flush=True)
if __name__=='__main__': main()

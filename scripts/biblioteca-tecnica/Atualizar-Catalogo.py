"""Inventario somente leitura dos recursos; escreve apenas documentacao gerada e ZIP de consulta."""
import os, sys, json, csv, zipfile, hashlib, tempfile
from pathlib import Path
from datetime import datetime, timezone
root=Path(__file__).resolve().parents[2]
if '--' in sys.argv: root=Path(sys.argv[sys.argv.index('--')+1]).resolve()
if not (root/'client/src').is_dir(): raise SystemExit('Raiz invalida: '+str(root))
doc=root/'docs/biblioteca-tecnica'; doc.mkdir(parents=True,exist_ok=True)
scopes=['client/public','client/src/assets','experimentos/Bloodvelt-Laboratorio-3D']
meta=[]; inventory=[]; errors=[]; counts={}; seen=set()
for scope in scopes:
 base=root/scope
 if not base.is_dir(): errors.append({'path':scope,'error':'pasta ausente'}); continue
 for directory, dirs, files in os.walk(base, followlinks=False,onerror=lambda e: errors.append({'path':str(e.filename),'error':str(e)})):
  dirs[:]=sorted(d for d in dirs if d not in {'.git','node_modules','__pycache__'} and not (Path(directory)/d).is_symlink())
  for name in sorted(files):
   p=Path(directory)/name
   try:
    if p.is_symlink(): continue
    rel=p.relative_to(root).as_posix(); st=p.stat(); ext=p.suffix.lower()
    inventory.append((rel,ext,st.st_size,st.st_mtime_ns)); counts[ext]=counts.get(ext,0)+1
    if ext=='.json' or (ext in {'.md','.txt'} and any(t in name.lower() for t in ('licen','license','readme','relatorio','audit','manifest'))): meta.append(p)
   except OSError as e: errors.append({'path':str(p),'error':str(e)})
for p in (root/'client/src').rglob('*.ts'):
 if any(t in p.stem.lower() for t in ('catalog','ambient','appearance','shadow','projection','worldcamera','veltlod')): meta.append(p)
for p in (doc/'relatorios').glob('*.json'): meta.append(p)
for p in (root/'scripts/renderizacao-angular').glob('*.json'): meta.append(p)
# Index all discovered metadata; deduplicate identical contents in the export, retain provenance.
index=[]; blobs={}; parsed={}
for p in sorted(set(meta)):
 rel=p.relative_to(root).as_posix()
 try:
  b=p.read_bytes(); digest=hashlib.sha256(b).hexdigest(); ext=p.suffix.lower(); key=digest+ext
  blobs.setdefault(key,b); record={'path':rel,'sha256':digest,'bytes':len(b),'blob':'fontes/'+key}
  if ext=='.json':
   try:
    obj=json.loads(b.decode('utf-8-sig')); record['json_valid']=True
    record['collections']={k:len(v) for k,v in obj.items() if isinstance(v,list)} if isinstance(obj,dict) else {'root':len(obj)} if isinstance(obj,list) else {}
   except (ValueError,UnicodeError) as e: record['json_valid']=False; errors.append({'path':rel,'error':str(e)})
  index.append(record)
 except OSError as e: errors.append({'path':rel,'error':str(e)})
# Separate canonical catalogs from historical reports; never infer current approval from older manifests.
canonical={}
for label,rel in {'environment':'client/public/game/sprites/ambiental-ativo/manifest.json','animations':'experimentos/Bloodvelt-Laboratorio-3D/projetos/manifesto-biblioteca-universal.json'}.items():
 try: canonical[label]=json.loads((root/rel).read_text(encoding='utf-8-sig'))
 except (OSError,ValueError) as e: errors.append({'path':rel,'error':str(e)})
summary={'generated_utc':datetime.now(timezone.utc).isoformat(),'scopes':scopes,'files':len(inventory),'extensions':counts,'metadata_files':len(index),'unique_metadata':len(blobs),'errors':errors,'canonical_available':list(canonical),'limitations':['Inventario de arquivos e metadados existentes, nao auditoria de geometria/animacao nova.','Nao verifica integridade de todos os PNGs nem compatibilidade dos rigs.','Historicos podem estar desatualizados.','Licencas registradas nao constituem verificacao independente.']}
def write_json(p,obj):
 t=p.with_suffix(p.suffix+'.tmp'); t.write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding='utf-8'); t.replace(p)
write_json(doc/'AUDIT_REPORT.json',summary); write_json(doc/'METADATA_INDEX.json',index)
for label,filename in [('environment','ASSET_CATALOG.json'),('animations','ANIMATION_CATALOG.json')]:
 write_json(doc/filename,{'status':'available' if label in canonical else 'unavailable','source_data':canonical.get(label)})
with (doc/'FILE_INVENTORY.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f); w.writerow(['path','extension','bytes','mtime_ns']); w.writerows(inventory)
output=root.parent/'Bloodvelt-Biblioteca-Tecnica-Consulta.zip'; temp=output.with_suffix('.tmp')
with zipfile.ZipFile(temp,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(doc.rglob('*')):
  if p.is_file() and p.suffix.lower() in {'.json','.md','.csv'}: z.write(p,'biblioteca-tecnica/'+p.relative_to(doc).as_posix())
 for key,b in blobs.items(): z.writestr('fontes/'+key,b)
with zipfile.ZipFile(temp) as z:
 if z.testzip(): raise RuntimeError('ZIP invalido')
temp.replace(output)
print('ARQUIVOS:',len(inventory),'METADADOS:',len(index),'AVISOS:',len(errors)); print('ENVIAR ZIP:',output)

$ErrorActionPreference = 'Stop'
$root = 'E:\PROJETO\002 BloodVelt'
$blender = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
Set-Location -LiteralPath $root
$folder = Join-Path $root ('experimentos\Bloodvelt-Laboratorio-3D\historico_ambiental\piloto128-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff'))
& $blender -b --python-exit-code 1 --python '.\scripts\ambiental_v3\render_piloto128.py' -- --output $folder
if ($LASTEXITCODE -ne 0) { throw 'Render falhou; nenhuma publicacao realizada.' }
& $blender -b --python-exit-code 1 --python-expr "import runpy,sys;sys.argv=['publicar_piloto128.py',r'$folder','--apply'];runpy.run_path(r'scripts/ambiental_v3/publicar_piloto128.py',run_name='__main__')"
if ($LASTEXITCODE -ne 0) { throw 'Publicacao falhou; consulte relatorio.' }
Write-Host 'PILOTO 128 PUBLICADO' -ForegroundColor Green

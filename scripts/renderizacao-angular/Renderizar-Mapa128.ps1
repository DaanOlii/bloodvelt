$ErrorActionPreference = 'Stop'
$root = 'E:\PROJETO\002 BloodVelt'
$blender = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
Set-Location -LiteralPath $root
$ids = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'mapa-ids.json') -Raw | ConvertFrom-Json)
$cat = '.\client\src\game\ambientMultidirectional128.ts'
$failed = @()
foreach ($id in $ids) {
    $text = Get-Content -LiteralPath $cat -Raw
    $entries = ($text.Substring($text.IndexOf(' = ') + 3) | ConvertFrom-Json)
    $existing = @($entries | Where-Object { $_.key -eq $id -and $_.views.Count -eq 128 })
    if ($existing.Count -gt 0) {
        $missing = @($existing[0].views | Where-Object { -not (Test-Path -LiteralPath (Join-Path 'client/public' $_.url.TrimStart('/'))) })
        if ($missing.Count -eq 0) { Write-Host "JA PUBLICADO: $id"; continue }
        throw "Catalogo publicado com arquivos faltando: $id"
    }
    $folder = Join-Path $root ('experimentos\Bloodvelt-Laboratorio-3D\historico_ambiental\mapa128-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff') + '-' + $id)
    $temp = Join-Path ([System.IO.Path]::GetTempPath()) ('bv128-' + [guid]::NewGuid().ToString() + '.json')
    try {
        ConvertTo-Json -InputObject @($id) -Compress | Set-Content -LiteralPath $temp -Encoding UTF8
        & $blender -b --python-exit-code 1 --python '.\scripts\ambiental_v3\render_piloto128.py' -- --ids-file $temp --output $folder --limit 1
        if ($LASTEXITCODE -ne 0) { throw "Render falhou: $id" }
        & $blender -b --python-exit-code 1 --python-expr "import runpy,sys;sys.argv=['publicar_piloto128.py',r'$folder','--apply'];runpy.run_path(r'scripts/ambiental_v3/publicar_piloto128.py',run_name='__main__')"
        if ($LASTEXITCODE -ne 0) { throw "Publicacao falhou: $id" }
    } catch { $failed += $id; Write-Warning $_ } finally { Remove-Item -LiteralPath $temp -Force -ErrorAction SilentlyContinue }
}
if ($failed.Count) { throw ('Modelos com falhas: ' + ($failed -join ', ')) }
Write-Host 'MAPA 128 PUBLICADO' -ForegroundColor Green

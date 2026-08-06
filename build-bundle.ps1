# build-bundle.ps1
# Concatenates the ES modules into one classic script (bundle.js)
# so the app also works when index.html is opened directly from
# disk (file://), where browsers block ES modules. Regenerate this
# whenever any module changes.
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$order = @('state.js', 'engine.js', 'tools.js', 'filters.js', 'ai.js', 'ui.js', 'main.js')
$out = New-Object System.Collections.Generic.List[string]
$out.Add('/* bundle.js - GENERATED from the ES modules. Do not edit by hand.')
$out.Add('   Regenerate with: powershell -ExecutionPolicy Bypass -File build-bundle.ps1')
$out.Add('   Loaded only when the app runs from file:// (no ES modules there).')
$out.Add('   Web Workers are unavailable on file://; every worker task has a')
$out.Add('   synchronous fallback, so all features still work. */')
foreach ($f in $order) {
  $out.Add('')
  $out.Add('/* ===== ' + $f + ' ===== */')
  $lines = Get-Content (Join-Path $root $f) -Encoding UTF8
  foreach ($line in $lines) {
    if ($line -match '^\s*import\s') { continue }
    if ($line -match '^\s*export\s*\{\s*\}\s*;?\s*$') { continue }
    if ($line -match '^\s*Object\.assign\(window,\s*engine') {
      # In classic-script mode publish every function API on window so the
      # inline HTML event handlers keep resolving (top-level const names are
      # not attached to window in classic scripts).
      $out.Add('var PL_API = {};Object.getOwnPropertyNames(window).forEach(function(k){if(typeof window[k]===''function'')PL_API[k]=window[k];});')
      $out.Add('Object.assign(window, PL_API);')
      continue
    }
    $out.Add(($line -replace '^export\s+', ''))
  }
}
Set-Content -Path (Join-Path $root 'bundle.js') -Value ($out -join "`n") -Encoding UTF8
Write-Output ('bundle.js written: ' + $out.Count + ' lines')

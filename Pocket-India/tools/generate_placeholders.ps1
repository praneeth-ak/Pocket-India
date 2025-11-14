<#
Generate simple SVG placeholder files saved with .jpg extension for each expected image.
This is safe to run offline and will create files like:
  assets/images/<state>/attraction-1.jpg
  assets/images/<state>/food-1.jpg
  assets/images/<state>/culture-1.jpg

Run from project root:
  powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\generate_placeholders.ps1
#>

$root = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $root
$projectRoot = Resolve-Path ".." | Select-Object -ExpandProperty Path

$states = @(
  'andaman-nicobar','andhra-pradesh','arunachal-pradesh','assam','bihar','chandigarh','chhattisgarh',
  'dadra-nagar_haveli','daman-diu','delhi','goa','gujarat','haryana','himachal-pradesh','jammu-kashmir',
  'karnataka','kerala','ladakh','lakshadweep','madhya-pradesh','maharashtra','manipur','meghalaya','mizoram',
  'nagaland','odisha','puducherry','punjab','rajasthan','sikkim','tamil-nadu','telangana','uttar-pradesh','uttara-khand','west-bengal'
)

$filenames = @()
1..3 | ForEach-Object { $filenames += "attraction-$_.jpg" }
1..3 | ForEach-Object { $filenames += "food-$_.jpg" }
1..3 | ForEach-Object { $filenames += "culture-$_.jpg" }

$imagesRoot = Join-Path $projectRoot 'assets\images'
if (-not (Test-Path $imagesRoot)) { New-Item -Path $imagesRoot -ItemType Directory | Out-Null }

foreach ($s in $states) {
    $dir = Join-Path $imagesRoot $s
    if (-not (Test-Path $dir)) { New-Item -Path $dir -ItemType Directory | Out-Null }
    foreach ($f in $filenames) {
        $out = Join-Path $dir $f
        if (-not (Test-Path $out)) {
            $label = "$s - $f"
            $svg = @"
<svg xmlns='http://www.w3.org/2000/svg' width='800' height='500'>
  <rect width='100%' height='100%' fill='#e2e8f0'/>
  <text x='50%' y='50%' font-size='24' font-family='Segoe UI, Arial, sans-serif' fill='#1f2937' text-anchor='middle' dominant-baseline='middle'>$label</text>
</svg>
"@
            # Save SVG text but use .jpg extension so pages display without network dependency
            $svg | Out-File -FilePath $out -Encoding ascii
            Write-Output "Created placeholder: $out"
        } else {
            Write-Output "Exists: $out"
        }
    }
}
Write-Output "Placeholder generation complete."
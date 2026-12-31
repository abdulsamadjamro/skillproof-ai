# Creates Windows Desktop and Start Menu shortcuts for SkillProof AI using the custom .ico icon
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$exePath = Join-Path $root 'dist-desktop\win-unpacked\SkillProof AI.exe'
$iconPath = Join-Path $root 'build\icon.ico'

if (-not (Test-Path $exePath)) {
  throw "Executable not found at $exePath. Run 'npx electron-builder --win dir' first."
}

$wsh = New-Object -ComObject WScript.Shell

$desktopLink = Join-Path ([Environment]::GetFolderPath('Desktop')) 'SkillProof AI.lnk'
$s1 = $wsh.CreateShortcut($desktopLink)
$s1.TargetPath = $exePath
$s1.WorkingDirectory = Split-Path -Parent $exePath
$s1.IconLocation = "$iconPath,0"
$s1.Description = 'SkillProof AI — Samad AI Solutions'
$s1.Save()

$startMenuDir = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs'
$startMenuLink = Join-Path $startMenuDir 'SkillProof AI.lnk'
$s2 = $wsh.CreateShortcut($startMenuLink)
$s2.TargetPath = $exePath
$s2.WorkingDirectory = Split-Path -Parent $exePath
$s2.IconLocation = "$iconPath,0"
$s2.Description = 'SkillProof AI — Samad AI Solutions'
$s2.Save()

Write-Output "Created Desktop shortcut: $desktopLink"
Write-Output "Created Start Menu shortcut: $startMenuLink"

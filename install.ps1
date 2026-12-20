$ErrorActionPreference = "Stop"
$InstallDir = if ($env:DECKCRAFT_HOME) { $env:DECKCRAFT_HOME } else { Join-Path $HOME ".deckcraft" }
Write-Host "Installing DeckCraft into $InstallDir ..."

if (Test-Path (Join-Path $InstallDir ".git")) {
  git -C $InstallDir pull --ff-only --quiet
} else {
  if (Test-Path $InstallDir) { Remove-Item -Recurse -Force $InstallDir }
  git clone --depth 1 --quiet https://github.com/cltstl543/deckcraft.git $InstallDir
}

node (Join-Path $InstallDir "bin\deckcraft.js") install --target all
Write-Host ""
Write-Host "DeckCraft installed! Quick start:"
Write-Host "  node `"$InstallDir\bin\deckcraft.js`" init pitch.md"
Write-Host "  node `"$InstallDir\bin\deckcraft.js`" serve pitch.md"

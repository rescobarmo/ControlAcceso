# Script para automatizar push a GitHub desde PowerShell
# Ubica este script en la raíz del proyecto en 'scripts\push-to-github.ps1'
# Uso: abrir PowerShell como tu usuario y ejecutar: .\scripts\push-to-github.ps1

param(
    [string]$RepoName = "",
    [string]$RemoteUrl = "",
    [switch]$UseGH
)

function Ask([string]$prompt, [string]$default) {
    $answer = Read-Host "$prompt [$default]"
    if ([string]::IsNullOrWhiteSpace($answer)) { return $default }
    return $answer
}

Write-Host "Script para subir proyecto a GitHub"

$cwd = Get-Location
Write-Host "Directorio actual: $cwd"

if (!(Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Error "git no está instalado o no está en PATH. Instala Git for Windows y reintenta. https://git-scm.com/download/win"
    exit 1
}

# Inicializar repo si no existe
if (!(Test-Path -Path .git -PathType Container)) {
    Write-Host "No existe carpeta .git. Inicializando repositorio..."
    git init -b main
} else {
    Write-Host ".git ya existe. Saltando git init."
}

# Añadir y commit
Write-Host "Añadiendo todos los archivos y creando commit inicial (si no hay commits)..."
try {
    git add .
    # comprobar si hay commits previos
    $hasCommit = $false
    try { git rev-parse --verify HEAD | Out-Null; $hasCommit = $true } catch { $hasCommit = $false }
    if (-not $hasCommit) {
        git commit -m "Initial commit - subir proyecto" -q
    } else {
        Write-Host "Repositorio ya tenía commits. Se añadió staged changes pero no se creó commit automático."
    }
} catch {
    Write-Error "Error al hacer git add/commit: $_"
    exit 1
}

# Crear remoto con gh si se solicita
if ($UseGH) {
    if (!(Get-Command gh -ErrorAction SilentlyContinue)) {
        Write-Error "gh CLI no está instalado. Instala desde https://cli.github.com/ o ejecuta sin --UseGH para agregar remoto manualmente."
        exit 1
    }
    if ([string]::IsNullOrWhiteSpace($RepoName)) {
        $RepoName = Ask "Nombre del repo en GitHub" (Split-Path -Leaf $cwd)
    }

    Write-Host "Creando repo en GitHub con gh: $RepoName"
    try {
        gh auth status -t *>$null
    } catch {
        gh auth login
    }
    # gh repo create retornará y también puede añadir remote y push
    try {
        gh repo create $RepoName --source=. --remote=origin --push
        Write-Host "Repositorio creado y push realizado con éxito."
        exit 0
    } catch {
        Write-Error "gh repo create falló: $_"
        exit 1
    }
}

# Si no usamos gh, pedimos la URL remota
if ([string]::IsNullOrWhiteSpace($RemoteUrl)) {
    $RemoteUrl = Ask "Introduce la URL remota (HTTPS o SSH) proporcionada por GitHub" ""
}

if ([string]::IsNullOrWhiteSpace($RemoteUrl)) {
    Write-Error "No se proporcionó URL remota. Cancelo."
    exit 1
}

# Añadir remote y push
try {
    # si origin ya existe, la reemplazamos tras confirmación
    $originExists = $(git remote | Select-String -Pattern "^origin$" -Quiet)
    if ($originExists) {
        $confirm = Ask "Remote 'origin' ya existe. ¿Reemplazar? (y/n)" "n"
        if ($confirm -ne 'y') { Write-Host "No se reemplazó remote. Cancelo."; exit 1 }
        git remote remove origin
    }
    git remote add origin $RemoteUrl
    git push -u origin main
    Write-Host "Push completo. Repo remoto: $RemoteUrl"
} catch {
    Write-Error "Error al añadir remote o push: $_"
    exit 1
}

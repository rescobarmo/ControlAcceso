Instrucciones para `push-to-github.ps1`

Este archivo explica cómo usar el script `push-to-github.ps1` que se encuentra en la carpeta `scripts/`.

Requisitos previos
- Git for Windows instalado y disponible en PATH: https://git-scm.com/download/win
- (Opcional) GitHub CLI `gh` si quieres crear el repo remoto desde la terminal: https://cli.github.com/

Ejecutar el script
1. Abrir PowerShell y situarse en la carpeta del proyecto:
   ```powershell
   cd 'C:\Users\resco\OneDrive\Documentos\ControlAcceso'
   ```

2. Para crear el repositorio remoto automáticamente con `gh` (recomendado si lo instalas):
   ```powershell
   .\scripts\push-to-github.ps1 -UseGH -RepoName ControlAcceso
   ```
   - El script intentará autenticar con `gh` si no estás autenticado.
   - `RepoName` es el nombre que tendrá el repositorio en tu cuenta de GitHub.

3. Si ya creaste el repositorio en GitHub desde la web (o prefieres pegar la URL remota):
   ```powershell
   .\scripts\push-to-github.ps1 -RemoteUrl https://github.com/tuUsuario/ControlAcceso.git
   ```

Notas y opciones
- Si `origin` ya existe en tu repo local, el script te pedirá confirmación para reemplazarlo.
- El script crea commit solo si no hay commits previos (no sobrescribe historial).
- Si necesitas usar SSH en vez de HTTPS, asegúrate de tener una clave SSH añadida a tu cuenta de GitHub y usa la URL SSH (por ejemplo `git@github.com:tuUsuario/ControlAcceso.git`).
- Si quieres personalizar el mensaje del commit, modifica manualmente antes de ejecutar el script o realiza los commits a mano.

Problemas comunes
- "git no está reconocido": instala Git y reinicia PowerShell.
- Errores de autenticación al hacer push: verifica tus credenciales o configura SSH.

¿Necesitas que yo cree el repositorio remoto desde aquí? Puedo hacerlo sólo si me das autorización y acceso (o si `gh` está instalado y autenticado en tu máquina).
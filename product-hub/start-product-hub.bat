@echo off
setlocal

cd /d "%~dp0"

echo.
echo ========================================
echo   Product Hub - Instalacion y arranque
echo ========================================
echo.

where npm >nul 2>nul
if errorlevel 1 (
  echo npm no esta instalado o no esta en el PATH.
  echo.
  echo Intentando instalar Node.js LTS con winget...
  where winget >nul 2>nul
  if errorlevel 1 (
    echo.
    echo winget no esta disponible en este equipo.
    echo Se abrira la pagina oficial de Node.js para que descargues la version LTS.
    start "" "https://nodejs.org/"
    echo.
    echo Despues de instalar Node.js, cierra esta ventana y vuelve a ejecutar este archivo.
    pause
    exit /b 1
  )

  winget install OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
  if errorlevel 1 (
    echo.
    echo ERROR: no se pudo instalar Node.js automaticamente.
    echo Descargalo manualmente desde https://nodejs.org/
    start "" "https://nodejs.org/"
    pause
    exit /b 1
  )

  echo.
  echo Node.js se instalo correctamente.
  echo Cierra esta ventana y vuelve a ejecutar este archivo para continuar.
  pause
  exit /b 0
)

if not exist "node_modules" (
  echo Instalando dependencias...
  npm install
  if errorlevel 1 (
    echo.
    echo ERROR: fallo npm install.
    pause
    exit /b 1
  )
) else (
  echo Dependencias ya instaladas.
)

echo.
echo Iniciando Product Hub...
echo Backend:  http://localhost:4000
echo Frontend: http://localhost:3000
echo.
echo Para cerrar la app, vuelve a esta ventana y presiona Ctrl+C.
echo.

npm run dev

pause

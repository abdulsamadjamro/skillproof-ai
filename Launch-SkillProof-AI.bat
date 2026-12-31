@echo off
setlocal
cd /d "%~dp0"
if not exist "backend\.env" (
  echo Configure backend\.env before launching the real workspace. See README_PHASE3H.md.
  pause
  exit /b 1
)
if not exist "node_modules\." (
  echo Install frontend dependencies with npm install first.
  pause
  exit /b 1
)
if not exist "backend\node_modules\." (
  echo Install backend dependencies with cd backend ^& npm install first.
  pause
  exit /b 1
)
start "SkillProof AI Backend" /D "%~dp0backend" cmd /k npm run dev
start "SkillProof AI Frontend" /D "%~dp0" cmd /k npm run dev -- --open
endlocal

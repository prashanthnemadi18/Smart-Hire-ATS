@echo off
echo Starting SmartHire ATS...

:: Start Backend
echo Starting Backend Server...
start "SmartHire Backend" cmd /k "cd backend && venv\Scripts\activate && python -m uvicorn server:app --reload --host 0.0.0.0 --port 8000"

:: Start Frontend
echo Starting Frontend Application...
start "SmartHire Frontend" cmd /k "cd frontend && npm run start:craco"

echo Backend and Frontend have been started in new windows.

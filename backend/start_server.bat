@echo off
REM Windows batch script to start the PDF Analysis backend server

echo ========================================
echo PDF Analysis Backend Server
echo ========================================
echo.

REM Check if virtual environment exists
if not exist "venv\Scripts\activate.bat" (
    echo Virtual environment not found. Creating...
    python -m venv venv
    echo.
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Install/update dependencies
echo.
echo Installing dependencies...
pip install -r requirements.txt

echo.
echo ========================================
echo Starting server on http://localhost:8000
echo Press Ctrl+C to stop
echo ========================================
echo.

REM Start the server
python -m app.main

pause


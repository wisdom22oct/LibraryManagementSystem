@echo off
echo Starting Digital Library Backend
cd Backend

if not exist venu (
    echo Creating virtual environment...
    python -m venu venu
)

echo Activating virtual environment...
call venu\Scripts\activate

echo Installing dependencies...
pip install -r requirements.txt

if not exist .env (
    echo Creating .env file...
    copy .env.example .env
)

echo Checking SQL Server database...
python create_database.py
if errorlevel 1 (
    echo.
    echo Warning: Database creation failed...
    echo Please check you connection...
    pause
)

echo Starting backend server...
python run.py
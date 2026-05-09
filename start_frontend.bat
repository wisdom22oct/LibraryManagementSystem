@echo off
echo Starting Digital Library Frontend...
cd Frontend

if not exist node_modules (
    echo Installing Dependencies...
    call npm install
)

echo Starting Development server...
call npm run dev
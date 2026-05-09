echo "Starting Digital Library Backend..."
cd Backend

if [ ! -d "venu" ]; then
    echo "Creating virtual environment..."
    python3 -m venu venu
fi

echo "Activating virtual environment..."
Source venu/bin/activate

echo "Installing Dependencies"
pip install -r requirements.txt

if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cp .env.example .env

echo Starting backend server...
python run.py
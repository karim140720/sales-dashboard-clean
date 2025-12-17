#!/bin/bash

# Linux/Mac script to start the PDF Analysis backend server

echo "========================================"
echo "PDF Analysis Backend Server"
echo "========================================"
echo ""

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Virtual environment not found. Creating..."
    python3 -m venv venv
    echo ""
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install/update dependencies
echo ""
echo "Installing dependencies..."
pip install -r requirements.txt

echo ""
echo "========================================"
echo "Starting server on http://localhost:8000"
echo "Press Ctrl+C to stop"
echo "========================================"
echo ""

# Start the server
python -m app.main


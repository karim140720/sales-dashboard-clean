"""
Simple runner for the backend that works without venv setup issues
"""
import sys
import os

# Add backend directory to path so 'app' module can be found
backend_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, backend_dir)

# Now import and run
import uvicorn
from app.main import app

if __name__ == "__main__":
    print("=" * 50)
    print("Starting Backend Server with Translation API")
    print("Server: http://localhost:8000")
    print("Translation endpoint: http://localhost:8000/api/v1/translate")
    print("=" * 50)
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        reload=False  # Disable reload since we're passing app object directly
    )


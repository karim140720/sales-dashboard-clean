"""
Test script to verify PDF processing libraries are installed correctly
Run this before starting the server to ensure all dependencies are available
"""
import sys

def test_import(module_name, display_name=None):
    """Test if a module can be imported"""
    try:
        __import__(module_name)
        print(f"✅ {display_name or module_name}: OK")
        return True
    except ImportError as e:
        print(f"❌ {display_name or module_name}: NOT INSTALLED")
        print(f"   Error: {e}")
        return False

def main():
    print("=" * 50)
    print("PDF Processing Libraries Test")
    print("=" * 50)
    print()
    
    results = []
    
    # Test FastAPI
    print("Testing web framework...")
    results.append(test_import("fastapi", "FastAPI"))
    results.append(test_import("uvicorn", "Uvicorn"))
    print()
    
    # Test PDF libraries
    print("Testing PDF processing libraries...")
    results.append(test_import("fitz", "PyMuPDF (fitz)"))
    results.append(test_import("pdfplumber", "pdfplumber"))
    
    try:
        from PyPDF2 import PdfReader
        print("✅ PyPDF2: OK")
        results.append(True)
    except ImportError:
        print("❌ PyPDF2: NOT INSTALLED")
        results.append(False)
    
    print()
    
    # Test other dependencies
    print("Testing other dependencies...")
    results.append(test_import("pydantic", "Pydantic"))
    results.append(test_import("regex", "regex"))
    print()
    
    # Summary
    print("=" * 50)
    
    # Check if at least one PDF library is available
    pdf_libs_ok = any([results[2], results[3], results[4]])  # PyMuPDF, pdfplumber, PyPDF2
    web_framework_ok = all([results[0], results[1]])  # FastAPI, Uvicorn
    
    if web_framework_ok and pdf_libs_ok:
        print("✅ Core libraries are available!")
        if results[2]:  # PyMuPDF
            print("   ✅ PyMuPDF: Available (best for Arabic text)")
        else:
            print("   ⚠️  PyMuPDF: Not installed (optional)")
        print("You can now start the server with: python -m app.main")
        return 0
    else:
        missing = []
        if not results[0]: missing.append("FastAPI")
        if not results[1]: missing.append("Uvicorn")
        if not pdf_libs_ok: missing.append("at least one PDF library (pdfplumber or PyPDF2)")
        
        print(f"❌ Missing required libraries: {', '.join(missing)}")
        print("Please run: python -m pip install -r requirements.txt --user")
        return 1

if __name__ == "__main__":
    sys.exit(main())


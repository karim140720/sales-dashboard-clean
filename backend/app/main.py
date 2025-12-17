"""
FastAPI Backend for PDF Analysis and Text Extraction
Handles PDF uploads, text extraction, and intelligent analysis
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
import uvicorn

from app.api.v1.endpoints import pdf_analyzer
from app.api.v1.endpoints import translation
from app.api.v1.endpoints import session_events

# CORS allowed origins - allow localhost for development and production domains
ALLOWED_ORIGINS = [
    "http://localhost:3009",
    "http://localhost:3000",
    "http://127.0.0.1:3009",
    "http://127.0.0.1:3000",
]

# Add production domains from environment variable
FRONTEND_URL = os.getenv("FRONTEND_URL", "")
if FRONTEND_URL:
    # Support multiple URLs separated by comma
    production_urls = [url.strip() for url in FRONTEND_URL.split(",") if url.strip()]
    ALLOWED_ORIGINS.extend(production_urls)
    # Also add HTTPS version if HTTP is provided
    for url in production_urls[:]:  # Copy list to avoid modification during iteration
        if url.startswith("http://"):
            ALLOWED_ORIGINS.append(url.replace("http://", "https://", 1))
        elif url.startswith("https://"):
            ALLOWED_ORIGINS.append(url.replace("https://", "http://", 1))

# Remove duplicates while preserving order
ALLOWED_ORIGINS = list(dict.fromkeys(ALLOWED_ORIGINS))

# Create FastAPI app
app = FastAPI(
    title="PDF Analysis API",
    description="Advanced PDF text extraction and analysis service",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Include routers
app.include_router(pdf_analyzer.router, prefix="/api/v1", tags=["pdf"])
app.include_router(translation.router, prefix="/api/v1", tags=["translation"])
app.include_router(session_events.router, prefix="/api", tags=["session-events"])

@app.get("/")
async def root():
    return {
        "message": "PDF Analysis API is running",
        "version": "1.0.0",
        "endpoints": {
            "analyze_pdf": "/api/v1/pdf/analyze",
            "extract_text": "/api/v1/pdf/extract-text",
            "translate": "/api/v1/translate",
            "health": "/api/v1/health"
        }
    }

@app.get("/api/v1/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "PDF Analysis API"
    }

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )


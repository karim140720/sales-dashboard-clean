"""
PDF Analyzer Endpoint
Handles PDF file uploads and performs intelligent text extraction
"""
from fastapi import APIRouter, File, UploadFile, HTTPException
from fastapi.responses import JSONResponse
from typing import Optional
import logging
import traceback

from app.services.pdf_processor import PDFProcessor
from app.services.text_analyzer import TextAnalyzer

logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/pdf/extract-text")
async def extract_text_from_pdf(
    file: UploadFile = File(..., description="PDF file to analyze")
):
    """
    Extract text from PDF file with advanced processing
    
    - Supports Arabic and English text
    - Handles complex PDF structures
    - Returns cleaned and structured text
    """
    try:
        # Validate file type
        if not file.filename.endswith('.pdf'):
            raise HTTPException(
                status_code=400,
                detail="File must be a PDF (.pdf)"
            )
        
        # Read file content
        file_content = await file.read()
        
        # Initialize PDF processor
        processor = PDFProcessor()
        
        # Extract text from PDF
        result = await processor.extract_text(file_content)
        
        return JSONResponse({
            "success": True,
            "filename": file.filename,
            "text": result["text"],
            "metadata": {
                "total_pages": result.get("total_pages", 0),
                "extraction_method": result.get("method", "unknown"),
                "language_detected": result.get("languages", []),
                "character_count": len(result["text"]),
                "word_count": len(result["text"].split())
            }
        })
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error extracting text from PDF: {str(e)}")
        logger.error(traceback.format_exc())
        raise HTTPException(
            status_code=500,
            detail=f"Error processing PDF: {str(e)}"
        )

@router.post("/pdf/analyze")
async def analyze_pdf(
    file: UploadFile = File(..., description="PDF file to analyze"),
    extract_keywords: bool = True,
    detect_language: bool = True
):
    """
    Comprehensive PDF analysis with text extraction and intelligent processing
    
    - Extracts all text content
    - Identifies keywords and phrases
    - Detects languages (Arabic/English)
    - Provides structured analysis
    """
    try:
        # Validate file type
        if not file.filename.endswith('.pdf'):
            raise HTTPException(
                status_code=400,
                detail="File must be a PDF (.pdf)"
            )
        
        # Read file content
        file_content = await file.read()
        
        # Initialize processors
        pdf_processor = PDFProcessor()
        text_analyzer = TextAnalyzer()
        
        # Extract text from PDF
        extraction_result = await pdf_processor.extract_text(file_content)
        extracted_text = extraction_result["text"]
        
        # Analyze text if requested
        analysis_result = {
            "extraction": extraction_result,
            "keywords": [],
            "languages": [],
            "recommendations": []
        }
        
        if extract_keywords:
            keywords = await text_analyzer.extract_keywords(extracted_text)
            analysis_result["keywords"] = keywords
        
        if detect_language:
            languages = await text_analyzer.detect_languages(extracted_text)
            analysis_result["languages"] = languages
        
        # Extract recommendations if present
        recommendations = await text_analyzer.extract_recommendations(extracted_text)
        analysis_result["recommendations"] = recommendations
        
        return JSONResponse({
            "success": True,
            "filename": file.filename,
            "text": extracted_text,
            "analysis": analysis_result,
            "metadata": {
                "total_pages": extraction_result.get("total_pages", 0),
                "character_count": len(extracted_text),
                "word_count": len(extracted_text.split()),
                "recommendation_count": len(recommendations)
            }
        })
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error analyzing PDF: {str(e)}")
        logger.error(traceback.format_exc())
        raise HTTPException(
            status_code=500,
            detail=f"Error analyzing PDF: {str(e)}"
        )


"""
Advanced PDF Processing Service
Uses multiple PDF libraries for robust text extraction
Supports Arabic and English text with high accuracy
"""
import logging
import asyncio
from typing import Dict, List
import io

logger = logging.getLogger(__name__)

class PDFProcessor:
    """
    Advanced PDF processor using multiple extraction methods
    Falls back to alternative methods if primary fails
    """
    
    def __init__(self):
        self.methods = []
        self._initialize_libraries()
    
    def _initialize_libraries(self):
        """Initialize available PDF processing libraries"""
        # Try pdfplumber first - More reliable installation
        try:
            import pdfplumber
            self.methods.append(('pdfplumber', self._extract_with_pdfplumber))
            logger.info("pdfplumber initialized successfully")
        except ImportError:
            logger.warning("pdfplumber not available")
        
        # Try PyMuPDF (fitz) - Best for Arabic text
        try:
            import fitz  # PyMuPDF
            self.methods.append(('pymupdf', self._extract_with_pymupdf))
            logger.info("PyMuPDF (fitz) initialized successfully")
        except ImportError:
            logger.warning("PyMuPDF not available - pdfplumber will be used")
        
        # Try PyPDF2 - Fallback option
        try:
            from PyPDF2 import PdfReader
            self.methods.append(('pypdf2', self._extract_with_pypdf2))
            logger.info("PyPDF2 initialized successfully")
        except ImportError:
            logger.warning("PyPDF2 not available")
        
        if not self.methods:
            raise RuntimeError(
                "No PDF processing libraries available. "
                "Please install at least one of: pdfplumber, PyMuPDF, or PyPDF2"
            )
    
    async def extract_text(self, file_content: bytes) -> Dict:
        """
        Extract text from PDF using best available method
        
        Args:
            file_content: PDF file as bytes
            
        Returns:
            Dict with text, metadata, and extraction method used
        """
        errors = []
        
        # Try each method in order of preference
        for method_name, extract_func in self.methods:
            try:
                logger.info(f"Attempting extraction with {method_name}")
                result = await asyncio.to_thread(
                    extract_func,
                    file_content
                )
                
                if result and result.get("text", "").strip():
                    result["method"] = method_name
                    logger.info(f"Successfully extracted text using {method_name}")
                    return result
                    
            except Exception as e:
                error_msg = f"{method_name} failed: {str(e)}"
                logger.warning(error_msg)
                errors.append(error_msg)
                continue
        
        # If all methods failed
        raise RuntimeError(
            f"All PDF extraction methods failed. Errors: {'; '.join(errors)}"
        )
    
    def _extract_with_pymupdf(self, file_content: bytes) -> Dict:
        """Extract text using PyMuPDF (best for Arabic)"""
        import fitz  # PyMuPDF
        
        pdf_document = fitz.open(stream=io.BytesIO(file_content), filetype="pdf")
        
        text_parts = []
        total_pages = len(pdf_document)
        
        for page_num in range(total_pages):
            page = pdf_document[page_num]
            page_text = page.get_text("text")
            
            # Clean and normalize text
            page_text = self._clean_text(page_text)
            if page_text.strip():
                text_parts.append(page_text)
        
        pdf_document.close()
        
        full_text = "\n\n".join(text_parts)
        
        return {
            "text": full_text,
            "total_pages": total_pages,
            "pages_extracted": len(text_parts)
        }
    
    def _extract_with_pdfplumber(self, file_content: bytes) -> Dict:
        """Extract text using pdfplumber (good for structured content)"""
        import pdfplumber
        
        pdf = pdfplumber.open(io.BytesIO(file_content))
        
        text_parts = []
        total_pages = len(pdf.pages)
        
        for page in pdf.pages:
            page_text = page.extract_text()
            
            if page_text:
                page_text = self._clean_text(page_text)
                if page_text.strip():
                    text_parts.append(page_text)
        
        pdf.close()
        
        full_text = "\n\n".join(text_parts)
        
        return {
            "text": full_text,
            "total_pages": total_pages,
            "pages_extracted": len(text_parts)
        }
    
    def _extract_with_pypdf2(self, file_content: bytes) -> Dict:
        """Extract text using PyPDF2 (fallback method)"""
        from PyPDF2 import PdfReader
        
        pdf_reader = PdfReader(io.BytesIO(file_content))
        
        text_parts = []
        total_pages = len(pdf_reader.pages)
        
        for page_num in range(total_pages):
            page = pdf_reader.pages[page_num]
            page_text = page.extract_text()
            
            if page_text:
                page_text = self._clean_text(page_text)
                if page_text.strip():
                    text_parts.append(page_text)
        
        full_text = "\n\n".join(text_parts)
        
        return {
            "text": full_text,
            "total_pages": total_pages,
            "pages_extracted": len(text_parts)
        }
    
    def _clean_text(self, text: str) -> str:
        """
        Clean and normalize extracted text
        Preserves Arabic and English characters
        """
        if not text:
            return ""
        
        # Remove excessive whitespace
        lines = text.split('\n')
        cleaned_lines = []
        
        for line in lines:
            # Remove leading/trailing whitespace
            line = line.strip()
            
            # Skip empty lines (but keep one between paragraphs)
            if not line:
                if cleaned_lines and cleaned_lines[-1] != "":
                    cleaned_lines.append("")
                continue
            
            # Normalize internal whitespace
            line = ' '.join(line.split())
            cleaned_lines.append(line)
        
        # Join lines with single newline
        result = '\n'.join(cleaned_lines)
        
        # Remove excessive consecutive newlines (max 2)
        while '\n\n\n' in result:
            result = result.replace('\n\n\n', '\n\n')
        
        return result.strip()


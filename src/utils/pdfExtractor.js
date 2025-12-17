/**
 * PDF Text Extraction Utility
 * Uses backend Python service for robust PDF processing
 * Supports Arabic and English text with high accuracy
 * Falls back to client-side PDF.js if backend is unavailable
 */

/**
 * Get the backend API base URL
 * Works in both development and production
 */
function getApiBaseUrl() {
  // Check for environment variable first (for production)
  if (import.meta.env.VITE_BACKEND_API_URL) {
    return import.meta.env.VITE_BACKEND_API_URL;
  }
  
  // In development, use Vite proxy
  if (import.meta.env.DEV) {
    return '/api';
  }
  
  // In production, try to detect the backend URL
  // Default to same origin with /api path (if backend is on same domain)
  const hostname = window.location.hostname;
  const protocol = window.location.protocol;
  
  // If localhost, use local backend
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:8000/api';
  }
  
  // For production, assume backend is on same domain with /api path
  // Or use environment variable VITE_BACKEND_API_URL
  return '/api';
}

/**
 * Extract text from PDF file using backend API
 * Falls back to client-side PDF.js if backend fails
 * @param {File} file - PDF file object
 * @returns {Promise<string>} - Extracted text content
 */
export async function extractTextFromPDF(file) {
  const apiBaseUrl = getApiBaseUrl();
  const extractUrl = `${apiBaseUrl}/v1/pdf/extract-text`;
  
  try {
    // Try backend API first
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(extractUrl, {
      method: 'POST',
      body: formData,
      // Don't set Content-Type header - browser will set it with boundary
    });
    
    if (!response.ok) {
      throw new Error(`Backend API returned ${response.status}: ${response.statusText}`);
    }
    
    const result = await response.json();
    
    if (result.success && result.text) {
      return result.text.trim();
    } else {
      throw new Error(result.detail || 'Failed to extract text from PDF');
    }
  } catch (error) {
    console.warn('Backend PDF extraction failed, attempting client-side fallback:', error);
    
    // Fallback to client-side PDF.js
    return await extractTextFromPDFClientSide(file);
  }
}

/**
 * Client-side PDF extraction fallback using PDF.js
 * @param {File} file - PDF file object
 * @returns {Promise<string>} - Extracted text content
 */
async function extractTextFromPDFClientSide(file) {
  // Dynamic import to avoid loading PDF.js if backend works
  const pdfjsLib = await import('pdfjs-dist');
  
  // Set worker source
  if (typeof window !== 'undefined') {
    const workerVersion = pdfjsLib.version || '5.4.394';
    pdfjsLib.GlobalWorkerOptions.workerSrc = 
      `https://unpkg.com/pdfjs-dist@${workerVersion}/build/pdf.worker.min.mjs`;
  }
  
  try {
    // Convert file to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    
    // Load PDF document
    const loadingTask = pdfjsLib.getDocument({
      data: arrayBuffer,
      useSystemFonts: true, // Better support for Arabic fonts
    });
    
    const pdf = await loadingTask.promise;
    const numPages = pdf.numPages;
    
    // Extract text from all pages
    let fullText = '';
    
    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      // Combine all text items from the page
      const pageText = textContent.items
        .map(item => item.str)
        .join(' ');
      
      fullText += pageText + '\n';
    }
    
    if (!fullText.trim()) {
      throw new Error('لا يمكن استخراج النص من PDF. قد يكون الملف مكوناً من صور فقط.');
    }
    
    return fullText.trim();
  } catch (error) {
    console.error('Client-side PDF extraction error:', error);
    
    // Handle specific error cases
    if (error.name === 'InvalidPDFException' || error.message.includes('Invalid PDF')) {
      throw new Error('ملف PDF غير صالح. يرجى التأكد من أن الملف صحيح.');
    } else if (error.message.includes('password')) {
      throw new Error('ملف PDF محمي بكلمة مرور. يرجى إزالة الحماية أولاً.');
    } else if (error.message.includes('صور')) {
      throw error; // Re-throw the image-only error
    } else {
      throw new Error(
        error.message || 
        'حدث خطأ أثناء استخراج النص من PDF. يرجى المحاولة مرة أخرى أو استخدام ملف نصي (.txt) بدلاً من ذلك.'
      );
    }
  }
}

/**
 * Check if a file is a PDF
 * @param {File} file - File to check
 * @returns {boolean}
 */
export function isPDFFile(file) {
  return file.type === 'application/pdf' || file.name.endsWith('.pdf');
}

/**
 * Analyze PDF with comprehensive analysis (keywords, language detection, recommendations)
 * @param {File} file - PDF file object
 * @returns {Promise<Object>} - Analysis result with text and metadata
 */
export async function analyzePDF(file) {
  const apiBaseUrl = getApiBaseUrl();
  const analyzeUrl = `${apiBaseUrl}/v1/pdf/analyze`;
  
  try {
    // Try backend API first for full analysis
    const formData = new FormData();
    formData.append('file', file);
    formData.append('extract_keywords', 'true');
    formData.append('detect_language', 'true');
    
    const response = await fetch(analyzeUrl, {
      method: 'POST',
      body: formData,
    });
    
    if (response.ok) {
      const result = await response.json();
      if (result.success) {
        return {
          success: true,
          text: result.text,
          pageCount: result.metadata?.total_pages || 0,
          language: result.analysis?.languages?.[0]?.language || 'auto-detected',
          keywords: result.analysis?.keywords || [],
          recommendations: result.analysis?.recommendations || [],
        };
      }
    }
    
    // Fallback to simple text extraction
    const text = await extractTextFromPDF(file);
    return {
      success: true,
      text: text,
      pageCount: 0,
      language: 'auto-detected'
    };
  } catch (error) {
    console.error('PDF analysis error:', error);
    // Fallback to simple extraction
    try {
      const text = await extractTextFromPDF(file);
      return {
        success: true,
        text: text,
        pageCount: 0,
        language: 'auto-detected'
      };
    } catch (extractError) {
      throw extractError;
    }
  }
}

export default extractTextFromPDF;


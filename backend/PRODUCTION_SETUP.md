# PDF Backend - Production Setup Guide

## Overview

The PDF extraction feature now uses a robust Python backend service that provides:
- ✅ Better Arabic text extraction (PyMuPDF)
- ✅ Multiple extraction methods with automatic fallback
- ✅ Keyword extraction and language detection
- ✅ Production-ready with Docker support

## Quick Start

### 1. Development Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate
# Activate (Linux/Mac)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run server
python -m app.main
# Or: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

The backend will be available at: `http://localhost:8000`

### 2. Production Setup with Docker

#### Option A: Docker Compose (Recommended)

```bash
# From project root
docker-compose up -d pdf-backend

# Or from deployment directory
cd deployment
docker-compose up -d pdf-backend
```

#### Option B: Docker Standalone

```bash
cd backend
docker build -t pdf-backend:latest .
docker run -d \
  --name pdf-backend \
  -p 8000:8000 \
  -e FRONTEND_URL=https://yourdomain.com \
  --restart always \
  pdf-backend:latest
```

### 3. Environment Variables

Set these environment variables for production:

```bash
# Frontend URL(s) - comma separated for multiple domains
FRONTEND_URL=https://sales.horizonsventure.com,https://www.yourdomain.com

# Optional: Port (defaults to 8000)
PORT=8000
```

#### For Docker Compose:

Create a `.env` file in the project root:

```env
FRONTEND_URL=https://sales.horizonsventure.com
```

Then run:
```bash
docker-compose up -d pdf-backend
```

### 4. Nginx Configuration

The frontend nginx should proxy `/api/` requests to the backend:

```nginx
location /api/ {
    proxy_pass http://pdf-backend:8000;  # For Docker
    # Or: proxy_pass http://localhost:8000;  # For standalone
    
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    
    # Increase timeouts for PDF processing
    proxy_read_timeout 300s;
    proxy_send_timeout 300s;
}
```

### 5. Frontend Configuration

The frontend automatically detects the backend URL:

- **Development**: Uses Vite proxy (`/api` → `http://localhost:8000`)
- **Production**: Uses environment variable `VITE_BACKEND_API_URL` or defaults to `/api`

To set a custom backend URL in production, add to your `.env`:

```env
VITE_BACKEND_API_URL=https://api.yourdomain.com
```

## API Endpoints

### Health Check
```bash
GET /api/v1/health
```

### Extract Text
```bash
POST /api/v1/pdf/extract-text
Content-Type: multipart/form-data

file: (PDF file)
```

### Full Analysis
```bash
POST /api/v1/pdf/analyze
Content-Type: multipart/form-data

file: (PDF file)
extract_keywords: true
detect_language: true
```

## Testing

### Test Backend Locally

```bash
# Health check
curl http://localhost:8000/api/v1/health

# Extract text (replace with your PDF file)
curl -X POST http://localhost:8000/api/v1/pdf/extract-text \
  -F "file=@test.pdf"
```

### Test from Frontend

1. Start backend: `python -m app.main`
2. Start frontend: `npm run dev`
3. Navigate to Smart Recommendations page
4. Upload a PDF file
5. Check browser console for API calls

## Troubleshooting

### Backend not accessible

1. **Check if backend is running:**
   ```bash
   curl http://localhost:8000/api/v1/health
   ```

2. **Check CORS configuration:**
   - Verify `FRONTEND_URL` environment variable matches your frontend domain
   - Check backend logs for CORS errors

3. **Check nginx proxy:**
   - Verify `/api/` location block in nginx config
   - Check nginx error logs: `tail -f /var/log/nginx/error.log`

### PDF extraction fails

1. **Check backend logs:**
   ```bash
   docker logs pdf-backend
   # Or if running directly:
   # Check console output
   ```

2. **Verify PDF libraries are installed:**
   ```bash
   python -c "import fitz; import pdfplumber; from PyPDF2 import PdfReader; print('All libraries installed')"
   ```

3. **Test backend directly:**
   ```bash
   curl -X POST http://localhost:8000/api/v1/pdf/extract-text \
     -F "file=@test.pdf" \
     -v
   ```

### Frontend falls back to client-side

If the frontend uses client-side PDF.js instead of backend:
- Check browser console for API errors
- Verify backend is accessible from frontend
- Check network tab for failed `/api/v1/pdf/extract-text` requests

## Production Checklist

- [ ] Backend service running and accessible
- [ ] `FRONTEND_URL` environment variable set correctly
- [ ] Nginx configured to proxy `/api/` to backend
- [ ] CORS allows frontend domain
- [ ] Health check endpoint returns 200
- [ ] PDF extraction tested with sample files
- [ ] Backend logs monitored for errors
- [ ] Docker container has restart policy (`restart: always`)

## Performance Notes

- Backend uses multiple PDF libraries with automatic fallback
- PyMuPDF is fastest and best for Arabic text
- Large PDFs may take 10-30 seconds to process
- Consider increasing nginx `proxy_read_timeout` for large files
- Backend processes files in memory (ensure sufficient RAM)

## Security Notes

- CORS is restricted to `FRONTEND_URL` domains
- File uploads are limited by FastAPI defaults
- Consider adding rate limiting for production
- Monitor backend logs for suspicious activity


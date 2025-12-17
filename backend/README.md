# PDF Analysis Backend API

خدمة Python متقدمة لتحليل ملفات PDF واستخراج النص باستخدام أحدث التقنيات.

## المميزات

✅ **استخراج متقدم للنص**: يدعم العربية والإنجليزية بدقة عالية
✅ **مكتبات متعددة**: يستخدم PyMuPDF, pdfplumber, PyPDF2 للدقة القصوى
✅ **معالجة ذكية**: يحدد الكلمات المفتاحية والتوصيات تلقائياً
✅ **دعم متعدد اللغات**: يعمل مع النصوص العربية والإنجليزية والمختلطة
✅ **API سريع**: مبني على FastAPI للأداء العالي

## التثبيت

```bash
cd backend

# إنشاء بيئة افتراضية (اختياري)
python -m venv venv

# تفعيل البيئة الافتراضية
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# تثبيت المكتبات
pip install -r requirements.txt
```

## تشغيل الخادم

```bash
# طريقة 1: مباشرة
python -m app.main

# طريقة 2: باستخدام uvicorn
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

الخادم سيعمل على: `http://localhost:8000`

## API Endpoints

### 1. استخراج النص من PDF
```bash
POST /api/v1/pdf/extract-text
Content-Type: multipart/form-data

file: (PDF file)
```

**Response:**
```json
{
  "success": true,
  "filename": "document.pdf",
  "text": "النص المستخرج...",
  "metadata": {
    "total_pages": 10,
    "character_count": 5000,
    "word_count": 800
  }
}
```

### 2. تحليل شامل لـ PDF
```bash
POST /api/v1/pdf/analyze
Content-Type: multipart/form-data

file: (PDF file)
extract_keywords: true
detect_language: true
```

**Response:**
```json
{
  "success": true,
  "filename": "document.pdf",
  "text": "النص المستخرج...",
  "analysis": {
    "keywords": [...],
    "languages": [...],
    "recommendations": [...]
  }
}
```

## المكتبات المستخدمة

### PyMuPDF (fitz) - الأساسية
- **الأفضل للنص العربي**
- استخراج دقيق للغاية
- يدعم جميع أنواع PDF

### pdfplumber - الثانوية
- ممتاز للمحتوى المنظم
- يحافظ على تنسيق الجداول

### PyPDF2 - احتياطية
- خيار بديل إذا فشلت الطرق الأخرى

## هيكل المشروع

```
backend/
├── app/
│   ├── main.py              # نقطة البداية
│   ├── api/
│   │   └── v1/
│   │       └── endpoints/
│   │           └── pdf_analyzer.py  # API endpoints
│   └── services/
│       ├── pdf_processor.py     # معالجة PDF
│       └── text_analyzer.py     # تحليل النص
├── requirements.txt
└── README.md
```

## ملاحظات مهمة

1. **الأداء**: PyMuPDF هو الأسرع والأدق، خاصة للنص العربي
2. **الدقة**: النظام يحاول عدة طرق تلقائياً للحصول على أفضل النتائج
3. **اللغة**: يدعم العربية والإنجليزية بشكل متقدم

## استكشاف الأخطاء

### خطأ: "No PDF processing libraries available"
**الحل**: تأكد من تثبيت المكتبات:
```bash
pip install -r requirements.txt
```

### خطأ: "Failed to extract text"
**الحل**: 
- تأكد أن الملف PDF صحيح
- جرب ملف PDF آخر
- النظام سيحاول طرق متعددة تلقائياً

## التطوير

لإضافة ميزات جديدة:

1. إضافة endpoint جديد في `pdf_analyzer.py`
2. إضافة معالجة في `pdf_processor.py` أو `text_analyzer.py`
3. اختبار الـ API

## الدعم

للمشاكل أو الأسئلة، راجع الوثائق أو اتصل بالدعم.

## Production: auto-run / deployment options

This project includes several supported ways to run the backend automatically in production. Choose the option that fits your hosting platform.

1) Docker (recommended - portable & easy restart policy)

  - Build and run with docker-compose (the repository includes `docker-compose.yml`):

```bash
cd /backend

docker compose build pdf-backend
docker compose up -d
```

  - The service will be reachable on port 8000 on the host (or on the host/port you map in `docker-compose.yml`). Docker will auto-restart the container on failures (restart: always).

2) systemd (Linux hosts)

  - A systemd unit template is provided at `backend/deploy/pdf_backend.service`.
  - Copy it to `/etc/systemd/system/pdf_backend.service`, edit `WorkingDirectory` and ensure `ExecStart` points to your uvicorn in the virtualenv or container command.

```bash
sudo cp backend/deploy/pdf_backend.service /etc/systemd/system/pdf_backend.service
sudo systemctl daemon-reload
sudo systemctl enable pdf_backend.service
sudo systemctl start pdf_backend.service
sudo journalctl -u pdf_backend.service -f
```

3) Windows (as a service)

  - Use NSSM (https://nssm.cc/) or Windows Service Wrapper to run `uvicorn` as a Windows Service.
  - Example command to use with NSSM:

```
Path: C:\Windows\System32\wsl.exe (or full path to python if using native)
Arguments: -u uvicorn app.main:app --host 0.0.0.0 --port 8000
```

4) Process manager (pm2 / Supervisor)

  - You can also use `supervisord` or `pm2` (pm2 supports Python via `pm2 start --interpreter python`) to auto-restart the process.

Verification & healthchecks

- Use the built-in health endpoint (root `/`) to verify service availability. The docker-compose file includes a healthcheck.
- If using a reverse proxy (Nginx), configure a small upstream health probe and enable caching and TLS termination.

If you want, I can:

- Add or update `backend/start_server.sh` and `backend/start_server.bat` to support production-ready startup (virtualenv activation + uvicorn launch).
- Create a small Ansible playbook or systemd-install script to automate copying the service file and enabling it on Linux hosts.



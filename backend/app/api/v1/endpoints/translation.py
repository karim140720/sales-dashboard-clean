from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.arabic_translator import translate_to_arabic


router = APIRouter()


class TranslationRequest(BaseModel):
    text: str


@router.post("/translate")
async def translate(req: TranslationRequest):
    try:
        if not req.text:
            return {"text": ""}
        translated = translate_to_arabic(req.text)
        return {"text": translated}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



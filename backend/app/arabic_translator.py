import sys
import re
from typing import List
from deep_translator import GoogleTranslator


# Business-domain glossary to enforce high-quality, in-context Arabic
# Keys are lowercase English terms/phrases; values are preferred Arabic renderings
DOMAIN_GLOSSARY = {
    # Hospitality/Facilities
    "housekeeping": "خدمة الغرف",
    "linen": "المفروشات",
    "linens": "المفروشات",
    "laundry": "الغسيل",
    "ironing": "الكي",
    "valet": "خدمة صف السيارات",
    "valet parking": "مواقف السيارات بخدمة اصطفاف",
    "concierge": "الكونسيرج",
    "front desk": "الاستقبال",
    "wardrobe": "خزانة الملابس",
    "fixed furniture": "الأثاث الثابت",
    "air conditioning systems": "أنظمة تكييف الهواء",
    "window": "النوافذ",
    "customer service": "خدمة العملاء",
    "compliance": "الامتثال",
    "requirements": "المتطلبات",
    "adjustments": "التعديلات",
    # Maintenance
    "preventive maintenance": "الصيانة الوقائية",
    "daily cleaning": "التنظيف اليومي",
    "acceptable": "المقبول",
}


_ARABIC_CHAR_RE = re.compile(r"[\u0600-\u06FF]")
_EN_CHAR_RE = re.compile(r"[A-Za-z]")


def _is_primarily_arabic(s: str) -> bool:
    letters = re.sub(r"[^\w\u0600-\u06FF]", "", s)
    if not letters:
        return False
    ar = len(_ARABIC_CHAR_RE.findall(letters))
    return ar / max(len(letters), 1) > 0.5


def _protect_glossary(text: str) -> str:
    # Surround glossary hits with markers to prevent mistranslation
    protected = text
    for en, _ in DOMAIN_GLOSSARY.items():
        pattern = re.compile(rf"\b{re.escape(en)}\b", re.IGNORECASE)
        protected = pattern.sub(lambda m: f"@@{m.group(0)}@@", protected)
    return protected


def _apply_glossary(arabic_text: str) -> str:
    result = arabic_text
    # Replace back the protected English phrases with the preferred Arabic
    for en, ar in DOMAIN_GLOSSARY.items():
        result = re.sub(rf"@@{re.escape(en)}@@", ar, result, flags=re.IGNORECASE)
    return result


def _split_sentences(text: str) -> List[str]:
    # Simple sentence splitter that respects Arabic and English punctuation
    parts = re.split(r"(?<=[\.!؟!?])\s+|\n+", text)
    return [p.strip() for p in parts if p and p.strip()]


def translate_to_arabic(text: str) -> str:
    """
    Context-aware translation pipeline with domain glossary and sentence segmentation.
    - Protects domain terms, translates segments that include English, reassembles text.
    - Skips translation if text is already primarily Arabic.
    """
    if not text or not text.strip():
        return text or ""

    original = text.strip()
    if _is_primarily_arabic(original) and not _EN_CHAR_RE.search(original):
        return original

    translator = GoogleTranslator(source="en", target="ar")

    # Protect glossary phrases before translation
    protected = _protect_glossary(original)
    sentences = _split_sentences(protected)

    translated_sentences: List[str] = []
    for sent in sentences:
        # If sentence has no English at all, keep as-is to avoid over-translation
        if not _EN_CHAR_RE.search(sent):
            translated_sentences.append(sent)
            continue
        try:
            translated = translator.translate(sent)
        except Exception:
            translated = sent
        translated_sentences.append(translated or sent)

    assembled = " ".join(translated_sentences)
    # Apply Arabic glossary replacements
    final_text = _apply_glossary(assembled)
    return final_text

if __name__ == "__main__":
    # Example usage:
    if len(sys.argv) > 1:
        input_text = " ".join(sys.argv[1:])
        print(translate_to_arabic(input_text))
    else:
        print("Usage: python arabic_translator.py 'Your text to translate here'")

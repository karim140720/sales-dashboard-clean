import { useEffect, useState } from 'react';

const isArabic = (s) => /[\u0600-\u06FF]/.test(String(s || ''));

export function useArabic(text) {
  const [value, setValue] = useState(text || '');

  useEffect(() => {
    const t = String(text || '').trim();
    if (!t) { setValue(''); return; }
    if (isArabic(t)) { setValue(t); return; }

    let aborted = false;
    fetch('/api/v1/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: t })
    })
      .then(r => r.ok ? r.json() : Promise.reject(new Error('translate failed')))
      .then(j => { if (!aborted) setValue(j.text || t); })
      .catch(() => { if (!aborted) setValue(t); });

    return () => { aborted = true; };
  }, [text]);

  return value;
}

export function useArabicList(list) {
  const inputs = Array.isArray(list) ? list : [];
  return inputs.map((item) => useArabic(item));
}



import { useState, useCallback } from 'react';

type GeminiOptions = {
  maxTokens?: number;
  temperature?: number;
  model?: string;
  stream?: boolean;
};

export function useGemini() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async (prompt: string, opts?: GeminiOptions) => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch('/.netlify/functions/gemini-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, ...opts }),
      });

      if (!resp.ok) {
        const txt = await resp.text();
        throw new Error(`Server error: ${resp.status} ${txt}`);
      }

      const data = await resp.json();
      return data;
    } catch (err: any) {
      setError(err.message || String(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { generate, loading, error } as const;
}

export default useGemini;

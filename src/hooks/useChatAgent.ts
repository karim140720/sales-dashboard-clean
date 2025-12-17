import { useState, useCallback } from 'react';

type Message = { role: 'user' | 'assistant' | 'system'; text: string };

export function useChatAgent() {
  const [conversation, setConversation] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = useCallback(async (userText: string, opts?: { maxTokens?: number; temperature?: number; model?: string }) => {
    setLoading(true);
    setError(null);
    const userMsg: Message = { role: 'user', text: userText };
    const newConv = [...conversation, userMsg].slice(-16); // keep a window
    setConversation(newConv);

    try {
      const resp = await fetch('/.netlify/functions/gemini-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'chat', conversation: newConv, maxTokens: opts?.maxTokens, temperature: opts?.temperature, model: opts?.model }),
      });

      if (!resp.ok) throw new Error(`server ${resp.status}`);
      const data = await resp.json();

      const assistantOutput = data?.assistantOutput || { reply: 'No reply.' };
      const assistantText = assistantOutput.reply || assistantOutput.text || JSON.stringify(assistantOutput);

      const assistantMsg: Message = { role: 'assistant', text: assistantText };
      const convWithAssistant = [...newConv, assistantMsg].slice(-32);
      setConversation(convWithAssistant);

      return { assistantOutput, conv: convWithAssistant };
    } catch (err: any) {
      setError(err.message || String(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [conversation]);

  const reset = useCallback(() => setConversation([]), []);

  return { conversation, send, reset, loading, error } as const;
}

export default useChatAgent;

import React, { useState } from 'react';
import useChatAgent from '../../hooks/useChatAgent';

type Props = {
  onAction?: (action: any) => void; // receive action objects when model suggests UI actions
};

export const ChatAgent: React.FC<Props> = ({ onAction }) => {
  const { conversation, send, loading, error } = useChatAgent();
  const [input, setInput] = useState('');

  const handleSend = async () => {
    if (!input.trim()) return;
    try {
      const { assistantOutput } = await send(input, { maxTokens: 250 });
      // If assistantOutput contains an action, call onAction
      if (assistantOutput && assistantOutput.action && onAction) {
        onAction(assistantOutput.action);
      }
    } catch (e) {
      // handled by hook
    } finally {
      setInput('');
    }
  };

  return (
    <div className="chat-agent card">
      <div className="card-body">
        <div className="conversation" style={{ maxHeight: 300, overflow: 'auto' }}>
          {conversation.map((m, i) => (
            <div key={i} className={`msg ${m.role}`}><strong>{m.role}:</strong> {m.text}</div>
          ))}
        </div>

        {error && <div className="text-danger">{error}</div>}

        <div className="input-row" style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask the Sales assistant..." style={{ flex: 1 }} />
          <button onClick={handleSend} disabled={loading}>{loading ? '...' : 'Send'}</button>
        </div>
      </div>
    </div>
  );
};

export default ChatAgent;

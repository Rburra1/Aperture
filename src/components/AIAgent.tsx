import { useState, useRef, useEffect } from 'react';
import type { Service } from '../lib/types';

interface AgentMessage {
  role: 'user' | 'assistant';
  content: string;
  // Optional list of service IDs the assistant flagged as relevant.
  serviceRefs?: string[];
}

interface Props {
  services: Service[];
  onServiceClick: (service: Service) => void;
}

const SUGGESTIONS = [
  'I need to onboard a new wet-lab scientist starting in two weeks. What do I need?',
  "We're getting a new HPLC instrument that needs to feed data into the lab data lake. Where do I start?",
  'A user thinks they clicked a phishing link. What service do I open and how fast?',
  "We're evaluating a new SaaS platform for clinical trial monitoring. What's the standard pathway?",
];

// Format an assistant message: render bold, inline-code, and trailing service pills.
function renderMessageBody(msg: AgentMessage, services: Service[], onClick: (s: Service) => void) {
  // Strip any leading or trailing whitespace and normalize.
  const text = msg.content.trim();
  // Replace **bold** segments with <strong> tags (very small markdown subset).
  const parts: React.ReactNode[] = [];
  const regex = /\*\*([^*]+)\*\*/g;
  let lastIdx = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > lastIdx) parts.push(<span key={key++}>{text.slice(lastIdx, m.index)}</span>);
    parts.push(<strong key={key++}>{m[1]}</strong>);
    lastIdx = m.index + m[0].length;
  }
  if (lastIdx < text.length) parts.push(<span key={key++}>{text.slice(lastIdx)}</span>);

  const refs = (msg.serviceRefs || [])
    .map((id) => services.find((s) => s.id === id))
    .filter((s): s is Service => Boolean(s));

  return (
    <div className="agent-msg-body">
      {parts}
      {refs.length > 0 && (
        <div className="agent-msg-services">
          {refs.map((s) => (
            <button
              type="button"
              key={s.id}
              className="agent-msg-service-pill"
              onClick={() => onClick(s)}
            >
              <span className="agent-msg-service-id">{s.id}</span>
              <span>{s.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function AIAgent({ services, onServiceClick }: Props) {
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Keep the conversation auto-scrolled to the latest message.
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, busy]);

  async function send(prompt: string) {
    const text = prompt.trim();
    if (!text || busy) return;

    const next: AgentMessage[] = [...messages, { role: 'user', content: text }];
    setMessages(next);
    setInput('');
    setBusy(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: next.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || `Request failed (${response.status})`);
      }

      const data = (await response.json()) as { content: string; serviceRefs: string[] };

      setMessages([
        ...next,
        { role: 'assistant', content: data.content, serviceRefs: data.serviceRefs },
      ]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setMessages([
        ...next,
        {
          role: 'assistant',
          content: `Sorry — I couldn't reach the agent. (${msg})`,
        },
      ]);
    } finally {
      setBusy(false);
      // Refocus for fast follow-up.
      requestAnimationFrame(() => textareaRef.current?.focus());
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  }

  return (
    <div className="agent">
      <div className="agent-header">
        <div className="agent-title">
          <span className="agent-pulse" aria-hidden="true" />
          Service Discovery Agent
        </div>
        <div className="agent-model">claude-haiku-4-5</div>
      </div>

      <div className="agent-body" ref={bodyRef}>
        {messages.length === 0 && (
          <div className="agent-empty">
            Describe a stakeholder request in plain language. The agent maps it to relevant catalog
            entries, surfaces the right SLA, and drafts a starting ticket.
            <div className="agent-empty-prompt">
              {SUGGESTIONS.map((s) => (
                <button
                  type="button"
                  key={s}
                  className="agent-suggestion"
                  onClick={() => send(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`agent-msg ${msg.role}`}>
            <div className="agent-msg-avatar">{msg.role === 'user' ? 'YOU' : 'AI'}</div>
            {renderMessageBody(msg, services, onServiceClick)}
          </div>
        ))}

        {busy && (
          <div className="agent-msg assistant">
            <div className="agent-msg-avatar">AI</div>
            <div className="agent-msg-body">
              <div className="agent-thinking" aria-label="thinking">
                <span /><span /><span />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="agent-input">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Describe what you need from IT..."
          rows={2}
          disabled={busy}
        />
        <button
          type="button"
          className="agent-send"
          onClick={() => send(input)}
          disabled={busy || !input.trim()}
        >
          {busy ? 'Sending' : 'Send'}
        </button>
      </div>
    </div>
  );
}

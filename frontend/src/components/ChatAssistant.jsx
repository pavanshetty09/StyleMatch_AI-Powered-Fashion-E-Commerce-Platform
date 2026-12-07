import React, { useEffect, useRef, useState } from 'react';
import { Bot, Mail, Send, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const greeting = {
  role: 'assistant',
  content: 'Hi! I’m your StyleMatch fashion assistant. Ask me about outfits, colors, or what to wear for an occasion.'
};

export default function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([greeting]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [recipient, setRecipient] = useState('');
  const [confirmEmail, setConfirmEmail] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailStatus, setEmailStatus] = useState('');
  const [emailError, setEmailError] = useState('');
  const { isAuthenticated, user } = useAuth();
  const transcriptEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [isOpen, messages, sending, error]);

  useEffect(() => {
    setRecipient(user?.email || '');
  }, [user?.email]);

  const latestAssistantReply = [...messages]
    .reverse()
    .find((message) => message.role === 'assistant' && message.content !== greeting.content)?.content;

  const sendMessage = async (event) => {
    event.preventDefault();
    const message = input.trim();
    if (!message || sending) return;

    const history = messages.slice(-8).map(({ role, content }) => ({ role, content }));
    setMessages((current) => [...current, { role: 'user', content: message }]);
    setInput('');
    setError('');
    setSending(true);

    try {
const response = await fetch(
  'https://stylematch-ai-oregon.onrender.com/gradio_api/run/chat',
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      data: [message, history],
    }),
  }
);

if (!response.ok) {
  throw new Error('The AI assistant is unavailable. Please try again.');
}

const result = await response.json();
const reply = result.data?.[0];

if (!reply) {
  throw new Error('The AI assistant returned an empty response.');
}

setMessages((current) => [...current, { role: 'assistant', content: reply }]);
} catch (requestError) {
  console.error('AI Assistant Error:', requestError);
  setError(requestError.message || 'The assistant is unavailable right now. Please try again shortly.');
    } finally {
      setSending(false);
    }
  };

  const sendLatestReplyByEmail = async (event) => {
    event.preventDefault();
    if (!isAuthenticated || !latestAssistantReply || !confirmEmail || sendingEmail) return;

    setSendingEmail(true);
    setEmailError('');
    setEmailStatus('');

    try {
      await api.post('/assistant/email', {
        recipient: recipient.trim(),
        content: latestAssistantReply,
      });
      setEmailStatus('The latest assistant reply was sent.');
      setConfirmEmail(false);
    } catch (requestError) {
      setEmailError(
        requestError.response?.data?.message ||
        'Could not send the email. Please try again.'
      );
    } finally {
      setSendingEmail(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[70] flex flex-col items-end gap-3">
      {isOpen && (
        <section
          aria-label="StyleMatch fashion assistant"
          className="flex h-[min(42rem,calc(100vh-7rem))] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-2xl"
        >
          <header className="flex items-center justify-between bg-black px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
                <Sparkles size={18} className="text-amber-300" />
              </div>
              <div>
                <h2 className="text-sm font-semibold">StyleMatch Assistant</h2>
                <p className="text-[10px] text-neutral-300">Your personal fashion guide</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close fashion assistant"
              className="rounded p-1 text-neutral-300 hover:bg-white/10 hover:text-white"
            >
              <X size={18} />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#faf9f6] p-3" aria-live="polite">
            {messages.map((message, index) => (
              <div
                key={`${index}-${message.role}`}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <p className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-3 py-2 text-xs leading-relaxed ${
                  message.role === 'user'
                    ? 'rounded-br-sm bg-black text-white'
                    : 'rounded-bl-sm border border-neutral-200 bg-white text-neutral-800'
                }`}>
                  {message.content}
                </p>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <p className="rounded-xl rounded-bl-sm border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-500">
                  Thinking...
                </p>
              </div>
            )}
            {error && <p role="alert" className="text-xs text-rose-700">{error}</p>}
            <div ref={transcriptEndRef} />
          </div>

          <div className="border-t border-neutral-200 bg-white p-3">
            {isAuthenticated && latestAssistantReply ? (
              <form onSubmit={sendLatestReplyByEmail} className="mb-3 space-y-2 border-b border-neutral-100 pb-3">
                <label htmlFor="assistant-email-recipient" className="block text-xs font-medium text-neutral-700">
                  Email the latest reply
                </label>
                <div className="flex gap-2">
                  <input
                    id="assistant-email-recipient"
                    type="email"
                    required
                    maxLength={254}
                    value={recipient}
                    onChange={(event) => {
                      setRecipient(event.target.value);
                      setConfirmEmail(false);
                      setEmailStatus('');
                    }}
                    placeholder="name@example.com"
                    className="min-w-0 flex-1 rounded-lg border border-neutral-200 px-3 py-2 text-xs outline-none focus:border-neutral-500"
                  />
                  <button
                    type="submit"
                    disabled={!recipient.trim() || !confirmEmail || sendingEmail}
                    className="flex items-center gap-1 rounded-lg bg-neutral-800 px-3 py-2 text-xs text-white hover:bg-black disabled:cursor-not-allowed disabled:bg-neutral-300"
                  >
                    <Mail size={14} />
                    {sendingEmail ? 'Sending' : 'Email'}
                  </button>
                </div>
                <label className="flex items-start gap-2 text-[10px] leading-relaxed text-neutral-500">
                  <input
                    type="checkbox"
                    checked={confirmEmail}
                    onChange={(event) => setConfirmEmail(event.target.checked)}
                    className="mt-0.5"
                  />
                  I confirm sending the latest assistant reply to this address.
                </label>
                {emailStatus && <p role="status" className="text-[10px] text-emerald-700">{emailStatus}</p>}
                {emailError && <p role="alert" className="text-[10px] text-rose-700">{emailError}</p>}
              </form>
            ) : !isAuthenticated ? (
              <p className="mb-3 border-b border-neutral-100 pb-3 text-[10px] text-neutral-500">
                Sign in to email an assistant reply.
              </p>
            ) : null}
            <form onSubmit={sendMessage}>
              <div className="flex items-end gap-2">
                <label htmlFor="assistant-message" className="sr-only">Message the fashion assistant</label>
                <textarea
                  id="assistant-message"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault();
                      event.currentTarget.form.requestSubmit();
                    }
                  }}
                  maxLength={1000}
                  rows={1}
                  placeholder="Ask for styling advice..."
                  className="max-h-24 min-h-10 flex-1 resize-y rounded-lg border border-neutral-200 px-3 py-2 text-xs outline-none focus:border-neutral-500"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || sending}
                  aria-label="Send message"
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-black text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
                >
                  <Send size={16} />
                </button>
              </div>
              <p className="mt-2 text-[10px] text-neutral-400">Messages are handled by the StyleMatch AI assistant. Don’t share passwords or payment details; your orders aren’t available in chat.</p>
            </form>
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? 'Close fashion assistant' : 'Open fashion assistant'}
        aria-expanded={isOpen}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-black text-white shadow-lg transition-transform hover:scale-105"
      >
        {isOpen ? <X size={22} /> : <Bot size={23} />}
      </button>
    </div>
  );
}

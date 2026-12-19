import { Bot, MessageSquare, RotateCcw, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { CONTACT_INFO } from '../data/portfolioData';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

interface PortfolioChatbotProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onJumpToContact: () => void;
}

const INITIAL_BOT_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Hello — I am the OLSTECH assistant. Ask me about Olusegun Samson’s projects (like PremierNews, MyTrip, Veloce Fintech, or VOGUE HOUSE), his five disciplines, tools, or how to get in touch.',
};

const QUICK_PROMPTS = [
  'What projects are in your portfolio?',
  'Tell me about your CAD & BIM skills',
  'How can I contact Olusegun?',
];

export function PortfolioChatbot({
  isOpen,
  onToggle,
  onClose,
  onJumpToContact,
}: PortfolioChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_BOT_MESSAGE]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 80);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, messages.length]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  async function sendChatMessage(rawText: string) {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          sessionId: sessionId || undefined,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        sessionId?: string;
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            text:
              data.error ||
              'Unable to respond right now. You can also reach Olusegun directly via Email or WhatsApp.',
            isError: true,
          },
        ]);
        return;
      }

      if (data.sessionId) {
        setSessionId(data.sessionId);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply!,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: 'Network error while reaching the chatbot. Please try again or use the contact form.',
          isError: true,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendChatMessage(input);
  }

  function handleResetChat() {
    setSessionId(null);
    setMessages([INITIAL_BOT_MESSAGE]);
    setInput('');
  }

  return (
    <div className="fixed right-3 bottom-3 z-50 sm:right-6 sm:bottom-6">
      {isOpen && (
        <section
          aria-label="OLSTECH Portfolio Chatbot"
          className="mb-3 flex h-[min(500px,72dvh)] w-[calc(100vw-1.5rem)] max-w-[390px] flex-col border border-[#398BFF]/45 bg-[#101216] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.92)]"
        >
          {/* Chatbot Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[#C4CBD3]/15 bg-[#141922] px-4 py-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#398BFF]/50 bg-[#172331] text-[#398BFF]">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-[#F2F0EB]">
                  OLSTECH Assistant
                </p>
                <p className="truncate font-mono text-[10px] uppercase tracking-[0.12em] text-[#398BFF]">
                  Portfolio Chatbot
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleResetChat}
                aria-label="Reset conversation"
                title="Reset conversation"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#C4CBD3]/20 text-[#C4CBD3] transition-precision hover:border-[#398BFF] hover:text-[#F2F0EB]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close chatbot"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#C4CBD3]/20 text-[#F2F0EB] transition-precision hover:border-[#398BFF] hover:text-[#398BFF]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4 blueprint-grid">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] border px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? 'border-[#398BFF] bg-[#172331] text-[#F2F0EB]'
                        : msg.isError
                          ? 'border-[#F28B32]/60 bg-[#231914] text-[#F2F0EB]'
                          : 'border-[#C4CBD3]/20 bg-[#141922] text-[#C4CBD3]'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex justify-start">
                <div className="border border-[#C4CBD3]/20 bg-[#141922] px-3.5 py-2 font-mono text-xs text-[#398BFF]">
                  Thinking...
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Quick Starter Prompts (before first user question) */}
          {messages.length === 1 && !isSending && (
            <div className="border-t border-[#C4CBD3]/12 bg-[#12161d] px-3 py-2.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#C4CBD3]/60">
                Suggested Questions
              </p>
              <div className="mt-2 flex flex-col gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendChatMessage(prompt)}
                    className="cursor-pointer border border-[#C4CBD3]/18 bg-[#101216]/80 px-2.5 py-1.5 text-left text-xs text-[#C4CBD3] transition-precision hover:border-[#398BFF] hover:text-[#F2F0EB]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input & Direct Contact Handoff */}
          <div className="border-t border-[#C4CBD3]/15 bg-[#141922] p-3">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                maxLength={1000}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about projects, skills, or contact..."
                aria-label="Message OLSTECH chatbot"
                className="min-h-10 flex-1 border border-[#C4CBD3]/20 bg-[#101216] px-3 py-2 text-sm text-[#F2F0EB] placeholder:text-[#C4CBD3]/40 focus:border-[#398BFF] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSending || input.trim().length === 0}
                aria-label="Send chat message"
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center bg-[#398BFF] text-[#101216] transition-precision hover:bg-[#5ca0ff] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-[#C4CBD3]/65">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJumpToContact();
                }}
                className="cursor-pointer hover:text-[#398BFF]"
              >
                Open Contact Form →
              </button>
              <a
                href={CONTACT_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#F28B32]"
              >
                <MessageSquare className="h-3 w-3" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Floating Chatbot Launcher */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close OLSTECH chatbot' : 'Open OLSTECH chatbot'}
          className={`inline-flex min-h-12 cursor-pointer items-center gap-2.5 border px-4 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] shadow-[0_14px_34px_-10px_rgba(0,0,0,0.85)] transition-precision focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] ${
            isOpen
              ? 'border-[#F28B32] bg-[#141922] text-[#F28B32]'
              : 'border-[#398BFF] bg-[#398BFF] text-[#101216] hover:bg-[#5ca0ff]'
          }`}
        >
          {isOpen ? (
            <>
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Close Chat</span>
            </>
          ) : (
            <>
              <Bot className="h-4 w-4" aria-hidden="true" />
              <span>OLSTECH Chatbot</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Send, Sparkles, RotateCcw } from 'lucide-react';
import { ChatMessage, SkillLevel } from '../types/codebuddy';
import { InteractiveLearningIcon } from './BrandLogos';
import { SafeRichText } from './MarkdownCode';

interface InteractiveAssistantProps {
  language: string;
  level: SkillLevel;
  topicTitle: string;
  externalPrompt?: { text: string; id: number } | null;
}

const QUICK_PROMPTS = [
  {
    label: 'Simplify Explanation',
    prompt: 'Can you explain this concept in much simpler words, as if I am hearing it for the very first time?',
  },
  {
    label: 'Real-World Analogy',
    prompt: 'Give me an everyday real-world analogy that makes this concept easy to picture.',
  },
  {
    label: 'Another Example',
    prompt: 'Show me one more short, practical code example for this topic with line-by-line notes.',
  },
  {
    label: 'Quiz Me',
    prompt: 'Ask me one quick check-in question about this topic and wait for my answer before revealing the solution.',
  },
];

export const InteractiveAssistant: React.FC<InteractiveAssistantProps> = ({
  language,
  level,
  topicTitle,
  externalPrompt,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hi! I'm your **CODEBUDDY** learning assistant for **${topicTitle}** in **${language}** (${level}). Ask me anything, or use a quick action below for a simpler explanation or real-world analogy.`,
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastExternalIdRef = useRef<number | null>(null);

  useEffect(() => {
    setMessages([
      {
        id: `intro-${topicTitle}-${language}`,
        role: 'assistant',
        text: `Ready to explore **${topicTitle}** in **${language}** (${level}). Ask any question whenever something feels unclear!`,
        timestamp: Date.now(),
      },
    ]);
    setError(null);
  }, [language, level, topicTitle]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: Date.now(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'learning',
          language,
          level,
          topic: topicTitle,
          message: trimmed,
          history: nextMessages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not reach AI assistant.');
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (externalPrompt && externalPrompt.id !== lastExternalIdRef.current) {
      lastExternalIdRef.current = externalPrompt.id;
      void sendMessage(externalPrompt.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt]);

  const handleReset = () => {
    setMessages([
      {
        id: `reset-${Date.now()}`,
        role: 'assistant',
        text: `Fresh conversation started for **${topicTitle}** (${language} · ${level}). What would you like to ask?`,
        timestamp: Date.now(),
      },
    ]);
    setError(null);
  };

  return (
    <aside
      aria-label="Interactive AI Learning Assistant"
      className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/95 overflow-hidden h-[560px] lg:h-[calc(100vh-11rem)] lg:sticky lg:top-24"
    >
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-900">
        <div className="flex items-center gap-3 min-w-0">
          <InteractiveLearningIcon className="w-9 h-9 shrink-0" />
          <div className="min-w-0">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
              Interactive AI Assistant
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {language} · {level}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          title="Clear conversation"
          aria-label="Clear conversation"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Prompts */}
      <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5 bg-white dark:bg-slate-900">
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp.label}
            type="button"
            disabled={loading}
            onClick={() => void sendMessage(qp.prompt)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-blue-400 dark:hover:border-cyan-500 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3 h-3 text-blue-600 dark:text-cyan-400" />
            <span>{qp.label}</span>
          </button>
        ))}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mb-1">
              {msg.role === 'user' ? 'You' : 'CODEBUDDY'}
            </span>
            <div
              className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white text-sm leading-relaxed'
                  : 'bg-slate-100 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70'
              }`}
            >
              {msg.role === 'user' ? (
                <p className="whitespace-pre-wrap">{msg.text}</p>
              ) : (
                <SafeRichText text={msg.text} />
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 py-1">
            <Loader2 className="w-4 h-4 animate-spin text-blue-600 dark:text-cyan-400" />
            <span>Thinking through a clear explanation...</span>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-3 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask anything about ${topicTitle}...`}
          className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white transition-colors cursor-pointer shrink-0"
          aria-label="Send question"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </aside>
  );
};

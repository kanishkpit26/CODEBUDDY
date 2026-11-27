import React, { useEffect, useRef, useState } from 'react';
import { Loader2, RotateCcw, Send, Sparkles } from 'lucide-react';
import { CORE_LANGUAGES, EXPANDABLE_LANGUAGES } from '../data/curriculum';
import { ChatMessage, SkillLevel, TeachingStyle } from '../types/codebuddy';
import { TeachingModeIcon } from './BrandLogos';
import { SafeRichText } from './MarkdownCode';

interface TeachingModeProps {
  defaultLanguage: string;
  defaultLevel: SkillLevel;
  onSessionRecorded: (language: string, topic: string) => void;
}

const TEACHING_STYLES: { id: TeachingStyle; desc: string }[] = [
  { id: 'Step-by-Step Tutor', desc: 'Breaks concepts into clear numbered stages' },
  { id: 'Socratic Guide', desc: 'Guides you with thoughtful questions' },
  { id: 'Analogy-First', desc: 'Uses everyday real-world comparisons' },
  { id: 'Code-Along Coach', desc: 'Teaches through small runnable examples' },
];

const TOPIC_SUGGESTIONS = [
  'Recursion and Call Stack',
  'Pointers vs References',
  'Async & Promises',
  'Object-Oriented Inheritance',
  'Time Complexity (Big-O)',
  'Loops & Nested Iteration',
];

export const TeachingMode: React.FC<TeachingModeProps> = ({
  defaultLanguage,
  defaultLevel,
  onSessionRecorded,
}) => {
  const [language, setLanguage] = useState(defaultLanguage || 'Python');
  const [level, setLevel] = useState<SkillLevel>(defaultLevel || 'Beginner');
  const [style, setStyle] = useState<TeachingStyle>('Step-by-Step Tutor');
  const [topicFocus, setTopicFocus] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'teach-welcome',
      role: 'assistant',
      text: `Hello! I am your personal **CODEBUDDY AI Teacher**. Pick a concept below or type any programming topic you want to master—I will tailor every explanation to your **${defaultLevel || 'Beginner'}** level in **${defaultLanguage || 'Python'}**.`,
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recordedOnceRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const allLanguages = [...CORE_LANGUAGES.map((l) => l.name), ...EXPANDABLE_LANGUAGES];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const askTeacher = async (promptText: string, customTopic?: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const activeTopic = customTopic || topicFocus || trimmed.slice(0, 60);
    if (customTopic) setTopicFocus(customTopic);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: Date.now(),
    };
    const nextMsgs = [...messages, userMsg];
    setMessages(nextMsgs);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'teaching',
          language,
          level,
          topic: activeTopic,
          teachingStyle: style,
          message: trimmed,
          history: nextMsgs.slice(-10).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Teacher could not respond.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          timestamp: Date.now(),
        },
      ]);

      if (!recordedOnceRef.current) {
        recordedOnceRef.current = true;
        onSessionRecorded(language, activeTopic);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Teacher.');
    } finally {
      setLoading(false);
    }
  };

  const resetSession = () => {
    recordedOnceRef.current = false;
    setTopicFocus('');
    setError(null);
    setMessages([
      {
        id: `reset-${Date.now()}`,
        role: 'assistant',
        text: `New tutoring session ready! Language: **${language}** · Level: **${level}** · Style: **${style}**. What would you like me to teach you first?`,
        timestamp: Date.now(),
      },
    ]);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Mode Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <TeachingModeIcon className="w-12 h-12 shrink-0" />
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
              Teaching Mode
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Your personal AI programming teacher tailored to your skill level and learning style.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={resetSession}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>New Session</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Configuration Deck */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-6">
          <div className="space-y-2">
            <label
              htmlFor="teach-language"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Programming Language
            </label>
            <select
              id="teach-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
            >
              {allLanguages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Your Skill Level
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              {(['Beginner', 'Intermediate', 'Advanced'] as SkillLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    level === lvl
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Teaching Style
            </span>
            <div className="space-y-2">
              {TEACHING_STYLES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStyle(item.id)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                    style === item.id
                      ? 'border-purple-600 dark:border-purple-400 bg-purple-50 dark:bg-purple-950/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-purple-400'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{item.id}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Suggested Topics to Start
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TOPIC_SUGGESTIONS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    void askTeacher(
                      `Teach me "${topic}" in ${language} at a ${level} level using the ${style} approach.`,
                      topic
                    )
                  }
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-purple-500 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Interactive Classroom */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-[640px] overflow-hidden">
          {/* Adaptive Controls */}
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {language} · {level} · {style}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Explain Simpler', prompt: 'Please simplify that explanation even more with a beginner-friendly analogy.' },
                { label: 'Go Deeper', prompt: 'Got it! Take me one level deeper and show edge cases or internals.' },
                { label: 'Check My Understanding', prompt: 'Ask me a short question to check if I understood this concept properly.' },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  disabled={loading}
                  onClick={() => void askTeacher(btn.prompt)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-purple-500 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                  <span>{btn.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Chat Feed */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mb-1">
                  {msg.role === 'user' ? 'Student' : 'AI Teacher'}
                </span>
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-purple-600 text-white text-sm leading-relaxed'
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
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-purple-600 dark:text-purple-400" />
                <span>Preparing your personalized lesson step...</span>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-3 text-xs text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void askTeacher(input);
            }}
            className="p-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask your ${language} teacher anything (e.g., "Teach me how loops work")...`}
              className="flex-1 min-w-0 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-600"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer shrink-0"
            >
              <span>Send</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

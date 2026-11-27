import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import {
  CORE_LANGUAGES,
  EXPANDABLE_LANGUAGES,
  STARTER_LESSONS,
  getTopicsForLanguage,
} from '../data/curriculum';
import {
  ExecutionStep,
  SkillLevel,
  StructuredLesson,
  StudentProgress,
} from '../types/codebuddy';
import { getCachedLesson, setCachedLesson } from '../utils/storage';
import { LearningModeIcon } from './BrandLogos';
import { InteractiveAssistant } from './InteractiveAssistant';
import { CodeBlock } from './MarkdownCode';

interface LearningModeProps {
  progress: StudentProgress;
  onUpdatePreferences: (language: string, level: SkillLevel) => void;
  onCompleteLesson: (language: string, topicId: string, topicTitle: string) => void;
  onRecordQuiz: (
    language: string,
    topicId: string,
    topicTitle: string,
    score: number,
    total: number
  ) => void;
}

type StudyTab = 'theory' | 'examples' | 'execution' | 'practice' | 'all';

const LEVELS: { id: SkillLevel; summary: string }[] = [
  {
    id: 'Beginner',
    summary: 'Clear foundations, plain-English explanations, and step-by-step basics.',
  },
  {
    id: 'Intermediate',
    summary: 'Deeper mechanics, edge cases, idiomatic patterns, and real-world workflows.',
  },
  {
    id: 'Advanced',
    summary: 'Performance trade-offs, memory/runtime internals, and architectural mastery.',
  },
];

function normalizeLesson(raw: Partial<StructuredLesson> | null | undefined): StructuredLesson {
  return {
    conceptIntroduction: raw?.conceptIntroduction || '',
    simpleDefinition: raw?.simpleDefinition || '',
    whyItIsUsed: raw?.whyItIsUsed || '',
    howItWorks: raw?.howItWorks || '',
    syntax: raw?.syntax || '',
    stepByStepExplanation: Array.isArray(raw?.stepByStepExplanation) ? raw.stepByStepExplanation : [],
    simpleExample: {
      title: raw?.simpleExample?.title || 'Example',
      code: raw?.simpleExample?.code || '',
      caption: raw?.simpleExample?.caption || '',
    },
    realWorldExample: {
      scenario: raw?.realWorldExample?.scenario || 'Real-World Application',
      code: raw?.realWorldExample?.code || '',
      explanation: raw?.realWorldExample?.explanation || '',
    },
    executionSteps: Array.isArray(raw?.executionSteps) ? raw.executionSteps : [],
    expectedOutput: raw?.expectedOutput || '',
    commonMistakes: Array.isArray(raw?.commonMistakes) ? raw.commonMistakes : [],
    practiceQuestions: Array.isArray(raw?.practiceQuestions) ? raw.practiceQuestions : [],
    knowledgeCheck: Array.isArray(raw?.knowledgeCheck)
      ? raw.knowledgeCheck.map((q) => ({
          question: q?.question || '',
          options: Array.isArray(q?.options) ? q.options : [],
          correctIndex: typeof q?.correctIndex === 'number' ? q.correctIndex : 0,
          explanation: q?.explanation || '',
        }))
      : [],
  };
}

export const LearningMode: React.FC<LearningModeProps> = ({
  progress,
  onUpdatePreferences,
  onCompleteLesson,
  onRecordQuiz,
}) => {
  const [step, setStep] = useState<'language' | 'level' | 'dashboard'>('language');
  const [selectedLanguage, setSelectedLanguage] = useState<string>(progress.preferredLanguage || 'Python');
  const [showOtherLangs, setShowOtherLangs] = useState(false);
  const [customLanguageInput, setCustomLanguageInput] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<SkillLevel>(progress.preferredLevel || 'Beginner');

  const topics = getTopicsForLanguage(selectedLanguage);
  const [activeTopicId, setActiveTopicId] = useState<string>(topics[0].id);
  const activeTopic = topics.find((t) => t.id === activeTopicId) || topics[0];

  const [studyTab, setStudyTab] = useState<StudyTab>('theory');
  const [lesson, setLesson] = useState<StructuredLesson | null>(null);
  const [lessonLoading, setLessonLoading] = useState(false);
  const [lessonError, setLessonError] = useState<string | null>(null);

  // Interactive Execution Simulator state (Section I)
  const [execSteps, setExecSteps] = useState<ExecutionStep[]>([]);
  const [execOutput, setExecOutput] = useState('');
  const [execIndex, setExecIndex] = useState(0);
  const [isPlayingTrace, setIsPlayingTrace] = useState(false);
  const [tracingCustom, setTracingCustom] = useState(false);

  // Practice hints/answers & Knowledge Check state (Sections L & M)
  const [openHints, setOpenHints] = useState<Record<number, boolean>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<number, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Assistant trigger from lesson cards
  const [assistantPrompt, setAssistantPrompt] = useState<{ text: string; id: number } | null>(null);
  const [mobileAssistantOpen, setMobileAssistantOpen] = useState(false);

  const askAssistant = (promptText: string) => {
    setAssistantPrompt({ text: promptText, id: Date.now() });
    setMobileAssistantOpen(true);
  };

  const fetchLesson = async (
    lang: string,
    lvl: SkillLevel,
    topicId: string,
    topicTitle: string,
    topicNum: number,
    forceRefresh = false
  ) => {
    setLessonError(null);
    setOpenHints({});
    setOpenSolutions({});
    setQuizAnswers({});
    setQuizSubmitted(false);
    setExecIndex(0);
    setIsPlayingTrace(false);

    const key = `${lang}:${lvl}:${topicId}`;
    if (!forceRefresh) {
      if (STARTER_LESSONS[key]) {
        const starter = normalizeLesson(STARTER_LESSONS[key]);
        setLesson(starter);
        setExecSteps(starter.executionSteps);
        setExecOutput(starter.expectedOutput);
        return;
      }
      const cached = getCachedLesson(lang, lvl, topicId);
      if (cached) {
        const normalizedCached = normalizeLesson(cached);
        setLesson(normalizedCached);
        setExecSteps(normalizedCached.executionSteps);
        setExecOutput(normalizedCached.expectedOutput);
        return;
      }
    }

    setLessonLoading(true);
    try {
      const res = await fetch('/api/ai/lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: lang,
          level: lvl,
          topicTitle,
          topicNumber: topicNum,
          forceRefresh,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load lesson.');
      }
      const loaded = normalizeLesson(data.lesson as StructuredLesson);
      setLesson(loaded);
      setExecSteps(loaded.executionSteps);
      setExecOutput(loaded.expectedOutput);
      setCachedLesson(lang, lvl, topicId, loaded);
    } catch (err) {
      setLessonError(err instanceof Error ? err.message : 'Unable to load lesson.');
      setLesson(null);
    } finally {
      setLessonLoading(false);
    }
  };

  useEffect(() => {
    if (step !== 'dashboard') return;
    void fetchLesson(
      selectedLanguage,
      selectedLevel,
      activeTopic.id,
      activeTopic.title,
      activeTopic.number
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, selectedLanguage, selectedLevel, activeTopicId]);

  useEffect(() => {
    if (!isPlayingTrace || execSteps.length === 0) return;
    const timer = window.setInterval(() => {
      setExecIndex((prev) => {
        if (prev >= execSteps.length - 1) {
          setIsPlayingTrace(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1100);
    return () => window.clearInterval(timer);
  }, [isPlayingTrace, execSteps.length]);

  const handleRunLiveTrace = async () => {
    if (!lesson || tracingCustom) return;
    setTracingCustom(true);
    try {
      const res = await fetch('/api/ai/run-trace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: selectedLanguage,
          code: lesson.simpleExample.code,
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.steps) && data.steps.length > 0) {
        setExecSteps(data.steps);
        setExecOutput(data.expectedOutput || lesson.expectedOutput);
        setExecIndex(0);
        setIsPlayingTrace(true);
      }
    } catch {
      // Keep existing trace if live trace fails
    } finally {
      setTracingCustom(false);
    }
  };

  const completedTopicIds = progress.completedLessons[selectedLanguage] || [];
  const isCurrentTopicCompleted = completedTopicIds.includes(activeTopic.id);

  // STEP 1: Language Selection
  if (step === 'language') {
    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="flex items-center gap-4">
          <LearningModeIcon className="w-12 h-12 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-blue-600 dark:text-cyan-400">
              Step 1 of 2 · Language Selection
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white">
              Which programming language would you like to learn?
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CORE_LANGUAGES.map((lang) => {
            const isSelected = selectedLanguage.toLowerCase() === lang.name.toLowerCase();
            return (
              <button
                key={lang.id}
                type="button"
                onClick={() => {
                  setSelectedLanguage(lang.name);
                  setStep('level');
                }}
                className={`text-left rounded-2xl border p-5 transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'border-blue-600 dark:border-cyan-400 bg-blue-50/70 dark:bg-blue-950/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-400 dark:hover:border-cyan-500'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-display text-xl font-bold ${lang.accentColor}`}>
                    {lang.name}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{lang.tagline}</p>
              </button>
            );
          })}

          {/* Expandable Other Languages Card */}
          <button
            type="button"
            onClick={() => setShowOtherLangs((prev) => !prev)}
            className="text-left rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 p-5 hover:border-blue-500 dark:hover:border-cyan-400 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Other Languages
              </span>
              {showOtherLangs ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              TypeScript, Go, Rust, SQL, Swift, Kotlin, or enter any language.
            </p>
          </button>
        </div>

        {showOtherLangs && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Choose or Type Another Language
            </h2>
            <div className="flex flex-wrap gap-2">
              {EXPANDABLE_LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => {
                    setSelectedLanguage(lang);
                    setStep('level');
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-blue-500 dark:hover:border-cyan-400 text-sm font-medium text-slate-800 dark:text-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {lang}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customLanguageInput.trim()) return;
                setSelectedLanguage(customLanguageInput.trim());
                setStep('level');
              }}
              className="flex flex-col sm:flex-row gap-2 pt-2"
            >
              <input
                type="text"
                value={customLanguageInput}
                onChange={(e) => setCustomLanguageInput(e.target.value)}
                placeholder="Type any language (e.g., Dart, Scala, R, Assembly)..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <button
                type="submit"
                disabled={!customLanguageInput.trim()}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                Continue
              </button>
            </form>
          </div>
        )}
      </section>
    );
  }

  // STEP 2: Knowledge Level Selection
  if (step === 'level') {
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <button
          type="button"
          onClick={() => setStep('language')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-cyan-400 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Language Selection</span>
        </button>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-blue-600 dark:text-cyan-400">
            Step 2 of 2 · {selectedLanguage}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white">
            Select your current knowledge level
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            CODEBUDDY adapts every topic, example, and explanation to fit your experience.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {LEVELS.map((lvl) => {
            const isSelected = selectedLevel === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => {
                  setSelectedLevel(lvl.id);
                  onUpdatePreferences(selectedLanguage, lvl.id);
                  setActiveTopicId(topics[0].id);
                  setStep('dashboard');
                }}
                className={`text-left rounded-2xl border p-6 flex flex-col justify-between gap-6 transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'border-blue-600 dark:border-cyan-400 bg-blue-50/70 dark:bg-blue-950/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-400 dark:hover:border-cyan-500'
                }`}
              >
                <div className="space-y-2">
                  <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                    {lvl.id}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {lvl.summary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-cyan-400">
                  <span>Open {selectedLanguage} Curriculum</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  // STEP 3: Structured Learning Dashboard
  const showTheory = studyTab === 'theory' || studyTab === 'all';
  const showExamples = studyTab === 'examples' || studyTab === 'all';
  const showExecution = studyTab === 'execution' || studyTab === 'all';
  const showPractice = studyTab === 'practice' || studyTab === 'all';

  const currentExecStep = execSteps[execIndex];

  const handleQuizSubmit = () => {
    if (!lesson) return;
    const checks = lesson.knowledgeCheck || [];
    setQuizSubmitted(true);
    const total = checks.length;
    const score = checks.reduce((acc, q, idx) => {
      return acc + (quizAnswers[idx] === q.correctIndex ? 1 : 0);
    }, 0);
    onRecordQuiz(selectedLanguage, activeTopic.id, activeTopic.title, score, total);
    if (score >= Math.ceil(total / 2) && !isCurrentTopicCompleted) {
      onCompleteLesson(selectedLanguage, activeTopic.id, activeTopic.title);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Workspace Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <LearningModeIcon className="w-10 h-10 shrink-0" />
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Learning Mode</span>
              <span aria-hidden="true">·</span>
              <span>{selectedLanguage}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedLevel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {completedTopicIds.length}/{topics.length} completed
              </span>
            </div>
            <h1 className="font-display text-lg sm:text-xl font-bold text-slate-950 dark:text-white">
              {String(activeTopic.number).padStart(2, '0')}. {activeTopic.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStep('language')}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            Change Language
          </button>
          <button
            type="button"
            onClick={() => setStep('level')}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            Change Level
          </button>
          <button
            type="button"
            onClick={() => setMobileAssistantOpen((prev) => !prev)}
            className="lg:hidden px-3.5 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            {mobileAssistantOpen ? 'Hide AI Assistant' : 'Ask AI Assistant'}
          </button>
        </div>
      </div>

      {/* Main 3-Column Learning Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 12 Structured Topics */}
        <nav
          aria-label="Curriculum Topics"
          className="lg:col-span-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1 max-h-[420px] lg:max-h-[calc(100vh-11rem)] overflow-y-auto"
        >
          <div className="px-2.5 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            {selectedLanguage} Curriculum (12 Sections)
          </div>
          {topics.map((topic) => {
            const isActive = topic.id === activeTopic.id;
            const isDone = completedTopicIds.includes(topic.id);
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setActiveTopicId(topic.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl flex items-start gap-2.5 transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <span
                  className={`font-mono text-xs mt-0.5 tabular-nums shrink-0 ${
                    isActive ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {String(topic.number).padStart(2, '0')}
                </span>
                <span className="flex-1 text-xs sm:text-sm font-medium leading-snug">
                  {topic.title}
                </span>
                {isDone && (
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      isActive ? 'text-cyan-200' : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Center: 13-Section Study Stage */}
        <main className="lg:col-span-5 space-y-5 min-w-0">
          {/* Segmented Study Filter */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: 'theory', label: 'A–D Theory' },
                  { id: 'examples', label: 'E–H Syntax' },
                  { id: 'execution', label: 'I–K Execution' },
                  { id: 'practice', label: 'L–M Check' },
                  { id: 'all', label: 'All A–M' },
                ] as { id: StudyTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStudyTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    studyTab === tab.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={lessonLoading}
              onClick={() =>
                void fetchLesson(
                  selectedLanguage,
                  selectedLevel,
                  activeTopic.id,
                  activeTopic.title,
                  activeTopic.number,
                  true
                )
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
              title="Re-generate this lesson with AI"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${lessonLoading ? 'animate-spin' : ''}`} />
              <span>Adapt</span>
            </button>
          </div>

          {lessonLoading && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 dark:text-cyan-400 mx-auto" />
              <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Preparing your {selectedLanguage} lesson for {selectedLevel} level...
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Building all 13 sections (A–M) with interactive execution steps and knowledge checks.
              </p>
            </div>
          )}

          {lessonError && !lessonLoading && (
            <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-6 space-y-3">
              <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300 font-semibold text-sm">
                <AlertTriangle className="w-4 h-4" />
                <span>Could not load this lesson</span>
              </div>
              <p className="text-sm text-rose-700/90 dark:text-rose-300/90">{lessonError}</p>
              <button
                type="button"
                onClick={() =>
                  void fetchLesson(
                    selectedLanguage,
                    selectedLevel,
                    activeTopic.id,
                    activeTopic.title,
                    activeTopic.number,
                    true
                  )
                }
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                Try Again
              </button>
            </div>
          )}

          {lesson && !lessonLoading && (
            <div className="space-y-5">
              {/* SECTIONS A - D: Concept & Theory */}
              {showTheory && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
                  <div className="space-y-2">
                    <h2 className="font-display text-base font-bold text-blue-700 dark:text-cyan-400">
                      A. Concept Introduction
                    </h2>
                    <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                      {lesson.conceptIntroduction}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <h2 className="font-display text-base font-bold text-blue-700 dark:text-cyan-400">
                      B. Simple Definition
                    </h2>
                    <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                      {lesson.simpleDefinition}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <h2 className="font-display text-base font-bold text-blue-700 dark:text-cyan-400">
                      C. Why It Is Used
                    </h2>
                    <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                      {lesson.whyItIsUsed}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-base font-bold text-blue-700 dark:text-cyan-400">
                        D. How It Works
                      </h2>
                      <button
                        type="button"
                        onClick={() =>
                          askAssistant(
                            `Can you give me a simple real-world analogy for how ${activeTopic.title} works in ${selectedLanguage}?`
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Explain with analogy</span>
                      </button>
                    </div>
                    <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                      {lesson.howItWorks}
                    </p>
                  </div>
                </div>
              )}

              {/* SECTIONS E - H: Syntax, Step-by-Step, Simple & Real-World Examples */}
              {showExamples && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
                  <div className="space-y-2">
                    <h2 className="font-display text-base font-bold text-blue-700 dark:text-cyan-400">
                      E. Syntax
                    </h2>
                    <CodeBlock code={lesson.syntax} language={selectedLanguage} />
                  </div>

                  <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
                    <h2 className="font-display text-base font-bold text-blue-700 dark:text-cyan-400">
                      F. Step-by-Step Explanation
                    </h2>
                    <ol className="space-y-2.5">
                      {(lesson.stepByStepExplanation || []).map((stepText, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-200">
                          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-cyan-300 tabular-nums shrink-0">
                            {idx + 1}
                          </span>
                          <span className="leading-relaxed">{stepText}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-base font-bold text-blue-700 dark:text-cyan-400">
                        G. Simple Example — {lesson.simpleExample?.title || 'Example'}
                      </h2>
                      <button
                        type="button"
                        onClick={() =>
                          askAssistant(
                            `Walk me through this ${selectedLanguage} example line by line:\n\`\`\`${selectedLanguage}\n${lesson.simpleExample?.code || ''}\n\`\`\``
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Ask AI about this</span>
                      </button>
                    </div>
                    <CodeBlock code={lesson.simpleExample?.code || ''} language={selectedLanguage} />
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {lesson.simpleExample?.caption || ''}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <h2 className="font-display text-base font-bold text-blue-700 dark:text-cyan-400">
                      H. Real-World Example — {lesson.realWorldExample?.scenario || 'Application'}
                    </h2>
                    <CodeBlock code={lesson.realWorldExample?.code || ''} language={selectedLanguage} />
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {lesson.realWorldExample?.explanation || ''}
                    </p>
                  </div>
                </div>
              )}

              {/* SECTIONS I - K: Interactive Execution, Expected Output, Common Mistakes */}
              {showExecution && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
                  {/* I. Interactive Program Execution */}
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="font-display text-base font-bold text-blue-700 dark:text-cyan-400">
                        I. Program Execution (Interactive Step Trace)
                      </h2>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (execIndex >= execSteps.length - 1) setExecIndex(0);
                            setIsPlayingTrace((prev) => !prev);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          {isPlayingTrace ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          <span>{isPlayingTrace ? 'Pause' : 'Play'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsPlayingTrace(false);
                            setExecIndex((prev) => Math.min(execSteps.length - 1, prev + 1));
                          }}
                          disabled={execIndex >= execSteps.length - 1}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                        >
                          <SkipForward className="w-3.5 h-3.5" />
                          <span>Step</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsPlayingTrace(false);
                            setExecIndex(0);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleRunLiveTrace()}
                          disabled={tracingCustom}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-purple-200 dark:border-purple-800 text-xs font-medium text-purple-700 dark:text-purple-300 cursor-pointer"
                        >
                          {tracingCustom ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5" />
                          )}
                          <span>Re-Trace</span>
                        </button>
                      </div>
                    </div>

                    {currentExecStep && (
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-3">
                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono tabular-nums">
                            Step {currentExecStep.stepNumber} of {execSteps.length}
                          </span>
                          <span>Execution State</span>
                        </div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                          {currentExecStep.lineDescription}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              Memory / Variables
                            </div>
                            <div className="mt-1 font-mono text-xs text-blue-700 dark:text-cyan-300 break-words">
                              {currentExecStep.variables}
                            </div>
                          </div>
                          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              Console Output So Far
                            </div>
                            <pre className="mt-1 font-mono text-xs text-emerald-700 dark:text-emerald-400 whitespace-pre-wrap">
                              {currentExecStep.outputSoFar}
                            </pre>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* J. Expected Output */}
                  <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <h2 className="font-display text-base font-bold text-blue-700 dark:text-cyan-400">
                      J. Expected Output
                    </h2>
                    <pre className="rounded-xl bg-slate-950 text-emerald-400 p-4 font-mono text-xs sm:text-sm overflow-x-auto">
                      {execOutput || lesson.expectedOutput}
                    </pre>
                  </div>

                  {/* K. Common Mistakes */}
                  <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
                    <h2 className="font-display text-base font-bold text-blue-700 dark:text-cyan-400">
                      K. Common Mistakes
                    </h2>
                    <div className="space-y-3">
                      {(lesson.commonMistakes || []).map((item, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2"
                        >
                          <div className="flex items-start gap-2 text-sm font-semibold text-rose-700 dark:text-rose-400">
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{item.mistake}</span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                            Why it fails: {item.whyItFails}
                          </p>
                          <p className="text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-400">
                            Fix: {item.fix}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SECTIONS L - M: Practice Questions & Knowledge Check */}
              {showPractice && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
                  {/* L. Practice Questions */}
                  <div className="space-y-3">
                    <h2 className="font-display text-base font-bold text-blue-700 dark:text-cyan-400">
                      L. Practice Questions
                    </h2>
                    <div className="space-y-3">
                      {(lesson.practiceQuestions || []).map((pq, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 space-y-3"
                        >
                          <p className="text-sm font-medium text-slate-900 dark:text-white">
                            {idx + 1}. {pq.prompt}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenHints((prev) => ({ ...prev, [idx]: !prev[idx] }))
                              }
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                            >
                              <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
                              <span>{openHints[idx] ? 'Hide Hint' : 'Show Hint'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setOpenSolutions((prev) => ({ ...prev, [idx]: !prev[idx] }))
                              }
                              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-blue-700 dark:text-cyan-400 cursor-pointer"
                            >
                              {openSolutions[idx] ? 'Hide Sample Answer' : 'View Sample Answer'}
                            </button>
                          </div>
                          {openHints[idx] && (
                            <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 rounded-lg p-3">
                              Hint: {pq.hint}
                            </p>
                          )}
                          {openSolutions[idx] && (
                            <CodeBlock code={pq.sampleAnswer} language={selectedLanguage} />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* M. Knowledge Check */}
                  <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-base font-bold text-blue-700 dark:text-cyan-400">
                        M. Knowledge Check
                      </h2>
                      {isCurrentTopicCompleted && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Completed</span>
                        </span>
                      )}
                    </div>

                    <div className="space-y-4">
                      {(lesson.knowledgeCheck || []).map((q, qIdx) => {
                        const chosen = quizAnswers[qIdx];
                        return (
                          <div
                            key={qIdx}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                          >
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                              Q{qIdx + 1}. {q.question}
                            </p>
                            <div className="space-y-2">
                              {(q.options || []).map((opt, optIdx) => {
                                const isPicked = chosen === optIdx;
                                const isRight = q.correctIndex === optIdx;
                                let optionStyle =
                                  'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:border-blue-400';

                                if (quizSubmitted) {
                                  if (isRight) {
                                    optionStyle =
                                      'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300';
                                  } else if (isPicked) {
                                    optionStyle =
                                      'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300';
                                  }
                                } else if (isPicked) {
                                  optionStyle =
                                    'border-blue-600 dark:border-cyan-400 bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-cyan-200';
                                }

                                return (
                                  <button
                                    key={optIdx}
                                    type="button"
                                    disabled={quizSubmitted}
                                    onClick={() =>
                                      setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                                    }
                                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${optionStyle}`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                            {quizSubmitted && (
                              <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                                Explanation: {q.explanation}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      {!quizSubmitted ? (
                        <button
                          type="button"
                          onClick={handleQuizSubmit}
                          disabled={
                            (lesson.knowledgeCheck || []).length === 0 ||
                            Object.keys(quizAnswers).length < (lesson.knowledgeCheck || []).length
                          }
                          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
                        >
                          Check Answers
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setQuizAnswers({});
                            setQuizSubmitted(false);
                          }}
                          className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          Retake Quiz
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          onCompleteLesson(selectedLanguage, activeTopic.id, activeTopic.title)
                        }
                        disabled={isCurrentTopicCompleted}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          {isCurrentTopicCompleted ? 'Topic Completed' : 'Mark Topic Complete'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Next / Previous Topic Navigation */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  disabled={activeTopic.number <= 1}
                  onClick={() => {
                    const prevTopic = topics.find((t) => t.number === activeTopic.number - 1);
                    if (prevTopic) setActiveTopicId(prevTopic.id);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Previous Topic</span>
                </button>
                <button
                  type="button"
                  disabled={activeTopic.number >= topics.length}
                  onClick={() => {
                    const nextTopic = topics.find((t) => t.number === activeTopic.number + 1);
                    if (nextTopic) setActiveTopicId(nextTopic.id);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
                >
                  <span>Next Topic</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </main>

        {/* Right: Persistent Interactive AI Learning Assistant */}
        <div className={`lg:col-span-4 ${mobileAssistantOpen ? 'block' : 'hidden lg:block'}`}>
          <InteractiveAssistant
            language={selectedLanguage}
            level={selectedLevel}
            topicTitle={activeTopic.title}
            externalPrompt={assistantPrompt}
          />
        </div>
      </div>
    </div>
  );
};

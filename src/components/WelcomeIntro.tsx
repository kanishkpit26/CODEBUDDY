import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { AppView, StudentProgress } from '../types/codebuddy';
import {
  CodeAnalysisIcon,
  CodeBuddyMark,
  InteractiveLearningIcon,
  LearningModeIcon,
  PracticeModeIcon,
  StudentDashboardIcon,
  TeachingModeIcon,
} from './BrandLogos';

interface WelcomeIntroProps {
  showLoadingIntro: boolean;
  onFinishIntro: () => void;
  onSelectMode: (view: AppView) => void;
  progress: StudentProgress;
}

const BRAND_LETTERS = ['C', 'O', 'D', 'E', 'B', 'U', 'D', 'D', 'Y'];
const LOADING_MESSAGES = [
  'Preparing your coding space...',
  'Getting your AI assistant ready...',
  'Almost there!',
];

export const WelcomeIntro: React.FC<WelcomeIntroProps> = ({
  showLoadingIntro,
  onFinishIntro,
  onSelectMode,
  progress,
}) => {
  const [progressPct, setProgressPct] = useState(0);
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    if (!showLoadingIntro) return;

    const start = Date.now();
    const duration = 1550;

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgressPct(pct);

      if (pct < 40) setMsgIndex(0);
      else if (pct < 82) setMsgIndex(1);
      else setMsgIndex(2);

      if (pct >= 100) {
        window.clearInterval(interval);
        window.setTimeout(onFinishIntro, 180);
      }
    }, 35);

    return () => window.clearInterval(interval);
  }, [showLoadingIntro, onFinishIntro]);

  if (showLoadingIntro) {
    return (
      <section
        aria-label="Loading CODEBUDDY"
        className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-6 py-12 bg-gradient-to-br from-slate-50 via-blue-50/60 to-cyan-50/70 dark:from-[#060A18] dark:via-[#0B1536] dark:to-[#111235]"
      >
        <div className="w-full max-w-lg text-center space-y-8">
          <div className="flex justify-center">
            <motion.div
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="p-4 rounded-3xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-700/60 shadow-lg shadow-blue-900/10"
            >
              <CodeBuddyMark className="w-20 h-20" />
            </motion.div>
          </div>

          {/* Animated C-O-D-E-B-U-D-D-Y letter-by-letter fill */}
          <div className="flex items-center justify-center gap-1 sm:gap-2" aria-label="CODEBUDDY">
            {BRAND_LETTERS.map((letter, idx) => (
              <span
                key={`${letter}-${idx}`}
                style={{ animationDelay: `${idx * 75}ms`, opacity: 0 }}
                className={`animate-letter-fill font-display text-3xl sm:text-5xl font-extrabold tracking-tight ${
                  idx < 4
                    ? 'text-slate-900 dark:text-white'
                    : 'bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 bg-clip-text text-transparent'
                }`}
              >
                {letter}
              </span>
            ))}
          </div>

          <p className="text-sm sm:text-base font-medium text-slate-600 dark:text-slate-300">
            Learn. Understand. Practise. Improve.
          </p>

          {/* Progress Indicator */}
          <div className="space-y-3 max-w-sm mx-auto">
            <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 transition-[width] duration-75"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{LOADING_MESSAGES[msgIndex]}</span>
              <span className="font-mono tabular-nums">{progressPct}%</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onFinishIntro}
            className="text-xs font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-cyan-400 transition-colors cursor-pointer"
          >
            Skip intro
          </button>
        </div>
      </section>
    );
  }

  const totalCompletedLessons = Object.values(progress.completedLessons).reduce(
    (sum, list) => sum + list.length,
    0
  );

  const modes: {
    id: AppView;
    title: string;
    description: string;
    icon: React.ReactNode;
    accentBorder: string;
    buttonStyle: string;
    highlightLabel: string;
  }[] = [
    {
      id: 'learning',
      title: 'Learning Mode',
      description:
        'Learn programming step by step, understand concepts and develop your coding skills.',
      icon: <LearningModeIcon className="w-14 h-14" />,
      accentBorder: 'hover:border-blue-500/70 dark:hover:border-cyan-400/70',
      buttonStyle:
        'bg-blue-600 hover:bg-blue-700 text-white dark:bg-blue-600 dark:hover:bg-blue-500',
      highlightLabel: '12 Topics · A–M Study Guide',
    },
    {
      id: 'teaching',
      title: 'Teaching Mode',
      description:
        'Get a personal AI programming teacher who explains concepts according to your skill level.',
      icon: <TeachingModeIcon className="w-14 h-14" />,
      accentBorder: 'hover:border-purple-500/70 dark:hover:border-purple-400/70',
      buttonStyle:
        'bg-purple-600 hover:bg-purple-700 text-white dark:bg-purple-600 dark:hover:bg-purple-500',
      highlightLabel: 'Adaptive Tutor · Beginner to Pro',
    },
    {
      id: 'practice',
      title: 'Practice Mode',
      description:
        'Improve your programming knowledge through simple and progressively challenging questions.',
      icon: <PracticeModeIcon className="w-14 h-14" />,
      accentBorder: 'hover:border-cyan-500/70 dark:hover:border-cyan-400/70',
      buttonStyle:
        'bg-cyan-600 hover:bg-cyan-700 text-white dark:bg-cyan-600 dark:hover:bg-cyan-500',
      highlightLabel: 'Interactive Terminal · Checklist',
    },
    {
      id: 'analysis',
      title: 'Code Analysis Mode',
      description:
        'Understand your code, identify errors, discover their causes and improve your programming.',
      icon: <CodeAnalysisIcon className="w-14 h-14" />,
      accentBorder: 'hover:border-indigo-500/70 dark:hover:border-blue-400/70',
      buttonStyle:
        'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-white dark:text-slate-900',
      highlightLabel: 'Bug Finder · Root Cause & Fix',
    },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-br from-white via-blue-50/50 to-cyan-50/40 dark:from-[#070B19] dark:via-[#0D1636] dark:to-[#131238]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-sm font-semibold text-blue-700 dark:text-cyan-400 tracking-wide">
                Learn. Understand. Practise. Improve.
              </p>
              <h1
                className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white leading-tight"
                style={{ textWrap: 'balance' }}
              >
                Welcome to CODEBUDDY!
              </h1>
              <p className="text-xl sm:text-2xl font-medium text-blue-700 dark:text-sky-300">
                Your Personal AI Coding Companion
              </p>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                Whether you are learning your first programming language or improving your coding
                skills, CODEBUDDY is here to guide you.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectMode('learning')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-all duration-150 shadow-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <span>Start Learning</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectMode('dashboard')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-sm transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>View Student Dashboard</span>
                </button>
              </div>
            </div>

            {/* Companion Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 p-6 space-y-5 shadow-sm">
                <div className="flex items-center gap-4">
                  <CodeBuddyMark className="w-14 h-14 shrink-0" />
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Interactive Study Hub
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      C · C++ · Python · Java · JavaScript · HTML · CSS
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Lessons Done</div>
                    <div className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-white tabular-nums">
                      {totalCompletedLessons}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Solved Tasks</div>
                    <div className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-white tabular-nums">
                      {progress.solvedChallenges.length}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Earned XP</div>
                    <div className="mt-1 font-mono text-xl font-semibold text-blue-600 dark:text-cyan-400 tabular-nums">
                      {progress.xp}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Mode Selection (4 Core Modes) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white">
              Choose Your Mode
            </h2>
            <p className="mt-1 text-slate-600 dark:text-slate-300 text-sm sm:text-base">
              Pick how you want to learn, practise, or debug today.
            </p>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Preferred track: {progress.preferredLanguage} · {progress.preferredLevel}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {modes.map((mode) => (
            <motion.div
              key={mode.id}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className={`group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors duration-150 ${mode.accentBorder}`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  {mode.icon}
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {mode.highlightLabel}
                  </span>
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                    {mode.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    {mode.description}
                  </p>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => onSelectMode(mode.id)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${mode.buttonStyle}`}
                >
                  <span>Start {mode.title.replace(' Mode', '')}</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Supporting Feature Highlights: Interactive Learning & Student Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-6 flex items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <InteractiveLearningIcon className="w-12 h-12 shrink-0" />
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Interactive AI Learning Assistant
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                  Ask questions anytime, request simpler explanations, or explore real-world analogies inside every lesson.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectMode('learning')}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-6 flex items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <StudentDashboardIcon className="w-12 h-12 shrink-0" />
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Student Dashboard
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                  Track completed lessons, quiz mastery, solved practice challenges, and recent progress.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectMode('dashboard')}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              View
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

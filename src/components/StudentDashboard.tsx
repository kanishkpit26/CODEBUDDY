import React, { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { CORE_LANGUAGES, getTopicsForLanguage } from '../data/curriculum';
import { AppView, StudentProgress } from '../types/codebuddy';
import { StudentDashboardIcon } from './BrandLogos';

interface StudentDashboardProps {
  progress: StudentProgress;
  onNavigate: (view: AppView) => void;
  onResetProgress: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  progress,
  onNavigate,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const totalLessonsCompleted = Object.values(progress.completedLessons).reduce(
    (sum, list) => sum + list.length,
    0
  );

  const quizEntries = Object.values(progress.quizScores);
  const totalQuizQuestions = quizEntries.reduce((sum, item) => sum + item.total, 0);
  const totalQuizCorrect = quizEntries.reduce((sum, item) => sum + item.score, 0);
  const quizAccuracy =
    totalQuizQuestions > 0 ? Math.round((totalQuizCorrect / totalQuizQuestions) * 100) : 0;

  const trackedLanguages = Array.from(
    new Set([
      progress.preferredLanguage,
      ...Object.keys(progress.completedLessons),
      ...CORE_LANGUAGES.slice(0, 4).map((l) => l.name),
    ])
  );

  const levelTier =
    progress.xp >= 500
      ? 'Master Builder'
      : progress.xp >= 200
        ? 'Confident Coder'
        : progress.xp >= 50
          ? 'Rising Learner'
          : 'Getting Started';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Dashboard Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <StudentDashboardIcon className="w-12 h-12 shrink-0" />
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
              Student Dashboard
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {levelTier} · Preferred Track: {progress.preferredLanguage} ({progress.preferredLevel})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Progress</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Total XP</div>
          <div className="mt-2 font-mono text-3xl font-bold text-blue-600 dark:text-cyan-400 tabular-nums">
            {progress.xp}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{levelTier}</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Lessons Completed
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {totalLessonsCompleted}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across {Object.keys(progress.completedLessons).length || 1} language(s)
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Quiz Accuracy
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {quizAccuracy}%
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {totalQuizCorrect}/{totalQuizQuestions} correct
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Practice & Analyses
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-purple-600 dark:text-purple-400 tabular-nums">
            {progress.solvedChallenges.length + progress.analysesRun}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {progress.solvedChallenges.length} solved · {progress.analysesRun} analyzed
          </div>
        </div>
      </div>

      {/* Language Mastery & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              Curriculum Mastery by Language
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('learning')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:underline cursor-pointer"
            >
              <span>Continue Learning</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            {trackedLanguages.map((lang) => {
              const totalTopics = getTopicsForLanguage(lang).length;
              const done = (progress.completedLessons[lang] || []).length;
              const pct = Math.round((done / totalTopics) * 100);
              return (
                <div key={lang} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">{lang}</span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {done}/{totalTopics} topics ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 transition-[width] duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
            Recent Activity
          </h2>

          {progress.recentActivity.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Your activity timeline will appear here as you complete lessons, quizzes, practice tasks, and code analyses.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('learning')}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                Start First Lesson
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {progress.recentActivity.slice(0, 8).map((entry) => (
                <li key={entry.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {entry.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {entry.language} · {entry.detail}
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
                    +{entry.xpEarned} XP
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
};

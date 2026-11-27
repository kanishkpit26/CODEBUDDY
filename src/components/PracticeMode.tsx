import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  HelpCircle,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { CORE_LANGUAGES, PRACTICE_CHALLENGES } from '../data/curriculum';
import {
  DifficultyLevel,
  PracticeChallenge,
  PracticeEvaluation,
} from '../types/codebuddy';
import { PracticeModeIcon } from './BrandLogos';

interface PracticeModeProps {
  defaultLanguage: string;
  solvedChallengeIds: string[];
  onChallengeSolved: (challengeId: string, title: string, language: string) => void;
}

export const PracticeMode: React.FC<PracticeModeProps> = ({
  defaultLanguage,
  solvedChallengeIds,
  onChallengeSolved,
}) => {
  const [challenges, setChallenges] = useState<PracticeChallenge[]>(PRACTICE_CHALLENGES);
  const [selectedId, setSelectedId] = useState<string>(PRACTICE_CHALLENGES[0].id);
  const activeChallenge = challenges.find((c) => c.id === selectedId) || challenges[0];

  const [code, setCode] = useState<string>(activeChallenge.starterCode);
  const [evaluation, setEvaluation] = useState<PracticeEvaluation | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [hintsShown, setHintsShown] = useState(0);

  // Custom AI Challenge Generator Controls
  const [genLanguage, setGenLanguage] = useState(defaultLanguage || 'Python');
  const [genDifficulty, setGenDifficulty] = useState<DifficultyLevel>('Easy');
  const [genTopic, setGenTopic] = useState('Functions & Loops');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const selectChallenge = (ch: PracticeChallenge) => {
    setSelectedId(ch.id);
    setCode(ch.starterCode);
    setEvaluation(null);
    setEvalError(null);
    setHintsShown(0);
  };

  const handleGenerateChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (generating) return;
    setGenerating(true);
    setGenError(null);

    try {
      const res = await fetch('/api/ai/practice/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: genLanguage,
          difficulty: genDifficulty,
          topic: genTopic || 'Fundamentals',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate challenge.');
      }

      const newChallenge: PracticeChallenge = {
        id: `ai-${Date.now()}`,
        language: genLanguage,
        difficulty: genDifficulty,
        topic: genTopic || 'Custom Topic',
        title: data.challenge.title,
        description: data.challenge.description,
        requirements: data.challenge.requirements || [],
        starterCode: data.challenge.starterCode || '',
        expectedSampleOutput: data.challenge.expectedSampleOutput || '',
        hints: data.challenge.hints || [],
      };

      setChallenges((prev) => [newChallenge, ...prev]);
      selectChallenge(newChallenge);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Unable to generate new challenge.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCheckSolution = async () => {
    if (!code.trim() || evaluating) return;
    setEvaluating(true);
    setEvalError(null);

    try {
      const res = await fetch('/api/ai/practice/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: activeChallenge.language,
          title: activeChallenge.title,
          description: activeChallenge.description,
          requirements: activeChallenge.requirements,
          code,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Evaluation failed.');
      }

      const evalResult = data.evaluation as PracticeEvaluation;
      setEvaluation(evalResult);

      if (evalResult.passed) {
        onChallengeSolved(activeChallenge.id, activeChallenge.title, activeChallenge.language);
      }
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : 'Could not evaluate solution.');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <PracticeModeIcon className="w-12 h-12 shrink-0" />
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
              Practice Mode
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Build mastery through progressive coding tasks with live requirement checks and hints.
            </p>
          </div>
        </div>
        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 font-mono tabular-nums">
          Solved: {solvedChallengeIds.length} challenges
        </div>
      </div>

      {/* Generate Custom Challenge Strip */}
      <form
        onSubmit={handleGenerateChallenge}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-end gap-3"
      >
        <div className="flex-1 min-w-[140px]">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
            Language
          </label>
          <select
            value={genLanguage}
            onChange={(e) => setGenLanguage(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
          >
            {CORE_LANGUAGES.map((l) => (
              <option key={l.id} value={l.name}>
                {l.name}
              </option>
            ))}
          </select>
        </div>

        <div className="w-36">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
            Difficulty
          </label>
          <select
            value={genDifficulty}
            onChange={(e) => setGenDifficulty(e.target.value as DifficultyLevel)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        <div className="flex-[2] min-w-[200px]">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
            Topic Focus
          </label>
          <input
            type="text"
            value={genTopic}
            onChange={(e) => setGenTopic(e.target.value)}
            placeholder="e.g., Loops, Recursion, Strings, Arrays..."
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
          />
        </div>

        <button
          type="submit"
          disabled={generating}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
        >
          {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          <span>{generating ? 'Generating...' : 'New AI Challenge'}</span>
        </button>

        {genError && (
          <p className="w-full text-xs text-rose-600 dark:text-rose-400 pt-1">{genError}</p>
        )}
      </form>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Challenge Selector + Prompt & Checklist */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1.5 max-h-60 overflow-y-auto">
            {challenges.map((ch) => {
              const isSelected = ch.id === activeChallenge.id;
              const isSolved = solvedChallengeIds.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => selectChallenge(ch)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 text-white'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{ch.title}</div>
                    <div
                      className={`text-xs ${
                        isSelected ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {ch.language} · {ch.difficulty} · {ch.topic}
                    </div>
                  </div>
                  {isSolved && (
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-cyan-200' : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {activeChallenge.language} · {activeChallenge.difficulty} · {activeChallenge.topic}
              </div>
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                {activeChallenge.title}
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {activeChallenge.description}
              </p>
            </div>

            {/* Requirements Checklist */}
            <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Verification Checklist
              </h3>
              <ul className="space-y-2">
                {(activeChallenge.requirements || []).map((req, idx) => {
                  const status = evaluation?.checklistResults?.[idx];
                  return (
                    <li key={idx} className="flex items-start gap-2.5 text-sm">
                      {status === true ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      ) : status === false ? (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span
                        className={
                          status === true
                            ? 'text-emerald-800 dark:text-emerald-300 font-medium'
                            : status === false
                              ? 'text-rose-700 dark:text-rose-300'
                              : 'text-slate-600 dark:text-slate-300'
                        }
                      >
                        {req}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Expected Sample Output */}
            <div className="space-y-1.5 pt-3 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Expected Sample Output
              </h3>
              <pre className="rounded-xl bg-slate-950 text-cyan-300 p-3 font-mono text-xs overflow-x-auto">
                {activeChallenge.expectedSampleOutput}
              </pre>
            </div>

            {/* Progressive Hints */}
            {(activeChallenge.hints || []).length > 0 && (
              <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() =>
                    setHintsShown((prev) =>
                      Math.min((activeChallenge.hints || []).length, prev + 1)
                    )
                  }
                  disabled={hintsShown >= (activeChallenge.hints || []).length}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline disabled:opacity-50 cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>
                    {hintsShown === 0
                      ? 'Need a hint?'
                      : hintsShown < (activeChallenge.hints || []).length
                        ? 'Show next hint'
                        : 'All hints shown'}
                  </span>
                </button>
                {(activeChallenge.hints || []).slice(0, hintsShown).map((hint, idx) => (
                  <p
                    key={idx}
                    className="text-xs sm:text-sm text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/30 rounded-xl p-3"
                  >
                    Hint {idx + 1}: {hint}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Coding Terminal & Evaluation Feedback */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 bg-slate-900 flex items-center justify-between gap-3">
              <span className="font-mono text-xs text-slate-300">
                solution.{activeChallenge.language.toLowerCase()}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCode(activeChallenge.starterCode);
                    setEvaluation(null);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  disabled={evaluating || !code.trim()}
                  onClick={() => void handleCheckSolution()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                >
                  {evaluating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                  <span>{evaluating ? 'Checking...' : 'Check Solution'}</span>
                </button>
              </div>
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              rows={15}
              aria-label="Practice code editor"
              className="w-full p-4 bg-slate-950 text-slate-100 font-mono text-xs sm:text-sm leading-relaxed focus:outline-none resize-y"
            />
          </div>

          {evalError && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-4 text-sm text-rose-700 dark:text-rose-300">
              {evalError}
            </div>
          )}

          {evaluation && (
            <div
              className={`rounded-2xl border p-5 space-y-4 ${
                evaluation.passed
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30'
                  : 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30'
              }`}
            >
              <div className="flex items-center gap-2 font-display text-base font-bold">
                {evaluation.passed ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-800 dark:text-emerald-300">
                      Passed — Great Work!
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-amber-700 dark:text-amber-400" />
                    <span className="text-amber-900 dark:text-amber-300">
                      Needs Adjustment — Keep Refining
                    </span>
                  </>
                )}
              </div>

              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                {evaluation.feedback}
              </p>

              {evaluation.simulatedOutput && (
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Simulated Output
                  </div>
                  <pre className="rounded-xl bg-slate-950 text-slate-100 p-3 font-mono text-xs overflow-x-auto">
                    {evaluation.simulatedOutput}
                  </pre>
                </div>
              )}

              {evaluation.nextTip && (
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  Next step: {evaluation.nextTip}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

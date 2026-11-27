import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  SearchCode,
} from 'lucide-react';
import { ANALYSIS_SAMPLES, CORE_LANGUAGES } from '../data/curriculum';
import { CodeAnalysisResult } from '../types/codebuddy';
import { CodeAnalysisIcon } from './BrandLogos';
import { CodeBlock } from './MarkdownCode';

interface CodeAnalysisModeProps {
  defaultLanguage: string;
  onAnalysisComplete: (language: string) => void;
}

export const CodeAnalysisMode: React.FC<CodeAnalysisModeProps> = ({
  defaultLanguage,
  onAnalysisComplete,
}) => {
  const [language, setLanguage] = useState<string>('Auto-detect');
  const [code, setCode] = useState<string>(ANALYSIS_SAMPLES[0].code);
  const [result, setResult] = useState<CodeAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!code.trim() || loading) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/analyze-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not analyze code.');
      }
      const analysis = data.analysis as CodeAnalysisResult;
      setResult(analysis);
      onAnalysisComplete(analysis.detectedLanguage || defaultLanguage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete code analysis.');
    } finally {
      setLoading(false);
    }
  };

  const renderSeverityBadge = (severity: string) => {
    const normalized = severity.toLowerCase();
    if (normalized.includes('error') || normalized.includes('bug')) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 dark:text-rose-400">
          <AlertCircle className="w-4 h-4" />
          <span>Error</span>
        </span>
      );
    }
    if (normalized.includes('warn')) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-400">
          <AlertTriangle className="w-4 h-4" />
          <span>Warning</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-cyan-400">
        <Info className="w-4 h-4" />
        <span>Suggestion</span>
      </span>
    );
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <CodeAnalysisIcon className="w-12 h-12 shrink-0" />
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
              Code Analysis Mode
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Understand what your code does, identify errors, discover their root causes, and get clean fixes.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ANALYSIS_SAMPLES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => {
                setCode(sample.code);
                setLanguage(sample.language);
                setResult(null);
                setError(null);
              }}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-blue-500 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Code Input Window */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 bg-slate-900 flex items-center justify-between gap-3">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label="Select code language"
                className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-xs font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Auto-detect">Auto-detect Language</option>
                {CORE_LANGUAGES.map((l) => (
                  <option key={l.id} value={l.name}>
                    {l.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                disabled={loading || !code.trim()}
                onClick={() => void handleAnalyze()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <SearchCode className="w-4 h-4" />
                )}
                <span>{loading ? 'Analyzing...' : 'Analyze Code'}</span>
              </button>
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              rows={18}
              placeholder="Paste any code snippet here to inspect errors, causes, and improvements..."
              aria-label="Code to analyze"
              className="w-full p-4 bg-slate-950 text-slate-100 font-mono text-xs sm:text-sm leading-relaxed focus:outline-none resize-y"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-4 text-sm text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}
        </div>

        {/* Right: Structured Diagnostic Report */}
        <div className="lg:col-span-7 space-y-5">
          {!result && !loading && (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50 p-10 text-center space-y-3">
              <CodeAnalysisIcon className="w-14 h-14 mx-auto" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Ready to Inspect Your Code
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                Click <strong>Analyze Code</strong> to get a clear summary, error list, root-cause explanations, and a clean improved version.
              </p>
            </div>
          )}

          {loading && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 dark:text-cyan-400 mx-auto" />
              <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Inspecting syntax, logic, and edge cases...
              </p>
            </div>
          )}

          {result && !loading && (
            <div className="space-y-5">
              {/* 1. Summary */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-blue-700 dark:text-cyan-400">
                    1. What Your Code Does
                  </h2>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {result.detectedLanguage}
                  </span>
                </div>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                  {result.summary}
                </p>

                {result.lineByLine?.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <h3 className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      Line-by-Line Walkthrough
                    </h3>
                    <div className="space-y-1.5">
                      {result.lineByLine.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm">
                          <span className="font-mono text-xs font-semibold text-blue-600 dark:text-cyan-400 shrink-0 mt-0.5 tabular-nums">
                            {item.lines}
                          </span>
                          <span className="text-slate-700 dark:text-slate-300">{item.explanation}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 2. Issues & Root Causes */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-blue-700 dark:text-cyan-400">
                  2. Issues Found & Root Causes ({result.issues?.length || 0})
                </h2>

                {(!result.issues || result.issues.length === 0) ? (
                  <div className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>No critical errors detected! See best-practice tips below.</span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {result.issues.map((issue, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {renderSeverityBadge(issue.severity)}
                          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            Line {issue.line}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {issue.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                          <strong>Root Cause:</strong> {issue.cause}
                        </p>
                        <p className="text-xs sm:text-sm text-emerald-700 dark:text-emerald-400">
                          <strong>How to Fix:</strong> {issue.solution}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. Improved Code */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
                <h2 className="font-display text-base font-bold text-blue-700 dark:text-cyan-400">
                  3. Improved & Fixed Code
                </h2>
                <CodeBlock code={result.improvedCode || ''} language={result.detectedLanguage || 'code'} />
              </div>

              {/* 4. Best Practices & Complexity */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
                <h2 className="font-display text-base font-bold text-blue-700 dark:text-cyan-400">
                  4. Best Practices & Optimization
                </h2>
                {result.complexityNote && (
                  <p className="text-xs sm:text-sm font-mono text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    {result.complexityNote}
                  </p>
                )}
                <ul className="space-y-2">
                  {(result.bestPractices || []).map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

import { useEffect, useState } from 'react';
import { CodeAnalysisMode } from './components/CodeAnalysisMode';
import { CodeBuddyWordmark } from './components/BrandLogos';
import { Header } from './components/Header';
import { LearningMode } from './components/LearningMode';
import { PracticeMode } from './components/PracticeMode';
import { StudentDashboard } from './components/StudentDashboard';
import { TeachingMode } from './components/TeachingMode';
import { WelcomeIntro } from './components/WelcomeIntro';
import { AppView, SkillLevel, StudentProgress } from './types/codebuddy';
import {
  appendActivity,
  loadProgress,
  resetProgressStorage,
  saveProgress,
} from './utils/storage';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [showLoadingIntro, setShowLoadingIntro] = useState(true);
  const [progress, setProgress] = useState<StudentProgress>(() => loadProgress());
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('codebuddy-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  const updateProgress = (updater: (prev: StudentProgress) => StudentProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveProgress(next);
      return next;
    });
  };

  const handleUpdatePreferences = (language: string, level: SkillLevel) => {
    updateProgress((prev) => ({
      ...prev,
      preferredLanguage: language,
      preferredLevel: level,
    }));
  };

  const handleCompleteLesson = (language: string, topicId: string, topicTitle: string) => {
    updateProgress((prev) => {
      const existing = prev.completedLessons[language] || [];
      if (existing.includes(topicId)) return prev;
      const updated = {
        ...prev,
        completedLessons: {
          ...prev.completedLessons,
          [language]: [...existing, topicId],
        },
      };
      return appendActivity(updated, {
        type: 'lesson',
        title: `Completed: ${topicTitle}`,
        language,
        detail: 'Learning Mode topic mastered',
        xpEarned: 40,
      });
    });
  };

  const handleRecordQuiz = (
    language: string,
    topicId: string,
    topicTitle: string,
    score: number,
    total: number
  ) => {
    updateProgress((prev) => {
      const key = `${language}:${topicId}`;
      const prevBest = prev.quizScores[key]?.score || 0;
      const updated = {
        ...prev,
        quizScores: {
          ...prev.quizScores,
          [key]: { score: Math.max(prevBest, score), total },
        },
      };
      return appendActivity(updated, {
        type: 'quiz',
        title: `Knowledge Check: ${topicTitle}`,
        language,
        detail: `Scored ${score}/${total}`,
        xpEarned: score * 10,
      });
    });
  };

  const handleChallengeSolved = (challengeId: string, title: string, language: string) => {
    updateProgress((prev) => {
      const alreadySolved = prev.solvedChallenges.includes(challengeId);
      const updated = {
        ...prev,
        solvedChallenges: alreadySolved
          ? prev.solvedChallenges
          : [...prev.solvedChallenges, challengeId],
      };
      return appendActivity(updated, {
        type: 'practice',
        title: `Solved: ${title}`,
        language,
        detail: alreadySolved ? 'Practice challenge re-verified' : 'Practice challenge passed',
        xpEarned: alreadySolved ? 10 : 50,
      });
    });
  };

  const handleAnalysisComplete = (language: string) => {
    updateProgress((prev) => {
      const updated = {
        ...prev,
        analysesRun: prev.analysesRun + 1,
      };
      return appendActivity(updated, {
        type: 'analysis',
        title: 'Code Analysis Completed',
        language,
        detail: 'Inspected bugs, root causes, and improvements',
        xpEarned: 20,
      });
    });
  };

  const handleTeachingSession = (language: string, topic: string) => {
    updateProgress((prev) => {
      const updated = {
        ...prev,
        teachingSessions: prev.teachingSessions + 1,
      };
      return appendActivity(updated, {
        type: 'teaching',
        title: `Tutoring: ${topic}`,
        language,
        detail: 'Teaching Mode session started',
        xpEarned: 25,
      });
    });
  };

  const handleNavigate = (view: AppView) => {
    setShowLoadingIntro(false);
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#070B19] dark:text-slate-100 transition-colors duration-200">
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <div className="flex-1">
        {activeView === 'home' && (
          <WelcomeIntro
            showLoadingIntro={showLoadingIntro}
            onFinishIntro={() => setShowLoadingIntro(false)}
            onSelectMode={handleNavigate}
            progress={progress}
          />
        )}

        {activeView === 'learning' && (
          <LearningMode
            progress={progress}
            onUpdatePreferences={handleUpdatePreferences}
            onCompleteLesson={handleCompleteLesson}
            onRecordQuiz={handleRecordQuiz}
          />
        )}

        {activeView === 'teaching' && (
          <TeachingMode
            defaultLanguage={progress.preferredLanguage}
            defaultLevel={progress.preferredLevel}
            onSessionRecorded={handleTeachingSession}
          />
        )}

        {activeView === 'practice' && (
          <PracticeMode
            defaultLanguage={progress.preferredLanguage}
            solvedChallengeIds={progress.solvedChallenges}
            onChallengeSolved={handleChallengeSolved}
          />
        )}

        {activeView === 'analysis' && (
          <CodeAnalysisMode
            defaultLanguage={progress.preferredLanguage}
            onAnalysisComplete={handleAnalysisComplete}
          />
        )}

        {activeView === 'dashboard' && (
          <StudentDashboard
            progress={progress}
            onNavigate={handleNavigate}
            onResetProgress={() => setProgress(resetProgressStorage())}
          />
        )}
      </div>

      {!showLoadingIntro && (
        <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#070B19] py-6 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CodeBuddyWordmark size="sm" />
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Learn. Understand. Practise. Improve.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <button type="button" onClick={() => handleNavigate('learning')} className="hover:text-blue-600 dark:hover:text-cyan-400 cursor-pointer">
                Learning Mode
              </button>
              <button type="button" onClick={() => handleNavigate('teaching')} className="hover:text-blue-600 dark:hover:text-cyan-400 cursor-pointer">
                Teaching Mode
              </button>
              <button type="button" onClick={() => handleNavigate('practice')} className="hover:text-blue-600 dark:hover:text-cyan-400 cursor-pointer">
                Practice Mode
              </button>
              <button type="button" onClick={() => handleNavigate('analysis')} className="hover:text-blue-600 dark:hover:text-cyan-400 cursor-pointer">
                Code Analysis
              </button>
              <button type="button" onClick={() => handleNavigate('dashboard')} className="hover:text-blue-600 dark:hover:text-cyan-400 cursor-pointer">
                Dashboard
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

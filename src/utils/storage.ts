import {
  ActivityEntry,
  SkillLevel,
  StructuredLesson,
  StudentProgress,
} from '../types/codebuddy';

const PROGRESS_KEY = 'codebuddy-student-progress-v1';
const LESSON_CACHE_KEY = 'codebuddy-lesson-cache-v1';

export const DEFAULT_PROGRESS: StudentProgress = {
  xp: 0,
  completedLessons: {},
  quizScores: {},
  solvedChallenges: [],
  analysesRun: 0,
  teachingSessions: 0,
  preferredLanguage: 'Python',
  preferredLevel: 'Beginner',
  recentActivity: [],
};

export function loadProgress(): StudentProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      completedLessons: parsed.completedLessons || {},
      quizScores: parsed.quizScores || {},
      solvedChallenges: Array.isArray(parsed.solvedChallenges) ? parsed.solvedChallenges : [],
      recentActivity: Array.isArray(parsed.recentActivity) ? parsed.recentActivity : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: StudentProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors
  }
}

export function resetProgressStorage(): StudentProgress {
  saveProgress(DEFAULT_PROGRESS);
  return DEFAULT_PROGRESS;
}

export function appendActivity(
  prev: StudentProgress,
  entry: Omit<ActivityEntry, 'id' | 'timestamp'>
): StudentProgress {
  const newEntry: ActivityEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
  };
  return {
    ...prev,
    xp: prev.xp + entry.xpEarned,
    recentActivity: [newEntry, ...prev.recentActivity].slice(0, 15),
  };
}

export function getCachedLesson(
  language: string,
  level: SkillLevel,
  topicId: string
): StructuredLesson | null {
  try {
    const raw = localStorage.getItem(LESSON_CACHE_KEY);
    if (!raw) return null;
    const cache = JSON.parse(raw) as Record<string, StructuredLesson>;
    return cache[`${language}:${level}:${topicId}`] || null;
  } catch {
    return null;
  }
}

export function setCachedLesson(
  language: string,
  level: SkillLevel,
  topicId: string,
  lesson: StructuredLesson
): void {
  try {
    const raw = localStorage.getItem(LESSON_CACHE_KEY);
    const cache: Record<string, StructuredLesson> = raw ? JSON.parse(raw) : {};
    const keys = Object.keys(cache);
    if (keys.length > 25) {
      delete cache[keys[0]];
    }
    cache[`${language}:${level}:${topicId}`] = lesson;
    localStorage.setItem(LESSON_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage limits
  }
}

export type AppView =
  | 'home'
  | 'learning'
  | 'teaching'
  | 'practice'
  | 'analysis'
  | 'dashboard';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';

export type TeachingStyle =
  | 'Step-by-Step Tutor'
  | 'Socratic Guide'
  | 'Analogy-First'
  | 'Code-Along Coach';

export interface LanguageOption {
  id: string;
  name: string;
  tagline: string;
  accentColor: string;
  topic10Title: string;
  topic11Title: string;
  topic8Title?: string;
  topic9Title?: string;
}

export interface TopicBlueprint {
  number: number;
  id: string;
  title: string;
  shortDescription: string;
}

export interface ExecutionStep {
  stepNumber: number;
  lineDescription: string;
  variables: string;
  outputSoFar: string;
}

export interface CommonMistake {
  mistake: string;
  whyItFails: string;
  fix: string;
}

export interface PracticeExercise {
  prompt: string;
  hint: string;
  sampleAnswer: string;
}

export interface KnowledgeQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StructuredLesson {
  conceptIntroduction: string;
  simpleDefinition: string;
  whyItIsUsed: string;
  howItWorks: string;
  syntax: string;
  stepByStepExplanation: string[];
  simpleExample: {
    title: string;
    code: string;
    caption: string;
  };
  realWorldExample: {
    scenario: string;
    code: string;
    explanation: string;
  };
  executionSteps: ExecutionStep[];
  expectedOutput: string;
  commonMistakes: CommonMistake[];
  practiceQuestions: PracticeExercise[];
  knowledgeCheck: KnowledgeQuestion[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

export interface PracticeChallenge {
  id: string;
  language: string;
  difficulty: DifficultyLevel;
  topic: string;
  title: string;
  description: string;
  requirements: string[];
  starterCode: string;
  expectedSampleOutput: string;
  hints: string[];
}

export interface PracticeEvaluation {
  passed: boolean;
  checklistResults: boolean[];
  simulatedOutput: string;
  feedback: string;
  nextTip: string;
}

export interface CodeIssue {
  severity: string;
  line: string;
  title: string;
  cause: string;
  solution: string;
}

export interface CodeAnalysisResult {
  detectedLanguage: string;
  summary: string;
  lineByLine: { lines: string; explanation: string }[];
  issues: CodeIssue[];
  improvedCode: string;
  bestPractices: string[];
  complexityNote: string;
}

export interface ActivityEntry {
  id: string;
  type: 'lesson' | 'quiz' | 'practice' | 'analysis' | 'teaching';
  title: string;
  language: string;
  detail: string;
  xpEarned: number;
  timestamp: number;
}

export interface StudentProgress {
  xp: number;
  completedLessons: Record<string, string[]>; // language -> topicId[]
  quizScores: Record<string, { score: number; total: number }>; // `${language}:${topicId}`
  solvedChallenges: string[];
  analysesRun: number;
  teachingSessions: number;
  preferredLanguage: string;
  preferredLevel: SkillLevel;
  recentActivity: ActivityEntry[];
}

export type SemesterNumber = 1 | 2;
export type QuizLevel = 1 | 2 | 3;

export type QuestionType =
  | 'single_choice'
  | 'multi_choice'
  | 'fill_wordbank'
  | 'fill_free'
  | 'matching'
  | 'essay';

export interface QuestionOption {
  id: string; // 'A' | 'B' | 'C' | 'D' | 'E'
  text: string;
}

export interface FillBlankItem {
  id: string;
  label: string; // e.g., 'a)', 'b)'
  beforeText: string;
  afterText: string;
  acceptedAnswers: string[];
  displayAnswer: string;
}

export interface MatchingItem {
  id: string;
  text: string;
}

export interface EssayPart {
  id: string;
  label: string;
  prompt: string;
  points: number;
  sampleAnswer: string;
  /** Each inner array is a synonym group; matching >= 1 keyword in each group earns credit */
  keywordGroups: string[][];
}

export interface Question {
  id: string;
  lessonId: string;
  level: QuizLevel;
  order: number;
  type: QuestionType;
  prompt: string;
  subtitle?: string;
  points: number;
  hint: string;
  explanation: string;
  isCustom?: boolean;
  // Single / Multi choice
  options?: QuestionOption[];
  correctOptionIds?: string[];
  requiredSelectCount?: number;
  // Fill in the blank (with or without word bank)
  wordBank?: string[];
  blanks?: FillBlankItem[];
  // Matching
  matchingLeft?: MatchingItem[];
  matchingRight?: MatchingItem[];
  /** Map from left item id -> array of accepted right item ids */
  correctMatches?: Record<string, string[]>;
  // Essay
  essayParts?: EssayPart[];
}

export interface Lesson {
  id: string;
  number: number;
  semester: SemesterNumber;
  topic: string;
  title: string;
  description: string;
  unlocked: boolean;
}

export interface LessonSummary extends Lesson {
  questionCounts: {
    level1: number;
    level2: number;
    level3: number;
    total: number;
  };
  studentStats?: {
    attemptsCount: number;
    bestCorrectCount: number;
    bestScore: number;
    levelsCompleted: QuizLevel[];
    levelBestScores: Record<QuizLevel, { bestScore: number; maxScore: number; attempts: number; bestCorrect: number; totalQuestions: number } | undefined>;
  };
}

export type StudentAnswerPayload =
  | { type: 'single_choice'; selectedOptionId: string | null }
  | { type: 'multi_choice'; selectedOptionIds: string[] }
  | { type: 'fill_wordbank'; blankValues: Record<string, string> }
  | { type: 'fill_free'; blankValues: Record<string, string> }
  | { type: 'matching'; pairs: Record<string, string> }
  | { type: 'essay'; partResponses: Record<string, string> };

export interface EvaluationResult {
  isCorrect: boolean;
  earnedPoints: number;
  maxPoints: number;
  feedbackText: string;
  detailCorrectMap?: Record<string, boolean>;
}

export interface QuestionResponseRecord {
  questionId: string;
  questionOrder: number;
  questionPrompt: string;
  attemptsUsed: 1 | 2;
  isCorrect: boolean;
  earnedPoints: number;
  maxPoints: number;
  answerSummary: string;
}

export interface AttemptRecord {
  id: string;
  studentId: string;
  studentCode: string;
  studentName: string;
  className: string;
  lessonId: string;
  lessonTitle: string;
  level: QuizLevel;
  attemptNumber: number;
  correctCount: number;
  firstTryCorrectCount: number;
  secondTryCorrectCount: number;
  totalQuestions: number;
  earnedPoints: number;
  maxPoints: number;
  rating: 'Hoàn thành tốt' | 'Hoàn thành' | 'Cần cố gắng';
  stars: 1 | 2 | 3;
  responses: QuestionResponseRecord[];
  submittedAt: string;
}

export interface StudentAccountPublic {
  id: string;
  studentCode: string;
  fullName: string;
  className: string;
  createdAt: string;
}

export interface TeacherStudentReport extends StudentAccountPublic {
  totalAttempts: number;
  lessonsPracticed: number;
  bestCorrectCount: number;
  bestTotalQuestions: number;
  averageAccuracy: number;
  lesson1BestTotal: number;
  lastAttemptAt: string | null;
  attempts: AttemptRecord[];
}

export type AuthRole = 'student' | 'teacher';

export interface AuthUser {
  id: string;
  role: AuthRole;
  displayName: string;
  studentCode?: string;
  className?: string;
}

export interface LevelMetadata {
  level: QuizLevel;
  name: string;
  shortTitle: string;
  subtitle: string;
  objective: string;
  targetPoints: number;
  accent: 'sky' | 'amber' | 'emerald';
}

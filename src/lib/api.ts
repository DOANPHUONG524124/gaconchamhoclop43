import type {
  AttemptRecord,
  AuthUser,
  Lesson,
  LessonSummary,
  Question,
  QuestionResponseRecord,
  QuizLevel,
  StudentAccountPublic,
  TeacherStudentReport,
} from '../shared/types';
import type { WordImportSummary } from '../shared/wordQuestionParser';

export interface WordImportPreviewResult {
  questions: Question[];
  summary: WordImportSummary;
  usedAi: boolean;
  extractedPreviewText: string;
}

export interface TeacherAuthStatus {
  usesEnvPasscode: boolean;
  requiresSetup: boolean;
  teacherName: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function requestJson<T>(
  url: string,
  options: {
    method?: string;
    token?: string | null;
    body?: unknown;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const res = await fetch(url, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new ApiError(
      typeof data.error === 'string'
        ? data.error
        : res.status === 413
          ? 'File quá lớn so với giới hạn của máy chủ (khoảng 3MB). Hãy xóa bớt hoặc nén ảnh trong file Word rồi thử lại.'
          : `Máy chủ chưa phản hồi đúng (mã lỗi ${res.status}). Cô/thầy vui lòng kiểm tra Logs trên Vercel.`,
      res.status
    );
  }
  return data as T;
}

export const api = {
  getTeacherStatus: () => requestJson<TeacherAuthStatus>('/api/auth/teacher-status'),

  teacherSetup: (payload: { teacherName: string; password: string }) =>
    requestJson<AuthResponse>('/api/auth/teacher-setup', {
      method: 'POST',
      body: payload,
    }),

  teacherLogin: (payload: { password: string }) =>
    requestJson<AuthResponse>('/api/auth/teacher-login', {
      method: 'POST',
      body: payload,
    }),

  studentRegister: (payload: {
    studentCode: string;
    fullName: string;
    className: string;
    password: string;
  }) =>
    requestJson<AuthResponse>('/api/auth/student-register', {
      method: 'POST',
      body: payload,
    }),

  studentLogin: (payload: { studentCode: string; password: string }) =>
    requestJson<AuthResponse>('/api/auth/student-login', {
      method: 'POST',
      body: payload,
    }),

  getLessons: (token: string) =>
    requestJson<{ lessons: LessonSummary[] }>('/api/lessons', { token }),

  getLessonQuestions: (token: string, lessonId: string) =>
    requestJson<{ lesson: Lesson; questions: Question[] }>(
      `/api/lessons/${encodeURIComponent(lessonId)}/questions`,
      { token }
    ),

  submitAttempt: (
    token: string,
    payload: {
      lessonId: string;
      level: QuizLevel;
      responses: QuestionResponseRecord[];
    }
  ) =>
    requestJson<{ attempt: AttemptRecord }>('/api/attempts', {
      method: 'POST',
      token,
      body: payload,
    }),

  getStudentHistory: (token: string) =>
    requestJson<{ attempts: AttemptRecord[] }>('/api/student/history', { token }),

  toggleLessonLock: (token: string, lessonId: string, unlocked: boolean) =>
    requestJson<{ lesson: Lesson }>(
      `/api/teacher/lessons/${encodeURIComponent(lessonId)}/lock`,
      {
        method: 'PATCH',
        token,
        body: { unlocked },
      }
    ),

  addQuestion: (token: string, lessonId: string, payload: Record<string, unknown>) =>
    requestJson<{ question: Question }>(
      `/api/teacher/lessons/${encodeURIComponent(lessonId)}/questions`,
      {
        method: 'POST',
        token,
        body: payload,
      }
    ),

  updateQuestion: (token: string, question: Question) =>
    requestJson<{ question: Question }>(
      `/api/teacher/questions/${encodeURIComponent(question.id)}`,
      {
        method: 'PUT',
        token,
        body: { question },
      }
    ),

  deleteQuestion: (token: string, questionId: string) =>
    requestJson<{ deletedId: string }>(
      `/api/teacher/questions/${encodeURIComponent(questionId)}`,
      {
        method: 'DELETE',
        token,
      }
    ),

  downloadWordTemplate: async (token: string, lessonId: string): Promise<Blob> => {
    const res = await fetch(
      `/api/teacher/lessons/${encodeURIComponent(lessonId)}/word-template`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!res.ok) {
      throw new ApiError('Không thể tải file Word mẫu.', res.status);
    }
    return res.blob();
  },

  previewWordImport: (
    token: string,
    lessonId: string,
    payload: { fileName: string; fileBase64: string }
  ) =>
    requestJson<WordImportPreviewResult>(
      `/api/teacher/lessons/${encodeURIComponent(lessonId)}/import-word/preview`,
      {
        method: 'POST',
        token,
        body: payload,
      }
    ),

  bulkSaveLessonQuestions: (
    token: string,
    lessonId: string,
    payload: { mode: 'replace' | 'append'; questions: Question[] }
  ) =>
    requestJson<{ lesson: Lesson; questions: Question[]; savedCount: number }>(
      `/api/teacher/lessons/${encodeURIComponent(lessonId)}/questions/bulk`,
      {
        method: 'POST',
        token,
        body: payload,
      }
    ),

  getTeacherStudents: (token: string) =>
    requestJson<{ students: TeacherStudentReport[] }>('/api/teacher/students', { token }),

  createStudent: (
    token: string,
    payload: {
      studentCode: string;
      fullName: string;
      className: string;
      password: string;
    }
  ) =>
    requestJson<{ student: StudentAccountPublic }>('/api/teacher/students', {
      method: 'POST',
      token,
      body: payload,
    }),

  resetStudentPassword: (token: string, studentId: string, password: string) =>
    requestJson<{ ok: boolean; studentCode: string }>(
      `/api/teacher/students/${encodeURIComponent(studentId)}/password`,
      {
        method: 'PATCH',
        token,
        body: { password },
      }
    ),
};

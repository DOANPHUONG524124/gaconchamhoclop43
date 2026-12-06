import crypto from 'node:crypto';
import express, {
  type NextFunction,
  type Request,
  type RequestHandler,
  type Response,
} from 'express';
import {
  constantTimeStringEqual,
  createSessionToken,
  getEnvTeacherPasscode,
  hashPassword,
  isSessionSecretStable,
  verifyPassword,
  verifySessionToken,
} from './auth.js';
import { normalizeStudentCode } from './officialRoster.js';
import {
  appendAttempt,
  getAllAttempts,
  getStorageMode,
  getStudentAttempts,
  loadDatabase,
  saveDatabase,
  type DatabaseState,
} from './store.js';
import {
  buildSampleWordTemplateDocx,
  convertUploadedWordToLessonPackages,
  sanitizeImportedQuestions,
} from './wordImporter.js';
import { calculateLevelSummary } from '../src/shared/grading.js';
import {
  buildStudentAttemptsCsv,
  buildStudentsSummaryCsv,
  formatIsoDateStamp,
} from '../src/shared/teacherExport.js';
import type {
  AttemptRecord,
  AuthUser,
  LessonSummary,
  Question,
  QuestionResponseRecord,
  QuizLevel,
  TeacherStudentReport,
} from '../src/shared/types.js';

export interface AuthedRequest extends Request {
  authUser?: AuthUser;
}

function asyncHandler(
  fn: (req: AuthedRequest, res: Response, next: NextFunction) => Promise<void> | void
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req as AuthedRequest, res, next)).catch(next);
  };
}

function extractBearerUser(req: Request): AuthUser | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return verifySessionToken(token);
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const user = extractBearerUser(req);
  if (!user) {
    res.status(401).json({ error: 'Vui lòng đăng nhập để tiếp tục.' });
    return;
  }
  req.authUser = user;
  next();
}

function requireTeacher(req: AuthedRequest, res: Response, next: NextFunction): void {
  const user = extractBearerUser(req);
  if (!user) {
    res.status(401).json({ error: 'Vui lòng đăng nhập tài khoản giáo viên.' });
    return;
  }
  if (user.role !== 'teacher') {
    res.status(403).json({ error: 'Chỉ giáo viên mới có quyền thực hiện thao tác này.' });
    return;
  }
  req.authUser = user;
  next();
}

function requireStudent(req: AuthedRequest, res: Response, next: NextFunction): void {
  const user = extractBearerUser(req);
  if (!user) {
    res.status(401).json({ error: 'Vui lòng đăng nhập tài khoản học sinh.' });
    return;
  }
  if (user.role !== 'student') {
    res.status(403).json({ error: 'Tính năng này dành riêng cho học sinh.' });
    return;
  }
  req.authUser = user;
  next();
}

function cleanText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLen);
}

function normalizeCode(input: unknown): string {
  return normalizeStudentCode(input);
}

function buildTeacherStudentReports(
  db: DatabaseState,
  allAttempts: AttemptRecord[]
): TeacherStudentReport[] {
  return db.students.map((stu) => {
    const stuAttempts = allAttempts.filter((a) => a.studentId === stu.id);
    const lessonsPracticed = new Set(stuAttempts.map((a) => a.lessonId)).size;
    const totalCorrectSum = stuAttempts.reduce((sum, a) => sum + a.correctCount, 0);
    const totalQSum = stuAttempts.reduce((sum, a) => sum + a.totalQuestions, 0);
    const averageAccuracy = totalQSum > 0 ? Math.round((totalCorrectSum / totalQSum) * 100) : 0;

    const bestAttempt =
      stuAttempts.length > 0
        ? stuAttempts.reduce((best, cur) =>
            cur.correctCount > best.correctCount ? cur : best
          )
        : null;

    // Best combined score for Lesson 1 across levels 1, 2, 3
    const l1Best = ([1, 2, 3] as QuizLevel[]).reduce((acc, lvl) => {
      const lvlAtts = stuAttempts.filter((a) => a.lessonId === 'lesson-01' && a.level === lvl);
      if (lvlAtts.length === 0) return acc;
      return acc + Math.max(...lvlAtts.map((a) => a.earnedPoints));
    }, 0);

    return {
      id: stu.id,
      studentCode: stu.studentCode,
      fullName: stu.fullName,
      className: stu.className,
      createdAt: stu.createdAt,
      totalAttempts: stuAttempts.length,
      lessonsPracticed,
      bestCorrectCount: bestAttempt?.correctCount ?? 0,
      bestTotalQuestions: bestAttempt?.totalQuestions ?? 0,
      averageAccuracy,
      lesson1BestTotal: Math.round(l1Best * 100) / 100,
      lastAttemptAt: stuAttempts[0]?.submittedAt ?? null,
      attempts: stuAttempts,
    };
  });
}

export function createApiApp(): express.Express {
  const app = express();

  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    res.json({
      ok: true,
      storageMode: getStorageMode(),
      aiEnabled: Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY'),
      sessionSecretStable: isSessionSecretStable(),
    });
  });

  // =========================================================================
  // AUTH ROUTES
  // =========================================================================

  app.get(
    '/api/auth/teacher-status',
    asyncHandler(async (_req, res) => {
      const db = await loadDatabase();
      const envPass = getEnvTeacherPasscode();
      res.json({
        usesEnvPasscode: Boolean(envPass),
        requiresSetup: !envPass && !db.teacherPasswordHash,
        teacherName: db.teacherName,
      });
    })
  );

  // One-time first-run teacher password claim (locks itself immediately after claim or when env var is set)
  app.post(
    '/api/auth/teacher-setup',
    asyncHandler(async (req, res) => {
      const db = await loadDatabase();
      const envPass = getEnvTeacherPasscode();
      if (envPass || db.teacherPasswordHash) {
        res.status(409).json({
          error: 'Mật khẩu giáo viên đã được thiết lập trước đó. Vui lòng đăng nhập.',
        });
        return;
      }

      const teacherName = cleanText(req.body?.teacherName, 80) || 'Giáo viên Khoa học 4';
      const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

      if (password.length < 6 || password.length > 64) {
        res.status(400).json({ error: 'Mật khẩu giáo viên cần từ 6 đến 64 ký tự.' });
        return;
      }

      db.teacherName = teacherName;
      db.teacherPasswordHash = hashPassword(password);
      await saveDatabase(db);

      const user: AuthUser = {
        id: 'teacher-main',
        role: 'teacher',
        displayName: db.teacherName,
      };
      const token = createSessionToken(user);
      res.status(201).json({ token, user });
    })
  );

  app.post(
    '/api/auth/teacher-login',
    asyncHandler(async (req, res) => {
      const db = await loadDatabase();
      const envPass = getEnvTeacherPasscode();
      const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

      if (!password) {
        res.status(400).json({ error: 'Vui lòng nhập mật khẩu giáo viên.' });
        return;
      }

      if (!envPass && !db.teacherPasswordHash) {
        res.status(400).json({
          error: 'Chưa thiết lập mật khẩu giáo viên. Hãy hoàn thành bước tạo mật khẩu lần đầu.',
        });
        return;
      }

      const valid = envPass
        ? constantTimeStringEqual(password, envPass)
        : verifyPassword(password, db.teacherPasswordHash);

      if (!valid) {
        res.status(401).json({ error: 'Mật khẩu giáo viên không đúng. Vui lòng kiểm tra lại.' });
        return;
      }

      const user: AuthUser = {
        id: 'teacher-main',
        role: 'teacher',
        displayName: db.teacherName,
      };
      const token = createSessionToken(user);
      res.json({ token, user });
    })
  );

  app.post(
    '/api/auth/student-register',
    asyncHandler(async (req, res) => {
      const db = await loadDatabase();
      const studentCode = normalizeCode(req.body?.studentCode);
      const fullName = cleanText(req.body?.fullName, 80);
      const className = cleanText(req.body?.className, 20) || '4A1';
      const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

      if (studentCode.length < 3) {
        res.status(400).json({ error: 'Mã học sinh cần ít nhất 3 ký tự (ví dụ: HS4A05).' });
        return;
      }
      if (fullName.length < 2) {
        res.status(400).json({ error: 'Vui lòng nhập họ và tên học sinh.' });
        return;
      }
      if (password.length < 4 || password.length > 64) {
        res.status(400).json({ error: 'Mật khẩu cần từ 4 đến 64 ký tự.' });
        return;
      }

      const exists = db.students.some((s) => s.studentCode === studentCode);
      if (exists) {
        res.status(409).json({
          error: `Mã học sinh ${studentCode} đã tồn tại. Em hãy chuyển sang mục Đăng nhập hoặc chọn mã khác nhé.`,
        });
        return;
      }

      const newStudent = {
        id: `stu-${crypto.randomUUID().slice(0, 8)}`,
        studentCode,
        fullName,
        className,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      };
      db.students.push(newStudent);
      await saveDatabase(db);

      const user: AuthUser = {
        id: newStudent.id,
        role: 'student',
        displayName: newStudent.fullName,
        studentCode: newStudent.studentCode,
        className: newStudent.className,
      };
      const token = createSessionToken(user);
      res.status(201).json({ token, user });
    })
  );

  app.post(
    '/api/auth/student-login',
    asyncHandler(async (req, res) => {
      const db = await loadDatabase();
      const studentCode = normalizeCode(req.body?.studentCode);
      const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

      if (!studentCode || !password) {
        res.status(400).json({ error: 'Vui lòng nhập đầy đủ mã học sinh và mật khẩu.' });
        return;
      }

      const student = db.students.find((s) => s.studentCode === studentCode);
      if (!student || !verifyPassword(password, student.passwordHash)) {
        res.status(401).json({
          error: 'Mã học sinh hoặc mật khẩu chưa đúng. Nếu chưa có tài khoản, em hãy chọn "Tạo tài khoản" nhé!',
        });
        return;
      }

      const user: AuthUser = {
        id: student.id,
        role: 'student',
        displayName: student.fullName,
        studentCode: student.studentCode,
        className: student.className,
      };
      const token = createSessionToken(user);
      res.json({ token, user });
    })
  );

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: req.authUser });
  });

  // =========================================================================
  // LESSON & QUIZ ROUTES (AUTHENTICATED)
  // =========================================================================

  app.get(
    '/api/lessons',
    requireAuth,
    asyncHandler(async (req, res) => {
      const db = await loadDatabase();
      const user = req.authUser!;

      const myAllAttempts =
        user.role === 'student' ? await getStudentAttempts(db, user.id) : [];

      const summaries: LessonSummary[] = db.lessons.map((lesson) => {
        const lessonQs = db.questions.filter((q) => q.lessonId === lesson.id);
        const questionCounts = {
          level1: lessonQs.filter((q) => q.level === 1).length,
          level2: lessonQs.filter((q) => q.level === 2).length,
          level3: lessonQs.filter((q) => q.level === 3).length,
          total: lessonQs.length,
        };

        if (user.role !== 'student') {
          return { ...lesson, questionCounts };
        }

        const myAttempts = myAllAttempts.filter((a) => a.lessonId === lesson.id);

        const levelBestScores: NonNullable<LessonSummary['studentStats']>['levelBestScores'] = {
          1: undefined,
          2: undefined,
          3: undefined,
        };
        const levelsCompleted: QuizLevel[] = [];

        ([1, 2, 3] as QuizLevel[]).forEach((lvl) => {
          const lvlAtts = myAttempts.filter((a) => a.level === lvl);
          if (lvlAtts.length > 0) {
            levelsCompleted.push(lvl);
            const best = lvlAtts.reduce((acc, cur) =>
              cur.earnedPoints > acc.earnedPoints ? cur : acc
            );
            levelBestScores[lvl] = {
              bestScore: best.earnedPoints,
              maxScore: best.maxPoints,
              attempts: lvlAtts.length,
              bestCorrect: Math.max(...lvlAtts.map((a) => a.correctCount)),
              totalQuestions: best.totalQuestions,
            };
          }
        });

        const bestScore =
          Math.round(
            ((levelBestScores[1]?.bestScore ?? 0) +
              (levelBestScores[2]?.bestScore ?? 0) +
              (levelBestScores[3]?.bestScore ?? 0)) *
              100
          ) / 100;

        const bestCorrectCount =
          (levelBestScores[1]?.bestCorrect ?? 0) +
          (levelBestScores[2]?.bestCorrect ?? 0) +
          (levelBestScores[3]?.bestCorrect ?? 0);

        return {
          ...lesson,
          questionCounts,
          studentStats: {
            attemptsCount: myAttempts.length,
            bestCorrectCount,
            bestScore,
            levelsCompleted,
            levelBestScores,
          },
        };
      });

      res.json({ lessons: summaries });
    })
  );

  app.get(
    '/api/lessons/:lessonId/questions',
    requireAuth,
    asyncHandler(async (req, res) => {
      const db = await loadDatabase();
      const user = req.authUser!;
      const lessonId = cleanText(req.params.lessonId, 40);
      const lesson = db.lessons.find((l) => l.id === lessonId);

      if (!lesson) {
        res.status(404).json({ error: 'Không tìm thấy bài học này.' });
        return;
      }

      if (user.role === 'student' && !lesson.unlocked) {
        res.status(403).json({
          error: 'Bài học này chưa được giáo viên mở khóa. Em hãy học các bài đã mở khóa nhé!',
        });
        return;
      }

      const questions = db.questions
        .filter((q) => q.lessonId === lessonId)
        .sort((a, b) => a.level - b.level || a.order - b.order);

      res.json({ lesson, questions });
    })
  );

  app.post(
    '/api/attempts',
    requireStudent,
    asyncHandler(async (req, res) => {
      const db = await loadDatabase();
      const user = req.authUser!;

      const lessonId = cleanText(req.body?.lessonId, 40);
      const level = Number(req.body?.level) as QuizLevel;
      const rawResponses = Array.isArray(req.body?.responses) ? req.body.responses : [];

      if (![1, 2, 3].includes(level)) {
        res.status(400).json({ error: 'Cấp độ không hợp lệ.' });
        return;
      }

      const lesson = db.lessons.find((l) => l.id === lessonId);
      if (!lesson) {
        res.status(404).json({ error: 'Không tìm thấy bài học.' });
        return;
      }
      if (!lesson.unlocked) {
        res.status(403).json({ error: 'Bài học này chưa được giáo viên mở khóa.' });
        return;
      }

      const validResponses: QuestionResponseRecord[] = rawResponses
        .slice(0, 60)
        .map((r: Record<string, unknown>, idx: number) => {
          const attemptsUsed = r?.attemptsUsed === 2 ? 2 : 1;
          const maxPoints = Math.max(0, Math.min(10, Number(r?.maxPoints) || 0.5));
          const earnedPoints = Math.max(0, Math.min(maxPoints, Number(r?.earnedPoints) || 0));
          return {
            questionId: cleanText(r?.questionId, 60) || `q-${idx + 1}`,
            questionOrder: Math.max(1, Math.floor(Number(r?.questionOrder) || idx + 1)),
            questionPrompt: cleanText(r?.questionPrompt, 300),
            attemptsUsed,
            isCorrect: Boolean(r?.isCorrect),
            earnedPoints: Math.round(earnedPoints * 100) / 100,
            maxPoints: Math.round(maxPoints * 100) / 100,
            answerSummary: cleanText(r?.answerSummary, 600),
          };
        });

      if (validResponses.length === 0) {
        res.status(400).json({ error: 'Chưa có dữ liệu câu trả lời.' });
        return;
      }

      const summary = calculateLevelSummary(validResponses);
      const myAttempts = await getStudentAttempts(db, user.id);
      const prevCount = myAttempts.filter(
        (a) => a.lessonId === lesson.id && a.level === level
      ).length;

      const record: AttemptRecord = {
        id: `att-${crypto.randomUUID().slice(0, 10)}`,
        studentId: user.id,
        studentCode: user.studentCode ?? 'HS',
        studentName: user.displayName,
        className: user.className ?? '4A1',
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        level,
        attemptNumber: prevCount + 1,
        correctCount: summary.correctCount,
        firstTryCorrectCount: summary.firstTryCorrectCount,
        secondTryCorrectCount: summary.secondTryCorrectCount,
        totalQuestions: summary.totalQuestions,
        earnedPoints: summary.earnedPoints,
        maxPoints: summary.maxPoints,
        rating: summary.rating,
        stars: summary.stars,
        responses: validResponses,
        submittedAt: new Date().toISOString(),
      };

      // Chỉ lưu đúng bài này; không ghi đè dữ liệu của các em khác nộp cùng lúc.
      await appendAttempt(db, record);

      res.status(201).json({ attempt: record });
    })
  );

  app.get(
    '/api/student/history',
    requireStudent,
    asyncHandler(async (req, res) => {
      const db = await loadDatabase();
      const user = req.authUser!;
      const attempts = await getStudentAttempts(db, user.id);
      res.json({ attempts });
    })
  );

  // =========================================================================
  // TEACHER MANAGEMENT ROUTES (STRICTLY TEACHER ROLE)
  // =========================================================================

  app.patch(
    '/api/teacher/lessons/:lessonId/lock',
    requireTeacher,
    asyncHandler(async (req, res) => {
      const db = await loadDatabase();
      const lessonId = cleanText(req.params.lessonId, 40);
      const unlocked = Boolean(req.body?.unlocked);

      const lesson = db.lessons.find((l) => l.id === lessonId);
      if (!lesson) {
        res.status(404).json({ error: 'Không tìm thấy bài học.' });
        return;
      }

      lesson.unlocked = unlocked;
      await saveDatabase(db);
      res.json({ lesson });
    })
  );

  app.post(
    '/api/teacher/lessons/:lessonId/questions',
    requireTeacher,
    asyncHandler(async (req, res) => {
      const db = await loadDatabase();
      const lessonId = cleanText(req.params.lessonId, 40);
      const lesson = db.lessons.find((l) => l.id === lessonId);

      if (!lesson) {
        res.status(404).json({ error: 'Không tìm thấy bài học.' });
        return;
      }

      const level = Number(req.body?.level) as QuizLevel;
      const type = cleanText(req.body?.type, 30) as Question['type'];
      const prompt = cleanText(req.body?.prompt, 600);
      const subtitle = cleanText(req.body?.subtitle, 200);
      const hint = cleanText(req.body?.hint, 400);
      const explanation = cleanText(req.body?.explanation, 600);
      const points = Math.max(
        0.1,
        Math.min(5, Math.round((Number(req.body?.points) || 0.5) * 100) / 100)
      );

      if (![1, 2, 3].includes(level)) {
        res.status(400).json({ error: 'Cấp độ phải là 1, 2 hoặc 3.' });
        return;
      }
      const allowedTypes: Question['type'][] = [
        'single_choice',
        'multi_choice',
        'fill_wordbank',
        'fill_free',
        'matching',
        'essay',
      ];
      if (!allowedTypes.includes(type)) {
        res.status(400).json({ error: 'Dạng câu hỏi không hợp lệ.' });
        return;
      }
      if (prompt.length < 5) {
        res.status(400).json({ error: 'Nội dung câu hỏi cần ít nhất 5 ký tự.' });
        return;
      }

      const existingInLesson = db.questions.filter((q) => q.lessonId === lessonId);
      const nextOrder =
        existingInLesson.length > 0
          ? Math.max(...existingInLesson.map((q) => q.order)) + 1
          : 1;

      const newQuestion: Question = {
        id: `q-custom-${crypto.randomUUID().slice(0, 8)}`,
        lessonId,
        level,
        order: nextOrder,
        type,
        prompt,
        subtitle: subtitle || undefined,
        points,
        hint: hint || 'Em hãy đọc thật kỹ đề bài và nhớ lại kiến thức Khoa học lớp 4 nhé!',
        explanation: explanation || 'Hãy ghi nhớ kiến thức khoa học quan trọng này nhé!',
        isCustom: true,
      };

      if (type === 'single_choice' || type === 'multi_choice') {
        const rawOptions = Array.isArray(req.body?.options) ? req.body.options : [];
        const options = rawOptions
          .slice(0, 6)
          .map((opt: Record<string, unknown>, idx: number) => ({
            id: cleanText(opt?.id, 4) || String.fromCharCode(65 + idx),
            text: cleanText(opt?.text, 300),
          }))
          .filter((o: { id: string; text: string }) => o.text.length > 0);

        const rawCorrect = Array.isArray(req.body?.correctOptionIds)
          ? req.body.correctOptionIds
          : [];
        const correctOptionIds = rawCorrect
          .map((id: unknown) => cleanText(id, 4))
          .filter((id: string) => options.some((o: { id: string }) => o.id === id));

        if (options.length < 2) {
          res.status(400).json({ error: 'Câu hỏi trắc nghiệm cần ít nhất 2 phương án trả lời.' });
          return;
        }
        if (correctOptionIds.length < 1) {
          res.status(400).json({ error: 'Vui lòng chọn ít nhất 1 đáp án đúng.' });
          return;
        }

        newQuestion.options = options;
        newQuestion.correctOptionIds =
          type === 'single_choice' ? [correctOptionIds[0]] : correctOptionIds;
        if (type === 'multi_choice') {
          newQuestion.requiredSelectCount = correctOptionIds.length;
        }
      } else if (type === 'fill_free' || type === 'fill_wordbank') {
        const rawBlanks = Array.isArray(req.body?.blanks) ? req.body.blanks : [];
        const blanks = rawBlanks
          .slice(0, 8)
          .map((b: Record<string, unknown>, idx: number) => {
            const displayAnswer = cleanText(b?.displayAnswer, 120);
            const acceptedRaw = Array.isArray(b?.acceptedAnswers)
              ? b.acceptedAnswers.map((a: unknown) => cleanText(a, 120)).filter(Boolean)
              : [];
            const acceptedAnswers =
              acceptedRaw.length > 0 ? acceptedRaw : displayAnswer ? [displayAnswer] : [];
            return {
              id: `cb-${idx + 1}`,
              label: cleanText(b?.label, 40) || `Ý ${idx + 1}`,
              beforeText: cleanText(b?.beforeText, 240),
              afterText: cleanText(b?.afterText, 240),
              acceptedAnswers,
              displayAnswer: displayAnswer || acceptedAnswers[0] || '',
            };
          })
          .filter((b: { acceptedAnswers: string[] }) => b.acceptedAnswers.length > 0);

        if (blanks.length === 0) {
          res.status(400).json({ error: 'Vui lòng nhập ít nhất 1 chỗ trống kèm đáp án đúng.' });
          return;
        }
        newQuestion.blanks = blanks;
        if (type === 'fill_wordbank') {
          const rawBank = Array.isArray(req.body?.wordBank)
            ? req.body.wordBank.map((w: unknown) => cleanText(w, 80)).filter(Boolean)
            : [];
          newQuestion.wordBank =
            rawBank.length > 0
              ? rawBank
              : blanks.map((b: { displayAnswer: string }) => b.displayAnswer);
        }
      } else if (type === 'matching') {
        const rawPairs = Array.isArray(req.body?.pairs) ? req.body.pairs : [];
        const cleaned = rawPairs
          .slice(0, 6)
          .map((p: Record<string, unknown>, idx: number) => ({
            leftId: String(idx + 1),
            leftText: cleanText(p?.leftText, 200),
            rightId: String.fromCharCode(65 + idx),
            rightText: cleanText(p?.rightText, 200),
          }))
          .filter((p: { leftText: string; rightText: string }) => p.leftText && p.rightText);

        if (cleaned.length < 2) {
          res.status(400).json({ error: 'Câu hỏi nối cột cần ít nhất 2 cặp.' });
          return;
        }
        newQuestion.matchingLeft = cleaned.map((p: { leftId: string; leftText: string }) => ({
          id: p.leftId,
          text: `${p.leftId}. ${p.leftText}`,
        }));
        newQuestion.matchingRight = cleaned.map((p: { rightId: string; rightText: string }) => ({
          id: p.rightId,
          text: `${p.rightId}. ${p.rightText}`,
        }));
        const matches: Record<string, string[]> = {};
        cleaned.forEach((p: { leftId: string; rightId: string }) => {
          matches[p.leftId] = [p.rightId];
        });
        newQuestion.correctMatches = matches;
      } else if (type === 'essay') {
        const sampleAnswer = cleanText(req.body?.sampleAnswer, 800);
        const rawKeywords = cleanText(req.body?.keywords, 300);
        const keywordGroups = rawKeywords
          .split(',')
          .map((kw) => kw.trim())
          .filter(Boolean)
          .map((kw) => [kw]);

        if (!sampleAnswer) {
          res.status(400).json({ error: 'Vui lòng nhập đáp án mẫu cho câu hỏi tự luận.' });
          return;
        }

        newQuestion.essayParts = [
          {
            id: 'p-custom-1',
            label: 'Bài làm của em',
            prompt,
            points,
            sampleAnswer,
            keywordGroups:
              keywordGroups.length > 0
                ? keywordGroups
                : [[sampleAnswer.split(' ').slice(0, 3).join(' ')]],
          },
        ];
      }

      db.questions.push(newQuestion);
      await saveDatabase(db);
      res.status(201).json({ question: newQuestion });
    })
  );

  app.get(
    '/api/teacher/lessons/:lessonId/word-template',
    requireTeacher,
    asyncHandler(async (req, res) => {
      const db = await loadDatabase();
      const lessonId = cleanText(req.params.lessonId, 40);
      const lesson = db.lessons.find((l) => l.id === lessonId);
      if (!lesson) {
        res.status(404).json({ error: 'Không tìm thấy bài học.' });
        return;
      }

      const docxBuffer = buildSampleWordTemplateDocx(lesson);
      const filename = `mau-cau-hoi-bai-${String(lesson.number).padStart(2, '0')}.docx`;
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      );
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(docxBuffer);
    })
  );

  app.post(
    '/api/teacher/lessons/:lessonId/import-word/preview',
    requireTeacher,
    asyncHandler(async (req, res) => {
      const db = await loadDatabase();
      const lessonId = cleanText(req.params.lessonId, 40);
      const lesson = db.lessons.find((l) => l.id === lessonId);
      if (!lesson) {
        res.status(404).json({ error: 'Không tìm thấy bài học.' });
        return;
      }

      const fileName = cleanText(req.body?.fileName, 160) || 'cau-hoi.docx';
      const fileBase64 = typeof req.body?.fileBase64 === 'string' ? req.body.fileBase64 : '';
      if (!fileBase64) {
        res.status(400).json({ error: 'Vui lòng chọn file Word (.docx) cần tải lên.' });
        return;
      }

      const cleanBase64 = fileBase64.includes(',') ? fileBase64.split(',').pop() ?? '' : fileBase64;
      const buffer = Buffer.from(cleanBase64, 'base64');
      if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
        res.status(400).json({ error: 'Dung lượng file không hợp lệ (tối đa khoảng 3MB).' });
        return;
      }

      try {
        const preview = await convertUploadedWordToLessonPackages(fileName, buffer, lesson);
        res.json(preview);
      } catch (err) {
        res.status(400).json({
          error:
            err instanceof Error
              ? err.message
              : 'Không thể đọc và chuyển đổi file Word. Thầy/cô hãy kiểm tra lại định dạng .docx nhé.',
        });
      }
    })
  );

  app.post(
    '/api/teacher/lessons/:lessonId/questions/bulk',
    requireTeacher,
    asyncHandler(async (req, res) => {
      const db = await loadDatabase();
      const lessonId = cleanText(req.params.lessonId, 40);
      const lesson = db.lessons.find((l) => l.id === lessonId);
      if (!lesson) {
        res.status(404).json({ error: 'Không tìm thấy bài học.' });
        return;
      }

      const mode = req.body?.mode === 'append' ? 'append' : 'replace';
      const rawQuestions = Array.isArray(req.body?.questions) ? req.body.questions : [];
      if (rawQuestions.length === 0) {
        res.status(400).json({ error: 'Danh sách câu hỏi cần lưu đang trống.' });
        return;
      }

      const existingInLesson = db.questions.filter((q) => q.lessonId === lessonId);
      const startingOrder =
        mode === 'append' && existingInLesson.length > 0
          ? Math.max(...existingInLesson.map((q) => q.order)) + 1
          : 1;

      const sanitized = sanitizeImportedQuestions(rawQuestions, lessonId, startingOrder);
      if (sanitized.length === 0) {
        res.status(400).json({ error: 'Không có câu hỏi hợp lệ để lưu vào bài học.' });
        return;
      }

      if (mode === 'replace') {
        db.questions = db.questions.filter((q) => q.lessonId !== lessonId);
      }
      db.questions.push(...sanitized);
      await saveDatabase(db);

      const updatedQuestions = db.questions
        .filter((q) => q.lessonId === lessonId)
        .sort((a, b) => a.level - b.level || a.order - b.order);

      res.status(201).json({
        lesson,
        questions: updatedQuestions,
        savedCount: sanitized.length,
      });
    })
  );

  // Sửa nội dung một câu hỏi (giữ nguyên mã câu, bài học, thứ tự và dạng câu hỏi)
  app.put(
    '/api/teacher/questions/:questionId',
    requireTeacher,
    asyncHandler(async (req, res) => {
      const db = await loadDatabase();
      const questionId = cleanText(req.params.questionId, 60);
      const idx = db.questions.findIndex((q) => q.id === questionId);
      if (idx === -1) {
        res.status(404).json({ error: 'Không tìm thấy câu hỏi.' });
        return;
      }

      const existing = db.questions[idx];
      const incoming =
        req.body?.question && typeof req.body.question === 'object'
          ? (req.body.question as Record<string, unknown>)
          : (req.body as Record<string, unknown>);

      // Dùng lại bộ lọc dữ liệu chuẩn của phần nhập Word để đảm bảo dữ liệu hợp lệ.
      const [clean] = sanitizeImportedQuestions(
        [{ ...incoming, type: existing.type }],
        existing.lessonId,
        existing.order
      );
      if (!clean) {
        res.status(400).json({
          error:
            'Câu hỏi chưa hợp lệ. Thầy/cô hãy kiểm tra lại nội dung đề bài, các phương án và đáp án đúng.',
        });
        return;
      }

      const updated: Question = {
        ...clean,
        id: existing.id,
        lessonId: existing.lessonId,
        order: existing.order,
        isCustom: existing.isCustom,
      };
      db.questions[idx] = updated;
      await saveDatabase(db);
      res.json({ question: updated });
    })
  );

  app.delete(
    '/api/teacher/questions/:questionId',
    requireTeacher,
    asyncHandler(async (req, res) => {
      const db = await loadDatabase();
      const questionId = cleanText(req.params.questionId, 60);
      const idx = db.questions.findIndex((q) => q.id === questionId);
      if (idx === -1) {
        res.status(404).json({ error: 'Không tìm thấy câu hỏi.' });
        return;
      }
      db.questions.splice(idx, 1);
      await saveDatabase(db);
      res.json({ deletedId: questionId });
    })
  );

  app.get(
    '/api/teacher/students',
    requireTeacher,
    asyncHandler(async (_req, res) => {
      const db = await loadDatabase();
      const attempts = await getAllAttempts(db);
      res.json({ students: buildTeacherStudentReports(db, attempts) });
    })
  );

  app.get(
    '/api/teacher/export/progress.csv',
    requireTeacher,
    asyncHandler(async (_req, res) => {
      const db = await loadDatabase();
      const reports = buildTeacherStudentReports(db, await getAllAttempts(db));
      const csv = buildStudentsSummaryCsv(reports);
      const filename = `tien-do-hoc-sinh-${formatIsoDateStamp()}.csv`;
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(csv);
    })
  );

  app.get(
    '/api/teacher/export/attempts.csv',
    requireTeacher,
    asyncHandler(async (_req, res) => {
      const db = await loadDatabase();
      const reports = buildTeacherStudentReports(db, await getAllAttempts(db));
      const csv = buildStudentAttemptsCsv(reports);
      const filename = `chi-tiet-luot-lam-bai-${formatIsoDateStamp()}.csv`;
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(csv);
    })
  );

  app.post(
    '/api/teacher/students',
    requireTeacher,
    asyncHandler(async (req, res) => {
      const db = await loadDatabase();
      const studentCode = normalizeCode(req.body?.studentCode);
      const fullName = cleanText(req.body?.fullName, 80);
      const className = cleanText(req.body?.className, 20) || '4A1';
      const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

      if (studentCode.length < 3 || fullName.length < 2 || password.length < 4) {
        res.status(400).json({
          error: 'Vui lòng nhập mã học sinh (>=3 ký tự), họ tên và mật khẩu (>=4 ký tự).',
        });
        return;
      }

      if (db.students.some((s) => s.studentCode === studentCode)) {
        res.status(409).json({ error: `Mã học sinh ${studentCode} đã tồn tại.` });
        return;
      }

      const newStu = {
        id: `stu-${crypto.randomUUID().slice(0, 8)}`,
        studentCode,
        fullName,
        className,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      };
      db.students.push(newStu);
      await saveDatabase(db);

      res.status(201).json({
        student: {
          id: newStu.id,
          studentCode: newStu.studentCode,
          fullName: newStu.fullName,
          className: newStu.className,
          createdAt: newStu.createdAt,
        },
      });
    })
  );

  app.patch(
    '/api/teacher/students/:studentId/password',
    requireTeacher,
    asyncHandler(async (req, res) => {
      const db = await loadDatabase();
      const studentId = cleanText(req.params.studentId, 40);
      const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

      if (password.length < 4 || password.length > 64) {
        res.status(400).json({ error: 'Mật khẩu mới cần từ 4 đến 64 ký tự.' });
        return;
      }

      const student = db.students.find((s) => s.id === studentId);
      if (!student) {
        res.status(404).json({ error: 'Không tìm thấy học sinh.' });
        return;
      }

      student.passwordHash = hashPassword(password);
      await saveDatabase(db);
      res.json({ ok: true, studentCode: student.studentCode });
    })
  );

  // Express error handler for uncaught async errors
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled API error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Đã xảy ra lỗi máy chủ. Vui lòng thử lại sau.' });
    }
  });

  return app;
}

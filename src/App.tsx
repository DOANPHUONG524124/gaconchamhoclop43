import { useCallback, useEffect, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { LessonDetail } from './components/LessonDetail';
import { LessonList } from './components/LessonList';
import { QuizArena } from './components/QuizArena';
import { SemesterHub } from './components/SemesterHub';
import { StudentHistory } from './components/StudentHistory';
import { TeacherDashboard, type TeacherTab } from './components/TeacherDashboard';
import { TopBar } from './components/TopBar';
import { api } from './lib/api';
import type {
  AttemptRecord,
  AuthUser,
  LessonSummary,
  Question,
  QuestionResponseRecord,
  QuizLevel,
  SemesterNumber,
} from './shared/types';

type StudentView = 'hub' | 'lessons' | 'lesson-detail' | 'quiz' | 'history';

export default function App() {
  // In-memory Bearer token & authenticated user (never stored in localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);

  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [studentView, setStudentView] = useState<StudentView>('hub');
  const [activeSemester, setActiveSemester] = useState<SemesterNumber>(1);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [activeLevel, setActiveLevel] = useState<QuizLevel>(1);
  const [quizSeed, setQuizSeed] = useState<number>(() => Date.now());
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [submittingAttempt, setSubmittingAttempt] = useState(false);

  const [studentHistory, setStudentHistory] = useState<AttemptRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const [teacherTab, setTeacherTab] = useState<TeacherTab>('lessons');
  const [bannerError, setBannerError] = useState<string | null>(null);

  const refreshLessons = useCallback(async (authToken: string) => {
    const res = await api.getLessons(authToken);
    setLessons(res.lessons);
  }, []);

  useEffect(() => {
    if (!token) return;
    refreshLessons(token).catch((err) => {
      setBannerError(err instanceof Error ? err.message : 'Không thể tải danh sách bài học.');
    });
  }, [token, refreshLessons]);

  function handleAuthenticated(nextToken: string, nextUser: AuthUser) {
    setBannerError(null);
    setToken(nextToken);
    setUser(nextUser);
    setQuizSeed(Date.now() ^ Math.floor(Math.random() * 0x7fffffff));
    setStudentView('hub');
    setTeacherTab('lessons');
  }

  function handleLogout() {
    setToken(null);
    setUser(null);
    setLessons([]);
    setSelectedLessonId(null);
    setActiveQuestions([]);
    setStudentHistory([]);
    setBannerError(null);
  }

  async function handleOpenLesson(lesson: LessonSummary) {
    if (!token || !lesson.unlocked) return;
    setBannerError(null);
    setSelectedLessonId(lesson.id);
    setActiveSemester(lesson.semester);
    setStudentView('lesson-detail');
    setLoadingQuestions(true);
    try {
      const res = await api.getLessonQuestions(token, lesson.id);
      setActiveQuestions(res.questions);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Không thể mở bài học.');
      setStudentView('lessons');
    } finally {
      setLoadingQuestions(false);
    }
  }

  async function handleOpenHistory() {
    if (!token) return;
    setStudentView('history');
    setLoadingHistory(true);
    try {
      const res = await api.getStudentHistory(token);
      setStudentHistory(res.attempts);
    } finally {
      setLoadingHistory(false);
    }
  }

  async function handleCompleteLevel(responses: QuestionResponseRecord[]) {
    if (!token || !selectedLessonId) return;
    setSubmittingAttempt(true);
    try {
      await api.submitAttempt(token, {
        lessonId: selectedLessonId,
        level: activeLevel,
        responses,
      });
      await refreshLessons(token);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Không thể lưu kết quả ôn luyện.');
    } finally {
      setSubmittingAttempt(false);
    }
  }

  const selectedLesson = lessons.find((l) => l.id === selectedLessonId) ?? null;

  const activeTopView =
    user?.role === 'teacher' ? `teacher-${teacherTab}` : studentView;

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar
        user={user}
        activeView={activeTopView}
        activeSemester={activeSemester}
        onNavigateHome={() => {
          if (user?.role === 'student') setStudentView('hub');
          if (user?.role === 'teacher') setTeacherTab('lessons');
        }}
        onSelectSemester={(sem) => {
          setActiveSemester(sem);
          setStudentView('lessons');
        }}
        onOpenHistory={handleOpenHistory}
        onOpenTeacherTab={(tab) => setTeacherTab(tab)}
        onLogout={handleLogout}
      />

      {bannerError && (
        <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-4">
          <div
            role="alert"
            className="p-4 rounded-2xl bg-[#FFF1F2] border-2 border-[#FDA4AF] text-[#9F1239] font-bold flex items-center justify-between gap-3"
          >
            <span>{bannerError}</span>
            <button
              type="button"
              onClick={() => setBannerError(null)}
              className="text-sm font-extrabold underline"
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      <div className="flex-1">
        {!user || !token ? (
          <AuthScreen onAuthenticated={handleAuthenticated} />
        ) : user.role === 'teacher' ? (
          <TeacherDashboard
            token={token}
            user={user}
            activeTab={teacherTab}
            lessons={lessons}
            onChangeTab={setTeacherTab}
            onRefreshLessons={() => refreshLessons(token)}
          />
        ) : studentView === 'hub' ? (
          <SemesterHub
            user={user}
            lessons={lessons}
            onSelectSemester={(sem) => {
              setActiveSemester(sem);
              setStudentView('lessons');
            }}
            onOpenLesson={handleOpenLesson}
            onOpenHistory={handleOpenHistory}
          />
        ) : studentView === 'lessons' ? (
          <LessonList
            semester={activeSemester}
            lessons={lessons}
            onBack={() => setStudentView('hub')}
            onSwitchSemester={(sem) => setActiveSemester(sem)}
            onSelectLesson={handleOpenLesson}
          />
        ) : studentView === 'lesson-detail' && selectedLesson ? (
          <LessonDetail
            lesson={selectedLesson}
            questions={activeQuestions}
            loading={loadingQuestions}
            onBack={() => setStudentView('lessons')}
            onStartLevel={(lvl) => {
              setActiveLevel(lvl);
              setQuizSeed(Date.now() ^ Math.floor(Math.random() * 0x7fffffff));
              setStudentView('quiz');
            }}
          />
        ) : studentView === 'quiz' && selectedLesson ? (
          <QuizArena
            key={`${selectedLesson.id}-${activeLevel}-${quizSeed}`}
            lesson={selectedLesson}
            level={activeLevel}
            questions={activeQuestions}
            shuffleSeed={quizSeed}
            submittingAttempt={submittingAttempt}
            onExit={() => setStudentView('lesson-detail')}
            onCompleteLevel={handleCompleteLevel}
            onGoNextLevel={(nextLevel) => {
              setActiveLevel(nextLevel);
              setQuizSeed(Date.now() ^ Math.floor(Math.random() * 0x7fffffff));
            }}
          />
        ) : (
          <StudentHistory
            user={user}
            attempts={studentHistory}
            loading={loadingHistory}
            onBack={() => setStudentView('hub')}
          />
        )}
      </div>

      <footer className="mt-10 border-t-2 border-[#9AD3E8] bg-white/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-sm font-bold text-[#1E4E5A]">
          <span>Gà Con Chăm Chỉ · Ứng dụng ôn luyện môn Khoa học lớp 4</span>
          <span>Học kì I &amp; Học kì II · 3 cấp độ chinh phục theo Thông tư 27</span>
        </div>
      </footer>
    </div>
  );
}

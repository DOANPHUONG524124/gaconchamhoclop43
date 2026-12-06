import { useEffect, useState, type FormEvent } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Eye,
  FileSpreadsheet,
  FileUp,
  KeyRound,
  Lock,
  LockOpen,
  Pencil,
  PlusCircle,
  RefreshCw,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import { downloadCertificateHtml, downloadCsvFile } from '../lib/certificateExport';
import {
  buildDefaultStudentAwardDraft,
  buildStudentAttemptsCsv,
  buildStudentsSummaryCsv,
  formatFileSlug,
  formatIsoDateStamp,
} from '../shared/teacherExport';
import type {
  AttemptRecord,
  AuthUser,
  LessonSummary,
  Question,
  QuizLevel,
  SemesterNumber,
  TeacherStudentReport,
} from '../shared/types';
import { TeacherCertificateModal } from './TeacherCertificateModal';
import { TeacherQuestionEditor } from './TeacherQuestionEditor';
import { TeacherQuestionForm } from './TeacherQuestionForm';
import { TeacherWordImportModal } from './TeacherWordImportModal';

export type TeacherTab = 'lessons' | 'questions' | 'students' | 'accounts';

interface TeacherDashboardProps {
  token: string;
  user: AuthUser;
  activeTab: TeacherTab;
  lessons: LessonSummary[];
  onChangeTab: (tab: TeacherTab) => void;
  onRefreshLessons: () => Promise<void>;
}

const QUESTION_TYPE_LABELS: Record<Question['type'], string> = {
  single_choice: 'Trắc nghiệm 1 đáp án',
  multi_choice: 'Trắc nghiệm nhiều đáp án',
  fill_wordbank: 'Điền từ (có khung gợi ý)',
  fill_free: 'Điền từ tự do',
  matching: 'Nối cột A – B',
  essay: 'Tự luận vận dụng',
};

export function TeacherDashboard({
  token,
  user,
  activeTab,
  lessons,
  onChangeTab,
  onRefreshLessons,
}: TeacherDashboardProps) {
  const [semesterFilter, setSemesterFilter] = useState<SemesterNumber>(1);
  const [togglingLessonId, setTogglingLessonId] = useState<string | null>(null);

  // Questions Bank state
  const [selectedLessonId, setSelectedLessonId] = useState<string>('lesson-01');
  const [levelFilter, setLevelFilter] = useState<QuizLevel | 'all'>('all');
  const [lessonQuestions, setLessonQuestions] = useState<Question[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [wordImportLesson, setWordImportLesson] = useState<LessonSummary | null>(null);
  const [wordImportNotice, setWordImportNotice] = useState<string | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [questionNotice, setQuestionNotice] = useState<string | null>(null);

  // Students Report & Accounts state
  const [students, setStudents] = useState<TeacherStudentReport[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [progressFilter, setProgressFilter] = useState<'all' | 'completed' | 'not_started'>('all');
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [inspectedStudent, setInspectedStudent] = useState<TeacherStudentReport | null>(null);
  const [certificateTarget, setCertificateTarget] = useState<{
    student: TeacherStudentReport;
    attempt?: AttemptRecord | null;
  } | null>(null);

  // Create Student Account form
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newClass, setNewClass] = useState('4A1');
  const [newPass, setNewPass] = useState('');
  const [accountMsg, setAccountMsg] = useState<string | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);

  // Password reset inline state
  const [resetTargetId, setResetTargetId] = useState<string | null>(null);
  const [resetPassValue, setResetPassValue] = useState('');

  async function loadQuestionsForLesson(lessonId: string) {
    setLoadingQuestions(true);
    try {
      const res = await api.getLessonQuestions(token, lessonId);
      setLessonQuestions(res.questions);
    } finally {
      setLoadingQuestions(false);
    }
  }

  async function loadStudents() {
    setLoadingStudents(true);
    try {
      const res = await api.getTeacherStudents(token);
      setStudents(res.students);
    } finally {
      setLoadingStudents(false);
    }
  }

  useEffect(() => {
    loadStudents().catch(() => {});
  }, [token]);

  useEffect(() => {
    if (activeTab === 'questions') {
      loadQuestionsForLesson(selectedLessonId).catch(() => {});
    }
    if (activeTab === 'students' || activeTab === 'accounts') {
      loadStudents().catch(() => {});
    }
  }, [activeTab, selectedLessonId]);

  async function handleToggleLock(lesson: LessonSummary) {
    setTogglingLessonId(lesson.id);
    try {
      await api.toggleLessonLock(token, lesson.id, !lesson.unlocked);
      await onRefreshLessons();
    } finally {
      setTogglingLessonId(null);
    }
  }

  async function handleAddQuestion(payload: Record<string, unknown>) {
    await api.addQuestion(token, selectedLessonId, payload);
    await loadQuestionsForLesson(selectedLessonId);
    await onRefreshLessons();
  }

  async function handleUpdateQuestion(updated: Question) {
    await api.updateQuestion(token, updated);
    await loadQuestionsForLesson(selectedLessonId);
    await onRefreshLessons();
    setQuestionNotice(`Đã lưu chỉnh sửa Câu ${updated.order}.`);
  }

  async function handleDeleteQuestion(questionId: string) {
    if (!window.confirm('Thầy/cô chắc chắn muốn xóa câu hỏi này? Thao tác không thể hoàn tác.')) {
      return;
    }
    await api.deleteQuestion(token, questionId);
    await loadQuestionsForLesson(selectedLessonId);
    await onRefreshLessons();
  }

  async function handleCreateStudent(e: FormEvent) {
    e.preventDefault();
    setAccountError(null);
    setAccountMsg(null);
    try {
      const res = await api.createStudent(token, {
        studentCode: newCode.trim(),
        fullName: newName.trim(),
        className: newClass.trim() || '4A1',
        password: newPass,
      });
      setNewCode('');
      setNewName('');
      setNewPass('');
      setAccountMsg(`Đã tạo tài khoản học sinh ${res.student.studentCode} – ${res.student.fullName}!`);
      await loadStudents();
    } catch (err) {
      setAccountError(err instanceof Error ? err.message : 'Không thể tạo tài khoản học sinh.');
    }
  }

  async function handleResetPassword(studentId: string) {
    setAccountError(null);
    setAccountMsg(null);
    try {
      const res = await api.resetStudentPassword(token, studentId, resetPassValue);
      setResetTargetId(null);
      setResetPassValue('');
      setAccountMsg(`Đã cập nhật mật khẩu mới cho học sinh ${res.studentCode}!`);
    } catch (err) {
      setAccountError(err instanceof Error ? err.message : 'Không thể đặt lại mật khẩu.');
    }
  }

  const selectedLesson = lessons.find((l) => l.id === selectedLessonId) ?? lessons[0];
  const filteredLessons = lessons.filter((l) => l.semester === semesterFilter);
  const filteredQuestions =
    levelFilter === 'all'
      ? lessonQuestions
      : lessonQuestions.filter((q) => q.level === levelFilter);

  const filteredStudents = students.filter((s) => {
    if (progressFilter === 'completed' && s.totalAttempts === 0) return false;
    if (progressFilter === 'not_started' && s.totalAttempts > 0) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      s.fullName.toLowerCase().includes(q) ||
      s.studentCode.toLowerCase().includes(q) ||
      s.className.toLowerCase().includes(q)
    );
  });

  function handleExportSummaryCsv() {
    const csv = buildStudentsSummaryCsv(filteredStudents);
    const filename = `tien-do-hoc-sinh-${formatIsoDateStamp()}.csv`;
    downloadCsvFile(csv, filename);
    setExportNotice(
      `Đã xuất file CSV tổng hợp tiến độ của ${filteredStudents.length} học sinh (${filename}).`
    );
  }

  function handleExportDetailedAttemptsCsv(targetStudents: TeacherStudentReport[], label: string) {
    const attemptCount = targetStudents.reduce((sum, s) => sum + s.attempts.length, 0);
    const csv = buildStudentAttemptsCsv(targetStudents);
    const filename =
      targetStudents.length === 1
        ? `chi-tiet-bai-lam-${targetStudents[0].studentCode}-${formatFileSlug(targetStudents[0].fullName)}.csv`
        : `chi-tiet-luot-lam-bai-${formatIsoDateStamp()}.csv`;
    downloadCsvFile(csv, filename);
    setExportNotice(
      `Đã xuất file CSV chi tiết (${attemptCount} lượt làm bài) cho ${label} (${filename}).`
    );
  }

  function handleExportBatchCertificates() {
    const eligible = filteredStudents.filter((s) => s.totalAttempts > 0);
    if (eligible.length === 0) {
      setExportNotice('Chưa có học sinh nào hoàn thành bài làm trong danh sách đang lọc để xuất khen thưởng.');
      return;
    }
    const now = new Date();
    const drafts = eligible.map((stu) =>
      buildDefaultStudentAwardDraft(stu, user.displayName, now)
    );
    const filename = `khen-thuong-lop-${formatIsoDateStamp()}.html`;
    downloadCertificateHtml(drafts, filename);
    setExportNotice(
      `Đã xuất bộ phiếu khen thưởng cho ${eligible.length} học sinh đã hoàn thành bài (${filename}).`
    );
  }

  const totalAttemptsAll = students.reduce((sum, s) => sum + s.totalAttempts, 0);
  const unlockedLessonsCount = lessons.filter((l) => l.unlocked).length;
  const activeStudentsCount = students.filter((s) => s.totalAttempts > 0).length;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Teacher Header & Summary KPIs */}
      <section className="clay-surface rounded-3xl p-6 sm:p-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-extrabold text-[#0284C7] mb-1">
              Cổng Quản Lý Giáo Viên · Môn Khoa học lớp 4
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
              Xin chào {user.displayName}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'lessons', label: 'Quản lý bài học', icon: BookOpen },
                { id: 'questions', label: 'Ngân hàng câu hỏi', icon: PlusCircle },
                { id: 'students', label: 'Theo dõi học sinh', icon: BarChart3 },
                { id: 'accounts', label: 'Tài khoản HS', icon: Users },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeTab(tab.id)}
                  className={`btn-3d px-4 py-2.5 rounded-xl text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap ${
                    isActive ? 'btn-3d-sky' : 'btn-3d-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4-Column KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t-2 border-[#E2EDF8]">
          <div className="bg-[#F0F9FF] rounded-2xl p-4 border-2 border-[#BAE6FD]">
            <p className="text-sm font-bold text-[#0369A1]">Bài học đang mở khóa</p>
            <p className="font-display text-3xl font-extrabold text-[#0F172A] font-mono-num mt-1">
              {unlockedLessonsCount}/{lessons.length}
            </p>
          </div>
          <div className="bg-[#FFFBEB] rounded-2xl p-4 border-2 border-[#FDE68A]">
            <p className="text-sm font-bold text-[#B45309]">Tổng số học sinh</p>
            <p className="font-display text-3xl font-extrabold text-[#0F172A] font-mono-num mt-1">
              {students.length} em
            </p>
          </div>
          <div className="bg-[#F0FDF4] rounded-2xl p-4 border-2 border-[#BBF7D0]">
            <p className="text-sm font-bold text-[#047857]">Học sinh đã ôn luyện</p>
            <p className="font-display text-3xl font-extrabold text-[#0F172A] font-mono-num mt-1">
              {activeStudentsCount}/{students.length}
            </p>
          </div>
          <div className="bg-[#FDF2F8] rounded-2xl p-4 border-2 border-[#FBCFE8]">
            <p className="text-sm font-bold text-[#9D174D]">Tổng lượt làm bài</p>
            <p className="font-display text-3xl font-extrabold text-[#0F172A] font-mono-num mt-1">
              {totalAttemptsAll} lượt
            </p>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* TAB 1: LESSON LOCK / UNLOCK MANAGEMENT                            */}
      {/* ================================================================= */}
      {activeTab === 'lessons' && (
        <section>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                Quản lý mở khóa &amp; nhập câu hỏi bài học
              </h2>
              <p className="text-base font-semibold text-[#475569]">
                Mở khóa bài học hoặc tải file Word (.docx) để tự động chuyển thành 3 gói câu hỏi giống Bài 1.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSemesterFilter(1)}
                className={`btn-3d px-4 py-2.5 rounded-xl text-sm font-extrabold whitespace-nowrap ${
                  semesterFilter === 1 ? 'btn-3d-sky' : 'btn-3d-white'
                }`}
              >
                Học kì I (16 bài)
              </button>
              <button
                type="button"
                onClick={() => setSemesterFilter(2)}
                className={`btn-3d px-4 py-2.5 rounded-xl text-sm font-extrabold whitespace-nowrap ${
                  semesterFilter === 2 ? 'btn-3d-emerald' : 'btn-3d-white'
                }`}
              >
                Học kì II (14 bài)
              </button>
            </div>
          </div>

          {wordImportNotice && (
            <div
              role="status"
              className="mb-4 p-3.5 rounded-2xl bg-[#ECFDF5] border-2 border-[#86EFAC] text-[#065F46] text-sm font-extrabold flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{wordImportNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setWordImportNotice(null)}
                aria-label="Đóng thông báo nhập file Word"
                className="p-1 rounded-lg hover:bg-[#D1FAE5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="space-y-3">
            {filteredLessons.map((lesson) => (
              <div
                key={lesson.id}
                data-testid={`teacher-lesson-row-${lesson.id}`}
                className="clay-surface rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={`w-11 h-11 rounded-xl flex items-center justify-center font-display text-xl font-extrabold shrink-0 border-2 ${
                      lesson.unlocked
                        ? 'bg-[#DCFCE7] border-[#10B981] text-[#047857]'
                        : 'bg-[#F1F5F9] border-[#CBD5E1] text-[#64748B]'
                    }`}
                  >
                    {lesson.number}
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-[#64748B]">
                      {lesson.topic} · Mức 1: <span className="font-mono-num">{lesson.questionCounts.level1}</span> · Mức 2:{' '}
                      <span className="font-mono-num">{lesson.questionCounts.level2}</span> · Mức 3:{' '}
                      <span className="font-mono-num">{lesson.questionCounts.level3}</span> câu
                    </p>
                    <h3 className="font-display text-xl font-extrabold text-[#0F172A]">
                      Bài {lesson.number}: {lesson.title}
                    </h3>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setWordImportLesson(lesson)}
                    aria-label={`Tải file Word câu hỏi cho Bài ${lesson.number}`}
                    className="btn-3d btn-3d-sky px-3.5 py-2 rounded-xl text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <FileUp className="w-4 h-4" />
                    <span>Tải file Word</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLessonId(lesson.id);
                      onChangeTab('questions');
                    }}
                    className="btn-3d btn-3d-white px-4 py-2 rounded-xl text-sm font-extrabold whitespace-nowrap"
                  >
                    Câu hỏi ({lesson.questionCounts.total})
                  </button>
                  <button
                    type="button"
                    disabled={togglingLessonId === lesson.id}
                    onClick={() => handleToggleLock(lesson)}
                    aria-label={`${lesson.unlocked ? 'Khóa' : 'Mở khóa'} Bài ${lesson.number}`}
                    className={`btn-3d px-4 py-2 rounded-xl text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap min-w-[140px] justify-center ${
                      lesson.unlocked ? 'btn-3d-emerald' : 'btn-3d-white'
                    }`}
                  >
                    {lesson.unlocked ? (
                      <>
                        <LockOpen className="w-4 h-4" />
                        <span>Đang mở khóa</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 text-[#64748B]" />
                        <span>Mở khóa bài</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* TAB 2: QUESTION BANK & ADD NEW QUESTION                           */}
      {/* ================================================================= */}
      {activeTab === 'questions' && selectedLesson && (
        <section className="space-y-6">
          <div className="clay-surface rounded-3xl p-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex-1">
              <label
                htmlFor="teacher-lesson-select"
                className="block text-sm font-extrabold text-[#1E293B] mb-1.5"
              >
                Chọn bài học cần quản lý câu hỏi
              </label>
              <select
                id="teacher-lesson-select"
                value={selectedLessonId}
                onChange={(e) => setSelectedLessonId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-[#CBD5E1] bg-[#F8FAFC] text-base font-extrabold text-[#0F172A]"
              >
                {lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    Học kì {l.semester === 1 ? 'I' : 'II'} · Bài {l.number}: {l.title} ({l.questionCounts.total} câu)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setWordImportLesson(selectedLesson)}
                className="btn-3d btn-3d-sky px-3.5 py-2.5 rounded-xl text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap mr-1"
              >
                <FileUp className="w-4 h-4" />
                <span>Tải file Word</span>
              </button>
              {(['all', 1, 2, 3] as const).map((lvl) => (
                <button
                  key={String(lvl)}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`px-3.5 py-2.5 rounded-xl text-sm font-extrabold border-2 whitespace-nowrap ${
                    levelFilter === lvl
                      ? 'bg-[#0284C7] text-white border-[#0369A1]'
                      : 'bg-white text-[#475569] border-[#CBD5E1] hover:text-[#0F172A]'
                  }`}
                >
                  {lvl === 'all' ? 'Tất cả' : `Mức ${lvl}`}
                </button>
              ))}
            </div>
          </div>

          {wordImportNotice && (
            <div
              role="status"
              className="p-3.5 rounded-2xl bg-[#ECFDF5] border-2 border-[#86EFAC] text-[#065F46] text-sm font-extrabold flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{wordImportNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setWordImportNotice(null)}
                aria-label="Đóng thông báo nhập file Word"
                className="p-1 rounded-lg hover:bg-[#D1FAE5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <TeacherQuestionForm lesson={selectedLesson} onSubmitQuestion={handleAddQuestion} />

          <div>
            <h3 className="font-display text-2xl font-extrabold text-[#0F172A] mb-4">
              Danh sách câu hỏi hiện có ({filteredQuestions.length} câu)
            </h3>

            {questionNotice && (
              <div
                role="status"
                className="mb-4 p-3.5 rounded-2xl bg-[#ECFDF5] border-2 border-[#86EFAC] text-[#065F46] text-sm font-extrabold flex items-center justify-between gap-3"
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  {questionNotice}
                </span>
                <button
                  type="button"
                  onClick={() => setQuestionNotice(null)}
                  aria-label="Đóng thông báo"
                  className="p-1 rounded-lg hover:bg-[#D1FAE5]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {loadingQuestions ? (
              <div className="clay-surface rounded-2xl p-6 text-center font-bold text-[#475569]">
                Đang tải câu hỏi...
              </div>
            ) : filteredQuestions.length === 0 ? (
              <div className="clay-surface rounded-2xl p-8 text-center font-bold text-[#64748B]">
                Chưa có câu hỏi nào ở bộ lọc này. Thầy/cô hãy sử dụng biểu mẫu phía trên để thêm câu hỏi mới!
              </div>
            ) : (
              <div className="space-y-3">
                {filteredQuestions.map((q) => (
                  <article
                    key={q.id}
                    className="clay-surface rounded-2xl p-5 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <p className="text-sm font-extrabold text-[#0284C7]">
                        Câu {q.order} · Mức {q.level} · {QUESTION_TYPE_LABELS[q.type]} ·{' '}
                        <span className="font-mono-num text-[#B45309]">{q.points}đ</span>
                        {q.isCustom && (
                          <span className="text-[#059669]"> · Giáo viên thêm mới</span>
                        )}
                      </p>
                      <h4 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A]">
                        {q.prompt}
                      </h4>
                      <p className="text-sm font-semibold text-[#475569]">
                        Giải thích: {q.explanation}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setQuestionNotice(null);
                          setEditingQuestion(q);
                        }}
                        aria-label={`Sửa câu hỏi số ${q.order}`}
                        className="px-3 py-2.5 rounded-xl bg-[#F0F9FF] border-2 border-[#7DD3FC] text-[#0369A1] hover:bg-[#E0F2FE] inline-flex items-center gap-1.5 text-sm font-extrabold"
                      >
                        <Pencil className="w-4 h-4" />
                        <span>Sửa</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(q.id)}
                        aria-label={`Xóa câu hỏi số ${q.order}`}
                        className="p-2.5 rounded-xl bg-[#FFF1F2] border-2 border-[#FDA4AF] text-[#E11D48] hover:bg-[#FFE4E6]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* TAB 3: STUDENT PROGRESS & ATTEMPT INSPECTOR                       */}
      {/* ================================================================= */}
      {activeTab === 'students' && (
        <section className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                Theo dõi kết quả ôn luyện học sinh
              </h2>
              <p className="text-base font-semibold text-[#475569]">
                Kiểm tra tiến độ, xuất file CSV tổng hợp/chi tiết và xuất phiếu khen thưởng cho từng học sinh.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  aria-label="Tìm kiếm học sinh"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm mã hoặc tên học sinh..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#CBD5E1] bg-white text-sm font-bold text-[#0F172A]"
                />
              </div>
              <button
                type="button"
                disabled={loadingStudents}
                onClick={() => {
                  setExportNotice(null);
                  loadStudents().catch(() => {});
                }}
                aria-label="Làm mới dữ liệu học sinh"
                className="btn-3d btn-3d-white px-3.5 py-2.5 rounded-xl text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <RefreshCw className={`w-4 h-4 text-[#0284C7] ${loadingStudents ? 'animate-spin' : ''}`} />
                <span>Làm mới</span>
              </button>
            </div>
          </div>

          {/* Filter pills & CSV / Certificate Export Toolbar */}
          <div className="clay-surface-sky rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: `Tất cả (${students.length})` },
                  { id: 'completed', label: `Đã làm bài (${activeStudentsCount})` },
                  {
                    id: 'not_started',
                    label: `Chưa làm (${Math.max(0, students.length - activeStudentsCount)})`,
                  },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setProgressFilter(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-colors whitespace-nowrap ${
                    progressFilter === item.id
                      ? 'bg-[#0284C7] text-white border-[#0369A1]'
                      : 'bg-white text-[#475569] border-[#CBD5E1] hover:text-[#0F172A]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportSummaryCsv}
                disabled={filteredStudents.length === 0}
                className="btn-3d btn-3d-emerald px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Xuất CSV tổng hợp ({filteredStudents.length})</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  handleExportDetailedAttemptsCsv(
                    filteredStudents,
                    `${filteredStudents.length} học sinh`
                  )
                }
                disabled={filteredStudents.length === 0}
                className="btn-3d btn-3d-sky px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Xuất CSV chi tiết</span>
              </button>
              <button
                type="button"
                onClick={handleExportBatchCertificates}
                className="btn-3d btn-3d-amber px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Award className="w-4 h-4" />
                <span>Khen thưởng hàng loạt</span>
              </button>
            </div>
          </div>

          {exportNotice && (
            <div
              role="status"
              className="p-3.5 rounded-2xl bg-[#ECFDF5] border-2 border-[#86EFAC] text-[#065F46] text-sm font-extrabold flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{exportNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setExportNotice(null)}
                aria-label="Đóng thông báo xuất file"
                className="p-1 rounded-lg hover:bg-[#D1FAE5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="clay-surface rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F0F9FF] border-b-2 border-[#BAE6FD] text-sm font-extrabold text-[#0369A1]">
                    <th className="py-3.5 px-4">Mã HS</th>
                    <th className="py-3.5 px-4">Họ và tên</th>
                    <th className="py-3.5 px-4">Lớp</th>
                    <th className="py-3.5 px-4 text-right">Số lần ôn luyện</th>
                    <th className="py-3.5 px-4 text-right">Câu đúng cao nhất</th>
                    <th className="py-3.5 px-4 text-right">Điểm Bài 1 (/10)</th>
                    <th className="py-3.5 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-[#E2EDF8] text-base font-bold text-[#1E293B]">
                  {loadingStudents ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-[#64748B]">
                        Đang tải dữ liệu học sinh...
                      </td>
                    </tr>
                  ) : filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-[#64748B]">
                        Không tìm thấy học sinh phù hợp.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((stu) => (
                      <tr key={stu.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3.5 px-4 font-mono-num text-[#0284C7] font-extrabold">
                          {stu.studentCode}
                        </td>
                        <td className="py-3.5 px-4">{stu.fullName}</td>
                        <td className="py-3.5 px-4 font-mono-num">{stu.className}</td>
                        <td className="py-3.5 px-4 text-right font-mono-num">
                          {stu.totalAttempts} lần
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-num text-[#059669]">
                          {stu.bestTotalQuestions > 0
                            ? `${stu.bestCorrectCount}/${stu.bestTotalQuestions} câu`
                            : 'Chưa làm'}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-num text-[#B45309]">
                          {stu.lesson1BestTotal > 0 ? `${stu.lesson1BestTotal} đ` : '—'}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setInspectedStudent(stu)}
                              aria-label={`Xem chi tiết bài làm của ${stu.fullName}`}
                              className="btn-3d btn-3d-white px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap"
                            >
                              <Eye className="w-4 h-4 text-[#0284C7]" />
                              <span>Chi tiết</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setCertificateTarget({ student: stu, attempt: null })}
                              aria-label={`Xuất file khen thưởng cho ${stu.fullName}`}
                              className="btn-3d btn-3d-amber px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap"
                            >
                              <Award className="w-4 h-4" />
                              <span>Khen thưởng</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* TAB 4: STUDENT ACCOUNTS MANAGEMENT                                */}
      {/* ================================================================= */}
      {activeTab === 'accounts' && (
        <section className="space-y-6">
          <form onSubmit={handleCreateStudent} className="clay-surface-warm rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-extrabold text-[#0F172A] flex items-center gap-2">
              <UserPlus className="w-6 h-6 text-[#D97706]" />
              <span>Tạo tài khoản học sinh mới</span>
            </h2>

            {accountError && (
              <div role="alert" className="p-3.5 rounded-xl bg-[#FFF1F2] border-2 border-[#FDA4AF] text-[#9F1239] text-sm font-extrabold">
                {accountError}
              </div>
            )}
            {accountMsg && (
              <div role="status" className="p-3.5 rounded-xl bg-[#ECFDF5] border-2 border-[#86EFAC] text-[#065F46] text-sm font-extrabold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                <span>{accountMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label htmlFor="acc-code" className="block text-sm font-extrabold text-[#1E293B] mb-1">
                  Mã học sinh
                </label>
                <input
                  id="acc-code"
                  type="text"
                  required
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="HS39"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#FDE68A] bg-white text-base font-bold placeholder:normal-case uppercase"
                />
              </div>
              <div>
                <label htmlFor="acc-name" className="block text-sm font-extrabold text-[#1E293B] mb-1">
                  Họ và tên
                </label>
                <input
                  id="acc-name"
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Phạm Hoàng Nam"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#FDE68A] bg-white text-base font-bold"
                />
              </div>
              <div>
                <label htmlFor="acc-class" className="block text-sm font-extrabold text-[#1E293B] mb-1">
                  Lớp
                </label>
                <input
                  id="acc-class"
                  type="text"
                  required
                  value={newClass}
                  onChange={(e) => setNewClass(e.target.value)}
                  placeholder="4A1"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#FDE68A] bg-white text-base font-bold"
                />
              </div>
              <div>
                <label htmlFor="acc-pass" className="block text-sm font-extrabold text-[#1E293B] mb-1">
                  Mật khẩu cấp cho HS
                </label>
                <input
                  id="acc-pass"
                  type="password"
                  required
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Ít nhất 4 ký tự"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#FDE68A] bg-white text-base font-bold"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="btn-3d btn-3d-amber px-6 py-3 rounded-2xl text-base font-extrabold inline-flex items-center gap-2"
              >
                <UserPlus className="w-5 h-5" />
                <span>Cấp tài khoản học sinh</span>
              </button>
            </div>
          </form>

          <div className="space-y-3">
            <h3 className="font-display text-2xl font-extrabold text-[#0F172A]">
              Danh sách tài khoản học sinh ({students.length} em)
            </h3>
            {students.map((stu) => (
              <div
                key={stu.id}
                className="clay-surface rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-extrabold text-[#0284C7] font-mono-num">
                    {stu.studentCode} · Lớp {stu.className}
                  </p>
                  <h4 className="font-display text-xl font-extrabold text-[#0F172A]">
                    {stu.fullName}
                  </h4>
                </div>

                {resetTargetId === stu.id ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="password"
                      value={resetPassValue}
                      onChange={(e) => setResetPassValue(e.target.value)}
                      placeholder="Nhập mật khẩu mới..."
                      className="px-3.5 py-2 rounded-xl border-2 border-[#BAE6FD] bg-white text-sm font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => handleResetPassword(stu.id)}
                      className="btn-3d btn-3d-sky px-4 py-2 rounded-xl text-sm font-extrabold"
                    >
                      Lưu
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setResetTargetId(null);
                        setResetPassValue('');
                      }}
                      className="btn-3d btn-3d-white px-3 py-2 rounded-xl text-sm font-extrabold"
                    >
                      Hủy
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setResetTargetId(stu.id);
                      setResetPassValue('');
                    }}
                    className="btn-3d btn-3d-white px-4 py-2 rounded-xl text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <KeyRound className="w-4 h-4 text-[#D97706]" />
                    <span>Đặt lại mật khẩu</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* STUDENT ATTEMPT DETAIL MODAL                                      */}
      {/* ================================================================= */}
      {inspectedStudent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Lịch sử ôn luyện của ${inspectedStudent.fullName}`}
          className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="clay-surface rounded-3xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="p-6 border-b-2 border-[#E2EDF8] flex flex-wrap items-center justify-between gap-4 bg-[#F0F9FF]">
              <div>
                <p className="text-sm font-extrabold text-[#0284C7] font-mono-num">
                  {inspectedStudent.studentCode} · Lớp {inspectedStudent.className}
                </p>
                <h3 className="font-display text-2xl font-extrabold text-[#0F172A]">
                  Chi tiết ôn luyện: {inspectedStudent.fullName}
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleExportDetailedAttemptsCsv(
                      [inspectedStudent],
                      inspectedStudent.fullName
                    )
                  }
                  className="btn-3d btn-3d-emerald px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Xuất CSV HS này</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = inspectedStudent;
                    setInspectedStudent(null);
                    setCertificateTarget({ student: target, attempt: null });
                  }}
                  className="btn-3d btn-3d-amber px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5"
                >
                  <Award className="w-4 h-4" />
                  <span>Xuất khen thưởng</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInspectedStudent(null)}
                  aria-label="Đóng hộp thoại chi tiết học sinh"
                  className="p-2.5 rounded-xl bg-white border-2 border-[#CBD5E1] text-[#334155] hover:text-[#0F172A]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              {inspectedStudent.attempts.length === 0 ? (
                <p className="text-center py-8 text-base font-bold text-[#64748B]">
                  Học sinh này chưa thực hiện lượt ôn luyện nào.
                </p>
              ) : (
                inspectedStudent.attempts.map((att) => (
                  <div
                    key={att.id}
                    className="p-5 rounded-2xl bg-[#F8FAFC] border-2 border-[#DCE9F6] space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold text-[#0284C7]">
                          {att.lessonTitle} · Mức {att.level} · Lần làm thứ{' '}
                          <span className="font-mono-num">{att.attemptNumber}</span>
                        </p>
                        <p className="text-xs font-bold text-[#64748B]">
                          {new Date(att.submittedAt).toLocaleString('vi-VN')}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="text-right">
                          <p className="font-display text-xl font-extrabold text-[#059669] font-mono-num">
                            Đúng {att.correctCount}/{att.totalQuestions} câu · {att.earnedPoints}/{att.maxPoints}đ
                          </p>
                          <p className="text-xs font-extrabold text-[#B45309]">
                            Đúng lần 1: {att.firstTryCorrectCount} · Đúng lần 2: {att.secondTryCorrectCount} · {att.rating}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const target = inspectedStudent;
                            setInspectedStudent(null);
                            setCertificateTarget({ student: target, attempt: att });
                          }}
                          className="btn-3d btn-3d-amber px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>Khen thưởng lượt này</span>
                        </button>
                      </div>
                    </div>

                    {att.responses.length > 0 && (
                      <div className="pt-3 border-t border-[#E2EDF8] space-y-2">
                        {att.responses.map((r) => (
                          <div
                            key={`${att.id}-${r.questionId}`}
                            className="text-sm font-semibold text-[#334155] flex flex-col sm:flex-row sm:items-start justify-between gap-1 bg-white p-3 rounded-xl border border-[#E2EDF8]"
                          >
                            <div className="flex-1">
                              <span className="font-extrabold text-[#0F172A]">
                                Câu {r.questionOrder} (Lần {r.attemptsUsed}):{' '}
                              </span>
                              <span>{r.answerSummary}</span>
                            </div>
                            <span
                              className={`font-mono-num font-extrabold shrink-0 ${
                                r.isCorrect ? 'text-[#059669]' : 'text-[#E11D48]'
                              }`}
                            >
                              {r.isCorrect ? 'Đúng' : 'Chưa đúng'} ({r.earnedPoints}/{r.maxPoints}đ)
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {certificateTarget && (
        <TeacherCertificateModal
          student={certificateTarget.student}
          teacherName={user.displayName}
          initialAttempt={certificateTarget.attempt ?? null}
          onClose={() => setCertificateTarget(null)}
        />
      )}

      {wordImportLesson && (
        <TeacherWordImportModal
          token={token}
          lesson={wordImportLesson}
          onClose={() => setWordImportLesson(null)}
          onImported={async (savedCount, mode) => {
            const targetLesson = wordImportLesson;
            setWordImportLesson(null);
            setWordImportNotice(
              `Đã ${mode === 'replace' ? 'thay thế và lưu' : 'thêm'} ${savedCount} câu hỏi từ file Word vào Bài ${targetLesson.number}: ${targetLesson.title} (chia 3 gói chuẩn Bài 1)!`
            );
            await onRefreshLessons();
            if (selectedLessonId === targetLesson.id || activeTab === 'questions') {
              await loadQuestionsForLesson(targetLesson.id);
            }
          }}
        />
      )}

      {editingQuestion && (
        <TeacherQuestionEditor
          key={editingQuestion.id}
          question={editingQuestion}
          onSave={handleUpdateQuestion}
          onClose={() => setEditingQuestion(null)}
        />
      )}
    </main>
  );
}

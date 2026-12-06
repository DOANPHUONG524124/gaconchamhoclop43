import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Lock, LockOpen, Play } from 'lucide-react';
import type { LessonSummary, SemesterNumber } from '../shared/types';

interface LessonListProps {
  semester: SemesterNumber;
  lessons: LessonSummary[];
  onBack: () => void;
  onSwitchSemester: (semester: SemesterNumber) => void;
  onSelectLesson: (lesson: LessonSummary) => void;
}

export function LessonList({
  semester,
  lessons,
  onBack,
  onSwitchSemester,
  onSelectLesson,
}: LessonListProps) {
  const semesterLessons = lessons.filter((l) => l.semester === semester);
  const unlockedCount = semesterLessons.filter((l) => l.unlocked).length;

  // Group by curriculum topic while preserving order
  const topicGroups: Array<{ topic: string; items: LessonSummary[] }> = [];
  for (const lesson of semesterLessons) {
    const existing = topicGroups.find((g) => g.topic === lesson.topic);
    if (existing) {
      existing.items.push(lesson);
    } else {
      topicGroups.push({ topic: lesson.topic, items: [lesson] });
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Header & Semester Switcher */}
      <div className="clay-surface rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-7">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-base font-extrabold text-[#12618C] hover:text-[#1B88C0] mb-1.5"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Quay lại Chọn học kì</span>
          </button>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#133A42]">
            {semester === 1
              ? 'Danh sách bài học · Học kì I'
              : 'Danh sách bài học · Học kì II'}
          </h1>
          <p className="text-base font-semibold text-[#355A63] mt-1">
            <span className="font-mono-num text-[#133A42] font-extrabold">{unlockedCount}</span>/
            <span className="font-mono-num">{semesterLessons.length}</span> bài đã được thầy/cô mở
            khóa · Những bài chưa mở khóa sẽ tạm thời bị khóa.
          </p>
        </div>

        {/* Direct Semester I <-> Semester II switcher */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSwitchSemester(1)}
            className={`btn-3d px-5 py-3 rounded-2xl text-base font-extrabold whitespace-nowrap ${
              semester === 1 ? 'btn-3d-sky' : 'btn-3d-white'
            }`}
          >
            Học kì I
          </button>
          <button
            type="button"
            onClick={() => onSwitchSemester(2)}
            className={`btn-3d px-5 py-3 rounded-2xl text-base font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap ${
              semester === 2 ? 'btn-3d-emerald' : 'btn-3d-white'
            }`}
          >
            <span>Học kì II</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Lessons grouped by topic */}
      <div className="space-y-10">
        {topicGroups.map((group) => (
          <section key={group.topic}>
            <div className="bg-white/88 backdrop-blur-md border-2 border-[#9AD3E8] rounded-2xl px-5 py-3 flex items-center justify-between gap-4 mb-5">
              <h2 className="font-display text-2xl font-extrabold text-[#133A42]">
                {group.topic}
              </h2>
              <span className="text-sm font-extrabold text-[#12618C] font-mono-num">
                {group.items.length} bài học
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {group.items.map((lesson) => {
                const isUnlocked = lesson.unlocked;
                const completedLevels = lesson.studentStats?.levelsCompleted.length ?? 0;
                const attempts = lesson.studentStats?.attemptsCount ?? 0;
                const bestScore = lesson.studentStats?.bestScore ?? 0;

                return (
                  <article
                    key={lesson.id}
                    data-testid={`lesson-card-${lesson.id}`}
                    className={`rounded-3xl p-5 sm:p-6 flex flex-col justify-between transition-transform ${
                      isUnlocked
                        ? 'clay-surface hover:-translate-y-0.5'
                        : 'clay-surface-locked opacity-80'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center font-display text-2xl font-extrabold shrink-0 border-2 ${
                              isUnlocked
                                ? 'bg-[#FEF3C7] text-[#B45309] border-[#FCD34D] shadow-[0_3px_0_#F59E0B]'
                                : 'bg-[#E2E8F0] text-[#64748B] border-[#CBD5E1]'
                            }`}
                          >
                            {lesson.number}
                          </span>
                          <div>
                            <p
                              className={`text-sm font-extrabold flex items-center gap-1.5 ${
                                isUnlocked ? 'text-[#059669]' : 'text-[#64748B]'
                              }`}
                            >
                              {isUnlocked ? (
                                <>
                                  <LockOpen className="w-4 h-4" />
                                  <span>Đã mở khóa · {lesson.questionCounts.total} câu hỏi</span>
                                </>
                              ) : (
                                <>
                                  <Lock className="w-4 h-4" />
                                  <span>Chưa mở khóa</span>
                                </>
                              )}
                            </p>
                            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-snug mt-0.5">
                              Bài {lesson.number}: {lesson.title}
                            </h3>
                          </div>
                        </div>
                      </div>

                      <p className="mt-3 text-base font-semibold text-[#475569] leading-relaxed">
                        {lesson.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t-2 border-[#E2EDF8] flex flex-wrap items-center justify-between gap-3">
                      {isUnlocked ? (
                        <>
                          <div className="text-sm font-bold text-[#475569] flex items-center gap-2">
                            {attempts > 0 ? (
                              <>
                                <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                                <span>
                                  Đã làm <strong className="font-mono-num text-[#0F172A]">{completedLevels}/3</strong> mức
                                  · Điểm cao nhất:{' '}
                                  <strong className="font-mono-num text-[#0284C7]">{bestScore}</strong>
                                </span>
                              </>
                            ) : (
                              <>
                                <BookOpen className="w-4 h-4 text-[#0284C7]" />
                                <span>3 cấp độ chinh phục</span>
                              </>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectLesson(lesson)}
                            className="btn-3d btn-3d-amber px-5 py-2.5 rounded-2xl text-base font-extrabold inline-flex items-center gap-2 whitespace-nowrap"
                          >
                            <Play className="w-4 h-4 fill-current" />
                            <span>Vào ôn luyện</span>
                          </button>
                        </>
                      ) : (
                        <div className="w-full flex items-center justify-between gap-3">
                          <span className="text-sm font-bold text-[#64748B]">
                            Thầy/cô chưa mở khóa bài học này
                          </span>
                          <button
                            type="button"
                            disabled
                            aria-disabled="true"
                            className="px-4 py-2.5 rounded-2xl bg-[#E2E8F0] text-[#64748B] border-2 border-[#CBD5E1] text-sm font-extrabold inline-flex items-center gap-1.5 cursor-not-allowed whitespace-nowrap"
                          >
                            <Lock className="w-4 h-4" />
                            <span>Đang khóa</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Bottom shortcut to jump from Học kì I -> Học kì II */}
      {semester === 1 && (
        <div className="mt-10 clay-surface-mint rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl font-extrabold text-[#0F172A]">
              Khám phá tiếp chương trình Học kì II
            </h3>
            <p className="text-base font-semibold text-[#334155]">
              Chuyển sang danh sách 14 bài học kì II về Nấm, Con người &amp; Sức khỏe, Sinh vật &amp; Môi trường.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSwitchSemester(2)}
            className="btn-3d btn-3d-emerald px-6 py-3.5 rounded-2xl text-base font-extrabold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <span>Đi tới Học kì II</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </main>
  );
}

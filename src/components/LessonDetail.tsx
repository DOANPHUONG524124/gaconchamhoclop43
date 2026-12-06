import { ArrowLeft, Award, BookOpen, CheckCircle2, Play, Sparkles, Target } from 'lucide-react';
import { LEVEL_METADATA } from '../shared/curriculum';
import type { LessonSummary, Question, QuizLevel } from '../shared/types';

interface LessonDetailProps {
  lesson: LessonSummary;
  questions: Question[];
  loading: boolean;
  onBack: () => void;
  onStartLevel: (level: QuizLevel) => void;
}

export function LessonDetail({
  lesson,
  questions,
  loading,
  onBack,
  onStartLevel,
}: LessonDetailProps) {
  const levels: QuizLevel[] = [1, 2, 3];

  const accentStyles: Record<
    QuizLevel,
    { cardClass: string; btnClass: string; headingColor: string; numBg: string }
  > = {
    1: {
      cardClass: 'clay-surface-sky',
      btnClass: 'btn-3d-sky',
      headingColor: 'text-[#0369A1]',
      numBg: 'bg-[#0284C7] text-white',
    },
    2: {
      cardClass: 'clay-surface-warm',
      btnClass: 'btn-3d-amber',
      headingColor: 'text-[#B45309]',
      numBg: 'bg-[#F59E0B] text-white',
    },
    3: {
      cardClass: 'clay-surface-mint',
      btnClass: 'btn-3d-emerald',
      headingColor: 'text-[#047857]',
      numBg: 'bg-[#10B981] text-white',
    },
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="mb-4">
        <button
          type="button"
          onClick={onBack}
          className="btn-3d btn-3d-white inline-flex items-center gap-2 px-4 py-2 rounded-xl text-base font-extrabold text-[#12618C]"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Quay lại Danh sách bài học Học kì {lesson.semester === 1 ? 'I' : 'II'}</span>
        </button>
      </div>

      {/* Lesson Hero */}
      <section className="clay-surface rounded-3xl p-6 sm:p-8 mb-8">
        <p className="text-sm font-extrabold text-[#0284C7] mb-1">
          Học kì {lesson.semester === 1 ? 'I' : 'II'} · {lesson.topic} · Bài {lesson.number}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] leading-tight [text-wrap:balance]">
          Bài {lesson.number}: {lesson.title}
        </h1>
        <p className="mt-3 text-lg font-semibold text-[#334155] max-w-4xl leading-relaxed">
          {lesson.description}
        </p>

        <div className="mt-5 pt-5 border-t-2 border-[#E2EDF8] flex flex-wrap items-center gap-x-6 gap-y-2 text-base font-bold text-[#475569]">
          <span className="inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#0284C7]" />
            Tổng cộng <strong className="font-mono-num text-[#0F172A]">{questions.length}</strong> câu hỏi
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#D97706]" />
            Sai lần 1 được gợi ý cơ bản &amp; trả lời lại lần 2
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-2">
            <Award className="w-5 h-5 text-[#059669]" />
            Thang điểm 10 theo Thông tư 27 (3,5đ – 3,5đ – 3,0đ)
          </span>
        </div>
      </section>

      {/* 3 Conquest Levels */}
      <div className="bg-white/88 backdrop-blur-md border-2 border-[#9AD3E8] rounded-2xl px-5 py-3 mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#133A42]">
          Chọn cấp độ chinh phục
        </h2>
        <span className="text-sm sm:text-base font-bold text-[#12618C]">
          Thứ tự câu hỏi &amp; đáp án tự động đảo mới mỗi lượt học
        </span>
      </div>

      {loading ? (
        <div className="clay-surface rounded-3xl p-10 text-center text-lg font-bold text-[#475569]">
          Đang tải bộ câu hỏi ôn luyện...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {levels.map((lvl) => {
            const meta = LEVEL_METADATA[lvl];
            const style = accentStyles[lvl];
            const lvlQuestions = questions.filter((q) => q.level === lvl);
            const lvlPoints =
              Math.round(lvlQuestions.reduce((s, q) => s + q.points, 0) * 100) / 100;
            const stat = lesson.studentStats?.levelBestScores?.[lvl];

            return (
              <article
                key={lvl}
                data-testid={`level-card-${lvl}`}
                className={`${style.cardClass} rounded-3xl p-6 flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center font-display text-2xl font-extrabold shrink-0 ${style.numBg}`}
                    >
                      {lvl}
                    </span>
                    <div>
                      <h3 className={`font-display text-2xl font-extrabold ${style.headingColor}`}>
                        {meta.name}
                      </h3>
                      <p className="text-sm font-bold text-[#475569]">{meta.subtitle}</p>
                    </div>
                  </div>

                  <div className="bg-white/85 rounded-2xl p-4 border-2 border-white mb-5">
                    <p className="text-xs font-extrabold text-[#475569] flex items-center gap-1.5 mb-1.5">
                      <Target className="w-4 h-4 text-[#0284C7]" />
                      Mục tiêu cần đạt
                    </p>
                    <p className="text-[15px] font-semibold text-[#1E293B] leading-relaxed">
                      {meta.objective}
                    </p>
                  </div>

                  <div className="space-y-1.5 text-base font-bold text-[#334155]">
                    <p>
                      Số câu hỏi:{' '}
                      <span className="font-mono-num font-extrabold text-[#0F172A]">
                        {lvlQuestions.length} câu
                      </span>{' '}
                      · Tối đa{' '}
                      <span className="font-mono-num font-extrabold text-[#0F172A]">
                        {lvlPoints} điểm
                      </span>
                    </p>
                    {stat ? (
                      <p className="text-[#047857] flex items-center gap-1.5">
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                        <span>
                          Đã làm <span className="font-mono-num">{stat.attempts}</span> lần · Cao
                          nhất <span className="font-mono-num">{stat.bestScore}/{stat.maxScore}đ</span>{' '}
                          ({stat.bestCorrect}/{stat.totalQuestions} câu)
                        </span>
                      </p>
                    ) : (
                      <p className="text-[#64748B]">Chưa chinh phục cấp độ này</p>
                    )}
                  </div>
                </div>

                <div className="mt-6">
                  {lvlQuestions.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => onStartLevel(lvl)}
                      className={`btn-3d ${style.btnClass} w-full py-3.5 px-5 rounded-2xl text-lg font-extrabold flex items-center justify-center gap-2`}
                    >
                      <Play className="w-5 h-5 fill-current" />
                      <span>
                        {stat ? `Ôn luyện lại Mức ${lvl}` : `Bắt đầu Mức ${lvl}`}
                      </span>
                    </button>
                  ) : (
                    <div className="text-center py-3 px-4 rounded-2xl bg-white/70 border-2 border-[#CBD5E1] text-sm font-bold text-[#64748B]">
                      Chưa có câu hỏi ở cấp độ này. Giáo viên có thể thêm câu hỏi trong Cổng Giáo viên.
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

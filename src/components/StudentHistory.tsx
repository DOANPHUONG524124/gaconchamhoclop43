import { ArrowLeft, Award, Calendar, CheckCircle2, Star } from 'lucide-react';
import type { AttemptRecord, AuthUser } from '../shared/types';

interface StudentHistoryProps {
  user: AuthUser;
  attempts: AttemptRecord[];
  loading: boolean;
  onBack: () => void;
}

export function StudentHistory({ user, attempts, loading, onBack }: StudentHistoryProps) {
  const totalCorrect = attempts.reduce((sum, a) => sum + a.correctCount, 0);
  const totalQ = attempts.reduce((sum, a) => sum + a.totalQuestions, 0);
  const totalStars = attempts.reduce((sum, a) => sum + a.stars, 0);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-base font-extrabold text-[#0284C7] hover:text-[#0369A1] mb-4"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Quay lại Trang chủ</span>
      </button>

      <section className="clay-surface-warm rounded-3xl p-6 sm:p-8 mb-8">
        <p className="text-sm font-extrabold text-[#B45309] mb-1">
          Bảng thành tích cá nhân · {user.studentCode} · Lớp {user.className}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
          Nhật ký ôn luyện của {user.displayName}
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div className="bg-white rounded-2xl p-4 border-2 border-[#FDE68A]">
            <p className="text-sm font-bold text-[#64748B]">Tổng số lượt làm bài</p>
            <p className="font-display text-3xl font-extrabold text-[#0284C7] font-mono-num mt-1">
              {attempts.length} lượt
            </p>
          </div>
          <div className="bg-white rounded-2xl p-4 border-2 border-[#FDE68A]">
            <p className="text-sm font-bold text-[#64748B]">Tổng số câu trả lời đúng</p>
            <p className="font-display text-3xl font-extrabold text-[#059669] font-mono-num mt-1">
              {totalCorrect}/{totalQ}
            </p>
          </div>
          <div className="bg-white rounded-2xl p-4 border-2 border-[#FDE68A]">
            <p className="text-sm font-bold text-[#64748B]">Tổng số sao tích lũy</p>
            <p className="font-display text-3xl font-extrabold text-[#D97706] font-mono-num mt-1 flex items-center gap-1.5">
              <span>{totalStars}</span>
              <Star className="w-6 h-6 text-[#F59E0B] fill-[#FBBF24]" />
            </p>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="clay-surface rounded-3xl p-8 text-center text-lg font-bold text-[#475569]">
          Đang tải bảng thành tích...
        </div>
      ) : attempts.length === 0 ? (
        <div className="clay-surface rounded-3xl p-10 text-center">
          <Award className="w-12 h-12 text-[#94A3B8] mx-auto mb-3" />
          <h2 className="font-display text-2xl font-extrabold text-[#0F172A]">
            Em chưa có lượt ôn luyện nào
          </h2>
          <p className="text-base font-semibold text-[#475569] mt-1">
            Hãy vào Học kì I và chinh phục Bài 1 để nhận những ngôi sao đầu tiên nhé!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {attempts.map((att) => (
            <article
              key={att.id}
              className="clay-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <p className="text-sm font-extrabold text-[#0284C7]">
                  Mức {att.level} · Lần làm thứ <span className="font-mono-num">{att.attemptNumber}</span>
                </p>
                <h3 className="font-display text-xl font-extrabold text-[#0F172A] mt-0.5">
                  {att.lessonTitle}
                </h3>
                <p className="text-sm font-bold text-[#64748B] mt-1 inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(att.submittedAt).toLocaleString('vi-VN')}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-5 text-right">
                <div>
                  <p className="text-xs font-bold text-[#64748B]">Câu đúng</p>
                  <p className="font-display text-xl font-extrabold text-[#059669] font-mono-num inline-flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    {att.correctCount}/{att.totalQuestions}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#64748B]">Điểm</p>
                  <p className="font-display text-xl font-extrabold text-[#0284C7] font-mono-num">
                    {att.earnedPoints}/{att.maxPoints}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#64748B]">Xếp loại</p>
                  <p className="text-sm font-extrabold text-[#B45309]">{att.rating}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

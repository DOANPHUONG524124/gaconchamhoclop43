import { useState } from 'react';
import { ArrowRight, Award, BookOpen, CheckCircle2, LockOpen, Star } from 'lucide-react';
import { APP_IMAGES } from '../lib/assets';
import type { AuthUser, LessonSummary, SemesterNumber } from '../shared/types';

interface SemesterHubProps {
  user: AuthUser;
  lessons: LessonSummary[];
  onSelectSemester: (semester: SemesterNumber) => void;
  onOpenLesson: (lesson: LessonSummary) => void;
  onOpenHistory: () => void;
}

export function SemesterHub({
  user,
  lessons,
  onSelectSemester,
  onOpenLesson,
  onOpenHistory,
}: SemesterHubProps) {
  const [imgErr1, setImgErr1] = useState(false);
  const [imgErr2, setImgErr2] = useState(false);

  const sem1 = lessons.filter((l) => l.semester === 1);
  const sem2 = lessons.filter((l) => l.semester === 2);

  const sem1Unlocked = sem1.filter((l) => l.unlocked).length;
  const sem2Unlocked = sem2.filter((l) => l.unlocked).length;

  const totalAttempts = lessons.reduce((sum, l) => sum + (l.studentStats?.attemptsCount ?? 0), 0);
  const totalLevelsDone = lessons.reduce(
    (sum, l) => sum + (l.studentStats?.levelsCompleted.length ?? 0),
    0
  );
  const lesson1 = lessons.find((l) => l.id === 'lesson-01');

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
      {/* Greeting & Quick Start Banner */}
      <section className="clay-surface-warm rounded-3xl p-4 sm:p-5 mb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-sm font-extrabold text-[#B45309] mb-1">
            Xin chào học sinh {user.studentCode} · Lớp {user.className}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] leading-tight [text-wrap:balance]">
            Chào {user.displayName}, hôm nay mình cùng khám phá Khoa học nhé!
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-base font-bold text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-5 h-5 text-[#059669]" />
              Đã hoàn thành <span className="font-mono-num text-[#0F172A]">{totalLevelsDone}</span> cấp độ
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Star className="w-5 h-5 text-[#D97706]" />
              Tổng số lượt ôn luyện:{' '}
              <span className="font-mono-num text-[#0F172A]">{totalAttempts}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {lesson1 && lesson1.unlocked && (
            <button
              type="button"
              onClick={() => onOpenLesson(lesson1)}
              className="btn-3d btn-3d-amber px-5 py-3 rounded-2xl text-base font-extrabold inline-flex items-center gap-2 whitespace-nowrap"
            >
              <span>Ôn nhanh Bài 1</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenHistory}
            className="btn-3d btn-3d-white px-5 py-3 rounded-2xl text-base font-extrabold inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Award className="w-5 h-5 text-[#D97706]" />
            <span>Xem bảng thành tích</span>
          </button>
        </div>
      </section>

      {/* Two Semesters 3D World Cards */}
      <div className="mb-4 px-5 py-2.5 rounded-2xl bg-white/88 backdrop-blur-md border-2 border-[#9AD3E8] flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#133A42]">
            Chọn học kì để bắt đầu hành trình
          </h2>
          <p className="text-sm font-semibold text-[#355A63]">
            Hành trình Khoa học lớp 4 gồm 2 phần: Học kì I (16 bài) nối tiếp sang Học kì II (14 bài).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* Học kì I */}
        <article className="clay-surface-sky rounded-3xl overflow-hidden flex flex-col">
          <div className="relative aspect-[16/7] bg-[#E0F2FE] overflow-hidden border-b-2 border-[#BAE6FD]">
            {!imgErr1 ? (
              <img
                src={APP_IMAGES.semesterOne}
                alt="Thế giới 3D Học kì I: Nước, không khí, ánh sáng, âm thanh và nhiệt"
                referrerPolicy="no-referrer"
                onError={() => setImgErr1(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#BAE6FD] to-[#E0F2FE]">
                <BookOpen className="w-16 h-16 text-[#0284C7]" />
              </div>
            )}
          </div>

          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
            <div>
              <div className="text-sm font-extrabold text-[#0284C7] mb-1">
                Học kì I · <span className="font-mono-num">{sem1.length}</span> bài học ·{' '}
                <span className="font-mono-num">{sem1Unlocked}</span> bài đã mở khóa
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A] [text-wrap:balance]">
                Học kì I: Chất, Năng lượng &amp; Sinh vật
              </h3>
              <p className="mt-1.5 text-sm sm:text-base font-semibold text-[#334155] leading-snug">
                Khám phá tính chất của nước, không khí, gió bão, ánh sáng, âm thanh, nhiệt độ và
                nhu cầu sống của thực vật, động vật.
              </p>
            </div>

            <div className="mt-3.5 pt-3.5 border-t-2 border-[#BAE6FD]/70 flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0369A1]">
                <LockOpen className="w-4 h-4" />
                {sem1Unlocked > 0 ? 'Sẵn sàng vào học' : 'Chờ thầy/cô mở khóa'}
              </span>
              <button
                type="button"
                onClick={() => onSelectSemester(1)}
                className="btn-3d btn-3d-sky px-5 py-3 rounded-2xl text-base font-extrabold inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Vào Học kì I</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </article>

        {/* Học kì II */}
        <article className="clay-surface-mint rounded-3xl overflow-hidden flex flex-col">
          <div className="relative aspect-[16/7] bg-[#DCFCE7] overflow-hidden border-b-2 border-[#BBF7D0]">
            {!imgErr2 ? (
              <img
                src={APP_IMAGES.semesterTwo}
                alt="Thế giới 3D Học kì II: Nấm, dinh dưỡng, sức khỏe và chuỗi thức ăn"
                referrerPolicy="no-referrer"
                onError={() => setImgErr2(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#BBF7D0] to-[#DCFCE7]">
                <BookOpen className="w-16 h-16 text-[#059669]" />
              </div>
            )}
          </div>

          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
            <div>
              <div className="text-sm font-extrabold text-[#059669] mb-1">
                Học kì II · <span className="font-mono-num">{sem2.length}</span> bài học ·{' '}
                <span className="font-mono-num">{sem2Unlocked}</span> bài đã mở khóa
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A] [text-wrap:balance]">
                Học kì II: Nấm, Sức khỏe &amp; Môi trường
              </h3>
              <p className="mt-1.5 text-sm sm:text-base font-semibold text-[#334155] leading-snug">
                Tìm hiểu cách chăm sóc cây trồng vật nuôi, thế giới loài nấm, dinh dưỡng an toàn,
                phòng tránh đuối nước và chuỗi thức ăn trong tự nhiên.
              </p>
            </div>

            <div className="mt-3.5 pt-3.5 border-t-2 border-[#BBF7D0]/70 flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#047857]">
                <LockOpen className="w-4 h-4" />
                {sem2Unlocked > 0 ? 'Sẵn sàng vào học' : 'Chờ thầy/cô mở khóa'}
              </span>
              <button
                type="button"
                onClick={() => onSelectSemester(2)}
                className="btn-3d btn-3d-emerald px-5 py-3 rounded-2xl text-base font-extrabold inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Sang Học kì II</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}

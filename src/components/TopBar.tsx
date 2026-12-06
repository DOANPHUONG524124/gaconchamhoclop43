import { useState } from 'react';
import { BookOpen, GraduationCap, LogOut, Sparkles } from 'lucide-react';
import type { AuthUser, SemesterNumber } from '../shared/types';
import { APP_IMAGES } from '../lib/assets';

interface TopBarProps {
  user: AuthUser | null;
  activeView: string;
  activeSemester: SemesterNumber;
  onNavigateHome: () => void;
  onSelectSemester: (semester: SemesterNumber) => void;
  onOpenHistory: () => void;
  onOpenTeacherTab?: (tab: 'lessons' | 'questions' | 'students' | 'accounts') => void;
  onLogout: () => void;
}

export function TopBar({
  user,
  activeView,
  activeSemester,
  onNavigateHome,
  onSelectSemester,
  onOpenHistory,
  onOpenTeacherTab,
  onLogout,
}: TopBarProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white/88 backdrop-blur-md border-b-2 border-[#9AD3E8] shadow-[0_4px_20px_-8px_rgba(19,58,66,0.18)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Title */}
        <button
          type="button"
          onClick={onNavigateHome}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B88C0] rounded-xl"
        >
          <span className="w-10 h-10 rounded-xl overflow-hidden border-2 border-[#F6CF57] bg-[#FEF9C3] flex items-center justify-center shrink-0 shadow-[0_3px_0_#C58A06]">
            {!imgError ? (
              <img
                src={APP_IMAGES.chickHero}
                alt="Biểu tượng Gà Con Chăm Chỉ"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <Sparkles className="w-5 h-5 text-[#C58A06]" />
            )}
          </span>
          <span className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#133A42] whitespace-nowrap">
            Gà Con Chăm Chỉ
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        {user?.role === 'student' && (
          <nav
            aria-label="Điều hướng học sinh"
            className="hidden md:flex items-center gap-6 text-[15px] font-bold text-[#475569]"
          >
            <button
              type="button"
              onClick={onNavigateHome}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeView === 'hub'
                  ? 'border-[#0284C7] text-[#0284C7]'
                  : 'border-transparent hover:text-[#1E293B]'
              }`}
            >
              Trang chủ
            </button>
            <button
              type="button"
              onClick={() => onSelectSemester(1)}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                (activeView === 'lessons' || activeView === 'lesson-detail') && activeSemester === 1
                  ? 'border-[#0284C7] text-[#0284C7]'
                  : 'border-transparent hover:text-[#1E293B]'
              }`}
            >
              Học kì I
            </button>
            <button
              type="button"
              onClick={() => onSelectSemester(2)}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                (activeView === 'lessons' || activeView === 'lesson-detail') && activeSemester === 2
                  ? 'border-[#059669] text-[#059669]'
                  : 'border-transparent hover:text-[#1E293B]'
              }`}
            >
              Học kì II
            </button>
            <button
              type="button"
              onClick={onOpenHistory}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeView === 'history'
                  ? 'border-[#D97706] text-[#B45309]'
                  : 'border-transparent hover:text-[#1E293B]'
              }`}
            >
              Bảng thành tích
            </button>
          </nav>
        )}

        {user?.role === 'teacher' && onOpenTeacherTab && (
          <nav
            aria-label="Điều hướng giáo viên"
            className="hidden md:flex items-center gap-6 text-[15px] font-bold text-[#475569]"
          >
            <button
              type="button"
              onClick={() => onOpenTeacherTab('lessons')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeView === 'teacher-lessons'
                  ? 'border-[#0284C7] text-[#0284C7]'
                  : 'border-transparent hover:text-[#1E293B]'
              }`}
            >
              Quản lý bài học
            </button>
            <button
              type="button"
              onClick={() => onOpenTeacherTab('questions')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeView === 'teacher-questions'
                  ? 'border-[#0284C7] text-[#0284C7]'
                  : 'border-transparent hover:text-[#1E293B]'
              }`}
            >
              Ngân hàng câu hỏi
            </button>
            <button
              type="button"
              onClick={() => onOpenTeacherTab('students')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeView === 'teacher-students'
                  ? 'border-[#0284C7] text-[#0284C7]'
                  : 'border-transparent hover:text-[#1E293B]'
              }`}
            >
              Theo dõi học sinh
            </button>
            <button
              type="button"
              onClick={() => onOpenTeacherTab('accounts')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeView === 'teacher-accounts'
                  ? 'border-[#0284C7] text-[#0284C7]'
                  : 'border-transparent hover:text-[#1E293B]'
              }`}
            >
              Tài khoản HS
            </button>
          </nav>
        )}

        {!user && (
          <div className="hidden md:flex items-center gap-4 text-sm font-bold text-[#64748B]">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <BookOpen className="w-4 h-4 text-[#0284C7]" />
              Khoa học lớp 4
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <GraduationCap className="w-4 h-4 text-[#D97706]" />
              Học kì I &amp; Học kì II
            </span>
          </div>
        )}

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={onLogout}
              className="btn-3d btn-3d-white inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-extrabold whitespace-nowrap shrink-0"
              aria-label="Đăng xuất khỏi tài khoản"
            >
              <LogOut className="w-4 h-4 text-[#E11D48]" />
              <span>Đăng xuất</span>
            </button>
          ) : (
            <span className="text-sm font-bold text-[#0284C7] whitespace-nowrap shrink-0">
              Tiểu học · Lớp 4
            </span>
          )}
        </div>
      </div>
    </header>
  );
}

import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  GraduationCap,
  KeyRound,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import { api, type TeacherAuthStatus } from '../lib/api';
import { APP_IMAGES } from '../lib/assets';
import type { AuthUser } from '../shared/types';

interface AuthScreenProps {
  onAuthenticated: (token: string, user: AuthUser) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [roleTab, setRoleTab] = useState<'student' | 'teacher'>('student');
  const [studentMode, setStudentMode] = useState<'login' | 'register'>('login');

  // Student form state
  const [studentCode, setStudentCode] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [className, setClassName] = useState('4A1');

  // Teacher form state
  const [teacherStatus, setTeacherStatus] = useState<TeacherAuthStatus | null>(null);
  const [teacherName, setTeacherName] = useState('Cô Mai Lan');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [teacherConfirmPassword, setTeacherConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .getTeacherStatus()
      .then((status) => {
        if (active) setTeacherStatus(status);
      })
      .catch(() => {
        // Handled cleanly on submit
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleStudentSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      if (studentMode === 'login') {
        const res = await api.studentLogin({
          studentCode: studentCode.trim(),
          password: studentPassword,
        });
        onAuthenticated(res.token, res.user);
      } else {
        const res = await api.studentRegister({
          studentCode: studentCode.trim(),
          fullName: fullName.trim(),
          className: className.trim() || '4A1',
          password: studentPassword,
        });
        onAuthenticated(res.token, res.user);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Đăng nhập thất bại.');
    } finally {
      setLoading(false);
    }
  }

  async function handleTeacherSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      if (teacherStatus?.requiresSetup) {
        if (teacherPassword.length < 6) {
          setErrorMsg('Mật khẩu giáo viên cần có ít nhất 6 ký tự.');
          setLoading(false);
          return;
        }
        if (teacherPassword !== teacherConfirmPassword) {
          setErrorMsg('Mật khẩu nhập lại chưa trùng khớp.');
          setLoading(false);
          return;
        }
        const res = await api.teacherSetup({
          teacherName: teacherName.trim() || 'Giáo viên Khoa học 4',
          password: teacherPassword,
        });
        onAuthenticated(res.token, res.user);
      } else {
        const res = await api.teacherLogin({ password: teacherPassword });
        onAuthenticated(res.token, res.user);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Đăng nhập giáo viên thất bại.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* Left Hero Showcase */}
        <section className="lg:col-span-6 clay-surface-sky rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <p className="text-sm font-extrabold text-[#0284C7] tracking-wide mb-1.5">
              Khoa học lớp 4 · Chương trình Tiểu học
            </p>
            <h1 className="font-display text-3xl sm:text-[42px] font-extrabold text-[#0F172A] leading-tight [text-wrap:balance]">
              Học thật vui cùng{' '}
              <span className="text-[#D97706]">Gà Con Chăm Chỉ</span>
            </h1>
            <p className="mt-2.5 text-base font-semibold text-[#334155] leading-relaxed">
              Khám phá 30 bài học Khoa học lớp 4 chia theo Học kì I và Học kì II. Chinh phục
              3 cấp độ từ Nhận biết, Thông hiểu đến Vận dụng thực tiễn với cơ hội thử lại
              lần 2 khi trả lời chưa đúng.
            </p>
          </div>

          <div className="my-4 flex justify-center">
            <div className="relative w-full max-w-[265px] aspect-square rounded-3xl overflow-hidden border-4 border-white shadow-[0_8px_0_#7DD3FC,0_18px_28px_-12px_rgba(2,132,199,0.25)] bg-[#E0F2FE]">
              {!heroImgFailed ? (
                <img
                  src={APP_IMAGES.chickHero}
                  alt="Gà Con Chăm Chỉ đeo kính khoa học cầm bình nước thí nghiệm"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#FEF08A] to-[#BAE6FD]">
                  <Sparkles className="w-16 h-16 text-[#D97706] mb-3" />
                  <p className="font-display text-2xl font-extrabold text-[#1E293B]">
                    Gà Con Chăm Chỉ
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t-2 border-[#BAE6FD]/70 text-center">
            <div>
              <p className="font-display text-2xl font-extrabold text-[#0284C7] font-mono-num">
                30 bài
              </p>
              <p className="text-sm font-bold text-[#475569]">Học kì I &amp; II</p>
            </div>
            <div>
              <p className="font-display text-2xl font-extrabold text-[#D97706] font-mono-num">
                3 cấp độ
              </p>
              <p className="text-sm font-bold text-[#475569]">Chinh phục sao</p>
            </div>
            <div>
              <p className="font-display text-2xl font-extrabold text-[#059669] font-mono-num">
                2 cơ hội
              </p>
              <p className="text-sm font-bold text-[#475569]">Trả lời &amp; gợi ý</p>
            </div>
          </div>
        </section>

        {/* Right Auth Card */}
        <section className="lg:col-span-6 clay-surface rounded-3xl p-6 sm:p-8 flex flex-col justify-center">
          {/* Role Switcher */}
          <div
            role="tablist"
            aria-label="Chọn vai trò đăng nhập"
            className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#EEF6FD] border-2 border-[#DCE9F6] mb-6"
          >
            <button
              type="button"
              role="tab"
              aria-selected={roleTab === 'student'}
              onClick={() => {
                setRoleTab('student');
                setErrorMsg(null);
              }}
              className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-base font-extrabold transition-all whitespace-nowrap ${
                roleTab === 'student'
                  ? 'bg-[#FFB703] text-[#1E293B] shadow-[0_4px_0_#D97706]'
                  : 'text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              <BookOpenCheck className="w-5 h-5" />
              <span>Học sinh</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={roleTab === 'teacher'}
              onClick={() => {
                setRoleTab('teacher');
                setErrorMsg(null);
              }}
              className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-base font-extrabold transition-all whitespace-nowrap ${
                roleTab === 'teacher'
                  ? 'bg-[#0284C7] text-white shadow-[0_4px_0_#0369A1]'
                  : 'text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              <GraduationCap className="w-5 h-5" />
              <span>Giáo viên</span>
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-5 p-4 rounded-2xl bg-[#FFF1F2] border-2 border-[#FDA4AF] text-[#9F1239] flex items-start gap-3 text-base font-bold"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#E11D48]" />
              <span>{errorMsg}</span>
            </div>
          )}

          {roleTab === 'student' ? (
            <div>
              <div className="flex items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                    {studentMode === 'login'
                      ? 'Đăng nhập Học sinh'
                      : 'Tạo tài khoản Học sinh'}
                  </h2>
                  <p className="text-base font-semibold text-[#475569] mt-1">
                    {studentMode === 'login'
                      ? 'Nhập mã học sinh và mật khẩu để vào ôn luyện nhé!'
                      : 'Đăng ký mã học sinh mới để lưu điểm và ngôi sao của em.'}
                  </p>
                </div>
              </div>

              <form onSubmit={handleStudentSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="student-code"
                    className="block text-base font-extrabold text-[#1E293B] mb-1.5"
                  >
                    Mã học sinh
                  </label>
                  <input
                    id="student-code"
                    type="text"
                    required
                    value={studentCode}
                    onChange={(e) => setStudentCode(e.target.value)}
                    placeholder="Ví dụ: HS01"
                    className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] text-lg font-bold text-[#0F172A] placeholder:text-[#94A3B8] placeholder:normal-case focus:bg-white focus:border-[#0284C7] focus:outline-none uppercase"
                  />
                </div>

                {studentMode === 'register' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="student-fullname"
                        className="block text-base font-extrabold text-[#1E293B] mb-1.5"
                      >
                        Họ và tên
                      </label>
                      <input
                        id="student-fullname"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ví dụ: Nguyễn Minh Quân"
                        className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] text-lg font-bold text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#0284C7] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="student-class"
                        className="block text-base font-extrabold text-[#1E293B] mb-1.5"
                      >
                        Lớp
                      </label>
                      <input
                        id="student-class"
                        type="text"
                        required
                        value={className}
                        onChange={(e) => setClassName(e.target.value)}
                        placeholder="4A1"
                        className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] text-lg font-bold text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#0284C7] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="student-password"
                    className="block text-base font-extrabold text-[#1E293B] mb-1.5"
                  >
                    Mật khẩu
                  </label>
                  <input
                    id="student-password"
                    type="password"
                    required
                    value={studentPassword}
                    onChange={(e) => setStudentPassword(e.target.value)}
                    placeholder={
                      studentMode === 'login' ? 'Nhập mật khẩu của em' : 'Ít nhất 4 ký tự'
                    }
                    className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] text-lg font-bold text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#0284C7] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-3d btn-3d-amber w-full py-4 px-6 rounded-2xl text-lg font-extrabold flex items-center justify-center gap-2 mt-2 disabled:opacity-60"
                >
                  {studentMode === 'login' ? (
                    <>
                      <KeyRound className="w-5 h-5" />
                      <span>{loading ? 'Đang đăng nhập...' : 'Vào học ngay'}</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-5 h-5" />
                      <span>{loading ? 'Đang tạo tài khoản...' : 'Tạo tài khoản & Vào học'}</span>
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t-2 border-[#E2EDF8] flex flex-wrap items-center justify-between gap-3">
                <p className="text-base font-semibold text-[#475569]">
                  {studentMode === 'login'
                    ? 'Em chưa có mã học sinh?'
                    : 'Em đã có mã học sinh rồi?'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStudentMode(studentMode === 'login' ? 'register' : 'login');
                    setErrorMsg(null);
                  }}
                  className="text-base font-extrabold text-[#0284C7] hover:text-[#0369A1] underline underline-offset-4 whitespace-nowrap"
                >
                  {studentMode === 'login' ? 'Tạo tài khoản mới' : 'Quay lại Đăng nhập'}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-5">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                  {teacherStatus?.requiresSetup
                    ? 'Thiết lập mật khẩu Giáo viên lần đầu'
                    : 'Cổng đăng nhập Giáo viên'}
                </h2>
                <p className="text-base font-semibold text-[#475569] mt-1">
                  {teacherStatus?.requiresSetup
                    ? 'Tạo mật khẩu quản trị lớp học để mở khóa bài học, thêm câu hỏi và theo dõi kết quả ôn luyện của học sinh.'
                    : 'Đăng nhập để mở khóa bài học, thêm câu hỏi mới và kiểm tra số lần làm bài của học sinh.'}
                </p>
              </div>

              <form onSubmit={handleTeacherSubmit} className="space-y-4">
                {teacherStatus?.requiresSetup && (
                  <div>
                    <label
                      htmlFor="teacher-name"
                      className="block text-base font-extrabold text-[#1E293B] mb-1.5"
                    >
                      Tên giáo viên hiển thị
                    </label>
                    <input
                      id="teacher-name"
                      type="text"
                      required
                      value={teacherName}
                      onChange={(e) => setTeacherName(e.target.value)}
                      placeholder="Ví dụ: Cô Nguyễn Thu Hà"
                      className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] text-lg font-bold text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="teacher-password"
                    className="block text-base font-extrabold text-[#1E293B] mb-1.5"
                  >
                    {teacherStatus?.requiresSetup
                      ? 'Mật khẩu giáo viên mới (tối thiểu 6 ký tự)'
                      : 'Mật khẩu giáo viên'}
                  </label>
                  <input
                    id="teacher-password"
                    type="password"
                    required
                    value={teacherPassword}
                    onChange={(e) => setTeacherPassword(e.target.value)}
                    placeholder="Nhập mật khẩu quản lý lớp"
                    className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] text-lg font-bold text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#0284C7] focus:outline-none"
                  />
                </div>

                {teacherStatus?.requiresSetup && (
                  <div>
                    <label
                      htmlFor="teacher-confirm-password"
                      className="block text-base font-extrabold text-[#1E293B] mb-1.5"
                    >
                      Xác nhận lại mật khẩu giáo viên
                    </label>
                    <input
                      id="teacher-confirm-password"
                      type="password"
                      required
                      value={teacherConfirmPassword}
                      onChange={(e) => setTeacherConfirmPassword(e.target.value)}
                      placeholder="Nhập lại mật khẩu giống ở trên"
                      className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] text-lg font-bold text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-3d btn-3d-sky w-full py-4 px-6 rounded-2xl text-lg font-extrabold flex items-center justify-center gap-2 mt-2 disabled:opacity-60"
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span>
                    {loading
                      ? 'Đang xử lý...'
                      : teacherStatus?.requiresSetup
                        ? 'Lưu mật khẩu & Vào trang Giáo viên'
                        : 'Đăng nhập Giáo viên'}
                  </span>
                </button>
              </form>

              <div className="mt-6 pt-5 border-t-2 border-[#E2EDF8] flex items-start gap-3 text-sm font-semibold text-[#475569]">
                <Users className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" />
                <p>
                  Trong cổng Giáo viên, thầy/cô có thể mở khóa từng bài học kì I &amp; II, tạo
                  tài khoản học sinh, xem học sinh vào ôn luyện mấy lần, đúng bao nhiêu câu và
                  thêm câu hỏi mới theo 3 cấp độ.
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

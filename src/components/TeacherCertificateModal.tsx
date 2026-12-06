import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Download, FileCode2, Printer, Sparkles, Star, X } from 'lucide-react';
import {
  downloadCertificateHtml,
  exportCertificateAsPng,
  printCertificateHtml,
} from '../lib/certificateExport';
import {
  AWARD_PRESETS,
  buildDefaultStudentAwardDraft,
  type AwardTier,
  type StudentAwardDraft,
} from '../shared/teacherExport';
import type { AttemptRecord, TeacherStudentReport } from '../shared/types';

interface TeacherCertificateModalProps {
  student: TeacherStudentReport;
  teacherName: string;
  initialAttempt?: AttemptRecord | null;
  onClose: () => void;
}

const TIER_CARD_STYLES: Record<
  AwardTier,
  {
    outerBorder: string;
    innerBorder: string;
    bg: string;
    titleText: string;
    badgeBg: string;
    badgeText: string;
  }
> = {
  gold: {
    outerBorder: 'border-[#D97706]',
    innerBorder: 'border-[#F59E0B]',
    bg: 'bg-gradient-to-b from-white to-[#FFFBEB]',
    titleText: 'text-[#B45309]',
    badgeBg: 'bg-[#FEF3C7] border-[#F59E0B]',
    badgeText: 'text-[#92400E]',
  },
  silver: {
    outerBorder: 'border-[#0284C7]',
    innerBorder: 'border-[#38BDF8]',
    bg: 'bg-gradient-to-b from-white to-[#F0F9FF]',
    titleText: 'text-[#0369A1]',
    badgeBg: 'bg-[#E0F2FE] border-[#38BDF8]',
    badgeText: 'text-[#075985]',
  },
  encouragement: {
    outerBorder: 'border-[#16A34A]',
    innerBorder: 'border-[#4ADE80]',
    bg: 'bg-gradient-to-b from-white to-[#F0FDF4]',
    titleText: 'text-[#15803D]',
    badgeBg: 'bg-[#DCFCE7] border-[#4ADE80]',
    badgeText: 'text-[#166534]',
  },
};

export function TeacherCertificateModal({
  student,
  teacherName,
  initialAttempt = null,
  onClose,
}: TeacherCertificateModalProps) {
  const [selectedAttemptId, setSelectedAttemptId] = useState<string>(
    initialAttempt?.id ?? 'overall'
  );
  const [draft, setDraft] = useState<StudentAwardDraft>(() =>
    buildDefaultStudentAwardDraft(student, teacherName, new Date(), initialAttempt)
  );
  const [exportingPng, setExportingPng] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  function handleScopeChange(attemptId: string) {
    setSelectedAttemptId(attemptId);
    const chosenAttempt =
      attemptId === 'overall'
        ? null
        : student.attempts.find((a) => a.id === attemptId) ?? null;
    setDraft(buildDefaultStudentAwardDraft(student, teacherName, new Date(), chosenAttempt));
    setStatusMessage(null);
  }

  function handleSelectPreset(tier: AwardTier) {
    const preset = AWARD_PRESETS.find((p) => p.tier === tier);
    if (!preset) return;
    setDraft((prev) => ({
      ...prev,
      tier: preset.tier,
      certificateTitle: preset.certificateTitle,
      badgeLabel: preset.badgeLabel,
    }));
  }

  async function handleDownloadPng() {
    setErrorMessage(null);
    setStatusMessage(null);
    setExportingPng(true);
    try {
      await exportCertificateAsPng(draft);
      setStatusMessage(`Đã xuất file ảnh PNG khen thưởng cho em ${student.fullName}!`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Không thể xuất file PNG.');
    } finally {
      setExportingPng(false);
    }
  }

  function handleDownloadHtml() {
    setErrorMessage(null);
    downloadCertificateHtml([draft]);
    setStatusMessage(`Đã tải file khen thưởng HTML cho em ${student.fullName}!`);
  }

  function handlePrintPdf() {
    setErrorMessage(null);
    printCertificateHtml([draft]);
    setStatusMessage('Đã mở hộp thoại In / Lưu PDF cho phiếu khen thưởng.');
  }

  const tierStyle = TIER_CARD_STYLES[draft.tier];
  const starCount = draft.tier === 'gold' ? 3 : draft.tier === 'silver' ? 2 : 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Xuất file khen thưởng cho ${student.fullName}`}
      className="fixed inset-0 z-50 bg-[#0F172A]/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
    >
      <div className="clay-surface rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b-2 border-[#E2EDF8] flex items-center justify-between gap-4 bg-[#FFFBEB]">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#FEF3C7] border-2 border-[#F59E0B] flex items-center justify-center text-[#D97706] shrink-0">
              <Award className="w-6 h-6" />
            </span>
            <div>
              <p className="text-xs sm:text-sm font-extrabold text-[#B45309] font-mono-num">
                {student.studentCode} · Lớp {student.className}
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                Xuất file khen thưởng: {student.fullName}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại khen thưởng"
            className="p-2.5 rounded-xl bg-white border-2 border-[#CBD5E1] text-[#334155] hover:text-[#0F172A]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Preview + Editor */}
        <div className="p-5 sm:p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Certificate Live Preview (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div
              data-testid="certificate-preview"
              className={`rounded-2xl border-[5px] ${tierStyle.outerBorder} p-2 bg-white shadow-lg`}
            >
              <div
                className={`rounded-xl border-2 border-dashed ${tierStyle.innerBorder} ${tierStyle.bg} px-5 py-6 sm:px-7 sm:py-7 text-center`}
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#FEF3C7] border-2 border-[#D97706] text-[#D97706] mb-2">
                  <Sparkles className="w-7 h-7" />
                </div>
                <p className="text-[11px] sm:text-xs font-extrabold tracking-widest text-[#475569] uppercase">
                  Gà Con Chăm Chỉ · Môn Khoa học lớp 4
                </p>
                <h4
                  className={`font-display text-2xl sm:text-3xl font-extrabold mt-1 tracking-wide ${tierStyle.titleText}`}
                >
                  {draft.certificateTitle || 'GIẤY KHEN'}
                </h4>

                <div
                  className={`inline-flex items-center gap-1.5 px-4 py-1 rounded-full border-2 text-xs font-extrabold mt-2 ${tierStyle.badgeBg} ${tierStyle.badgeText}`}
                >
                  <span>{draft.badgeLabel}</span>
                  <span className="inline-flex items-center gap-0.5 text-[#D97706]">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${
                          n <= starCount
                            ? 'fill-[#F59E0B] text-[#D97706]'
                            : 'text-[#CBD5E1]'
                        }`}
                      />
                    ))}
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-[#475569] mt-4">
                  Trân trọng trao tặng em
                </p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-0.5">
                  {draft.studentName}
                </p>
                <p className="text-xs sm:text-sm font-bold text-[#334155] mt-1 font-mono-num">
                  Mã HS: {draft.studentCode} · Lớp: {draft.className}
                </p>

                <div
                  className={`mt-4 rounded-2xl border-2 ${tierStyle.innerBorder} bg-white/95 p-4 space-y-2`}
                >
                  <p className={`text-sm sm:text-base font-extrabold ${tierStyle.titleText}`}>
                    {draft.achievementHeadline}
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-[#1E293B] leading-relaxed">
                    {draft.praiseMessage}
                  </p>
                  <p className="text-xs font-bold text-[#64748B] font-mono-num">
                    {draft.statsLine}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-4 px-2">
                  <div
                    className={`w-24 h-24 rounded-full border-2 border-double ${tierStyle.outerBorder} ${tierStyle.badgeBg} ${tierStyle.titleText} flex flex-col items-center justify-center p-2 shrink-0`}
                  >
                    <span className="text-[10px] font-extrabold uppercase">Chứng nhận</span>
                    <span className="text-xs font-extrabold leading-tight mt-0.5">
                      {draft.bestRating}
                    </span>
                  </div>

                  <div className="text-center">
                    <p className="text-xs italic font-semibold text-[#475569]">
                      {draft.issueDateText}
                    </p>
                    <p className="text-xs font-extrabold text-[#0F172A] mt-0.5">
                      Giáo viên phụ trách
                    </p>
                    <p className="font-display text-base font-extrabold text-[#0284C7] mt-2">
                      {draft.teacherName}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {statusMessage && (
              <div
                role="status"
                className="p-3.5 rounded-xl bg-[#ECFDF5] border-2 border-[#86EFAC] text-[#065F46] text-sm font-extrabold flex items-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#FFF1F2] border-2 border-[#FDA4AF] text-[#9F1239] text-sm font-extrabold"
              >
                {errorMessage}
              </div>
            )}
          </div>

          {/* Right: Customization Form & Export Actions (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            {student.attempts.length > 0 && (
              <div>
                <label
                  htmlFor="cert-scope-select"
                  className="block text-sm font-extrabold text-[#1E293B] mb-1.5"
                >
                  Khen thưởng theo kết quả
                </label>
                <select
                  id="cert-scope-select"
                  value={selectedAttemptId}
                  onChange={(e) => handleScopeChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#CBD5E1] bg-white text-sm font-bold text-[#0F172A]"
                >
                  <option value="overall">
                    Tổng hợp toàn bộ quá trình ({student.totalAttempts} lượt làm bài)
                  </option>
                  {student.attempts.map((att) => (
                    <option key={att.id} value={att.id}>
                      {att.lessonTitle} · Mức {att.level} (Lần {att.attemptNumber}: {att.earnedPoints}/{att.maxPoints}đ · {att.rating})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <p className="text-sm font-extrabold text-[#1E293B] mb-1.5">Mẫu danh hiệu</p>
              <div className="grid grid-cols-3 gap-2">
                {AWARD_PRESETS.map((preset) => (
                  <button
                    key={preset.tier}
                    type="button"
                    onClick={() => handleSelectPreset(preset.tier)}
                    className={`px-3 py-2 rounded-xl text-xs font-extrabold border-2 transition-colors ${
                      draft.tier === preset.tier
                        ? 'bg-[#0284C7] text-white border-[#0369A1]'
                        : 'bg-white text-[#475569] border-[#CBD5E1] hover:text-[#0F172A]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="cert-title-input"
                className="block text-sm font-extrabold text-[#1E293B] mb-1"
              >
                Tiêu đề phiếu khen thưởng
              </label>
              <input
                id="cert-title-input"
                type="text"
                value={draft.certificateTitle}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, certificateTitle: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-xl border-2 border-[#CBD5E1] bg-white text-sm font-bold text-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="cert-badge-input"
                className="block text-sm font-extrabold text-[#1E293B] mb-1"
              >
                Danh hiệu Gà Con
              </label>
              <input
                id="cert-badge-input"
                type="text"
                value={draft.badgeLabel}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, badgeLabel: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-xl border-2 border-[#CBD5E1] bg-white text-sm font-bold text-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="cert-headline-input"
                className="block text-sm font-extrabold text-[#1E293B] mb-1"
              >
                Thành tích nổi bật
              </label>
              <input
                id="cert-headline-input"
                type="text"
                value={draft.achievementHeadline}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, achievementHeadline: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-xl border-2 border-[#CBD5E1] bg-white text-sm font-bold text-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="cert-praise-input"
                className="block text-sm font-extrabold text-[#1E293B] mb-1"
              >
                Lời khen của giáo viên
              </label>
              <textarea
                id="cert-praise-input"
                rows={3}
                value={draft.praiseMessage}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, praiseMessage: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-xl border-2 border-[#CBD5E1] bg-white text-sm font-semibold text-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="cert-date-input"
                className="block text-sm font-extrabold text-[#1E293B] mb-1"
              >
                Ngày trao thưởng
              </label>
              <input
                id="cert-date-input"
                type="text"
                value={draft.issueDateText}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, issueDateText: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-xl border-2 border-[#CBD5E1] bg-white text-sm font-bold text-[#0F172A]"
              />
            </div>

            <div className="pt-2 space-y-2.5">
              <button
                type="button"
                disabled={exportingPng}
                onClick={handleDownloadPng}
                className="btn-3d btn-3d-amber w-full px-4 py-3 rounded-2xl text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                <span>{exportingPng ? 'Đang tạo ảnh PNG...' : 'Tải ảnh Giấy khen (.png)'}</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadHtml}
                  className="btn-3d btn-3d-sky px-3.5 py-2.5 rounded-xl text-sm font-extrabold inline-flex items-center justify-center gap-1.5"
                >
                  <FileCode2 className="w-4 h-4" />
                  <span>Tải file HTML</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="btn-3d btn-3d-white px-3.5 py-2.5 rounded-xl text-sm font-extrabold inline-flex items-center justify-center gap-1.5"
                >
                  <Printer className="w-4 h-4 text-[#0284C7]" />
                  <span>In / Lưu PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

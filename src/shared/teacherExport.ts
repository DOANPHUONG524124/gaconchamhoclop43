import type { AttemptRecord, TeacherStudentReport } from './types.js';

export type AwardTier = 'gold' | 'silver' | 'encouragement';

export interface StudentAwardDraft {
  studentId: string;
  studentCode: string;
  studentName: string;
  className: string;
  tier: AwardTier;
  badgeLabel: string;
  certificateTitle: string;
  achievementHeadline: string;
  praiseMessage: string;
  statsLine: string;
  totalStars: number;
  bestRating: string;
  issueDateText: string;
  teacherName: string;
}

export interface AwardPreset {
  tier: AwardTier;
  label: string;
  certificateTitle: string;
  badgeLabel: string;
  achievementHeadline: string;
}

export const AWARD_PRESETS: readonly AwardPreset[] = [
  {
    tier: 'gold',
    label: 'Xuất sắc',
    certificateTitle: 'GIẤY KHEN',
    badgeLabel: 'Gà Con Vàng Xuất Sắc',
    achievementHeadline: 'Đạt thành tích Xuất sắc trong ôn luyện Khoa học lớp 4',
  },
  {
    tier: 'silver',
    label: 'Tích cực',
    certificateTitle: 'PHIẾU KHEN THƯỞNG',
    badgeLabel: 'Gà Con Chăm Chỉ',
    achievementHeadline: 'Hoàn thành tốt các nhiệm vụ ôn luyện Khoa học lớp 4',
  },
  {
    tier: 'encouragement',
    label: 'Động viên',
    certificateTitle: 'PHIẾU ĐỘNG VIÊN',
    badgeLabel: 'Gà Con Nỗ Lực Vươn Lên',
    achievementHeadline: 'Tích cực tham gia rèn luyện kiến thức Khoa học lớp 4',
  },
] as const;

const FORMULA_TRIGGER_RE = /^[=+\-@\t\r]/;
const PLAIN_NUMBER_RE = /^-\d+(\.\d+)?$/;

/**
 * Escapes a single CSV cell per RFC 4180 and neutralizes spreadsheet formula injection.
 */
export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return '';
  let str = String(value);

  // Neutralize spreadsheet formula triggers (e.g. =CMD(), +1+1, @SUM) while keeping negative numbers intact
  if (FORMULA_TRIGGER_RE.test(str) && !PLAIN_NUMBER_RE.test(str)) {
    str = `'${str}`;
  }

  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Serializes headers and rows into an Excel-compatible UTF-8 CSV string with BOM.
 */
export function buildCsvDocument(
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
): string {
  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  return `\uFEFF${lines.join('\r\n')}`;
}

export function formatFileSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'file';
}

export function formatVietnameseDate(date: Date = new Date()): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `Ngày ${day} tháng ${month} năm ${year}`;
}

export function formatIsoDateStamp(date: Date = new Date()): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${year}-${month}-${day}`;
}

export function formatVietnameseDateTime(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function computeStudentTotalStars(student: TeacherStudentReport): number {
  return student.attempts.reduce((sum, att) => sum + att.stars, 0);
}

export function getStudentLatestRating(student: TeacherStudentReport): string {
  return student.attempts[0]?.rating ?? 'Chưa xếp loại';
}

export function getStudentBestRating(student: TeacherStudentReport): string {
  if (student.attempts.length === 0) return 'Chưa xếp loại';
  if (student.attempts.some((a) => a.rating === 'Hoàn thành tốt')) return 'Hoàn thành tốt';
  if (student.attempts.some((a) => a.rating === 'Hoàn thành')) return 'Hoàn thành';
  return 'Cần cố gắng';
}

/**
 * Summarizes the best result per lesson & level for a student in a compact readable string.
 */
export function summarizeStudentLessonsProgress(attempts: AttemptRecord[]): string {
  if (attempts.length === 0) return 'Chưa có bài làm';

  const bestByKey = new Map<string, AttemptRecord>();
  for (const att of attempts) {
    const key = `${att.lessonId}::${att.level}`;
    const prev = bestByKey.get(key);
    if (!prev || att.earnedPoints > prev.earnedPoints) {
      bestByKey.set(key, att);
    }
  }

  return Array.from(bestByKey.values())
    .sort((a, b) => a.lessonId.localeCompare(b.lessonId) || a.level - b.level)
    .map(
      (att) =>
        `${att.lessonTitle} (Mức ${att.level}: ${att.earnedPoints}/${att.maxPoints}đ - ${att.rating})`
    )
    .join('; ');
}

/**
 * Builds a summary CSV (1 row per student) so teachers can inspect class-wide learning progress.
 */
export function buildStudentsSummaryCsv(students: TeacherStudentReport[]): string {
  const headers = [
    'STT',
    'Mã học sinh',
    'Họ và tên',
    'Lớp',
    'Trạng thái ôn luyện',
    'Số bài đã ôn',
    'Tổng lượt làm bài',
    'Câu đúng cao nhất',
    'Tỉ lệ đúng trung bình (%)',
    'Điểm Bài 1 (/10)',
    'Tổng sao tích lũy',
    'Xếp loại gần nhất',
    'Thời gian nộp gần nhất',
    'Chi tiết tiến độ theo bài',
  ];

  const rows = students.map((stu, idx) => {
    const hasAttempts = stu.totalAttempts > 0;
    const totalStars = computeStudentTotalStars(stu);
    const bestCorrectText =
      stu.bestTotalQuestions > 0 ? `${stu.bestCorrectCount}/${stu.bestTotalQuestions}` : 'Chưa làm';

    return [
      idx + 1,
      stu.studentCode,
      stu.fullName,
      stu.className,
      hasAttempts ? 'Đã làm bài' : 'Chưa làm bài',
      stu.lessonsPracticed,
      stu.totalAttempts,
      bestCorrectText,
      hasAttempts ? stu.averageAccuracy : 0,
      stu.lesson1BestTotal > 0 ? stu.lesson1BestTotal : '',
      totalStars,
      getStudentLatestRating(stu),
      formatVietnameseDateTime(stu.lastAttemptAt),
      summarizeStudentLessonsProgress(stu.attempts),
    ];
  });

  return buildCsvDocument(headers, rows);
}

/**
 * Builds a detailed attempts CSV (1 row per submitted attempt) across one or more students.
 */
export function buildStudentAttemptsCsv(students: TeacherStudentReport[]): string {
  const headers = [
    'STT',
    'Mã học sinh',
    'Họ và tên',
    'Lớp',
    'Mã bài học',
    'Tên bài học',
    'Cấp độ',
    'Lần làm thứ',
    'Số câu đúng',
    'Tổng số câu',
    'Đúng lần 1',
    'Đúng lần 2',
    'Điểm đạt được',
    'Điểm tối đa',
    'Tỉ lệ điểm (%)',
    'Số sao',
    'Xếp loại',
    'Thời gian nộp bài',
  ];

  const allRows: Array<Array<string | number>> = [];
  let rowIndex = 1;

  for (const stu of students) {
    for (const att of stu.attempts) {
      const scorePct =
        att.maxPoints > 0 ? Math.round((att.earnedPoints / att.maxPoints) * 100) : 0;

      allRows.push([
        rowIndex++,
        stu.studentCode,
        stu.fullName,
        stu.className,
        att.lessonId,
        att.lessonTitle,
        `Mức ${att.level}`,
        att.attemptNumber,
        att.correctCount,
        att.totalQuestions,
        att.firstTryCorrectCount,
        att.secondTryCorrectCount,
        att.earnedPoints,
        att.maxPoints,
        scorePct,
        att.stars,
        att.rating,
        formatVietnameseDateTime(att.submittedAt),
      ]);
    }
  }

  return buildCsvDocument(headers, allRows);
}

function resolveTierFromAttempt(att: AttemptRecord): AwardTier {
  if (att.rating === 'Hoàn thành tốt') return 'gold';
  if (att.rating === 'Hoàn thành') return 'silver';
  return 'encouragement';
}

function resolveTierFromStudent(student: TeacherStudentReport): AwardTier {
  if (student.totalAttempts === 0) return 'encouragement';
  const hasGood = student.attempts.some((a) => a.rating === 'Hoàn thành tốt');
  if (hasGood || student.averageAccuracy >= 85 || student.lesson1BestTotal >= 8.5) {
    return 'gold';
  }
  const hasPass = student.attempts.some((a) => a.rating === 'Hoàn thành');
  if (hasPass || student.averageAccuracy >= 55) {
    return 'silver';
  }
  return 'encouragement';
}

/**
 * Generates an editable award/certificate draft tailored to a student's actual progress
 * (or a specific completed attempt).
 */
export function buildDefaultStudentAwardDraft(
  student: TeacherStudentReport,
  teacherName: string,
  now: Date = new Date(),
  selectedAttempt: AttemptRecord | null = null
): StudentAwardDraft {
  const totalStars = computeStudentTotalStars(student);
  const bestRating = selectedAttempt ? selectedAttempt.rating : getStudentBestRating(student);
  const tier = selectedAttempt
    ? resolveTierFromAttempt(selectedAttempt)
    : resolveTierFromStudent(student);
  const preset = AWARD_PRESETS.find((p) => p.tier === tier) ?? AWARD_PRESETS[2];

  if (selectedAttempt) {
    const scoreLine = `${selectedAttempt.lessonTitle} · Mức ${selectedAttempt.level} · Đúng ${selectedAttempt.correctCount}/${selectedAttempt.totalQuestions} câu (${selectedAttempt.earnedPoints}/${selectedAttempt.maxPoints}đ)`;
    const praiseByTier: Record<AwardTier, string> = {
      gold: `Chúc mừng em ${student.fullName} đã hoàn thành xuất sắc ${selectedAttempt.lessonTitle} (Mức ${selectedAttempt.level}) với ${selectedAttempt.earnedPoints}/${selectedAttempt.maxPoints} điểm (${selectedAttempt.rating}). Hãy tiếp tục phát huy tinh thần Gà Con Chăm Chỉ nhé!`,
      silver: `Khen ngợi em ${student.fullName} đã chăm chỉ hoàn thành ${selectedAttempt.lessonTitle} (Mức ${selectedAttempt.level}) đạt ${selectedAttempt.earnedPoints}/${selectedAttempt.maxPoints} điểm. Cố gắng thêm chút nữa để đạt 3 sao nhé!`,
      encouragement: `Ghi nhận tinh thần ham học hỏi của em ${student.fullName} khi hoàn thành ${selectedAttempt.lessonTitle} (Mức ${selectedAttempt.level}). Em hãy xem lại gợi ý của Gà Con để tiến bộ vượt bậc ở lần sau nhé!`,
    };

    return {
      studentId: student.id,
      studentCode: student.studentCode,
      studentName: student.fullName,
      className: student.className,
      tier,
      badgeLabel: preset.badgeLabel,
      certificateTitle: preset.certificateTitle,
      achievementHeadline: `Hoàn thành ${selectedAttempt.lessonTitle} (Mức ${selectedAttempt.level}) — ${selectedAttempt.rating}`,
      praiseMessage: praiseByTier[tier],
      statsLine: scoreLine,
      totalStars: selectedAttempt.stars,
      bestRating: selectedAttempt.rating,
      issueDateText: formatVietnameseDate(now),
      teacherName,
    };
  }

  if (student.totalAttempts === 0) {
    return {
      studentId: student.id,
      studentCode: student.studentCode,
      studentName: student.fullName,
      className: student.className,
      tier: 'encouragement',
      badgeLabel: preset.badgeLabel,
      certificateTitle: preset.certificateTitle,
      achievementHeadline: 'Sẵn sàng chinh phục hành trình Khoa học lớp 4',
      praiseMessage: `Thầy/cô gửi tặng phiếu động viên đến em ${student.fullName}. Hãy cùng Gà Con bắt đầu ôn luyện các bài học Khoa học lớp 4 thật vui và đạt nhiều sao vàng nhé!`,
      statsLine: 'Lớp ' + student.className + ' · Sẵn sàng chinh phục mục tiêu học tập',
      totalStars: 0,
      bestRating: 'Sẵn sàng ôn luyện',
      issueDateText: formatVietnameseDate(now),
      teacherName,
    };
  }

  const bestSummary =
    student.bestTotalQuestions > 0
      ? `${student.bestCorrectCount}/${student.bestTotalQuestions} câu đúng cao nhất`
      : '';
  const statsParts = [
    `${student.lessonsPracticed} bài đã ôn`,
    `${student.totalAttempts} lượt làm bài`,
    bestSummary,
    `${totalStars} sao tích lũy`,
  ].filter(Boolean);

  const praiseByTier: Record<AwardTier, string> = {
    gold: `Chúc mừng em ${student.fullName} đã đạt thành tích nổi bật qua ${student.totalAttempts} lượt ôn luyện với tỉ lệ đúng trung bình ${student.averageAccuracy}% và ${totalStars} sao tích lũy. Em là tấm gương Gà Con Chăm Chỉ của lớp ${student.className}!`,
    silver: `Khen ngợi em ${student.fullName} đã tích cực tham gia ${student.totalAttempts} lượt ôn luyện (${student.lessonsPracticed} bài học) và đạt ${totalStars} sao tích lũy. Thầy/cô tin em sẽ còn tiến xa hơn nữa!`,
    encouragement: `Ghi nhận sự cố gắng của em ${student.fullName} qua ${student.totalAttempts} lượt ôn luyện Khoa học lớp 4. Em hãy tiếp tục ôn tập đều đặn cùng Gà Con để gặt hái thật nhiều sao vàng nhé!`,
  };

  return {
    studentId: student.id,
    studentCode: student.studentCode,
    studentName: student.fullName,
    className: student.className,
    tier,
    badgeLabel: preset.badgeLabel,
    certificateTitle: preset.certificateTitle,
    achievementHeadline: preset.achievementHeadline,
    praiseMessage: praiseByTier[tier],
    statsLine: statsParts.join(' · '),
    totalStars,
    bestRating,
    issueDateText: formatVietnameseDate(now),
    teacherName,
  };
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getTierPalette(tier: AwardTier): {
  outerBorder: string;
  innerBorder: string;
  accent: string;
  badgeBg: string;
  badgeText: string;
  softBg: string;
} {
  if (tier === 'gold') {
    return {
      outerBorder: '#D97706',
      innerBorder: '#F59E0B',
      accent: '#B45309',
      badgeBg: '#FEF3C7',
      badgeText: '#92400E',
      softBg: '#FFFBEB',
    };
  }
  if (tier === 'silver') {
    return {
      outerBorder: '#0284C7',
      innerBorder: '#38BDF8',
      accent: '#0369A1',
      badgeBg: '#E0F2FE',
      badgeText: '#075985',
      softBg: '#F0F9FF',
    };
  }
  return {
    outerBorder: '#16A34A',
    innerBorder: '#4ADE80',
    accent: '#15803D',
    badgeBg: '#DCFCE7',
    badgeText: '#166534',
    softBg: '#F0FDF4',
  };
}

const CHICK_MEDALLION_SVG = `
<svg viewBox="0 0 120 120" width="76" height="76" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="60" cy="60" r="56" fill="#FEF3C7" stroke="#D97706" stroke-width="4"/>
  <circle cx="60" cy="60" r="47" fill="#FFFBEB" stroke="#F59E0B" stroke-width="2" stroke-dasharray="4 3"/>
  <path d="M52 29 Q49 18 57 24 Q62 15 65 25 Q72 20 68 30" fill="#FACC15" stroke="#CA8A04" stroke-width="2.5" stroke-linejoin="round"/>
  <ellipse cx="60" cy="64" rx="28" ry="26" fill="#FDE047" stroke="#CA8A04" stroke-width="3"/>
  <circle cx="49" cy="59" r="4.2" fill="#133A42"/>
  <circle cx="48" cy="57.8" r="1.4" fill="#FFFFFF"/>
  <circle cx="71" cy="59" r="4.2" fill="#133A42"/>
  <circle cx="70" cy="57.8" r="1.4" fill="#FFFFFF"/>
  <ellipse cx="42" cy="67" rx="4.5" ry="2.8" fill="#FB7185" opacity="0.65"/>
  <ellipse cx="78" cy="67" rx="4.5" ry="2.8" fill="#FB7185" opacity="0.65"/>
  <polygon points="55,65 65,65 60,72" fill="#F97316" stroke="#C2410C" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M35 88 L46 96 L60 88 L74 96 L85 88" fill="none" stroke="#D97706" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

/**
 * Generates a self-contained printable A4 landscape HTML document containing
 * one or more student award certificates (each on its own page).
 */
export function buildCertificateHtmlDocument(
  drafts: StudentAwardDraft[],
  documentTitle = 'Phiếu khen thưởng - Gà Con Chăm Chỉ'
): string {
  const pagesHtml = drafts
    .map((draft, idx) => {
      const p = getTierPalette(draft.tier);
      const starCount = draft.tier === 'gold' ? 3 : draft.tier === 'silver' ? 2 : 1;
      const starsMarkup = '★'.repeat(starCount) + '☆'.repeat(3 - starCount);
      const breakClass = idx < drafts.length - 1 ? 'page-break' : '';

      return `
      <section class="cert-page ${breakClass}">
        <div class="cert-outer" style="border-color:${p.outerBorder};">
          <div class="cert-inner" style="border-color:${p.innerBorder};background:linear-gradient(180deg,#FFFFFF 0%,${p.softBg} 100%);">
            <div class="cert-top">
              <div class="cert-medallion">${CHICK_MEDALLION_SVG}</div>
              <p class="cert-app-label">GÀ CON CHĂM CHỈ · MÔN KHOA HỌC LỚP 4</p>
              <h1 class="cert-title" style="color:${p.accent};">${escapeHtml(draft.certificateTitle)}</h1>
              <span class="cert-badge" style="background:${p.badgeBg};color:${p.badgeText};border-color:${p.innerBorder};">
                ${escapeHtml(draft.badgeLabel)} · <span class="cert-stars">${starsMarkup}</span>
              </span>
            </div>

            <div class="cert-body">
              <p class="cert-present">Trân trọng trao tặng em</p>
              <h2 class="cert-student-name">${escapeHtml(draft.studentName)}</h2>
              <p class="cert-student-meta">
                Mã học sinh: <strong>${escapeHtml(draft.studentCode)}</strong> &nbsp;·&nbsp; Lớp: <strong>${escapeHtml(draft.className)}</strong>
              </p>

              <div class="cert-achievement-box" style="border-color:${p.innerBorder};background:#FFFFFF;">
                <p class="cert-headline" style="color:${p.accent};">${escapeHtml(draft.achievementHeadline)}</p>
                <p class="cert-praise">${escapeHtml(draft.praiseMessage)}</p>
                <p class="cert-stats">${escapeHtml(draft.statsLine)}</p>
              </div>
            </div>

            <div class="cert-footer">
              <div class="cert-seal" style="border-color:${p.outerBorder};color:${p.accent};background:${p.badgeBg};">
                <span>CHỨNG NHẬN</span>
                <strong>${escapeHtml(draft.bestRating)}</strong>
              </div>
              <div class="cert-sign">
                <p class="cert-date">${escapeHtml(draft.issueDateText)}</p>
                <p class="cert-role">Giáo viên phụ trách</p>
                <p class="cert-teacher">${escapeHtml(draft.teacherName)}</p>
              </div>
            </div>
          </div>
        </div>
      </section>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(documentTitle)}</title>
  <style>
    @page { size: A4 landscape; margin: 10mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 16px;
      font-family: 'Segoe UI', 'Lexend', Arial, sans-serif;
      background: #F1F5F9;
      color: #133A42;
    }
    .cert-page {
      width: 100%;
      max-width: 1040px;
      margin: 0 auto 24px auto;
      background: #FFFFFF;
      padding: 14px;
      border-radius: 18px;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.12);
    }
    .page-break {
      page-break-after: always;
      break-after: page;
    }
    .cert-outer {
      border: 6px solid #D97706;
      border-radius: 14px;
      padding: 8px;
    }
    .cert-inner {
      border: 2px dashed #F59E0B;
      border-radius: 10px;
      padding: 26px 36px;
      text-align: center;
    }
    .cert-medallion { display: inline-block; margin-bottom: 4px; }
    .cert-app-label {
      margin: 0;
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 0.1em;
      color: #475569;
    }
    .cert-title {
      margin: 6px 0 8px 0;
      font-size: 38px;
      font-weight: 900;
      letter-spacing: 0.04em;
    }
    .cert-badge {
      display: inline-block;
      padding: 6px 18px;
      border-radius: 999px;
      border: 2px solid;
      font-size: 14px;
      font-weight: 800;
    }
    .cert-stars { color: #D97706; letter-spacing: 2px; }
    .cert-present {
      margin: 18px 0 4px 0;
      font-size: 15px;
      font-weight: 600;
      color: #475569;
    }
    .cert-student-name {
      margin: 0;
      font-size: 34px;
      font-weight: 900;
      color: #0F172A;
    }
    .cert-student-meta {
      margin: 6px 0 16px 0;
      font-size: 15px;
      color: #334155;
    }
    .cert-achievement-box {
      border: 2px solid;
      border-radius: 14px;
      padding: 16px 24px;
      margin: 0 auto 18px auto;
      max-width: 820px;
    }
    .cert-headline {
      margin: 0 0 8px 0;
      font-size: 18px;
      font-weight: 800;
    }
    .cert-praise {
      margin: 0 0 10px 0;
      font-size: 15px;
      line-height: 1.55;
      color: #1E293B;
    }
    .cert-stats {
      margin: 0;
      font-size: 13px;
      font-weight: 700;
      color: #475569;
    }
    .cert-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 24px 0 24px;
    }
    .cert-seal {
      width: 120px;
      height: 120px;
      border-radius: 999px;
      border: 3px double;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 800;
      padding: 8px;
    }
    .cert-seal strong {
      margin-top: 4px;
      font-size: 13px;
    }
    .cert-sign {
      text-align: center;
      min-width: 240px;
    }
    .cert-date { margin: 0 0 4px 0; font-size: 14px; font-style: italic; color: #475569; }
    .cert-role { margin: 0 0 18px 0; font-size: 14px; font-weight: 800; color: #0F172A; }
    .cert-teacher { margin: 0; font-size: 18px; font-weight: 800; color: #0284C7; }
    @media print {
      body { background: #FFFFFF; padding: 0; }
      .cert-page { box-shadow: none; margin: 0; max-width: none; padding: 0; }
    }
  </style>
</head>
<body>
${pagesHtml}
</body>
</html>`;
}

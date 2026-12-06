import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCertificateHtmlDocument,
  buildCsvDocument,
  buildDefaultStudentAwardDraft,
  buildStudentAttemptsCsv,
  buildStudentsSummaryCsv,
  escapeCsvCell,
  formatFileSlug,
} from './teacherExport.js';
import type { AttemptRecord, TeacherStudentReport } from './types.js';

function makeAttempt(overrides: Partial<AttemptRecord> = {}): AttemptRecord {
  return {
    id: 'att-1',
    studentId: 'stu-hs01',
    studentCode: 'HS01',
    studentName: 'Trần Ngọc Gia An',
    className: '4A',
    lessonId: 'lesson-01',
    lessonTitle: 'Tính chất của nước và nước với cuộc sống',
    level: 1,
    attemptNumber: 1,
    correctCount: 7,
    firstTryCorrectCount: 6,
    secondTryCorrectCount: 1,
    totalQuestions: 7,
    earnedPoints: 3.5,
    maxPoints: 3.5,
    rating: 'Hoàn thành tốt',
    stars: 3,
    responses: [],
    submittedAt: '2026-12-06T03:30:00.000Z',
    ...overrides,
  };
}

function makeStudent(overrides: Partial<TeacherStudentReport> = {}): TeacherStudentReport {
  return {
    id: 'stu-hs01',
    studentCode: 'HS01',
    fullName: 'Trần Ngọc Gia An',
    className: '4A',
    createdAt: '2026-12-01T00:00:00.000Z',
    totalAttempts: 1,
    lessonsPracticed: 1,
    bestCorrectCount: 7,
    bestTotalQuestions: 7,
    averageAccuracy: 100,
    lesson1BestTotal: 3.5,
    lastAttemptAt: '2026-12-06T03:30:00.000Z',
    attempts: [makeAttempt()],
    ...overrides,
  };
}

test('escapeCsvCell handles commas, quotes, newlines, and formula injection safely', () => {
  assert.equal(escapeCsvCell('Nguyễn Văn A'), 'Nguyễn Văn A');
  assert.equal(escapeCsvCell('A, B'), '"A, B"');
  assert.equal(escapeCsvCell('Nói "Xin chào"'), '"Nói ""Xin chào"""');
  assert.equal(escapeCsvCell('=CMD()'), "'=CMD()");
  assert.equal(escapeCsvCell('+1+2'), "'+1+2");
  assert.equal(escapeCsvCell('@SUM(A1)'), "'@SUM(A1)");
  assert.equal(escapeCsvCell(-5.5), '-5.5');
});

test('buildCsvDocument adds UTF-8 BOM and CRLF line breaks', () => {
  const csv = buildCsvDocument(['Mã HS', 'Họ tên'], [['HS01', 'Trần Ngọc Gia An']]);
  assert.equal(csv.startsWith('\uFEFF'), true);
  assert.equal(csv.slice(1), 'Mã HS,Họ tên\r\nHS01,Trần Ngọc Gia An');
});

test('buildStudentsSummaryCsv includes practiced and unpracticed students accurately', () => {
  const practiced = makeStudent();
  const unpracticed = makeStudent({
    id: 'stu-hs02',
    studentCode: 'HS02',
    fullName: 'Huỳnh An Bình',
    totalAttempts: 0,
    lessonsPracticed: 0,
    bestCorrectCount: 0,
    bestTotalQuestions: 0,
    averageAccuracy: 0,
    lesson1BestTotal: 0,
    lastAttemptAt: null,
    attempts: [],
  });

  const csv = buildStudentsSummaryCsv([practiced, unpracticed]);
  const lines = csv.slice(1).split('\r\n');
  assert.equal(lines.length, 3);
  assert.match(lines[0], /Mã học sinh,Họ và tên,Lớp,Trạng thái ôn luyện/);
  assert.match(lines[1], /HS01,Trần Ngọc Gia An,4A,Đã làm bài,1,1,7\/7,100,3\.5,3,Hoàn thành tốt/);
  assert.match(lines[2], /HS02,Huỳnh An Bình,4A,Chưa làm bài,0,0,Chưa làm,0,,0,Chưa xếp loại/);
});

test('buildStudentAttemptsCsv exports per-attempt metrics and Thông tư 27 ratings', () => {
  const stu = makeStudent({
    totalAttempts: 2,
    attempts: [
      makeAttempt({ id: 'att-2', level: 2, attemptNumber: 1, correctCount: 5, totalQuestions: 6, earnedPoints: 2.5, maxPoints: 3.5, rating: 'Hoàn thành', stars: 2 }),
      makeAttempt({ id: 'att-1', level: 1, attemptNumber: 1 }),
    ],
  });

  const csv = buildStudentAttemptsCsv([stu]);
  const lines = csv.slice(1).split('\r\n');
  assert.equal(lines.length, 3);
  assert.match(lines[1], /HS01,Trần Ngọc Gia An,4A,lesson-01,.*,Mức 2,1,5,6,6,1,2\.5,3\.5,71,2,Hoàn thành/);
  assert.match(lines[2], /HS01,Trần Ngọc Gia An,4A,lesson-01,.*,Mức 1,1,7,7,6,1,3\.5,3\.5,100,3,Hoàn thành tốt/);
});

test('buildDefaultStudentAwardDraft picks gold/silver/encouragement tiers and supports specific attempt', () => {
  const now = new Date('2026-12-06T05:00:00.000Z');
  const goldStu = makeStudent();
  const goldDraft = buildDefaultStudentAwardDraft(goldStu, 'Cô Lan', now);
  assert.equal(goldDraft.tier, 'gold');
  assert.equal(goldDraft.certificateTitle, 'GIẤY KHEN');
  assert.match(goldDraft.issueDateText, /06 tháng 12 năm 2026/);

  const silverAtt = makeAttempt({
    id: 'att-s',
    level: 2,
    earnedPoints: 2.4,
    maxPoints: 3.5,
    rating: 'Hoàn thành',
    stars: 2,
  });
  const silverStu = makeStudent({
    averageAccuracy: 70,
    lesson1BestTotal: 2.4,
    attempts: [silverAtt],
  });
  const silverDraft = buildDefaultStudentAwardDraft(silverStu, 'Cô Lan', now, silverAtt);
  assert.equal(silverDraft.tier, 'silver');
  assert.equal(silverDraft.certificateTitle, 'PHIẾU KHEN THƯỞNG');
  assert.match(silverDraft.achievementHeadline, /Mức 2/);

  const emptyStu = makeStudent({
    totalAttempts: 0,
    lessonsPracticed: 0,
    averageAccuracy: 0,
    lesson1BestTotal: 0,
    attempts: [],
  });
  const encDraft = buildDefaultStudentAwardDraft(emptyStu, 'Cô Lan', now);
  assert.equal(encDraft.tier, 'encouragement');
  assert.equal(encDraft.certificateTitle, 'PHIẾU ĐỘNG VIÊN');
});

test('buildCertificateHtmlDocument escapes HTML and inserts page breaks for batch export', () => {
  const stu = makeStudent({ fullName: '<script>alert(1)</script> Gia An' });
  const draftA = buildDefaultStudentAwardDraft(stu, 'Thầy <Minh>');
  const draftB = buildDefaultStudentAwardDraft(makeStudent({ studentCode: 'HS02', fullName: 'An Bình' }), 'Cô Lan');

  const html = buildCertificateHtmlDocument([draftA, draftB]);
  assert.equal(html.includes('<script>alert(1)</script>'), false);
  assert.equal(html.includes('&lt;script&gt;alert(1)&lt;/script&gt; Gia An'), true);
  assert.equal(html.includes('Thầy &lt;Minh&gt;'), true);
  assert.equal(html.includes('class="cert-page page-break"'), true);
});

test('formatFileSlug normalizes Vietnamese strings for clean filenames', () => {
  assert.equal(formatFileSlug('Trần Ngọc Gia An'), 'tran-ngoc-gia-an');
  assert.equal(formatFileSlug('Đậu Minh Hoàng'), 'dau-minh-hoang');
});

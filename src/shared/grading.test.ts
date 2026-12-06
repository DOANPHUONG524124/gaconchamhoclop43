import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_LESSONS, INITIAL_QUESTIONS } from './curriculum.js';
import {
  calculateLevelSummary,
  canRetryQuestion,
  evaluateQuestionAnswer,
} from './grading.js';

test('Curriculum has 16 Semester 1 lessons, 14 Semester 2 lessons, and only Lesson 1 unlocked by default', () => {
  const sem1 = INITIAL_LESSONS.filter((l) => l.semester === 1);
  const sem2 = INITIAL_LESSONS.filter((l) => l.semester === 2);
  assert.equal(sem1.length, 16);
  assert.equal(sem2.length, 14);
  assert.equal(INITIAL_LESSONS[0].id, 'lesson-01');
  assert.equal(INITIAL_LESSONS[0].unlocked, true);
  assert.equal(
    INITIAL_LESSONS.slice(1).every((l) => l.unlocked === false),
    true
  );
});

test('Lesson 1 follows Thông tư 27 10-point breakdown (Level 1: 3.5, Level 2: 3.5, Level 3: 3.0)', () => {
  const l1 = INITIAL_QUESTIONS.filter((q) => q.lessonId === 'lesson-01');
  assert.equal(l1.length, 20);

  const sumByLevel = (lvl: 1 | 2 | 3) =>
    Math.round(
      l1.filter((q) => q.level === lvl).reduce((acc, q) => acc + q.points, 0) * 100
    ) / 100;

  assert.equal(sumByLevel(1), 3.5);
  assert.equal(sumByLevel(2), 3.5);
  assert.equal(sumByLevel(3), 3.0);
});

test('Second-chance retry rule allows retry only on first wrong attempt', () => {
  assert.equal(canRetryQuestion(1, false), true);
  assert.equal(canRetryQuestion(1, true), false);
  assert.equal(canRetryQuestion(2, false), false);
  assert.equal(canRetryQuestion(2, true), false);
});

test('Single choice and multi choice questions grade accurately', () => {
  const q1 = INITIAL_QUESTIONS.find((q) => q.id === 'l1-q1')!;
  assert.equal(
    evaluateQuestionAnswer(q1, { type: 'single_choice', selectedOptionId: 'B' }).isCorrect,
    true
  );
  assert.equal(
    evaluateQuestionAnswer(q1, { type: 'single_choice', selectedOptionId: 'A' }).isCorrect,
    false
  );

  const q11 = INITIAL_QUESTIONS.find((q) => q.id === 'l1-q11')!;
  assert.equal(
    evaluateQuestionAnswer(q11, { type: 'multi_choice', selectedOptionIds: ['E', 'A', 'C'] }).isCorrect,
    true
  );
  assert.equal(
    evaluateQuestionAnswer(q11, { type: 'multi_choice', selectedOptionIds: ['A', 'B', 'C'] }).isCorrect,
    false
  );
});

test('Wordbank fill-in-the-blank (Câu 6) and free-text fill (Câu 14) award exact and partial credit', () => {
  const q6 = INITIAL_QUESTIONS.find((q) => q.id === 'l1-q6')!;
  const res6 = evaluateQuestionAnswer(q6, {
    type: 'fill_wordbank',
    blankValues: {
      b1: 'chất lỏng',
      b2: 'trong suốt',
      b3: 'không mùi',
      b4: 'hình dạng nhất định',
      b5: 'từ cao xuống thấp',
      b6: 'khắp mọi phía',
    },
  });
  assert.equal(res6.isCorrect, true);
  assert.equal(res6.earnedPoints, 0.6);

  const q14 = INITIAL_QUESTIONS.find((q) => q.id === 'l1-q14')!;
  const res14 = evaluateQuestionAnswer(q14, {
    type: 'fill_free',
    blankValues: {
      f1: 'khô héo',
      f2: 'phần lớn',
      f3: 'không thấm',
      f4: 'nông nghiệp',
    },
  });
  assert.equal(res14.isCorrect, true);
  assert.equal(res14.earnedPoints, 0.4);
});

test('Matching question (Câu 7) supports alternate valid pairings per rubric', () => {
  const q7 = INITIAL_QUESTIONS.find((q) => q.id === 'l1-q7')!;
  const res = evaluateQuestionAnswer(q7, {
    type: 'matching',
    pairs: { '1': 'B', '2': 'C', '3': 'E', '4': 'D', '5': 'A' },
  });
  assert.equal(res.isCorrect, true);
  assert.equal(res.earnedPoints, 0.4);
});

test('Essay rubric evaluator scores Câu 18 accurately', () => {
  const q18 = INITIAL_QUESTIONS.find((q) => q.id === 'l1-q18')!;
  const goodRes = evaluateQuestionAnswer(q18, {
    type: 'essay',
    partResponses: {
      p18a: 'Dựa vào tính chất nước chảy từ cao xuống thấp. Nếu mái phẳng sẽ bị đọng nước gây thấm dột trần nhà.',
      p18b: 'Dựa vào tính chất nước hòa tan đường. Khuấy đều giúp đường tan nhanh và nước chanh ngọt đều.',
    },
  });
  assert.equal(goodRes.isCorrect, true);
  assert.equal(goodRes.earnedPoints, 1.0);

  const emptyRes = evaluateQuestionAnswer(q18, {
    type: 'essay',
    partResponses: { p18a: 'em không biết', p18b: 'không biết' },
  });
  assert.equal(emptyRes.isCorrect, false);
  assert.equal(emptyRes.earnedPoints, 0);
});

test('Level summary calculates stars, Circular 27 rating, and first/second try counts', () => {
  const summary = calculateLevelSummary([
    {
      questionId: 'l1-q1',
      questionOrder: 1,
      questionPrompt: 'Q1',
      attemptsUsed: 1,
      isCorrect: true,
      earnedPoints: 0.5,
      maxPoints: 0.5,
      answerSummary: 'B',
    },
    {
      questionId: 'l1-q2',
      questionOrder: 2,
      questionPrompt: 'Q2',
      attemptsUsed: 2,
      isCorrect: true,
      earnedPoints: 0.5,
      maxPoints: 0.5,
      answerSummary: 'C',
    },
  ]);

  assert.equal(summary.correctCount, 2);
  assert.equal(summary.firstTryCorrectCount, 1);
  assert.equal(summary.secondTryCorrectCount, 1);
  assert.equal(summary.stars, 3);
  assert.equal(summary.rating, 'Hoàn thành tốt');
});

test('Lesson 3 has 20 questions following Thông tư 27 10-point breakdown (3.5 - 3.5 - 3.0)', () => {
  const l3 = INITIAL_QUESTIONS.filter((q) => q.lessonId === 'lesson-03');
  assert.equal(l3.length, 20);

  const sumByLevel = (lvl: 1 | 2 | 3) =>
    Math.round(
      l3.filter((q) => q.level === lvl).reduce((acc, q) => acc + q.points, 0) * 100
    ) / 100;

  assert.equal(sumByLevel(1), 3.5);
  assert.equal(sumByLevel(2), 3.5);
  assert.equal(sumByLevel(3), 3.0);

  const q6 = l3.find((q) => q.id === 'l3-q6')!;
  const q6Res = evaluateQuestionAnswer(q6, {
    type: 'fill_wordbank',
    blankValues: {
      l3b1: 'mùi hôi',
      l3b2: 'nước thải',
      l3b3: 'vi khuẩn',
      l3b4: 'lọc nước',
      l3b5: 'đun sôi',
      l3b6: 'tiết kiệm',
    },
  });
  assert.equal(q6Res.isCorrect, true);
  assert.equal(q6Res.earnedPoints, 0.6);

  const q18 = l3.find((q) => q.id === 'l3-q18')!;
  const q18Res = evaluateQuestionAnswer(q18, {
    type: 'essay',
    partResponses: {
      l3p18a: 'Sỏi và cát giữ lại cặn bẩn không tan, còn than hoạt tính khử mùi và hấp thụ chất độc.',
      l3p18b: 'Không uống ngay vì vẫn còn vi khuẩn, cần đun sôi để nguội trước khi uống.',
    },
  });
  assert.equal(q18Res.isCorrect, true);
  assert.equal(q18Res.earnedPoints, 1.0);
});

test('Lesson 4 has 20 questions following Thông tư 27 10-point breakdown (3.5 - 3.5 - 3.0)', () => {
  const l4 = INITIAL_QUESTIONS.filter((q) => q.lessonId === 'lesson-04');
  assert.equal(l4.length, 20);

  const sumByLevel = (lvl: 1 | 2 | 3) =>
    Math.round(
      l4.filter((q) => q.level === lvl).reduce((acc, q) => acc + q.points, 0) * 100
    ) / 100;

  assert.equal(sumByLevel(1), 3.5);
  assert.equal(sumByLevel(2), 3.5);
  assert.equal(sumByLevel(3), 3.0);

  const q6 = l4.find((q) => q.id === 'l4-q6')!;
  const q6Res = evaluateQuestionAnswer(q6, {
    type: 'fill_wordbank',
    blankValues: {
      l4b1: 'không màu',
      l4b2: 'chỗ rỗng',
      l4b3: 'nén lại',
      l4b4: 'giãn ra',
      l4b5: 'ni-tơ',
      l4b6: 'ô-xi',
    },
  });
  assert.equal(q6Res.isCorrect, true);
  assert.equal(q6Res.earnedPoints, 0.6);

  const q14 = l4.find((q) => q.id === 'l4-q14')!;
  const q14Res = evaluateQuestionAnswer(q14, {
    type: 'fill_free',
    blankValues: {
      l4f1: 'giãn ra',
      l4f2: 'ô-xi',
      l4f3: 'tắt',
      l4f4: 'hơi nước',
      l4f5: 'nén lại',
    },
  });
  assert.equal(q14Res.isCorrect, true);
  assert.equal(q14Res.earnedPoints, 0.4);

  const q18 = l4.find((q) => q.id === 'l4-q18')!;
  const q18Res = evaluateQuestionAnswer(q18, {
    type: 'essay',
    partResponses: {
      l4p18a: 'Pit-tông lún xuống rồi bật ngược trở lại khi buông tay, chứng minh không khí có thể nén lại và giãn ra.',
      l4p18b: 'Không thể ấn lún sâu được vì nước ở thể lỏng hầu như không nén được.',
    },
  });
  assert.equal(q18Res.isCorrect, true);
  assert.equal(q18Res.earnedPoints, 1.0);
});

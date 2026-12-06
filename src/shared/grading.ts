import type {
  EvaluationResult,
  Question,
  QuestionResponseRecord,
  StudentAnswerPayload,
} from './types.js';

/**
 * Normalizes Vietnamese text for forgiving comparisons (lowercases, collapses spaces, trims punctuation).
 */
export function normalizeVietnameseText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFC')
    .replace(/[.,!?;:'"()[\]{}\-_/\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strips Vietnamese diacritics for secondary tolerant keyword matching on Grade 4 free-text/essay inputs.
 */
export function stripVietnameseDiacritics(input: string): string {
  return normalizeVietnameseText(input)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

function roundScore(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Enforces the core pedagogical rule:
 * "Sai lần 1 được trả lời cơ bản lần thứ hai."
 */
export function canRetryQuestion(attemptNumber: number, isCorrect: boolean): boolean {
  return attemptNumber === 1 && !isCorrect;
}

function textMatchesAccepted(userText: string, acceptedList: string[]): boolean {
  const normUser = normalizeVietnameseText(userText);
  if (!normUser) return false;
  const strippedUser = stripVietnameseDiacritics(userText);

  return acceptedList.some((accepted) => {
    const normAcc = normalizeVietnameseText(accepted);
    const strippedAcc = stripVietnameseDiacritics(accepted);
    return (
      normUser === normAcc ||
      strippedUser === strippedAcc ||
      (strippedAcc.length >= 4 && strippedUser.includes(strippedAcc))
    );
  });
}

export function evaluateQuestionAnswer(
  question: Question,
  answer: StudentAnswerPayload
): EvaluationResult {
  if (question.type === 'single_choice' && answer.type === 'single_choice') {
    const correctId = question.correctOptionIds?.[0] ?? '';
    const isCorrect = Boolean(answer.selectedOptionId && answer.selectedOptionId === correctId);
    return {
      isCorrect,
      earnedPoints: isCorrect ? question.points : 0,
      maxPoints: question.points,
      feedbackText: isCorrect
        ? 'Chính xác tuyệt đối! Gà Con khen em giỏi quá!'
        : 'Chưa chính xác rồi! Em hãy đọc kỹ gợi ý của Gà Con nhé.',
    };
  }

  if (question.type === 'multi_choice' && answer.type === 'multi_choice') {
    const expected = [...(question.correctOptionIds ?? [])].sort();
    const chosen = [...new Set(answer.selectedOptionIds)].sort();
    const isCorrect =
      expected.length > 0 &&
      expected.length === chosen.length &&
      expected.every((id, idx) => id === chosen[idx]);

    return {
      isCorrect,
      earnedPoints: isCorrect ? question.points : 0,
      maxPoints: question.points,
      feedbackText: isCorrect
        ? 'Tuyệt vời! Em đã chọn đúng tất cả các đáp án!'
        : `Chưa đủ hoặc có đáp án chưa đúng (cần chọn đúng ${expected.length} đáp án).`,
    };
  }

  if (
    (question.type === 'fill_wordbank' || question.type === 'fill_free') &&
    (answer.type === 'fill_wordbank' || answer.type === 'fill_free')
  ) {
    const blanks = question.blanks ?? [];
    const detailCorrectMap: Record<string, boolean> = {};
    let correctBlanks = 0;

    for (const blank of blanks) {
      const val = answer.blankValues[blank.id] ?? '';
      const ok = textMatchesAccepted(val, blank.acceptedAnswers);
      detailCorrectMap[blank.id] = ok;
      if (ok) correctBlanks += 1;
    }

    const total = blanks.length || 1;
    const isCorrect = correctBlanks === total;
    const earnedPoints = roundScore((question.points * correctBlanks) / total);

    return {
      isCorrect,
      earnedPoints,
      maxPoints: question.points,
      detailCorrectMap,
      feedbackText: isCorrect
        ? `Xuất sắc! Em điền đúng cả ${total}/${total} chỗ trống!`
        : `Em đã điền đúng ${correctBlanks}/${total} chỗ trống. Hãy kiểm tra lại các ô chưa đúng nhé!`,
    };
  }

  if (question.type === 'matching' && answer.type === 'matching') {
    const leftItems = question.matchingLeft ?? [];
    const correctMap = question.correctMatches ?? {};
    const detailCorrectMap: Record<string, boolean> = {};
    let correctPairs = 0;

    for (const item of leftItems) {
      const chosenRight = answer.pairs[item.id];
      const acceptedRights = correctMap[item.id] ?? [];
      const ok = Boolean(chosenRight && acceptedRights.includes(chosenRight));
      detailCorrectMap[item.id] = ok;
      if (ok) correctPairs += 1;
    }

    const total = leftItems.length || 1;
    const isCorrect = correctPairs === total;
    const earnedPoints = roundScore((question.points * correctPairs) / total);

    return {
      isCorrect,
      earnedPoints,
      maxPoints: question.points,
      detailCorrectMap,
      feedbackText: isCorrect
        ? `Quá siêu! Em nối chính xác tất cả ${total}/${total} cặp!`
        : `Em đã nối đúng ${correctPairs}/${total} cặp. Hãy xem lại những cặp chưa khớp nhé!`,
    };
  }

  if (question.type === 'essay' && answer.type === 'essay') {
    const parts = question.essayParts ?? [];
    const detailCorrectMap: Record<string, boolean> = {};
    let earnedTotal = 0;
    let passedParts = 0;

    for (const part of parts) {
      const rawText = (answer.partResponses[part.id] ?? '').trim();
      const stripped = stripVietnameseDiacritics(rawText);
      const groups = part.keywordGroups;
      let matchedGroups = 0;

      for (const group of groups) {
        const hit = group.some((kw) => {
          const strippedKw = stripVietnameseDiacritics(kw);
          return strippedKw.length > 0 && stripped.includes(strippedKw);
        });
        if (hit) matchedGroups += 1;
      }

      const groupCount = groups.length || 1;
      const ratio = rawText.length < 10 ? 0 : matchedGroups / groupCount;
      const partEarned = roundScore(part.points * ratio);
      earnedTotal += partEarned;

      const partOk = ratio >= 0.5 && rawText.length >= 12;
      detailCorrectMap[part.id] = partOk;
      if (partOk) passedParts += 1;
    }

    const isCorrect = parts.length > 0 && passedParts === parts.length && earnedTotal >= question.points * 0.65;
    return {
      isCorrect,
      earnedPoints: roundScore(Math.min(question.points, earnedTotal)),
      maxPoints: question.points,
      detailCorrectMap,
      feedbackText: isCorrect
        ? 'Bài tự luận của em có ý chính rất rõ ràng và đúng khoa học!'
        : 'Bài viết cần bổ sung thêm từ khóa khoa học quan trọng. Hãy xem gợi ý của Gà Con để hoàn thiện hơn nhé!',
    };
  }

  return {
    isCorrect: false,
    earnedPoints: 0,
    maxPoints: question.points,
    feedbackText: 'Dữ liệu câu trả lời chưa hợp lệ.',
  };
}

export interface LevelCompletionSummary {
  correctCount: number;
  firstTryCorrectCount: number;
  secondTryCorrectCount: number;
  totalQuestions: number;
  earnedPoints: number;
  maxPoints: number;
  stars: 1 | 2 | 3;
  rating: 'Hoàn thành tốt' | 'Hoàn thành' | 'Cần cố gắng';
}

export function calculateLevelSummary(
  responses: QuestionResponseRecord[]
): LevelCompletionSummary {
  const totalQuestions = responses.length;
  const correctCount = responses.filter((r) => r.isCorrect).length;
  const firstTryCorrectCount = responses.filter((r) => r.isCorrect && r.attemptsUsed === 1).length;
  const secondTryCorrectCount = responses.filter((r) => r.isCorrect && r.attemptsUsed === 2).length;
  const earnedPoints = roundScore(responses.reduce((sum, r) => sum + r.earnedPoints, 0));
  const maxPoints = roundScore(responses.reduce((sum, r) => sum + r.maxPoints, 0));

  const ratio = maxPoints > 0 ? earnedPoints / maxPoints : 0;

  let stars: 1 | 2 | 3 = 1;
  let rating: 'Hoàn thành tốt' | 'Hoàn thành' | 'Cần cố gắng' = 'Cần cố gắng';

  if (ratio >= 0.85) {
    stars = 3;
    rating = 'Hoàn thành tốt';
  } else if (ratio >= 0.55) {
    stars = 2;
    rating = 'Hoàn thành';
  } else {
    stars = 1;
    rating = 'Cần cố gắng';
  }

  return {
    correctCount,
    firstTryCorrectCount,
    secondTryCorrectCount,
    totalQuestions,
    earnedPoints,
    maxPoints,
    stars,
    rating,
  };
}

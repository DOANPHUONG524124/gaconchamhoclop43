import type {
  EssayPart,
  FillBlankItem,
  MatchingItem,
  Question,
  QuestionOption,
  QuestionType,
  QuizLevel,
} from './types.js';

export interface WordImportSummary {
  totalQuestions: number;
  byLevel: Record<QuizLevel, { count: number; points: number }>;
  byType: Partial<Record<QuestionType, number>>;
  warnings: string[];
}

export interface WordParseResult {
  questions: Question[];
  summary: WordImportSummary;
}

interface RawQuestionBlock {
  orderHint: number;
  explicitLevel: QuizLevel | null;
  explicitPoints: number | null;
  explicitType: QuestionType | null;
  lines: string[];
}

const LEVEL_TARGETS: Record<QuizLevel, number> = {
  1: 3.5,
  2: 3.5,
  3: 3.0,
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function cleanText(val: string, maxLen = 800): string {
  return val.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function stripOuterQuotes(val: string): string {
  return val.trim().replace(/^["'“”]+|["'“”]+$/g, '').trim();
}

/**
 * Converts HTML produced by mammoth (including tables and selective bold/underline hints)
 * into clean line-based text that our Word parser can process uniformly.
 */
export function htmlToStructuredWordText(html: string): string {
  if (!html) return '';

  let text = html;

  // Convert table rows into "col1 | col2" lines so matching tables parse cleanly
  text = text.replace(/<tr[^>]*>([\s\S]*?)<\/tr>/gi, (_m, rowInner: string) => {
    const cells: string[] = [];
    const cellRe = /<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi;
    let cm: RegExpExecArray | null;
    while ((cm = cellRe.exec(rowInner)) !== null) {
      const cleaned = cm[1]
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (cleaned) cells.push(cleaned);
    }
    return cells.length > 0 ? `\n${cells.join(' | ')}\n` : '\n';
  });

  // Preserve bold/underline markers on option letters like <strong>A.</strong> or <u>B)</u>
  text = text.replace(
    /<(strong|b|u)[^>]*>\s*([A-F])\s*([.)])\s*([^<]{0,220})<\/\1>/gi,
    (_m, _tag, letter: string, sep: string, rest: string) =>
      `__MARK__${letter.toUpperCase()}${sep} ${rest}`
  );

  // Convert block boundaries into newlines
  text = text
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li|blockquote)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '\n- ')
    .replace(/<[^>]+>/g, '');

  // Decode basic HTML entities
  text = text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");

  return text;
}

function detectLevelHeading(line: string): QuizLevel | null {
  const norm = line.trim();
  if (norm.length > 90) return null;

  if (
    /^(?:#{1,3}\s*)?(?:gói\s*)?(?:mức(?:\s*độ)?|cấp\s*độ|phần)\s*(?:1|i)\b/i.test(norm) ||
    /^(?:#{1,3}\s*)?nhận\s*biết\b/i.test(norm)
  ) {
    return 1;
  }
  if (
    /^(?:#{1,3}\s*)?(?:gói\s*)?(?:mức(?:\s*độ)?|cấp\s*độ|phần)\s*(?:2|ii)\b/i.test(norm) ||
    /^(?:#{1,3}\s*)?thông\s*hiểu\b/i.test(norm)
  ) {
    return 2;
  }
  if (
    /^(?:#{1,3}\s*)?(?:gói\s*)?(?:mức(?:\s*độ)?|cấp\s*độ|phần)\s*(?:3|iii)\b/i.test(norm) ||
    /^(?:#{1,3}\s*)?vận\s*dụng(?:\s*thực\s*tiễn)?\b/i.test(norm)
  ) {
    return 3;
  }
  return null;
}

function parseExplicitQuestionHeader(line: string): {
  orderHint: number;
  explicitLevel: QuizLevel | null;
  explicitPoints: number | null;
  explicitType: QuestionType | null;
  rest: string;
} | null {
  const m = line.match(
    /^(?:\*{1,2})?(?:Câu(?:\s*hỏi)?|Question|Bài\s*tập)\s*(\d+)\s*([^:.\n]{0,80})?[:.]\s*(.*)$/i
  );
  if (!m) return null;

  const orderHint = Number(m[1]) || 1;
  const meta = m[2] ?? '';
  const rest = (m[3] ?? '').replace(/^\*{1,2}/, '').trim();

  let explicitLevel: QuizLevel | null = null;
  const lvlMatch = meta.match(/(?:mức|cấp(?:\s*độ)?|level)\s*([123])/i);
  if (lvlMatch) explicitLevel = Number(lvlMatch[1]) as QuizLevel;

  let explicitPoints: number | null = null;
  const ptsMatch = meta.match(/(\d+(?:[.,]\d+)?)\s*(?:đ|điểm|pt|pts)\b/i);
  if (ptsMatch) {
    const parsed = Number(ptsMatch[1].replace(',', '.'));
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= 10) {
      explicitPoints = round2(parsed);
    }
  }

  let explicitType: QuestionType | null = null;
  if (/trắc\s*nghiệm\s*nhiều|nhiều\s*đáp\s*án/i.test(meta)) explicitType = 'multi_choice';
  else if (/trắc\s*nghiệm/i.test(meta)) explicitType = 'single_choice';
  else if (/khung\s*(?:từ|gợi\s*ý)|có\s*gợi\s*ý/i.test(meta)) explicitType = 'fill_wordbank';
  else if (/điền\s*từ|chỗ\s*trống/i.test(meta)) explicitType = 'fill_free';
  else if (/nối\s*cột|ghép\s*cặp/i.test(meta)) explicitType = 'matching';
  else if (/tự\s*luận/i.test(meta)) explicitType = 'essay';

  return { orderHint, explicitLevel, explicitPoints, explicitType, rest };
}

function splitInlineOptions(line: string): string[] {
  // Split lines like "A. Lựa chọn 1   B. Lựa chọn 2   C. Lựa chọn 3"
  const parts = line.split(/(?=(?:^|\s{2,}|\t)(?:__MARK__|\*|\[[xX ]\]\s*)?[A-F][.)]\s+)/);
  if (parts.length > 1) {
    return parts.map((p) => p.trim()).filter(Boolean);
  }
  return [line];
}

function parseOptionLine(line: string): {
  id: string;
  text: string;
  markedCorrect: boolean;
  boldMarked: boolean;
} | null {
  let working = line.trim();
  let boldMarked = false;
  let markedCorrect = false;

  if (working.startsWith('__MARK__')) {
    boldMarked = true;
    working = working.slice('__MARK__'.length).trim();
  }
  if (/^\[[xX✓✔]\]\s*/.test(working)) {
    markedCorrect = true;
    working = working.replace(/^\[[xX✓✔]\]\s*/, '').trim();
  } else if (/^\*\s*/.test(working)) {
    markedCorrect = true;
    working = working.replace(/^\*\s*/, '').trim();
  }

  const m = working.match(/^([A-F])\s*[.)]\s+(.+)$/);
  if (!m) return null;

  const id = m[1].toUpperCase();
  let text = m[2].trim();

  if (/\((?:đúng|correct|✓|✔)\)\s*$/i.test(text)) {
    markedCorrect = true;
    text = text.replace(/\((?:đúng|correct|✓|✔)\)\s*$/i, '').trim();
  }
  if (text.endsWith('*') && !text.endsWith('**')) {
    markedCorrect = true;
    text = text.slice(0, -1).trim();
  }

  return { id, text: cleanText(text, 300), markedCorrect, boldMarked };
}

function extractAnswerDirective(lines: string[]): {
  answerText: string;
  hintText: string;
  explanationText: string;
  wordBankText: string;
  keywordsText: string;
  sampleAnswerText: string;
  contentLines: string[];
} {
  let answerText = '';
  let hintText = '';
  let explanationText = '';
  let wordBankText = '';
  let keywordsText = '';
  let sampleAnswerText = '';
  const contentLines: string[] = [];

  let activeField: 'none' | 'answer' | 'hint' | 'explanation' | 'sample' | 'keywords' | 'wordbank' =
    'none';

  for (const rawLine of lines) {
    const line = rawLine.replace(/__MARK__/g, '').trim();
    if (!line) continue;

    const mWordBank = line.match(/^(?:Từ\s*gợi\s*ý|Khung\s*từ(?:\s*gợi\s*ý)?|Word\s*bank)\s*:\s*(.+)$/i);
    if (mWordBank) {
      wordBankText = mWordBank[1].trim();
      activeField = 'wordbank';
      continue;
    }

    const mHint = line.match(/^(?:Gợi\s*ý(?:\s*cơ\s*bản)?|Hint)\s*:\s*(.+)$/i);
    if (mHint) {
      hintText = mHint[1].trim();
      activeField = 'hint';
      continue;
    }

    const mExp = line.match(/^(?:Giải\s*thích|Hướng\s*dẫn\s*giải|Explanation)\s*:\s*(.+)$/i);
    if (mExp) {
      explanationText = mExp[1].trim();
      activeField = 'explanation';
      continue;
    }

    const mSample = line.match(/^(?:Đáp\s*án\s*mẫu|Bài\s*làm\s*mẫu|Trả\s*lời\s*mẫu)\s*:\s*(.+)$/i);
    if (mSample) {
      sampleAnswerText = mSample[1].trim();
      activeField = 'sample';
      continue;
    }

    const mKeywords = line.match(/^(?:Từ\s*khóa(?:\s*chấm\s*điểm)?|Keywords?)\s*:\s*(.+)$/i);
    if (mKeywords) {
      keywordsText = mKeywords[1].trim();
      activeField = 'keywords';
      continue;
    }

    const mAnswer = line.match(/^(?:Đáp\s*án(?:\s*đúng)?|ĐA|Answer|Kết\s*quả)\s*:\s*(.+)$/i);
    if (mAnswer) {
      answerText = mAnswer[1].trim();
      activeField = 'answer';
      continue;
    }

    if (activeField === 'sample' && !/^[A-F][.)]\s+/.test(line)) {
      sampleAnswerText = `${sampleAnswerText} ${line}`.trim();
    } else if (activeField === 'explanation' && !/^[A-F][.)]\s+/.test(line)) {
      explanationText = `${explanationText} ${line}`.trim();
    } else if (activeField === 'hint' && !/^[A-F][.)]\s+/.test(line)) {
      hintText = `${hintText} ${line}`.trim();
    } else {
      activeField = 'none';
      contentLines.push(rawLine);
    }
  }

  return {
    answerText,
    hintText,
    explanationText,
    wordBankText,
    keywordsText,
    sampleAnswerText,
    contentLines,
  };
}

function buildAutoKeywordGroups(sampleAnswer: string): string[][] {
  const stopWords = new Set([
    'của',
    'và',
    'là',
    'các',
    'những',
    'trong',
    'cho',
    'khi',
    'để',
    'vì',
    'nên',
    'thì',
    'với',
    'từ',
    'một',
    'được',
    'nước',
    'không',
    'em',
    'bạn',
    'cần',
    'phải',
    'giúp',
    'làm',
  ]);

  const clauses = sampleAnswer
    .split(/[.;,]+/)
    .map((c) => c.trim())
    .filter((c) => c.length >= 4);

  const groups: string[][] = [];
  for (const clause of clauses) {
    const tokens = clause
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !stopWords.has(w));
    if (tokens.length >= 2) {
      groups.push([tokens.slice(0, 3).join(' ')]);
    } else if (tokens.length === 1) {
      groups.push([tokens[0]]);
    }
    if (groups.length >= 3) break;
  }

  if (groups.length === 0) {
    const fallback = sampleAnswer.trim().split(/\s+/).slice(0, 3).join(' ');
    if (fallback) groups.push([fallback]);
  }
  return groups;
}

function parseMatchingBlock(
  block: RawQuestionBlock,
  lessonId: string,
  level: QuizLevel,
  order: number,
  directives: ReturnType<typeof extractAnswerDirective>,
  warnings: string[]
): Question | null {
  const leftItems: MatchingItem[] = [];
  const rightItems: MatchingItem[] = [];
  const promptLines: string[] = [];
  let mode: 'prompt' | 'left' | 'right' = 'prompt';

  for (const rawLine of directives.contentLines) {
    const line = rawLine.replace(/__MARK__/g, '').trim();
    if (!line) continue;

    // Table format "1. Item | A. Match" or "Item | Match"
    if (line.includes(' | ')) {
      const [rawL, rawR] = line.split(' | ').map((s) => s.trim());
      if (rawL && rawR && !/cột\s*a/i.test(rawL)) {
        const lId = String(leftItems.length + 1);
        const rId = String.fromCharCode(65 + rightItems.length);
        const cleanL = rawL.replace(/^\d+[.)]\s*/, '');
        const cleanR = rawR.replace(/^[A-F][.)]\s*/i, '');
        leftItems.push({ id: lId, text: `${lId}. ${cleanL}` });
        rightItems.push({ id: rId, text: `${rId}. ${cleanR}` });
        continue;
      }
    }

    if (/^(?:Cột\s*A|Cột\s*1)\s*:?\s*$/i.test(line)) {
      mode = 'left';
      continue;
    }
    if (/^(?:Cột\s*B|Cột\s*2)\s*:?\s*$/i.test(line)) {
      mode = 'right';
      continue;
    }

    const leftMatch = line.match(/^(\d+)\s*[.)]\s+(.+)$/);
    if (leftMatch && (mode === 'left' || mode === 'prompt')) {
      mode = 'left';
      leftItems.push({ id: leftMatch[1], text: `${leftMatch[1]}. ${leftMatch[2].trim()}` });
      continue;
    }

    const rightMatch = line.match(/^([A-F])\s*[.)]\s+(.+)$/i);
    if (rightMatch && (mode === 'right' || leftItems.length > 0)) {
      mode = 'right';
      const rId = rightMatch[1].toUpperCase();
      rightItems.push({ id: rId, text: `${rId}. ${rightMatch[2].trim()}` });
      continue;
    }

    promptLines.push(line);
  }

  if (leftItems.length < 2 || rightItems.length < 2) {
    return null;
  }

  const correctMatches: Record<string, string[]> = {};
  if (directives.answerText) {
    const pairRe = /(\d+)\s*[-–—:>]\s*([A-F](?:\s*[,/]\s*[A-F])*)/gi;
    let pm: RegExpExecArray | null;
    while ((pm = pairRe.exec(directives.answerText)) !== null) {
      const lId = pm[1];
      const rIds = pm[2]
        .split(/[,/]/)
        .map((s) => s.trim().toUpperCase())
        .filter((r) => rightItems.some((item) => item.id === r));
      if (rIds.length > 0) {
        correctMatches[lId] = rIds;
      }
    }
    // Also support compact "1B, 2A"
    if (Object.keys(correctMatches).length === 0) {
      const compactRe = /\b(\d+)\s*([A-F])\b/gi;
      while ((pm = compactRe.exec(directives.answerText)) !== null) {
        const lId = pm[1];
        const rId = pm[2].toUpperCase();
        if (rightItems.some((item) => item.id === rId)) {
          correctMatches[lId] = [rId];
        }
      }
    }
  }

  if (Object.keys(correctMatches).length === 0) {
    leftItems.forEach((l, idx) => {
      const fallbackRight = rightItems[idx] ?? rightItems[0];
      correctMatches[l.id] = [fallbackRight.id];
    });
    warnings.push(
      `Câu ${order} (Nối cột): chưa tìm thấy cặp đáp án rõ ràng, đã tạm ghép theo thứ tự 1–A, 2–B...`
    );
  }

  const prompt = cleanText(
    promptLines.join(' ') || 'Hãy nối mỗi ý ở cột A với nội dung tương ứng ở cột B:',
    600
  );

  return {
    id: `${lessonId}-w-${order}`,
    lessonId,
    level,
    order,
    type: 'matching',
    prompt,
    subtitle: `Chọn một mục ở cột A rồi nối đúng ${leftItems.length} cặp với cột B`,
    points: block.explicitPoints ?? 0.4,
    matchingLeft: leftItems,
    matchingRight: rightItems,
    correctMatches,
    hint:
      directives.hintText ||
      'Em hãy đọc kỹ từng ý ở cột A và tìm nội dung phù hợp nhất ở cột B nhé!',
    explanation:
      directives.explanationText ||
      `Đáp án đúng: ${leftItems
        .map((l) => `${l.id} – ${(correctMatches[l.id] ?? []).join('/')}`)
        .join('; ')}.`,
    isCustom: true,
  };
}

function parseAnswerMapForBlanks(answerText: string, count: number): string[] {
  if (!answerText) return [];
  // Matches "(1) text; (2) text" or "a) text; b) text" or "1. text; 2. text"
  const numberedMatches = Array.from(
    answerText.matchAll(/(?:^|[;,\n])\s*(?:\(\d+\)|[a-z]\)|\d+[.)])\s*([^;,\n]+)/gi)
  ).map((m) => stripOuterQuotes(m[1]));
  if (numberedMatches.length >= count) {
    return numberedMatches.slice(0, count);
  }
  const splitParts = answerText
    .split(/[;,\n]+/)
    .map((s) => stripOuterQuotes(s.replace(/^(?:\(\d+\)|[a-z]\)|\d+[.)])\s*/i, '')))
    .filter(Boolean);
  return splitParts;
}

function parseFillBlock(
  block: RawQuestionBlock,
  lessonId: string,
  level: QuizLevel,
  order: number,
  directives: ReturnType<typeof extractAnswerDirective>,
  warnings: string[]
): Question | null {
  const rawLines = directives.contentLines.map((l) => l.replace(/__MARK__/g, '').trim()).filter(Boolean);
  if (rawLines.length === 0) return null;

  const blanks: FillBlankItem[] = [];
  const promptCandidates: string[] = [];
  const blankLines: string[] = [];

  // Check if any lines contain explicit blanks: [answer], (...), ___, ……
  const BLANK_TOKEN_RE = /\[([^\]\n]{1,60})\]|\(\s*(?:\.{2,}|_+|\d+)\s*\)|_{3,}|\.{4,}|…{2,}/g;

  for (let i = 0; i < rawLines.length; i += 1) {
    const line = rawLines[i];
    const hasToken = new RegExp(BLANK_TOKEN_RE.source).test(line);
    if (hasToken) {
      blankLines.push(line);
    } else if (blankLines.length === 0) {
      promptCandidates.push(line);
    } else {
      blankLines.push(line);
    }
  }

  if (blankLines.length === 0) {
    return null;
  }

  const inlineExtractedAnswers: string[] = [];

  for (const line of blankLines) {
    const re = new RegExp(BLANK_TOKEN_RE.source, 'g');
    const matches = Array.from(line.matchAll(re));
    if (matches.length === 0) {
      if (blanks.length > 0) {
        const last = blanks[blanks.length - 1];
        last.afterText = cleanText(`${last.afterText} ${line}`, 240);
      }
      continue;
    }

    let cursor = 0;
    matches.forEach((m, idx) => {
      const start = m.index ?? 0;
      const before = line.slice(cursor, start).trim();
      const nextStart = matches[idx + 1]?.index ?? line.length;
      const after = idx === matches.length - 1 ? line.slice(start + m[0].length).trim() : '';
      cursor = start + m[0].length;
      if (idx < matches.length - 1) {
        // Keep intermediate text attached cleanly to the next blank's beforeText
        void nextStart;
      }

      const inlineAns = m[1] ? m[1].trim() : '';
      if (inlineAns) inlineExtractedAnswers.push(inlineAns);

      const blankIndex = blanks.length + 1;
      blanks.push({
        id: `b${blankIndex}`,
        label: `Chỗ trống (${blankIndex})`,
        beforeText: cleanText(before, 240),
        afterText: cleanText(after, 240),
        acceptedAnswers: inlineAns ? [inlineAns] : [],
        displayAnswer: inlineAns,
      });
    });
  }

  if (blanks.length === 0) return null;

  const parsedAnswers =
    inlineExtractedAnswers.length >= blanks.length
      ? inlineExtractedAnswers
      : parseAnswerMapForBlanks(directives.answerText, blanks.length);

  blanks.forEach((b, idx) => {
    if (b.acceptedAnswers.length === 0) {
      const ans = parsedAnswers[idx] || '';
      if (ans) {
        const variants = ans
          .split('/')
          .map((v) => v.trim())
          .filter(Boolean);
        b.acceptedAnswers = variants;
        b.displayAnswer = ans;
      } else {
        b.acceptedAnswers = ['...'];
        b.displayAnswer = '...';
      }
    }
  });

  if (blanks.some((b) => b.displayAnswer === '...')) {
    warnings.push(
      `Câu ${order} (Điền từ): một số chỗ trống chưa có đáp án rõ ràng, giáo viên vui lòng kiểm tra lại.`
    );
  }

  const explicitWordBank = directives.wordBankText
    ? directives.wordBankText
        .split(/[;,|]+/)
        .map((w) => stripOuterQuotes(w))
        .filter(Boolean)
    : [];

  const isWordBank =
    block.explicitType === 'fill_wordbank' ||
    explicitWordBank.length > 0 ||
    (block.explicitType !== 'fill_free' && level === 1 && blanks.length >= 2);

  const type: QuestionType = isWordBank ? 'fill_wordbank' : 'fill_free';
  const wordBank = isWordBank
    ? Array.from(
        new Set([
          ...explicitWordBank,
          ...blanks.map((b) => b.displayAnswer).filter((d) => d && d !== '...'),
        ])
      )
    : undefined;

  const prompt = cleanText(
    promptCandidates.join(' ') ||
      (type === 'fill_wordbank'
        ? 'Hãy chọn các từ thích hợp trong khung từ gợi ý để điền vào chỗ trống (...):'
        : 'Hãy điền từ ngữ thích hợp nhất vào các chỗ trống (...) dưới đây:'),
    600
  );

  return {
    id: `${lessonId}-w-${order}`,
    lessonId,
    level,
    order,
    type,
    prompt,
    subtitle:
      type === 'fill_wordbank'
        ? 'Bấm chọn từ trong khung để điền vào từng ô trống'
        : 'Nhập từ thích hợp vào từng ô trống',
    points: block.explicitPoints ?? (type === 'fill_wordbank' ? 0.6 : 0.4),
    wordBank,
    blanks,
    hint:
      directives.hintText ||
      `Gợi ý: Đáp án các chỗ trống lần lượt là ${blanks
        .map((b, i) => `(${i + 1}) ${b.displayAnswer}`)
        .join(' · ')}.`,
    explanation:
      directives.explanationText ||
      `Đáp án đúng: ${blanks.map((b, i) => `(${i + 1}) ${b.displayAnswer}`).join('; ')}.`,
    isCustom: true,
  };
}

function parseChoiceBlock(
  block: RawQuestionBlock,
  lessonId: string,
  level: QuizLevel,
  order: number,
  directives: ReturnType<typeof extractAnswerDirective>,
  warnings: string[]
): Question | null {
  const expandedLines = directives.contentLines.flatMap(splitInlineOptions);
  const promptLines: string[] = [];
  const rawOptions: Array<{
    id: string;
    text: string;
    markedCorrect: boolean;
    boldMarked: boolean;
  }> = [];

  for (const line of expandedLines) {
    const opt = parseOptionLine(line);
    if (opt) {
      rawOptions.push(opt);
    } else if (rawOptions.length === 0) {
      promptLines.push(line.replace(/__MARK__/g, '').trim());
    } else {
      // Continuation of previous option text
      const last = rawOptions[rawOptions.length - 1];
      last.text = cleanText(`${last.text} ${line.replace(/__MARK__/g, '')}`, 300);
    }
  }

  if (rawOptions.length < 2) {
    return null;
  }

  const options: QuestionOption[] = rawOptions.map((o) => ({ id: o.id, text: o.text }));
  const validIds = new Set(options.map((o) => o.id));

  let correctOptionIds: string[] = [];

  // Priority 1: Explicit "Đáp án: A, C"
  if (directives.answerText) {
    const letters = directives.answerText
      .toUpperCase()
      .match(/\b[A-F]\b/g)
      ?.filter((id) => validIds.has(id));
    if (letters && letters.length > 0) {
      correctOptionIds = Array.from(new Set(letters));
    }
  }

  // Priority 2: Explicit marker (*, [x], (Đúng))
  if (correctOptionIds.length === 0) {
    correctOptionIds = rawOptions.filter((o) => o.markedCorrect).map((o) => o.id);
  }

  // Priority 3: Selective bold/underline formatting (only if fewer than all options are bolded)
  if (correctOptionIds.length === 0) {
    const boldOpts = rawOptions.filter((o) => o.boldMarked).map((o) => o.id);
    if (boldOpts.length > 0 && boldOpts.length < rawOptions.length) {
      correctOptionIds = boldOpts;
    }
  }

  const prompt = cleanText(promptLines.join(' '), 600);

  if (correctOptionIds.length === 0) {
    correctOptionIds = [options[0].id];
    warnings.push(
      `Câu ${order}: chưa nhận diện được đáp án đúng từ file Word, đã tạm chọn ${options[0].id} — giáo viên hãy kiểm tra lại.`
    );
  }

  const looksMulti =
    block.explicitType === 'multi_choice' ||
    correctOptionIds.length > 1 ||
    /chọn\s*(?:\d+|các|nhiều)\s*đáp\s*án|những\s+(?:ý|chất|vật|việc|phát\s*biểu)\s+nào/i.test(
      prompt
    );

  const type: QuestionType = looksMulti ? 'multi_choice' : 'single_choice';
  if (type === 'single_choice' && correctOptionIds.length > 1) {
    correctOptionIds = [correctOptionIds[0]];
  }

  return {
    id: `${lessonId}-w-${order}`,
    lessonId,
    level,
    order,
    type,
    prompt: prompt || `Câu hỏi trắc nghiệm số ${order}`,
    subtitle:
      type === 'multi_choice'
        ? `Chọn ${correctOptionIds.length} đáp án đúng`
        : 'Chọn 1 đáp án đúng nhất',
    points: block.explicitPoints ?? (type === 'multi_choice' ? 0.4 : 0.5),
    options,
    correctOptionIds,
    requiredSelectCount: type === 'multi_choice' ? correctOptionIds.length : undefined,
    hint:
      directives.hintText ||
      'Em hãy đọc thật kỹ câu hỏi và loại trừ từng phương án chưa chính xác nhé!',
    explanation:
      directives.explanationText ||
      `Đáp án đúng là ${correctOptionIds.join(', ')}.`,
    isCustom: true,
  };
}

function parseEssayBlock(
  block: RawQuestionBlock,
  lessonId: string,
  level: QuizLevel,
  order: number,
  directives: ReturnType<typeof extractAnswerDirective>,
  warnings: string[]
): Question {
  const lines = directives.contentLines.map((l) => l.replace(/__MARK__/g, '').trim()).filter(Boolean);
  const subParts: Array<{ label: string; prompt: string }> = [];
  const mainPromptLines: string[] = [];

  for (const line of lines) {
    const partMatch = line.match(/^(?:Ý\s*([a-d])|([a-d])\))\s*[:.]?\s+(.+)$/i);
    if (partMatch && lines.length >= 2) {
      const letter = (partMatch[1] || partMatch[2]).toLowerCase();
      subParts.push({
        label: `Ý ${letter}`,
        prompt: partMatch[3].trim(),
      });
    } else if (subParts.length === 0) {
      mainPromptLines.push(line);
    } else {
      subParts[subParts.length - 1].prompt = `${subParts[subParts.length - 1].prompt} ${line}`.trim();
    }
  }

  const prompt = cleanText(mainPromptLines.join(' ') || lines.join(' ') || `Câu hỏi tự luận số ${order}`, 600);
  const defaultSample =
    directives.sampleAnswerText ||
    directives.answerText ||
    directives.explanationText ||
    prompt;

  if (!directives.sampleAnswerText && !directives.answerText && !directives.explanationText) {
    warnings.push(
      `Câu ${order} (Tự luận): chưa có "Đáp án mẫu" trong file Word, đã tạo phần tự luận mặc định để giáo viên bổ sung thêm từ khóa nếu cần.`
    );
  }

  const parsedKeywordGroups = directives.keywordsText
    ? directives.keywordsText
        .split(/[;,]+/)
        .map((group) =>
          group
            .split('/')
            .map((syn) => syn.trim())
            .filter(Boolean)
        )
        .filter((g) => g.length > 0)
    : buildAutoKeywordGroups(defaultSample);

  const totalPts = block.explicitPoints ?? (subParts.length > 1 ? 1.0 : 0.5);

  const essayParts: EssayPart[] =
    subParts.length > 1
      ? subParts.map((sp, idx) => ({
          id: `p-${order}-${idx + 1}`,
          label: sp.label,
          prompt: sp.prompt,
          points: round2(totalPts / subParts.length),
          sampleAnswer: defaultSample,
          keywordGroups: parsedKeywordGroups,
        }))
      : [
          {
            id: `p-${order}-1`,
            label: 'Bài làm của em',
            prompt,
            points: totalPts,
            sampleAnswer: defaultSample,
            keywordGroups: parsedKeywordGroups,
          },
        ];

  return {
    id: `${lessonId}-w-${order}`,
    lessonId,
    level,
    order,
    type: 'essay',
    prompt,
    subtitle:
      essayParts.length > 1
        ? `Câu hỏi tự luận vận dụng (${totalPts} điểm · gồm ${essayParts.length} ý)`
        : 'Câu hỏi tự luận vận dụng thực tiễn',
    points: totalPts,
    essayParts,
    hint:
      directives.hintText ||
      'Em hãy vận dụng kiến thức đã học trong bài để giải thích rõ ràng, đủ ý nhé!',
    explanation: directives.explanationText || defaultSample,
    isCustom: true,
  };
}

/**
 * Normalizes question points so each level mirrors Lesson 1's Thông tư 27 breakdown
 * (Mức 1 = 3.5đ, Mức 2 = 3.5đ, Mức 3 = 3.0đ) when all 3 levels are populated,
 * unless the teacher specified explicit point tags on questions.
 */
export function normalizePackagePoints(
  questions: Question[],
  hasAllExplicitPoints: boolean
): Question[] {
  if (hasAllExplicitPoints || questions.length === 0) return questions;

  const cloned = questions.map((q) => ({ ...q }));

  for (const level of [1, 2, 3] as QuizLevel[]) {
    const group = cloned.filter((q) => q.level === level);
    if (group.length === 0) continue;

    const target = LEVEL_TARGETS[level];
    // Preserve relative weights (e.g., essay 1.0, fill_wordbank 0.6, single_choice 0.5, matching 0.4)
    const rawTotal = group.reduce((sum, q) => sum + (q.points > 0 ? q.points : 0.5), 0);
    if (rawTotal <= 0) continue;

    let runningSum = 0;
    group.forEach((q, idx) => {
      if (idx === group.length - 1) {
        q.points = Math.max(0.1, round2(target - runningSum));
      } else {
        const scaled = Math.max(0.1, Math.round(((q.points / rawTotal) * target) * 10) / 10);
        q.points = scaled;
        runningSum = round2(runningSum + scaled);
      }

      if (q.type === 'essay' && q.essayParts && q.essayParts.length > 0) {
        const partCount = q.essayParts.length;
        let partRunning = 0;
        q.essayParts = q.essayParts.map((part, pIdx) => {
          const pts =
            pIdx === partCount - 1
              ? Math.max(0.1, round2(q.points - partRunning))
              : Math.max(0.1, round2(q.points / partCount));
          partRunning = round2(partRunning + pts);
          return { ...part, points: pts };
        });
      }
    });
  }

  return cloned;
}

function assignFallbackLevels(blocks: RawQuestionBlock[]): QuizLevel[] {
  const total = blocks.length;
  if (total === 0) return [];

  const level1End = Math.max(1, Math.round(total * 0.35));
  const level2End = Math.max(level1End + 1, Math.round(total * 0.75));

  return blocks.map((b, idx) => {
    if (b.explicitLevel) return b.explicitLevel;
    if (total === 1) return 1;
    if (total === 2) return idx === 0 ? 1 : 2;
    if (idx < level1End) return 1;
    if (idx < level2End) return 2;
    return 3;
  });
}

export function summarizeParsedQuestions(
  questions: Question[],
  warnings: string[]
): WordImportSummary {
  const byLevel: Record<QuizLevel, { count: number; points: number }> = {
    1: { count: 0, points: 0 },
    2: { count: 0, points: 0 },
    3: { count: 0, points: 0 },
  };
  const byType: Partial<Record<QuestionType, number>> = {};

  for (const q of questions) {
    byLevel[q.level].count += 1;
    byLevel[q.level].points = round2(byLevel[q.level].points + q.points);
    byType[q.type] = (byType[q.type] ?? 0) + 1;
  }

  return {
    totalQuestions: questions.length,
    byLevel,
    byType,
    warnings,
  };
}

/**
 * Parses extracted Word text (plain text or output of htmlToStructuredWordText)
 * into 3 Lesson 1-style question packages (Mức 1, Mức 2, Mức 3) supporting all 6 question types.
 */
export function parseWordTextToLessonPackages(
  rawText: string,
  lessonId: string,
  startingOrder = 1
): WordParseResult {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim());

  const blocks: RawQuestionBlock[] = [];
  let activeLevelHeading: QuizLevel | null = null;
  let sawExplicitLevels = false;
  let currentBlock: RawQuestionBlock | null = null;

  for (const line of lines) {
    if (!line) continue;

    const headingLevel = detectLevelHeading(line.replace(/__MARK__/g, ''));
    if (headingLevel !== null) {
      activeLevelHeading = headingLevel;
      sawExplicitLevels = true;
      continue;
    }

    const qHeader = parseExplicitQuestionHeader(line.replace(/__MARK__/g, ''));
    if (qHeader) {
      if (currentBlock) blocks.push(currentBlock);
      currentBlock = {
        orderHint: qHeader.orderHint,
        explicitLevel: qHeader.explicitLevel ?? activeLevelHeading,
        explicitPoints: qHeader.explicitPoints,
        explicitType: qHeader.explicitType,
        lines: qHeader.rest ? [qHeader.rest] : [],
      };
      if (qHeader.explicitLevel) sawExplicitLevels = true;
      continue;
    }

    if (currentBlock) {
      currentBlock.lines.push(line);
    }
  }
  if (currentBlock) blocks.push(currentBlock);

  const warnings: string[] = [];
  const assignedLevels = sawExplicitLevels
    ? blocks.map((b) => b.explicitLevel ?? 1)
    : assignFallbackLevels(blocks);

  if (!sawExplicitLevels && blocks.length >= 3) {
    warnings.push(
      'File Word chưa ghi rõ tiêu đề Mức 1 / Mức 2 / Mức 3, hệ thống đã tự động chia đều thành 3 gói câu hỏi giống Bài 1.'
    );
  }

  const questions: Question[] = [];
  let orderCounter = startingOrder;

  blocks.forEach((block, idx) => {
    const level = assignedLevels[idx];
    const directives = extractAnswerDirective(block.lines);
    const joined = directives.contentLines.join('\n');

    let parsed: Question | null = null;

    if (
      block.explicitType === 'matching' ||
      /\b(?:nối|ghép)\b.*\b(?:cột|cặp)\b/i.test(joined) ||
      directives.contentLines.some((l) => l.includes(' | '))
    ) {
      parsed = parseMatchingBlock(block, lessonId, level, orderCounter, directives, warnings);
    }

    const hasMcqOptions =
      directives.contentLines
        .flatMap(splitInlineOptions)
        .filter((l) => parseOptionLine(l) !== null).length >= 2;

    if (
      !parsed &&
      !hasMcqOptions &&
      (block.explicitType === 'fill_wordbank' ||
        block.explicitType === 'fill_free' ||
        Boolean(directives.wordBankText) ||
        /\[[^\]\n]{1,60}\]|\(\s*(?:\.{2,}|_+|\d+)\s*\)|_{3,}|\.{4,}|…{2,}/.test(joined))
    ) {
      parsed = parseFillBlock(block, lessonId, level, orderCounter, directives, warnings);
    }

    if (!parsed && block.explicitType !== 'essay') {
      parsed = parseChoiceBlock(block, lessonId, level, orderCounter, directives, warnings);
    }

    if (!parsed) {
      parsed = parseEssayBlock(block, lessonId, level, orderCounter, directives, warnings);
    }

    if (parsed) {
      // If teacher didn't specify explicit level headings, keep essay questions in Level 3 when possible
      if (!sawExplicitLevels && parsed.type === 'essay' && blocks.length >= 3) {
        parsed.level = 3;
      }
      questions.push(parsed);
      orderCounter += 1;
    }
  });

  const hasAllExplicitPoints =
    blocks.length > 0 && blocks.every((b) => b.explicitPoints !== null);
  const normalized = normalizePackagePoints(questions, hasAllExplicitPoints);
  const summary = summarizeParsedQuestions(normalized, warnings);

  return { questions: normalized, summary };
}

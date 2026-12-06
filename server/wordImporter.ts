import crypto from 'node:crypto';
import mammoth from 'mammoth';
import { GoogleGenAI } from '@google/genai';
import {
  htmlToStructuredWordText,
  normalizePackagePoints,
  parseWordTextToLessonPackages,
  summarizeParsedQuestions,
  type WordImportSummary,
} from '../src/shared/wordQuestionParser.js';
import type { Lesson, Question, QuestionType, QuizLevel } from '../src/shared/types.js';

export interface WordPreviewResponse {
  questions: Question[];
  summary: WordImportSummary;
  usedAi: boolean;
  extractedPreviewText: string;
}

const ALLOWED_TYPES: QuestionType[] = [
  'single_choice',
  'multi_choice',
  'fill_wordbank',
  'fill_free',
  'matching',
  'essay',
];

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// CRC-32 for building a valid zero-dependency stored ZIP (.docx) template
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildStoredZip(entries: Array<{ name: string; data: Buffer }>): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const data = entry.data;
    const sum = crc32(data);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4); // version needed
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    localHeader.writeUInt16LE(0, 8); // compression: STORE
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(sum, 14);
    localHeader.writeUInt32LE(data.length, 18);
    localHeader.writeUInt32LE(data.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, data);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(0, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(sum, 16);
    centralHeader.writeUInt32LE(data.length, 20);
    centralHeader.writeUInt32LE(data.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + data.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDir, eocd]);
}

/**
 * Generates a valid Microsoft Word (.docx) template file showcasing all 6 question formats
 * across Mức 1, Mức 2, and Mức 3 just like Lesson 1.
 */
export function buildSampleWordTemplateDocx(lesson: Lesson): Buffer {
  const paragraphs = [
    `GÀ CON CHĂM CHỈ - NGÂN HÀNG CÂU HỎI CHUẨN BÀI 1`,
    `Bài ${lesson.number}: ${lesson.title}`,
    ``,
    `MỨC 1: NHẬN BIẾT (3,5 điểm)`,
    `Câu 1 (0,5đ): (Ví dụ Trắc nghiệm 1 đáp án) Hiện tượng chính được nhắc đến trong Bài ${lesson.number} là gì?`,
    `A. Phương án thứ nhất`,
    `B. Phương án đúng nhất`,
    `C. Phương án thứ ba`,
    `D. Phương án thứ tư`,
    `Đáp án: B`,
    `Gợi ý: Em hãy đọc lại mục ghi nhớ trong sách giáo khoa nhé!`,
    `Giải thích: Phương án B nêu đúng kiến thức trọng tâm của bài học.`,
    ``,
    `Câu 2 (0,6đ): (Ví dụ Điền từ có khung gợi ý) Hãy chọn từ thích hợp điền vào chỗ trống:`,
    `a) Kiến thức thứ nhất giúp chúng ta hiểu rõ (...) trong tự nhiên.`,
    `b) Khi thực hành cần chú ý (...) để đảm bảo (...).`,
    `Từ gợi ý: hiện tượng, an toàn, chính xác, không khí`,
    `Đáp án: (1) hiện tượng; (2) an toàn; (3) chính xác`,
    `Gợi ý: Xem lại khung từ gợi ý ở phía trên.`,
    `Giải thích: Đáp án đúng lần lượt là hiện tượng, an toàn, chính xác.`,
    ``,
    `Câu 3 (0,4đ): (Ví dụ Nối cột A - B) Hãy nối nội dung cột A với cột B tương ứng:`,
    `Cột A:`,
    `1. Khái niệm thứ nhất`,
    `2. Khái niệm thứ hai`,
    `3. Khái niệm thứ ba`,
    `Cột B:`,
    `A. Giải thích tương ứng số 2`,
    `B. Giải thích tương ứng số 1`,
    `C. Giải thích tương ứng số 3`,
    `Đáp án: 1-B, 2-A, 3-C`,
    `Gợi ý: Ghép từng khái niệm với ví dụ đặc trưng của nó.`,
    `Giải thích: 1-B, 2-A, 3-C.`,
    ``,
    `MỨC 2: THÔNG HIỂU (3,5 điểm)`,
    `Câu 4 (0,4đ): (Ví dụ Trắc nghiệm nhiều đáp án) Những phát biểu nào sau đây là đúng khi học Bài ${lesson.number}?`,
    `A. Phát biểu đúng thứ nhất`,
    `B. Phát biểu chưa chính xác`,
    `C. Phát biểu đúng thứ hai`,
    `D. Phát biểu đúng thứ ba`,
    `Đáp án: A, C, D`,
    `Gợi ý: Câu này có 3 đáp án đúng nhé!`,
    `Giải thích: A, C và D đều là những phát biểu chính xác.`,
    ``,
    `Câu 5 (0,4đ): (Ví dụ Điền từ tự do) Điền từ thích hợp vào chỗ trống:`,
    `a) Trong tự nhiên, sự vật luôn thay đổi theo (...).`,
    `b) Em cần thực hiện (...) để bảo vệ môi trường sống.`,
    `Đáp án: a) quy luật; b) tiết kiệm`,
    `Gợi ý: Nhớ lại hai từ khóa quan trọng trong bài học.`,
    `Giải thích: Đáp án lần lượt là quy luật và tiết kiệm.`,
    ``,
    `MỨC 3: VẬN DỤNG THỰC TIỄN (3,0 điểm)`,
    `Câu 6 (1,0đ): (Ví dụ Tự luận vận dụng) Giải thích tình huống thực tế liên quan đến Bài ${lesson.number}:`,
    `Ý a: Em hãy giải thích vì sao hiện tượng trên xảy ra trong đời sống hằng ngày?`,
    `Ý b: Em cần làm gì để vận dụng kiến thức này bảo vệ sức khỏe và môi trường?`,
    `Đáp án mẫu: Hiện tượng xảy ra do tính chất tự nhiên của sự vật. Em cần giữ gìn vệ sinh, tiết kiệm tài nguyên và tuyên truyền mọi người cùng thực hiện.`,
    `Từ khóa: tính chất/tự nhiên, giữ gìn/vệ sinh, tiết kiệm`,
    `Gợi ý: Em trả lời đủ 2 ý giải thích nguyên nhân và hành động cụ thể nhé!`,
    `Giải thích: Cần nêu được bản chất khoa học của hiện tượng và hành động thiết thực.`,
  ];

  const bodyXml = paragraphs
    .map(
      (p) =>
        `<w:p><w:r><w:t xml:space="preserve">${escapeXml(p)}</w:t></w:r></w:p>`
    )
    .join('');

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${bodyXml}
    <w:sectPr/>
  </w:body>
</w:document>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

  const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  return buildStoredZip([
    { name: '[Content_Types].xml', data: Buffer.from(contentTypesXml, 'utf8') },
    { name: '_rels/.rels', data: Buffer.from(relsXml, 'utf8') },
    { name: 'word/document.xml', data: Buffer.from(documentXml, 'utf8') },
  ]);
}

export async function extractTextFromUploadedWord(
  fileName: string,
  buffer: Buffer
): Promise<string> {
  const lower = fileName.toLowerCase();

  if (lower.endsWith('.docx')) {
    const htmlRes = await mammoth.convertToHtml({ buffer });
    const structured = htmlToStructuredWordText(htmlRes.value);
    if (structured.trim().length > 0) {
      return structured;
    }
    const rawRes = await mammoth.extractRawText({ buffer });
    return rawRes.value;
  }

  // Fallback for .txt / .md / Word HTML (.doc exported as HTML)
  const raw = buffer.toString('utf8');
  if (/<html|<body|<p|<tr/i.test(raw)) {
    return htmlToStructuredWordText(raw);
  }
  return raw;
}

/**
 * Validates and sanitizes an untrusted array of Question objects (e.g. from AI or client preview)
 * into strictly valid Question records for the target lesson.
 */
export function sanitizeImportedQuestions(
  rawQuestions: unknown[],
  lessonId: string,
  startingOrder = 1
): Question[] {
  const sanitized: Question[] = [];
  let orderCounter = startingOrder;

  for (const item of rawQuestions.slice(0, 60)) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as Record<string, unknown>;

    const levelNum = Number(raw.level);
    const level: QuizLevel = levelNum === 2 ? 2 : levelNum === 3 ? 3 : 1;
    const type = cleanStr(raw.type, 30) as QuestionType;
    if (!ALLOWED_TYPES.includes(type)) continue;

    const prompt = cleanStr(raw.prompt, 600);
    if (prompt.length < 3) continue;

    const pointsRaw = Number(raw.points);
    const points =
      Number.isFinite(pointsRaw) && pointsRaw > 0
        ? Math.min(5, Math.max(0.1, Math.round(pointsRaw * 100) / 100))
        : 0.5;

    const q: Question = {
      id: `q-word-${crypto.randomUUID().slice(0, 8)}`,
      lessonId,
      level,
      order: orderCounter,
      type,
      prompt,
      subtitle: cleanStr(raw.subtitle, 200) || undefined,
      points,
      hint:
        cleanStr(raw.hint, 400) ||
        'Em hãy đọc thật kỹ đề bài và nhớ lại kiến thức Khoa học lớp 4 nhé!',
      explanation:
        cleanStr(raw.explanation, 600) ||
        'Hãy ghi nhớ kiến thức khoa học quan trọng này nhé!',
      isCustom: true,
    };

    if (type === 'single_choice' || type === 'multi_choice') {
      const rawOpts = Array.isArray(raw.options) ? raw.options : [];
      const options = rawOpts
        .slice(0, 6)
        .map((opt, idx) => {
          const o = (opt ?? {}) as Record<string, unknown>;
          return {
            id: cleanStr(o.id, 4).toUpperCase() || String.fromCharCode(65 + idx),
            text: cleanStr(o.text, 300),
          };
        })
        .filter((o) => o.text.length > 0);

      if (options.length < 2) continue;

      const validIds = new Set(options.map((o) => o.id));
      const rawCorrect = Array.isArray(raw.correctOptionIds) ? raw.correctOptionIds : [];
      let correctOptionIds = rawCorrect
        .map((id) => cleanStr(id, 4).toUpperCase())
        .filter((id) => validIds.has(id));
      if (correctOptionIds.length === 0) correctOptionIds = [options[0].id];

      q.options = options;
      q.correctOptionIds = type === 'single_choice' ? [correctOptionIds[0]] : Array.from(new Set(correctOptionIds));
      if (type === 'multi_choice') {
        q.requiredSelectCount = q.correctOptionIds.length;
      }
      if (!q.subtitle) {
        q.subtitle =
          type === 'single_choice'
            ? 'Chọn 1 đáp án đúng nhất'
            : `Chọn ${q.correctOptionIds.length} đáp án đúng`;
      }
    } else if (type === 'fill_wordbank' || type === 'fill_free') {
      const rawBlanks = Array.isArray(raw.blanks) ? raw.blanks : [];
      const blanks = rawBlanks
        .slice(0, 10)
        .map((b, idx) => {
          const itemB = (b ?? {}) as Record<string, unknown>;
          const displayAnswer = cleanStr(itemB.displayAnswer, 120);
          const accepted = Array.isArray(itemB.acceptedAnswers)
            ? itemB.acceptedAnswers.map((a) => cleanStr(a, 120)).filter(Boolean)
            : [];
          const acceptedAnswers = accepted.length > 0 ? accepted : displayAnswer ? [displayAnswer] : [];
          return {
            id: cleanStr(itemB.id, 20) || `b${idx + 1}`,
            label: cleanStr(itemB.label, 40) || `Chỗ trống (${idx + 1})`,
            beforeText: cleanStr(itemB.beforeText, 240),
            afterText: cleanStr(itemB.afterText, 240),
            acceptedAnswers,
            displayAnswer: displayAnswer || acceptedAnswers[0] || '',
          };
        })
        .filter((b) => b.acceptedAnswers.length > 0);

      if (blanks.length === 0) continue;
      q.blanks = blanks;
      if (type === 'fill_wordbank') {
        const bank = Array.isArray(raw.wordBank)
          ? raw.wordBank.map((w) => cleanStr(w, 80)).filter(Boolean)
          : [];
        q.wordBank =
          bank.length > 0
            ? Array.from(new Set([...bank, ...blanks.map((b) => b.displayAnswer)]))
            : blanks.map((b) => b.displayAnswer);
      }
    } else if (type === 'matching') {
      const rawLeft = Array.isArray(raw.matchingLeft) ? raw.matchingLeft : [];
      const rawRight = Array.isArray(raw.matchingRight) ? raw.matchingRight : [];
      const matchingLeft = rawLeft
        .slice(0, 6)
        .map((m, idx) => {
          const itemM = (m ?? {}) as Record<string, unknown>;
          return {
            id: cleanStr(itemM.id, 8) || String(idx + 1),
            text: cleanStr(itemM.text, 220),
          };
        })
        .filter((m) => m.text.length > 0);
      const matchingRight = rawRight
        .slice(0, 6)
        .map((m, idx) => {
          const itemM = (m ?? {}) as Record<string, unknown>;
          return {
            id: cleanStr(itemM.id, 8).toUpperCase() || String.fromCharCode(65 + idx),
            text: cleanStr(itemM.text, 220),
          };
        })
        .filter((m) => m.text.length > 0);

      if (matchingLeft.length < 2 || matchingRight.length < 2) continue;

      const rightIds = new Set(matchingRight.map((r) => r.id));
      const rawMatches =
        raw.correctMatches && typeof raw.correctMatches === 'object'
          ? (raw.correctMatches as Record<string, unknown>)
          : {};
      const correctMatches: Record<string, string[]> = {};

      matchingLeft.forEach((l, idx) => {
        const entry = rawMatches[l.id];
        const valid = Array.isArray(entry)
          ? entry.map((v) => cleanStr(v, 8).toUpperCase()).filter((v) => rightIds.has(v))
          : [];
        correctMatches[l.id] = valid.length > 0 ? valid : [(matchingRight[idx] ?? matchingRight[0]).id];
      });

      q.matchingLeft = matchingLeft;
      q.matchingRight = matchingRight;
      q.correctMatches = correctMatches;
    } else if (type === 'essay') {
      const rawParts = Array.isArray(raw.essayParts) ? raw.essayParts : [];
      const essayParts = rawParts
        .slice(0, 4)
        .map((p, idx) => {
          const itemP = (p ?? {}) as Record<string, unknown>;
          const sampleAnswer = cleanStr(itemP.sampleAnswer, 800) || prompt;
          const rawGroups = Array.isArray(itemP.keywordGroups) ? itemP.keywordGroups : [];
          const keywordGroups = rawGroups
            .map((g) =>
              Array.isArray(g) ? g.map((k) => cleanStr(k, 80)).filter(Boolean) : []
            )
            .filter((g) => g.length > 0);

          return {
            id: cleanStr(itemP.id, 20) || `p-${orderCounter}-${idx + 1}`,
            label: cleanStr(itemP.label, 40) || `Ý ${idx + 1}`,
            prompt: cleanStr(itemP.prompt, 500) || prompt,
            points: Math.max(0.1, Math.min(5, Number(itemP.points) || points)),
            sampleAnswer,
            keywordGroups:
              keywordGroups.length > 0
                ? keywordGroups
                : [[sampleAnswer.split(/\s+/).slice(0, 3).join(' ')]],
          };
        });

      if (essayParts.length === 0) continue;
      q.essayParts = essayParts;
    }

    sanitized.push(q);
    orderCounter += 1;
  }

  return sanitized;
}

async function tryConvertWithGemini(
  extractedText: string,
  lesson: Lesson
): Promise<Question[] | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const systemPrompt = `Bạn là trợ lý chuyên môn Khoa học lớp 4 theo Thông tư 27.
Nhiệm vụ: Chuyển đổi nội dung câu hỏi từ file Word thành danh sách các gói câu hỏi chuẩn giống Bài 1.
Cấu trúc Bài 1 gồm 3 cấp độ (level 1 = Nhận biết 3.5đ, level 2 = Thông hiểu 3.5đ, level 3 = Vận dụng thực tiễn 3.0đ) với 6 dạng câu hỏi:
- "single_choice": options [{id:"A", text:"..."}, ...], correctOptionIds ["B"]
- "multi_choice": options [...], correctOptionIds ["A","C"], requiredSelectCount
- "fill_wordbank": wordBank ["..."], blanks [{id:"b1", label:"...", beforeText:"...", afterText:"...", acceptedAnswers:["..."], displayAnswer:"..."}]
- "fill_free": blanks [{id:"f1", label:"...", beforeText:"...", afterText:"...", acceptedAnswers:["..."], displayAnswer:"..."}]
- "matching": matchingLeft [{id:"1", text:"1. ..."}], matchingRight [{id:"A", text:"A. ..."}], correctMatches {"1":["B"]}
- "essay": essayParts [{id:"p1", label:"...", prompt:"...", points:0.5, sampleAnswer:"...", keywordGroups:[["từ khóa"]]}]
Mỗi câu phải có: level (1|2|3), type, prompt, subtitle, points, hint, explanation.
CHỈ TRẢ VỀ JSON HỢP LỆ dạng {"questions": [...]}. Giữ nguyên trung thực nội dung câu hỏi trong tài liệu gốc.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `${systemPrompt}\n\nBài học đích: Bài ${lesson.number} - ${lesson.title}\n\nNội dung file Word:\n${extractedText.slice(0, 24000)}`,
            },
          ],
        },
      ],
      config: {
        responseMimeType: 'application/json',
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) return null;
    const parsed = JSON.parse(rawText) as { questions?: unknown[] };
    if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) return null;

    const sanitized = sanitizeImportedQuestions(parsed.questions, lesson.id, 1);
    return sanitized.length > 0 ? normalizePackagePoints(sanitized, false) : null;
  } catch {
    return null;
  }
}

export async function convertUploadedWordToLessonPackages(
  fileName: string,
  buffer: Buffer,
  lesson: Lesson
): Promise<WordPreviewResponse> {
  const extractedText = await extractTextFromUploadedWord(fileName, buffer);

  if (!extractedText.trim()) {
    throw new Error('Không đọc được nội dung văn bản từ file Word đã tải lên.');
  }

  // Prefer AI conversion when GEMINI_API_KEY is configured, otherwise deterministic parser
  const aiQuestions = await tryConvertWithGemini(extractedText, lesson);
  if (aiQuestions && aiQuestions.length > 0) {
    return {
      questions: aiQuestions,
      summary: summarizeParsedQuestions(aiQuestions, []),
      usedAi: true,
      extractedPreviewText: extractedText.slice(0, 1500),
    };
  }

  const parsed = parseWordTextToLessonPackages(extractedText, lesson.id, 1);
  if (parsed.questions.length === 0) {
    throw new Error(
      'Chưa nhận diện được câu hỏi nào trong file. Thầy/cô hãy đánh số dạng "Câu 1: ..." hoặc tải File Word mẫu để xem cấu trúc chuẩn nhé!'
    );
  }

  return {
    questions: parsed.questions,
    summary: parsed.summary,
    usedAi: false,
    extractedPreviewText: extractedText.slice(0, 1500),
  };
}

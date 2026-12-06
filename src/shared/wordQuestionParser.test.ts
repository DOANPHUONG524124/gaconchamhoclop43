import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_LESSONS } from './curriculum.js';
import { evaluateQuestionAnswer } from './grading.js';
import {
  htmlToStructuredWordText,
  parseWordTextToLessonPackages,
} from './wordQuestionParser.js';
import {
  buildSampleWordTemplateDocx,
  convertUploadedWordToLessonPackages,
  sanitizeImportedQuestions,
} from '../../server/wordImporter.js';

test('parseWordTextToLessonPackages parses all 6 Lesson 1 question types across 3 levels', () => {
  const sampleText = `
MỨC 1: NHẬN BIẾT
Câu 1: Ở điều kiện thường, không khí có tính chất nào?
A. Có màu xanh đậm
B. Trong suốt, không màu, không mùi, không vị
C. Có vị ngọt
D. Có hình dạng cố định
Đáp án: B
Gợi ý: Hít thở thật sâu và quan sát xung quanh.
Giải thích: Không khí sạch trong suốt, không màu, không mùi, không vị.

Câu 2: Chọn từ thích hợp điền vào chỗ trống:
a) Không khí có ở (...) quanh ta.
b) Không khí có thể bị (...) lại hoặc (...).
Từ gợi ý: khắp mọi nơi, nén, giãn ra, đông đặc
Đáp án: (1) khắp mọi nơi; (2) nén; (3) giãn ra

Câu 3: Nối cột A với cột B cho đúng:
Cột A:
1. Khí ô-xi
2. Khí ni-tơ
Cột B:
A. Chiếm phần lớn không khí
B. Duy trì sự hô hấp và sự cháy
Đáp án: 1-B, 2-A

MỨC 2: THÔNG HIỂU
Câu 4: Những hoạt động nào cần đến không khí?
A. Hô hấp của con người
B. Thắp sáng bếp lửa
C. Đóng kín lọ chân không
D. Bơm căng lốp xe đạp
Đáp án: A, B, D

Câu 5: Điền từ còn thiếu vào chỗ trống:
a) Thiếu khí ô-xi, con người không thể (...).
b) Không khí chuyển động tạo thành (...).
Đáp án: a) sống; b) gió

MỨC 3: VẬN DỤNG THỰC TIỄN
Câu 6: Giải thích hiện tượng đời sống:
Ý a: Vì sao khi thổi bóng bay, quả bóng lại phồng lên?
Ý b: Vì sao cần trồng nhiều cây xanh xung quanh trường học?
Đáp án mẫu: Không khí chiếm chỗ bên trong làm bóng phồng lên. Cây xanh quang hợp tạo khí ô-xi giúp không khí trong lành.
Từ khóa: chiếm chỗ/phồng, ô-xi/trong lành
`;

  const res = parseWordTextToLessonPackages(sampleText, 'lesson-04');
  assert.equal(res.questions.length, 6);

  assert.equal(res.questions[0].type, 'single_choice');
  assert.equal(res.questions[0].level, 1);
  assert.deepEqual(res.questions[0].correctOptionIds, ['B']);

  assert.equal(res.questions[1].type, 'fill_wordbank');
  assert.equal(res.questions[1].level, 1);
  assert.equal(res.questions[1].blanks?.length, 3);
  assert.equal(res.questions[1].wordBank?.length, 4);

  assert.equal(res.questions[2].type, 'matching');
  assert.equal(res.questions[2].level, 1);
  assert.deepEqual(res.questions[2].correctMatches, { '1': ['B'], '2': ['A'] });

  assert.equal(res.questions[3].type, 'multi_choice');
  assert.equal(res.questions[3].level, 2);
  assert.deepEqual(res.questions[3].correctOptionIds, ['A', 'B', 'D']);

  assert.equal(res.questions[4].type, 'fill_free');
  assert.equal(res.questions[4].level, 2);
  assert.equal(res.questions[4].blanks?.[0].displayAnswer, 'sống');

  assert.equal(res.questions[5].type, 'essay');
  assert.equal(res.questions[5].level, 3);
  assert.equal(res.questions[5].essayParts?.length, 2);

  // Verify Thông tư 27 level totals (3.5 - 3.5 - 3.0)
  assert.equal(res.summary.byLevel[1].points, 3.5);
  assert.equal(res.summary.byLevel[2].points, 3.5);
  assert.equal(res.summary.byLevel[3].points, 3.0);
});

test('parseWordTextToLessonPackages auto-splits flat questions into 3 Lesson 1 packages', () => {
  const flatText = `
Câu 1: Câu hỏi thứ nhất?
A. Sai
B. Đúng
Đáp án: B

Câu 2: Câu hỏi thứ hai?
*A. Đúng
B. Sai

Câu 3: Câu hỏi thứ ba?
A. Sai
B. Sai
C. Đúng (Đúng)

Câu 4: Em hãy giải thích vì sao cần bảo vệ nguồn nước sạch?
Đáp án mẫu: Nước sạch rất quý giá, giúp bảo vệ sức khỏe con người và sinh vật.
`;

  const res = parseWordTextToLessonPackages(flatText, 'lesson-03');
  assert.equal(res.questions.length, 4);
  assert.equal(res.questions[0].level, 1);
  assert.equal(res.questions[1].level, 2);
  assert.equal(res.questions[2].level, 2);
  assert.equal(res.questions[3].level, 3);
  assert.equal(res.questions[3].type, 'essay');
  assert.equal(res.summary.warnings.length > 0, true);
});

test('htmlToStructuredWordText preserves table pairs and selective bold answer highlights', () => {
  const html = `
    <p>MỨC 1: NHẬN BIẾT</p>
    <p>Câu 1: Đâu là chất lỏng?</p>
    <p>A. Đá viên</p>
    <p><strong>B. Nước lọc</strong></p>
    <p>C. Hơi nước</p>
    <p>D. Sắt thép</p>
    <p>Câu 2: Nối cột A với cột B:</p>
    <table>
      <tr><td>Cột A</td><td>Cột B</td></tr>
      <tr><td>1. Muối ăn</td><td>A. Không tan</td></tr>
      <tr><td>2. Cát vàng</td><td>B. Tan trong nước</td></tr>
    </table>
    <p>Đáp án: 1-B, 2-A</p>
  `;

  const structured = htmlToStructuredWordText(html);
  const res = parseWordTextToLessonPackages(structured, 'lesson-02');
  assert.equal(res.questions.length, 2);
  assert.deepEqual(res.questions[0].correctOptionIds, ['B']);
  assert.equal(res.questions[1].type, 'matching');
  assert.deepEqual(res.questions[1].correctMatches, { '1': ['B'], '2': ['A'] });
});

test('Generated .docx sample template round-trips cleanly through mammoth and grading engine', async () => {
  const lesson2 = INITIAL_LESSONS[1];
  const docxBuffer = buildSampleWordTemplateDocx(lesson2);
  const preview = await convertUploadedWordToLessonPackages(
    'mau-bai-02.docx',
    docxBuffer,
    lesson2
  );

  assert.equal(preview.questions.length, 6);
  assert.equal(preview.summary.byLevel[1].count, 3);
  assert.equal(preview.summary.byLevel[2].count, 2);
  assert.equal(preview.summary.byLevel[3].count, 1);
  assert.equal(preview.summary.byLevel[1].points, 3.5);
  assert.equal(preview.summary.byLevel[2].points, 3.5);
  assert.equal(preview.summary.byLevel[3].points, 3.0);

  // Verify converted questions grade accurately via evaluateQuestionAnswer
  const q1 = preview.questions[0];
  assert.equal(
    evaluateQuestionAnswer(q1, { type: 'single_choice', selectedOptionId: 'B' }).isCorrect,
    true
  );

  const q4 = preview.questions[3];
  assert.equal(
    evaluateQuestionAnswer(q4, { type: 'multi_choice', selectedOptionIds: ['A', 'C', 'D'] })
      .isCorrect,
    true
  );
});

test('sanitizeImportedQuestions enforces valid Question schema and ignores malformed entries', () => {
  const cleaned = sanitizeImportedQuestions(
    [
      null,
      { type: 'invalid_type', prompt: 'abc' },
      {
        level: 2,
        type: 'single_choice',
        prompt: 'Nước sôi ở nhiệt độ nào?',
        points: 0.5,
        options: [
          { id: 'A', text: '0 độ C' },
          { id: 'B', text: '100 độ C' },
        ],
        correctOptionIds: ['B'],
      },
    ],
    'lesson-02',
    5
  );

  assert.equal(cleaned.length, 1);
  assert.equal(cleaned[0].lessonId, 'lesson-02');
  assert.equal(cleaned[0].order, 5);
  assert.equal(cleaned[0].level, 2);
  assert.deepEqual(cleaned[0].correctOptionIds, ['B']);
});

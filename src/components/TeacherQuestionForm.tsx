import { useState, type FormEvent } from 'react';
import { CheckCircle2, Plus, PlusCircle, Trash2 } from 'lucide-react';
import type { LessonSummary, QuestionType, QuizLevel } from '../shared/types';

interface TeacherQuestionFormProps {
  lesson: LessonSummary;
  onSubmitQuestion: (payload: Record<string, unknown>) => Promise<void>;
}

export function TeacherQuestionForm({
  lesson,
  onSubmitQuestion,
}: TeacherQuestionFormProps) {
  const [level, setLevel] = useState<QuizLevel>(1);
  const [type, setType] = useState<QuestionType>('single_choice');
  const [prompt, setPrompt] = useState('');
  const [points, setPoints] = useState('0.5');
  const [hint, setHint] = useState('');
  const [explanation, setExplanation] = useState('');

  // Choice options
  const [options, setOptions] = useState([
    { id: 'A', text: '' },
    { id: 'B', text: '' },
    { id: 'C', text: '' },
    { id: 'D', text: '' },
  ]);
  const [correctOptionIds, setCorrectOptionIds] = useState<string[]>(['A']);

  // Fill blank
  const [blankBefore, setBlankBefore] = useState('');
  const [blankAnswer, setBlankAnswer] = useState('');
  const [blankAfter, setBlankAfter] = useState('');

  // Matching
  const [matchPairs, setMatchPairs] = useState([
    { leftText: '', rightText: '' },
    { leftText: '', rightText: '' },
    { leftText: '', rightText: '' },
  ]);

  // Essay
  const [sampleAnswer, setSampleAnswer] = useState('');
  const [keywords, setKeywords] = useState('');

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  function toggleCorrectOption(id: string) {
    if (type === 'single_choice') {
      setCorrectOptionIds([id]);
    } else {
      setCorrectOptionIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSaving(true);

    try {
      const payload: Record<string, unknown> = {
        level,
        type,
        prompt: prompt.trim(),
        points: Number(points) || 0.5,
        hint: hint.trim(),
        explanation: explanation.trim(),
      };

      if (type === 'single_choice' || type === 'multi_choice') {
        payload.options = options.filter((o) => o.text.trim().length > 0);
        payload.correctOptionIds = correctOptionIds;
        payload.subtitle =
          type === 'single_choice'
            ? 'Chọn 1 đáp án đúng nhất'
            : `Chọn ${correctOptionIds.length} đáp án đúng`;
      } else if (type === 'fill_free' || type === 'fill_wordbank') {
        payload.blanks = [
          {
            label: 'Chỗ trống 1',
            beforeText: blankBefore.trim(),
            afterText: blankAfter.trim(),
            displayAnswer: blankAnswer.trim(),
            acceptedAnswers: [blankAnswer.trim()],
          },
        ];
        if (type === 'fill_wordbank') {
          payload.wordBank = [blankAnswer.trim()];
        }
      } else if (type === 'matching') {
        payload.pairs = matchPairs.filter((p) => p.leftText.trim() && p.rightText.trim());
      } else if (type === 'essay') {
        payload.sampleAnswer = sampleAnswer.trim();
        payload.keywords = keywords.trim();
      }

      await onSubmitQuestion(payload);

      // Reset form cleanly
      setPrompt('');
      setHint('');
      setExplanation('');
      setOptions([
        { id: 'A', text: '' },
        { id: 'B', text: '' },
        { id: 'C', text: '' },
        { id: 'D', text: '' },
      ]);
      setCorrectOptionIds(['A']);
      setBlankBefore('');
      setBlankAnswer('');
      setBlankAfter('');
      setMatchPairs([
        { leftText: '', rightText: '' },
        { leftText: '', rightText: '' },
        { leftText: '', rightText: '' },
      ]);
      setSampleAnswer('');
      setKeywords('');
      setSuccessMsg(`Đã thêm câu hỏi mới vào Bài ${lesson.number} · Mức ${level}!`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể thêm câu hỏi.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="clay-surface-sky rounded-3xl p-6 space-y-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-extrabold text-[#0F172A] flex items-center gap-2">
            <PlusCircle className="w-6 h-6 text-[#0284C7]" />
            <span>Thêm câu hỏi mới · Bài {lesson.number}</span>
          </h3>
          <p className="text-sm font-semibold text-[#475569]">
            Câu hỏi sau khi lưu sẽ xuất hiện ngay trong khu vực ôn luyện của học sinh.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div role="alert" className="p-3.5 rounded-2xl bg-[#FFF1F2] border-2 border-[#FDA4AF] text-[#9F1239] text-sm font-extrabold">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div role="status" className="p-3.5 rounded-2xl bg-[#ECFDF5] border-2 border-[#86EFAC] text-[#065F46] text-sm font-extrabold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="q-level" className="block text-sm font-extrabold text-[#1E293B] mb-1">
            Cấp độ chinh phục
          </label>
          <select
            id="q-level"
            value={level}
            onChange={(e) => setLevel(Number(e.target.value) as QuizLevel)}
            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#BAE6FD] bg-white text-base font-bold text-[#0F172A]"
          >
            <option value={1}>Mức 1: Nhận biết</option>
            <option value={2}>Mức 2: Thông hiểu</option>
            <option value={3}>Mức 3: Vận dụng thực tiễn</option>
          </select>
        </div>

        <div>
          <label htmlFor="q-type" className="block text-sm font-extrabold text-[#1E293B] mb-1">
            Dạng câu hỏi
          </label>
          <select
            id="q-type"
            value={type}
            onChange={(e) => {
              const next = e.target.value as QuestionType;
              setType(next);
              if (next === 'single_choice') setCorrectOptionIds(['A']);
              if (next === 'multi_choice') setCorrectOptionIds(['A', 'B']);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#BAE6FD] bg-white text-base font-bold text-[#0F172A]"
          >
            <option value="single_choice">Trắc nghiệm 1 đáp án</option>
            <option value="multi_choice">Trắc nghiệm nhiều đáp án</option>
            <option value="fill_free">Điền từ vào chỗ trống</option>
            <option value="matching">Nối cột A – B</option>
            <option value="essay">Tự luận vận dụng</option>
          </select>
        </div>

        <div>
          <label htmlFor="q-points" className="block text-sm font-extrabold text-[#1E293B] mb-1">
            Thang điểm câu hỏi
          </label>
          <input
            id="q-points"
            type="number"
            step="0.1"
            min="0.1"
            max="5"
            value={points}
            onChange={(e) => setPoints(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#BAE6FD] bg-white text-base font-bold text-[#0F172A] font-mono-num"
          />
        </div>
      </div>

      <div>
        <label htmlFor="q-prompt" className="block text-sm font-extrabold text-[#1E293B] mb-1">
          Nội dung câu hỏi
        </label>
        <textarea
          id="q-prompt"
          rows={2}
          required
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Nhập đề bài rõ ràng, phù hợp với học sinh lớp 4..."
          className="w-full px-4 py-3 rounded-xl border-2 border-[#BAE6FD] bg-white text-base font-bold text-[#0F172A] placeholder:text-[#94A3B8]"
        />
      </div>

      {/* Choice options */}
      {(type === 'single_choice' || type === 'multi_choice') && (
        <div className="space-y-2.5">
          <p className="text-sm font-extrabold text-[#1E293B]">
            Các phương án trả lời (Đánh dấu ô đáp án đúng):
          </p>
          {options.map((opt, idx) => {
            const checked = correctOptionIds.includes(opt.id);
            return (
              <div key={opt.id} className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => toggleCorrectOption(opt.id)}
                  aria-label={`Đặt đáp án ${opt.id} là đáp án đúng`}
                  className={`w-10 h-10 rounded-xl border-2 font-display text-lg font-extrabold shrink-0 transition-colors ${
                    checked
                      ? 'bg-[#10B981] text-white border-[#047857]'
                      : 'bg-white text-[#475569] border-[#CBD5E1]'
                  }`}
                >
                  {opt.id}
                </button>
                <input
                  type="text"
                  required={idx < 2}
                  value={opt.text}
                  onChange={(e) =>
                    setOptions((prev) =>
                      prev.map((item) =>
                        item.id === opt.id ? { ...item, text: e.target.value } : item
                      )
                    )
                  }
                  placeholder={`Nội dung đáp án ${opt.id}`}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border-2 border-[#BAE6FD] bg-white text-base font-semibold text-[#0F172A]"
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Fill blank */}
      {(type === 'fill_free' || type === 'fill_wordbank') && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="q-blank-before" className="block text-sm font-extrabold text-[#1E293B] mb-1">
              Vế trước chỗ trống
            </label>
            <input
              id="q-blank-before"
              type="text"
              value={blankBefore}
              onChange={(e) => setBlankBefore(e.target.value)}
              placeholder="Ví dụ: Nước chảy từ"
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#BAE6FD] bg-white text-base font-semibold"
            />
          </div>
          <div>
            <label htmlFor="q-blank-answer" className="block text-sm font-extrabold text-[#059669] mb-1">
              Từ cần điền (Đáp án đúng)
            </label>
            <input
              id="q-blank-answer"
              type="text"
              required
              value={blankAnswer}
              onChange={(e) => setBlankAnswer(e.target.value)}
              placeholder="Ví dụ: cao xuống thấp"
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#86EFAC] bg-white text-base font-bold"
            />
          </div>
          <div>
            <label htmlFor="q-blank-after" className="block text-sm font-extrabold text-[#1E293B] mb-1">
              Vế sau chỗ trống
            </label>
            <input
              id="q-blank-after"
              type="text"
              value={blankAfter}
              onChange={(e) => setBlankAfter(e.target.value)}
              placeholder="Ví dụ: và lan ra mọi phía."
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#BAE6FD] bg-white text-base font-semibold"
            />
          </div>
        </div>
      )}

      {/* Matching */}
      {type === 'matching' && (
        <div className="space-y-2.5">
          <p className="text-sm font-extrabold text-[#1E293B]">Các cặp nối đúng (Cột A – Cột B):</p>
          {matchPairs.map((pair, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-11 gap-2 items-center">
              <input
                type="text"
                required={idx < 2}
                value={pair.leftText}
                onChange={(e) =>
                  setMatchPairs((prev) =>
                    prev.map((p, i) => (i === idx ? { ...p, leftText: e.target.value } : p))
                  )
                }
                placeholder={`Cột A · Mục ${idx + 1}`}
                className="sm:col-span-5 px-3.5 py-2.5 rounded-xl border-2 border-[#BAE6FD] bg-white text-base font-semibold"
              />
              <input
                type="text"
                required={idx < 2}
                value={pair.rightText}
                onChange={(e) =>
                  setMatchPairs((prev) =>
                    prev.map((p, i) => (i === idx ? { ...p, rightText: e.target.value } : p))
                  )
                }
                placeholder={`Cột B · Đáp án khớp ${idx + 1}`}
                className="sm:col-span-5 px-3.5 py-2.5 rounded-xl border-2 border-[#86EFAC] bg-white text-base font-semibold"
              />
              {matchPairs.length > 2 && (
                <button
                  type="button"
                  aria-label={`Xóa cặp nối ${idx + 1}`}
                  onClick={() => setMatchPairs((prev) => prev.filter((_, i) => i !== idx))}
                  className="sm:col-span-1 p-2.5 rounded-xl bg-white border-2 border-[#FDA4AF] text-[#E11D48] flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
          {matchPairs.length < 6 && (
            <button
              type="button"
              onClick={() => setMatchPairs((prev) => [...prev, { leftText: '', rightText: '' }])}
              className="text-sm font-extrabold text-[#0284C7] inline-flex items-center gap-1 hover:underline"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm cặp nối</span>
            </button>
          )}
        </div>
      )}

      {/* Essay */}
      {type === 'essay' && (
        <div className="space-y-3">
          <div>
            <label htmlFor="q-essay-sample" className="block text-sm font-extrabold text-[#1E293B] mb-1">
              Đáp án gợi ý chuẩn
            </label>
            <textarea
              id="q-essay-sample"
              rows={3}
              required
              value={sampleAnswer}
              onChange={(e) => setSampleAnswer(e.target.value)}
              placeholder="Nhập hướng dẫn chấm và đáp án mẫu cho câu tự luận..."
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#BAE6FD] bg-white text-base font-semibold"
            />
          </div>
          <div>
            <label htmlFor="q-essay-keywords" className="block text-sm font-extrabold text-[#1E293B] mb-1">
              Từ khóa chấm tự động (phân cách bởi dấu phẩy)
            </label>
            <input
              id="q-essay-keywords"
              type="text"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="Ví dụ: không thấm nước, tiết kiệm, cao xuống thấp"
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#BAE6FD] bg-white text-base font-semibold"
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="q-hint" className="block text-sm font-extrabold text-[#1E293B] mb-1">
            Gợi ý cơ bản (hiện khi học sinh sai lần 1)
          </label>
          <input
            id="q-hint"
            type="text"
            value={hint}
            onChange={(e) => setHint(e.target.value)}
            placeholder="Ví dụ: Em nhớ lại tính chất trong suốt của nước nhé!"
            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#BAE6FD] bg-white text-base font-semibold"
          />
        </div>
        <div>
          <label htmlFor="q-explanation" className="block text-sm font-extrabold text-[#1E293B] mb-1">
            Giải thích chi tiết sau khi trả lời
          </label>
          <input
            id="q-explanation"
            type="text"
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Giải thích ngắn gọn dễ hiểu cho học sinh lớp 4..."
            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#BAE6FD] bg-white text-base font-semibold"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="btn-3d btn-3d-sky px-6 py-3 rounded-2xl text-base font-extrabold inline-flex items-center gap-2 disabled:opacity-60"
        >
          <PlusCircle className="w-5 h-5" />
          <span>{saving ? 'Đang lưu câu hỏi...' : 'Lưu câu hỏi vào bài học'}</span>
        </button>
      </div>
    </form>
  );
}

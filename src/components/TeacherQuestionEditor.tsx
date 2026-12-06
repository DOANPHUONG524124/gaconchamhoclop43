import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import type { EssayPart, FillBlankItem, Question, QuizLevel } from '../shared/types';

interface TeacherQuestionEditorProps {
  question: Question;
  onSave: (updated: Question) => Promise<void>;
  onClose: () => void;
}

const TYPE_LABELS: Record<Question['type'], string> = {
  single_choice: 'Trắc nghiệm 1 đáp án',
  multi_choice: 'Trắc nghiệm nhiều đáp án',
  fill_wordbank: 'Điền từ (có khung gợi ý)',
  fill_free: 'Điền từ tự do',
  matching: 'Nối cột A – B',
  essay: 'Tự luận vận dụng',
};

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl border-2 border-[#BAE6FD] bg-white text-base font-semibold text-[#0F172A]';
const labelCls = 'block text-sm font-extrabold text-[#1E293B] mb-1';

function splitList(text: string, separator: string): string[] {
  return text
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function TeacherQuestionEditor({
  question,
  onSave,
  onClose,
}: TeacherQuestionEditorProps) {
  const [draft, setDraft] = useState<Question>(() => structuredClone(question));
  const [pointsText, setPointsText] = useState(String(question.points));

  // Các ô nhập dạng văn bản, chuyển về danh sách khi lưu
  const [acceptedText, setAcceptedText] = useState<string[]>(() =>
    (question.blanks ?? []).map((b) => b.acceptedAnswers.join('; '))
  );
  const [wordBankText, setWordBankText] = useState(() => (question.wordBank ?? []).join('; '));
  const [keywordText, setKeywordText] = useState<string[]>(() =>
    (question.essayParts ?? []).map((part) =>
      part.keywordGroups.map((group) => group.join(', ')).join('\n')
    )
  );

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function patch(changes: Partial<Question>) {
    setDraft((prev) => ({ ...prev, ...changes }));
  }

  // ---------- Trắc nghiệm ----------
  const options = draft.options ?? [];
  const correctIds = draft.correctOptionIds ?? [];

  function toggleCorrect(id: string) {
    if (draft.type === 'single_choice') {
      patch({ correctOptionIds: [id] });
    } else {
      patch({
        correctOptionIds: correctIds.includes(id)
          ? correctIds.filter((c) => c !== id)
          : [...correctIds, id],
      });
    }
  }

  function addOption() {
    if (options.length >= 6) return;
    const used = new Set(options.map((o) => o.id));
    const nextId = 'ABCDEF'.split('').find((letter) => !used.has(letter));
    if (!nextId) return;
    patch({ options: [...options, { id: nextId, text: '' }] });
  }

  function removeOption(id: string) {
    if (options.length <= 2) return;
    patch({
      options: options.filter((o) => o.id !== id),
      correctOptionIds: correctIds.filter((c) => c !== id),
    });
  }

  // ---------- Điền từ ----------
  const blanks = draft.blanks ?? [];

  function updateBlank(index: number, changes: Partial<FillBlankItem>) {
    patch({ blanks: blanks.map((b, i) => (i === index ? { ...b, ...changes } : b)) });
  }

  function addBlank() {
    if (blanks.length >= 10) return;
    const n = blanks.length + 1;
    patch({
      blanks: [
        ...blanks,
        {
          id: `b${Date.now().toString(36)}${n}`,
          label: `Chỗ trống (${n})`,
          beforeText: '',
          afterText: '',
          acceptedAnswers: [],
          displayAnswer: '',
        },
      ],
    });
    setAcceptedText((prev) => [...prev, '']);
  }

  function removeBlank(index: number) {
    if (blanks.length <= 1) return;
    patch({ blanks: blanks.filter((_, i) => i !== index) });
    setAcceptedText((prev) => prev.filter((_, i) => i !== index));
  }

  // ---------- Nối cột ----------
  const leftItems = draft.matchingLeft ?? [];
  const rightItems = draft.matchingRight ?? [];
  const correctMatches = draft.correctMatches ?? {};

  // ---------- Tự luận ----------
  const essayParts = draft.essayParts ?? [];

  function updateEssayPart(index: number, changes: Partial<EssayPart>) {
    patch({ essayParts: essayParts.map((p, i) => (i === index ? { ...p, ...changes } : p)) });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const prompt = draft.prompt.trim();
    if (prompt.length < 3) {
      setErrorMsg('Nội dung câu hỏi cần ít nhất 3 ký tự.');
      return;
    }

    const final: Question = {
      ...draft,
      prompt,
      points: Math.max(0.1, Math.min(5, Number(pointsText) || draft.points || 0.5)),
    };

    if (final.type === 'single_choice' || final.type === 'multi_choice') {
      const cleanedOptions = (final.options ?? []).filter((o) => o.text.trim().length > 0);
      const validIds = new Set(cleanedOptions.map((o) => o.id));
      const cleanedCorrect = (final.correctOptionIds ?? []).filter((id) => validIds.has(id));
      if (cleanedOptions.length < 2) {
        setErrorMsg('Câu trắc nghiệm cần ít nhất 2 phương án có nội dung.');
        return;
      }
      if (cleanedCorrect.length === 0) {
        setErrorMsg('Vui lòng chọn ít nhất 1 đáp án đúng (bấm vào chữ cái A, B, C...).');
        return;
      }
      final.options = cleanedOptions.map((o) => ({ ...o, text: o.text.trim() }));
      final.correctOptionIds = cleanedCorrect;
      if (final.type === 'multi_choice') final.requiredSelectCount = cleanedCorrect.length;
    } else if (final.type === 'fill_free' || final.type === 'fill_wordbank') {
      const finalBlanks = (final.blanks ?? []).map((b, i) => {
        const display = b.displayAnswer.trim();
        const accepted = splitList(acceptedText[i] ?? '', ';');
        if (display && !accepted.includes(display)) accepted.unshift(display);
        return {
          ...b,
          label: b.label.trim(),
          beforeText: b.beforeText.trim(),
          afterText: b.afterText.trim(),
          displayAnswer: display || accepted[0] || '',
          acceptedAnswers: accepted,
        };
      });
      if (finalBlanks.some((b) => b.acceptedAnswers.length === 0)) {
        setErrorMsg('Mỗi chỗ trống cần có ít nhất 1 đáp án đúng.');
        return;
      }
      final.blanks = finalBlanks;
      if (final.type === 'fill_wordbank') {
        final.wordBank = splitList(wordBankText, ';');
      }
    } else if (final.type === 'matching') {
      if ((final.matchingLeft ?? []).some((m) => !m.text.trim()) ||
          (final.matchingRight ?? []).some((m) => !m.text.trim())) {
        setErrorMsg('Vui lòng điền đầy đủ nội dung cả Cột A và Cột B.');
        return;
      }
    } else if (final.type === 'essay') {
      final.essayParts = (final.essayParts ?? []).map((part, i) => {
        const groups = (keywordText[i] ?? '')
          .split('\n')
          .map((line) => splitList(line, ','))
          .filter((group) => group.length > 0);
        return {
          ...part,
          prompt: part.prompt.trim(),
          sampleAnswer: part.sampleAnswer.trim(),
          points: Math.max(0.1, Math.min(5, Number(part.points) || 0.5)),
          keywordGroups: groups.length > 0 ? groups : part.keywordGroups,
        };
      });
      if (final.essayParts.some((part) => !part.sampleAnswer)) {
        setErrorMsg('Mỗi ý tự luận cần có đáp án gợi ý chuẩn.');
        return;
      }
    }

    setSaving(true);
    try {
      await onSave(final);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể lưu chỉnh sửa câu hỏi.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-question-title"
      className="fixed inset-0 z-50 bg-[#0F172A]/50 overflow-y-auto p-3 sm:p-6"
    >
      <form
        onSubmit={handleSubmit}
        className="clay-surface-sky rounded-3xl p-5 sm:p-7 max-w-3xl mx-auto space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3
              id="edit-question-title"
              className="font-display text-2xl font-extrabold text-[#0F172A] flex items-center gap-2"
            >
              <Pencil className="w-6 h-6 text-[#0284C7]" />
              <span>Chỉnh sửa Câu {question.order}</span>
            </h3>
            <p className="text-sm font-semibold text-[#475569]">
              Dạng câu hỏi: <strong>{TYPE_LABELS[draft.type]}</strong> (không đổi được dạng; muốn đổi
              dạng, thầy/cô hãy xóa và tạo câu mới).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ chỉnh sửa"
            className="p-2 rounded-xl bg-white border-2 border-[#CBD5E1] text-[#475569] hover:bg-[#F1F5F9]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded-2xl bg-[#FFF1F2] border-2 border-[#FDA4AF] text-[#9F1239] text-sm font-extrabold"
          >
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="edit-level" className={labelCls}>
              Cấp độ chinh phục
            </label>
            <select
              id="edit-level"
              value={draft.level}
              onChange={(e) => patch({ level: Number(e.target.value) as QuizLevel })}
              className={inputCls}
            >
              <option value={1}>Mức 1: Nhận biết</option>
              <option value={2}>Mức 2: Thông hiểu</option>
              <option value={3}>Mức 3: Vận dụng thực tiễn</option>
            </select>
          </div>
          <div>
            <label htmlFor="edit-points" className={labelCls}>
              Điểm của câu hỏi
            </label>
            <input
              id="edit-points"
              type="number"
              step="0.1"
              min="0.1"
              max="5"
              value={pointsText}
              onChange={(e) => setPointsText(e.target.value)}
              className={`${inputCls} font-mono-num`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="edit-prompt" className={labelCls}>
            Nội dung câu hỏi
          </label>
          <textarea
            id="edit-prompt"
            rows={3}
            value={draft.prompt}
            onChange={(e) => patch({ prompt: e.target.value })}
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="edit-subtitle" className={labelCls}>
            Dòng hướng dẫn dưới đề bài (không bắt buộc)
          </label>
          <input
            id="edit-subtitle"
            type="text"
            value={draft.subtitle ?? ''}
            onChange={(e) => patch({ subtitle: e.target.value })}
            placeholder="Ví dụ: Chọn 1 đáp án đúng nhất"
            className={inputCls}
          />
        </div>

        {/* ---------------- Trắc nghiệm ---------------- */}
        {(draft.type === 'single_choice' || draft.type === 'multi_choice') && (
          <div className="space-y-2.5">
            <p className="text-sm font-extrabold text-[#1E293B]">
              Các phương án (bấm vào chữ cái để chọn đáp án đúng, ô màu xanh lá là đáp án đúng):
            </p>
            {options.map((opt) => {
              const checked = correctIds.includes(opt.id);
              return (
                <div key={opt.id} className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleCorrect(opt.id)}
                    aria-label={`Đặt đáp án ${opt.id} là đáp án đúng`}
                    aria-pressed={checked}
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
                    value={opt.text}
                    aria-label={`Nội dung đáp án ${opt.id}`}
                    onChange={(e) =>
                      patch({
                        options: options.map((o) =>
                          o.id === opt.id ? { ...o, text: e.target.value } : o
                        ),
                      })
                    }
                    className={`${inputCls} flex-1`}
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(opt.id)}
                      aria-label={`Xóa phương án ${opt.id}`}
                      className="p-2.5 rounded-xl bg-white border-2 border-[#FDA4AF] text-[#E11D48]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
            {options.length < 6 && (
              <button
                type="button"
                onClick={addOption}
                className="text-sm font-extrabold text-[#0284C7] inline-flex items-center gap-1 hover:underline"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm phương án</span>
              </button>
            )}
          </div>
        )}

        {/* ---------------- Điền từ ---------------- */}
        {(draft.type === 'fill_free' || draft.type === 'fill_wordbank') && (
          <div className="space-y-4">
            {blanks.map((blank, idx) => (
              <div
                key={blank.id}
                className="rounded-2xl border-2 border-[#BAE6FD] bg-white/70 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-extrabold text-[#0369A1]">Chỗ trống {idx + 1}</p>
                  {blanks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeBlank(idx)}
                      aria-label={`Xóa chỗ trống ${idx + 1}`}
                      className="p-2 rounded-xl bg-white border-2 border-[#FDA4AF] text-[#E11D48]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={labelCls} htmlFor={`blank-before-${idx}`}>
                      Vế trước chỗ trống
                    </label>
                    <input
                      id={`blank-before-${idx}`}
                      type="text"
                      value={blank.beforeText}
                      onChange={(e) => updateBlank(idx, { beforeText: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-extrabold text-[#059669] mb-1" htmlFor={`blank-answer-${idx}`}>
                      Đáp án đúng
                    </label>
                    <input
                      id={`blank-answer-${idx}`}
                      type="text"
                      value={blank.displayAnswer}
                      onChange={(e) => updateBlank(idx, { displayAnswer: e.target.value })}
                      className={`${inputCls} !border-[#86EFAC] font-bold`}
                    />
                  </div>
                  <div>
                    <label className={labelCls} htmlFor={`blank-after-${idx}`}>
                      Vế sau chỗ trống
                    </label>
                    <input
                      id={`blank-after-${idx}`}
                      type="text"
                      value={blank.afterText}
                      onChange={(e) => updateBlank(idx, { afterText: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls} htmlFor={`blank-accepted-${idx}`}>
                    Các cách viết khác cũng được tính đúng (phân cách bằng dấu chấm phẩy ;)
                  </label>
                  <input
                    id={`blank-accepted-${idx}`}
                    type="text"
                    value={acceptedText[idx] ?? ''}
                    onChange={(e) =>
                      setAcceptedText((prev) =>
                        prev.map((t, i) => (i === idx ? e.target.value : t))
                      )
                    }
                    placeholder="Ví dụ: cao xuống thấp; từ cao xuống thấp"
                    className={inputCls}
                  />
                </div>
              </div>
            ))}
            {blanks.length < 10 && (
              <button
                type="button"
                onClick={addBlank}
                className="text-sm font-extrabold text-[#0284C7] inline-flex items-center gap-1 hover:underline"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm chỗ trống</span>
              </button>
            )}
            {draft.type === 'fill_wordbank' && (
              <div>
                <label htmlFor="edit-wordbank" className={labelCls}>
                  Khung từ gợi ý cho học sinh (phân cách bằng dấu chấm phẩy ;)
                </label>
                <input
                  id="edit-wordbank"
                  type="text"
                  value={wordBankText}
                  onChange={(e) => setWordBankText(e.target.value)}
                  placeholder="Ví dụ: lọc; lắng; đun sôi"
                  className={inputCls}
                />
              </div>
            )}
          </div>
        )}

        {/* ---------------- Nối cột ---------------- */}
        {draft.type === 'matching' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2.5">
                <p className="text-sm font-extrabold text-[#1E293B]">Cột A</p>
                {leftItems.map((item) => (
                  <input
                    key={item.id}
                    type="text"
                    value={item.text}
                    aria-label={`Cột A mục ${item.id}`}
                    onChange={(e) =>
                      patch({
                        matchingLeft: leftItems.map((m) =>
                          m.id === item.id ? { ...m, text: e.target.value } : m
                        ),
                      })
                    }
                    className={inputCls}
                  />
                ))}
              </div>
              <div className="space-y-2.5">
                <p className="text-sm font-extrabold text-[#1E293B]">Cột B</p>
                {rightItems.map((item) => (
                  <input
                    key={item.id}
                    type="text"
                    value={item.text}
                    aria-label={`Cột B mục ${item.id}`}
                    onChange={(e) =>
                      patch({
                        matchingRight: rightItems.map((m) =>
                          m.id === item.id ? { ...m, text: e.target.value } : m
                        ),
                      })
                    }
                    className={`${inputCls} !border-[#86EFAC]`}
                  />
                ))}
              </div>
            </div>

            <div className="rounded-2xl border-2 border-[#BAE6FD] bg-white/70 p-4 space-y-2.5">
              <p className="text-sm font-extrabold text-[#059669]">
                Đáp án nối đúng (mỗi mục Cột A khớp với mục nào của Cột B):
              </p>
              {leftItems.map((item) => (
                <div key={item.id} className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                  <p className="text-sm font-bold text-[#1E293B]">{item.text || `Mục ${item.id}`}</p>
                  <select
                    aria-label={`Đáp án đúng của mục ${item.id}`}
                    value={correctMatches[item.id]?.[0] ?? ''}
                    onChange={(e) =>
                      patch({
                        correctMatches: { ...correctMatches, [item.id]: [e.target.value] },
                      })
                    }
                    className={inputCls}
                  >
                    {rightItems.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.text || `Mục ${r.id}`}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ---------------- Tự luận ---------------- */}
        {draft.type === 'essay' && (
          <div className="space-y-4">
            {essayParts.map((part, idx) => (
              <div
                key={part.id}
                className="rounded-2xl border-2 border-[#BAE6FD] bg-white/70 p-4 space-y-3"
              >
                <p className="text-sm font-extrabold text-[#0369A1]">Ý {idx + 1}</p>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="sm:col-span-3">
                    <label className={labelCls} htmlFor={`essay-label-${idx}`}>
                      Tên ý
                    </label>
                    <input
                      id={`essay-label-${idx}`}
                      type="text"
                      value={part.label}
                      onChange={(e) => updateEssayPart(idx, { label: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls} htmlFor={`essay-points-${idx}`}>
                      Điểm
                    </label>
                    <input
                      id={`essay-points-${idx}`}
                      type="number"
                      step="0.1"
                      min="0.1"
                      max="5"
                      value={part.points}
                      onChange={(e) => updateEssayPart(idx, { points: Number(e.target.value) })}
                      className={`${inputCls} font-mono-num`}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls} htmlFor={`essay-prompt-${idx}`}>
                    Đề của ý này
                  </label>
                  <textarea
                    id={`essay-prompt-${idx}`}
                    rows={2}
                    value={part.prompt}
                    onChange={(e) => updateEssayPart(idx, { prompt: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls} htmlFor={`essay-sample-${idx}`}>
                    Đáp án gợi ý chuẩn
                  </label>
                  <textarea
                    id={`essay-sample-${idx}`}
                    rows={3}
                    value={part.sampleAnswer}
                    onChange={(e) => updateEssayPart(idx, { sampleAnswer: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls} htmlFor={`essay-keywords-${idx}`}>
                    Từ khóa chấm tự động: mỗi dòng là một ý cần có, các từ đồng nghĩa trong cùng dòng
                    phân cách bằng dấu phẩy
                  </label>
                  <textarea
                    id={`essay-keywords-${idx}`}
                    rows={3}
                    value={keywordText[idx] ?? ''}
                    onChange={(e) =>
                      setKeywordText((prev) => prev.map((t, i) => (i === idx ? e.target.value : t)))
                    }
                    placeholder={'lọc, lọc nước\nđun sôi, nấu chín'}
                    className={inputCls}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="edit-hint" className={labelCls}>
              Gợi ý (hiện khi học sinh sai lần 1)
            </label>
            <input
              id="edit-hint"
              type="text"
              value={draft.hint}
              onChange={(e) => patch({ hint: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="edit-explanation" className={labelCls}>
              Giải thích sau khi trả lời
            </label>
            <input
              id="edit-explanation"
              type="text"
              value={draft.explanation}
              onChange={(e) => patch({ explanation: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="btn-3d btn-3d-white px-5 py-3 rounded-2xl text-base font-extrabold disabled:opacity-60"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-3d btn-3d-sky px-6 py-3 rounded-2xl text-base font-extrabold inline-flex items-center gap-2 disabled:opacity-60"
          >
            <Save className="w-5 h-5" />
            <span>{saving ? 'Đang lưu...' : 'Lưu chỉnh sửa'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

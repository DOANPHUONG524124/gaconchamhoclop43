import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  FileUp,
  Layers,
  Loader2,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { api, type WordImportPreviewResult } from '../lib/api';
import { triggerBlobDownload } from '../lib/certificateExport';
import type { LessonSummary, Question, QuizLevel } from '../shared/types';

interface TeacherWordImportModalProps {
  token: string;
  lesson: LessonSummary;
  onClose: () => void;
  onImported: (savedCount: number, mode: 'replace' | 'append') => Promise<void>;
}

const QUESTION_TYPE_BADGES: Record<Question['type'], string> = {
  single_choice: 'Trắc nghiệm 1 đáp án',
  multi_choice: 'Trắc nghiệm nhiều đáp án',
  fill_wordbank: 'Điền từ (có khung gợi ý)',
  fill_free: 'Điền từ tự do',
  matching: 'Nối cột A – B',
  essay: 'Tự luận vận dụng',
};

const LEVEL_STYLES: Record<QuizLevel, { title: string; box: string; text: string }> = {
  1: {
    title: 'Gói Mức 1: Nhận biết',
    box: 'bg-[#F0F9FF] border-[#BAE6FD]',
    text: 'text-[#0369A1]',
  },
  2: {
    title: 'Gói Mức 2: Thông hiểu',
    box: 'bg-[#FFFBEB] border-[#FDE68A]',
    text: 'text-[#B45309]',
  },
  3: {
    title: 'Gói Mức 3: Vận dụng',
    box: 'bg-[#F0FDF4] border-[#BBF7D0]',
    text: 'text-[#047857]',
  },
};

const MAX_WORD_FILE_BYTES = 3 * 1024 * 1024;

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Không thể đọc nội dung file đã chọn.'));
      }
    };
    reader.onerror = () => reject(new Error('Không thể đọc file Word từ thiết bị.'));
    reader.readAsDataURL(file);
  });
}

export function TeacherWordImportModal({
  token,
  lesson,
  onClose,
  onImported,
}: TeacherWordImportModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloadingTpl, setDownloadingTpl] = useState(false);

  const [preview, setPreview] = useState<WordImportPreviewResult | null>(null);
  const [editableQuestions, setEditableQuestions] = useState<Question[]>([]);
  const [activeLevelTab, setActiveLevelTab] = useState<QuizLevel | 'all'>('all');
  const [importMode, setImportMode] = useState<'replace' | 'append'>(
    lesson.questionCounts.total > 0 ? 'append' : 'replace'
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving && !parsing) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, parsing, saving]);

  async function handleDownloadTemplate() {
    setErrorMsg(null);
    setDownloadingTpl(true);
    try {
      const blob = await api.downloadWordTemplate(token, lesson.id);
      const filename = `mau-cau-hoi-bai-${String(lesson.number).padStart(2, '0')}.docx`;
      triggerBlobDownload(blob, filename);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể tải file Word mẫu.');
    } finally {
      setDownloadingTpl(false);
    }
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    setSelectedFileName(file.name);

    // Vercel chỉ nhận request tối đa ~4,5MB; file gửi dạng base64 nặng hơn ~33%,
    // nên file Word thực tế cần nhỏ hơn khoảng 3MB.
    if (file.size > MAX_WORD_FILE_BYTES) {
      setPreview(null);
      setEditableQuestions([]);
      setErrorMsg(
        `File "${file.name}" nặng ${(file.size / 1024 / 1024).toFixed(1)}MB, vượt giới hạn 3MB. ` +
          'Thầy/cô hãy xóa bớt hình ảnh trong file Word, hoặc nén ảnh (Word: bấm vào ảnh → Định dạng ảnh → Nén ảnh), rồi chọn lại. ' +
          'File chỉ có chữ thường chỉ nặng vài chục KB. Cũng có thể chia thành nhiều file nhỏ và tải từng file.'
      );
      e.target.value = '';
      return;
    }

    setParsing(true);
    setPreview(null);
    setEditableQuestions([]);

    try {
      const fileBase64 = await readFileAsBase64(file);
      const result = await api.previewWordImport(token, lesson.id, {
        fileName: file.name,
        fileBase64,
      });
      setPreview(result);
      setEditableQuestions(result.questions);
      setActiveLevelTab('all');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Không thể đọc và chuyển đổi file Word này.'
      );
    } finally {
      setParsing(false);
    }
  }

  function handleChangeQuestionLevel(questionId: string, nextLevel: QuizLevel) {
    setEditableQuestions((prev) =>
      prev.map((q) => (q.id === questionId ? { ...q, level: nextLevel } : q))
    );
  }

  function handleRemoveQuestion(questionId: string) {
    setEditableQuestions((prev) => prev.filter((q) => q.id !== questionId));
  }

  async function handleConfirmSave() {
    if (editableQuestions.length === 0) return;
    setErrorMsg(null);
    setSaving(true);
    try {
      const res = await api.bulkSaveLessonQuestions(token, lesson.id, {
        mode: importMode,
        questions: editableQuestions,
      });
      await onImported(res.savedCount, importMode);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể lưu gói câu hỏi.');
      setSaving(false);
    }
  }

  const levelSummary = ([1, 2, 3] as QuizLevel[]).reduce(
    (acc, lvl) => {
      const items = editableQuestions.filter((q) => q.level === lvl);
      acc[lvl] = {
        count: items.length,
        points: Math.round(items.reduce((s, q) => s + q.points, 0) * 100) / 100,
      };
      return acc;
    },
    {} as Record<QuizLevel, { count: number; points: number }>
  );

  const visibleQuestions =
    activeLevelTab === 'all'
      ? editableQuestions
      : editableQuestions.filter((q) => q.level === activeLevelTab);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Tải file Word câu hỏi cho Bài ${lesson.number}`}
      className="fixed inset-0 z-50 bg-[#0F172A]/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
    >
      <div className="clay-surface rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b-2 border-[#E2EDF8] flex flex-wrap items-center justify-between gap-4 bg-[#F0F9FF]">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#E0F2FE] border-2 border-[#38BDF8] flex items-center justify-center text-[#0284C7] shrink-0">
              <FileUp className="w-6 h-6" />
            </span>
            <div>
              <p className="text-xs sm:text-sm font-extrabold text-[#0284C7]">
                Chuyển đổi tự động thành 3 gói câu hỏi chuẩn Bài 1 (Mức 1 · Mức 2 · Mức 3)
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                Tải file Word câu hỏi · Bài {lesson.number}: {lesson.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={downloadingTpl}
              onClick={handleDownloadTemplate}
              className="btn-3d btn-3d-white px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5"
            >
              <Download className="w-4 h-4 text-[#0284C7]" />
              <span>{downloadingTpl ? 'Đang tải mẫu...' : 'Tải file Word mẫu (.docx)'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hộp thoại tải file Word"
              className="p-2.5 rounded-xl bg-white border-2 border-[#CBD5E1] text-[#334155] hover:text-[#0F172A]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Upload Picker */}
          <div className="clay-surface-sky rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="font-display text-lg font-extrabold text-[#0F172A] flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#0284C7]" />
                <span>
                  {selectedFileName
                    ? `File đã chọn: ${selectedFileName}`
                    : 'Chọn file Word (.docx) chứa câu hỏi của bài học'}
                </span>
              </p>
              <p className="text-xs sm:text-sm font-semibold text-[#475569]">
                Hỗ trợ tự động nhận diện cả 6 dạng như Bài 1: Trắc nghiệm 1/nhiều đáp án, Điền từ (khung gợi ý &amp; tự do), Nối cột A–B và Tự luận vận dụng.
              </p>
            </div>

            <div className="shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept=".docx,.doc,.txt,.md"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Chọn file Word câu hỏi"
              />
              <button
                type="button"
                disabled={parsing}
                onClick={() => fileInputRef.current?.click()}
                className="btn-3d btn-3d-sky px-5 py-3 rounded-2xl text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap"
              >
                {parsing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang chuyển đổi...</span>
                  </>
                ) : (
                  <>
                    <FileUp className="w-4 h-4" />
                    <span>{preview ? 'Chọn file Word khác' : 'Chọn file Word (.docx)'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-4 rounded-2xl bg-[#FFF1F2] border-2 border-[#FDA4AF] text-[#9F1239] text-sm font-extrabold"
            >
              {errorMsg}
            </div>
          )}

          {/* Preview Results */}
          {preview && (
            <div className="space-y-5">
              {/* 3-Package Summary Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {([1, 2, 3] as QuizLevel[]).map((lvl) => (
                  <div
                    key={lvl}
                    className={`rounded-2xl p-4 border-2 ${LEVEL_STYLES[lvl].box}`}
                  >
                    <p className={`text-xs font-extrabold ${LEVEL_STYLES[lvl].text}`}>
                      {LEVEL_STYLES[lvl].title}
                    </p>
                    <p className="font-display text-2xl font-extrabold text-[#0F172A] font-mono-num mt-1">
                      {levelSummary[lvl].count} câu · {levelSummary[lvl].points}đ
                    </p>
                  </div>
                ))}
              </div>

              {preview.usedAi && (
                <div className="p-3 rounded-xl bg-[#EEF2FF] border-2 border-[#C7D2FE] text-[#3730A3] text-xs sm:text-sm font-extrabold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Hệ thống AI đã tự động chuẩn hóa câu hỏi thành 3 gói câu hỏi theo đúng chuẩn Bài 1.</span>
                </div>
              )}

              {preview.summary.warnings.length > 0 && (
                <div className="p-4 rounded-2xl bg-[#FFFBEB] border-2 border-[#FDE68A] text-[#92400E] space-y-1">
                  <p className="text-sm font-extrabold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Lưu ý khi chuyển đổi tự động:</span>
                  </p>
                  <ul className="list-disc pl-5 text-xs sm:text-sm font-semibold space-y-0.5">
                    {preview.summary.warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Mode Selection & Level Filter */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#F8FAFC] p-4 rounded-2xl border-2 border-[#E2EDF8]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-[#475569] inline-flex items-center gap-1 mr-1">
                    <Layers className="w-4 h-4 text-[#0284C7]" />
                    Chế độ lưu:
                  </span>
                  <button
                    type="button"
                    onClick={() => setImportMode('replace')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 ${
                      importMode === 'replace'
                        ? 'bg-[#0284C7] text-white border-[#0369A1]'
                        : 'bg-white text-[#475569] border-[#CBD5E1]'
                    }`}
                  >
                    Thay thế toàn bộ câu hỏi của bài ({lesson.questionCounts.total} cũ)
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportMode('append')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 ${
                      importMode === 'append'
                        ? 'bg-[#059669] text-white border-[#047857]'
                        : 'bg-white text-[#475569] border-[#CBD5E1]'
                    }`}
                  >
                    Thêm nối tiếp vào bài
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {(['all', 1, 2, 3] as const).map((lvl) => (
                    <button
                      key={String(lvl)}
                      type="button"
                      onClick={() => setActiveLevelTab(lvl)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 ${
                        activeLevelTab === lvl
                          ? 'bg-[#0F172A] text-white border-[#0F172A]'
                          : 'bg-white text-[#475569] border-[#CBD5E1]'
                      }`}
                    >
                      {lvl === 'all'
                        ? `Tất cả (${editableQuestions.length})`
                        : `Mức ${lvl} (${levelSummary[lvl].count})`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Questions Preview List */}
              <div className="space-y-3">
                {visibleQuestions.length === 0 ? (
                  <p className="text-center py-6 text-sm font-bold text-[#64748B]">
                    Không có câu hỏi nào ở gói này.
                  </p>
                ) : (
                  visibleQuestions.map((q, idx) => (
                    <article
                      key={q.id}
                      className="p-4 rounded-2xl bg-white border-2 border-[#DCE9F6] space-y-2"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#0369A1]">
                              Câu {idx + 1} · {QUESTION_TYPE_BADGES[q.type]}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] font-mono-num">
                              {q.points}đ
                            </span>
                          </div>
                          <h4 className="font-display text-base sm:text-lg font-extrabold text-[#0F172A]">
                            {q.prompt}
                          </h4>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            aria-label={`Chọn mức độ cho câu ${idx + 1}`}
                            value={q.level}
                            onChange={(e) =>
                              handleChangeQuestionLevel(q.id, Number(e.target.value) as QuizLevel)
                            }
                            className="px-2.5 py-1.5 rounded-xl border-2 border-[#CBD5E1] bg-[#F8FAFC] text-xs font-extrabold text-[#0F172A]"
                          >
                            <option value={1}>Mức 1: Nhận biết</option>
                            <option value={2}>Mức 2: Thông hiểu</option>
                            <option value={3}>Mức 3: Vận dụng</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleRemoveQuestion(q.id)}
                            aria-label={`Bỏ câu ${idx + 1} khỏi danh sách nhập`}
                            className="p-2 rounded-xl bg-[#FFF1F2] border border-[#FDA4AF] text-[#E11D48] hover:bg-[#FFE4E6]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Brief answer preview per question type */}
                      {q.options && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs font-semibold pt-1">
                          {q.options.map((opt) => {
                            const isAns = q.correctOptionIds?.includes(opt.id);
                            return (
                              <div
                                key={opt.id}
                                className={`px-3 py-1.5 rounded-xl border ${
                                  isAns
                                    ? 'bg-[#ECFDF5] border-[#86EFAC] text-[#065F46] font-extrabold'
                                    : 'bg-[#F8FAFC] border-[#E2EDF8] text-[#475569]'
                                }`}
                              >
                                <span className="font-extrabold">{opt.id}.</span> {opt.text}{' '}
                                {isAns && '✓'}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {q.blanks && (
                        <div className="text-xs font-semibold text-[#334155] bg-[#F8FAFC] p-2.5 rounded-xl border border-[#E2EDF8] space-y-1">
                          {q.wordBank && (
                            <p className="font-extrabold text-[#0284C7]">
                              Khung từ gợi ý: {q.wordBank.join(' · ')}
                            </p>
                          )}
                          {q.blanks.map((b, bIdx) => (
                            <p key={b.id}>
                              ({bIdx + 1}) {b.beforeText}{' '}
                              <span className="px-1.5 py-0.5 rounded bg-[#ECFDF5] text-[#047857] font-extrabold">
                                [{b.displayAnswer}]
                              </span>{' '}
                              {b.afterText}
                            </p>
                          ))}
                        </div>
                      )}

                      {q.matchingLeft && q.matchingRight && (
                        <div className="text-xs font-semibold text-[#334155] bg-[#F8FAFC] p-2.5 rounded-xl border border-[#E2EDF8]">
                          <p className="font-extrabold text-[#059669]">
                            Đáp án nối:{' '}
                            {q.matchingLeft
                              .map((l) => `${l.id} → ${(q.correctMatches?.[l.id] ?? []).join('/')}`)
                              .join(' · ')}
                          </p>
                        </div>
                      )}

                      {q.essayParts && (
                        <div className="text-xs font-semibold text-[#334155] bg-[#F8FAFC] p-2.5 rounded-xl border border-[#E2EDF8] space-y-1">
                          {q.essayParts.map((ep) => (
                            <p key={ep.id}>
                              <span className="font-extrabold text-[#0F172A]">{ep.label}:</span>{' '}
                              Đáp án mẫu: {ep.sampleAnswer}
                            </p>
                          ))}
                        </div>
                      )}
                    </article>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t-2 border-[#E2EDF8] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs sm:text-sm font-bold text-[#475569]">
            {preview
              ? `Sẵn sàng lưu ${editableQuestions.length} câu hỏi vào Bài ${lesson.number}.`
              : 'Mẹo: Thầy/cô có thể tải File Word mẫu để xem cách trình bày 6 dạng câu hỏi chuẩn Bài 1.'}
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="btn-3d btn-3d-white px-4 py-2.5 rounded-xl text-sm font-extrabold"
            >
              Đóng
            </button>
            {preview && (
              <button
                type="button"
                disabled={saving || editableQuestions.length === 0}
                onClick={handleConfirmSave}
                className="btn-3d btn-3d-emerald px-5 py-2.5 rounded-xl text-sm font-extrabold inline-flex items-center gap-2"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang lưu...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Lưu {editableQuestions.length} câu hỏi vào Bài {lesson.number}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

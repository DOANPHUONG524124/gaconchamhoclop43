import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Shuffle,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { APP_IMAGES } from '../lib/assets';
import {
  playCorrectSound,
  playRetrySound,
  playVictorySound,
  playWrongFinalSound,
} from '../lib/sound';
import { LEVEL_METADATA } from '../shared/curriculum';
import {
  calculateLevelSummary,
  canRetryQuestion,
  evaluateQuestionAnswer,
} from '../shared/grading';
import { prepareRandomizedLevelQuestions } from '../shared/shuffle';
import type {
  EvaluationResult,
  LessonSummary,
  Question,
  QuestionResponseRecord,
  QuizLevel,
  StudentAnswerPayload,
} from '../shared/types';
import { ChickReactionArt } from './ChickReactionArt';

interface QuizArenaProps {
  lesson: LessonSummary;
  level: QuizLevel;
  questions: Question[];
  shuffleSeed: number;
  submittingAttempt: boolean;
  onExit: () => void;
  onCompleteLevel: (responses: QuestionResponseRecord[]) => Promise<void>;
  onGoNextLevel: (nextLevel: QuizLevel) => void;
}

const MATCH_COLORS = [
  'bg-[#E0F2FE] border-[#1B88C0] text-[#0F4C6E]',
  'bg-[#FEF3C7] border-[#C58A06] text-[#784A04]',
  'bg-[#E7F8DF] border-[#3E9129] text-[#1F5313]',
  'bg-[#FCE7F3] border-[#DB2777] text-[#9D174D]',
  'bg-[#EDE9FE] border-[#7C3AED] text-[#5B21B6]',
];

function summarizeAnswer(question: Question, payload: StudentAnswerPayload): string {
  if (payload.type === 'single_choice') {
    const picked = question.options?.find((o) => o.id === payload.selectedOptionId);
    return picked ? `Chọn ${picked.id}: ${picked.text}` : 'Chưa chọn';
  }
  if (payload.type === 'multi_choice') {
    return `Chọn: ${[...payload.selectedOptionIds].sort().join(', ') || 'Chưa chọn'}`;
  }
  if (payload.type === 'fill_wordbank' || payload.type === 'fill_free') {
    return (question.blanks ?? [])
      .map((b, i) => `(${i + 1}) ${payload.blankValues[b.id] || '___'}`)
      .join(' · ');
  }
  if (payload.type === 'matching') {
    return (question.matchingLeft ?? [])
      .map((l) => `${l.id}-${payload.pairs[l.id] || '?'}`)
      .join(', ');
  }
  if (payload.type === 'essay') {
    return (question.essayParts ?? [])
      .map((p) => `${p.label}: ${(payload.partResponses[p.id] || '').trim()}`)
      .join(' | ');
  }
  return '';
}

export function QuizArena({
  lesson,
  level,
  questions,
  shuffleSeed,
  submittingAttempt,
  onExit,
  onCompleteLevel,
  onGoNextLevel,
}: QuizArenaProps) {
  const [runNonce, setRunNonce] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const levelQuestions = useMemo(() => {
    const filtered = questions
      .filter((q) => q.level === level)
      .sort((a, b) => a.order - b.order);
    return prepareRandomizedLevelQuestions(filtered, shuffleSeed + runNonce * 7919);
  }, [questions, level, shuffleSeed, runNonce]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [attemptNum, setAttemptNum] = useState<1 | 2>(1);
  const [phase, setPhase] = useState<'answering' | 'retry_hint' | 'resolved' | 'completed'>('answering');
  const [lastEval, setLastEval] = useState<EvaluationResult | null>(null);
  const [responses, setResponses] = useState<QuestionResponseRecord[]>([]);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [trophyImgFailed, setTrophyImgFailed] = useState(false);

  // Per-question interactive answer states
  const [singleChoice, setSingleChoice] = useState<string | null>(null);
  const [multiChoice, setMultiChoice] = useState<string[]>([]);
  const [blankValues, setBlankValues] = useState<Record<string, string>>({});
  const [activeBlankId, setActiveBlankId] = useState<string | null>(null);
  const [matchPairs, setMatchPairs] = useState<Record<string, string>>({});
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [essayParts, setEssayParts] = useState<Record<string, string>>({});

  const currentQ = levelQuestions[currentIdx];
  const levelMeta = LEVEL_METADATA[level];

  function resetQuestionInputs() {
    setSingleChoice(null);
    setMultiChoice([]);
    setBlankValues({});
    setActiveBlankId(null);
    setMatchPairs({});
    setSelectedLeftId(null);
    setEssayParts({});
    setAttemptNum(1);
    setPhase('answering');
    setLastEval(null);
    setValidationMsg(null);
  }

  function buildPayload(q: Question): StudentAnswerPayload | null {
    if (q.type === 'single_choice') {
      if (!singleChoice) {
        setValidationMsg('Em hãy chọn 1 đáp án A, B, C hoặc D trước khi kiểm tra nhé!');
        return null;
      }
      return { type: 'single_choice', selectedOptionId: singleChoice };
    }
    if (q.type === 'multi_choice') {
      if (multiChoice.length === 0) {
        setValidationMsg('Em hãy chọn các đáp án đúng trước khi kiểm tra nhé!');
        return null;
      }
      return { type: 'multi_choice', selectedOptionIds: multiChoice };
    }
    if (q.type === 'fill_wordbank' || q.type === 'fill_free') {
      const blanks = q.blanks ?? [];
      const missing = blanks.some((b) => !(blankValues[b.id] ?? '').trim());
      if (missing) {
        setValidationMsg('Em hãy điền đầy đủ vào tất cả các chỗ trống nhé!');
        return null;
      }
      return { type: q.type, blankValues };
    }
    if (q.type === 'matching') {
      const left = q.matchingLeft ?? [];
      const missing = left.some((item) => !matchPairs[item.id]);
      if (missing) {
        setValidationMsg('Em hãy nối đủ tất cả các mục ở cột A với cột B nhé!');
        return null;
      }
      return { type: 'matching', pairs: matchPairs };
    }
    if (q.type === 'essay') {
      const parts = q.essayParts ?? [];
      const missing = parts.some((p) => (essayParts[p.id] ?? '').trim().length < 5);
      if (missing) {
        setValidationMsg('Em hãy viết câu trả lời đầy đủ (ít nhất một câu ngắn) trước khi nộp nhé!');
        return null;
      }
      return { type: 'essay', partResponses: essayParts };
    }
    return null;
  }

  function handleCheckAnswer() {
    if (!currentQ) return;
    setValidationMsg(null);
    const payload = buildPayload(currentQ);
    if (!payload) return;

    const evalResult = evaluateQuestionAnswer(currentQ, payload);
    setLastEval(evalResult);

    // Core rule: "Sai lần 1 được trả lời lại lần thứ hai" + visual & audio cues
    if (canRetryQuestion(attemptNum, evalResult.isCorrect)) {
      playRetrySound(soundEnabled);
      setPhase('retry_hint');
      return;
    }

    if (evalResult.isCorrect) {
      playCorrectSound(soundEnabled);
    } else {
      playWrongFinalSound(soundEnabled);
    }

    const record: QuestionResponseRecord = {
      questionId: currentQ.id,
      questionOrder: currentQ.order,
      questionPrompt: currentQ.prompt,
      attemptsUsed: attemptNum,
      isCorrect: evalResult.isCorrect,
      earnedPoints: evalResult.earnedPoints,
      maxPoints: evalResult.maxPoints,
      answerSummary: summarizeAnswer(currentQ, payload),
    };

    setResponses((prev) => {
      const filtered = prev.filter((r) => r.questionId !== currentQ.id);
      return [...filtered, record];
    });
    setPhase('resolved');
  }

  function handleStartSecondAttempt() {
    setAttemptNum(2);
    setPhase('answering');
    setValidationMsg(null);
  }

  async function handleNextQuestion() {
    if (currentIdx + 1 < levelQuestions.length) {
      setCurrentIdx((i) => i + 1);
      resetQuestionInputs();
    } else {
      playVictorySound(soundEnabled);
      setPhase('completed');
      await onCompleteLevel(responses);
    }
  }

  function handleRestartLevel() {
    setResponses([]);
    setCurrentIdx(0);
    setRunNonce((n) => n + 1);
    resetQuestionInputs();
  }

  function handleWordBankClick(word: string) {
    if (phase !== 'answering' || !currentQ?.blanks) return;
    const targetBlank =
      (activeBlankId ? currentQ.blanks.find((b) => b.id === activeBlankId) : null) ??
      currentQ.blanks.find((b) => !(blankValues[b.id] ?? '').trim()) ??
      currentQ.blanks[0];

    if (!targetBlank) return;
    setBlankValues((prev) => ({ ...prev, [targetBlank.id]: word }));

    const nextEmpty = currentQ.blanks.find(
      (b) => b.id !== targetBlank.id && !(blankValues[b.id] ?? '').trim()
    );
    setActiveBlankId(nextEmpty?.id ?? null);
  }

  function handleSelectRightMatch(rightId: string) {
    if (phase !== 'answering' || !currentQ?.matchingLeft) return;
    const leftId =
      selectedLeftId ??
      currentQ.matchingLeft.find((l) => !matchPairs[l.id])?.id ??
      currentQ.matchingLeft[0]?.id;

    if (!leftId) return;
    setMatchPairs((prev) => ({ ...prev, [leftId]: rightId }));
    const nextUnmatched = currentQ.matchingLeft.find(
      (l) => l.id !== leftId && !matchPairs[l.id]
    );
    setSelectedLeftId(nextUnmatched?.id ?? null);
  }

  if (levelQuestions.length === 0) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="clay-surface rounded-3xl p-8 text-center">
          <h2 className="font-display text-2xl font-extrabold text-[#133A42]">
            Chưa có câu hỏi ở cấp độ này
          </h2>
          <button
            type="button"
            onClick={onExit}
            className="btn-3d btn-3d-sky mt-5 px-6 py-3 rounded-2xl text-base font-extrabold"
          >
            Quay lại bài học
          </button>
        </div>
      </main>
    );
  }

  // =========================================================================
  // COMPLETION CELEBRATION VIEW
  // =========================================================================
  if (phase === 'completed') {
    const summary = calculateLevelSummary(responses);
    const hasNextLevel =
      level < 3 && questions.some((q) => q.level === ((level + 1) as QuizLevel));

    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <section className="clay-surface-warm rounded-3xl p-6 sm:p-10 text-center animate-pop-in">
          <div className="w-44 h-44 mx-auto rounded-3xl overflow-hidden border-4 border-white shadow-[0_8px_0_#C58A06] bg-[#FEF9C3] mb-6">
            {!trophyImgFailed ? (
              <img
                src={APP_IMAGES.chickTrophy}
                alt="Gà Con Chăm Chỉ chúc mừng hoàn thành cấp độ với cúp sao vàng"
                referrerPolicy="no-referrer"
                onError={() => setTrophyImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Sparkles className="w-16 h-16 text-[#C58A06]" />
              </div>
            )}
          </div>

          <p className="text-base font-extrabold text-[#9A6700] mb-1">
            Hoàn thành {levelMeta.name} · Bài {lesson.number}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#133A42]">
            {summary.rating}! Tuyệt vời lắm em ơi!
          </h1>

          {/* Stars */}
          <div
            className="flex items-center justify-center gap-3 my-5"
            aria-label={`Đạt ${summary.stars} trên 3 sao`}
          >
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-12 h-12 ${
                  s <= summary.stars
                    ? 'text-[#EAB308] fill-[#FACC15] drop-shadow-[0_3px_0_#A16207]'
                    : 'text-[#CBD5E1] fill-[#E2E8F0]'
                }`}
              />
            ))}
          </div>

          {/* Score Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto my-6">
            <div className="bg-white rounded-2xl p-4 border-2 border-[#F6CF57]">
              <p className="text-sm font-bold text-[#4B6B74]">Số câu đúng</p>
              <p className="font-display text-2xl font-extrabold text-[#2E7D32] font-mono-num mt-1">
                {summary.correctCount}/{summary.totalQuestions}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 border-2 border-[#F6CF57]">
              <p className="text-sm font-bold text-[#4B6B74]">Điểm đạt được</p>
              <p className="font-display text-2xl font-extrabold text-[#1B88C0] font-mono-num mt-1">
                {summary.earnedPoints}/{summary.maxPoints}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 border-2 border-[#F6CF57]">
              <p className="text-sm font-bold text-[#4B6B74]">Đúng lần 1</p>
              <p className="font-display text-2xl font-extrabold text-[#C58A06] font-mono-num mt-1">
                {summary.firstTryCorrectCount} câu
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 border-2 border-[#F6CF57]">
              <p className="text-sm font-bold text-[#4B6B74]">Đúng lần 2</p>
              <p className="font-display text-2xl font-extrabold text-[#7C3AED] font-mono-num mt-1">
                {summary.secondTryCorrectCount} câu
              </p>
            </div>
          </div>

          <p className="text-sm font-bold text-[#355A63] mb-6">
            {submittingAttempt
              ? 'Đang lưu kết quả lên hệ thống cho thầy/cô...'
              : 'Kết quả ôn luyện của em đã được lưu vào bảng thành tích và gửi tới thầy/cô!'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRestartLevel}
              className="btn-3d btn-3d-white px-5 py-3.5 rounded-2xl text-base font-extrabold inline-flex items-center gap-2"
            >
              <RotateCcw className="w-5 h-5 text-[#1B88C0]" />
              <span>Làm lại (Đảo đề mới)</span>
            </button>

            {hasNextLevel && (
              <button
                type="button"
                onClick={() => onGoNextLevel((level + 1) as QuizLevel)}
                className="btn-3d btn-3d-emerald px-6 py-3.5 rounded-2xl text-base font-extrabold inline-flex items-center gap-2"
              >
                <span>Chinh phục tiếp Mức {level + 1}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}

            <button
              type="button"
              onClick={onExit}
              className="btn-3d btn-3d-sky px-6 py-3.5 rounded-2xl text-base font-extrabold inline-flex items-center gap-2"
            >
              <span>Về danh sách cấp độ</span>
            </button>
          </div>
        </section>
      </main>
    );
  }

  const progressPct = Math.round(
    ((currentIdx + (phase === 'resolved' ? 1 : 0)) / levelQuestions.length) * 100
  );

  // Dynamically computed correct letter summary for shuffled choice questions
  const dynamicCorrectLabel =
    (currentQ.type === 'single_choice' || currentQ.type === 'multi_choice') &&
    currentQ.correctOptionIds &&
    currentQ.correctOptionIds.length > 0
      ? [...currentQ.correctOptionIds].sort().join(', ')
      : null;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-4">
      {/* Frosted Top Progress & Sound Control Bar */}
      <div className="clay-surface rounded-2xl px-4 sm:px-5 py-2.5 mb-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-2 text-base font-extrabold text-[#12618C] hover:text-[#1B88C0] whitespace-nowrap"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Thoát bài ôn luyện</span>
        </button>

        <div className="text-base font-extrabold text-[#133A42] flex items-center gap-2">
          <span>
            Bài {lesson.number} · {levelMeta.name}
          </span>
          <span aria-hidden="true" className="text-[#7FAAC0]">·</span>
          <span className="font-mono-num text-[#1B88C0]">
            Câu {currentIdx + 1}/{levelQuestions.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setSoundEnabled((prev) => !prev)}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Tắt âm thanh báo hiệu' : 'Bật âm thanh báo hiệu'}
          className="btn-3d btn-3d-white px-3.5 py-2 rounded-xl text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          {soundEnabled ? (
            <>
              <Volume2 className="w-4 h-4 text-[#2E7D32]" />
              <span>Âm thanh: Bật</span>
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4 text-[#64748B]" />
              <span>Âm thanh: Tắt</span>
            </>
          )}
        </button>
      </div>

      {/* Tactile 3D Progress Bar */}
      <div
        className="w-full h-4 rounded-full bg-white/90 border-2 border-[#8CCCE6] p-0.5 mb-4 overflow-hidden shadow-inner"
        role="progressbar"
        aria-valuenow={progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Tiến độ hoàn thành cấp độ"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#29A3DE] via-[#4BB66D] to-[#F8C423] transition-all duration-300"
          style={{ width: `${Math.max(8, progressPct)}%` }}
        />
      </div>

      {/* Main Question Stage Card — Large Clear Textbook "Avo" Typography */}
      <section
        data-testid="quiz-stage-card"
        data-question-id={currentQ.id}
        className="clay-surface rounded-3xl p-5 sm:p-6 font-textbook-avo"
      >
        {/* Question Header Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b-2 border-[#CBE6F2]">
          <div className="text-base sm:text-lg font-bold text-[#12618C]">
            Câu {currentIdx + 1}
            <span className="text-[#8EB6C7] mx-2" aria-hidden="true">·</span>
            <span className="text-[#355A63] font-mono-num">{currentQ.points} điểm</span>
            {currentQ.subtitle && (
              <>
                <span className="text-[#8EB6C7] mx-2" aria-hidden="true">·</span>
                <span className="text-[#B46900]">{currentQ.subtitle}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3 text-sm sm:text-base font-bold">
            <span className="inline-flex items-center gap-1 text-[#4B6B74]">
              <Shuffle className="w-4 h-4 text-[#1B88C0]" />
              Đảo đề ngẫu nhiên
            </span>
            <span aria-hidden="true" className="text-[#8EB6C7]">·</span>
            <span
              className={
                attemptNum === 2 ? 'text-[#B46900] font-extrabold' : 'text-[#2E7D32] font-extrabold'
              }
            >
              {attemptNum === 1 ? 'Lần trả lời 1/2' : 'Cơ hội lần 2/2'}
            </span>
          </div>
        </div>

        {/* Question Prompt — Big Crisp Avo Textbook Font */}
        <h2
          data-testid="quiz-question-prompt"
          className="font-textbook-avo text-2xl sm:text-[28px] font-bold text-[#133A42] leading-snug mb-4"
        >
          {currentQ.prompt}
        </h2>

        {/* =============================================================== */}
        {/* RENDERER 1: SINGLE CHOICE                                       */}
        {/* =============================================================== */}
        {currentQ.type === 'single_choice' && currentQ.options && (
          <div className="space-y-2.5" role="radiogroup" aria-label="Các phương án trả lời">
            {currentQ.options.map((opt) => {
              const isSelected = singleChoice === opt.id;
              const isCorrectOpt = currentQ.correctOptionIds?.includes(opt.id);
              let styleClass =
                'bg-white border-[#B3D5E4] text-[#133A42] hover:bg-[#F0FAFF] hover:border-[#1B88C0] shadow-[0_4px_0_#A6CCDC]';

              if (phase === 'resolved') {
                if (isCorrectOpt) {
                  styleClass =
                    'bg-[#EBF9E5] border-[#3E9129] text-[#19470F] shadow-[0_4px_0_#286619]';
                } else if (isSelected && !isCorrectOpt) {
                  styleClass =
                    'bg-[#FFF1F2] border-[#E11D48] text-[#881337] shadow-[0_4px_0_#BE123C]';
                }
              } else if (isSelected) {
                styleClass =
                  'bg-[#E3F5FE] border-[#1B88C0] text-[#0D4361] shadow-[0_4px_0_#12618C]';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={phase !== 'answering'}
                  onClick={() => setSingleChoice(opt.id)}
                  className={`btn-3d w-full text-left px-4 py-3.5 rounded-2xl border-2 flex items-start gap-3.5 transition-all ${styleClass}`}
                >
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-textbook-avo text-lg font-extrabold shrink-0 border-2 ${
                      isSelected
                        ? 'bg-[#1B88C0] text-white border-[#12618C]'
                        : 'bg-[#F4FAFC] text-[#133A42] border-[#B3D5E4]'
                    }`}
                  >
                    {opt.id}
                  </span>
                  <span className="text-xl sm:text-[22px] font-semibold leading-snug pt-0.5 flex-1">
                    {opt.text}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* =============================================================== */}
        {/* RENDERER 2: MULTI CHOICE                                        */}
        {/* =============================================================== */}
        {currentQ.type === 'multi_choice' && currentQ.options && (
          <div>
            <p className="text-lg font-bold text-[#12618C] mb-3.5">
              Đã chọn:{' '}
              <span className="font-mono-num">
                {multiChoice.length}/{currentQ.requiredSelectCount ?? currentQ.correctOptionIds?.length ?? 0}
              </span>{' '}
              đáp án
            </p>
            <div className="space-y-3.5">
              {currentQ.options.map((opt) => {
                const isSelected = multiChoice.includes(opt.id);
                const isCorrectOpt = currentQ.correctOptionIds?.includes(opt.id);

                let styleClass =
                  'bg-white border-[#B3D5E4] text-[#133A42] hover:bg-[#F0FAFF] hover:border-[#1B88C0] shadow-[0_4px_0_#A6CCDC]';
                if (phase === 'resolved') {
                  if (isCorrectOpt) {
                    styleClass =
                      'bg-[#EBF9E5] border-[#3E9129] text-[#19470F] shadow-[0_4px_0_#286619]';
                  } else if (isSelected && !isCorrectOpt) {
                    styleClass =
                      'bg-[#FFF1F2] border-[#E11D48] text-[#881337] shadow-[0_4px_0_#BE123C]';
                  }
                } else if (isSelected) {
                  styleClass =
                    'bg-[#FEF7D6] border-[#C58A06] text-[#5C3D02] shadow-[0_4px_0_#C58A06]';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="checkbox"
                    aria-checked={isSelected}
                    disabled={phase !== 'answering'}
                    onClick={() =>
                      setMultiChoice((prev) =>
                        prev.includes(opt.id)
                          ? prev.filter((id) => id !== opt.id)
                          : [...prev, opt.id]
                      )
                    }
                    className={`btn-3d w-full text-left p-4 sm:p-5 rounded-2xl border-2 flex items-start gap-4 transition-all ${styleClass}`}
                  >
                    <span
                      className={`w-11 h-11 rounded-xl flex items-center justify-center font-textbook-avo text-xl font-extrabold shrink-0 border-2 ${
                        isSelected
                          ? 'bg-[#C58A06] text-white border-[#9A6700]'
                          : 'bg-[#F4FAFC] text-[#133A42] border-[#B3D5E4]'
                      }`}
                    >
                      {isSelected ? <Check className="w-6 h-6 stroke-[3]" /> : opt.id}
                    </span>
                    <span className="text-xl sm:text-[22px] font-semibold leading-snug pt-1 flex-1">
                      <strong className="mr-1.5">{opt.id}.</strong>
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* RENDERER 3: FILL IN THE BLANK (WORD BANK)                       */}
        {/* =============================================================== */}
        {currentQ.type === 'fill_wordbank' && currentQ.blanks && (
          <div className="space-y-6">
            <div className="bg-[#FFFBEB] rounded-2xl p-5 border-2 border-[#F6CF57]">
              <p className="text-lg font-bold text-[#9A6700] mb-3">
                Khung từ gợi ý (Bấm chọn từ để điền vào ô trống):
              </p>
              <div className="flex flex-wrap gap-3">
                {(currentQ.wordBank ?? []).map((word) => {
                  const usedCount = Object.values(blankValues).filter((v) => v === word).length;
                  return (
                    <button
                      key={word}
                      type="button"
                      disabled={phase !== 'answering'}
                      onClick={() => handleWordBankClick(word)}
                      className={`btn-3d px-4 py-2.5 rounded-xl text-xl font-bold border-2 transition-all ${
                        usedCount > 0
                          ? 'bg-[#E2EDF2] border-[#B3D5E4] text-[#647E87]'
                          : 'bg-white border-[#E0A81E] text-[#133A42] shadow-[0_4px_0_#C58A06] hover:bg-[#FEF3C7]'
                      }`}
                    >
                      {word}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              {currentQ.blanks.map((blank, idx) => {
                const value = blankValues[blank.id] ?? '';
                const isActive = activeBlankId === blank.id;
                const evalOk = lastEval?.detailCorrectMap?.[blank.id];

                return (
                  <div
                    key={blank.id}
                    className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-[#CBE6F2] text-xl sm:text-[22px] font-semibold text-[#133A42] leading-loose flex flex-wrap items-center gap-2.5"
                  >
                    {blank.beforeText && <span>{blank.beforeText}</span>}
                    <button
                      type="button"
                      disabled={phase !== 'answering'}
                      onClick={() => {
                        if (value) {
                          setBlankValues((prev) => ({ ...prev, [blank.id]: '' }));
                        }
                        setActiveBlankId(blank.id);
                      }}
                      className={`inline-flex items-center justify-center min-w-[185px] px-4 py-1.5 rounded-xl border-2 text-xl font-bold transition-all ${
                        phase === 'resolved'
                          ? evalOk
                            ? 'bg-[#EBF9E5] border-[#3E9129] text-[#19470F]'
                            : 'bg-[#FFF1F2] border-[#E11D48] text-[#9F1239]'
                          : isActive
                            ? 'bg-[#E3F5FE] border-[#1B88C0] text-[#0D4361] ring-2 ring-[#38BDF8]'
                            : value
                              ? 'bg-[#FEF7D6] border-[#C58A06] text-[#5C3D02]'
                              : 'bg-[#F8FCFE] border-dashed border-[#6D9EB3] text-[#4B6B74]'
                      }`}
                    >
                      {value || `(${idx + 1}) Bấm chọn từ`}
                    </button>
                    {blank.afterText && <span>{blank.afterText}</span>}
                    {phase === 'resolved' && evalOk === false && (
                      <span className="text-lg font-bold text-[#2E7D32] ml-2">
                        → Đáp án: {blank.displayAnswer}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* RENDERER 4: FILL IN THE BLANK (FREE TEXT)                       */}
        {/* =============================================================== */}
        {currentQ.type === 'fill_free' && currentQ.blanks && (
          <div className="space-y-4">
            {currentQ.blanks.map((blank) => {
              const value = blankValues[blank.id] ?? '';
              const evalOk = lastEval?.detailCorrectMap?.[blank.id];
              return (
                <div
                  key={blank.id}
                  className="p-5 rounded-2xl bg-white border-2 border-[#CBE6F2]"
                >
                  <label
                    htmlFor={`blank-${blank.id}`}
                    className="block text-xl sm:text-[22px] font-semibold text-[#133A42] leading-relaxed mb-3"
                  >
                    {blank.beforeText}{' '}
                    <span className="text-[#1B88C0] underline decoration-dashed underline-offset-4">
                      (...)
                    </span>{' '}
                    {blank.afterText}
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      id={`blank-${blank.id}`}
                      type="text"
                      disabled={phase !== 'answering'}
                      value={value}
                      onChange={(e) =>
                        setBlankValues((prev) => ({ ...prev, [blank.id]: e.target.value }))
                      }
                      placeholder="Nhập từ cần điền..."
                      className={`flex-1 min-w-[240px] px-4 py-3.5 rounded-xl border-2 text-xl font-bold focus:outline-none ${
                        phase === 'resolved'
                          ? evalOk
                            ? 'bg-[#EBF9E5] border-[#3E9129] text-[#19470F]'
                            : 'bg-[#FFF1F2] border-[#E11D48] text-[#9F1239]'
                          : 'bg-[#F8FCFE] border-[#9AC4D6] text-[#133A42] focus:bg-white focus:border-[#1B88C0]'
                      }`}
                    />
                    {phase === 'resolved' && evalOk === false && (
                      <span className="text-lg font-bold text-[#2E7D32]">
                        Đáp án đúng: {blank.displayAnswer}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* =============================================================== */}
        {/* RENDERER 5: MATCHING COLUMNS A - B                              */}
        {/* =============================================================== */}
        {currentQ.type === 'matching' && currentQ.matchingLeft && currentQ.matchingRight && (
          <div className="space-y-4">
            <p className="text-lg font-semibold text-[#355A63]">
              Bước 1: Bấm chọn một mục ở <strong className="text-[#1B88C0]">Cột A</strong> · Bước
              2: Bấm chọn ý tương ứng ở <strong className="text-[#2E7D32]">Cột B</strong> để ghép cặp!
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Column A */}
              <div className="space-y-3">
                <h3 className="font-textbook-avo text-xl font-extrabold text-[#12618C]">
                  Cột A
                </h3>
                {currentQ.matchingLeft.map((leftItem, idx) => {
                  const chosenRight = matchPairs[leftItem.id];
                  const isActive = selectedLeftId === leftItem.id;
                  const evalOk = lastEval?.detailCorrectMap?.[leftItem.id];
                  const colorBadge = MATCH_COLORS[idx % MATCH_COLORS.length];

                  return (
                    <button
                      key={leftItem.id}
                      type="button"
                      disabled={phase !== 'answering'}
                      onClick={() => setSelectedLeftId(leftItem.id)}
                      className={`btn-3d w-full text-left p-4 rounded-2xl border-2 flex items-center justify-between gap-3 transition-all ${
                        phase === 'resolved'
                          ? evalOk
                            ? 'bg-[#EBF9E5] border-[#3E9129] text-[#19470F]'
                            : 'bg-[#FFF1F2] border-[#E11D48] text-[#881337]'
                          : isActive
                            ? 'bg-[#E3F5FE] border-[#1B88C0] text-[#0D4361] shadow-[0_4px_0_#12618C]'
                            : 'bg-white border-[#B3D5E4] text-[#133A42] shadow-[0_4px_0_#A6CCDC]'
                      }`}
                    >
                      <span className="text-xl font-semibold leading-snug">{leftItem.text}</span>
                      <span
                        className={`px-3 py-1 rounded-xl border-2 text-base font-extrabold shrink-0 whitespace-nowrap ${
                          chosenRight
                            ? colorBadge
                            : 'bg-[#F8FCFE] border-dashed border-[#82B3C8] text-[#4B6B74]'
                        }`}
                      >
                        {chosenRight ? `${leftItem.id} – ${chosenRight}` : 'Chưa nối'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Column B */}
              <div className="space-y-3">
                <h3 className="font-textbook-avo text-xl font-extrabold text-[#286619]">
                  Cột B
                </h3>
                {currentQ.matchingRight.map((rightItem) => {
                  const matchedLeftIds = Object.entries(matchPairs)
                    .filter(([, rId]) => rId === rightItem.id)
                    .map(([lId]) => lId);

                  return (
                    <button
                      key={rightItem.id}
                      type="button"
                      disabled={phase !== 'answering'}
                      onClick={() => handleSelectRightMatch(rightItem.id)}
                      className={`btn-3d w-full text-left p-4 rounded-2xl border-2 flex items-center justify-between gap-3 transition-all ${
                        matchedLeftIds.length > 0
                          ? 'bg-[#EBF9E5] border-[#3E9129] text-[#19470F] shadow-[0_4px_0_#286619]'
                          : 'bg-white border-[#B3D5E4] text-[#133A42] hover:bg-[#F3FCEE] hover:border-[#66B046] shadow-[0_4px_0_#A6CCDC]'
                      }`}
                    >
                      <span className="text-xl font-semibold leading-snug">{rightItem.text}</span>
                      {matchedLeftIds.length > 0 && (
                        <span className="text-sm font-extrabold text-[#286619] whitespace-nowrap shrink-0">
                          Đã nối: {matchedLeftIds.join(', ')}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* RENDERER 6: ESSAY (VẬN DỤNG THỰC TIỄN)                          */}
        {/* =============================================================== */}
        {currentQ.type === 'essay' && currentQ.essayParts && (
          <div className="space-y-6">
            {currentQ.essayParts.map((part) => (
              <div
                key={part.id}
                className="p-5 rounded-2xl bg-white border-2 border-[#CBE6F2]"
              >
                <p className="text-lg font-extrabold text-[#12618C] mb-1.5">{part.label}</p>
                <label
                  htmlFor={`essay-${part.id}`}
                  className="block text-xl sm:text-[22px] font-semibold text-[#133A42] leading-relaxed mb-3"
                >
                  {part.prompt}
                </label>
                <textarea
                  id={`essay-${part.id}`}
                  rows={4}
                  disabled={phase !== 'answering'}
                  value={essayParts[part.id] ?? ''}
                  onChange={(e) =>
                    setEssayParts((prev) => ({ ...prev, [part.id]: e.target.value }))
                  }
                  placeholder="Em hãy viết câu trả lời rõ ràng bằng lời của mình vào đây nhé..."
                  className="w-full p-4 rounded-2xl border-2 border-[#9AC4D6] bg-[#F8FCFE] text-xl font-semibold text-[#133A42] placeholder:text-[#7E9BA4] focus:bg-white focus:border-[#1B88C0] focus:outline-none leading-relaxed"
                />

                {phase === 'resolved' && (
                  <div className="mt-4 p-4 rounded-2xl bg-[#EBF9E5] border-2 border-[#9BD47B]">
                    <p className="text-base font-extrabold text-[#286619] mb-1">
                      Đáp án tham khảo chuẩn (Thông tư 27):
                    </p>
                    <p className="text-lg font-semibold text-[#19470F] leading-relaxed">
                      {part.sampleAnswer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Validation warning */}
        {validationMsg && (
          <div
            role="alert"
            className="mt-5 p-4 rounded-2xl bg-[#FFFBEB] border-2 border-[#F6CF57] text-[#784A04] flex items-center gap-3 text-lg font-bold"
          >
            <HelpCircle className="w-6 h-6 shrink-0 text-[#C58A06]" />
            <span>{validationMsg}</span>
          </div>
        )}

        {/* =============================================================== */}
        {/* SECOND-CHANCE RETRY FEEDBACK PANEL (HÌNH ẢNH + ÂM THANH SAI LẦN 1) */}
        {/* =============================================================== */}
        {phase === 'retry_hint' && lastEval && (
          <div
            role="status"
            data-testid="retry-hint-panel"
            className="mt-5 p-5 sm:p-6 rounded-3xl bg-[#FFFBEB] border-2 border-[#E0A81E] shadow-[0_6px_0_#C58A06] animate-gentle-shake"
          >
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <ChickReactionArt mood="retry" />
              <div className="flex-1 text-center sm:text-left">
                <h3 className="font-display text-2xl sm:text-[26px] font-extrabold text-[#854D0E]">
                  Ồ, chưa đúng rồi! Em còn 1 cơ hội trả lời lần 2 nhé!
                </h3>
                <div className="mt-2.5 p-4 rounded-2xl bg-white border-2 border-[#F6CF57]">
                  <p className="text-base font-extrabold text-[#9A6700] mb-1">
                    Gợi ý cơ bản từ Gà Con:
                  </p>
                  <p className="text-lg sm:text-xl font-semibold text-[#133A42] leading-relaxed">
                    {currentQ.hint}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleStartSecondAttempt}
                  className="btn-3d btn-3d-amber mt-4 px-7 py-3.5 rounded-2xl text-lg sm:text-xl font-extrabold inline-flex items-center gap-2"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>Trả lời lại (Lần 2)</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* RESOLVED FEEDBACK PANEL (HÌNH ẢNH + ÂM THANH ĐÚNG HOẶC SAI LẦN 2) */}
        {/* =============================================================== */}
        {phase === 'resolved' && lastEval && (
          <div
            role="status"
            data-testid="resolved-feedback-panel"
            className={`mt-5 p-5 sm:p-6 rounded-3xl border-2 animate-pop-in ${
              lastEval.isCorrect
                ? 'bg-[#EBF9E5] border-[#3E9129] shadow-[0_6px_0_#286619]'
                : 'bg-[#FFF1F2] border-[#E11D48] shadow-[0_6px_0_#BE123C]'
            }`}
          >
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <ChickReactionArt mood={lastEval.isCorrect ? 'correct' : 'wrong'} />
              <div className="flex-1 text-center sm:text-left">
                <h3
                  className={`font-display text-2xl sm:text-[26px] font-extrabold ${
                    lastEval.isCorrect ? 'text-[#1F5313]' : 'text-[#9F1239]'
                  }`}
                >
                  {lastEval.isCorrect
                    ? attemptNum === 1
                      ? 'Chính xác tuyệt đối! Đúng ngay lần đầu tiên!'
                      : 'Hoan hô! Em đã trả lời đúng ở lần thứ 2!'
                    : 'Chưa chính xác rồi! Cùng Gà Con xem lời giải nhé:'}
                </h3>
                <p className="mt-1 text-lg font-bold text-[#355A63]">
                  Điểm câu này:{' '}
                  <span className="font-mono-num text-[#12618C] font-extrabold">
                    {lastEval.earnedPoints}/{lastEval.maxPoints} điểm
                  </span>
                  {dynamicCorrectLabel && (
                    <>
                      <span className="mx-2 text-[#8EB6C7]" aria-hidden="true">·</span>
                      <span className="text-[#1F5313] font-extrabold">
                        Đáp án đúng: {dynamicCorrectLabel}
                      </span>
                    </>
                  )}
                </p>
                <div className="mt-3 p-4 rounded-2xl bg-white border-2 border-[#CBE6F2]">
                  <p className="text-base font-extrabold text-[#12618C] mb-1">
                    Giải thích của Gà Con:
                  </p>
                  <p className="text-lg sm:text-xl font-semibold text-[#133A42] leading-relaxed">
                    {currentQ.explanation}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="btn-3d btn-3d-sky mt-4 px-7 py-3.5 rounded-2xl text-lg sm:text-xl font-extrabold inline-flex items-center gap-2"
                >
                  <span>
                    {currentIdx + 1 < levelQuestions.length
                      ? 'Sang câu tiếp theo'
                      : 'Hoàn thành & Xem kết quả'}
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Primary Action Bar when answering */}
        {phase === 'answering' && (
          <div className="mt-7 pt-5 border-t-2 border-[#CBE6F2] flex flex-wrap items-center justify-between gap-4">
            <p className="text-base sm:text-lg font-semibold text-[#355A63]">
              {attemptNum === 1
                ? 'Hãy đọc kỹ câu hỏi trước khi bấm Kiểm tra nhé!'
                : 'Em đang sử dụng cơ hội trả lời lần 2 sau gợi ý của Gà Con.'}
            </p>
            <button
              type="button"
              onClick={handleCheckAnswer}
              className="btn-3d btn-3d-amber px-8 py-4 rounded-2xl text-xl font-extrabold inline-flex items-center gap-2"
            >
              <CheckCircle2 className="w-6 h-6" />
              <span>{attemptNum === 1 ? 'Kiểm tra đáp án' : 'Nộp câu trả lời (Lần 2)'}</span>
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

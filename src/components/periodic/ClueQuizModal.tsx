import {AlertTriangle, ArrowRight, CheckCircle2, RotateCcw, X, XCircle} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {MathFormula, MathText} from '@/src/components/math/MathText';
import type {CompoundRecord, ElementAtlasData} from '@/src/types/elements';
import {generateClueQuiz} from '@/src/utils/clueQuiz';
import {formatChemistryProse, formatFormulaToLatex} from '@/src/utils/formulaFormat';

interface ClueQuizModalProps {
  atlas: ElementAtlasData;
  candidatePool: CompoundRecord[];
  scopeLabel: string;
  onClose: () => void;
  onOpenDossier: (symbol: string, compoundId: string) => void;
}

const BEST_SCORE_KEY = 'coordatlas_clue_quiz_best';

function readBestScore(): number {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number) {
  try {
    const prev = readBestScore();
    if (score > prev) {
      window.localStorage.setItem(BEST_SCORE_KEY, String(score));
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function ClueQuizModal({
  atlas,
  candidatePool,
  scopeLabel,
  onClose,
  onOpenDossier,
}: ClueQuizModalProps) {
  const [roundSeed, setRoundSeed] = useState<number>(1);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [score, setScore] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(() => readBestScore());
  const [finished, setFinished] = useState<boolean>(false);

  const questions = useMemo(
    () => generateClueQuiz(atlas, candidatePool, 5, roundSeed),
    [atlas, candidatePool, roundSeed]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const activeQuestion = questions[currentIdx];

  const handleSelectOption = (compoundId: string) => {
    if (selectedId !== null || !activeQuestion) return;
    setSelectedId(compoundId);
    if (compoundId === activeQuestion.correctCompoundId) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedId(null);
    } else {
      saveBestScore(score);
      setBestScore((prev) => Math.max(prev, score));
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setRoundSeed((s) => s + 1);
    setCurrentIdx(0);
    setSelectedId(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Clue-to-Compound practice check"
    >
      <div className="bg-surface border border-rule rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-rule pb-4">
          <div>
            <p className="text-xs font-medium text-ink-subtle flex items-center gap-2">
              <span>Clue-to-Compound Practice Check</span>
              <span aria-hidden="true">·</span>
              <span>{scopeLabel}</span>
            </p>
            <h2 className="font-display text-xl font-bold text-ink mt-1">
              {finished
                ? 'Round Complete'
                : `Question ${currentIdx + 1} of ${questions.length}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close practice check"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-surface-subtle cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {finished ? (
          <div className="py-6 text-center space-y-5">
            <div className="space-y-1">
              <p className="font-display text-4xl font-bold text-ink tabular-nums">
                {score} / {questions.length}
              </p>
              <p className="text-sm text-ink-muted">
                {score === questions.length
                  ? 'Perfect diagnostic recall across every complex.'
                  : score >= 3
                  ? 'Solid intuition — review the exam traps for any missed pairs.'
                  : 'Keep practicing! Use the dossiers to lock down key spectroscopic and magnetic cues.'}
              </p>
              {bestScore > 0 && (
                <p className="text-xs font-mono text-ink-subtle tabular-nums pt-1">
                  Best recorded score: {bestScore} / {questions.length}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>New 5-Question Round</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 min-h-[44px] rounded-lg border border-rule bg-surface text-ink text-sm font-semibold hover:bg-surface-subtle transition-colors cursor-pointer"
              >
                Return to Periodic Table
              </button>
            </div>
          </div>
        ) : activeQuestion ? (
          <div className="space-y-5">
            {/* Clues */}
            <div className="bg-surface-subtle rounded-xl p-4 space-y-3">
              <p className="text-xs font-semibold text-ink-subtle">Identify the complex from these clues:</p>
              <dl className="space-y-2.5">
                {activeQuestion.clues.map((clue) => (
                  <div key={clue.label} className="text-sm leading-relaxed">
                    <dt className="font-semibold text-ink inline">{clue.label}: </dt>
                    <dd className="text-ink-muted inline">
                      <MathText text={formatChemistryProse(clue.text)} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* 4 Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeQuestion.options.map((opt) => {
                const isSelected = selectedId === opt.compoundId;
                const isCorrect = opt.compoundId === activeQuestion.correctCompoundId;
                const revealed = selectedId !== null;

                let btnStyle = 'border-rule bg-surface hover:bg-surface-subtle text-ink';
                if (revealed && isCorrect) {
                  btnStyle = 'border-emerald-400 bg-emerald-soft/60 text-ink';
                } else if (revealed && isSelected && !isCorrect) {
                  btnStyle = 'border-rose-400 bg-crimson-soft/60 text-ink';
                } else if (revealed) {
                  btnStyle = 'border-rule bg-canvas text-ink-subtle opacity-65';
                }

                return (
                  <button
                    key={opt.compoundId}
                    type="button"
                    disabled={revealed}
                    onClick={() => handleSelectOption(opt.compoundId)}
                    className={`min-h-[60px] px-4 py-3 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 ${btnStyle} ${
                      revealed ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold overflow-x-auto">
                        <MathFormula latex={opt.formulaLatex} />
                      </div>
                      <div className="text-xs text-ink-subtle mt-0.5 truncate">
                        {opt.elementSymbol}
                      </div>
                    </div>
                    {revealed && isCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-sci shrink-0" aria-label="Correct answer" />
                    )}
                    {revealed && isSelected && !isCorrect && (
                      <XCircle className="w-5 h-5 text-crimson-sci shrink-0" aria-label="Incorrect answer" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Revealed Explanation + Actions */}
            {selectedId !== null && (
              <div className="border-t border-rule pt-4 space-y-3">
                <div className="flex items-start gap-2.5 text-sm">
                  {selectedId === activeQuestion.correctCompoundId ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-sci shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-amber-sci shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div className="space-y-1">
                    <p className="font-semibold text-ink">
                      {selectedId === activeQuestion.correctCompoundId ? (
                        'Correct — exact match.'
                      ) : (
                        <>
                          Not quite — the correct complex is{' '}
                          <MathFormula latex={formatFormulaToLatex(activeQuestion.targetCompound.formula)} />.
                        </>
                      )}
                    </p>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      <MathText text={formatChemistryProse(activeQuestion.targetCompound.coordinationSummary)} />.
                      {activeQuestion.targetCompound.distractorNote ? (
                        <>
                          {' '}
                          <strong className="font-semibold text-ink">Exam trap:</strong>{' '}
                          <MathText text={formatChemistryProse(activeQuestion.targetCompound.distractorNote)} />
                        </>
                      ) : activeQuestion.targetCompound.errataNote ? (
                        <>
                          {' '}
                          <strong className="font-semibold text-ink">Distinction:</strong>{' '}
                          <MathText text={formatChemistryProse(activeQuestion.targetCompound.errataNote)} />
                        </>
                      ) : null}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenDossier(
                        activeQuestion.targetCompound.elementSymbol,
                        activeQuestion.targetCompound.compoundId
                      );
                      onClose();
                    }}
                    className="text-xs font-semibold text-cobalt hover:underline underline-offset-4 cursor-pointer"
                  >
                    Inspect {activeQuestion.targetCompound.elementSymbol} Dossier
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-lg bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <span>{currentIdx + 1 < questions.length ? 'Next Question' : 'View Score'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

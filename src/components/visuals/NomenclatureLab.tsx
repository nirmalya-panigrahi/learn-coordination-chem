import {CheckCircle2, HelpCircle, XCircle} from 'lucide-react';
import {useState} from 'react';
import {MathFormula} from '@/src/components/math/MathText';
import {
  NOMENCLATURE_EXAMPLES,
  checkNomenclatureAnswer,
} from '@/src/utils/foundationsMath';

export function NomenclatureLab() {
  const [selectedId, setSelectedId] = useState<string>(NOMENCLATURE_EXAMPLES[0].id);
  const [attempt, setAttempt] = useState<string>('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [revealed, setRevealed] = useState<boolean>(false);

  const ex = NOMENCLATURE_EXAMPLES.find((e) => e.id === selectedId) ?? NOMENCLATURE_EXAMPLES[0];

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setAttempt('');
    setFeedback('idle');
    setRevealed(false);
  };

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!attempt.trim()) return;
    setFeedback(checkNomenclatureAnswer(ex, attempt) ? 'correct' : 'wrong');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <div>
            <p className="text-xs font-medium text-ink-subtle">Interactive IUPAC Name Builder &amp; Anatomy</p>
            <p className="text-sm font-semibold text-ink">
              {ex.isAnionic ? 'Anionic coordination sphere (−ate suffix)' : 'Cationic / neutral sphere (plain metal name)'}
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-cobalt tabular-nums">
            Oxidation state: {ex.oxidationState}
          </span>
        </div>

        <div className="bg-canvas border border-rule rounded-lg px-5 py-6 text-center overflow-x-auto">
          <div className="text-2xl sm:text-3xl text-ink">
            <MathFormula latex={ex.formulaLatex} display />
          </div>
        </div>

        {/* Name Attempt Input */}
        <form onSubmit={handleCheck} className="space-y-3">
          <label htmlFor="iupac-name-input" className="block text-xs font-semibold text-ink">
            Type the IUPAC name for this complex (case-insensitive)
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="iupac-name-input"
              type="text"
              value={attempt}
              onChange={(e) => {
                setAttempt(e.target.value);
                if (feedback !== 'idle') setFeedback('idle');
              }}
              placeholder="e.g. tetraamminedichloridocobalt(III) chloride"
              className="flex-1 min-h-[44px] px-3.5 rounded-lg border border-rule bg-canvas text-sm text-ink focus:outline-none focus:ring-2 focus:ring-cobalt/40"
            />
            <button
              type="submit"
              className="px-4 min-h-[44px] rounded-lg bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Check Name
            </button>
            <button
              type="button"
              onClick={() => setRevealed((r) => !r)}
              className="px-3.5 min-h-[44px] rounded-lg border border-rule bg-surface hover:bg-surface-subtle text-ink text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{revealed ? 'Hide Answer' : 'Show Breakdown'}</span>
            </button>
          </div>
        </form>

        {feedback === 'correct' && (
          <div className="flex items-start gap-2.5 bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-lg p-3 text-sm" role="status">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" aria-hidden="true" />
            <span>Exact match! <strong className="font-mono text-xs">{ex.iupacName}</strong></span>
          </div>
        )}
        {feedback === 'wrong' && (
          <div className="flex items-start gap-2.5 bg-rose-50 border border-rose-200 text-rose-950 rounded-lg p-3 text-sm" role="status">
            <XCircle className="w-4 h-4 text-rose-700 mt-0.5 shrink-0" aria-hidden="true" />
            <span>Not quite — check ligand alphabetical order, <em>-ido</em> / <em>bis/tris</em> prefixes, and oxidation state ({ex.oxidationState}). Click <strong>Show Breakdown</strong> if stuck.</span>
          </div>
        )}

        {(revealed || feedback === 'correct') && (
          <div className="border-t border-rule pt-4 space-y-3">
            <p className="font-mono text-sm font-semibold text-cobalt break-words">{ex.iupacName}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ex.ligandTokens.map((tok) => (
                <div key={tok.label} className="bg-canvas border border-rule rounded-lg p-3 space-y-1">
                  <p className="font-mono text-xs font-semibold text-ink">{tok.label}</p>
                  <p className="text-xs text-ink-muted leading-relaxed">{tok.ruleNote}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Selector Deck */}
      <div className="lg:col-span-4 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-4">
        <p className="text-xs font-medium text-ink-subtle">Choose a Complex to Practice</p>
        <div className="space-y-1.5" role="group" aria-label="Select nomenclature complex">
          {NOMENCLATURE_EXAMPLES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full text-left px-3 py-2.5 min-h-[42px] rounded-lg border text-xs font-mono font-semibold transition-colors cursor-pointer ${
                item.id === ex.id
                  ? 'bg-ink text-white border-ink'
                  : 'bg-canvas text-ink border-rule hover:bg-surface-subtle'
              }`}
            >
              {item.formulaPlain}
            </button>
          ))}
        </div>

        <p className="mt-auto text-xs text-ink-muted leading-relaxed bg-canvas border border-rule rounded-lg p-3">
          <strong className="text-ink">Key trap: </strong>
          {ex.trapNote}
        </p>
      </div>
    </div>
  );
}

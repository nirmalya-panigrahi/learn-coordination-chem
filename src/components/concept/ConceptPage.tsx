import {AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Compass, RotateCcw, ShieldCheck} from 'lucide-react';
import {VisualLabSwitch} from '@/src/components/concept/VisualLabSwitch';
import {MathFormula, MathText} from '@/src/components/math/MathText';
import {LEMMA_GUIDES} from '@/src/data/lemmaGuides';
import type {FlattenedLemmaEntry} from '@/src/types/curriculum';
import type {LabPreset} from '@/src/types/elements';
import {formatChemistryProse, formatFormulaToLatex} from '@/src/utils/formulaFormat';
import {SEQUENCE_CONNECTIONS} from '@/src/utils/learningSequence';

interface ConceptPageProps {
  entry: FlattenedLemmaEntry;
  totalPages: number;
  prevEntry: FlattenedLemmaEntry | null;
  nextEntry: FlattenedLemmaEntry | null;
  onNavigate: (lemmaId: string) => void;
  activeLabPreset?: LabPreset | null;
  onReturnToDossier?: (symbol: string, compoundId: string) => void;
  onClearPreset?: () => void;
}

export function ConceptPage({
  entry,
  totalPages,
  prevEntry,
  nextEntry,
  onNavigate,
  activeLabPreset,
  onReturnToDossier,
  onClearPreset,
}: ConceptPageProps) {
  const {lemma} = entry;
  const guide = LEMMA_GUIDES[lemma.id];
  const connection = SEQUENCE_CONNECTIONS[lemma.id];
  const matchingPreset = activeLabPreset?.lemmaId === lemma.id ? activeLabPreset : null;

  const invariants = guide?.invariantsMath ?? lemma.key_invariants;
  const boundaries = guide?.boundaryLimitsMath ?? lemma.degenerate_and_boundary_limits;
  const useCases = guide?.useCasesMath ?? lemma.icho_problem_use_cases;
  const pitfalls = guide?.pitfallsMath ?? lemma.common_pitfalls;

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 space-y-12">
      {/* Focused Single-Concept Hero Header */}
      <header className="max-w-4xl space-y-4">
        <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.5rem] font-bold tracking-tight text-ink leading-[1.12]">
          {guide?.pageHeadline ?? lemma.title}
        </h1>

        <p className="text-base sm:text-[17px] text-ink-muted leading-[1.72] max-w-[70ch]">
          <MathText text={guide?.plainSummary ?? lemma.statement} />
        </p>

        {guide?.leadEquation && (
          <div className="pt-2 overflow-x-auto">
            <div className="inline-block bg-surface border border-rule rounded-xl px-5 py-3 text-ink">
              <MathFormula latex={guide.leadEquation} display />
            </div>
          </div>
        )}
      </header>

      {/* Primary Interactive Graphic Stage */}
      <section aria-label="Interactive concept graphic" className="space-y-3">
        {matchingPreset && (
          <div className="bg-cobalt-soft/45 border border-sky-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 text-sm">
              <p className="font-semibold text-ink">
                Loaded preset:{' '}
                <span className="text-cobalt">
                  <MathFormula latex={formatFormulaToLatex(matchingPreset.formula)} />
                </span>
              </p>
              {matchingPreset.note && (
                <p className="text-xs text-ink-muted leading-relaxed">
                  <MathText text={formatChemistryProse(matchingPreset.note)} />
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onReturnToDossier && (
                <button
                  type="button"
                  onClick={() => onReturnToDossier(matchingPreset.elementSymbol, matchingPreset.compoundId)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-sky-200 bg-surface text-ink text-xs font-semibold hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back to {matchingPreset.elementSymbol} Dossier</span>
                </button>
              )}
              {onClearPreset && (
                <button
                  type="button"
                  onClick={onClearPreset}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-ink-muted hover:text-ink text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Dismiss</span>
                </button>
              )}
            </div>
          </div>
        )}
        <VisualLabSwitch lemmaId={lemma.id} presetParams={matchingPreset?.params} />
      </section>

      {/* Key Mathematical Terms Glossary (Hairline-divided, clean unboxed look) */}
      {guide?.termDictionary && guide.termDictionary.length > 0 && (
        <section aria-labelledby="symbols-heading" className="border-t border-rule pt-10 space-y-5">
          <div>
            <h2 id="symbols-heading" className="font-display text-xl sm:text-2xl font-semibold text-ink">
              Key Symbols &amp; Notation
            </h2>
            <p className="text-sm text-ink-muted mt-1">
              A quick translation of every variable used in the graphic and equations above.
            </p>
          </div>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5">
            {guide.termDictionary.map((item) => (
              <div key={item.symbol} className="pb-4 border-b border-rule/80 flex items-baseline gap-4">
                <dt className="min-w-[92px] sm:min-w-[116px] shrink-0 font-semibold text-cobalt">
                  <MathFormula latex={item.symbol} />
                </dt>
                <dd className="text-sm text-ink-muted leading-relaxed">
                  <MathText text={item.meaning} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Deep Step-by-Step Explanation */}
      {guide?.steps && guide.steps.length > 0 && (
        <section aria-labelledby="breakdown-heading" className="border-t border-rule pt-10 space-y-7">
          <div className="max-w-3xl space-y-2">
            <h2 id="breakdown-heading" className="font-display text-xl sm:text-2xl font-semibold text-ink">
              Understanding the Concept Step by Step
            </h2>
            {guide.formattedStatement && (
              <p className="text-[15px] text-ink-subtle leading-[1.68]">
                <MathText text={guide.formattedStatement} />
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-9">
            {guide.steps.map((step, sIdx) => (
              <div key={step.title} className="space-y-3">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs font-semibold tabular-nums text-cobalt shrink-0">
                    0{sIdx + 1}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-ink leading-snug">
                    <MathText text={step.title} />
                  </h3>
                </div>
                <p className="text-[15px] text-ink-muted leading-[1.72] max-w-[64ch]">
                  <MathText text={step.explanation} />
                </p>
                {step.formula && (
                  <div className="bg-surface-subtle rounded-lg px-4 py-2.5 overflow-x-auto text-sm text-ink">
                    <MathFormula latex={step.formula} display />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Invariants & Boundary Limits */}
      <section aria-label="Invariants and boundary limits" className="border-t border-rule pt-10 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
        <div className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-sci shrink-0" aria-hidden="true" />
              <span>Rules That Always Hold</span>
            </h2>
            <p className="text-xs text-ink-subtle mt-1">
              Mathematical invariants that stay true no matter how you move the sliders.
            </p>
          </div>
          <ul className="space-y-3 divide-y divide-rule/70">
            {invariants.map((item) => (
              <li key={item} className="pt-3 first:pt-0 text-[15px] text-ink-muted leading-[1.68]">
                <MathText text={item} />
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink flex items-center gap-2.5">
              <Compass className="w-5 h-5 text-cobalt shrink-0" aria-hidden="true" />
              <span>Boundary &amp; Special Limits</span>
            </h2>
            <p className="text-xs text-ink-subtle mt-1">
              Extreme cases where the usual trend flattens out, resets, or switches behavior.
            </p>
          </div>
          <ul className="space-y-3 divide-y divide-rule/70">
            {boundaries.map((item) => (
              <li key={item} className="pt-3 first:pt-0 text-[15px] text-ink-muted leading-[1.68]">
                <MathText text={item} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Problem-Solving Use Cases & Common Pitfalls */}
      <section aria-label="Problem applications and pitfalls" className="border-t border-rule pt-10 grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="bg-surface border border-rule rounded-xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-sci shrink-0" aria-hidden="true" />
              <span>Where This Appears in Problems</span>
            </h2>
            <p className="text-xs text-ink-subtle mt-1">
              Common ways you will use this rule to decode data or predict outcomes.
            </p>
          </div>
          <ul className="space-y-3">
            {useCases.map((item) => (
              <li key={item} className="text-[15px] text-ink-muted leading-[1.68]">
                <MathText text={item} />
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-amber-soft/35 border border-amber-200 rounded-xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-sci shrink-0" aria-hidden="true" />
              <span>Common Pitfalls to Avoid</span>
            </h2>
            <p className="text-xs text-ink-muted mt-1">
              Frequent shortcuts or mix-ups that lead to the wrong prediction.
            </p>
          </div>
          <ul className="space-y-3">
            {pitfalls.map((item) => (
              <li key={item} className="text-[15px] text-ink-muted leading-[1.68]">
                <MathText text={item} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Connected Sequence Context */}
      {connection && (
        <section aria-label="How this concept connects" className="border-t border-rule pt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-ink-subtle">Where This Comes From</p>
            <p className="text-sm text-ink-muted leading-relaxed">
              <MathText text={connection.fromPrev} />
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-cobalt">What It Unlocks Next</p>
            <p className="text-sm text-ink-muted leading-relaxed">
              <MathText text={connection.toNext} />
            </p>
          </div>
        </section>
      )}

      {/* Sequential Book-Like Page Navigation */}
      <nav aria-label="Concept page pagination" className="border-t border-rule pt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {prevEntry ? (
          <button
            type="button"
            onClick={() => onNavigate(prevEntry.lemma.id)}
            className="inline-flex items-center gap-3 px-4 py-3 min-h-[48px] rounded-xl border border-rule bg-surface hover:bg-surface-subtle text-left transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-ink-subtle shrink-0" aria-hidden="true" />
            <div>
              <div className="text-xs text-ink-subtle">Previous Concept</div>
              <div className="text-sm font-semibold text-ink">
                {LEMMA_GUIDES[prevEntry.lemma.id]?.shortTabTitle ?? prevEntry.lemma.title}
              </div>
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextEntry ? (
          <button
            type="button"
            onClick={() => onNavigate(nextEntry.lemma.id)}
            className="inline-flex items-center justify-end gap-3 px-4 py-3 min-h-[48px] rounded-xl border border-rule bg-ink text-white hover:bg-slate-800 text-right transition-colors cursor-pointer"
          >
            <div>
              <div className="text-xs text-slate-300">Next Concept</div>
              <div className="text-sm font-semibold">
                {LEMMA_GUIDES[nextEntry.lemma.id]?.shortTabTitle ?? nextEntry.lemma.title}
              </div>
            </div>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        ) : (
          <div />
        )}
      </nav>
    </article>
  );
}

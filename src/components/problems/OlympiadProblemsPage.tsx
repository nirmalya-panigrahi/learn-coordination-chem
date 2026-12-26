import {CheckCircle2, ChevronDown, ChevronUp, Lightbulb, XCircle} from 'lucide-react';
import {useMemo, useState} from 'react';
import {MathFormula, MathText} from '@/src/components/math/MathText';
import {
  OLYMPIAD_PROBLEMS,
  type OlympiadProblem,
  type ProblemCategory,
} from '@/src/data/olympiadProblems';

const CATEGORIES: Array<'All' | ProblemCategory> = [
  'All',
  'Spectra',
  'Magnetism',
  'Equilibria',
  '18e⁻ & Structure',
  'Kinetics',
];

function ProblemCard({
  problem,
  solved,
  onMarkSolved,
}: {
  problem: OlympiadProblem;
  solved: boolean;
  onMarkSolved: (id: string) => void;
}) {
  const [input, setInput] = useState<string>('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong' | 'invalid'>('idle');
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showSolution, setShowSolution] = useState<boolean>(false);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = input.trim().replace(/,/g, '').replace(/−/g, '-');
    const parsed = Number.parseFloat(cleaned);
    if (!cleaned || Number.isNaN(parsed) || !Number.isFinite(parsed)) {
      setStatus('invalid');
      return;
    }
    if (Math.abs(parsed - problem.answerValue) <= problem.tolerance) {
      setStatus('correct');
      onMarkSolved(problem.id);
    } else {
      setStatus('wrong');
    }
  };

  return (
    <article
      className={`bg-surface border rounded-xl p-5 sm:p-6 space-y-5 transition-colors ${
        solved ? 'border-emerald-300' : 'border-rule'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-rule pb-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="font-semibold text-cobalt">{problem.code}</span>
            <span className="text-ink-subtle">·</span>
            <span className="text-ink-muted">{problem.category}</span>
            <span className="text-ink-subtle">·</span>
            <span className="text-ink-subtle">{problem.difficulty}</span>
          </div>
          <h2 className="font-display text-xl font-semibold text-ink leading-snug">
            {problem.title}
          </h2>
        </div>
        {solved && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            Solved
          </span>
        )}
      </div>

      <p className="text-[15px] text-ink leading-[1.72]">
        <MathText text={problem.prompt} />
      </p>

      <form onSubmit={handleCheck} className="flex flex-col sm:flex-row sm:items-end gap-3">
        <div className="flex-1 space-y-1">
          <label htmlFor={`ans-${problem.id}`} className="block text-xs font-medium text-ink-muted">
            {problem.questionLabel} ({problem.unit})
          </label>
          <input
            id={`ans-${problem.id}`}
            type="text"
            inputMode="decimal"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              if (status !== 'idle') setStatus('idle');
            }}
            placeholder={`Enter number in ${problem.unit}`}
            className="w-full min-h-[44px] px-3.5 rounded-lg border border-rule bg-canvas text-sm font-mono text-ink focus:outline-none focus:ring-2 focus:ring-cobalt/40"
          />
        </div>
        <button
          type="submit"
          className="px-4 min-h-[44px] rounded-lg bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Check Answer
        </button>
        <button
          type="button"
          onClick={() => setShowHint((v) => !v)}
          className="px-3.5 min-h-[44px] rounded-lg border border-rule bg-canvas hover:bg-surface-subtle text-ink text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Lightbulb className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
          <span>{showHint ? 'Hide Hint' : 'Hint'}</span>
        </button>
        <button
          type="button"
          onClick={() => setShowSolution((v) => !v)}
          aria-expanded={showSolution}
          className="px-3.5 min-h-[44px] rounded-lg border border-rule bg-canvas hover:bg-surface-subtle text-cobalt text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{showSolution ? 'Hide Derivation' : 'Worked Solution'}</span>
          {showSolution ? (
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>
      </form>

      {status === 'correct' && (
        <div className="flex items-start gap-2.5 bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-lg p-3 text-sm" role="status">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            Correct! Accepted answer: <strong className="font-mono">{problem.answerValue} {problem.unit}</strong> (±{problem.tolerance}).
          </span>
        </div>
      )}
      {status === 'wrong' && (
        <div className="flex items-start gap-2.5 bg-rose-50 border border-rose-200 text-rose-950 rounded-lg p-3 text-sm" role="status">
          <XCircle className="w-4 h-4 text-rose-700 mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            Close, but outside ±{problem.tolerance} {problem.unit}. Check signs and unit conversions, or open the Hint / Worked Solution.
          </span>
        </div>
      )}
      {status === 'invalid' && (
        <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 text-amber-950 rounded-lg p-3 text-sm" role="status">
          <Lightbulb className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" aria-hidden="true" />
          <span>Enter a numeric value only (without units). Use a leading minus sign if negative.</span>
        </div>
      )}

      {showHint && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3.5 text-sm text-amber-950 leading-relaxed">
          <strong className="font-semibold text-amber-900">Hint: </strong>
          {problem.hint}
        </div>
      )}

      {showSolution && (
        <div className="border-t border-rule pt-4 space-y-3">
          <p className="text-xs font-semibold tracking-wide text-ink-subtle uppercase">
            Step-by-Step Derivation · {problem.sourceTag}
          </p>
          <ol className="space-y-3">
            {problem.steps.map((st, idx) => (
              <li key={st.label} className="bg-canvas border border-rule rounded-lg p-4 space-y-2">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-xs font-semibold text-cobalt tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="text-sm font-semibold text-ink">{st.label}</h3>
                </div>
                {st.math && (
                  <div className="bg-surface border border-rule rounded-md px-3.5 py-2 overflow-x-auto text-sm text-ink">
                    <MathFormula latex={st.math} display />
                  </div>
                )}
                <p className="text-xs text-ink-muted leading-relaxed">{st.note}</p>
              </li>
            ))}
          </ol>
          <p className="text-xs font-mono text-emerald-800 pt-1">
            Final value: {problem.answerValue} {problem.unit}
          </p>
        </div>
      )}
    </article>
  );
}

const STORAGE_KEY = 'coordatlas_solved_problems_v1';

function loadSolved(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function OlympiadProblemsPage() {
  const [category, setCategory] = useState<'All' | ProblemCategory>('All');
  const [solvedIds, setSolvedIds] = useState<string[]>(() => loadSolved());

  const handleMarkSolved = (id: string) => {
    setSolvedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const filtered = useMemo(
    () =>
      category === 'All'
        ? OLYMPIAD_PROBLEMS
        : OLYMPIAD_PROBLEMS.filter((p) => p.category === category),
    [category]
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 space-y-8">
      <header className="border-b border-rule pb-6 space-y-3">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
          Worked Olympiad Numerical Problems
        </h1>
        <p className="text-[15px] text-ink-muted leading-relaxed max-w-[66ch]">
          Practice quantitative coordination chemistry problems with instant tolerance-checked numeric verification, targeted hints, and complete step-by-step KaTeX derivations.
        </p>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter problems by topic">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 min-h-[38px] rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? 'bg-ink text-white border-ink'
                    : 'bg-surface text-ink-muted border-rule hover:bg-surface-subtle hover:text-ink'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
            Progress: {solvedIds.length} / {OLYMPIAD_PROBLEMS.length} solved
          </span>
        </div>
      </header>

      <div className="space-y-6">
        {filtered.map((problem) => (
          <ProblemCard
            key={problem.id}
            problem={problem}
            solved={solvedIds.includes(problem.id)}
            onMarkSolved={handleMarkSolved}
          />
        ))}
      </div>
    </div>
  );
}

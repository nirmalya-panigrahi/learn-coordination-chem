import {PERIODIC_TABLE_118} from '@/src/data/periodicTable118';
import type {ElementAtlasData, PeriodicElementMeta} from '@/src/types/elements';

interface PeriodicTableGridProps {
  atlas: ElementAtlasData;
  matchingSymbols: Set<string>;
  hasActiveFilter: boolean;
  onSelectElement: (symbol: string) => void;
}

const BLOCK_ACCENT_BORDER: Record<PeriodicElementMeta['block'], string> = {
  s: 'border-amber-300/90 bg-amber-soft/35 hover:bg-amber-soft/70',
  p: 'border-emerald-300/90 bg-emerald-soft/35 hover:bg-emerald-soft/70',
  d: 'border-sky-300 bg-cobalt-soft/45 hover:bg-cobalt-soft/85',
  f: 'border-slate-300 bg-surface-subtle hover:bg-slate-200/80',
};

export function PeriodicTableGrid({
  atlas,
  matchingSymbols,
  hasActiveFilter,
  onSelectElement,
}: PeriodicTableGridProps) {
  return (
    <div className="bg-surface border border-rule rounded-xl p-3 sm:p-5 overflow-x-auto">
      <div
        className="grid gap-1 min-w-[820px]"
        style={{
          gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
          gridTemplateRows: 'repeat(7, minmax(52px, auto)) 18px repeat(2, minmax(52px, auto))',
        }}
        role="grid"
        aria-label="Full 118-element IUPAC periodic table highlighting coordination chemistry coverage"
      >
        {/* F-block range markers in main table row 6/7 col 3 */}
        <div
          style={{gridRow: 6, gridColumn: 3}}
          className="rounded-md border border-dashed border-rule-strong/70 flex flex-col items-center justify-center text-[9.5px] font-mono text-ink-subtle select-none"
          aria-hidden="true"
        >
          <span>57–71</span>
          <span>La–Lu</span>
        </div>
        <div
          style={{gridRow: 7, gridColumn: 3}}
          className="rounded-md border border-dashed border-rule-strong/70 flex flex-col items-center justify-center text-[9.5px] font-mono text-ink-subtle select-none"
          aria-hidden="true"
        >
          <span>89–103</span>
          <span>Ac–Lr</span>
        </div>

        {/* Series row captions left of f-block */}
        <div
          style={{gridRow: 9, gridColumn: '1 / span 3'}}
          className="flex items-center justify-end pr-2 text-[11px] font-medium text-ink-subtle select-none"
        >
          Lanthanides (4f)
        </div>
        <div
          style={{gridRow: 10, gridColumn: '1 / span 3'}}
          className="flex items-center justify-end pr-2 text-[11px] font-medium text-ink-subtle select-none"
        >
          Actinides (5f)
        </div>

        {PERIODIC_TABLE_118.map((el) => {
          const atlasRec = atlas.elementsBySymbol[el.symbol];
          const isCovered = Boolean(atlasRec);
          const isMatch = isCovered && matchingSymbols.has(el.symbol);
          const isHighlighted = isCovered && (hasActiveFilter ? isMatch : true);
          const count = atlasRec?.compounds.length ?? 0;

          if (!isCovered) {
            return (
              <div
                key={el.symbol}
                style={{gridRow: el.gridRow, gridColumn: el.gridCol}}
                title={`${el.name} (${el.z}) — No coordination complex in this dataset`}
                className="rounded-md border border-rule/60 bg-canvas/70 opacity-40 px-1 py-1 flex flex-col items-center justify-center text-center select-none"
                aria-label={`${el.name}, atomic number ${el.z}, not covered`}
              >
                <span className="text-[8.5px] font-mono tabular-nums text-ink-subtle leading-none self-start">
                  {el.z}
                </span>
                <span className="font-display text-[13px] font-semibold text-ink-muted leading-tight mt-0.5">
                  {el.symbol}
                </span>
              </div>
            );
          }

          const stateClass = hasActiveFilter
            ? isMatch
              ? 'border-cobalt bg-cobalt text-white shadow-sm hover:bg-sky-800'
              : 'border-rule bg-surface opacity-35 text-ink-muted hover:opacity-75'
            : `${BLOCK_ACCENT_BORDER[el.block]} text-ink`;

          return (
            <button
              key={el.symbol}
              type="button"
              style={{gridRow: el.gridRow, gridColumn: el.gridCol}}
              onClick={() => onSelectElement(el.symbol)}
              title={`${el.name} (${el.z}) — ${count} complex${count === 1 ? '' : 'es'}`}
              aria-label={`${el.name} (${el.symbol}), atomic number ${el.z}, ${count} coordination complex${count === 1 ? '' : 'es'}${isHighlighted ? '' : ', filtered out'}`}
              className={`rounded-md border px-1 py-1 min-h-[52px] flex flex-col items-center justify-between text-center transition-all duration-150 cursor-pointer ${stateClass}`}
            >
              <span
                className={`w-full flex items-center justify-between text-[8.5px] font-mono tabular-nums leading-none ${
                  hasActiveFilter && isMatch ? 'text-sky-100' : 'text-ink-subtle'
                }`}
              >
                <span>{el.z}</span>
                {count > 1 && (
                  <span
                    className={`font-semibold ${
                      hasActiveFilter && isMatch ? 'text-white' : 'text-cobalt'
                    }`}
                  >
                    ×{count}
                  </span>
                )}
              </span>
              <span className="font-display text-[15px] font-bold leading-none">
                {el.symbol}
              </span>
              <span
                className={`text-[7.5px] leading-none truncate w-full ${
                  hasActiveFilter && isMatch ? 'text-sky-100' : 'text-ink-subtle'
                }`}
              >
                {el.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Block legend */}
      <div className="mt-4 pt-3 border-t border-rule flex flex-wrap items-center justify-between gap-3 text-[11px] text-ink-subtle">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm border border-sky-300 bg-cobalt-soft/60 inline-block" aria-hidden="true" />
            <span>d-block</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm border border-slate-300 bg-surface-subtle inline-block" aria-hidden="true" />
            <span>f-block</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm border border-emerald-300 bg-emerald-soft/50 inline-block" aria-hidden="true" />
            <span>p-block</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm border border-amber-300 bg-amber-soft/50 inline-block" aria-hidden="true" />
            <span>s-block</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm border border-rule bg-canvas opacity-50 inline-block" aria-hidden="true" />
            <span>Not in dataset</span>
          </span>
        </div>
        <span className="font-mono text-[10.5px]">×n denotes multiple flagship complexes</span>
      </div>
    </div>
  );
}

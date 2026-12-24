import {
  AlertCircle,
  ArrowRight,
  HelpCircle,
  LayoutGrid,
  List,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {ClueQuizModal} from '@/src/components/periodic/ClueQuizModal';
import {PeriodicTableGrid} from '@/src/components/periodic/PeriodicTableGrid';
import {LEMMA_GUIDES} from '@/src/data/lemmaGuides';
import type {CompoundPropertyTag, ElementAtlasData} from '@/src/types/elements';
import {filterAtlas} from '@/src/utils/elementAtlasMerger';
import {SEQUENCE_ORDER} from '@/src/utils/learningSequence';

interface PeriodicTablePageProps {
  atlas: ElementAtlasData | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectElement: (symbol: string, compoundId?: string) => void;
}

const PROPERTY_FILTERS: Array<{id: CompoundPropertyTag; label: string}> = [
  {id: 'bioinorganic', label: 'Bioinorganic'},
  {id: 'isomers', label: 'Isomers & Symmetry'},
  {id: 'redox', label: 'Redox Data'},
  {id: 'exam_trap', label: 'Exam Traps'},
  {id: 'diamagnetic', label: 'Diamagnetic'},
  {id: 'paramagnetic', label: 'Paramagnetic'},
];

export function PeriodicTablePage({
  atlas,
  loading,
  error,
  onRetry,
  onSelectElement,
}: PeriodicTablePageProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lemmaId, setLemmaId] = useState<string | null>(null);
  const [propertyTag, setPropertyTag] = useState<CompoundPropertyTag | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'list'>('table');
  const [quizOpen, setQuizOpen] = useState<boolean>(false);

  const filterResult = useMemo(() => {
    if (!atlas) {
      return {matchingSymbols: new Set<string>(), matchingCompounds: [], hasActiveFilter: false};
    }
    return filterAtlas(atlas, {searchQuery, lemmaId, propertyTag});
  }, [atlas, searchQuery, lemmaId, propertyTag]);

  const orderedLemmas = useMemo(() => {
    return SEQUENCE_ORDER.map((id, idx) => ({
      id,
      label: `${String(idx + 1).padStart(2, '0')} · ${LEMMA_GUIDES[id]?.shortTabTitle ?? atlas?.lemmaTitlesById[id] ?? id}`,
    }));
  }, [atlas]);

  const clearFilters = () => {
    setSearchQuery('');
    setLemmaId(null);
    setPropertyTag(null);
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-24 flex flex-col items-center justify-center gap-3 text-center">
        <Loader2 className="w-7 h-7 text-cobalt animate-spin" aria-hidden="true" />
        <p className="text-sm font-medium text-ink">Loading periodic element dossiers…</p>
      </div>
    );
  }

  if (error || !atlas) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-20 flex items-center justify-center">
        <div className="max-w-md w-full bg-surface border border-rule rounded-xl p-8 text-center space-y-4">
          <AlertCircle className="w-8 h-8 text-crimson-sci mx-auto" aria-hidden="true" />
          <h1 className="font-display text-xl font-semibold text-ink">
            Unable to Load Periodic Table Data
          </h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            {error ?? 'The element dataset files could not be loaded.'}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

  const handleElementClick = (symbol: string) => {
    if (filterResult.hasActiveFilter) {
      const firstMatching = filterResult.matchingCompounds.find((c) => c.elementSymbol === symbol);
      if (firstMatching) {
        onSelectElement(symbol, firstMatching.compoundId);
        return;
      }
    }
    onSelectElement(symbol);
  };

  const listSymbols = atlas.coveredSymbols.filter((sym) =>
    filterResult.hasActiveFilter ? filterResult.matchingSymbols.has(sym) : true
  );

  const quizScopeLabel = filterResult.hasActiveFilter
    ? filterResult.matchingCompounds.length >= 4
      ? `${filterResult.matchingCompounds.length} filtered complexes`
      : 'All complexes (filter too small)'
    : `All ${atlas.allCompounds.length} complexes`;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 space-y-6">
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-rule pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-ink-subtle flex flex-wrap items-center gap-x-2">
            <span>Element Atlas</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {atlas.coveredSymbols.length} covered elements · {atlas.allCompounds.length} complexes
            </span>
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink leading-tight">
            Interactive Periodic Table
          </h1>
          <p className="text-[15px] text-ink-muted leading-relaxed">
            Click any highlighted element to open its full dossier of Olympiad complexes, spectroscopy cues, redox shifts, exam traps, and linked interactive labs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setQuizOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
        >
          <HelpCircle className="w-4 h-4" aria-hidden="true" />
          <span>Practice Check</span>
        </button>
      </header>

      {/* Filter & Search Toolbar */}
      <section aria-label="Filter periodic table elements" className="bg-surface border border-rule rounded-xl p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search element, formula, or name (e.g. Fe, EDTA, MnO4)…"
              aria-label="Search elements or compounds"
              className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-lg border border-rule bg-canvas text-sm text-ink placeholder:text-ink-subtle focus:bg-surface transition-colors"
            />
          </div>

          {/* Concept / Lemma Selector */}
          <div className="md:col-span-4">
            <select
              value={lemmaId ?? ''}
              onChange={(e) => setLemmaId(e.target.value || null)}
              aria-label="Filter by linked concept"
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-rule bg-canvas text-sm text-ink focus:bg-surface cursor-pointer"
            >
              <option value="">All 12 Concepts (No Concept Filter)</option>
              {orderedLemmas.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          {/* View Toggle (Table vs List for mobile friendliness) */}
          <div className="md:col-span-3 flex items-center justify-end gap-2">
            <div className="inline-flex items-center gap-1 p-1 bg-surface-subtle rounded-lg" role="group" aria-label="Switch periodic table view">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-pressed={viewMode === 'table'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'table' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Table</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-pressed={viewMode === 'list'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'list' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <List className="w-3.5 h-3.5" aria-hidden="true" />
                <span>List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Property Highlight Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by chemical property">
            {PROPERTY_FILTERS.map((pf) => {
              const active = propertyTag === pf.id;
              return (
                <button
                  key={pf.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPropertyTag(active ? null : pf.id)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'bg-cobalt text-white border-cobalt'
                      : 'bg-canvas text-ink-muted border-rule hover:text-ink hover:bg-surface-subtle'
                  }`}
                >
                  {pf.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="font-mono tabular-nums text-ink-subtle">
              {filterResult.hasActiveFilter
                ? `${filterResult.matchingSymbols.size} elements · ${filterResult.matchingCompounds.length} complexes match`
                : `Showing all ${atlas.coveredSymbols.length} covered elements`}
            </span>
            {filterResult.hasActiveFilter && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-cobalt font-semibold hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Empty Filter Recovery State */}
      {filterResult.hasActiveFilter && filterResult.matchingSymbols.size === 0 ? (
        <div className="bg-surface border border-rule rounded-xl p-10 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-ink">No matching elements or complexes</p>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            Try widening your search query or clearing the active concept/property filter.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-lg bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Clear All Filters</span>
          </button>
        </div>
      ) : viewMode === 'table' ? (
        <PeriodicTableGrid
          atlas={atlas}
          matchingSymbols={filterResult.matchingSymbols}
          hasActiveFilter={filterResult.hasActiveFilter}
          onSelectElement={handleElementClick}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {listSymbols.map((sym) => {
            const rec = atlas.elementsBySymbol[sym];
            return (
              <button
                key={sym}
                type="button"
                onClick={() => handleElementClick(sym)}
                className="bg-surface border border-rule rounded-xl p-4 text-left hover:bg-surface-subtle transition-colors flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-mono tabular-nums text-ink-subtle">
                      Z = {rec.meta.z} · {rec.meta.series}
                    </p>
                    <h2 className="font-display text-xl font-bold text-ink leading-snug mt-0.5">
                      {rec.meta.symbol} — {rec.meta.name}
                    </h2>
                  </div>
                  <ArrowRight className="w-4 h-4 text-ink-subtle shrink-0 mt-1" aria-hidden="true" />
                </div>
                <p className="text-xs text-ink-muted line-clamp-2">
                  {rec.compounds.map((c) => c.formula).join(' · ')}
                </p>
                <p className="text-[11px] font-mono tabular-nums text-cobalt font-semibold">
                  {rec.compounds.length} complex{rec.compounds.length === 1 ? '' : 'es'} · {rec.linkedLemmaIds.length} concept{rec.linkedLemmaIds.length === 1 ? '' : 's'}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {quizOpen && (
        <ClueQuizModal
          atlas={atlas}
          candidatePool={
            filterResult.hasActiveFilter ? filterResult.matchingCompounds : atlas.allCompounds
          }
          scopeLabel={quizScopeLabel}
          onClose={() => setQuizOpen(false)}
          onOpenDossier={(symbol, compoundId) => onSelectElement(symbol, compoundId)}
        />
      )}
    </div>
  );
}

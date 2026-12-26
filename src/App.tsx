import {AlertCircle, Loader2, RefreshCw} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {ConceptPage} from '@/src/components/concept/ConceptPage';
import {HomePage} from '@/src/components/home/HomePage';
import {Sidebar} from '@/src/components/layout/Sidebar';
import {ElementDossierPage} from '@/src/components/periodic/ElementDossierPage';
import {PeriodicTablePage} from '@/src/components/periodic/PeriodicTablePage';
import {OlympiadProblemsPage} from '@/src/components/problems/OlympiadProblemsPage';
import {useCurriculum} from '@/src/hooks/useCurriculum';
import {useElementAtlas} from '@/src/hooks/useElementAtlas';
import type {LabPreset} from '@/src/types/elements';
import {organizeInSequence} from '@/src/utils/learningSequence';

type AppView = 'home' | 'concept' | 'periodic' | 'element' | 'problems';

export default function App() {
  const {data, loading, error, retry} = useCurriculum();
  const {
    atlas,
    loading: atlasLoading,
    error: atlasError,
    retry: retryAtlas,
  } = useElementAtlas();

  const [activeView, setActiveView] = useState<AppView>('home');
  const [activeLemmaId, setActiveLemmaId] = useState<string | null>(null);
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
  const [selectedCompoundId, setSelectedCompoundId] = useState<string | null>(null);
  const [activeLabPreset, setActiveLabPreset] = useState<LabPreset | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);

  const {sections: sequencedSections, flatEntries} = useMemo(() => {
    if (!data) return {sections: [], flatEntries: []};
    return organizeInSequence(data);
  }, [data]);

  // Honor direct deep-link hashes (#lemma_id, #periodic-table, #element/Fe)
  useEffect(() => {
    if (flatEntries.length === 0) return;
    const hash = window.location.hash.replace('#', '');
    if (!hash || hash === 'overview' || hash === 'top') return;

    if (hash === 'periodic-table') {
      setActiveView('periodic');
      return;
    }
    if (hash === 'olympiad-problems') {
      setActiveView('problems');
      return;
    }
    if (hash.startsWith('element/')) {
      const sym = decodeURIComponent(hash.slice('element/'.length));
      if (sym) {
        setSelectedSymbol(sym);
        setActiveView('element');
        return;
      }
    }

    const matched = flatEntries.find((e) => e.lemma.id === hash);
    if (matched) {
      setActiveLemmaId(matched.lemma.id);
      setActiveView('concept');
    }
  }, [flatEntries]);

  const navigateHome = () => {
    setActiveView('home');
    setActiveLemmaId(null);
    setActiveLabPreset(null);
    if (window.location.hash !== '#overview') {
      window.history.replaceState(null, '', '#overview');
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const navigatePeriodicTable = () => {
    setActiveView('periodic');
    setActiveLemmaId(null);
    setActiveLabPreset(null);
    if (window.location.hash !== '#periodic-table') {
      window.history.replaceState(null, '', '#periodic-table');
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const navigateProblems = () => {
    setActiveView('problems');
    setActiveLemmaId(null);
    setActiveLabPreset(null);
    if (window.location.hash !== '#olympiad-problems') {
      window.history.replaceState(null, '', '#olympiad-problems');
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const navigateToElement = (symbol: string, compoundId?: string) => {
    setSelectedSymbol(symbol);
    setSelectedCompoundId(compoundId ?? null);
    setActiveLemmaId(null);
    setActiveView('element');
    const nextHash = `#element/${encodeURIComponent(symbol)}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const navigateToLemma = (lemmaId: string) => {
    setActiveLemmaId(lemmaId);
    setActiveView('concept');
    setActiveLabPreset((prev) => (prev?.lemmaId === lemmaId ? prev : null));
    if (window.location.hash !== `#${lemmaId}`) {
      window.history.replaceState(null, '', `#${lemmaId}`);
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const launchLabPreset = (preset: LabPreset) => {
    setActiveLabPreset(preset);
    setActiveLemmaId(preset.lemmaId);
    setActiveView('concept');
    if (window.location.hash !== `#${preset.lemmaId}`) {
      window.history.replaceState(null, '', `#${preset.lemmaId}`);
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const activeEntry = useMemo(
    () =>
      activeView === 'concept' && activeLemmaId
        ? flatEntries.find((e) => e.lemma.id === activeLemmaId) ?? null
        : null,
    [flatEntries, activeLemmaId, activeView]
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6 text-center gap-3">
        <Loader2 className="w-7 h-7 text-cobalt animate-spin" aria-hidden="true" />
        <p className="text-sm font-medium text-ink">Loading coordination chemistry concepts…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-surface border border-rule rounded-xl p-8 text-center space-y-4">
          <AlertCircle className="w-8 h-8 text-crimson-sci mx-auto" aria-hidden="true" />
          <h1 className="font-display text-xl font-semibold text-ink">Unable to Load Curriculum</h1>
          <p className="text-sm text-ink-muted leading-relaxed">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

  if (!data || flatEntries.length === 0) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-surface border border-rule rounded-xl p-8 text-center space-y-3">
          <h1 className="font-display text-xl font-semibold text-ink">No Concepts Found</h1>
          <p className="text-sm text-ink-muted">The loaded curriculum file does not contain any topic pages yet.</p>
        </div>
      </div>
    );
  }

  const prevEntry = activeEntry && activeEntry.index > 0 ? flatEntries[activeEntry.index - 1] : null;
  const nextEntry =
    activeEntry && activeEntry.index < flatEntries.length - 1 ? flatEntries[activeEntry.index + 1] : null;

  return (
    <div id="top" className="min-h-screen bg-canvas flex flex-col lg:flex-row">
      <Sidebar
        sections={sequencedSections}
        activeLemmaId={activeView === 'concept' ? activeEntry?.lemma.id ?? null : null}
        isHomeActive={activeView === 'home'}
        isPeriodicActive={activeView === 'periodic' || activeView === 'element'}
        isProblemsActive={activeView === 'problems'}
        mobileOpen={mobileNavOpen}
        onToggleMobile={() => setMobileNavOpen((v) => !v)}
        onCloseMobile={() => setMobileNavOpen(false)}
        onSelectHome={navigateHome}
        onSelectPeriodic={navigatePeriodicTable}
        onSelectProblems={navigateProblems}
        onSelectLemma={navigateToLemma}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <main className="flex-1">
          {activeView === 'concept' && activeEntry ? (
            <ConceptPage
              entry={activeEntry}
              totalPages={flatEntries.length}
              prevEntry={prevEntry}
              nextEntry={nextEntry}
              onNavigate={navigateToLemma}
              activeLabPreset={activeLabPreset}
              onReturnToDossier={navigateToElement}
              onClearPreset={() => setActiveLabPreset(null)}
            />
          ) : activeView === 'periodic' ? (
            <PeriodicTablePage
              atlas={atlas}
              loading={atlasLoading}
              error={atlasError}
              onRetry={retryAtlas}
              onSelectElement={navigateToElement}
            />
          ) : activeView === 'problems' ? (
            <OlympiadProblemsPage />
          ) : activeView === 'element' && selectedSymbol && atlas ? (
            <ElementDossierPage
              atlas={atlas}
              symbol={selectedSymbol}
              initialCompoundId={selectedCompoundId}
              onBackToTable={navigatePeriodicTable}
              onSelectElement={navigateToElement}
              onLaunchLabPreset={launchLabPreset}
            />
          ) : (
            <HomePage
              sections={sequencedSections}
              totalPages={flatEntries.length}
              onSelectLemma={navigateToLemma}
            />
          )}
        </main>
      </div>
    </div>
  );
}

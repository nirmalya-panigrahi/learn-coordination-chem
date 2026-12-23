import {AlertCircle, Loader2, RefreshCw} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {ConceptPage} from '@/src/components/concept/ConceptPage';
import {Sidebar} from '@/src/components/layout/Sidebar';
import {useCurriculum} from '@/src/hooks/useCurriculum';
import {organizeInSequence} from '@/src/utils/learningSequence';

export default function App() {
  const {data, loading, error, retry} = useCurriculum();
  const [activeLemmaId, setActiveLemmaId] = useState<string>('');
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);

  const {sections: sequencedSections, flatEntries} = useMemo(() => {
    if (!data) return {sections: [], flatEntries: []};
    return organizeInSequence(data);
  }, [data]);

  // Synchronize initial active lemma from URL hash or first concept
  useEffect(() => {
    if (flatEntries.length === 0) return;
    const hashId = window.location.hash.replace('#', '');
    const matched = flatEntries.find((e) => e.lemma.id === hashId);
    setActiveLemmaId((prev) => {
      if (prev && flatEntries.some((e) => e.lemma.id === prev)) return prev;
      return matched ? matched.lemma.id : flatEntries[0].lemma.id;
    });
  }, [flatEntries]);

  const navigateToLemma = (lemmaId: string) => {
    setActiveLemmaId(lemmaId);
    if (window.location.hash !== `#${lemmaId}`) {
      window.history.replaceState(null, '', `#${lemmaId}`);
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const activeEntry = useMemo(
    () => flatEntries.find((e) => e.lemma.id === activeLemmaId) ?? flatEntries[0] ?? null,
    [flatEntries, activeLemmaId]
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

  if (!data || !activeEntry) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-surface border border-rule rounded-xl p-8 text-center space-y-3">
          <h1 className="font-display text-xl font-semibold text-ink">No Concepts Found</h1>
          <p className="text-sm text-ink-muted">The loaded curriculum file does not contain any topic pages yet.</p>
        </div>
      </div>
    );
  }

  const prevEntry = activeEntry.index > 0 ? flatEntries[activeEntry.index - 1] : null;
  const nextEntry = activeEntry.index < flatEntries.length - 1 ? flatEntries[activeEntry.index + 1] : null;

  return (
    <div id="top" className="min-h-screen bg-canvas flex flex-col lg:flex-row">
      <Sidebar
        sections={sequencedSections}
        activeLemmaId={activeEntry.lemma.id}
        mobileOpen={mobileNavOpen}
        onToggleMobile={() => setMobileNavOpen((v) => !v)}
        onCloseMobile={() => setMobileNavOpen(false)}
        onSelectLemma={navigateToLemma}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <main className="flex-1">
          <ConceptPage
            entry={activeEntry}
            totalPages={flatEntries.length}
            prevEntry={prevEntry}
            nextEntry={nextEntry}
            onNavigate={navigateToLemma}
          />
        </main>

        <footer className="border-t border-rule bg-surface mt-8">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-subtle">
            <span>CoordAtlas · Interactive Coordination Chemistry Reference</span>
            <span className="tabular-nums">{sequencedSections.length} parts · {flatEntries.length} concept pages</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

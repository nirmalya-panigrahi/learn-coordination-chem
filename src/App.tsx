import {AlertCircle, Loader2, RefreshCw} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {ConceptPage} from '@/src/components/concept/ConceptPage';
import {TopBar} from '@/src/components/layout/TopBar';
import {TopicsDrawer} from '@/src/components/layout/TopicsDrawer';
import {LEMMA_GUIDES} from '@/src/data/lemmaGuides';
import {useCurriculum} from '@/src/hooks/useCurriculum';
import type {FlattenedLemmaEntry} from '@/src/types/curriculum';

export default function App() {
  const {data, loading, error, retry} = useCurriculum();
  const [activeLemmaId, setActiveLemmaId] = useState<string>('');
  const [topicsOpen, setTopicsOpen] = useState<boolean>(false);

  const flatEntries: FlattenedLemmaEntry[] = useMemo(() => {
    if (!data) return [];
    const list: FlattenedLemmaEntry[] = [];
    data.sections.forEach((sec, sIdx) => {
      sec.lemmas.forEach((lemma) => {
        list.push({
          index: list.length,
          sectionId: sec.id,
          sectionIndex: sIdx,
          sectionTitle: sec.title,
          canvasMode: sec.canvas_mode,
          lemma,
        });
      });
    });
    return list;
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

  const activeSection = useMemo(() => {
    if (!data || !activeEntry) return null;
    return data.sections.find((s) => s.id === activeEntry.sectionId) ?? null;
  }, [data, activeEntry]);

  const handleSelectSection = (sectionId: string) => {
    const firstInSection = flatEntries.find((e) => e.sectionId === sectionId);
    if (firstInSection) navigateToLemma(firstInSection.lemma.id);
  };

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

  if (!data || !activeEntry || !activeSection) {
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
    <div id="top" className="min-h-screen bg-canvas flex flex-col">
      <TopBar
        sections={data.sections}
        activeSectionId={activeSection.id}
        onSelectSection={handleSelectSection}
        onOpenTopics={() => setTopicsOpen(true)}
      />

      {/* Secondary workspace concept tabs (inside the active section) */}
      <div className="bg-surface-subtle/65 border-b border-rule">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto py-2.5">
          {activeSection.lemmas.length > 1 ? (
            <div className="inline-flex items-center gap-1 p-1 bg-surface border border-rule rounded-lg" role="tablist" aria-label="Concepts in this section">
              {activeSection.lemmas.map((lemma) => {
                const isActive = lemma.id === activeEntry.lemma.id;
                const tabTitle = LEMMA_GUIDES[lemma.id]?.shortTabTitle ?? lemma.title;
                return (
                  <button
                    key={lemma.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => navigateToLemma(lemma.id)}
                    className={`px-3.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-ink text-white'
                        : 'text-ink-muted hover:text-ink hover:bg-surface-subtle'
                    }`}
                  >
                    {tabTitle}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs font-medium text-ink-muted py-1.5 whitespace-nowrap">
              {LEMMA_GUIDES[activeEntry.lemma.id]?.shortTabTitle ?? activeEntry.lemma.title}
            </p>
          )}
        </div>
      </div>

      {/* Main Single-Concept Learning Page */}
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-subtle">
          <span>CoordAtlas · Interactive Coordination Chemistry Reference</span>
          <button
            type="button"
            onClick={() => setTopicsOpen(true)}
            className="text-ink-muted hover:text-ink underline underline-offset-4 cursor-pointer"
          >
            Browse all {flatEntries.length} concept pages
          </button>
        </div>
      </footer>

      <TopicsDrawer
        open={topicsOpen}
        sections={data.sections}
        activeLemmaId={activeEntry.lemma.id}
        onSelectLemma={navigateToLemma}
        onClose={() => setTopicsOpen(false)}
      />
    </div>
  );
}

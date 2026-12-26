import {Calculator, Compass, LayoutGrid, Menu, X} from 'lucide-react';
import {useEffect} from 'react';
import {LEMMA_GUIDES} from '@/src/data/lemmaGuides';
import type {SectionSpec} from '@/src/types/curriculum';

interface SidebarProps {
  sections: SectionSpec[];
  activeLemmaId: string | null;
  isHomeActive: boolean;
  isPeriodicActive: boolean;
  isProblemsActive: boolean;
  mobileOpen: boolean;
  onToggleMobile: () => void;
  onCloseMobile: () => void;
  onSelectHome: () => void;
  onSelectPeriodic: () => void;
  onSelectProblems: () => void;
  onSelectLemma: (lemmaId: string) => void;
}

function SidebarNavList({
  sections,
  activeLemmaId,
  isHomeActive,
  isPeriodicActive,
  isProblemsActive,
  onSelectHome,
  onSelectPeriodic,
  onSelectProblems,
  onSelectLemma,
}: {
  sections: SectionSpec[];
  activeLemmaId: string | null;
  isHomeActive: boolean;
  isPeriodicActive: boolean;
  isProblemsActive: boolean;
  onSelectHome: () => void;
  onSelectPeriodic: () => void;
  onSelectProblems: () => void;
  onSelectLemma: (lemmaId: string) => void;
}) {
  let stepCounter = 0;

  return (
    <nav aria-label="Curriculum chapters" className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
      <div className="space-y-1">
        <button
          type="button"
          aria-current={isHomeActive ? 'page' : undefined}
          onClick={onSelectHome}
          className={`w-full text-left px-2.5 py-2.5 min-h-[40px] rounded-lg text-[13.5px] leading-snug transition-colors cursor-pointer flex items-center gap-2.5 ${
            isHomeActive
              ? 'bg-cobalt-soft/75 text-cobalt font-semibold'
              : 'text-ink hover:bg-surface-subtle font-medium'
          }`}
        >
          <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Overview &amp; Basics</span>
        </button>

        <button
          type="button"
          aria-current={isPeriodicActive ? 'page' : undefined}
          onClick={onSelectPeriodic}
          className={`w-full text-left px-2.5 py-2.5 min-h-[40px] rounded-lg text-[13.5px] leading-snug transition-colors cursor-pointer flex items-center gap-2.5 ${
            isPeriodicActive
              ? 'bg-cobalt-soft/75 text-cobalt font-semibold'
              : 'text-ink hover:bg-surface-subtle font-medium'
          }`}
        >
          <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Periodic Table</span>
        </button>

        <button
          type="button"
          aria-current={isProblemsActive ? 'page' : undefined}
          onClick={onSelectProblems}
          className={`w-full text-left px-2.5 py-2.5 min-h-[40px] rounded-lg text-[13.5px] leading-snug transition-colors cursor-pointer flex items-center gap-2.5 ${
            isProblemsActive
              ? 'bg-cobalt-soft/75 text-cobalt font-semibold'
              : 'text-ink hover:bg-surface-subtle font-medium'
          }`}
        >
          <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Olympiad Problems</span>
        </button>
      </div>

      {sections.map((section, sIdx) => (
        <div key={section.id} className="space-y-1.5">
          <p className="px-2.5 text-[11px] font-semibold tracking-wide text-ink-subtle">
            Part {sIdx + 1} · {section.title.replace(/^Part \d+:\s*/, '')}
          </p>
          <ul className="space-y-0.5">
            {section.lemmas.map((lemma) => {
              stepCounter += 1;
              const numLabel = String(stepCounter).padStart(2, '0');
              const active = lemma.id === activeLemmaId;
              const label = LEMMA_GUIDES[lemma.id]?.shortTabTitle ?? lemma.title;
              return (
                <li key={lemma.id}>
                  <button
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => onSelectLemma(lemma.id)}
                    className={`w-full text-left px-2.5 py-2 min-h-[38px] rounded-lg text-[13.5px] leading-snug transition-colors cursor-pointer flex items-baseline gap-2.5 ${
                      active
                        ? 'bg-cobalt-soft/75 text-cobalt font-semibold'
                        : 'text-ink-muted hover:text-ink hover:bg-surface-subtle font-medium'
                    }`}
                  >
                    <span className={`font-mono text-[11px] tabular-nums shrink-0 ${active ? 'text-cobalt' : 'text-ink-subtle'}`}>
                      {numLabel}
                    </span>
                    <span className="truncate">{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function Sidebar({
  sections,
  activeLemmaId,
  isHomeActive,
  isPeriodicActive,
  isProblemsActive,
  mobileOpen,
  onToggleMobile,
  onCloseMobile,
  onSelectHome,
  onSelectPeriodic,
  onSelectProblems,
  onSelectLemma,
}: SidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileOpen, onCloseMobile]);

  const totalCount = sections.reduce((acc, s) => acc + s.lemmas.length, 0);

  return (
    <>
      {/* Mobile / Tablet compact top trigger bar (< lg) */}
      <div className="lg:hidden sticky top-0 z-30 h-14 bg-surface/95 backdrop-blur border-b border-rule px-4 flex items-center justify-between gap-4">
        <a
          href="#overview"
          onClick={(e) => {
            e.preventDefault();
            onSelectHome();
          }}
          className="font-display text-lg font-bold tracking-tight text-ink whitespace-nowrap shrink-0"
        >
          CoordAtlas
        </a>
        <button
          type="button"
          onClick={onToggleMobile}
          aria-expanded={mobileOpen}
          aria-label="Open curriculum sidebar"
          className="inline-flex items-center gap-2 px-3 py-2 min-h-[40px] rounded-lg border border-rule bg-canvas text-ink text-xs font-semibold hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Menu className="w-4 h-4" aria-hidden="true" />
          <span>Topics</span>
        </button>
      </div>

      {/* Desktop persistent left sidebar (side-nav only) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-surface border-r border-rule">
        <div className="px-6 py-5 border-b border-rule">
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              onSelectHome();
            }}
            className="font-display text-xl font-bold tracking-tight text-ink whitespace-nowrap block"
          >
            CoordAtlas
          </a>
          <p className="text-xs text-ink-subtle mt-1 tabular-nums">
            {sections.length} parts · {totalCount} concept pages
          </p>
        </div>

        <SidebarNavList
          sections={sections}
          activeLemmaId={activeLemmaId}
          isHomeActive={isHomeActive}
          isPeriodicActive={isPeriodicActive}
          isProblemsActive={isProblemsActive}
          onSelectHome={onSelectHome}
          onSelectPeriodic={onSelectPeriodic}
          onSelectProblems={onSelectProblems}
          onSelectLemma={onSelectLemma}
        />
      </aside>

      {/* Mobile slide-over sidebar drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Curriculum sidebar navigation">
          <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]" onClick={onCloseMobile} aria-hidden="true" />
          <aside className="relative w-80 max-w-[85vw] bg-surface h-full shadow-2xl flex flex-col border-r border-rule">
            <div className="px-5 py-4 border-b border-rule flex items-center justify-between gap-3">
              <div>
                <span className="font-display text-lg font-bold tracking-tight text-ink block">
                  CoordAtlas
                </span>
                <span className="text-xs text-ink-subtle tabular-nums">
                  {sections.length} parts · {totalCount} concept pages
                </span>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close curriculum sidebar"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-surface-subtle cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <SidebarNavList
              sections={sections}
              activeLemmaId={activeLemmaId}
              isHomeActive={isHomeActive}
              isPeriodicActive={isPeriodicActive}
              isProblemsActive={isProblemsActive}
              onSelectHome={() => {
                onSelectHome();
                onCloseMobile();
              }}
              onSelectPeriodic={() => {
                onSelectPeriodic();
                onCloseMobile();
              }}
              onSelectProblems={() => {
                onSelectProblems();
                onCloseMobile();
              }}
              onSelectLemma={(id) => {
                onSelectLemma(id);
                onCloseMobile();
              }}
            />
          </aside>
        </div>
      )}
    </>
  );
}

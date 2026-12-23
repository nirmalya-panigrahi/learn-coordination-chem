import {BookOpen} from 'lucide-react';
import {SECTION_SHORT_LABELS} from '@/src/data/lemmaGuides';
import type {SectionSpec} from '@/src/types/curriculum';

interface TopBarProps {
  sections: SectionSpec[];
  activeSectionId: string;
  onSelectSection: (sectionId: string) => void;
  onOpenTopics: () => void;
}

export function TopBar({sections, activeSectionId, onSelectSection, onOpenTopics}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur border-b border-rule">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            if (sections[0]) onSelectSection(sections[0].id);
          }}
          className="font-display text-xl font-bold tracking-tight text-ink whitespace-nowrap shrink-0"
        >
          CoordAtlas
        </a>

        {/* Zone 2: 4 concise single-line section links */}
        <nav aria-label="Primary sections" className="hidden md:flex items-center gap-7 text-sm font-medium">
          {sections.map((section) => {
            const active = section.id === activeSectionId;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSelectSection(section.id)}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-cobalt text-ink'
                    : 'border-transparent text-ink-muted hover:text-ink hover:border-rule-strong'
                }`}
              >
                {SECTION_SHORT_LABELS[section.id] ?? section.title}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <button
          type="button"
          onClick={onOpenTopics}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-ink text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
          <span>All Topics</span>
        </button>
      </div>
    </header>
  );
}

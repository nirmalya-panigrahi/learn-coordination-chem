import {X} from 'lucide-react';
import {useEffect} from 'react';
import {LEMMA_GUIDES, SECTION_SHORT_LABELS} from '@/src/data/lemmaGuides';
import type {SectionSpec} from '@/src/types/curriculum';

interface TopicsDrawerProps {
  open: boolean;
  sections: SectionSpec[];
  activeLemmaId: string;
  onSelectLemma: (lemmaId: string) => void;
  onClose: () => void;
}

export function TopicsDrawer({open, sections, activeLemmaId, onSelectLemma, onClose}: TopicsDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="All coordination chemistry topics">
      <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]" onClick={onClose} aria-hidden="true" />
      <aside className="relative w-full max-w-md bg-surface h-full shadow-2xl flex flex-col border-l border-rule">
        <div className="flex items-center justify-between px-6 py-5 border-b border-rule">
          <h2 className="font-display text-lg font-semibold text-ink">All Concept Pages</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close topics menu"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-surface-subtle cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {sections.map((section, sIdx) => (
            <div key={section.id} className="space-y-2">
              <p className="text-xs font-medium text-ink-subtle">
                {String(sIdx + 1).padStart(2, '0')} · {SECTION_SHORT_LABELS[section.id] ?? section.title}
              </p>
              <div className="divide-y divide-rule border-t border-b border-rule">
                {section.lemmas.map((lemma) => {
                  const active = lemma.id === activeLemmaId;
                  const guide = LEMMA_GUIDES[lemma.id];
                  return (
                    <button
                      key={lemma.id}
                      type="button"
                      onClick={() => {
                        onSelectLemma(lemma.id);
                        onClose();
                      }}
                      className={`w-full text-left py-3.5 px-2 min-h-[44px] transition-colors cursor-pointer ${
                        active ? 'text-cobalt font-semibold bg-cobalt-soft/40' : 'text-ink hover:bg-canvas'
                      }`}
                    >
                      <div className="text-sm">{guide?.pageHeadline ?? lemma.title}</div>
                      <div className="text-xs text-ink-subtle font-normal mt-0.5 line-clamp-1">{lemma.title}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}

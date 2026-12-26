import {ArrowRight} from 'lucide-react';
import {HeroComplexGraphic} from '@/src/components/home/HeroComplexGraphic';
import {MathFormula, MathText} from '@/src/components/math/MathText';
import {LEMMA_GUIDES} from '@/src/data/lemmaGuides';
import type {SectionSpec} from '@/src/types/curriculum';

interface HomePageProps {
  sections: SectionSpec[];
  totalPages: number;
  onSelectLemma: (lemmaId: string) => void;
}

const FOUNDATIONS = [
  {
    num: '01',
    title: 'Metal Ions & Ligands',
    equation: '\\mathrm{M}^{z+} + n\\,\\mathrm{:L} \\;\\rightleftharpoons\\; [\\mathrm{ML}_n]^{z+}',
    summary:
      'A coordination complex forms when electron-pair donors (**ligands**, Lewis bases) bind a central transition metal (**Lewis acid**). Ligands range from monodentate ($\\mathrm{H_2O, Cl^-}$) to polydentate chelates ($\\mathrm{en, EDTA^{4-}}$) and $\\pi$-acceptors ($\\mathrm{CO, CN^-}$).',
  },
  {
    num: '02',
    title: 'Why the Five $d$ Orbitals Split',
    equation: '2\\,(+0.6\\,\\Delta_o) + 3\\,(-0.4\\,\\Delta_o) = 0',
    summary:
      'In a spherical field all five $d$ orbitals share the same energy. Placing six ligands on the axes raises **$e_g$** ($d_{x^2-y^2}, d_{z^2}$) and lowers **$t_{2g}$** ($d_{xy}, d_{xz}, d_{yz}$) while keeping their weighted average energy (**barycenter**) unchanged.',
  },
  {
    num: '03',
    title: 'Spectrochemical & Covalency Trends',
    equation: '\\mathrm{I^-} < \\mathrm{Cl^-} < \\mathrm{H_2O} < \\mathrm{NH_3} < \\mathrm{CN^-, CO}',
    summary:
      'Two distinct ligand properties drive the entire syllabus: **field strength ($\\Delta_o$)** separates $t_{2g}$ from $e_g$, while **covalency ($\\beta = B_{\\mathrm{complex}}/B_{\\mathrm{free}} < 1$)** expands the $d$-electron cloud and lowers interelectronic repulsion.',
  },
  {
    num: '04',
    title: 'Symmetry, Equilibrium & Speed',
    equation: '\\Delta G^\\circ = -RT\\ln\\beta \\quad\\text{vs.}\\quad k \\propto e^{-\\Delta G^\\ddagger / RT}',
    summary:
      'Keep two pairs of ideas strictly separate: **inversion symmetry $i$** governs color intensity (Laporte rule), while **thermodynamic stability** ($\\Delta G^\\circ$, how strongly a complex holds together) is independent of **kinetic lability** ($\\Delta G^\\ddagger$, how fast it reacts).',
  },
];

const PART_SUMMARIES: Record<string, string> = {
  part_bonding_geometry:
    'Start with how surrounding molecules split a metal’s d orbitals, bend its shape, and share electrons through backbonding.',
  part_spectra_color:
    'Use energy maps and bond covalency to explain why complexes absorb specific colors, shift wavelength, or switch binding atoms.',
  part_magnetism_clusters:
    'Move beyond simply counting unpaired electrons to understand how orbital motion, spin coupling, and bridging atoms shape magnetism.',
  part_stability_reactivity:
    'Finish by seeing why ring-shaped ligands bind so tightly, how platinum swaps partners predictably, and how electrons jump between metals.',
  part_foundations_tools:
    'Master the five essential exam toolkits: IUPAC naming, isomer counting & optical activity, the 18-electron rule, octahedral MO diagrams, and stepwise stability constants.',
};

export function HomePage({sections, totalPages, onSelectLemma}: HomePageProps) {
  const firstLemmaId = sections[0]?.lemmas[0]?.id;
  let runningStep = 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 space-y-16">
      {/* Hero Section (Balanced 2-Column Split) */}
      <section aria-label="Course overview hero" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-ink leading-[1.08]">
            From basic orbital splitting to full Olympiad mastery
          </h1>

          <p className="text-base sm:text-[17px] text-ink-muted leading-[1.72] max-w-[58ch]">
            When surrounding molecules latch onto a metal atom, they reshape its electrons—giving gems their color, materials their magnetism, and catalysts their speed. Each page here unpacks one piece of that idea visually, building step by step from simple shapes to real-world behavior.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            {firstLemmaId && (
              <button
                type="button"
                onClick={() => onSelectLemma(firstLemmaId)}
                className="inline-flex items-center gap-2.5 px-5 py-3 min-h-[46px] rounded-xl bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Start Step 01: Spin Crossover</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <a
              href="#coursework-roadmap"
              className="text-sm font-semibold text-cobalt hover:underline underline-offset-4 py-2 whitespace-nowrap shrink-0"
            >
              Jump to full roadmap
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <HeroComplexGraphic />
        </div>
      </section>

      {/* Foundational Concepts Primer */}
      <section aria-labelledby="foundations-heading" className="border-t border-rule pt-12 space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2 id="foundations-heading" className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Four Basics Before You Begin
          </h2>
          <p className="text-[15px] text-ink-muted leading-relaxed">
            Every interactive graph later in this atlas builds directly on these four mental models.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-10">
          {FOUNDATIONS.map((item) => (
            <div key={item.num} className="space-y-3 pb-6 border-b border-rule/80">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs font-semibold tabular-nums text-cobalt">
                  {item.num}
                </span>
                <h3 className="font-display text-lg font-semibold text-ink">
                  <MathText text={item.title} />
                </h3>
              </div>
              <div className="bg-surface-subtle rounded-lg px-4 py-2.5 overflow-x-auto text-sm text-ink">
                <MathFormula latex={item.equation} display />
              </div>
              <p className="text-[15px] text-ink-muted leading-[1.7]">
                <MathText text={item.summary} />
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Complete 4-Part Connected Coursework Roadmap */}
      <section id="coursework-roadmap" aria-labelledby="roadmap-heading" className="border-t border-rule pt-12 space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2 id="roadmap-heading" className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            The Complete Coursework Sequence
          </h2>
          <p className="text-[15px] text-ink-muted leading-relaxed">
            Click any concept below to open its interactive graphic laboratory and math-formatted guide.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {sections.map((section, sIdx) => {
            const cleanTitle = section.title.replace(/^Part \d+:\s*/, '');
            const summary = PART_SUMMARIES[section.id];
            const isPartFive = section.id === 'part_foundations_tools';
            return (
              <div
                key={section.id}
                className={`bg-surface border border-rule rounded-xl p-6 flex flex-col gap-5 ${
                  isPartFive ? 'md:col-span-2' : ''
                }`}
              >
                <div className="space-y-1.5 border-b border-rule pb-4">
                  <p className="font-mono text-xs font-semibold text-cobalt tabular-nums">
                    Part {sIdx + 1}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-ink leading-snug">
                    {cleanTitle}
                  </h3>
                  {summary && (
                    <p className="text-sm text-ink-muted leading-relaxed">
                      {summary}
                    </p>
                  )}
                </div>

                <ul className={isPartFive ? 'grid grid-cols-1 md:grid-cols-2 gap-x-8 divide-y divide-rule/70 md:divide-y-0' : 'divide-y divide-rule/70'}>
                  {section.lemmas.map((lemma) => {
                    runningStep += 1;
                    const stepStr = String(runningStep).padStart(2, '0');
                    const guide = LEMMA_GUIDES[lemma.id];
                    return (
                      <li key={lemma.id} className={isPartFive ? 'md:border-b md:border-rule/70' : ''}>
                        <button
                          type="button"
                          onClick={() => onSelectLemma(lemma.id)}
                          className="w-full py-3 min-h-[44px] flex items-center justify-between gap-3 text-left group cursor-pointer"
                        >
                          <div className="flex items-baseline gap-3 min-w-0">
                            <span className="font-mono text-xs tabular-nums text-ink-subtle group-hover:text-cobalt transition-colors shrink-0">
                              {stepStr}
                            </span>
                            <span className="text-sm font-semibold text-ink group-hover:text-cobalt transition-colors truncate">
                              {guide?.shortTabTitle ?? lemma.title}
                            </span>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-ink-subtle group-hover:text-cobalt group-hover:translate-x-0.5 transition-all shrink-0" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

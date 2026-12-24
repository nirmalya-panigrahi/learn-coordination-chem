import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  GitCompareArrows,
  Info,
  Microscope,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {MathFormula, MathText} from '@/src/components/math/MathText';
import {CompoundDiagram} from '@/src/components/periodic/compoundDiagrams/CompoundDiagram';
import {RedoxShiftChart} from '@/src/components/periodic/RedoxShiftChart';
import {LEMMA_GUIDES} from '@/src/data/lemmaGuides';
import type {CompoundRecord, ElementAtlasData, LabPreset} from '@/src/types/elements';
import {buildLabPreset} from '@/src/utils/elementAtlasMerger';
import {
  formatAnchorKey,
  formatAnchorValue,
  formatChemistryProse,
  formatFormulaToLatex,
  formatHumanLabel,
  formatPointGroupLatex,
} from '@/src/utils/formulaFormat';

interface ElementDossierPageProps {
  atlas: ElementAtlasData;
  symbol: string;
  initialCompoundId?: string | null;
  onBackToTable: () => void;
  onSelectElement: (symbol: string, compoundId?: string) => void;
  onLaunchLabPreset: (preset: LabPreset) => void;
}

export function ElementDossierPage({
  atlas,
  symbol,
  initialCompoundId,
  onBackToTable,
  onSelectElement,
  onLaunchLabPreset,
}: ElementDossierPageProps) {
  const element = atlas.elementsBySymbol[symbol];
  const [activeCompoundId, setActiveCompoundId] = useState<string>(() => {
    if (initialCompoundId && element?.compounds.some((c) => c.compoundId === initialCompoundId)) {
      return initialCompoundId;
    }
    return element?.compounds[0]?.compoundId ?? '';
  });

  useEffect(() => {
    if (!element) return;
    if (initialCompoundId && element.compounds.some((c) => c.compoundId === initialCompoundId)) {
      setActiveCompoundId(initialCompoundId);
    } else {
      setActiveCompoundId(element.compounds[0]?.compoundId ?? '');
    }
  }, [symbol, initialCompoundId, element]);

  if (!element) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-ink">Element Dossier Not Found</h1>
        <p className="text-sm text-ink-muted">
          No coordination complexes are currently cataloged for <span className="font-mono font-semibold">{symbol}</span>.
        </p>
        <button
          type="button"
          onClick={onBackToTable}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-ink text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Periodic Table</span>
        </button>
      </div>
    );
  }

  const coveredIdx = atlas.coveredSymbols.indexOf(symbol);
  const prevSym = coveredIdx > 0 ? atlas.coveredSymbols[coveredIdx - 1] : null;
  const nextSym =
    coveredIdx >= 0 && coveredIdx < atlas.coveredSymbols.length - 1
      ? atlas.coveredSymbols[coveredIdx + 1]
      : null;

  const compound: CompoundRecord =
    element.compounds.find((c) => c.compoundId === activeCompoundId) ?? element.compounds[0];

  const anchorEntries = Object.entries(compound.numericAnchors);
  const hasTrapSection = Boolean(
    compound.distractorNote ||
      compound.errataNote ||
      compound.electronCountNote ||
      compound.confusableWith.length > 0
  );
  const hasV8Extensions = Boolean(
    compound.experimentalWorkflows?.length ||
      compound.isomerGraph ||
      compound.electrochemicalShift
  );

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 space-y-10">
      {/* Top Breadcrumb + Element Header */}
      <header className="space-y-5">
        <button
          type="button"
          onClick={onBackToTable}
          className="inline-flex items-center gap-2 text-xs font-semibold text-cobalt hover:underline underline-offset-4 cursor-pointer min-h-[36px]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Periodic Table</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-rule pb-6">
          <div className="flex items-start gap-5">
            <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-xl border border-sky-300 bg-cobalt-soft/50 flex flex-col items-center justify-center shrink-0">
              <span className="text-[11px] font-mono tabular-nums text-ink-subtle leading-none">
                {element.meta.z}
              </span>
              <span className="font-display text-3xl sm:text-4xl font-bold text-ink leading-none mt-1">
                {element.meta.symbol}
              </span>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-ink-subtle flex flex-wrap items-center gap-x-2">
                <span>{element.meta.series}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">Period {element.meta.period}</span>
                {element.meta.group !== null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">Group {element.meta.group}</span>
                  </>
                )}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink leading-tight">
                {element.meta.name} Dossier
              </h1>
              <p className="text-sm text-ink-muted">
                {element.compounds.length} flagship coordination complex{element.compounds.length === 1 ? '' : 'es'} linked to {element.linkedLemmaIds.length} concept lab{element.linkedLemmaIds.length === 1 ? '' : 's'}.
              </p>
            </div>
          </div>
        </div>

        {/* Compound Selector Strip */}
        {element.compounds.length > 1 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-ink-subtle">Select Complex</p>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label={`Complexes for ${element.meta.name}`}>
              {element.compounds.map((c) => {
                const active = c.compoundId === compound.compoundId;
                return (
                  <button
                    key={c.compoundId}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCompoundId(c.compoundId)}
                    className={`px-3.5 py-2 min-h-[40px] rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-ink text-white border-ink'
                        : 'bg-surface text-ink border-rule hover:bg-surface-subtle'
                    }`}
                  >
                    <MathFormula latex={c.formulaLatex} />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Active Complex Spotlight */}
      <section aria-label="Selected coordination complex overview" className="bg-surface border border-rule rounded-xl p-6 sm:p-7 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch border-b border-rule pb-6">
          <div className="lg:col-span-7 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <p className="text-xs font-medium text-ink-subtle flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>{compound.categoryLabel ?? 'Flagship Complex'}</span>
                {compound.pointGroup && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      Point group <MathFormula latex={formatPointGroupLatex(compound.pointGroup)} />
                    </span>
                  </>
                )}
                {typeof compound.coordinationNumber === 'number' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">CN = {compound.coordinationNumber}</span>
                  </>
                )}
                {compound.enemarkFelthamNotation && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{compound.enemarkFelthamNotation}</span>
                  </>
                )}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink overflow-x-auto">
                <MathFormula latex={compound.formulaLatex} />
              </h2>
              <p className="text-[15px] text-ink-muted leading-relaxed max-w-[68ch]">
                <MathText text={formatChemistryProse(compound.coordinationSummary)} />
              </p>
              <p className="text-xs text-ink-subtle leading-relaxed">
                <strong className="font-semibold text-ink">Quick read:</strong>{' '}
                CN is the coordination number (atoms directly bonded to {element.meta.symbol}); the point group describes the molecule’s 3D symmetry.
              </p>
            </div>

            {/* Quantitative Numeric Anchors */}
            {anchorEntries.length > 0 && (
              <div className="space-y-2.5">
                <div>
                  <h3 className="text-xs font-semibold text-ink-subtle">Quantitative Reference Anchors</h3>
                  <p className="text-[11px] text-ink-subtle/90 mt-0.5">
                    Key measured numbers used to identify this complex in data tables and spectra.
                  </p>
                </div>
                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {anchorEntries.map(([key, val]) => (
                    <div key={key} className="bg-canvas rounded-lg px-3 py-2 border border-rule/80">
                      <dt className="text-[10.5px] font-medium text-ink-subtle">{formatAnchorKey(key)}</dt>
                      <dd className="text-xs font-semibold text-ink tabular-nums mt-0.5 break-words">
                        <MathText text={formatAnchorValue(val)} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <CompoundDiagram compound={compound} />
          </div>
        </div>

        {/* Identification Cues */}
        {(compound.identificationCues.spectroscopy ||
          compound.identificationCues.magnetism ||
          compound.identificationCues.reactivity) && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 border-t border-rule/80">
            {compound.identificationCues.spectroscopy && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold text-cobalt">Spectroscopy &amp; Color</h3>
                <p className="text-[11px] text-ink-subtle">How it absorbs light or vibrates in IR/UV-Vis.</p>
                <p className="text-sm text-ink-muted leading-relaxed">
                  <MathText text={formatChemistryProse(compound.identificationCues.spectroscopy)} />
                </p>
              </div>
            )}
            {compound.identificationCues.magnetism && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold text-emerald-sci">Magnetism</h3>
                <p className="text-[11px] text-ink-subtle">Unpaired electron behavior in a magnetic field.</p>
                <p className="text-sm text-ink-muted leading-relaxed">
                  <MathText text={formatChemistryProse(compound.identificationCues.magnetism)} />
                </p>
              </div>
            )}
            {compound.identificationCues.reactivity && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold text-ink">Reactivity</h3>
                <p className="text-[11px] text-ink-subtle">Signature chemical behavior or ligand swaps.</p>
                <p className="text-sm text-ink-muted leading-relaxed">
                  <MathText text={formatChemistryProse(compound.identificationCues.reactivity)} />
                </p>
              </div>
            )}
          </div>
        )}

        {/* Counterion & Solubility Lab Checks (v7) */}
        {compound.counterionTests && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-rule/80">
            {compound.counterionTests.conductivity && (
              <div className="space-y-1">
                <h3 className="text-xs font-semibold text-ink-subtle">Conductivity Check</h3>
                <p className="text-sm text-ink-muted leading-relaxed">
                  <MathText text={formatChemistryProse(compound.counterionTests.conductivity)} />
                </p>
              </div>
            )}
            {compound.counterionTests.precipitation_behavior && (
              <div className="space-y-1">
                <h3 className="text-xs font-semibold text-ink-subtle">Precipitation &amp; Solubility</h3>
                <p className="text-sm text-ink-muted leading-relaxed">
                  <MathText text={formatChemistryProse(compound.counterionTests.precipitation_behavior)} />
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Exam Trap, Errata Distinction & Confusable Pair Cross-Links */}
      {hasTrapSection && (
        <section
          aria-labelledby="exam-trap-heading"
          className="bg-amber-soft/35 border border-amber-200 rounded-xl p-6 space-y-4"
        >
          <div className="space-y-1">
            <h2 id="exam-trap-heading" className="font-display text-lg font-semibold text-ink flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-sci shrink-0" aria-hidden="true" />
              <span>Exam Traps &amp; Common Confusions</span>
            </h2>
            <p className="text-xs text-ink-muted">
              Close look-alikes often share a color, electron count, or formula—watch out for these distinctions.
            </p>
          </div>

          {compound.distractorNote && (
            <p className="text-[15px] text-ink leading-relaxed">
              <MathText text={formatChemistryProse(compound.distractorNote)} />
            </p>
          )}
          {compound.errataNote && (
            <p className="text-sm text-ink-muted leading-relaxed flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-sci shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-ink">Verified distinction:</strong>{' '}
                <MathText text={formatChemistryProse(compound.errataNote)} />
              </span>
            </p>
          )}
          {compound.electronCountNote && (
            <p className="text-sm text-ink-muted leading-relaxed">
              <strong className="font-semibold text-ink">Electron count note:</strong>{' '}
              <MathText text={formatChemistryProse(compound.electronCountNote)} />
            </p>
          )}

          {compound.confusableWith.length > 0 && (
            <div className="pt-2 border-t border-amber-200/80 space-y-2">
              <p className="text-xs font-semibold text-ink flex items-center gap-1.5">
                <GitCompareArrows className="w-3.5 h-3.5 text-amber-sci" aria-hidden="true" />
                <span>Frequently Confused With</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {compound.confusableWith.map((item) =>
                  item.resolved && item.elementSymbol ? (
                    <button
                      key={item.compoundId}
                      type="button"
                      onClick={() => onSelectElement(item.elementSymbol!, item.compoundId)}
                      className="inline-flex items-center gap-2 px-3 py-1.5 min-h-[38px] rounded-lg border border-amber-300 bg-surface hover:bg-amber-soft/50 text-xs font-semibold text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{item.elementSymbol}:</span>
                      <MathFormula latex={formatFormulaToLatex(item.formula ?? item.compoundId)} />
                      <ArrowRight className="w-3 h-3 text-amber-sci" aria-hidden="true" />
                    </button>
                  ) : (
                    <span
                      key={item.compoundId}
                      className="px-3 py-1.5 text-xs text-ink-muted font-mono"
                    >
                      {formatHumanLabel(item.compoundId)}
                    </span>
                  )
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* v8 Deep Analytical, Isomer Symmetry & Redox Shift Cards */}
      {hasV8Extensions && (
        <section aria-label="Analytical workflows, symmetry rules, and redox shift" className="space-y-6">
          {compound.electrochemicalShift && (
            <div className="bg-surface border border-rule rounded-xl p-6">
              <RedoxShiftChart shift={compound.electrochemicalShift} />
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {compound.isomerGraph && (
              <div className="bg-surface border border-rule rounded-xl p-6 space-y-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
                    <Microscope className="w-5 h-5 text-cobalt shrink-0" aria-hidden="true" />
                    <span>Isomer Graph &amp; Selection Rules</span>
                  </h2>
                  <p className="text-xs text-ink-muted mt-1">
                    Symmetry decides which vibrations show up in IR versus Raman spectra and how many distinct NMR peaks appear.
                  </p>
                </div>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                  <div>
                    <dt className="text-xs text-ink-subtle">Point group</dt>
                    <dd className="font-semibold text-ink mt-0.5">
                      <MathFormula latex={formatPointGroupLatex(compound.isomerGraph.point_group)} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-subtle">Total isomers</dt>
                    <dd className="font-mono font-semibold tabular-nums text-ink mt-0.5">
                      {compound.isomerGraph.isomer_count_total}
                    </dd>
                  </div>
                  {compound.isomerGraph.spectroscopy_selection_rules?.mutual_exclusion_holds !== undefined && (
                    <div className="col-span-2">
                      <dt className="text-xs text-ink-subtle">IR / Raman Mutual Exclusion</dt>
                      <dd className="text-sm font-semibold text-ink mt-0.5">
                        {compound.isomerGraph.spectroscopy_selection_rules.mutual_exclusion_holds
                          ? 'Yes — centrosymmetric (inversion center i present, so no band appears in both IR and Raman)'
                          : 'No — non-centrosymmetric (no inversion center i, so bands can appear in both IR and Raman)'}
                      </dd>
                    </div>
                  )}
                  {compound.isomerGraph.spectroscopy_selection_rules?.ir_active_modes && (
                    <div>
                      <dt className="text-xs text-ink-subtle">IR-active modes</dt>
                      <dd className="font-mono text-xs text-ink mt-0.5">
                        {compound.isomerGraph.spectroscopy_selection_rules.ir_active_modes.join(', ')}
                      </dd>
                    </div>
                  )}
                  {compound.isomerGraph.spectroscopy_selection_rules?.raman_active_modes && (
                    <div>
                      <dt className="text-xs text-ink-subtle">Raman-active modes</dt>
                      <dd className="font-mono text-xs text-ink mt-0.5">
                        {compound.isomerGraph.spectroscopy_selection_rules.raman_active_modes.join(', ')}
                      </dd>
                    </div>
                  )}
                  {typeof compound.isomerGraph.spectroscopy_selection_rules?.ir_active_pt_cl_bands === 'number' && (
                    <div className="col-span-2">
                      <dt className="text-xs text-ink-subtle">Pt–Cl IR / Raman bands</dt>
                      <dd className="font-mono text-xs text-ink tabular-nums mt-0.5">
                        {compound.isomerGraph.spectroscopy_selection_rules.ir_active_pt_cl_bands} IR ·{' '}
                        {compound.isomerGraph.spectroscopy_selection_rules.raman_active_pt_cl_bands ?? '—'} Raman
                      </dd>
                    </div>
                  )}
                  {typeof compound.isomerGraph.spectroscopy_selection_rules?.nmr_equivalence_classes === 'number' && (
                    <div>
                      <dt className="text-xs text-ink-subtle">NMR equivalence sets</dt>
                      <dd className="font-mono font-semibold tabular-nums text-ink mt-0.5">
                        {compound.isomerGraph.spectroscopy_selection_rules.nmr_equivalence_classes}
                      </dd>
                    </div>
                  )}
                  {compound.isomerGraph.geometric_counterpart && (
                    <div className="col-span-2">
                      <dt className="text-xs text-ink-subtle">Geometric counterpart</dt>
                      <dd className="text-sm text-ink mt-0.5">
                        <MathFormula latex={formatFormulaToLatex(compound.isomerGraph.geometric_counterpart)} />
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            )}

            {compound.experimentalWorkflows && compound.experimentalWorkflows.length > 0 && (
              <div className="bg-surface border border-rule rounded-xl p-6 space-y-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-sci shrink-0" aria-hidden="true" />
                    <span>Analytical Lab Workflows</span>
                  </h2>
                  <p className="text-xs text-ink-muted mt-1">
                    Practical bench tests used to separate and confirm closely related ions in solution.
                  </p>
                </div>
                <div className="space-y-4 divide-y divide-rule/70">
                  {compound.experimentalWorkflows.map((wf) => (
                    <div key={wf.workflow_type} className="pt-3 first:pt-0 space-y-1.5 text-sm">
                      <h3 className="font-semibold text-ink">
                        {formatHumanLabel(wf.workflow_type)}
                      </h3>
                      {wf.observable && (
                        <p className="text-xs text-ink-muted">
                          <strong className="text-ink">Observable:</strong> {formatHumanLabel(wf.observable)}
                        </p>
                      )}
                      {wf.titration_probes && (
                        <p className="text-xs text-ink-muted">
                          <strong className="text-ink">Probes:</strong> {wf.titration_probes.map(formatHumanLabel).join(' · ')}
                        </p>
                      )}
                      {typeof wf.expected_moles_agcl_per_mol_complex === 'number' && (
                        <p className="text-xs text-ink-muted font-mono tabular-nums">
                          Immediate AgCl precipitate: {wf.expected_moles_agcl_per_mol_complex} mol per mol of complex
                        </p>
                      )}
                      {wf.expected_electrolyte_ratio && (
                        <p className="text-xs text-ink-muted font-mono tabular-nums">
                          Electrolyte ratio: {wf.expected_electrolyte_ratio.replace(/_/g, ' ')}
                        </p>
                      )}
                      {wf.masking_rule && (
                        <p className="text-xs text-ink-muted">
                          <MathText text={formatChemistryProse(wf.masking_rule)} />
                        </p>
                      )}
                      {wf.pitfall && (
                        <p className="text-xs text-amber-sci">
                          <strong>Pitfall:</strong>{' '}
                          <MathText text={formatChemistryProse(wf.pitfall)} />
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Linked Concepts & Jump-to-Lab Preset Cards */}
      <section aria-labelledby="linked-lemmas-heading" className="border-t border-rule pt-8 space-y-5">
        <div>
          <h2 id="linked-lemmas-heading" className="font-display text-xl sm:text-2xl font-semibold text-ink">
            Linked Concepts &amp; Interactive Labs
          </h2>
          <p className="text-sm text-ink-muted mt-1">
            Open any linked lesson with parameters tailored to this complex.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {compound.lemmaLinks.map((link) => {
            const guide = LEMMA_GUIDES[link.lemma_id];
            const title = guide?.shortTabTitle ?? atlas.lemmaTitlesById[link.lemma_id] ?? link.lemma_id;
            return (
              <div
                key={link.lemma_id}
                className="bg-surface border border-rule rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    <MathText text={formatChemistryProse(link.role_in_compound)} />
                  </p>
                  <p className="text-xs text-ink-subtle leading-relaxed">
                    <strong className="font-semibold text-ink">What to look for:</strong>{' '}
                    <MathText text={formatChemistryProse(link.diagnostic_signature)} />
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onLaunchLabPreset(buildLabPreset(compound, link.lemma_id))}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-ink text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
                >
                  <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Try in Lab</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Previous / Next Covered Element Pagination */}
      <nav aria-label="Adjacent element dossiers" className="border-t border-rule pt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {prevSym ? (
          <button
            type="button"
            onClick={() => onSelectElement(prevSym)}
            className="inline-flex items-center gap-3 px-4 py-3 min-h-[48px] rounded-xl border border-rule bg-surface hover:bg-surface-subtle text-left transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-ink-subtle shrink-0" aria-hidden="true" />
            <div>
              <div className="text-xs text-ink-subtle">Previous Covered Element</div>
              <div className="text-sm font-semibold text-ink">
                {atlas.elementsBySymbol[prevSym].meta.symbol} — {atlas.elementsBySymbol[prevSym].meta.name}
              </div>
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextSym ? (
          <button
            type="button"
            onClick={() => onSelectElement(nextSym)}
            className="inline-flex items-center justify-end gap-3 px-4 py-3 min-h-[48px] rounded-xl border border-rule bg-ink text-white hover:bg-slate-800 text-right transition-colors cursor-pointer"
          >
            <div>
              <div className="text-xs text-slate-300">Next Covered Element</div>
              <div className="text-sm font-semibold">
                {atlas.elementsBySymbol[nextSym].meta.symbol} — {atlas.elementsBySymbol[nextSym].meta.name}
              </div>
            </div>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        ) : (
          <div />
        )}
      </nav>
    </article>
  );
}

import {MathFormula, MathText} from '@/src/components/math/MathText';
import {BasicGeometrySvg} from '@/src/components/periodic/compoundDiagrams/BasicGeometrySvgs';
import {ClusterAndCageSvg} from '@/src/components/periodic/compoundDiagrams/ClusterAndCageSvgs';
import {COMPOUND_DIAGRAMS, type DiagramSpec} from '@/src/components/periodic/compoundDiagrams/diagramSpecs';
import type {CompoundRecord} from '@/src/types/elements';
import {formatChemistryProse, formatPointGroupLatex} from '@/src/utils/formulaFormat';

interface CompoundDiagramProps {
  compound: CompoundRecord;
}

function buildFallbackSpec(compound: CompoundRecord): DiagramSpec {
  const pg = (compound.pointGroup ?? '').toLowerCase();
  const cn = compound.coordinationNumber;
  if (pg.includes('td') || cn === 4) {
    return {
      kind: 'tetrahedral',
      metal: compound.elementSymbol,
      ligands: ['L', 'L', 'L', 'L'],
      caption: `${compound.pointGroup ?? 'Coordination'} Geometry`,
    };
  }
  return {
    kind: 'octahedral',
    metal: compound.elementSymbol,
    ligands: ['L', 'L', 'L', 'L', 'L', 'L'],
    caption: `${compound.pointGroup ?? 'Octahedral'} Schematic`,
  };
}

export function CompoundDiagram({compound}: CompoundDiagramProps) {
  const spec = COMPOUND_DIAGRAMS[compound.compoundId] ?? buildFallbackSpec(compound);
  const isBasic =
    spec.kind === 'octahedral' ||
    spec.kind === 'tetrahedral' ||
    spec.kind === 'square_planar' ||
    spec.kind === 'linear' ||
    spec.kind === 'five_coord' ||
    spec.kind === 'tris_chelate';

  return (
    <figure className="bg-canvas border border-rule rounded-xl p-4 flex flex-col justify-between gap-2.5 h-full">
      <div className="flex items-center justify-between gap-2 text-[10.5px] font-medium text-ink-subtle">
        <span>Structure Schematic</span>
        {compound.pointGroup && (
          <span className="font-medium text-ink">
            <MathFormula latex={formatPointGroupLatex(compound.pointGroup)} />
          </span>
        )}
      </div>

      <div className="w-full max-w-[290px] mx-auto">
        {isBasic ? <BasicGeometrySvg spec={spec} /> : <ClusterAndCageSvg spec={spec} />}
      </div>

      <figcaption className="space-y-1.5 border-t border-rule/80 pt-2.5">
        <p className="text-xs font-semibold text-ink text-center">
          <MathText text={formatChemistryProse(spec.caption)} />
        </p>
        {spec.note && (
          <p className="text-[11px] text-ink-muted text-center leading-snug">
            <MathText text={formatChemistryProse(spec.note)} />
          </p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] text-ink-subtle pt-0.5">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#0369a1] inline-block" aria-hidden="true" />
            <span>Metal</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#e0f2fe] border border-[#0369a1] inline-block" aria-hidden="true" />
            <span>N/O/F</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#fef3c7] border border-[#b45309] inline-block" aria-hidden="true" />
            <span>Cl/I/S/P</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#d1fae5] border border-[#047857] inline-block" aria-hidden="true" />
            <span>C/π/H</span>
          </span>
        </div>
      </figcaption>
    </figure>
  );
}

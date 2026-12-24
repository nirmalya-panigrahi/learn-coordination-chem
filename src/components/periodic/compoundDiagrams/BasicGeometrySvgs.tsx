import type {DiagramSpec} from '@/src/components/periodic/compoundDiagrams/diagramSpecs';
import {
  BACK_BOND_COLOR,
  BOND_COLOR,
  LigandSphere,
  MetalSphere,
} from '@/src/components/periodic/compoundDiagrams/svgPrimitives';

type BasicSpec = Extract<
  DiagramSpec,
  {kind: 'octahedral' | 'tetrahedral' | 'square_planar' | 'linear' | 'five_coord' | 'tris_chelate'}
>;

export function BasicGeometrySvg({spec}: {spec: BasicSpec}) {
  const cx = 140;
  const cy = 104;

  if (spec.kind === 'octahedral') {
    const [top, bottom, left, right, back, front] = spec.ligands;
    const axTopY = spec.elongatedAxial ? 20 : 28;
    const axBotY = spec.elongatedAxial ? 190 : 180;
    return (
      <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
        {/* Equatorial wireframe plane */}
        <polygon
          points={`${cx - 72},${cy} ${cx - 32},${cy - 26} ${cx + 72},${cy} ${cx + 32},${cy + 26}`}
          fill="#0369a1"
          fillOpacity="0.045"
          stroke="#cbd5e1"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        {/* Back ligand bond */}
        <line x1={cx} y1={cy} x2={cx - 32} y2={cy - 26} stroke={BACK_BOND_COLOR} strokeWidth="2" strokeDasharray="3 2" />
        {/* Axial bonds */}
        {spec.axialDoubleBond ? (
          <>
            <line x1={cx - 2.5} y1={cy} x2={cx - 2.5} y2={axTopY} stroke={BOND_COLOR} strokeWidth="2" />
            <line x1={cx + 2.5} y1={cy} x2={cx + 2.5} y2={axTopY} stroke={BOND_COLOR} strokeWidth="2" />
          </>
        ) : (
          <line
            x1={cx}
            y1={cy}
            x2={cx}
            y2={axTopY}
            stroke={spec.elongatedAxial ? '#b45309' : BOND_COLOR}
            strokeWidth="2.2"
            strokeDasharray={spec.elongatedAxial ? '4 2' : undefined}
          />
        )}
        <line
          x1={cx}
          y1={cy}
          x2={cx}
          y2={axBotY}
          stroke={spec.elongatedAxial ? '#b45309' : BOND_COLOR}
          strokeWidth="2.2"
          strokeDasharray={spec.elongatedAxial ? '4 2' : undefined}
        />
        {/* Equatorial left/right & front */}
        <line x1={cx - 72} y1={cy} x2={cx + 72} y2={cy} stroke={BOND_COLOR} strokeWidth="2.2" />
        <line x1={cx} y1={cy} x2={cx + 32} y2={cy + 26} stroke={BOND_COLOR} strokeWidth="3" />

        <LigandSphere x={cx - 32} y={cy - 26} label={back} small />
        <MetalSphere x={cx} y={cy} label={spec.metal} />
        <LigandSphere x={cx} y={axTopY} label={top} />
        <LigandSphere x={cx} y={axBotY} label={bottom} />
        <LigandSphere x={cx - 76} y={cy} label={left} />
        <LigandSphere x={cx + 76} y={cy} label={right} />
        <LigandSphere x={cx + 34} y={cy + 30} label={front} />
      </svg>
    );
  }

  if (spec.kind === 'tetrahedral') {
    const [top, left, frontR, backR] = spec.ligands;
    return (
      <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
        {/* Faint tetrahedron silhouette */}
        <polygon
          points={`${cx},32 ${cx - 68},148 ${cx + 28},168 ${cx + 70},118`}
          fill="#0369a1"
          fillOpacity="0.035"
          stroke="#e2e8f0"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        <line x1={cx} y1={cy} x2={cx + 68} y2={116} stroke={BACK_BOND_COLOR} strokeWidth="2" strokeDasharray="3 2" />
        <line x1={cx} y1={cy} x2={cx} y2={32} stroke={BOND_COLOR} strokeWidth="2.4" />
        <line x1={cx} y1={cy} x2={cx - 68} y2={148} stroke={BOND_COLOR} strokeWidth="2.4" />
        {/* Solid wedge for front right bond */}
        <polygon
          points={`${cx - 2},${cy + 3} ${cx + 2},${cy - 2} ${cx + 32},164 ${cx + 22},170`}
          fill={BOND_COLOR}
        />
        <LigandSphere x={cx + 68} y={116} label={backR} small />
        <MetalSphere x={cx} y={cy} label={spec.metal} />
        <LigandSphere x={cx} y={32} label={top} />
        <LigandSphere x={cx - 68} y={148} label={left} />
        <LigandSphere x={cx + 28} y={168} label={frontR} />
      </svg>
    );
  }

  if (spec.kind === 'square_planar') {
    const [tl, tr, br, bl] = spec.ligands;
    return (
      <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
        <polygon
          points={`${cx - 66},${cy - 44} ${cx + 66},${cy - 44} ${cx + 66},${cy + 44} ${cx - 66},${cy + 44}`}
          fill="#0369a1"
          fillOpacity="0.045"
          stroke="#cbd5e1"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        {/* Intramolecular H-bond arcs for [Ni(dmgH)2] */}
        {spec.hBondedRing && (
          <g stroke="#be123c" strokeWidth="1.5" strokeDasharray="3 2" fill="none">
            <path d={`M ${cx - 64} ${cy - 44} Q ${cx} ${cy - 86} ${cx + 64} ${cy - 44}`} />
            <path d={`M ${cx - 64} ${cy + 44} Q ${cx} ${cy + 86} ${cx + 64} ${cy + 44}`} />
            <text x={cx} y={cy - 72} textAnchor="middle" className="fill-rose-700 text-[8.5px] font-mono">O–H···O</text>
            <text x={cx} y={cy + 80} textAnchor="middle" className="fill-rose-700 text-[8.5px] font-mono">O···H–O</text>
          </g>
        )}
        <line x1={cx} y1={cy} x2={cx - 66} y2={cy - 44} stroke={BOND_COLOR} strokeWidth="2.3" />
        <line x1={cx} y1={cy} x2={cx + 66} y2={cy - 44} stroke={BOND_COLOR} strokeWidth="2.3" />
        <line x1={cx} y1={cy} x2={cx + 66} y2={cy + 44} stroke={BOND_COLOR} strokeWidth="2.3" />
        <line x1={cx} y1={cy} x2={cx - 66} y2={cy + 44} stroke={BOND_COLOR} strokeWidth="2.3" />

        {spec.sideOnAlkene && (
          <g>
            <line x1={cx - 72} y1={cy - 60} x2={cx - 72} y2={cy - 26} stroke="#047857" strokeWidth="3.2" />
            <line x1={cx - 66} y1={cy - 60} x2={cx - 66} y2={cy - 26} stroke="#047857" strokeWidth="1.8" />
          </g>
        )}

        <MetalSphere x={cx} y={cy} label={spec.metal} />
        <LigandSphere x={cx - 68} y={cy - 44} label={tl} />
        <LigandSphere x={cx + 68} y={cy - 44} label={tr} />
        <LigandSphere x={cx + 68} y={cy + 44} label={br} />
        <LigandSphere x={cx - 68} y={cy + 44} label={bl} />
      </svg>
    );
  }

  if (spec.kind === 'linear') {
    const [left, right] = spec.ligands;
    return (
      <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
        {spec.actinylRing && (
          <ellipse
            cx={cx}
            cy={cy}
            rx="28"
            ry="66"
            fill="#0369a1"
            fillOpacity="0.06"
            stroke="#0369a1"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        )}
        {spec.actinylRing ? (
          <>
            <line x1={cx - 82} y1={cy - 2.8} x2={cx + 82} y2={cy - 2.8} stroke={BOND_COLOR} strokeWidth="2.1" />
            <line x1={cx - 82} y1={cy + 2.8} x2={cx + 82} y2={cy + 2.8} stroke={BOND_COLOR} strokeWidth="2.1" />
            <LigandSphere x={cx} y={38} label="L" small />
            <LigandSphere x={cx} y={170} label="L" small />
          </>
        ) : (
          <line x1={cx - 82} y1={cy} x2={cx + 82} y2={cy} stroke={BOND_COLOR} strokeWidth="2.5" />
        )}
        <MetalSphere x={cx} y={cy} label={spec.metal} r={20} />
        <LigandSphere x={cx - 86} y={cy} label={left} />
        <LigandSphere x={cx + 86} y={cy} label={right} />
        <text x={cx} y={spec.actinylRing ? 196 : 148} textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono">
          {spec.actinylRing ? 'Rigid linear O=U=O + equatorial plane' : 'Bond angle ≈ 180°'}
        </text>
      </svg>
    );
  }

  if (spec.kind === 'five_coord') {
    const [apex, l1, l2, l3, l4] = spec.ligands;
    if (spec.variant === 'tbp') {
      return (
        <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
          <polygon
            points={`${cx - 70},${cy} ${cx + 50},${cy - 26} ${cx + 46},${cy + 28}`}
            fill="#0369a1"
            fillOpacity="0.05"
            stroke="#cbd5e1"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <line x1={cx} y1={28} x2={cx} y2={182} stroke={BOND_COLOR} strokeWidth="2.2" />
          <line x1={cx} y1={cy} x2={cx - 72} y2={cy} stroke={BOND_COLOR} strokeWidth="2.2" />
          <line x1={cx} y1={cy} x2={cx + 52} y2={cy - 26} stroke={BACK_BOND_COLOR} strokeWidth="1.8" strokeDasharray="3 2" />
          <line x1={cx} y1={cy} x2={cx + 48} y2={cy + 28} stroke={BOND_COLOR} strokeWidth="2.6" />
          <LigandSphere x={cx + 52} y={cy - 26} label={l3} small />
          <MetalSphere x={cx} y={cy} label={spec.metal} />
          <LigandSphere x={cx} y={28} label={apex} />
          <LigandSphere x={cx} y={182} label={l4} />
          <LigandSphere x={cx - 74} y={cy} label={l1} />
          <LigandSphere x={cx + 50} y={cy + 30} label={l2} />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
        <polygon
          points={`${cx - 70},${cy + 22} ${cx - 26},${cy - 4} ${cx + 70},${cy + 22} ${cx + 26},${cy + 50}`}
          fill="#0369a1"
          fillOpacity="0.05"
          stroke="#cbd5e1"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        <line x1={cx} y1={cy + 14} x2={cx} y2={34} stroke={BOND_COLOR} strokeWidth="2.6" />
        <line x1={cx} y1={cy + 14} x2={cx - 70} y2={cy + 22} stroke={BOND_COLOR} strokeWidth="2.2" />
        <line x1={cx} y1={cy + 14} x2={cx + 70} y2={cy + 22} stroke={BOND_COLOR} strokeWidth="2.2" />
        <line x1={cx} y1={cy + 14} x2={cx - 26} y2={cy - 4} stroke={BACK_BOND_COLOR} strokeWidth="1.8" strokeDasharray="3 2" />
        <line x1={cx} y1={cy + 14} x2={cx + 26} y2={cy + 50} stroke={BOND_COLOR} strokeWidth="2.6" />
        <LigandSphere x={cx - 26} y={cy - 4} label={l2} small />
        <MetalSphere x={cx} y={cy + 14} label={spec.metal} />
        <LigandSphere x={cx} y={32} label={apex} />
        <LigandSphere x={cx - 72} y={cy + 24} label={l1} />
        <LigandSphere x={cx + 72} y={cy + 24} label={l3} />
        <LigandSphere x={cx + 28} y={cy + 52} label={l4} />
      </svg>
    );
  }

  // tris_chelate (D3 propeller with curved bidentate arcs)
  const [d1, d2] = spec.donorPair;
  return (
    <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
      {/* Three curved chelate rings */}
      <g fill="none" stroke="#047857" strokeWidth="2.2">
        <path d={`M ${cx} 38 Q ${cx + 96} 46 ${cx + 70} 104`} />
        <path d={`M ${cx - 68} 104 Q ${cx - 98} 172 ${cx - 28} 172`} />
        <path d={`M ${cx} 176 Q ${cx + 78} 182 ${cx + 28} 126`} strokeDasharray="4 2" />
      </g>
      <line x1={cx} y1={cy} x2={cx} y2={38} stroke={BOND_COLOR} strokeWidth="2" />
      <line x1={cx} y1={cy} x2={cx + 70} y2={cy} stroke={BOND_COLOR} strokeWidth="2" />
      <line x1={cx} y1={cy} x2={cx - 68} y2={cy} stroke={BOND_COLOR} strokeWidth="2" />
      <line x1={cx} y1={cy} x2={cx - 28} y2={172} stroke={BOND_COLOR} strokeWidth="2" />
      <line x1={cx} y1={cy} x2={cx + 28} y2={126} stroke={BACK_BOND_COLOR} strokeWidth="1.8" strokeDasharray="3 2" />
      <line x1={cx} y1={cy} x2={cx} y2={176} stroke={BOND_COLOR} strokeWidth="2" />

      <MetalSphere x={cx} y={cy} label={spec.metal} />
      <LigandSphere x={cx} y={36} label={d1} small />
      <LigandSphere x={cx + 72} y={cy} label={d2} small />
      <LigandSphere x={cx - 70} y={cy} label={d1} small />
      <LigandSphere x={cx - 28} y={174} label={d2} small />
      <LigandSphere x={cx + 28} y={128} label={d1} small />
      <LigandSphere x={cx} y={178} label={d2} small />
      <text x={cx + 86} y={54} textAnchor="middle" className="fill-emerald-800 text-[9px] font-mono font-semibold">{spec.ringLabel}</text>
      <text x={cx - 86} y={160} textAnchor="middle" className="fill-emerald-800 text-[9px] font-mono font-semibold">{spec.ringLabel}</text>
    </svg>
  );
}

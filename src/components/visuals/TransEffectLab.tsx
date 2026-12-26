import {useState} from 'react';
import {MathFormula} from '@/src/components/math/MathText';
import {SliderControl} from '@/src/components/visuals/SliderControl';
import {TRANS_LIGAND_SERIES, computeSubstitutionState} from '@/src/utils/chemistryMath';

export function TransEffectLab() {
  const [ligandIdx, setLigandIdx] = useState<number>(3); // PR3 default
  const [xi, setXi] = useState<number>(0.5); // TBP intermediate default

  const state = computeSubstitutionState(ligandIdx, xi);

  // Energy profile curve for selected ligand vs H2O reference
  const curvePath = (barrier: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i += 1) {
      const t = i / 80;
      const dip = 2.6 * Math.exp(-Math.pow((t - 0.5) / 0.12, 2));
      const e = Math.max(0, barrier * Math.pow(Math.sin(Math.PI * t), 1.35) - dip - 1.5 * t);
      const px = 42 + t * 240;
      const py = 128 - (e / 27) * 98;
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const markerX = 42 + xi * 240;
  const markerY = 128 - (state.energyAlongPath / 27) * 98;

  // Geometry coordinates at reaction progress xi
  const enterX = 185 + (1 - xi) * 76;
  const enterY = 152 - (1 - xi) * 58;
  const leaveX = 185 + xi * 76;
  const leaveY = 152 + xi * 58;
  // Axial cis ligands tilt slightly as TBP forms around xi = 0.5
  const tbpFlex = Math.sin(Math.PI * xi);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <div>
            <p className="text-xs font-medium text-ink-subtle">Associative Pt(II) Pathway (ξ = {xi.toFixed(2)})</p>
            <p className="text-sm font-semibold text-ink">{state.stageLabel}</p>
          </div>
          <span className="font-mono text-xs font-semibold text-cobalt tabular-nums">
            Electron count: {state.electronCount.toFixed(1)} e⁻
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          {/* Interactive Square-Planar -> TBP -> Product Diagram */}
          <svg viewBox="0 0 290 265" className="w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label={`Associative substitution trajectory at reaction coordinate ${xi.toFixed(2)}`}>
            <text x="145" y="20" textAnchor="middle" className="fill-slate-600 text-[11px] font-medium">
              Stereoretentive Geometry (cis stays cis)
            </text>

            {/* Equatorial triangle shading at TBP */}
            <polygon
              points={`68,152 ${enterX},${enterY} ${leaveX},${leaveY}`}
              fill="#0369a1"
              fillOpacity={0.04 + 0.14 * tbpFlex}
              stroke="#0369a1"
              strokeOpacity={0.25 + 0.5 * tbpFlex}
              strokeDasharray="3 3"
              strokeWidth="1.2"
            />

            {/* Axial spectator cis ligands */}
            <line x1="145" y1="152" x2="145" y2={76 - tbpFlex * 6} stroke="#475569" strokeWidth="2.4" />
            <circle cx="145" cy={76 - tbpFlex * 6} r="13" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
            <text x="145" y={80 - tbpFlex * 6} textAnchor="middle" className="fill-slate-800 text-[10px] font-mono font-semibold">L</text>

            <line x1="145" y1="152" x2="145" y2={228 + tbpFlex * 6} stroke="#475569" strokeWidth="2.4" />
            <circle cx="145" cy={228 + tbpFlex * 6} r="13" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
            <text x="145" y={232 + tbpFlex * 6} textAnchor="middle" className="fill-slate-800 text-[10px] font-mono font-semibold">L</text>

            {/* Trans-directing ligand T */}
            <line x1="68" y1="152" x2="145" y2="152" stroke={state.ligand.piAcceptor ? '#047857' : '#0f172a'} strokeWidth="3.2" />
            <circle cx="68" cy="152" r="22" fill={state.ligand.piAcceptor ? '#d1fae5' : '#fef3c7'} stroke={state.ligand.piAcceptor ? '#047857' : '#b45309'} strokeWidth="2" />
            <text x="68" y="150" textAnchor="middle" className="fill-slate-900 text-[9px] font-mono font-semibold">T</text>
            <text x="68" y="161" textAnchor="middle" className="fill-slate-700 text-[7.5px] font-mono">{state.ligand.label}</text>

            {/* Entering ligand Y */}
            <line x1="145" y1="152" x2={enterX} y2={enterY} stroke="#0369a1" strokeWidth={1.5 + 1.8 * xi} strokeDasharray={xi < 0.25 ? '4 3' : undefined} />
            <circle cx={enterX} cy={enterY} r="15" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2" />
            <text x={enterX} y={enterY + 3.5} textAnchor="middle" className="fill-sky-900 text-[10px] font-mono font-semibold">Y</text>

            {/* Leaving ligand X */}
            <line x1="145" y1="152" x2={leaveX} y2={leaveY} stroke="#be123c" strokeWidth={1.5 + 1.8 * (1 - xi)} strokeDasharray={xi > 0.75 ? '4 3' : undefined} />
            <circle cx={leaveX} cy={leaveY} r="15" fill="#ffe4e6" stroke="#be123c" strokeWidth="2" />
            <text x={leaveX} y={leaveY + 3.5} textAnchor="middle" className="fill-rose-900 text-[10px] font-mono font-semibold">X</text>

            {/* Pt center */}
            <circle cx="145" cy="152" r="18" fill="#0f172a" stroke="#ffffff" strokeWidth="2.5" />
            <text x="145" y="156" textAnchor="middle" className="fill-white text-[11px] font-mono font-semibold">Pt</text>
          </svg>

          {/* Activation Barrier Curve */}
          <svg viewBox="0 0 300 162" className="w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label="Substitution activation free energy curve">
            <text x="155" y="18" textAnchor="middle" className="fill-slate-600 text-[10.5px] font-medium">
              Illustrative Energy Profile (vs. H₂O)
            </text>
            <line x1="42" y1="128" x2="282" y2="128" stroke="#0f172a" strokeWidth="1.2" />
            <line x1="42" y1="28" x2="42" y2="128" stroke="#0f172a" strokeWidth="1.2" />

            {/* H2O reference dashed */}
            <polyline points={curvePath(TRANS_LIGAND_SERIES[0].barrierKcal)} fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="278" y="38" textAnchor="end" className="fill-slate-500 text-[8.5px] font-mono">H₂O ref.</text>

            {/* Active ligand curve */}
            <polyline points={curvePath(state.ligand.barrierKcal)} fill="none" stroke="#0369a1" strokeWidth="2.6" />

            {/* Marker */}
            <circle cx={markerX} cy={markerY} r="5.5" fill="#be123c" stroke="#ffffff" strokeWidth="2" />
            <text x="162" y="148" textAnchor="middle" className="fill-slate-600 text-[9.5px] font-mono">Reaction Coordinate ξ (0 → 1)</text>
          </svg>
        </div>

        <p className="text-xs text-ink-muted bg-canvas border border-rule rounded-lg p-3 leading-relaxed">
          {state.ligand.mechanismNote}
        </p>
      </div>

      {/* Control Deck */}
      <div className="lg:col-span-4 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div>
          <p className="text-xs font-medium text-ink-subtle mb-2">Trans-Directing Ligand (T) — weakest → strongest</p>
          <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Select trans ligand">
            {TRANS_LIGAND_SERIES.map((lig) => (
              <button
                key={lig.label}
                type="button"
                onClick={() => setLigandIdx(lig.index)}
                className={`min-h-[40px] rounded-lg text-[11px] font-mono font-semibold transition-colors cursor-pointer px-1 ${
                  ligandIdx === lig.index ? 'bg-ink text-white' : 'bg-surface-subtle text-ink hover:bg-slate-200'
                }`}
              >
                {lig.index === 4 ? 'CN⁻' : lig.label}
              </button>
            ))}
          </div>
        </div>

        <SliderControl
          id="reaction-xi-slider"
          label="Reaction Coordinate ($\xi$)"
          value={xi}
          min={0}
          max={1}
          step={0.02}
          displayValue={xi.toFixed(2)}
          onChange={setXi}
          minLabel="0.0 (reactant)"
          maxLabel="1.0 (product)"
        />

        <div className="mt-auto border-t border-rule pt-4 space-y-2.5 text-sm tabular-nums">
          <div className="flex justify-between">
            <span className="text-ink-muted">Selected ligand</span>
            <span className="font-semibold text-ink"><MathFormula latex={state.ligand.latex} /></span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Barrier <MathFormula latex="\Delta G^\ddagger" /> <span className="text-[11px] text-ink-subtle">(model)</span></span>
            <span className="font-mono font-semibold text-cobalt">{state.ligand.barrierKcal.toFixed(1)} kcal/mol</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Relative rate <span className="text-[11px] text-ink-subtle">(model)</span></span>
            <span className="font-mono font-semibold text-emerald-sci">{state.ligand.relativeRate}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">π-Acceptor TS help</span>
            <span className="font-medium text-ink">{state.ligand.piAcceptor ? 'Yes (strong)' : 'No (σ-only)'}</span>
          </div>
          <p className="text-[11px] text-ink-subtle leading-snug pt-1">
            Order: H₂O &lt; NH₃ &lt; Cl⁻ &lt; PR₃ &lt; CN⁻/CO. Barriers and rate ratios are illustrative estimates at 298 K.
          </p>
        </div>
      </div>
    </div>
  );
}

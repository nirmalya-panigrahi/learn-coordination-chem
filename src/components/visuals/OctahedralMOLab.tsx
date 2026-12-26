import {useState} from 'react';
import {MathFormula} from '@/src/components/math/MathText';
import {SliderControl} from '@/src/components/visuals/SliderControl';
import {computeOctahedralMO} from '@/src/utils/foundationsMath';

export function OctahedralMOLab() {
  const [piParam, setPiParam] = useState<number>(0);
  const state = computeOctahedralMO(piParam);

  // Map energy [-3.0 .. +2.8] -> y [265 .. 28]
  const mapY = (e: number) => 165 - e * 41;
  const egY = mapY(state.egStarEnergy);
  const t2gY = mapY(state.t2gEnergy);
  const ligPiY = mapY(state.ligandPiEnergy);
  const metalDY = mapY(0);
  const sigmaBondY = mapY(-2.0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <div>
            <p className="text-xs font-medium text-ink-subtle">Octahedral σ + π Molecular Orbital Diagram</p>
            <p className="text-sm font-semibold text-ink">{state.regime}</p>
          </div>
          <span className="font-mono text-xs font-semibold text-cobalt tabular-nums">
            <MathFormula latex={`\\Delta_o = ${state.deltaO.toFixed(2)}\\;\\text{units (qual.)}`} />
          </span>
        </div>

        <svg viewBox="0 0 600 300" className="w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label={`Octahedral MO diagram showing ${state.regime}`}>
          {/* Column headers */}
          <text x="90" y="22" textAnchor="middle" className="fill-slate-600 text-[10.5px] font-semibold">Metal d Orbitals</text>
          <text x="300" y="22" textAnchor="middle" className="fill-slate-800 text-[10.5px] font-semibold">Complex MOs (Oₕ)</text>
          <text x="510" y="22" textAnchor="middle" className="fill-slate-600 text-[10.5px] font-semibold">Ligand SALCs</text>

          {/* Left: Metal d (5 degenerate at 0) */}
          <line x1="48" y1={metalDY} x2="132" y2={metalDY} stroke="#475569" strokeWidth="2.4" />
          <text x="90" y={metalDY - 8} textAnchor="middle" className="fill-slate-600 text-[9.5px] font-mono">3d (e_g, t₂g)</text>

          {/* Right: Ligand sigma SALCs */}
          <line x1="468" y1={sigmaBondY} x2="552" y2={sigmaBondY} stroke="#047857" strokeWidth="2.4" />
          <text x="510" y={sigmaBondY + 14} textAnchor="middle" className="fill-emerald-800 text-[9.5px] font-mono">6 σ donors (12e⁻)</text>

          {/* Right: Ligand pi / pi* SALCs */}
          {Math.abs(piParam) > 0.08 && (
            <g>
              <line x1="468" y1={ligPiY} x2="552" y2={ligPiY} stroke={piParam > 0 ? '#7e22ce' : '#b45309'} strokeWidth="2.4" strokeDasharray={piParam > 0 ? '4 2' : undefined} />
              <text x="510" y={ligPiY - 8} textAnchor="middle" fill={piParam > 0 ? '#6b21a8' : '#92400e'} className="text-[9px] font-mono font-semibold">
                {piParam > 0 ? 'empty π* (acceptors)' : 'filled p(π) (donors)'}
              </text>
              <line x1="360" y1={t2gY} x2="468" y2={ligPiY} stroke={piParam > 0 ? '#a855f7' : '#d97706'} strokeWidth="1.2" strokeDasharray="3 3" />
            </g>
          )}

          {/* Correlation lines */}
          <line x1="132" y1={metalDY} x2="240" y2={egY} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" />
          <line x1="132" y1={metalDY} x2="240" y2={t2gY} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" />
          <line x1="360" y1={egY} x2="468" y2={sigmaBondY} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="360" y1={mapY(-2.6)} x2="468" y2={sigmaBondY} stroke="#94a3b8" strokeWidth="1.1" strokeDasharray="3 3" />

          {/* Complex e_g* (sigma-antibonding) */}
          <line x1="240" y1={egY} x2="294" y2={egY} stroke="#be123c" strokeWidth="3" strokeLinecap="round" />
          <line x1="306" y1={egY} x2="360" y2={egY} stroke="#be123c" strokeWidth="3" strokeLinecap="round" />
          <text x="300" y={egY - 9} textAnchor="middle" className="fill-rose-800 text-[10px] font-mono font-semibold">e_g* (σ*)</text>

          {/* Complex t_2g (non-bonding / pi-shifted) */}
          <line x1="234" y1={t2gY} x2="270" y2={t2gY} stroke="#0369a1" strokeWidth="3" strokeLinecap="round" />
          <line x1="282" y1={t2gY} x2="318" y2={t2gY} stroke="#0369a1" strokeWidth="3" strokeLinecap="round" />
          <line x1="330" y1={t2gY} x2="366" y2={t2gY} stroke="#0369a1" strokeWidth="3" strokeLinecap="round" />
          <text x="300" y={t2gY + 16} textAnchor="middle" className="fill-sky-800 text-[10px] font-mono font-semibold">
            {piParam < -0.2 ? 't₂g* (π* raised!)' : piParam > 0.2 ? 't₂g (π bonding, lowered!)' : 't₂g (non-bonding)'}
          </text>

          {/* Lower bonding sigma set */}
          <line x1="240" y1={mapY(-2.6)} x2="360" y2={mapY(-2.6)} stroke="#047857" strokeWidth="3.2" strokeLinecap="round" />
          <text x="300" y={mapY(-2.6) + 15} textAnchor="middle" className="fill-emerald-800 text-[9.5px] font-mono font-semibold">a₁g, t₁u, e_g (6 σ bonds, 12e⁻)</text>

          {/* Vertical Delta_o bracket */}
          <line x1="208" y1={egY} x2="208" y2={t2gY} stroke="#0369a1" strokeWidth="2" />
          <line x1="200" y1={egY} x2="216" y2={egY} stroke="#0369a1" strokeWidth="2" />
          <line x1="200" y1={t2gY} x2="216" y2={t2gY} stroke="#0369a1" strokeWidth="2" />
          <text x="196" y={(egY + t2gY) / 2 + 4} textAnchor="end" className="fill-sky-700 text-[11px] font-mono font-semibold">
            Δ₀
          </text>
        </svg>

        <p className="text-xs text-ink-muted leading-relaxed bg-canvas border border-rule rounded-lg p-3">
          {state.explanation}
        </p>
      </div>

      <div className="lg:col-span-4 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <SliderControl
          id="mo-pi-slider"
          label="Ligand $\pi$ Character"
          value={piParam}
          min={-1}
          max={1}
          step={0.05}
          displayValue={piParam > 0 ? `+${piParam.toFixed(2)}` : piParam.toFixed(2)}
          onChange={setPiParam}
          minLabel="−1.0 (π-donor)"
          maxLabel="+1.0 (π-acceptor)"
        />

        <div className="grid grid-cols-3 gap-1.5">
          {[
            {label: 'Cl⁻ (π-don.)', val: -0.85},
            {label: 'NH₃ (σ)', val: 0},
            {label: 'CO (π-acc.)', val: 0.9},
          ].map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setPiParam(p.val)}
              className={`min-h-[40px] px-1 rounded-lg border text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                Math.abs(piParam - p.val) < 0.08
                  ? 'bg-ink text-white border-ink'
                  : 'bg-canvas text-ink border-rule hover:bg-surface-subtle'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="mt-auto border-t border-rule pt-4 space-y-2 text-xs tabular-nums">
          <div className="flex justify-between">
            <span className="text-ink-muted">Representative ligands</span>
            <span className="font-medium text-ink text-right">{state.ligandExample}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">t₂g energy shift</span>
            <span className="font-mono font-semibold text-cobalt">{state.t2gEnergy >= 0 ? `+${state.t2gEnergy.toFixed(2)}` : state.t2gEnergy.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Qualitative gap Δ₀</span>
            <span className="font-mono font-semibold text-ink">{state.deltaO.toFixed(2)} units</span>
          </div>
        </div>
      </div>
    </div>
  );
}

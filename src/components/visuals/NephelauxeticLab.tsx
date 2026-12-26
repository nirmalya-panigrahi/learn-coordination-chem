import {useState} from 'react';
import {MathFormula} from '@/src/components/math/MathText';
import {SliderControl} from '@/src/components/visuals/SliderControl';
import {computeNephelauxeticEffect} from '@/src/utils/chemistryMath';

const LIGAND_PRESETS = [
  {name: 'F⁻ (0.89)', beta: 0.89},
  {name: 'H₂O (0.79)', beta: 0.79},
  {name: 'Cl⁻ (0.71)', beta: 0.71},
  {name: 'CN⁻ (0.58)', beta: 0.58},
  {name: 'I⁻ (0.44)', beta: 0.44},
];

export function NephelauxeticLab() {
  const [beta, setBeta] = useState<number>(0.75);
  const state = computeNephelauxeticEffect(beta, 918); // Cr(III) free-ion B = 918 cm^-1

  const baseRadius = 56;
  const expandedRadius = baseRadius * state.cloudRadiusScale;

  // Map energies (cm^-1) [0 .. 52000] onto horizontal bar [48 .. 548]
  const mapE = (cm1: number) => 48 + (Math.min(52000, Math.max(0, cm1)) / 52000) * 500;
  const free15BX = mapE(15 * state.bFree);
  const complex15BX = mapE(state.frenkelTerm15B);
  const ctEdgeX = mapE(state.ctEdgeCm1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <div>
            <p className="text-xs font-medium text-ink-subtle">Electron-Cloud Expansion & Term Compression</p>
            <p className="text-sm font-semibold text-ink">
              {state.regime}
              <span className="mx-2 text-ink-subtle">·</span>
              <span className="font-normal text-ink-muted">{state.ligandExample}</span>
            </p>
          </div>
          <div className="font-mono text-xs font-semibold text-cobalt tabular-nums">
            <MathFormula latex={`\\beta = ${beta.toFixed(2)}`} />
          </div>
        </div>

        {/* Cloud Expansion Visual */}
        <svg viewBox="0 0 600 220" className="w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label={`Electron cloud expansion at nephelauxetic ratio beta equals ${beta.toFixed(2)}`}>
          {/* Free-ion comparison left */}
          <g transform="translate(155, 112)">
            <circle cx="0" cy="0" r={baseRadius} fill="#94a3b8" fillOpacity="0.18" stroke="#64748b" strokeWidth="1.6" strokeDasharray="5 4" />
            <circle cx="0" cy="0" r="14" fill="#0f172a" />
            <text x="0" y="4" textAnchor="middle" className="fill-white text-[9px] font-mono font-semibold">M³⁺</text>
            {/* Tightly confined electrons */}
            <circle cx="-34" cy="-12" r="5" fill="#475569" />
            <circle cx="34" cy="12" r="5" fill="#475569" />
            <text x="0" y="-76" textAnchor="middle" className="fill-slate-600 text-[11px] font-medium">Free Ion (β = 1.00)</text>
            <text x="0" y="88" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
              B<tspan dy="2" fontSize="7.5">free</tspan><tspan dy="-2"> = {state.bFree} cm⁻¹</tspan>
            </text>
          </g>

          {/* Arrow */}
          <g>
            <line x1="252" y1="112" x2="318" y2="112" stroke="#0369a1" strokeWidth="2" />
            <polyline points="310,106 318,112 310,118" fill="none" stroke="#0369a1" strokeWidth="2" />
            <text x="285" y="102" textAnchor="middle" className="fill-sky-700 text-[9.5px] font-mono font-semibold">covalency</text>
          </g>

          {/* Expanded covalent complex right */}
          <g transform="translate(442, 112)">
            <circle cx="0" cy="0" r={expandedRadius} fill="#0369a1" fillOpacity="0.14" stroke="#0369a1" strokeWidth="2" />
            <circle cx="0" cy="0" r={baseRadius} fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
            {/* Surrounding ligand nodes */}
            {[0, 90, 180, 270].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const lx = Math.cos(rad) * 76;
              const ly = Math.sin(rad) * 76;
              return (
                <g key={deg}>
                  <circle cx={lx} cy={ly} r="9" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
                  <text x={lx} y={ly + 3.2} textAnchor="middle" className="fill-slate-900 text-[8.5px] font-mono font-semibold">L</text>
                </g>
              );
            })}
            <circle cx="0" cy="0" r="14" fill="#0369a1" />
            <text x="0" y="4" textAnchor="middle" className="fill-white text-[9px] font-mono font-semibold">M³⁺</text>
            {/* Expanded electrons farther apart */}
            <circle cx={-expandedRadius * 0.62} cy={-expandedRadius * 0.24} r="5" fill="#0369a1" />
            <circle cx={expandedRadius * 0.62} cy={expandedRadius * 0.24} r="5" fill="#0369a1" />
            <text x="0" y="-92" textAnchor="middle" className="fill-sky-800 text-[11px] font-semibold">
              Complex (β = {beta.toFixed(2)})
            </text>
            <text x="0" y="96" textAnchor="middle" className="fill-sky-700 text-[10px] font-mono font-semibold">
              B = {state.bComplex} cm⁻¹ ({state.cloudRadiusScale.toFixed(2)}× radius)
            </text>
          </g>
        </svg>

        {/* Energy Compression & CT Band Edge */}
        <div className="border-t border-rule pt-4">
          <p className="text-xs font-medium text-ink mb-2">
            Term Separation (15B) & Charge-Transfer (LMCT) Edge Shift
          </p>
          <svg viewBox="0 0 600 132" className="w-full h-auto" role="img" aria-label="Energy scale comparing 15B compression and LMCT band edge">
            {/* Baseline energy axis */}
            <line x1="48" y1="92" x2="548" y2="92" stroke="#0f172a" strokeWidth="1.4" />
            {[0, 10000, 20000, 30000, 40000, 50000].map((v) => (
              <g key={v}>
                <line x1={mapE(v)} y1="88" x2={mapE(v)} y2="96" stroke="#475569" strokeWidth="1" />
                <text x={mapE(v)} y="110" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
                  {v / 1000}k
                </text>
              </g>
            ))}
            <text x="298" y="126" textAnchor="middle" className="fill-slate-600 text-[9.5px] font-mono">
              Wavenumber (cm⁻¹) →
            </text>

            {/* Visible region band */}
            <rect x={mapE(14000)} y="16" width={mapE(26000) - mapE(14000)} height="76" fill="#0369a1" fillOpacity="0.06" />
            <text x={(mapE(14000) + mapE(26000)) / 2} y="27" textAnchor="middle" className="fill-sky-700 text-[8.5px] font-medium">
              Visible Window
            </text>

            {/* Intense LMCT absorption wall shifting inward */}
            <rect x={ctEdgeX} y="34" width={548 - ctEdgeX} height="58" fill="#be123c" fillOpacity="0.18" />
            <line x1={ctEdgeX} y1="30" x2={ctEdgeX} y2="92" stroke="#be123c" strokeWidth="2.2" />
            <text x={Math.min(502, ctEdgeX + 6)} y="46" className="fill-rose-800 text-[9.5px] font-mono font-semibold">
              LMCT Edge
            </text>

            {/* Free-ion 15B reference marker */}
            <line x1={free15BX} y1="54" x2={free15BX} y2="92" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" />
            <text x={free15BX} y="49" textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">
              15B<tspan dy="2" fontSize="6.5">free</tspan>
            </text>

            {/* Compressed complex 15B marker */}
            <line x1={complex15BX} y1="56" x2={complex15BX} y2="92" stroke="#0369a1" strokeWidth="3" />
            <circle cx={complex15BX} cy="56" r="4.5" fill="#0369a1" />
            <text x={complex15BX} y="47" textAnchor="middle" className="fill-sky-800 text-[9.5px] font-mono font-semibold">
              15B
            </text>
          </svg>
        </div>
      </div>

      {/* Control Deck */}
      <div className="lg:col-span-4 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <SliderControl
          id="beta-slider"
          label="Nephelauxetic Ratio ($\beta = B / B_{\mathrm{free}}$)"
          value={beta}
          min={0.35}
          max={1.0}
          step={0.01}
          displayValue={beta.toFixed(2)}
          onChange={setBeta}
          minLabel="0.35 (covalent)"
          maxLabel="1.00 (ionic)"
        />

        <div>
          <p className="text-xs font-medium text-ink-subtle mb-2">Typical Ligand Series (Cr³⁺)</p>
          <div className="flex flex-wrap gap-1.5">
            {LIGAND_PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => setBeta(p.beta)}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-mono font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  Math.abs(beta - p.beta) < 0.015
                    ? 'bg-ink text-white border-ink'
                    : 'bg-canvas text-ink border-rule hover:bg-surface-subtle'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-auto border-t border-rule pt-4 space-y-2.5 text-sm tabular-nums">
          <div className="flex justify-between">
            <span className="text-ink-muted">Complex Racah <MathFormula latex="B" /></span>
            <span className="font-mono font-semibold text-ink">{state.bComplex} cm⁻¹</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Term gap <MathFormula latex="15B" /></span>
            <span className="font-mono font-semibold text-cobalt">{state.frenkelTerm15B.toLocaleString()} cm⁻¹</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Relative cloud radius</span>
            <span className="font-mono font-semibold text-ink">{state.cloudRadiusScale.toFixed(2)}×</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">LMCT onset <span className="text-[11px] text-ink-subtle">(illustrative)</span></span>
            <span className="font-mono font-semibold text-crimson-sci">
              {state.ctEdgeNm} nm ({Math.round(state.ctEdgeCm1 / 1000)}k cm⁻¹)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

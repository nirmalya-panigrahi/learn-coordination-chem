import {useState} from 'react';
import {MathFormula} from '@/src/components/math/MathText';
import {SliderControl} from '@/src/components/visuals/SliderControl';
import {computeBackbondingState} from '@/src/utils/chemistryMathV2';

const SERIES_PRESETS = [
  {name: '[V(CO)₆]⁻', q: -1},
  {name: 'Cr(CO)₆', q: 0},
  {name: '[Mn(CO)₆]⁺', q: 1},
  {name: '[Fe(CO)₆]²⁺', q: 2},
];

export function BackbondingLab() {
  const [metalCharge, setMetalCharge] = useState<number>(0);
  const [hapticity, setHapticity] = useState<number>(5);

  const state = computeBackbondingState(metalCharge, hapticity);

  // Map nu(CO) [1600 .. 2300] onto horizontal IR spectrum x [44 .. 556]
  const mapNu = (nu: number) => 44 + ((nu - 1600) / 700) * 512;
  const peakX = mapNu(state.nuCO);
  const freeCoX = mapNu(2143);

  // Ring tilt angle visually reflects eta^5 (flat) vs eta^3 (slipped)
  const slipTilt = (5 - hapticity) * 14;
  const piOpacity = 0.08 + (state.piBackdonationPercent / 100) * 0.55;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <div>
            <p className="text-xs font-medium text-ink-subtle">Dewar–Chatt–Duncanson Orbital Overlap &amp; IR Shift</p>
            <p className="text-sm font-semibold text-ink">{state.isIsoelectronicLabel}</p>
          </div>
          <span className="font-mono text-xs font-semibold text-cobalt tabular-nums">
            <MathFormula latex={`\\nu(\\mathrm{CO}) = ${state.nuCO}\\;\\mathrm{cm^{-1}}`} />
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Synergic M-CO Bonding Diagram */}
          <svg viewBox="0 0 380 210" className="md:col-span-8 w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label={`Metal carbonyl synergic bonding diagram at charge ${metalCharge} with CO stretch ${state.nuCO} wavenumbers`}>
            <text x="190" y="20" textAnchor="middle" className="fill-slate-600 text-[11px] font-medium">
              σ-Donation (C → M) &amp; π* Back-Donation (M → CO)
            </text>

            {/* Metal d_pi lobes pushing density into CO pi* */}
            <ellipse cx="96" cy="76" rx="34" ry="18" fill="#0369a1" fillOpacity={piOpacity} stroke="#0369a1" strokeWidth="1.4" transform="rotate(-24 96 76)" />
            <ellipse cx="96" cy="144" rx="34" ry="18" fill="#0369a1" fillOpacity={piOpacity} stroke="#0369a1" strokeWidth="1.4" transform="rotate(24 96 144)" />

            {/* Carbon pi* lobes expanding as backdonation increases */}
            <ellipse cx="222" cy="74" rx={14 + state.piBackdonationPercent * 0.16} ry="12" fill="#be123c" fillOpacity={piOpacity} stroke="#be123c" strokeWidth="1.3" transform="rotate(22 222 74)" />
            <ellipse cx="222" cy="146" rx={14 + state.piBackdonationPercent * 0.16} ry="12" fill="#be123c" fillOpacity={piOpacity} stroke="#be123c" strokeWidth="1.3" transform="rotate(-22 222 146)" />

            {/* Curved backdonation arrows */}
            <path d="M 116 64 Q 160 40 202 62" fill="none" stroke="#0369a1" strokeWidth={1.2 + state.piBackdonationPercent * 0.025} strokeDasharray={state.piBackdonationPercent < 10 ? '3 3' : undefined} />
            <path d="M 116 156 Q 160 180 202 158" fill="none" stroke="#0369a1" strokeWidth={1.2 + state.piBackdonationPercent * 0.025} strokeDasharray={state.piBackdonationPercent < 10 ? '3 3' : undefined} />
            <text x="160" y="39" textAnchor="middle" className="fill-sky-700 text-[9.5px] font-mono font-semibold">
              π* back-donation ({state.piBackdonationPercent}%)
            </text>

            {/* Central sigma donation arrow */}
            <line x1="205" y1="110" x2="122" y2="110" stroke="#047857" strokeWidth="2.4" />
            <polyline points="130,104 122,110 130,116" fill="none" stroke="#047857" strokeWidth="2.4" />
            <text x="163" y="102" textAnchor="middle" className="fill-emerald-700 text-[9px] font-mono font-semibold">σ donation</text>

            {/* C-O bond lines scaled visually by bond order */}
            <line x1="242" y1="103" x2="296" y2="103" stroke="#0f172a" strokeWidth={state.coBondOrder > 2.6 ? 2.4 : 1.3} strokeDasharray={state.coBondOrder < 2.45 ? '4 2' : undefined} />
            <line x1="242" y1="110" x2="296" y2="110" stroke="#0f172a" strokeWidth="2.6" />
            <line x1="242" y1="117" x2="296" y2="117" stroke="#0f172a" strokeWidth={state.coBondOrder > 2.25 ? 2.4 : 1.1} />

            {/* Atoms */}
            <circle cx="96" cy="110" r="22" fill="#0f172a" stroke="#ffffff" strokeWidth="2" />
            <text x="96" y="114" textAnchor="middle" className="fill-white text-[12px] font-mono font-semibold">M</text>

            <circle cx="226" cy="110" r="18" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
            <text x="226" y="114" textAnchor="middle" className="fill-slate-900 text-[12px] font-mono font-semibold">C</text>

            <circle cx="314" cy="110" r="18" fill="#fee2e2" stroke="#be123c" strokeWidth="2" />
            <text x="314" y="114" textAnchor="middle" className="fill-rose-900 text-[12px] font-mono font-semibold">O</text>

            <text x="163" y="196" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
              M–C BO ≈ {state.mcBondOrder.toFixed(2)}  ·  C–O BO ≈ {state.coBondOrder.toFixed(2)}
            </text>
          </svg>

          {/* Ring Hapticity Slip Schematic */}
          <svg viewBox="0 0 190 210" className="md:col-span-4 w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label={`Cyclopentadienyl ring bound with hapticity eta ${hapticity}`}>
            <text x="95" y="20" textAnchor="middle" className="fill-slate-600 text-[10.5px] font-medium">
              Ring Hapticity: η<tspan dy="-3" fontSize="8">{hapticity}</tspan>
            </text>
            {/* Tilted Cp ring */}
            <g transform={`translate(95, 76) rotate(${-slipTilt})`}>
              <polygon points="0,-24 44,-8 30,22 -30,22 -44,-8" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
              <text x="0" y="5" textAnchor="middle" className="fill-amber-900 text-[10px] font-mono font-semibold">Cp</text>
            </g>
            {/* Coordination rays (number matches hapticity) */}
            {Array.from({length: 5}).map((_, i) => {
              const rx = 56 + i * 19.5;
              const bonded = i < hapticity;
              return (
                <line
                  key={i}
                  x1="95"
                  y1="152"
                  x2={rx}
                  y2={bonded ? 96 : 82}
                  stroke={bonded ? '#0369a1' : '#cbd5e1'}
                  strokeWidth={bonded ? 2 : 1.1}
                  strokeDasharray={bonded ? undefined : '3 3'}
                />
              );
            })}
            <circle cx="95" cy="152" r="16" fill="#0f172a" stroke="#ffffff" strokeWidth="2" />
            <text x="95" y="156" textAnchor="middle" className="fill-white text-[10px] font-mono font-semibold">M</text>
            <text x="95" y="196" textAnchor="middle" className="fill-sky-800 text-[9.5px] font-mono font-semibold">
              {state.electronCount}e⁻ valence
            </text>
          </svg>
        </div>

        {/* Simulated IR Spectrum */}
        <div className="border-t border-rule pt-4">
          <p className="text-xs font-medium text-ink mb-2">
            IR Carbonyl Stretching Band (compared with free CO at 2143 cm⁻¹)
          </p>
          <svg viewBox="0 0 600 112" className="w-full h-auto" role="img" aria-label="Infrared carbonyl stretching frequency plot">
            {/* Band regions */}
            <rect x={mapNu(1620)} y="18" width={mapNu(1730) - mapNu(1620)} height="64" fill="#ffe4e6" fillOpacity="0.6" />
            <rect x={mapNu(1750)} y="18" width={mapNu(1860) - mapNu(1750)} height="64" fill="#fef3c7" fillOpacity="0.6" />
            <rect x={mapNu(1860)} y="18" width={mapNu(2143) - mapNu(1860)} height="64" fill="#e0f2fe" fillOpacity="0.45" />
            <rect x={mapNu(2143)} y="18" width={mapNu(2280) - mapNu(2143)} height="64" fill="#f3e8ff" fillOpacity="0.65" />

            <text x={(mapNu(1620) + mapNu(1730)) / 2} y="30" textAnchor="middle" className="fill-rose-800 text-[8.5px] font-mono">μ₃-CO</text>
            <text x={(mapNu(1750) + mapNu(1860)) / 2} y="30" textAnchor="middle" className="fill-amber-800 text-[8.5px] font-mono">μ₂-CO</text>
            <text x={(mapNu(1860) + mapNu(2143)) / 2} y="30" textAnchor="middle" className="fill-sky-800 text-[8.5px] font-mono">Terminal CO</text>
            <text x={(mapNu(2143) + mapNu(2280)) / 2} y="30" textAnchor="middle" className="fill-purple-800 text-[8px] font-mono">Non-class.</text>

            {/* Axis */}
            <line x1="44" y1="82" x2="556" y2="82" stroke="#0f172a" strokeWidth="1.2" />
            {[1600, 1700, 1800, 1900, 2000, 2100, 2200, 2300].map((v) => (
              <g key={v}>
                <line x1={mapNu(v)} y1="78" x2={mapNu(v)} y2="86" stroke="#475569" strokeWidth="1" />
                <text x={mapNu(v)} y="99" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">{v}</text>
              </g>
            ))}

            {/* Free CO reference */}
            <line x1={freeCoX} y1="34" x2={freeCoX} y2="82" stroke="#64748b" strokeWidth="1.6" strokeDasharray="3 3" />
            <text x={freeCoX - 4} y="44" textAnchor="end" className="fill-slate-600 text-[8.5px] font-mono">free CO (2143)</text>

            {/* Active peak */}
            <line x1={peakX} y1="22" x2={peakX} y2="82" stroke={state.isNonClassical ? '#7e22ce' : '#0369a1'} strokeWidth="3.2" />
            <circle cx={peakX} cy="22" r="4.5" fill={state.isNonClassical ? '#7e22ce' : '#0369a1'} />
          </svg>
          {state.isNonClassical && (
            <p className="text-[11px] text-purple-900 bg-purple-50 border border-purple-200 rounded-lg px-3 py-1.5 mt-2">
              <strong>Non-classical carbonyl:</strong> negligible π* back-donation; σ-donation from weakly antibonding 5σ and electrostatic polarization push ν(CO) <em>above</em> free CO (2143 cm⁻¹).
            </p>
          )}
        </div>
      </div>

      {/* Control Deck */}
      <div className="lg:col-span-4 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <SliderControl
          id="metal-charge-slider"
          label="Effective Metal Charge ($q_{\mathrm{eff}}$)"
          value={metalCharge}
          min={-2}
          max={3}
          step={0.5}
          unit="e"
          displayValue={metalCharge > 0 ? `+${metalCharge.toFixed(1)}` : metalCharge.toFixed(1)}
          onChange={setMetalCharge}
          minLabel="−2 (rich)"
          maxLabel="+3 (poor)"
        />

        <div>
          <p className="text-xs font-medium text-ink-subtle mb-2">Isoelectronic d⁶ Series</p>
          <div className="grid grid-cols-2 gap-1.5">
            {SERIES_PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => setMetalCharge(p.q)}
                className={`min-h-[38px] rounded-lg text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                  metalCharge === p.q
                    ? 'bg-ink text-white border-ink'
                    : 'bg-canvas text-ink border-rule hover:bg-surface-subtle'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <SliderControl
          id="hapticity-slider"
          label="Ring Hapticity Slip ($\eta^3$ to $\eta^5$)"
          value={hapticity}
          min={3}
          max={5}
          step={1}
          displayValue={`η${hapticity}`}
          onChange={setHapticity}
          minLabel="η³ (slipped)"
          maxLabel="η⁵ (planar)"
        />

        <div className="mt-auto border-t border-rule pt-4 space-y-2.5 text-sm tabular-nums">
          <div className="flex justify-between">
            <span className="text-ink-muted">CO stretch <MathFormula latex="\nu(\mathrm{CO})" /></span>
            <span className="font-mono font-semibold text-cobalt">{state.nuCO} cm⁻¹</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Bond orders (M–C / C–O)</span>
            <span className="font-mono font-semibold text-ink">{state.mcBondOrder.toFixed(2)} / {state.coBondOrder.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Electron count</span>
            <span className="font-medium text-ink">{state.stabilityTag}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

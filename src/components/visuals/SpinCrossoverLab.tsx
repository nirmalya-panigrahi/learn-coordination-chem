import {useEffect, useState} from 'react';
import {MathFormula} from '@/src/components/math/MathText';
import {SliderControl} from '@/src/components/visuals/SliderControl';
import {computeSpinConfiguration} from '@/src/utils/chemistryMath';

interface SpinCrossoverLabProps {
  presetParams?: Record<string, number | string>;
}

interface OrbitalBoxProps {
  x: number;
  y: number;
  electrons: number; // 0, 1, or 2
  label: string;
}

function OrbitalSlot({x, y, electrons, label}: OrbitalBoxProps) {
  return (
    <g>
      <line x1={x - 24} y1={y} x2={x + 24} y2={y} stroke="#0f172a" strokeWidth={2.5} strokeLinecap="round" />
      {electrons >= 1 && (
        <g stroke="#0369a1" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
          <line x1={x - 8} y1={y + 16} x2={x - 8} y2={y - 18} />
          <polyline points={`${x - 13},${y - 12} ${x - 8},${y - 18} ${x - 3},${y - 12}`} fill="none" />
        </g>
      )}
      {electrons >= 2 && (
        <g stroke="#be123c" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
          <line x1={x + 8} y1={y - 18} x2={x + 8} y2={y + 16} />
          <polyline points={`${x + 3},${y + 10} ${x + 8},${y + 16} ${x + 13},${y + 10}`} fill="none" />
        </g>
      )}
      <text x={x} y={y + 34} textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
        {label}
      </text>
    </g>
  );
}

function distributeElectrons(count: number, boxes: number): number[] {
  const arr = new Array<number>(boxes).fill(0);
  let remaining = count;
  for (let i = 0; i < boxes && remaining > 0; i += 1) {
    arr[i] += 1;
    remaining -= 1;
  }
  for (let i = 0; i < boxes && remaining > 0; i += 1) {
    arr[i] += 1;
    remaining -= 1;
  }
  return arr;
}

const PRESETS = [
  {name: '[Fe(H₂O)₆]²⁺', dCount: 6, deltaO: 10400, piEff: 17600},
  {name: '[Fe(CN)₆]⁴⁻', dCount: 6, deltaO: 32800, piEff: 17600},
  {name: '[Co(NH₃)₆]³⁺', dCount: 6, deltaO: 22900, piEff: 18500},
  {name: 'd⁸ Oh (Ni²⁺)', dCount: 8, deltaO: 24000, piEff: 18000},
];

export function SpinCrossoverLab({presetParams}: SpinCrossoverLabProps) {
  const [dCount, setDCount] = useState<number>(
    typeof presetParams?.dCount === 'number' ? presetParams.dCount : 6
  );
  const [deltaO, setDeltaO] = useState<number>(
    typeof presetParams?.deltaO === 'number' ? presetParams.deltaO : 12500
  );
  const [piEff, setPiEff] = useState<number>(
    typeof presetParams?.piEff === 'number' ? presetParams.piEff : 18000
  );
  const [tempK, setTempK] = useState<number>(298);

  useEffect(() => {
    if (!presetParams) return;
    if (typeof presetParams.dCount === 'number') setDCount(presetParams.dCount);
    if (typeof presetParams.deltaO === 'number') setDeltaO(presetParams.deltaO);
    if (typeof presetParams.piEff === 'number') setPiEff(presetParams.piEff);
  }, [presetParams]);

  const state = computeSpinConfiguration(dCount, deltaO, piEff, tempK);
  const egSlots = distributeElectrons(state.eg, 2);
  const t2gSlots = distributeElectrons(state.t2g, 3);

  // Map Delta_o [0..40000] to pixel split separation around barycenter y=175
  const maxHalfGap = 92;
  const normalizedGap = (deltaO / 40000) * maxHalfGap * 1.45;
  const egY = Math.round(175 - Math.min(maxHalfGap, normalizedGap * 0.6));
  const t2gY = Math.round(175 + Math.min(maxHalfGap, normalizedGap * 0.4) + 18);
  const baryY = Math.round((2 * egY + 3 * t2gY) / 5);

  // Crossover gauge coordinates
  const markerX = (deltaO / 40000) * 320;
  const piLineX = (piEff / 40000) * 320;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Interactive Visual Stage */}
      <div className="lg:col-span-8 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-3">
          <div>
            <p className="text-xs text-ink-subtle font-medium">Live Octahedral Splitting Diagram</p>
            <p className="text-sm font-semibold text-ink">
              <MathFormula latex={`d^{${dCount}} \\;\\rightarrow\\; t_{2g}^{${state.t2g}}\\,e_g^{${state.eg}}`} />
              <span className="mx-2 text-ink-subtle">·</span>
              <span
                className={
                  state.spinState === 'Low-Spin'
                    ? 'text-emerald-sci'
                    : state.spinState === 'High-Spin'
                    ? 'text-amber-sci'
                    : state.spinState === 'Crossover Region'
                    ? 'text-crimson-sci'
                    : 'text-cobalt'
                }
              >
                {state.spinState}
              </span>
            </p>
          </div>
          <div className="text-right font-mono tabular-nums text-xs text-ink-muted">
            <div>
              Ground term: <MathFormula latex={state.termHint} />
            </div>
            <div>
              <MathFormula latex={`S = ${state.totalSpin},\\;\\mu_{\\mathrm{so}} = ${state.muSpinOnly.toFixed(2)}\\;\\mu_B`} />
            </div>
          </div>
        </div>

        {/* Main SVG Stage */}
        <svg
          viewBox="0 0 640 310"
          className="w-full h-auto"
          role="img"
          aria-label={`Octahedral d-orbital splitting diagram for d${dCount} configuration showing ${state.t2g} electrons in t2g and ${state.eg} electrons in eg`}
        >
          {/* Left: Free-ion barycenter reference */}
          <text x="82" y="34" textAnchor="middle" className="fill-slate-500 text-[11px] font-medium">
            Spherical Field
          </text>
          <line x1="28" y1={baryY} x2="136" y2={baryY} stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="82" y={baryY - 10} textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
            Barycenter (0)
          </text>

          {/* Dashed correlation fan lines */}
          <line x1="136" y1={baryY} x2="225" y2={egY} stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4 4" />
          <line x1="136" y1={baryY} x2="195" y2={t2gY} stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4 4" />

          {/* Split barycenter line */}
          <line x1="190" y1={baryY} x2="465" y2={baryY} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 4" />

          {/* e_g doublet */}
          <text x="195" y={egY - 26} className="fill-slate-800 text-[12px] font-semibold">
            e<tspan dy="2.5" fontSize="9">g</tspan><tspan dy="-2.5">  (+0.6 Δ₀)</tspan>
          </text>
          <OrbitalSlot x={275} y={egY} electrons={egSlots[0]} label="d(x²−y²)" />
          <OrbitalSlot x={355} y={egY} electrons={egSlots[1]} label="d(z²)" />

          {/* t_2g triplet */}
          <text x="195" y={t2gY + 52} className="fill-slate-800 text-[12px] font-semibold">
            t<tspan dy="2.5" fontSize="9">2g</tspan><tspan dy="-2.5">  (−0.4 Δ₀)</tspan>
          </text>
          <OrbitalSlot x={235} y={t2gY} electrons={t2gSlots[0]} label="d(xy)" />
          <OrbitalSlot x={315} y={t2gY} electrons={t2gSlots[1]} label="d(xz)" />
          <OrbitalSlot x={395} y={t2gY} electrons={t2gSlots[2]} label="d(yz)" />

          {/* Vertical Delta_o bracket */}
          <line x1="448" y1={egY} x2="448" y2={t2gY} stroke="#0369a1" strokeWidth="2" />
          <line x1="440" y1={egY} x2="456" y2={egY} stroke="#0369a1" strokeWidth="2" />
          <line x1="440" y1={t2gY} x2="456" y2={t2gY} stroke="#0369a1" strokeWidth="2" />
          <text x="466" y={(egY + t2gY) / 2 - 4} className="fill-sky-700 text-[12px] font-semibold font-mono">
            Δ₀ = {deltaO.toLocaleString()}
          </text>
          <text x="466" y={(egY + t2gY) / 2 + 12} className="fill-slate-500 text-[10px] font-mono">
            cm⁻¹
          </text>

          {/* Right Panel: Spin-Only Magnetic Gauge */}
          <g transform="translate(532, 165)">
            <text x="0" y="-92" textAnchor="middle" className="fill-slate-500 text-[11px] font-medium">
              Spin Moment μ<tspan dy="2.5" fontSize="8">so</tspan>
            </text>
            <path d="M -52 10 A 52 52 0 0 1 52 10" fill="none" stroke="#e2e8f0" strokeWidth="10" strokeLinecap="round" />
            {/* Arc progress for mu_so [0 .. 5.92] */}
            {(() => {
              const frac = Math.min(1, state.muSpinOnly / 5.92);
              const angle = Math.PI - frac * Math.PI;
              const ex = Math.cos(angle) * 52;
              const ey = 10 - Math.sin(angle) * 52;
              return frac > 0.01 ? (
                <path
                  d={`M -52 10 A 52 52 0 0 1 ${ex.toFixed(1)} ${ey.toFixed(1)}`}
                  fill="none"
                  stroke={state.unpaired === 0 ? '#047857' : '#0369a1'}
                  strokeWidth="10"
                  strokeLinecap="round"
                />
              ) : null;
            })()}
            <text x="0" y="-2" textAnchor="middle" className="fill-slate-900 text-[19px] font-mono font-semibold">
              {state.muSpinOnly.toFixed(2)}
            </text>
            <text x="0" y="16" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
              μ<tspan dy="2" fontSize="7.5">B</tspan><tspan dy="-2"> ({state.unpaired} unpaired)</tspan>
            </text>
            <text x="0" y="38" textAnchor="middle" className="fill-slate-600 text-[10px]">
              {state.unpaired === 0 ? 'Diamagnetic' : 'Paramagnetic'}
            </text>
          </g>
        </svg>

        {/* Bottom Crossover Phase Bar */}
        <div className="border-t border-rule pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs">
            <span className="font-medium text-ink">
              Crossover Phase Coordinate (<MathFormula latex="\Delta_o" /> vs. <MathFormula latex="\Pi_{\mathrm{eff}}" />)
            </span>
            <span className="font-mono tabular-nums text-ink-muted">
              {state.hasCrossover
                ? `HS pop. (${tempK} K, incl. degeneracy & ΔS): ${(state.boltzmannHSFraction * 100).toFixed(1)}%`
                : 'No spin crossover for this dⁿ configuration in Oh'}
            </span>
          </div>
          <svg viewBox="0 0 360 54" className="w-full max-w-xl h-auto" aria-label="Crossover phase boundary marker">
            <g transform="translate(20, 14)">
              <rect x="0" y="6" width={piLineX} height="12" rx="4" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1" />
              <rect x={piLineX} y="6" width={320 - piLineX} height="12" rx="4" fill="#d1fae5" stroke="#10b981" strokeWidth="1" />
              <line x1={piLineX} y1="0" x2={piLineX} y2="26" stroke="#be123c" strokeWidth="2" strokeDasharray="3 2" />
              <text x={piLineX} y="37" textAnchor="middle" className="fill-rose-700 text-[9px] font-mono font-semibold">
                Π<tspan dy="2" fontSize="6.5">eff</tspan><tspan dy="-2"> = {piEff.toLocaleString()}</tspan>
              </text>
              <text x="4" y="2" className="fill-amber-800 text-[9px] font-medium">
                High-Spin
              </text>
              <text x="316" y="2" textAnchor="end" className="fill-emerald-800 text-[9px] font-medium">
                Low-Spin
              </text>
              {/* Current Delta_o marker */}
              <circle cx={markerX} cy="12" r="7" fill="#0369a1" stroke="#ffffff" strokeWidth="2" />
            </g>
          </svg>
        </div>
      </div>

      {/* Control & Readout Deck */}
      <div className="lg:col-span-4 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div>
          <p className="text-xs font-medium text-ink-subtle mb-2">Configuration (dⁿ)</p>
          <div className="grid grid-cols-6 gap-1.5" role="group" aria-label="Select d-electron count">
            {[0, 3, 4, 5, 6, 7, 8, 10].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setDCount(n)}
                className={`min-h-[40px] rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
                  dCount === n
                    ? 'bg-ink text-white'
                    : 'bg-surface-subtle text-ink hover:bg-slate-200'
                }`}
              >
                d<sup>{n}</sup>
              </button>
            ))}
          </div>
        </div>

        <SliderControl
          id="delta-o-slider"
          label="Ligand Field Splitting ($\Delta_o$)"
          value={deltaO}
          min={0}
          max={40000}
          step={200}
          unit="cm⁻¹"
          displayValue={deltaO.toLocaleString()}
          onChange={setDeltaO}
          minLabel="0 (free ion)"
          maxLabel="40,000 (strong CN⁻)"
        />

        <SliderControl
          id="pairing-energy-slider"
          label="Mean Pairing Energy ($\Pi_{\mathrm{eff}}$)"
          value={piEff}
          min={8000}
          max={32000}
          step={200}
          unit="cm⁻¹"
          displayValue={piEff.toLocaleString()}
          onChange={setPiEff}
          minLabel="8,000"
          maxLabel="32,000"
        />

        <SliderControl
          id="temperature-slider"
          label="Temperature ($T$, entropy-driven SCO)"
          value={tempK}
          min={80}
          max={450}
          step={5}
          unit="K"
          displayValue={`${tempK}`}
          onChange={setTempK}
          minLabel="80 K (LS)"
          maxLabel="450 K (HS)"
        />

        {/* Quick Real-World Presets */}
        <div>
          <p className="text-xs font-medium text-ink-subtle mb-2">Example Complexes</p>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => {
                  setDCount(p.dCount);
                  setDeltaO(p.deltaO);
                  setPiEff(p.piEff);
                }}
                className="px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-rule bg-canvas hover:bg-surface-subtle text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Live Quantitative Readouts */}
        <div className="mt-auto border-t border-rule pt-4 space-y-2 text-sm tabular-nums">
          <div className="flex justify-between">
            <span className="text-ink-muted">LFSE (<MathFormula latex="O_h" />)</span>
            <span className="font-mono font-semibold text-ink">
              {state.lfseDeltaO.toFixed(1)} Δ₀ ({state.lfseCm1.toLocaleString()} cm⁻¹)
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Electron pairs (<MathFormula latex="p" />)</span>
            <span className="font-mono font-semibold text-ink">
              {state.pairedPairs} × <MathFormula latex="\Pi_{\mathrm{eff}}" /> ({state.pairingCostCm1.toLocaleString()} cm⁻¹)
            </span>
          </div>
          {state.hasCrossover && (
            <>
              <div className="flex justify-between">
                <span className="text-ink-muted">ΔE (LS − HS)</span>
                <span className="font-mono font-semibold text-cobalt">
                  {(state.lsTotalCm1 - state.hsTotalCm1).toLocaleString()} cm⁻¹
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-ink-muted">Degeneracy <MathFormula latex="g_{\mathrm{HS}}/g_{\mathrm{LS}}" /> · <MathFormula latex="\Delta S_{\mathrm{tot}}" /></span>
                <span className="font-mono text-ink">
                  {state.degeneracyRatio.toFixed(1)} · {state.deltaStotalJmolK.toFixed(1)} J/mol·K
                </span>
              </div>
              <p className="text-[11px] text-ink-subtle leading-snug pt-0.5">
                Includes electronic degeneracy and an illustrative vibrational entropy (ΔS_vib = {state.deltaSvibJmolK} J/mol·K).
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

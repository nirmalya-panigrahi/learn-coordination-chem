import {useEffect, useState} from 'react';
import {MathFormula} from '@/src/components/math/MathText';
import {SliderControl} from '@/src/components/visuals/SliderControl';
import {computeChelateEffect} from '@/src/utils/chemistryMathV2';

interface ChelateEffectLabProps {
  presetParams?: Record<string, number | string>;
}

export function ChelateEffectLab({presetParams}: ChelateEffectLabProps) {
  const [denticity, setDenticity] = useState<number>(
    typeof presetParams?.denticity === 'number' ? presetParams.denticity : 6
  );
  const [ringStrain, setRingStrain] = useState<number>(
    typeof presetParams?.ringStrain === 'number' ? presetParams.ringStrain : 4
  );

  useEffect(() => {
    if (!presetParams) return;
    if (typeof presetParams.denticity === 'number') setDenticity(presetParams.denticity);
    if (typeof presetParams.ringStrain === 'number') setRingStrain(presetParams.ringStrain);
  }, [presetParams]);

  const state = computeChelateEffect(denticity, ringStrain);

  // Map energy [-160 .. +40] onto horizontal bar centered around zero line x = 290
  const zeroX = 320;
  const scale = 1.65; // px per kJ/mol
  const barX = (val: number) => (val < 0 ? zeroX + val * scale : zeroX);
  const barW = (val: number) => Math.min(270, Math.abs(val) * scale);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <div>
            <p className="text-xs font-medium text-ink-subtle">Thermodynamic Decomposition (298 K)</p>
            <p className="text-sm font-semibold text-ink">{state.verdict}</p>
          </div>
          <span className="font-mono text-xs font-semibold text-cobalt tabular-nums">
            <MathFormula latex={`\\log\\beta \\approx ${state.logBeta.toFixed(1)}`} />
          </span>
        </div>

        {/* Delta H, -T Delta S, Delta G Bars */}
        <svg viewBox="0 0 460 190" className="w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label={`Chelate thermodynamic energy bars showing Delta G ${state.deltaG} kJ per mol`}>
          <line x1={zeroX} y1="22" x2={zeroX} y2="162" stroke="#0f172a" strokeWidth="1.5" />
          <text x={zeroX - 8} y="16" textAnchor="end" className="fill-emerald-700 text-[9px] font-mono">← Favorable (−)</text>
          <text x={zeroX + 8} y="16" textAnchor="start" className="fill-rose-700 text-[9px] font-mono">Penalty (+) →</text>

          {[
            {label: 'ΔH° (bond − strain)', val: state.deltaH, y: 42, color: state.deltaH <= 0 ? '#0369a1' : '#be123c'},
            {label: '−TΔS° (entropy release)', val: state.minusTDeltaS, y: 86, color: '#047857'},
            {label: 'ΔG° = ΔH° − TΔS°', val: state.deltaG, y: 130, color: '#0f172a'},
          ].map((row) => (
            <g key={row.label}>
              <text x="16" y={row.y + 14} className="fill-slate-700 text-[10.5px] font-medium">{row.label}</text>
              <rect
                x={barX(row.val)}
                y={row.y}
                width={Math.max(2, barW(row.val))}
                height="20"
                rx="3"
                fill={row.color}
                fillOpacity="0.88"
              />
              <text
                x={row.val <= 0 ? Math.max(150, barX(row.val) - 6) : Math.min(452, barX(row.val) + barW(row.val) + 6)}
                y={row.y + 14}
                textAnchor={row.val <= 0 ? 'end' : 'start'}
                className="fill-slate-900 text-[10px] font-mono font-semibold"
              >
                {row.val > 0 ? `+${row.val.toFixed(1)}` : row.val.toFixed(1)} kJ
              </text>
            </g>
          ))}

          <text x="230" y="179" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono">
            Displaced aqua ligands: {denticity} H₂O  ·  Net particle increase: +{state.netMoleculesReleased}
          </text>
        </svg>

        {/* Solvent Release Visual */}
        <div className="border-t border-rule pt-4 flex flex-wrap items-center justify-between gap-4 text-xs">
          <span className="text-ink-muted">
            <MathFormula latex={`[\\mathrm{M(H_2O)_6}] + \\kappa^{${denticity}}\\text{-L} \\rightleftharpoons [\\mathrm{M(H_2O)_{${6 - denticity}}L}] + ${denticity}\\,\\mathrm{H_2O}`} />
          </span>
          <span className="font-mono font-semibold text-emerald-sci tabular-nums">
            Δn = +{state.netMoleculesReleased} particles
          </span>
        </div>
      </div>

      {/* Control Deck */}
      <div className="lg:col-span-4 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <SliderControl
          id="denticity-slider"
          label="Ligand Denticity ($\kappa^1$ to $\kappa^6$)"
          value={denticity}
          min={1}
          max={6}
          step={1}
          displayValue={`κ${denticity}`}
          onChange={setDenticity}
          minLabel="κ¹ (monodentate)"
          maxLabel="κ⁶ (EDTA)"
        />

        <SliderControl
          id="ring-strain-slider"
          label="Chelate Ring Strain"
          value={ringStrain}
          min={0}
          max={40}
          step={2}
          unit="kJ/mol"
          displayValue={`${ringStrain}`}
          onChange={setRingStrain}
          minLabel="0 (5-ring ideal)"
          maxLabel="40 (strained)"
        />

        <div className="mt-auto border-t border-rule pt-4 space-y-2.5 text-sm tabular-nums">
          <div className="flex justify-between">
            <span className="text-ink-muted">Total <MathFormula latex="\Delta G^\circ" /></span>
            <span className="font-mono font-semibold text-ink">{state.deltaG.toFixed(1)} kJ/mol</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Formation <MathFormula latex="\log\beta" /> <span className="text-[11px] text-ink-subtle">(model)</span></span>
            <span className="font-mono font-semibold text-cobalt">{state.logBeta.toFixed(1)}</span>
          </div>
          <p className="text-[11px] text-ink-subtle leading-snug pt-1">
            Uses illustrative per-donor enthalpy (−16 kJ/mol) and entropy gain (−11.5 kJ/mol per ring) at 298 K.
          </p>
        </div>
      </div>
    </div>
  );
}

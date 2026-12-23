import {useState} from 'react';
import {MathFormula} from '@/src/components/math/MathText';
import {SliderControl} from '@/src/components/visuals/SliderControl';
import {QUENCHING_PRESETS, computeOrbitalQuenching} from '@/src/utils/chemistryMathV2';

export function OrbitalQuenchingLab() {
  const [presetId, setPresetId] = useState<string>('oh_co2');
  const [zeta, setZeta] = useState<number>(530);

  const state = computeOrbitalQuenching(presetId, zeta);

  // Build mu_eff comparison bar lengths (max 8.5 BM)
  const soWidth = (state.preset.muSpinOnly / 8.5) * 320;
  const effWidth = (state.muEff300K / 8.5) * 320;

  // Build conceptual mu_eff vs T curve [20K .. 300K]
  const curvePts: string[] = [];
  for (let i = 0; i <= 40; i += 1) {
    const t = 20 + (i / 40) * 280;
    const drop = state.preset.quenched || state.preset.lanthanide ? 0 : 0.85 * Math.exp(-t / 95);
    const val = Math.max(state.preset.muSpinOnly * 0.85, state.muEff300K - drop);
    const x = 48 + (i / 40) * 310;
    const y = 132 - (val / 8.5) * 102;
    curvePts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <div>
            <p className="text-xs font-medium text-ink-subtle">Effective Magnetic Moment vs. Spin-Only Baseline</p>
            <p className="text-sm font-semibold text-ink">
              {state.preset.label} · {state.regime}
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-cobalt tabular-nums">
            <MathFormula latex={`\\mu_{\\mathrm{eff}} \\approx ${state.muEff300K.toFixed(2)}\\;\\mu_B`} />
          </span>
        </div>

        {/* Comparison Bars */}
        <svg viewBox="0 0 480 120" className="w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label={`Magnetic moment comparison showing spin-only ${state.preset.muSpinOnly} versus effective ${state.muEff300K} Bohr magnetons`}>
          <text x="20" y="26" className="fill-slate-600 text-[10.5px] font-medium">
            Spin-only μ<tspan dy="2.5" fontSize="8">so</tspan><tspan dy="-2.5"> (L quenched)</tspan>
          </text>
          <rect x="20" y="34" width="320" height="16" rx="4" fill="#e2e8f0" />
          <rect x="20" y="34" width={soWidth} height="16" rx="4" fill="#64748b" />
          <text x={Math.min(460, 28 + soWidth)} y="46" className="fill-slate-800 text-[11px] font-mono font-semibold">
            {state.preset.muSpinOnly.toFixed(2)} μB
          </text>

          <text x="20" y="76" className="fill-slate-800 text-[10.5px] font-medium">
            Observed μ<tspan dy="2.5" fontSize="8">eff</tspan><tspan dy="-2.5"> (with orbital / SOC contribution)</tspan>
          </text>
          <rect x="20" y="84" width="320" height="18" rx="4" fill="#e0f2fe" />
          <rect x="20" y="84" width={effWidth} height="18" rx="4" fill="#0369a1" />
          <text x={Math.min(460, 28 + effWidth)} y="97" className="fill-sky-900 text-[11px] font-mono font-semibold">
            {state.muEff300K.toFixed(2)} μB
          </text>
        </svg>

        {/* Temperature Profile */}
        <svg viewBox="0 0 400 165" className="w-full h-auto" role="img" aria-label="Effective magnetic moment versus temperature curve">
          <line x1="48" y1="132" x2="365" y2="132" stroke="#0f172a" strokeWidth="1.2" />
          <line x1="48" y1="22" x2="48" y2="132" stroke="#0f172a" strokeWidth="1.2" />
          {/* Spin-only reference line */}
          <line
            x1="48"
            y1={132 - (state.preset.muSpinOnly / 8.5) * 102}
            x2="358"
            y2={132 - (state.preset.muSpinOnly / 8.5) * 102}
            stroke="#64748b"
            strokeWidth="1.3"
            strokeDasharray="4 3"
          />
          <polyline points={curvePts.join(' ')} fill="none" stroke="#0369a1" strokeWidth="2.6" />
          <text x="205" y="152" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">Temperature T (20 K → 300 K)</text>
          <text x="16" y="78" textAnchor="middle" transform="rotate(-90 16 78)" className="fill-slate-600 text-[10px] font-mono">μ_eff (μB)</text>
        </svg>

        <p className="text-xs text-ink-muted bg-canvas border border-rule rounded-lg p-3 leading-relaxed">
          {state.preset.note}
        </p>
      </div>

      {/* Control Deck */}
      <div className="lg:col-span-4 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div>
          <p className="text-xs font-medium text-ink-subtle mb-2">Representative Ion</p>
          <div className="flex flex-col gap-1.5">
            {QUENCHING_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPresetId(p.id);
                  setZeta(p.defaultZeta);
                }}
                className={`min-h-[40px] px-3 py-2 rounded-lg text-left text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                  presetId === p.id ? 'bg-ink text-white' : 'bg-surface-subtle text-ink hover:bg-slate-200'
                }`}
              >
                <span>{p.label}</span>
                <span className="font-mono opacity-80">{p.term}</span>
              </button>
            ))}
          </div>
        </div>

        <SliderControl
          id="soc-coupling-slider"
          label="Spin-Orbit Coupling ($\zeta$)"
          value={zeta}
          min={0}
          max={2500}
          step={50}
          unit="cm⁻¹"
          displayValue={zeta.toLocaleString()}
          onChange={setZeta}
          minLabel="0 (3d ideal)"
          maxLabel="2,500 (heavy 4d/5d)"
        />

        <div className="mt-auto border-t border-rule pt-4 space-y-2 text-sm tabular-nums">
          <div className="flex justify-between">
            <span className="text-ink-muted">Ground term</span>
            <span className="font-mono font-semibold text-ink">{state.preset.term}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Deviation above <MathFormula latex="\mu_{\mathrm{so}}" /></span>
            <span className="font-mono font-semibold text-cobalt">+{state.orbitalContributionPercent}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}

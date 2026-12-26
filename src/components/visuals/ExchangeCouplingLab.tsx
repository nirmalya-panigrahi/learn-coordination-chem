import {useEffect, useState} from 'react';
import {MathFormula} from '@/src/components/math/MathText';
import {SliderControl} from '@/src/components/visuals/SliderControl';
import {bleaneyBowersChiT, computeExchangeCoupling} from '@/src/utils/chemistryMathV2';

interface ExchangeCouplingLabProps {
  presetParams?: Record<string, number | string>;
}

export function ExchangeCouplingLab({presetParams}: ExchangeCouplingLabProps) {
  const [jValue, setJValue] = useState<number>(
    typeof presetParams?.jValue === 'number' ? presetParams.jValue : -150
  );

  useEffect(() => {
    if (typeof presetParams?.jValue === 'number') {
      setJValue(presetParams.jValue);
    }
  }, [presetParams]);

  const state = computeExchangeCoupling(jValue);

  // Build Bleaney-Bowers chi_M * T curve from 10 K to 400 K (scale 0 .. 1.2 cm^3 K mol^-1)
  const yMax = 1.2;
  const pts: string[] = [];
  for (let i = 0; i <= 80; i += 1) {
    const T = 10 + (i / 80) * 390;
    const val = bleaneyBowersChiT(T, jValue);
    const x = 52 + (i / 80) * 468;
    const y = 178 - (Math.min(yMax, val) / yMax) * 144;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  // Curie uncoupled reference line (J = 0, ≈ 0.812 cm^3 K mol^-1 for g = 2.08)
  const curieVal = bleaneyBowersChiT(300, 0);
  const curieY = 178 - (curieVal / yMax) * 144;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <div>
            <p className="text-xs font-medium text-ink-subtle">Bleaney–Bowers Dimeric Susceptibility (S₁ = S₂ = ½, g = 2.08)</p>
            <p className="text-sm font-semibold text-ink">{state.regime}</p>
          </div>
          <span className="font-mono text-xs font-semibold text-cobalt tabular-nums">
            <MathFormula latex={`2J = ${(2 * jValue).toFixed(0)}\\;\\mathrm{cm^{-1}}`} />
          </span>
        </div>

        {/* Spin Ladder + Bleaney-Bowers Curve */}
        <svg viewBox="0 0 560 218" className="w-full h-auto" role="img" aria-label={`Bleaney-Bowers chi T plot for exchange coupling J equals ${jValue} wavenumbers`}>
          {[0, 0.4, 0.8, 1.2].map((tick) => {
            const ty = 178 - (tick / yMax) * 144;
            return (
              <g key={tick}>
                <line x1="52" y1={ty} x2="520" y2={ty} stroke={tick === 0 ? '#0f172a' : '#e2e8f0'} strokeWidth={tick === 0 ? 1.3 : 1} />
                <text x="46" y={ty + 3.5} textAnchor="end" className="fill-slate-500 text-[9px] font-mono">{tick.toFixed(1)}</text>
              </g>
            );
          })}
          <line x1="52" y1="28" x2="52" y2="178" stroke="#0f172a" strokeWidth="1.3" />

          {/* Uncoupled Curie limit */}
          <line x1="52" y1={curieY} x2="520" y2={curieY} stroke="#94a3b8" strokeWidth="1.3" strokeDasharray="4 4" />
          <text x="516" y={curieY - 6} textAnchor="end" className="fill-slate-500 text-[9px] font-mono">
            Uncoupled Curie (J = 0, {curieVal.toFixed(2)})
          </text>

          {/* Active curve */}
          <polyline points={pts.join(' ')} fill="none" stroke={jValue < 0 ? '#0369a1' : '#047857'} strokeWidth="2.8" />

          {[0, 100, 200, 300, 400].map((t) => {
            const tx = 52 + (t / 400) * 468;
            return (
              <g key={t}>
                <line x1={tx} y1="174" x2={tx} y2="182" stroke="#475569" strokeWidth="1" />
                <text x={tx} y="195" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">{t} K</text>
              </g>
            );
          })}

          <text x="286" y="212" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">Temperature T (K)</text>
          <text x="14" y="102" textAnchor="middle" transform="rotate(-90 14 102)" className="fill-slate-600 text-[10px] font-mono">χ_M·T (cm³ K mol⁻¹)</text>
        </svg>

        {/* Singlet-Triplet Energy Gap Graphic */}
        <div className="border-t border-rule pt-4 flex flex-wrap items-center justify-around gap-4 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-mono font-semibold text-ink">Ground State:</span>
            <span className={`font-semibold ${state.groundSpin === 0 ? 'text-cobalt' : 'text-emerald-sci'}`}>
              {state.groundLabel}
            </span>
          </div>
          <div className="font-mono tabular-nums text-ink-muted">
            Gap ΔE(T − S) = {state.singletTripletGap > 0 ? `+${state.singletTripletGap}` : state.singletTripletGap} cm⁻¹
          </div>
        </div>
      </div>

      {/* Control Deck */}
      <div className="lg:col-span-4 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <SliderControl
          id="exchange-j-slider"
          label="Exchange Coupling ($J$)"
          value={jValue}
          min={-400}
          max={200}
          step={10}
          unit="cm⁻¹"
          displayValue={jValue > 0 ? `+${jValue}` : `${jValue}`}
          onChange={setJValue}
          minLabel="−400 (AF)"
          maxLabel="+200 (Ferro)"
        />

        <div className="grid grid-cols-3 gap-1.5">
          {[
            {label: 'Cu₂(OAc)₄', val: -150},
            {label: 'Uncoupled', val: 0},
            {label: 'Ferro', val: 120},
          ].map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setJValue(p.val)}
              className={`min-h-[38px] rounded-lg text-[11px] font-mono font-semibold border transition-colors cursor-pointer ${
                jValue === p.val ? 'bg-ink text-white border-ink' : 'bg-canvas text-ink border-rule hover:bg-surface-subtle'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="mt-auto border-t border-rule pt-4 space-y-2.5 text-sm tabular-nums">
          <div className="flex justify-between">
            <span className="text-ink-muted">χ<sub className="text-[10px]">M</sub>T at 300 K</span>
            <span className="font-mono font-semibold text-cobalt">{state.chiT300K.toFixed(3)} cm³·K/mol</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">χ<sub className="text-[10px]">M</sub> peak T<sub className="text-[10px]">max</sub></span>
            <span className="font-mono font-semibold text-ink">
              {state.chiPeakTempK !== null ? `~${state.chiPeakTempK} K` : 'None (ferro/Curie)'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

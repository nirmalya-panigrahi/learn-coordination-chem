import {useState} from 'react';
import {MathFormula} from '@/src/components/math/MathText';
import {SliderControl} from '@/src/components/visuals/SliderControl';
import {
  STABILITY_SYSTEMS,
  computeSpeciationAtPL,
  cumulativeLogBeta,
} from '@/src/utils/foundationsMath';

const COLORS = ['#475569', '#0369a1', '#047857', '#b45309', '#be123c', '#7e22ce', '#0f172a'];

export function StepwiseStabilityLab() {
  const [sysId, setSysId] = useState<string>('cu_en');
  const [pL, setPL] = useState<number>(6.0);

  const system = STABILITY_SYSTEMS.find((s) => s.id === sysId) ?? STABILITY_SYSTEMS[0];
  const logBetas = cumulativeLogBeta(system.logKs);
  const alphas = computeSpeciationAtPL(system.logKs, pL);
  const N = system.logKs.length;

  const minPL = -2;
  const maxPL = 13;
  const mapX = (x: number) => 46 + ((x - minPL) / (maxPL - minPL)) * 504;
  const mapY = (a: number) => 190 - a * 160;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <div>
            <p className="text-xs font-medium text-ink-subtle">Solution Speciation Diagram (αₙ vs. pL = −log[L])</p>
            <p className="text-sm font-semibold text-ink">{system.label}</p>
          </div>
          <span className="font-mono text-xs font-semibold text-cobalt tabular-nums">
            <MathFormula latex={`\\log\\beta_{${N}} = ${logBetas[N].toFixed(1)}`} />
          </span>
        </div>

        <svg viewBox="0 0 580 228" className="w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label={`Speciation curve for ${system.label}`}>
          {[0, 0.25, 0.5, 0.75, 1.0].map((tick) => (
            <g key={tick}>
              <line x1="46" y1={mapY(tick)} x2="550" y2={mapY(tick)} stroke={tick === 0 ? '#0f172a' : '#e2e8f0'} strokeWidth={tick === 0 ? 1.3 : 1} />
              <text x="40" y={mapY(tick) + 3.5} textAnchor="end" className="fill-slate-500 text-[9px] font-mono">{tick.toFixed(2)}</text>
            </g>
          ))}
          <line x1="46" y1="30" x2="46" y2="190" stroke="#0f172a" strokeWidth="1.3" />

          {Array.from({length: N + 1}).map((_, n) => {
            const pts: string[] = [];
            for (let i = 0; i <= 90; i += 1) {
              const xVal = minPL + (i / 90) * (maxPL - minPL);
              const vals = computeSpeciationAtPL(system.logKs, xVal);
              pts.push(`${mapX(xVal).toFixed(1)},${mapY(vals[n]).toFixed(1)}`);
            }
            return (
              <polyline
                key={n}
                points={pts.join(' ')}
                fill="none"
                stroke={COLORS[n % COLORS.length]}
                strokeWidth="2.4"
              />
            );
          })}

          {/* pL cursor */}
          <line x1={mapX(pL)} y1="30" x2={mapX(pL)} y2="190" stroke="#0f172a" strokeWidth="1.6" strokeDasharray="4 3" />

          {[-2, 0, 2, 4, 6, 8, 10, 12].map((tick) => (
            <g key={tick}>
              <line x1={mapX(tick)} y1="186" x2={mapX(tick)} y2="194" stroke="#475569" strokeWidth="1" />
              <text x={mapX(tick)} y="206" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">{tick}</text>
            </g>
          ))}

          <text x="298" y="222" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">pL = −log₁₀[L]  (← high [L]   |   dilute [L] →)</text>
          <text x="12" y="110" textAnchor="middle" transform="rotate(-90 12 110)" className="fill-slate-600 text-[10px] font-mono">Mole Fraction αₙ</text>
        </svg>

        {/* Active Speciation Fractions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono tabular-nums">
          {alphas.map((a, n) => (
            <div key={n} className="bg-canvas border border-rule rounded-lg px-3 py-2 flex justify-between items-center">
              <span style={{color: COLORS[n % COLORS.length]}} className="font-semibold">
                {n === 0 ? 'M' : `ML${n}`}
              </span>
              <span className="text-ink">{(a * 100).toFixed(1)}%</span>
            </div>
          ))}
        </div>

        <p className="text-xs text-ink-muted leading-relaxed bg-canvas border border-rule rounded-lg p-3">
          {system.note}
        </p>
      </div>

      <div className="lg:col-span-4 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div>
          <p className="text-xs font-medium text-ink-subtle mb-2">Experimental System</p>
          <div className="space-y-1.5" role="group" aria-label="Select stability system">
            {STABILITY_SYSTEMS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSysId(s.id)}
                className={`w-full text-left px-3 py-2.5 min-h-[40px] rounded-lg border text-xs font-mono font-semibold transition-colors cursor-pointer ${
                  s.id === sysId
                    ? 'bg-ink text-white border-ink'
                    : 'bg-canvas text-ink border-rule hover:bg-surface-subtle'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <SliderControl
          id="pl-slider"
          label="Free Ligand ($\mathrm{pL} = -\log_{10}[\mathrm{L}]$)"
          value={pL}
          min={minPL}
          max={maxPL}
          step={0.1}
          displayValue={pL.toFixed(1)}
          onChange={setPL}
          minLabel="−2 (concentrated)"
          maxLabel="13 (dilute)"
        />

        <div className="mt-auto border-t border-rule pt-4 space-y-1.5 text-xs font-mono tabular-nums">
          <p className="font-sans font-medium text-ink-subtle mb-1">Stepwise log Kᵢ (crossings at pL = log Kᵢ)</p>
          {system.logKs.map((k, idx) => (
            <div key={idx} className="flex justify-between">
              <span className="text-ink-muted">log K{idx + 1}</span>
              <span className="text-ink font-semibold">{k.toFixed(1)}  (log β{idx + 1} = {logBetas[idx + 1].toFixed(1)})</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

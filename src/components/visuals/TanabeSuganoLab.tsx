import {useState} from 'react';
import {MathFormula} from '@/src/components/math/MathText';
import {SliderControl} from '@/src/components/visuals/SliderControl';
import {getTanabeSuganoModel} from '@/src/utils/chemistryMath';

export function TanabeSuganoLab() {
  const [dCount, setDCount] = useState<number>(8);
  const [deltaOverB, setDeltaOverB] = useState<number>(12);

  const model = getTanabeSuganoModel(dCount);
  const maxX = 45;
  const maxY = 55;
  const plotLeft = 48;
  const plotRight = 560;
  const plotTop = 24;
  const plotBottom = 250;
  const width = plotRight - plotLeft;
  const height = plotBottom - plotTop;

  const mapX = (x: number) => plotLeft + (x / maxX) * width;
  const mapY = (y: number) => plotBottom - (Math.min(maxY, Math.max(0, y)) / maxY) * height;

  const activeTransitions = model.curves
    .filter((c) => !c.isGround)
    .map((c) => ({
      ...c,
      eb: c.evalEB(deltaOverB),
      cm1: Math.round(c.evalEB(deltaOverB) * model.defaultB),
    }))
    .filter((t) => t.eb > 0.4 && t.eb <= maxY)
    .sort((a, b) => a.eb - b.eb);

  // Build simulated UV-Vis spectrum trace from active E/B transitions
  const spectrumPoints: string[] = [];
  for (let i = 0; i <= 120; i += 1) {
    const eb = (i / 120) * maxY;
    let abs = 0;
    for (const t of activeTransitions) {
      const amp = t.spinAllowed ? 0.85 : 0.16;
      const sigma = t.spinAllowed ? 2.2 : 0.65;
      abs += amp * Math.exp(-Math.pow((eb - t.eb) / sigma, 2));
    }
    const sx = plotLeft + (i / 120) * width;
    const sy = 96 - Math.min(1.15, abs) * 68;
    spectrumPoints.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <div>
            <p className="text-xs font-medium text-ink-subtle">Interactive Tanabe-Sugano Correlation Chart</p>
            <p className="text-sm font-semibold text-ink">{model.title}</p>
          </div>
          <div className="font-mono text-xs tabular-nums text-ink-muted">
            <MathFormula latex={`\\binom{10}{${dCount}} = ${model.microstates}\\;\\text{microstates}`} />
          </div>
        </div>

        {/* Tanabe-Sugano SVG Plot */}
        <svg viewBox="0 0 600 292" className="w-full h-auto" role="img" aria-label={`Tanabe-Sugano diagram for d${dCount} octahedral complexes`}>
          {/* Grid lines */}
          {[0, 10, 20, 30, 40, 50].map((yTick) => (
            <g key={`y-${yTick}`}>
              <line x1={plotLeft} y1={mapY(yTick)} x2={plotRight} y2={mapY(yTick)} stroke="#e2e8f0" strokeWidth="1" />
              <text x={plotLeft - 8} y={mapY(yTick) + 3.5} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                {yTick}
              </text>
            </g>
          ))}
          {[0, 10, 20, 30, 40].map((xTick) => (
            <g key={`x-${xTick}`}>
              <line x1={mapX(xTick)} y1={plotTop} x2={mapX(xTick)} y2={plotBottom} stroke="#f1f5f9" strokeWidth="1" />
              <text x={mapX(xTick)} y={plotBottom + 16} textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                {xTick}
              </text>
            </g>
          ))}

          {/* Axes */}
          <line x1={plotLeft} y1={plotTop} x2={plotLeft} y2={plotBottom} stroke="#0f172a" strokeWidth="1.5" />
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="#0f172a" strokeWidth="1.5" />
          <text x={(plotLeft + plotRight) / 2} y="284" textAnchor="middle" className="fill-slate-700 text-[11px] font-mono font-medium">
            Δ₀ / B
          </text>
          <text x="15" y={(plotTop + plotBottom) / 2} textAnchor="middle" transform={`rotate(-90 15 ${(plotTop + plotBottom) / 2})`} className="fill-slate-700 text-[11px] font-mono font-medium">
            E / B
          </text>

          {/* Strong-field crossover discontinuity line */}
          {model.crossoverX !== null && (
            <g>
              <line
                x1={mapX(model.crossoverX)}
                y1={plotTop}
                x2={mapX(model.crossoverX)}
                y2={plotBottom}
                stroke="#be123c"
                strokeWidth="1.8"
                strokeDasharray="5 4"
              />
              <text x={mapX(model.crossoverX)} y={plotTop - 7} textAnchor="middle" className="fill-rose-700 text-[9.5px] font-mono font-semibold">
                Crossover (Δ₀/B ≈ {model.crossoverX})
              </text>
            </g>
          )}

          {/* Term curves */}
          {model.curves.map((curve) => {
            const pts: string[] = [];
            for (let i = 0; i <= 90; i += 1) {
              const x = (i / 90) * maxX;
              const y = curve.evalEB(x);
              pts.push(`${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`);
            }
            const endY = mapY(curve.evalEB(maxX));
            return (
              <g key={curve.id}>
                <polyline
                  points={pts.join(' ')}
                  fill="none"
                  stroke={curve.color}
                  strokeWidth={curve.isGround ? 2.6 : 2}
                  strokeDasharray={curve.spinAllowed ? undefined : '4 3'}
                />
                {!curve.isGround && endY >= plotTop + 4 && endY <= plotBottom - 4 && (
                  <text x={plotRight - 4} y={endY - 5} textAnchor="end" fill={curve.color} className="text-[9px] font-mono font-semibold">
                    {curve.label.split(' ')[0]}
                  </text>
                )}
              </g>
            );
          })}

          {/* Interactive vertical cursor */}
          <line
            x1={mapX(Math.min(maxX, deltaOverB))}
            y1={plotTop}
            x2={mapX(Math.min(maxX, deltaOverB))}
            y2={plotBottom}
            stroke="#0369a1"
            strokeWidth="1.8"
          />
          {activeTransitions.map((t) => (
            <circle
              key={`dot-${t.id}`}
              cx={mapX(Math.min(maxX, deltaOverB))}
              cy={mapY(t.eb)}
              r="4.5"
              fill={t.color}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          ))}
        </svg>

        {/* Coupled UV-Vis Absorption Spectrum Trace */}
        <div className="border-t border-rule pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1 text-xs">
            <span className="font-medium text-ink">Projected UV-Vis Spectrum (E/B axis, solid = spin-allowed, dashed = spin-forbidden)</span>
            <span className="font-mono text-ink-subtle tabular-nums">Free-ion B ≈ {model.defaultB} cm⁻¹</span>
          </div>
          <svg viewBox="0 0 600 112" className="w-full h-auto" role="img" aria-label="Simulated electronic absorption spectrum">
            <line x1={plotLeft} y1="96" x2={plotRight} y2="96" stroke="#94a3b8" strokeWidth="1.2" />
            <polygon points={`${plotLeft},96 ${spectrumPoints.join(' ')} ${plotRight},96`} fill="#0369a1" fillOpacity="0.12" />
            <polyline points={spectrumPoints.join(' ')} fill="none" stroke="#0369a1" strokeWidth="2.2" />
            <text x={(plotLeft + plotRight) / 2} y="109" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono">
              Transition Energy (E / B) →
            </text>
          </svg>
        </div>
      </div>

      {/* Control Deck */}
      <div className="lg:col-span-4 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div>
          <p className="text-xs font-medium text-ink-subtle mb-2">Configuration (d² to d⁸)</p>
          <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Select Tanabe-Sugano d configuration">
            {[2, 3, 4, 5, 6, 7, 8].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setDCount(n)}
                className={`min-h-[40px] rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
                  dCount === n ? 'bg-ink text-white' : 'bg-surface-subtle text-ink hover:bg-slate-200'
                }`}
              >
                d<sup>{n}</sup>
              </button>
            ))}
          </div>
        </div>

        <SliderControl
          id="delta-over-b-slider"
          label="Reduced Field ($\Delta_o / B$)"
          value={deltaOverB}
          min={0}
          max={45}
          step={0.5}
          displayValue={deltaOverB.toFixed(1)}
          onChange={setDeltaOverB}
          minLabel="0 (free ion)"
          maxLabel="45 (strong field)"
        />

        <div
          className={`text-xs leading-relaxed rounded-lg p-3 border ${
            model.isExact
              ? 'text-ink-muted bg-canvas border-rule'
              : 'text-amber-950 bg-amber-50 border-amber-300'
          }`}
          role={model.isExact ? undefined : 'note'}
        >
          {!model.isExact && (
            <strong className="block font-semibold text-amber-900 mb-0.5">
              Qualitative schematic only — do not read quantitative values
            </strong>
          )}
          {model.note}
          {!model.isExact && ' Exact analytical secular equations are used for d², d³, and d⁸.'}
        </div>

        {/* Active Transitions Table */}
        <div className="mt-auto border-t border-rule pt-4 space-y-2">
          <p className="text-xs font-medium text-ink-subtle">
            Allowed & Weak Bands at Δ₀/B = {deltaOverB.toFixed(1)}
          </p>
          {activeTransitions.length === 0 ? (
            <p className="text-xs text-ink-subtle">Drag Δ₀/B above 0 to resolve transitions.</p>
          ) : (
            <div className="space-y-1.5 text-xs font-mono tabular-nums">
              {activeTransitions.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-2">
                  <span style={{color: t.color}} className="font-semibold truncate">
                    {t.label}
                  </span>
                  <span className="text-ink whitespace-nowrap">
                    {t.eb.toFixed(1)} B ({t.cm1.toLocaleString()} cm⁻¹)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

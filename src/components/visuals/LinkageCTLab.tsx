import {useEffect, useState} from 'react';
import {MathFormula} from '@/src/components/math/MathText';
import {SliderControl} from '@/src/components/visuals/SliderControl';
import {computeLinkageCT} from '@/src/utils/chemistryMathV2';

interface LinkageCTLabProps {
  presetParams?: Record<string, number | string>;
}

export function LinkageCTLab({presetParams}: LinkageCTLabProps) {
  const [linkage, setLinkage] = useState<number>(
    typeof presetParams?.linkage === 'number' ? presetParams.linkage : 0
  ); // 0 = N-bound, 1 = S-bound
  const [ctGap, setCtGap] = useState<number>(
    typeof presetParams?.ctGap === 'number' ? presetParams.ctGap : 19000
  ); // ~526 nm permanganate-like

  useEffect(() => {
    if (!presetParams) return;
    if (typeof presetParams.linkage === 'number') setLinkage(presetParams.linkage);
    if (typeof presetParams.ctGap === 'number') setCtGap(presetParams.ctGap);
  }, [presetParams]);

  const state = computeLinkageCT(linkage, ctGap);

  // Build UV-Vis spectrum Envelope (CT band dominates d-d band by >100x)
  const ctPts: string[] = [];
  const ddPts: string[] = [];
  const mapX = (cm1: number) => 44 + ((cm1 - 10000) / 36000) * 512;

  for (let i = 0; i <= 120; i += 1) {
    const nu = 10000 + (i / 120) * 36000;
    const ctAbs = Math.exp(-Math.pow((nu - ctGap) / 2900, 2));
    const ddAbs = 0.05 * Math.exp(-Math.pow((nu - 18500) / 2000, 2)); // Visually scaled floor so learners can spot weak d-d
    ctPts.push(`${mapX(nu).toFixed(1)},${(116 - ctAbs * 88).toFixed(1)}`);
    ddPts.push(`${mapX(nu).toFixed(1)},${(116 - ddAbs * 88).toFixed(1)}`);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <div>
            <p className="text-xs font-medium text-ink-subtle">Linkage Geometry &amp; CT vs. d–d Intensity</p>
            <p className="text-sm font-semibold text-ink">{state.donorLabel}</p>
          </div>
          <span className="font-mono text-xs font-semibold text-cobalt tabular-nums">
            CT λ ≈ {state.ctWavelengthNm} nm
          </span>
        </div>

        {/* Ambidentate Geometry Diagram */}
        <svg viewBox="0 0 600 132" className="w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label={state.isSoftBound ? 'Bent sulfur-bound M-SCN linkage isomer' : 'Linear nitrogen-bound M-NCS linkage isomer'}>
          {!state.isSoftBound ? (
            <g>
              <line x1="165" y1="68" x2="430" y2="68" stroke="#0f172a" strokeWidth="2.8" />
              <circle cx="155" cy="68" r="24" fill="#0369a1" stroke="#ffffff" strokeWidth="2" />
              <text x="155" y="72" textAnchor="middle" className="fill-white text-[12px] font-mono font-semibold">M</text>

              <circle cx="245" cy="68" r="18" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2" />
              <text x="245" y="72" textAnchor="middle" className="fill-sky-900 text-[12px] font-mono font-semibold">N</text>

              <circle cx="338" cy="68" r="16" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
              <text x="338" y="72" textAnchor="middle" className="fill-slate-900 text-[11px] font-mono font-semibold">C</text>

              <circle cx="430" cy="68" r="20" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
              <text x="430" y="72" textAnchor="middle" className="fill-amber-900 text-[12px] font-mono font-semibold">S</text>

              <text x="300" y="24" textAnchor="middle" className="fill-slate-700 text-[11px] font-medium">
                Linear Isothiocyanato (∠M–N–C ≈ 175°)
              </text>
              <text x="300" y="114" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                ν(CN) ≈ {state.nuCN} cm⁻¹  ·  ν(CS) ≈ {state.nuCS} cm⁻¹
              </text>
            </g>
          ) : (
            <g>
              <line x1="155" y1="76" x2="250" y2="76" stroke="#0f172a" strokeWidth="2.8" />
              <line x1="250" y1="76" x2="345" y2="42" stroke="#0f172a" strokeWidth="2.8" />
              <line x1="345" y1="42" x2="432" y2="42" stroke="#0f172a" strokeWidth="2.8" />

              <circle cx="155" cy="76" r="24" fill="#b45309" stroke="#ffffff" strokeWidth="2" />
              <text x="155" y="80" textAnchor="middle" className="fill-white text-[12px] font-mono font-semibold">M</text>

              <circle cx="250" cy="76" r="20" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
              <text x="250" y="80" textAnchor="middle" className="fill-amber-900 text-[12px] font-mono font-semibold">S</text>

              <circle cx="345" cy="42" r="16" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
              <text x="345" y="46" textAnchor="middle" className="fill-slate-900 text-[11px] font-mono font-semibold">C</text>

              <circle cx="432" cy="42" r="18" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2" />
              <text x="432" y="46" textAnchor="middle" className="fill-sky-900 text-[12px] font-mono font-semibold">N</text>

              <text x="300" y="20" textAnchor="middle" className="fill-slate-700 text-[11px] font-medium">
                Bent Thiocyanato (∠M–S–C ≈ 105°)
              </text>
              <text x="300" y="114" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                ν(CN) ≈ {state.nuCN} cm⁻¹  ·  ν(CS) ≈ {state.nuCS} cm⁻¹
              </text>
            </g>
          )}
        </svg>

        {/* CT vs d-d Masking UV-Vis Plot */}
        <svg viewBox="0 0 600 148" className="w-full h-auto" role="img" aria-label="Charge transfer band masking weak d-d transition">
          <line x1="44" y1="116" x2="556" y2="116" stroke="#0f172a" strokeWidth="1.2" />
          <polygon points={`44,116 ${ctPts.join(' ')} 556,116`} fill="#be123c" fillOpacity="0.16" />
          <polyline points={ctPts.join(' ')} fill="none" stroke="#be123c" strokeWidth="2.5" />
          <polyline points={ddPts.join(' ')} fill="none" stroke="#0369a1" strokeWidth="2" strokeDasharray="4 3" />

          <text x={mapX(ctGap)} y="21" textAnchor="middle" className="fill-rose-800 text-[9.5px] font-mono font-semibold">
            CT (ε ≈ 4,500)
          </text>
          <text x={mapX(18500)} y="102" textAnchor="middle" className="fill-sky-800 text-[8.5px] font-mono">
            d–d (ε ≈ 35, scaled)
          </text>
          {[15000, 25000, 35000, 45000].map((v) => (
            <text key={v} x={mapX(v)} y="131" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
              {v / 1000}k
            </text>
          ))}
          <text x="300" y="144" textAnchor="middle" className="fill-slate-600 text-[9.5px] font-mono">Energy (cm⁻¹) →</text>
        </svg>
      </div>

      {/* Control Deck */}
      <div className="lg:col-span-4 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div>
          <p className="text-xs font-medium text-ink-subtle mb-2">Donor Atom Switch</p>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Switch ambidentate donor atom">
            <button
              type="button"
              onClick={() => setLinkage(0)}
              className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                linkage === 0 ? 'bg-ink text-white' : 'bg-surface-subtle text-ink hover:bg-slate-200'
              }`}
            >
              N-bound (M–NCS)
            </button>
            <button
              type="button"
              onClick={() => setLinkage(1)}
              className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                linkage === 1 ? 'bg-ink text-white' : 'bg-surface-subtle text-ink hover:bg-slate-200'
              }`}
            >
              S-bound (M–SCN)
            </button>
          </div>
        </div>

        <SliderControl
          id="ct-gap-slider"
          label="Donor–Acceptor CT Gap"
          value={ctGap}
          min={12000}
          max={45000}
          step={500}
          unit="cm⁻¹"
          displayValue={ctGap.toLocaleString()}
          onChange={setCtGap}
          minLabel="12k (visible red)"
          maxLabel="45k (UV)"
        />

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setCtGap(19000)}
            className="min-h-[36px] text-xs font-mono rounded-lg border border-rule bg-canvas hover:bg-surface-subtle text-ink cursor-pointer"
          >
            [MnO₄]⁻ (19k)
          </button>
          <button
            type="button"
            onClick={() => setCtGap(26800)}
            className="min-h-[36px] text-xs font-mono rounded-lg border border-rule bg-canvas hover:bg-surface-subtle text-ink cursor-pointer"
          >
            [CrO₄]²⁻ (27k)
          </button>
        </div>

        <div className="mt-auto border-t border-rule pt-4 space-y-2.5 text-sm">
          <div className="flex justify-between gap-2">
            <span className="text-ink-muted">HSAB match</span>
            <span className="text-right text-xs font-medium text-ink max-w-[160px]">{state.hsabPartner}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Color cue</span>
            <span className="font-medium text-cobalt text-xs text-right">{state.dominantColorHint}</span>
          </div>
          <div className="flex justify-between tabular-nums">
            <span className="text-ink-muted">IR <MathFormula latex="\nu(\mathrm{CS})" /></span>
            <span className="font-mono font-semibold text-ink">{state.nuCS} cm⁻¹</span>
          </div>
        </div>
      </div>
    </div>
  );
}

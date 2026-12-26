import {useState} from 'react';
import {MathFormula} from '@/src/components/math/MathText';
import {SliderControl} from '@/src/components/visuals/SliderControl';
import {computeMarcusRedox} from '@/src/utils/chemistryMath';

export function TaubeMarcusLab() {
  const [pathway, setPathway] = useState<number>(1); // 0 = outer, 1 = inner
  const [deltaR, setDeltaR] = useState<number>(0.14);

  const state = computeMarcusRedox(pathway, deltaR);

  // Marcus harmonic diabatic curves
  const maxE = Math.max(45, state.lambdaTotal * 1.15);
  const mapX = (q: number) => 54 + ((q + 0.3) / 1.6) * 485;
  const mapY = (e: number) => 205 - (Math.min(maxE, Math.max(-10, e)) / (maxE + 10)) * 165;

  const reactantPts: string[] = [];
  const productPts: string[] = [];
  for (let i = 0; i <= 100; i += 1) {
    const q = -0.3 + (i / 100) * 1.6;
    const gr = state.lambdaTotal * q * q;
    const gp = state.lambdaTotal * Math.pow(q - 1, 2) + state.deltaG0;
    reactantPts.push(`${mapX(q).toFixed(1)},${mapY(gr).toFixed(1)}`);
    productPts.push(`${mapX(q).toFixed(1)},${mapY(gp).toFixed(1)}`);
  }

  const crossX = mapX(state.crossingQ);
  const crossY = mapY(state.deltaGStar);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <div>
            <p className="text-xs font-medium text-ink-subtle">Mechanism & Marcus Reorganization Surface</p>
            <p className="text-sm font-semibold text-ink">
              {state.isInnerSphere ? 'Inner-Sphere (Taube Bridging Complex)' : 'Outer-Sphere (Intact Coordination Spheres)'}
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-cobalt tabular-nums">
            <MathFormula latex={`\\Delta G^\\ddagger = ${state.deltaGStar.toFixed(1)}\\;\\text{kcal/mol}`} />
          </span>
        </div>

        {/* Mechanism Schematic SVG */}
        <svg viewBox="0 0 600 132" className="w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label={state.isInnerSphere ? 'Taube inner-sphere bridged complex diagram' : 'Outer-sphere electron transfer diagram'}>
          {state.isInnerSphere ? (
            <g>
              {/* Left Co(III) sphere */}
              <circle cx="195" cy="66" r="42" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2" />
              <text x="195" y="61" textAnchor="middle" className="fill-sky-900 text-[12px] font-mono font-semibold">Co³⁺</text>
              <text x="195" y="77" textAnchor="middle" className="fill-sky-700 text-[9px] font-mono">(NH₃)₅ · LS d⁶</text>

              {/* Bridging Cl ligand */}
              <line x1="237" y1="66" x2="275" y2="66" stroke="#b45309" strokeWidth="4" />
              <line x1="325" y1="66" x2="363" y2="66" stroke="#b45309" strokeWidth="4" />
              <circle cx="300" cy="66" r="24" fill="#fef3c7" stroke="#b45309" strokeWidth="2.4" />
              <text x="300" y="64" textAnchor="middle" className="fill-amber-900 text-[12px] font-mono font-semibold">Cl⁻</text>
              <text x="300" y="77" textAnchor="middle" className="fill-amber-800 text-[8px] font-medium">bridge</text>

              {/* Right Cr(II) sphere */}
              <circle cx="405" cy="66" r="42" fill="#d1fae5" stroke="#047857" strokeWidth="2" />
              <text x="405" y="61" textAnchor="middle" className="fill-emerald-900 text-[12px] font-mono font-semibold">Cr²⁺</text>
              <text x="405" y="77" textAnchor="middle" className="fill-emerald-700 text-[9px] font-mono">(H₂O)₅ · HS d⁴</text>

              {/* Electron jump arrow */}
              <path d="M 380 28 Q 300 4 220 28" fill="none" stroke="#be123c" strokeWidth="2" strokeDasharray="4 2" />
              <text x="300" y="16" textAnchor="middle" className="fill-rose-700 text-[9.5px] font-mono font-semibold">e⁻ transfers via bridge → Cl⁻ moves to Cr³⁺</text>
            </g>
          ) : (
            <g>
              {/* Left intact sphere */}
              <circle cx="170" cy="66" r="46" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2" />
              <text x="170" y="61" textAnchor="middle" className="fill-sky-900 text-[12px] font-mono font-semibold">
                M<tspan dy="2.5" fontSize="8.5">ox</tspan>
              </text>
              <text x="170" y="78" textAnchor="middle" className="fill-sky-700 text-[9px] font-mono">intact sphere</text>

              {/* Tunneling gap */}
              <line x1="226" y1="66" x2="374" y2="66" stroke="#be123c" strokeWidth="2" strokeDasharray="6 4" />
              <text x="300" y="55" textAnchor="middle" className="fill-rose-700 text-[10px] font-mono font-semibold">e⁻ tunneling (no bridge)</text>
              <text x="300" y="84" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">bonds pre-stretch by Δr = {deltaR.toFixed(2)} Å</text>

              {/* Right intact sphere */}
              <circle cx="430" cy="66" r="46" fill="#d1fae5" stroke="#047857" strokeWidth="2" />
              <text x="430" y="61" textAnchor="middle" className="fill-emerald-900 text-[12px] font-mono font-semibold">
                M<tspan dy="2.5" fontSize="8.5">red</tspan>
              </text>
              <text x="430" y="78" textAnchor="middle" className="fill-emerald-700 text-[9px] font-mono">intact sphere</text>
            </g>
          )}
        </svg>

        {/* Marcus Diabatic Parabolas */}
        <svg viewBox="0 0 580 238" className="w-full h-auto" role="img" aria-label="Marcus diabatic free energy parabolas and crossing barrier">
          <line x1="54" y1="205" x2="540" y2="205" stroke="#0f172a" strokeWidth="1.4" />
          <line x1="54" y1="24" x2="54" y2="205" stroke="#0f172a" strokeWidth="1.4" />

          {/* Parabolas */}
          <polyline points={reactantPts.join(' ')} fill="none" stroke="#0369a1" strokeWidth="2.4" />
          <polyline points={productPts.join(' ')} fill="none" stroke="#047857" strokeWidth="2.4" />

          {/* Barrier vertical arrow */}
          <line x1={crossX} y1={mapY(0)} x2={crossX} y2={crossY} stroke="#be123c" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx={crossX} cy={crossY} r="5.5" fill="#be123c" stroke="#ffffff" strokeWidth="2" />
          <text x={crossX + 10} y={crossY - 4} className="fill-rose-700 text-[10px] font-mono font-semibold">
            ΔG‡ = {state.deltaGStar.toFixed(1)}
          </text>

          {/* Minima labels */}
          <text x={mapX(0)} y="198" textAnchor="middle" className="fill-sky-800 text-[10px] font-mono font-semibold">Reactants (q=0)</text>
          <text x={mapX(1)} y="198" textAnchor="middle" className="fill-emerald-800 text-[10px] font-mono font-semibold">Products (q=1)</text>
          <text x="297" y="228" textAnchor="middle" className="fill-slate-600 text-[10.5px] font-mono">Nuclear & Solvent Reorganization Coordinate (q)</text>
          <text x="18" y="114" textAnchor="middle" transform="rotate(-90 18 114)" className="fill-slate-600 text-[10.5px] font-mono">Free Energy G</text>
        </svg>
      </div>

      {/* Control Deck */}
      <div className="lg:col-span-4 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div>
          <p className="text-xs font-medium text-ink-subtle mb-2">Electron Transfer Pathway</p>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Select electron transfer pathway">
            <button
              type="button"
              onClick={() => setPathway(0)}
              className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                pathway === 0 ? 'bg-ink text-white' : 'bg-surface-subtle text-ink hover:bg-slate-200'
              }`}
            >
              Outer-Sphere
            </button>
            <button
              type="button"
              onClick={() => setPathway(1)}
              className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                pathway === 1 ? 'bg-ink text-white' : 'bg-surface-subtle text-ink hover:bg-slate-200'
              }`}
            >
              Inner-Sphere
            </button>
          </div>
        </div>

        <SliderControl
          id="bond-stretch-lambda"
          label="Inner-Sphere Bond Stretch ($\Delta r$)"
          value={deltaR}
          min={0}
          max={0.35}
          step={0.01}
          unit="Å"
          displayValue={deltaR.toFixed(2)}
          onChange={setDeltaR}
          minLabel="0.00 Å (rigid)"
          maxLabel="0.35 Å (large)"
        />

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-ink-subtle">Classic Couples</p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setPathway(0);
                setDeltaR(0.04);
              }}
              className="px-3 py-1.5 min-h-[36px] text-xs font-mono rounded-lg border border-rule bg-canvas hover:bg-surface-subtle text-ink cursor-pointer"
            >
              Ru(NH₃)₆²⁺/³⁺ (0.04 Å)
            </button>
            <button
              type="button"
              onClick={() => {
                setPathway(0);
                setDeltaR(0.18);
              }}
              className="px-3 py-1.5 min-h-[36px] text-xs font-mono rounded-lg border border-rule bg-canvas hover:bg-surface-subtle text-ink cursor-pointer"
            >
              Co(NH₃)₆²⁺/³⁺ (0.18 Å)
            </button>
          </div>
        </div>

        <div className="mt-auto border-t border-rule pt-4 space-y-2.5 text-sm tabular-nums">
          <div className="flex justify-between">
            <span className="text-ink-muted">Inner <MathFormula latex="\lambda_{\mathrm{in}}" /></span>
            <span className="font-mono font-semibold text-ink">{state.lambdaIn.toFixed(1)} kcal/mol</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Solvent <MathFormula latex="\lambda_{\mathrm{out}}" /></span>
            <span className="font-mono font-semibold text-ink">{state.lambdaOut.toFixed(1)} kcal/mol</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Total <MathFormula latex="\lambda" /></span>
            <span className="font-mono font-semibold text-cobalt">{state.lambdaTotal.toFixed(1)} kcal/mol</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Driving force <MathFormula latex="\Delta G^\circ" /></span>
            <span className="font-mono font-semibold text-ink">{state.deltaG0.toFixed(1)} kcal/mol</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Barrier <MathFormula latex="\Delta G^\ddagger" /></span>
            <span className="font-mono font-semibold text-crimson-sci">{state.deltaGStar.toFixed(1)} kcal/mol</span>
          </div>
          <p className="text-[11px] text-ink-subtle leading-snug pt-1">
            ΔG° is a state function (same on both routes); inner-sphere lowers the barrier only via reorganization/coupling (illustrative parameters).
          </p>
        </div>
      </div>
    </div>
  );
}

import {useState} from 'react';
import {MathFormula} from '@/src/components/math/MathText';
import {SliderControl} from '@/src/components/visuals/SliderControl';
import {JT_PRESETS, computeJahnTellerState} from '@/src/utils/chemistryMath';

export function JahnTellerLab() {
  const [presetId, setPresetId] = useState<string>('d9');
  const [qTheta, setQTheta] = useState<number>(0.65);
  const [qEpsilon, setQEpsilon] = useState<number>(0.0);

  const preset = JT_PRESETS.find((p) => p.id === presetId) ?? JT_PRESETS[0];
  const state = computeJahnTellerState(qTheta, qEpsilon, preset.degeneracy);

  // Contour marker on Mexican-hat plot (center 135, 130, radius 95)
  const cx = 135;
  const cy = 130;
  const markerX = cx + qTheta * 82;
  const markerY = cy - qEpsilon * 82;

  // Distorted octahedron bond lengths (pixels)
  const axLen = Math.round(58 * state.axialBondRatio);
  const eqLen = Math.round(58 * state.eqBondRatio);

  // Three warping minima on Mexican hat at phi = 0, 120, 240 deg
  const minR = preset.degeneracy === 'strong_eg' ? 50 : preset.degeneracy === 'weak_t2g' ? 18 : 0;
  const minima = [0, 120, 240].map((deg) => {
    const rad = (deg * Math.PI) / 180;
    return {x: cx + Math.cos(rad) * minR, y: cy - Math.sin(rad) * minR, deg};
  });

  // e_g splitting positions
  const dz2Y = Math.round(126 - state.dz2Shift * 68);
  const dx2y2Y = Math.round(126 - state.dx2y2Shift * 68);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <div>
            <p className="text-xs font-medium text-ink-subtle">Adiabatic Mexican-Hat Surface & Bond Geometry</p>
            <p className="text-sm font-semibold text-ink">{state.distortionType}</p>
          </div>
          <span className="font-mono text-xs text-cobalt font-semibold">
            <MathFormula latex={preset.dLabel} />
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          {/* Mexican Hat Contour Map */}
          <svg viewBox="0 0 270 260" className="w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label="Mexican-hat adiabatic potential energy contour map">
            <text x="135" y="20" textAnchor="middle" className="fill-slate-600 text-[11px] font-medium">
              Potential Surface E<tspan dy="2.5" fontSize="8">−</tspan><tspan dy="-2.5">(Q</tspan><tspan dy="2.5" fontSize="8">θ</tspan><tspan dy="-2.5">, Q</tspan><tspan dy="2.5" fontSize="8">ε</tspan><tspan dy="-2.5">)</tspan>
            </text>
            {/* Concentric contour rings */}
            <circle cx={cx} cy={cy} r="96" fill="#eff6ff" stroke="#cbd5e1" strokeWidth="1" />
            <circle cx={cx} cy={cy} r="74" fill="#dbeafe" stroke="#93c5fd" strokeWidth="1" />
            <circle cx={cx} cy={cy} r="50" fill="#bae6fd" stroke="#0369a1" strokeWidth="1.3" strokeDasharray={preset.degeneracy === 'none' ? '3 3' : undefined} />
            <circle cx={cx} cy={cy} r="28" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1" />
            <circle cx={cx} cy={cy} r="10" fill="#fee2e2" stroke="#be123c" strokeWidth="1.2" />

            {/* Axes */}
            <line x1="25" y1={cy} x2="245" y2={cy} stroke="#64748b" strokeWidth="1" strokeDasharray="3 3" />
            <line x1={cx} y1="30" x2={cx} y2="230" stroke="#64748b" strokeWidth="1" strokeDasharray="3 3" />
            <text x="242" y={cy - 5} textAnchor="end" className="fill-slate-700 text-[9.5px] font-mono">+Q<tspan dy="2" fontSize="7">θ</tspan></text>
            <text x="28" y={cy - 5} textAnchor="start" className="fill-slate-700 text-[9.5px] font-mono">−Q<tspan dy="2" fontSize="7">θ</tspan></text>
            <text x={cx + 5} y="40" className="fill-slate-700 text-[9.5px] font-mono">+Q<tspan dy="2" fontSize="7">ε</tspan></text>

            {/* Three equivalent minima (for strong/weak JT) */}
            {preset.degeneracy !== 'none' &&
              minima.map((m) => (
                <g key={m.deg}>
                  <circle cx={m.x} cy={m.y} r="6" fill="#047857" fillOpacity="0.25" stroke="#047857" strokeWidth="1.6" />
                  <circle cx={m.x} cy={m.y} r="2" fill="#047857" />
                </g>
              ))}

            {/* Current coordinate position */}
            <circle cx={markerX} cy={markerY} r="7.5" fill="#be123c" stroke="#ffffff" strokeWidth="2" />
            <text x="135" y="248" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono">
              Green dots = 3 warped minima · Red = current state
            </text>
          </svg>

          {/* Distorted Octahedron */}
          <svg viewBox="0 0 270 260" className="w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label="Distorted octahedral complex showing axial and equatorial bond lengths">
            <text x="135" y="20" textAnchor="middle" className="fill-slate-600 text-[11px] font-medium">
              Axial vs. Equatorial Bonds
            </text>
            {/* Equatorial plane ellipse */}
            <ellipse cx="135" cy="130" rx={eqLen} ry={eqLen * 0.36} fill="#0369a1" fillOpacity="0.06" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />

            {/* Axial z bonds */}
            <line x1="135" y1={130 - axLen} x2="135" y2={130 + axLen} stroke={state.deltaZ > 0.02 ? '#be123c' : '#0f172a'} strokeWidth="2.8" />
            <circle cx="135" cy={130 - axLen} r="9" fill="#ffffff" stroke={state.deltaZ > 0.02 ? '#be123c' : '#0f172a'} strokeWidth="2" />
            <circle cx="135" cy={130 + axLen} r="9" fill="#ffffff" stroke={state.deltaZ > 0.02 ? '#be123c' : '#0f172a'} strokeWidth="2" />

            {/* Equatorial x/y bonds */}
            <line x1={135 - eqLen} y1="130" x2={135 + eqLen} y2="130" stroke="#0369a1" strokeWidth="2.8" />
            <line x1={135 - eqLen * 0.5} y1={130 - eqLen * 0.28} x2={135 + eqLen * 0.5} y2={130 + eqLen * 0.28} stroke="#0369a1" strokeWidth="2.2" />
            <circle cx={135 - eqLen} cy="130" r="8.5" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.8" />
            <circle cx={135 + eqLen} cy="130" r="8.5" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.8" />
            <circle cx={135 - eqLen * 0.5} cy={130 - eqLen * 0.28} r="7" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.5" />
            <circle cx={135 + eqLen * 0.5} cy={130 + eqLen * 0.28} r="7" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.5" />

            {/* Metal center */}
            <circle cx="135" cy="130" r="13" fill="#0f172a" stroke="#ffffff" strokeWidth="2" />
            <text x="135" y="134" textAnchor="middle" className="fill-white text-[9.5px] font-mono font-semibold">M</text>

            <text x="135" y="236" textAnchor="middle" className="fill-rose-700 text-[10px] font-mono font-semibold">
              r<tspan dy="2" fontSize="7.5">ax</tspan><tspan dy="-2"> = {state.axialBondRatio.toFixed(2)} r₀  ·  r</tspan><tspan dy="2" fontSize="7.5">eq</tspan><tspan dy="-2"> = {state.eqBondRatio.toFixed(2)} r₀</tspan>
            </text>
            <text x="135" y="250" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
              Mean bond preserved: 2r<tspan dy="1.8" fontSize="6.5">ax</tspan><tspan dy="-1.8"> + 4r</tspan><tspan dy="1.8" fontSize="6.5">eq</tspan><tspan dy="-1.8"> = 6r₀</tspan>
            </text>
          </svg>
        </div>

        {/* e_g Orbital Splitting & EPR Bar */}
        <div className="border-t border-rule pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <svg viewBox="0 0 280 180" className="w-full h-auto" aria-label="e_g orbital splitting into d_z2 and d_x2-y2">
            <text x="140" y="18" textAnchor="middle" className="fill-slate-600 text-[10.5px] font-medium">
              e<tspan dy="2.2" fontSize="8">g</tspan><tspan dy="-2.2"> Sub-Splitting (Barycenter = 0)</tspan>
            </text>
            <line x1="28" y1="126" x2="252" y2="126" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4 3" />
            <line x1="65" y1={dz2Y} x2="132" y2={dz2Y} stroke="#0369a1" strokeWidth="3" strokeLinecap="round" />
            <text x="98" y={dz2Y - 8} textAnchor="middle" className="fill-sky-800 text-[10px] font-mono font-semibold">d(z²)</text>
            <line x1="152" y1={dx2y2Y} x2="219" y2={dx2y2Y} stroke="#be123c" strokeWidth="3" strokeLinecap="round" />
            <text x="185" y={dx2y2Y - 8} textAnchor="middle" className="fill-rose-800 text-[10px] font-mono font-semibold">d(x²−y²)</text>
          </svg>
          <div className="bg-canvas border border-rule rounded-lg p-3.5 text-xs space-y-1.5">
            <p className="font-semibold text-ink">Predicted EPR Signature</p>
            <p className="font-mono text-cobalt font-semibold">{state.eprRegime}</p>
            <p className="font-mono tabular-nums text-ink-muted">
              g∥ = {state.gParallel.toFixed(2)}  ·  g⊥ = {state.gPerp.toFixed(2)}
            </p>
            <p className="text-ink-subtle leading-relaxed">{preset.description}</p>
          </div>
        </div>
      </div>

      {/* Control Deck */}
      <div className="lg:col-span-4 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div>
          <p className="text-xs font-medium text-ink-subtle mb-2">Orbital Degeneracy Case</p>
          <div className="flex flex-col gap-1.5">
            {JT_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPresetId(p.id)}
                className={`min-h-[40px] px-3 py-2 rounded-lg text-left text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                  presetId === p.id
                    ? 'bg-ink text-white'
                    : 'bg-surface-subtle text-ink hover:bg-slate-200'
                }`}
              >
                <span>{p.label}</span>
                <span className="font-mono opacity-80">
                  {p.degeneracy === 'strong_eg' ? 'Strong' : p.degeneracy === 'weak_t2g' ? 'Weak' : 'Inactive'}
                </span>
              </button>
            ))}
          </div>
        </div>

        <SliderControl
          id="q-theta-slider"
          label="Tetragonal Mode ($Q_\theta$)"
          value={qTheta}
          min={-1}
          max={1}
          step={0.05}
          displayValue={qTheta.toFixed(2)}
          onChange={setQTheta}
          minLabel="−1.0 (z-in)"
          maxLabel="+1.0 (z-out)"
        />

        <SliderControl
          id="q-epsilon-slider"
          label="Rhombic Mode ($Q_\epsilon$)"
          value={qEpsilon}
          min={-1}
          max={1}
          step={0.05}
          displayValue={qEpsilon.toFixed(2)}
          onChange={setQEpsilon}
          minLabel="−1.0"
          maxLabel="+1.0"
        />

        <div className="mt-auto border-t border-rule pt-4 space-y-2 text-sm tabular-nums">
          <div className="flex justify-between">
            <span className="text-ink-muted">Radius <MathFormula latex="\rho" /></span>
            <span className="font-mono font-semibold text-ink">{state.rho.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Stabilization <MathFormula latex="E_-" /></span>
            <span className="font-mono font-semibold text-emerald-sci">{state.energyLower.toFixed(2)} arb</span>
          </div>
        </div>
      </div>
    </div>
  );
}

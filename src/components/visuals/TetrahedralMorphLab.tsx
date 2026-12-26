import {useState} from 'react';
import {MathFormula} from '@/src/components/math/MathText';
import {SliderControl} from '@/src/components/visuals/SliderControl';
import {computeTetraAngleMorph} from '@/src/utils/chemistryMath';

export function TetrahedralMorphLab() {
  const [angleDeg, setAngleDeg] = useState<number>(109.5);
  const state = computeTetraAngleMorph(angleDeg);

  // Project 4 morphing ligands around central metal at (130, 125)
  // At 90 deg (D4h): all 4 lie strictly in the horizontal plane (z = 0)
  // At 109.5 deg (Td): ideal alternating cube corners
  const rad = ((angleDeg - 90) / 30) * (Math.PI / 4); // 0 at D4h, ~0.51 at Td
  const R = 68;
  const pz = Math.sin(rad) * 48;
  const pr = Math.cos(rad) * R;
  const ligands = [
    {x: 130 + pr * 0.85, y: 125 - pz - pr * 0.25, front: true, label: 'L₁'},
    {x: 130 - pr * 0.85, y: 125 - pz + pr * 0.25, front: false, label: 'L₂'},
    {x: 130 + pr * 0.35, y: 125 + pz + pr * 0.42, front: true, label: 'L₃'},
    {x: 130 - pr * 0.35, y: 125 + pz - pr * 0.42, front: false, label: 'L₄'},
  ];

  // Orbital energy ladder mapping: energy [-0.55 .. +1.30] Δ_o -> y [212 .. 42]
  const mapE = (e: number) => 162 - e * 92;

  // Build UV-Vis Gaussian band representing molar absorptivity epsilon_max
  const specPoints: string[] = [];
  for (let i = 0; i <= 80; i += 1) {
    const xVal = i / 80;
    const peak = state.epsilonMax * Math.exp(-Math.pow((xVal - 0.56) / 0.14, 2));
    const px = 20 + xVal * 260;
    const py = 108 - (peak / 560) * 86;
    specPoints.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <div>
            <p className="text-xs font-medium text-ink-subtle">Geometry & Inversion Symmetry Morph</p>
            <p className="text-sm font-semibold text-ink">
              {state.geometryName}
              <span className="mx-2 text-ink-subtle">·</span>
              <MathFormula latex={`\\text{Point group } ${state.symmetryPointGroup}`} />
            </p>
          </div>
          <span
            className={`text-xs font-semibold ${
              state.hasInversionCenter ? 'text-amber-sci' : 'text-cobalt'
            }`}
          >
            {state.hasInversionCenter ? 'Center of inversion i present' : 'No inversion center (i absent)'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          {/* 3D-Projected Polyhedron */}
          <svg viewBox="0 0 260 250" className="w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label={`Four-coordinate ligand geometry at ${angleDeg} degrees`}>
            <text x="130" y="22" textAnchor="middle" className="fill-slate-600 text-[11px] font-medium">
              Angle θ = {angleDeg.toFixed(1)}°
            </text>
            {/* Polyhedron edges */}
            <polygon
              points={ligands.map((l) => `${l.x.toFixed(1)},${l.y.toFixed(1)}`).join(' ')}
              fill="#0369a1"
              fillOpacity="0.06"
              stroke="#94a3b8"
              strokeWidth="1"
              strokeDasharray="4 3"
            />
            <line x1={ligands[0].x} y1={ligands[0].y} x2={ligands[1].x} y2={ligands[1].y} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
            <line x1={ligands[2].x} y1={ligands[2].y} x2={ligands[3].x} y2={ligands[3].y} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />

            {/* Back bonds */}
            {ligands.filter((l) => !l.front).map((l) => (
              <g key={l.label}>
                <line x1="130" y1="125" x2={l.x} y2={l.y} stroke="#64748b" strokeWidth="2.5" strokeDasharray="4 2" />
                <circle cx={l.x} cy={l.y} r="10" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
                <text x={l.x} y={l.y + 3.5} textAnchor="middle" className="fill-slate-700 text-[9px] font-mono font-semibold">{l.label}</text>
              </g>
            ))}

            {/* Central metal */}
            <circle cx="130" cy="125" r="14" fill="#0369a1" stroke="#ffffff" strokeWidth="2.5" />
            <text x="130" y="129" textAnchor="middle" className="fill-white text-[10px] font-mono font-semibold">M</text>

            {/* Front bonds */}
            {ligands.filter((l) => l.front).map((l) => (
              <g key={l.label}>
                <line x1="130" y1="125" x2={l.x} y2={l.y} stroke="#0f172a" strokeWidth="2.8" />
                <circle cx={l.x} cy={l.y} r="11" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
                <text x={l.x} y={l.y + 3.5} textAnchor="middle" className="fill-slate-900 text-[9px] font-mono font-semibold">{l.label}</text>
              </g>
            ))}

            {/* Inversion center marker */}
            <text x="130" y="234" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
              {state.hasInversionCenter ? 'Inversion symmetry: i ∈ D₄h' : 'p–d mixing permitted (acentric)'}
            </text>
          </svg>

          {/* Energy Splitting Levels */}
          <svg viewBox="0 0 280 250" className="w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label="d-orbital energy splitting levels">
            <text x="140" y="22" textAnchor="middle" className="fill-slate-600 text-[11px] font-medium">
              d-Orbital Levels (Δ₀ units, Barycenter = 0)
            </text>
            <line x1="28" y1={mapE(0)} x2="255" y2={mapE(0)} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 4" />
            <text x="252" y={mapE(0) - 5} textAnchor="end" className="fill-slate-400 text-[9px] font-mono">0</text>
            {state.levels.map((lvl) => {
              const y = mapE(lvl.energy);
              const color = lvl.group === 't2' ? '#0369a1' : '#b45309';
              const isNearPlanarBottom = angleDeg <= 96 && (lvl.label === 'd_{z^2}' || lvl.label === 'd_{xz}, d_{yz}');
              const textOffset = isNearPlanarBottom ? (lvl.label === 'd_{z^2}' ? -2 : 8) : 3.5;
              const labelText = `${lvl.label.replace(/[_^{}]/g, '')}${lvl.degeneracy === 2 ? ' (×2)' : ''}`;
              return (
                <g key={lvl.label}>
                  <line x1="56" y1={y} x2="152" y2={y} stroke={color} strokeWidth="3" strokeLinecap="round" />
                  <text x="160" y={y + textOffset} className="fill-slate-800 text-[9.5px] font-mono font-medium">
                    {labelText}
                  </text>
                  <text x="49" y={y + textOffset} textAnchor="end" className="fill-slate-500 text-[8.5px] font-mono">
                    {lvl.energy >= 0 ? `+${lvl.energy.toFixed(2)}` : lvl.energy.toFixed(2)}
                  </text>
                </g>
              );
            })}
            <text x="140" y="236" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono">
              Σ gᵢEᵢ = {Math.abs(state.barycenterSum).toFixed(4)} · cube-corner axes
            </text>
          </svg>
        </div>

        <p className="text-[11px] text-ink-muted leading-snug bg-canvas border border-rule rounded-lg px-3 py-2">
          <strong>Axis convention:</strong> Uses tetrahedral cube-corner axes (ligands sit on the xy diagonals at 90°). Therefore <span className="font-mono">d_xy</span> points directly at the ligands and rises to <span className="font-mono">+1.23 Δ₀</span> — playing the role of <span className="font-mono">d_(x²−y²)</span> in standard axis-aligned square-planar diagrams.
        </p>

        {/* Molar Absorptivity (Laporte) Curve */}
        <div className="border-t border-rule pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs">
            <span className="font-medium text-ink">Illustrative d–d Molar Absorptivity Band (qualitative model)</span>
            <span className="font-mono tabular-nums text-cobalt font-semibold">
              <MathFormula latex={`\\varepsilon_{\\max} \\approx ${state.epsilonMax}\\;\\mathrm{M^{-1}cm^{-1}}`} />
            </span>
          </div>
          <svg viewBox="0 0 300 124" className="w-full max-w-lg h-auto" aria-label="Molar absorptivity peak responding to inversion symmetry">
            <line x1="20" y1="108" x2="280" y2="108" stroke="#94a3b8" strokeWidth="1.2" />
            <line x1="20" y1="14" x2="20" y2="108" stroke="#94a3b8" strokeWidth="1.2" />
            <polygon
              points={`20,108 ${specPoints.join(' ')} 280,108`}
              fill={state.hasInversionCenter ? '#f59e0b' : '#0369a1'}
              fillOpacity="0.18"
            />
            <polyline
              points={specPoints.join(' ')}
              fill="none"
              stroke={state.hasInversionCenter ? '#b45309' : '#0369a1'}
              strokeWidth="2.4"
            />
            <text x="150" y="121" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
              Visible Wavelength (λ) →
            </text>
          </svg>
        </div>
      </div>

      {/* Right Deck */}
      <div className="lg:col-span-4 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <SliderControl
          id="tetra-angle-morph"
          label="Ligand Angle Morph ($\theta$)"
          value={angleDeg}
          min={90}
          max={120}
          step={0.5}
          unit="°"
          displayValue={angleDeg.toFixed(1)}
          onChange={setAngleDeg}
          minLabel="90° (D₄h planar)"
          maxLabel="120° (D₂d)"
        />

        <div className="space-y-2">
          <p className="text-xs font-medium text-ink-subtle">Jump to Symmetry Limit</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              {label: '90° D₄h', val: 90},
              {label: '109.5° Td', val: 109.5},
              {label: '120° D₂d', val: 120},
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setAngleDeg(item.val)}
                className={`min-h-[40px] rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
                  Math.abs(angleDeg - item.val) < 1
                    ? 'bg-ink text-white'
                    : 'bg-surface-subtle text-ink hover:bg-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-auto border-t border-rule pt-4 space-y-2.5 text-sm tabular-nums">
          <div className="flex justify-between">
            <span className="text-ink-muted">Splitting span</span>
            <span className="font-mono font-semibold text-ink">
              {state.ratioToOh.toFixed(3)} Δ₀
              {Math.abs(angleDeg - 109.5) < 1.2 ? ' (≈ 4/9)' : ''}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Laporte rule</span>
            <span className="font-medium text-right text-ink text-xs max-w-[170px]">{state.laporteStatus}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Color intensity</span>
            <span className="font-mono font-semibold text-cobalt">
              {state.epsilonMax > 250 ? 'Intense (like [CoCl₄]²⁻)' : 'Weak (like Oh complexes)'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

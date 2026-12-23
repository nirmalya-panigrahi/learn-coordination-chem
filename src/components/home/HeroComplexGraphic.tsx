import {useState} from 'react';
import {MathText} from '@/src/components/math/MathText';

type FocusPart = 'metal' | 'eg' | 't2g';

const FOCUS_NOTES: Record<FocusPart, {title: string; detail: string}> = {
  metal: {
    title: 'Central Metal Ion ($\\mathrm{M}^{z+}$)',
    detail: 'Acts as a Lewis acid providing empty valence orbitals and holding $d^n$ electrons whose arrangement sets color, magnetism, and geometry.',
  },
  eg: {
    title: 'On-Axis Ligands ($e_g$ repulsion)',
    detail: 'The six ligands lie directly along $\\pm x, \\pm y, \\pm z$, colliding head-on with $d_{x^2-y^2}$ and $d_{z^2}$ to push the $e_g$ set up by $+0.6\\,\\Delta_o$.',
  },
  t2g: {
    title: 'Between-Axis Space ($t_{2g}$ orbitals)',
    detail: 'Lobes of $d_{xy}, d_{xz}, d_{yz}$ slip cleanly between the ligand axes, experiencing weaker repulsion ($-0.4\\,\\Delta_o$) and ideal geometry for $\\pi$ backbonding.',
  },
};

export function HeroComplexGraphic() {
  const [focus, setFocus] = useState<FocusPart>('eg');

  const activeNote = FOCUS_NOTES[focus];

  return (
    <div className="bg-surface border border-rule rounded-xl p-5 flex flex-col justify-between gap-4 h-full">
      <div className="flex items-center justify-between gap-2 text-xs text-ink-subtle">
        <span className="font-medium">Interactive Octahedral Primer</span>
        <span className="font-mono">Oₕ symmetry</span>
      </div>

      <svg
        viewBox="0 0 360 255"
        className="w-full h-auto"
        role="img"
        aria-label="Interactive octahedral coordination complex diagram showing central metal, axial e_g ligands, and between-axis t_2g region"
      >
        {/* Subtle t2g between-axis diagonal lobes */}
        <g
          opacity={focus === 't2g' ? 0.95 : 0.25}
          className="cursor-pointer transition-opacity"
          onClick={() => setFocus('t2g')}
        >
          <ellipse cx="148" cy="96" rx="30" ry="11" fill="#047857" fillOpacity="0.22" stroke="#047857" strokeWidth="1.5" transform="rotate(42 148 96)" />
          <ellipse cx="212" cy="96" rx="30" ry="11" fill="#047857" fillOpacity="0.22" stroke="#047857" strokeWidth="1.5" transform="rotate(-42 212 96)" />
          <ellipse cx="148" cy="156" rx="30" ry="11" fill="#047857" fillOpacity="0.22" stroke="#047857" strokeWidth="1.5" transform="rotate(-42 148 156)" />
          <ellipse cx="212" cy="156" rx="30" ry="11" fill="#047857" fillOpacity="0.22" stroke="#047857" strokeWidth="1.5" transform="rotate(42 212 156)" />
        </g>

        {/* Equatorial dashed square plane */}
        <polygon
          points="84,126 150,94 276,126 210,158"
          fill="#0369a1"
          fillOpacity="0.05"
          stroke="#94a3b8"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />

        {/* Octahedron wireframe silhouette */}
        <line x1="180" y1="30" x2="84" y2="126" stroke="#cbd5e1" strokeWidth="1" />
        <line x1="180" y1="30" x2="276" y2="126" stroke="#cbd5e1" strokeWidth="1" />
        <line x1="180" y1="222" x2="84" y2="126" stroke="#cbd5e1" strokeWidth="1" />
        <line x1="180" y1="222" x2="276" y2="126" stroke="#cbd5e1" strokeWidth="1" />

        {/* On-axis bonds (clickable for eg) */}
        <g className="cursor-pointer" onClick={() => setFocus('eg')}>
          <line x1="180" y1="30" x2="180" y2="222" stroke={focus === 'eg' ? '#0369a1' : '#64748b'} strokeWidth={focus === 'eg' ? 3 : 2} />
          <line x1="84" y1="126" x2="276" y2="126" stroke={focus === 'eg' ? '#0369a1' : '#64748b'} strokeWidth={focus === 'eg' ? 3 : 2} />
          <line x1="150" y1="94" x2="210" y2="158" stroke={focus === 'eg' ? '#0369a1' : '#94a3b8'} strokeWidth={focus === 'eg' ? 2.4 : 1.5} strokeDasharray="3 2" />

          {/* Six ligand spheres */}
          {[
            {x: 180, y: 30, label: 'L'},
            {x: 180, y: 222, label: 'L'},
            {x: 84, y: 126, label: 'L'},
            {x: 276, y: 126, label: 'L'},
            {x: 150, y: 94, label: 'L'},
            {x: 210, y: 158, label: 'L'},
          ].map((l, idx) => (
            <g key={idx}>
              <circle
                cx={l.x}
                cy={l.y}
                r={idx >= 4 ? 11 : 13}
                fill={focus === 'eg' ? '#e0f2fe' : '#ffffff'}
                stroke={focus === 'eg' ? '#0369a1' : '#475569'}
                strokeWidth="2"
              />
              <text
                x={l.x}
                y={l.y + 3.5}
                textAnchor="middle"
                className="fill-slate-900 text-[10px] font-mono font-semibold"
              >
                {l.label}
              </text>
            </g>
          ))}
        </g>

        {/* Central metal ion */}
        <g className="cursor-pointer" onClick={() => setFocus('metal')}>
          <circle
            cx="180"
            cy="126"
            r="22"
            fill={focus === 'metal' ? '#0369a1' : '#0f172a'}
            stroke="#ffffff"
            strokeWidth="3"
          />
          <text x="180" y="130" textAnchor="middle" className="fill-white text-[12px] font-mono font-semibold">
            M<tspan dy="-4" fontSize="8">z+</tspan>
          </text>
        </g>

        {/* Axis cues */}
        <text x="196" y="22" className="fill-slate-400 text-[9.5px] font-mono">+z</text>
        <text x="294" y="130" className="fill-slate-400 text-[9.5px] font-mono">+y</text>
        <text x="130" y="88" className="fill-slate-400 text-[9.5px] font-mono">−x</text>
      </svg>

      {/* Interactive Layer Switcher */}
      <div className="space-y-3 border-t border-rule pt-3.5">
        <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Inspect complex components">
          {(
            [
              {id: 'metal', label: 'Metal Ion'},
              {id: 'eg', label: 'Ligand Axes'},
              {id: 't2g', label: 'Off-Axis t₂g'},
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFocus(item.id)}
              className={`min-h-[36px] px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                focus === item.id ? 'bg-ink text-white' : 'bg-surface-subtle text-ink hover:bg-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="text-xs leading-relaxed text-ink-muted min-h-[54px]">
          <p className="font-semibold text-ink mb-0.5">
            <MathText text={activeNote.title} />
          </p>
          <p>
            <MathText text={activeNote.detail} />
          </p>
        </div>
      </div>
    </div>
  );
}

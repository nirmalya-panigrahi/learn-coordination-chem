import {useState} from 'react';
import {MathFormula} from '@/src/components/math/MathText';
import {ISOMER_FAMILIES, type IsomerFamily} from '@/src/utils/foundationsMath';

function IsomerSchematic({family}: {family: IsomerFamily}) {
  if (family.geometry === 'Tetrahedral (T_d)') {
    return (
      <svg viewBox="0 0 260 175" className="w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label="Tetrahedral chiral enantiomer mirror pair">
        <text x="130" y="18" textAnchor="middle" className="fill-slate-600 text-[10px] font-medium">Mirror Plane (σ): Non-Superimposable R / S</text>
        <line x1="130" y1="28" x2="130" y2="162" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="4 4" />
        {[65, 195].map((cx, idx) => {
          const s = idx === 0 ? 1 : -1;
          return (
            <g key={cx}>
              <line x1={cx} y1="95" x2={cx} y2="48" stroke="#0f172a" strokeWidth="2" />
              <line x1={cx} y1="95" x2={cx - 34 * s} y2="122" stroke="#0f172a" strokeWidth="2" />
              <line x1={cx} y1="95" x2={cx + 30 * s} y2="112" stroke="#64748b" strokeWidth="1.6" strokeDasharray="3 2" />
              <line x1={cx} y1="95" x2={cx + 12 * s} y2="142" stroke="#0f172a" strokeWidth="2" />
              <circle cx={cx} cy="95" r="11" fill="#0369a1" />
              <text x={cx} y="99" textAnchor="middle" className="fill-white text-[9px] font-mono font-semibold">M</text>
              <circle cx={cx} cy="48" r="9" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.5" />
              <text x={cx} y="51" textAnchor="middle" className="fill-sky-900 text-[8.5px] font-mono font-bold">A</text>
              <circle cx={cx - 34 * s} cy="122" r="9" fill="#fef3c7" stroke="#b45309" strokeWidth="1.5" />
              <text x={cx - 34 * s} y="125" textAnchor="middle" className="fill-amber-900 text-[8.5px] font-mono font-bold">B</text>
              <circle cx={cx + 30 * s} cy="112" r="9" fill="#d1fae5" stroke="#047857" strokeWidth="1.5" />
              <text x={cx + 30 * s} y="115" textAnchor="middle" className="fill-emerald-900 text-[8.5px] font-mono font-bold">C</text>
              <circle cx={cx + 12 * s} cy="142" r="9" fill="#ffe4e6" stroke="#be123c" strokeWidth="1.5" />
              <text x={cx + 12 * s} y="145" textAnchor="middle" className="fill-rose-900 text-[8.5px] font-mono font-bold">D</text>
            </g>
          );
        })}
      </svg>
    );
  }

  if (family.geometry === 'Square-Planar (D₄ₕ)') {
    return (
      <svg viewBox="0 0 260 155" className="w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label="Three square-planar geometric isomers of MABCD">
        <text x="130" y="18" textAnchor="middle" className="fill-slate-600 text-[10px] font-medium">All 3 Isomers Share σ_h Plane → Achiral</text>
        {[
          {cx: 48, labels: ['A', 'B', 'C', 'D'], caption: 'A trans C'},
          {cx: 130, labels: ['A', 'C', 'B', 'D'], caption: 'A trans B'},
          {cx: 212, labels: ['A', 'B', 'D', 'C'], caption: 'A trans D'},
        ].map((g) => {
          const pts = [
            {x: g.cx, y: 44, l: g.labels[0], fill: '#e0f2fe', stroke: '#0369a1'},
            {x: g.cx + 30, y: 78, l: g.labels[1], fill: '#fef3c7', stroke: '#b45309'},
            {x: g.cx, y: 112, l: g.labels[2], fill: '#d1fae5', stroke: '#047857'},
            {x: g.cx - 30, y: 78, l: g.labels[3], fill: '#ffe4e6', stroke: '#be123c'},
          ];
          return (
            <g key={g.caption}>
              {pts.map((p) => (
                <g key={p.l}>
                  <line x1={g.cx} y1="78" x2={p.x} y2={p.y} stroke="#475569" strokeWidth="1.8" />
                  <circle cx={p.x} cy={p.y} r="8.5" fill={p.fill} stroke={p.stroke} strokeWidth="1.4" />
                  <text x={p.x} y={p.y + 3} textAnchor="middle" className="fill-slate-900 text-[8px] font-mono font-bold">{p.l}</text>
                </g>
              ))}
              <circle cx={g.cx} cy="78" r="9.5" fill="#0f172a" />
              <text x={g.cx} y="81" textAnchor="middle" className="fill-white text-[8px] font-mono font-bold">M</text>
              <text x={g.cx} y="140" textAnchor="middle" className="fill-slate-600 text-[8.5px] font-mono">{g.caption}</text>
            </g>
          );
        })}
      </svg>
    );
  }

  // Octahedral overview diagram showing trans-pair axes
  return (
    <svg viewBox="0 0 260 155" className="w-full h-auto bg-canvas rounded-lg border border-rule" role="img" aria-label={`Octahedral isomer geometry for ${family.formula}`}>
      <text x="130" y="18" textAnchor="middle" className="fill-slate-600 text-[10px] font-medium">
        {family.geometricCount} geom. · {family.enantiomerPairs} chiral pair{family.enantiomerPairs === 1 ? '' : 's'} → {family.totalStereoisomers} total
      </text>
      <polygon points="130,34 180,78 130,122 80,78" fill="#0369a1" fillOpacity="0.06" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" />
      <line x1="130" y1="34" x2="130" y2="122" stroke="#0f172a" strokeWidth="2" />
      <line x1="80" y1="78" x2="180" y2="78" stroke="#0f172a" strokeWidth="2" />
      <line x1="100" y1="104" x2="160" y2="52" stroke="#64748b" strokeWidth="1.6" strokeDasharray="3 2" />
      {family.id === 'oh_maa2b2' || family.id === 'oh_maa3' ? (
        <>
          <path d="M 130 34 Q 178 36 180 78" fill="none" stroke="#047857" strokeWidth="2.8" />
          <path d="M 80 78 Q 84 114 130 122" fill="none" stroke="#047857" strokeWidth="2.8" />
          {family.id === 'oh_maa3' && (
            <path d="M 100 104 Q 134 90 160 52" fill="none" stroke="#b45309" strokeWidth="2.4" strokeDasharray="4 2" />
          )}
        </>
      ) : null}
      {[
        {x: 130, y: 34, c: '#0369a1'},
        {x: 130, y: 122, c: '#0369a1'},
        {x: 80, y: 78, c: '#b45309'},
        {x: 180, y: 78, c: '#b45309'},
        {x: 100, y: 104, c: '#be123c'},
        {x: 160, y: 52, c: '#be123c'},
      ].map((n, idx) => (
        <circle key={idx} cx={n.x} cy={n.y} r="7" fill="#ffffff" stroke={n.c} strokeWidth="2" />
      ))}
      <circle cx="130" cy="78" r="12" fill="#0f172a" />
      <text x="130" y="82" textAnchor="middle" className="fill-white text-[9.5px] font-mono font-semibold">M</text>
      <text x="130" y="143" textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">
        Match identical trans-pairs to avoid double-counting
      </text>
    </svg>
  );
}

export function IsomerLab() {
  const [selectedId, setSelectedId] = useState<string>('oh_maa2b2');
  const family = ISOMER_FAMILIES.find((f) => f.id === selectedId) ?? ISOMER_FAMILIES[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <div>
            <p className="text-xs font-medium text-ink-subtle">{family.geometry}</p>
            <p className="text-base font-semibold text-ink">
              <MathFormula latex={family.formulaLatex} />
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
            <span className="text-ink-muted">Geom: <strong className="text-ink">{family.geometricCount}</strong></span>
            <span className="text-ink-muted">Enant. pairs: <strong className="text-cobalt">{family.enantiomerPairs}</strong></span>
            <span className="text-ink-muted">Total: <strong className="text-emerald-sci">{family.totalStereoisomers}</strong></span>
          </div>
        </div>

        <IsomerSchematic family={family} />

        <div className="space-y-2">
          <p className="text-xs font-semibold text-ink-subtle">Symmetry &amp; Chirality Audit per Isomer</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {family.isomers.map((iso) => (
              <div
                key={iso.name}
                className={`rounded-lg border p-3 space-y-1 ${
                  iso.chiral ? 'bg-sky-50/70 border-sky-200' : 'bg-canvas border-rule'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-ink">{iso.name}</span>
                  <span className={`font-mono text-[11px] font-semibold ${iso.chiral ? 'text-cobalt' : 'text-ink-subtle'}`}>
                    {iso.pointGroup} · {iso.chiral ? 'Chiral' : 'Achiral'}
                  </span>
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">{iso.symmetryNote}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-4">
        <p className="text-xs font-medium text-ink-subtle">Complex Family</p>
        <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Select isomer family">
          {ISOMER_FAMILIES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`min-h-[40px] px-2 rounded-lg border text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                item.id === family.id
                  ? 'bg-ink text-white border-ink'
                  : 'bg-canvas text-ink border-rule hover:bg-surface-subtle'
              }`}
            >
              {item.formula}
            </button>
          ))}
        </div>

        <div className="mt-auto bg-amber-50/80 border border-amber-200 rounded-lg p-3 text-xs text-amber-950 leading-relaxed">
          <strong className="block font-semibold text-amber-900 mb-0.5">Exam Trap</strong>
          {family.olympiadTrap}
        </div>
      </div>
    </div>
  );
}

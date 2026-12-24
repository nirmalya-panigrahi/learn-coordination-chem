import type {DiagramSpec} from '@/src/components/periodic/compoundDiagrams/diagramSpecs';
import {
  BOND_COLOR,
  LigandSphere,
  MetalSphere,
} from '@/src/components/periodic/compoundDiagrams/svgPrimitives';

type ComplexSpec = Extract<
  DiagramSpec,
  {kind: 'sandwich' | 'paddlewheel' | 'bridged_dimer' | 'macrocycle' | 'high_cn' | 'cluster'}
>;

export function ClusterAndCageSvg({spec}: {spec: ComplexSpec}) {
  const cx = 140;
  const cy = 104;

  if (spec.kind === 'sandwich') {
    const rx = spec.ringSides === 8 ? 64 : spec.ringSides === 4 ? 72 : 52;
    if (spec.bent && spec.extraLigands) {
      const [l1, l2] = spec.extraLigands;
      return (
        <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
          <g transform={`rotate(-26 ${cx - 40} ${cy - 38})`}>
            <ellipse cx={cx - 40} cy={cy - 38} rx={rx} ry="16" fill="#d1fae5" stroke="#047857" strokeWidth="2.2" />
            <text x={cx - 40} y={cy - 35} textAnchor="middle" className="fill-emerald-900 text-[9.5px] font-mono font-semibold">{spec.ringLabel}</text>
          </g>
          <g transform={`rotate(26 ${cx - 40} ${cy + 38})`}>
            <ellipse cx={cx - 40} cy={cy + 38} rx={rx} ry="16" fill="#d1fae5" stroke="#047857" strokeWidth="2.2" />
            <text x={cx - 40} y={cy + 41} textAnchor="middle" className="fill-emerald-900 text-[9.5px] font-mono font-semibold">{spec.ringLabel}</text>
          </g>
          <line x1={cx - 2} y1={cy} x2={cx + 58} y2={cy - 36} stroke={BOND_COLOR} strokeWidth="2.3" />
          <line x1={cx - 2} y1={cy} x2={cx + 58} y2={cy + 36} stroke={BOND_COLOR} strokeWidth="2.3" />
          <line x1={cx - 2} y1={cy} x2={cx - 32} y2={cy - 34} stroke="#047857" strokeWidth="1.8" strokeDasharray="3 2" />
          <line x1={cx - 2} y1={cy} x2={cx - 32} y2={cy + 34} stroke="#047857" strokeWidth="1.8" strokeDasharray="3 2" />
          <MetalSphere x={cx - 2} y={cy} label={spec.metal} />
          <LigandSphere x={cx + 66} y={cy - 40} label={l1} />
          <LigandSphere x={cx + 66} y={cy + 40} label={l2} />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
        <line x1={cx} y1={48} x2={cx} y2={160} stroke="#047857" strokeWidth="2" strokeDasharray="4 3" />
        <ellipse cx={cx} cy={48} rx={rx} ry="18" fill="#d1fae5" stroke="#047857" strokeWidth="2.2" />
        <text x={cx} y={51} textAnchor="middle" className="fill-emerald-900 text-[10px] font-mono font-semibold">{spec.ringLabel}</text>
        <ellipse cx={cx} cy={160} rx={rx} ry="18" fill="#d1fae5" stroke="#047857" strokeWidth="2.2" />
        <text x={cx} y={163} textAnchor="middle" className="fill-emerald-900 text-[10px] font-mono font-semibold">{spec.ringLabel}</text>
        <MetalSphere x={cx} y={cy} label={spec.metal} r={21} />
      </svg>
    );
  }

  if (spec.kind === 'paddlewheel') {
    const leftX = 96;
    const rightX = 184;
    return (
      <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
        {spec.eclipsed ? (
          <g>
            {/* Eclipsed halides on both Re atoms */}
            <line x1={leftX} y1={cy} x2={leftX - 30} y2={cy - 46} stroke={BOND_COLOR} strokeWidth="2" />
            <line x1={leftX} y1={cy} x2={leftX - 30} y2={cy + 46} stroke={BOND_COLOR} strokeWidth="2" />
            <line x1={leftX} y1={cy} x2={leftX - 50} y2={cy} stroke={BOND_COLOR} strokeWidth="2" />
            <line x1={rightX} y1={cy} x2={rightX + 30} y2={cy - 46} stroke={BOND_COLOR} strokeWidth="2" />
            <line x1={rightX} y1={cy} x2={rightX + 30} y2={cy + 46} stroke={BOND_COLOR} strokeWidth="2" />
            <line x1={rightX} y1={cy} x2={rightX + 50} y2={cy} stroke={BOND_COLOR} strokeWidth="2" />
            <LigandSphere x={leftX - 32} y={cy - 48} label={spec.bridgeLabel} small />
            <LigandSphere x={leftX - 32} y={cy + 48} label={spec.bridgeLabel} small />
            <LigandSphere x={leftX - 56} y={cy} label={spec.bridgeLabel} small />
            <LigandSphere x={rightX + 32} y={cy - 48} label={spec.bridgeLabel} small />
            <LigandSphere x={rightX + 32} y={cy + 48} label={spec.bridgeLabel} small />
            <LigandSphere x={rightX + 56} y={cy} label={spec.bridgeLabel} small />
          </g>
        ) : (
          <g fill="none" stroke="#0369a1" strokeWidth="2">
            <path d={`M ${leftX} ${cy - 18} Q ${cx} 28 ${rightX} ${cy - 18}`} />
            <path d={`M ${leftX} ${cy + 18} Q ${cx} 180 ${rightX} ${cy + 18}`} />
            <path d={`M ${leftX + 4} ${cy - 12} Q ${cx} 58 ${rightX - 4} ${cy - 12}`} strokeDasharray="3 2" opacity="0.65" />
            <path d={`M ${leftX + 4} ${cy + 12} Q ${cx} 150 ${rightX - 4} ${cy + 12}`} strokeDasharray="3 2" opacity="0.65" />
            <text x={cx} y={32} textAnchor="middle" className="fill-sky-800 text-[9.5px] font-mono font-semibold">{spec.bridgeLabel}</text>
            <text x={cx} y={184} textAnchor="middle" className="fill-sky-800 text-[9.5px] font-mono font-semibold">{spec.bridgeLabel}</text>
          </g>
        )}

        {/* Metal-Metal bond(s) */}
        {spec.bondOrder === 4 ? (
          <g stroke={BOND_COLOR} strokeWidth="2">
            <line x1={leftX + 18} y1={cy - 6} x2={rightX - 18} y2={cy - 6} />
            <line x1={leftX + 18} y1={cy - 2} x2={rightX - 18} y2={cy - 2} />
            <line x1={leftX + 18} y1={cy + 2} x2={rightX - 18} y2={cy + 2} />
            <line x1={leftX + 18} y1={cy + 6} x2={rightX - 18} y2={cy + 6} />
          </g>
        ) : (
          <line x1={leftX + 18} y1={cy} x2={rightX - 18} y2={cy} stroke="#64748b" strokeWidth="1.8" strokeDasharray="3 3" />
        )}

        {spec.axialLabel && (
          <>
            <line x1={leftX} y1={cy} x2={34} y2={cy} stroke={BOND_COLOR} strokeWidth="2" />
            <line x1={rightX} y1={cy} x2={246} y2={cy} stroke={BOND_COLOR} strokeWidth="2" />
            <LigandSphere x={32} y={cy} label={spec.axialLabel} small />
            <LigandSphere x={248} y={cy} label={spec.axialLabel} small />
          </>
        )}

        <MetalSphere x={leftX} y={cy} label={spec.metal} />
        <MetalSphere x={rightX} y={cy} label={spec.metal} />
        {spec.bondOrder === 4 && (
          <text x={cx} y={cy - 14} textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">
            M≡≡M (4)
          </text>
        )}
      </svg>
    );
  }

  if (spec.kind === 'bridged_dimer') {
    if (spec.variant === 'unbridged_co') {
      return (
        <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
          <line x1={92} y1={cy} x2={188} y2={cy} stroke={BOND_COLOR} strokeWidth="2.8" />
          {[
            [40, cy], [70, 56], [70, 152], [108, 62], [108, 146],
          ].map(([x, y], i) => (
            <g key={`l${i}`}>
              <line x1={92} y1={cy} x2={x} y2={y} stroke={BOND_COLOR} strokeWidth="1.7" />
              <LigandSphere x={x} y={y} label="CO" small />
            </g>
          ))}
          {[
            [240, cy], [210, 56], [210, 152], [172, 62], [172, 146],
          ].map(([x, y], i) => (
            <g key={`r${i}`}>
              <line x1={188} y1={cy} x2={x} y2={y} stroke={BOND_COLOR} strokeWidth="1.7" />
              <LigandSphere x={x} y={y} label="CO" small />
            </g>
          ))}
          <MetalSphere x={92} y={cy} label={spec.metal} />
          <MetalSphere x={188} y={cy} label={spec.metal} />
        </svg>
      );
    }
    if (spec.variant === 'sulfide_no') {
      return (
        <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
          <line x1={94} y1={cy} x2={cx} y2={58} stroke={BOND_COLOR} strokeWidth="2.2" />
          <line x1={186} y1={cy} x2={cx} y2={58} stroke={BOND_COLOR} strokeWidth="2.2" />
          <line x1={94} y1={cy} x2={cx} y2={150} stroke={BOND_COLOR} strokeWidth="2.2" />
          <line x1={186} y1={cy} x2={cx} y2={150} stroke={BOND_COLOR} strokeWidth="2.2" />
          <line x1={94} y1={cy} x2={42} y2={72} stroke={BOND_COLOR} strokeWidth="2" />
          <line x1={94} y1={cy} x2={42} y2={136} stroke={BOND_COLOR} strokeWidth="2" />
          <line x1={186} y1={cy} x2={238} y2={72} stroke={BOND_COLOR} strokeWidth="2" />
          <line x1={186} y1={cy} x2={238} y2={136} stroke={BOND_COLOR} strokeWidth="2" />
          <LigandSphere x={cx} y={58} label="S" />
          <LigandSphere x={cx} y={150} label="S" />
          <LigandSphere x={40} y={70} label="NO" small />
          <LigandSphere x={40} y={138} label="NO" small />
          <LigandSphere x={240} y={70} label="NO" small />
          <LigandSphere x={240} y={138} label="NO" small />
          <MetalSphere x={94} y={cy} label={spec.metal} />
          <MetalSphere x={186} y={cy} label={spec.metal} />
        </svg>
      );
    }
    if (spec.variant === 'peroxo') {
      return (
        <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
          <line x1={72} y1={cy} x2={cx} y2={72} stroke={BOND_COLOR} strokeWidth="2.1" />
          <line x1={208} y1={cy} x2={cx} y2={72} stroke={BOND_COLOR} strokeWidth="2.1" />
          <line x1={72} y1={cy} x2={cx} y2={136} stroke={BOND_COLOR} strokeWidth="2.1" />
          <line x1={208} y1={cy} x2={cx} y2={136} stroke={BOND_COLOR} strokeWidth="2.1" />
          <line x1={cx} y1={72} x2={cx} y2={136} stroke="#be123c" strokeWidth="2.4" />
          <LigandSphere x={cx} y={72} label="O" />
          <LigandSphere x={cx} y={136} label="O" />
          <MetalSphere x={72} y={cy} label={spec.metal} />
          <MetalSphere x={208} y={cy} label={spec.metal} />
          <text x={cx} y={180} textAnchor="middle" className="fill-rose-800 text-[9.5px] font-mono">
            Side-on μ-η²:η²-O₂²⁻ bridge
          </text>
        </svg>
      );
    }
    // pyrazine Creutz-Taube
    return (
      <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
        <line x1={58} y1={cy} x2={112} y2={cy} stroke={BOND_COLOR} strokeWidth="2.4" />
        <line x1={168} y1={cy} x2={222} y2={cy} stroke={BOND_COLOR} strokeWidth="2.4" />
        <polygon points={`112,${cy} 126,${cy - 20} 154,${cy - 20} 168,${cy} 154,${cy + 20} 126,${cy + 20}`} fill="#d1fae5" stroke="#047857" strokeWidth="2.2" />
        <text x={cx} y={cy + 3.5} textAnchor="middle" className="fill-emerald-900 text-[9.5px] font-mono font-semibold">pz</text>
        <MetalSphere x={56} y={cy} label={spec.metal} />
        <MetalSphere x={224} y={cy} label={spec.metal} />
        <text x={56} y={142} textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">(NH₃)₅</text>
        <text x={224} y={142} textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">(NH₃)₅</text>
        <text x={cx} y={176} textAnchor="middle" className="fill-slate-600 text-[9.5px] font-mono">
          Delocalized Ru²·⁵ · Class III
        </text>
      </svg>
    );
  }

  if (spec.kind === 'macrocycle') {
    if (spec.variant === 'crown') {
      const pts = [0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i * Math.PI) / 3 - Math.PI / 6;
        return {x: cx + Math.cos(a) * 62, y: cy + Math.sin(a) * 62};
      });
      return (
        <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
          <circle cx={cx} cy={cy} r="62" fill="none" stroke="#047857" strokeWidth="3.5" strokeOpacity="0.35" />
          {pts.map((p, i) => (
            <g key={i}>
              <line x1={cx} y1={cy} x2={p.x} y2={p.y} stroke={BOND_COLOR} strokeWidth="1.4" strokeDasharray="3 2" />
              <LigandSphere x={p.x} y={p.y} label="O" small />
            </g>
          ))}
          <MetalSphere x={cx} y={cy} label={spec.metal} r={20} />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
        <rect x={cx - 64} y={cy - 44} width="128" height="88" rx="22" fill="#d1fae5" fillOpacity="0.38" stroke="#047857" strokeWidth="2.8" />
        {[
          [cx - 46, cy - 30], [cx + 46, cy - 30], [cx + 46, cy + 30], [cx - 46, cy + 30],
        ].map(([x, y], i) => (
          <g key={i}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke={BOND_COLOR} strokeWidth="1.9" />
            <LigandSphere x={x} y={y} label="N" small />
          </g>
        ))}
        {spec.variant === 'heme_o2' && (
          <g>
            <line x1={cx} y1={cy} x2={cx + 22} y2={38} stroke="#be123c" strokeWidth="2.2" />
            <line x1={cx + 22} y1={38} x2={cx + 58} y2={26} stroke="#be123c" strokeWidth="2.4" />
            <LigandSphere x={cx + 22} y={38} label="O" small />
            <LigandSphere x={cx + 58} y={26} label="O" small />
            <text x={cx} y={182} textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">Axial His (below plane)</text>
          </g>
        )}
        <MetalSphere x={cx} y={cy} label={spec.metal} />
      </svg>
    );
  }

  if (spec.kind === 'high_cn') {
    const n = spec.cn === 12 ? 12 : spec.cn;
    const pts = Array.from({length: n}, (_, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 === 0 ? 64 : 52;
      return {x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad};
    });
    return (
      <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
        <polygon points={pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')} fill="#0369a1" fillOpacity="0.06" stroke="#cbd5e1" strokeWidth="1.2" />
        {pts.map((p, i) => {
          const shortLabel =
            spec.cn >= 9
              ? 'L'
              : spec.ligandLabel === 'F'
              ? 'F'
              : spec.ligandLabel === 'H₂O'
              ? 'O'
              : 'L';
          return (
            <g key={i}>
              <line x1={cx} y1={cy} x2={p.x} y2={p.y} stroke={BOND_COLOR} strokeWidth="1.3" strokeOpacity="0.7" />
              <LigandSphere x={p.x} y={p.y} label={shortLabel} small />
            </g>
          );
        })}
        <MetalSphere x={cx} y={cy} label={spec.metal} r={20} />
        <text x={cx} y={196} textAnchor="middle" className="fill-slate-600 text-[9.5px] font-mono font-semibold">
          CN = {spec.cn} · {spec.ligandLabel}
        </text>
      </svg>
    );
  }

  // cluster variants
  if (spec.variant === 'cubane_fe4s4' || spec.variant === 'roussin_black') {
    const fePts = [
      [100, 74], [180, 74], [100, 140], [180, 140],
    ];
    const sPts = [
      [140, 56], [140, 158], [76, 107], [204, 107],
    ];
    return (
      <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
        <rect x="96" y="70" width="88" height="74" rx="4" fill="#0369a1" fillOpacity="0.05" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
        {sPts.slice(0, spec.variant === 'roussin_black' ? 3 : 4).map(([sx, sy], i) => (
          <g key={`s${i}`}>
            {fePts.slice(0, 3).map(([fx, fy], j) => (
              <line key={j} x1={sx} y1={sy} x2={fx} y2={fy} stroke="#b45309" strokeWidth="1.3" opacity="0.55" />
            ))}
            <LigandSphere x={sx} y={sy} label="S" small />
          </g>
        ))}
        {fePts.map(([fx, fy], i) => (
          <MetalSphere key={`f${i}`} x={fx} y={fy} label={spec.metal} r={14} />
        ))}
        <text x={cx} y={196} textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">
          {spec.variant === 'roussin_black' ? '4 Fe · 3 μ₃-S · 7 NO' : '4 Fe · 4 μ₃-S · 4 SCys'}
        </text>
      </svg>
    );
  }

  if (spec.variant === 'os3_triangle') {
    const pts = [[cx, 46], [82, 150], [198, 150]];
    return (
      <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
        <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="#0369a1" fillOpacity="0.08" stroke={BOND_COLOR} strokeWidth="2.8" />
        {pts.map(([x, y], i) => (
          <MetalSphere key={i} x={x} y={y} label={spec.metal} r={18} />
        ))}
        <text x={cx} y={182} textAnchor="middle" className="fill-slate-600 text-[9.5px] font-mono">
          4 terminal CO per Os (12 total · 48e⁻)
        </text>
      </svg>
    );
  }

  if (spec.variant === 'oxo_tetra') {
    const pts = [[cx, 38], [82, 148], [198, 148], [160, 86]];
    return (
      <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
        {pts.map(([x, y], i) => (
          <line key={i} x1={cx} y1={108} x2={x} y2={y} stroke={BOND_COLOR} strokeWidth="2" />
        ))}
        <polygon points={`${pts[0]} ${pts[1]} ${pts[2]}`} fill="none" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 3" />
        <LigandSphere x={cx} y={108} label="O" small />
        {pts.map(([x, y], i) => (
          <MetalSphere key={i} x={x} y={y} label={spec.metal} r={15} />
        ))}
        <text x={cx} y={186} textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">
          μ₄-O center · 6 bridging carboxylates
        </text>
      </svg>
    );
  }

  if (spec.variant === 'mx_chain') {
    return (
      <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
        <line x1={26} y1={cy} x2={254} y2={cy} stroke={BOND_COLOR} strokeWidth="2" />
        <MetalSphere x={46} y={cy} label="Pt²⁺" r={16} />
        <LigandSphere x={92} y={cy} label="Cl" small />
        <MetalSphere x={140} y={cy} label="Pt⁴⁺" r={16} />
        <LigandSphere x={188} y={cy} label="Cl" small />
        <MetalSphere x={234} y={cy} label="Pt²⁺" r={16} />
        <text x={cx} y={154} textAnchor="middle" className="fill-rose-800 text-[9.5px] font-mono">
          Alternating short/long Cl bridges (IVCT)
        </text>
      </svg>
    );
  }

  // m6_octa / keggin / au55 stylized polyhedral cages
  const ringCount = spec.variant === 'm6_octa' ? 6 : 8;
  const ringPts = Array.from({length: ringCount}, (_, i) => {
    const a = (i / ringCount) * Math.PI * 2;
    return [cx + Math.cos(a) * 58, cy + Math.sin(a) * 48];
  });
  return (
    <svg viewBox="0 0 280 212" className="w-full h-auto" aria-hidden="true">
      <polygon points={ringPts.map((p) => p.join(',')).join(' ')} fill="#0369a1" fillOpacity="0.08" stroke="#0369a1" strokeWidth="1.8" />
      {ringPts.map(([x, y], i) => (
        <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 2" />
      ))}
      {ringPts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={spec.variant === 'm6_octa' ? 11 : 8} fill="#0369a1" stroke="#fff" strokeWidth="1.8" />
      ))}
      <MetalSphere x={cx} y={cy} label={spec.variant === 'keggin' ? 'PO₄' : spec.metal} r={18} />
      <text x={cx} y={186} textAnchor="middle" className="fill-slate-600 text-[9.5px] font-mono">
        {spec.variant === 'keggin'
          ? '12 MoO₆ around PO₄³⁻ core'
          : spec.variant === 'au55'
          ? 'Cuboctahedral 55-atom closed shell'
          : 'M₆ octahedron · 12 μ₂-Cl edge bridges'}
      </text>
    </svg>
  );
}

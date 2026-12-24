import {classifyDonor, type DonorKind} from '@/src/components/periodic/compoundDiagrams/diagramSpecs';

export const DONOR_COLORS: Record<DonorKind, {fill: string; stroke: string; text: string}> = {
  hard: {fill: '#e0f2fe', stroke: '#0369a1', text: '#0c4a6e'},
  soft: {fill: '#fef3c7', stroke: '#b45309', text: '#78350f'},
  carbon: {fill: '#d1fae5', stroke: '#047857', text: '#064e3b'},
};

export const METAL_FILL = '#0369a1';
export const BOND_COLOR = '#1e293b';
export const BACK_BOND_COLOR = '#64748b';

export function MetalSphere({
  x,
  y,
  label,
  r = 19,
}: {
  x: number;
  y: number;
  label: string;
  r?: number;
}) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={METAL_FILL} stroke="#ffffff" strokeWidth="2.5" />
      <text
        x={x}
        y={y + (label.length >= 3 ? 3.5 : 4.5)}
        textAnchor="middle"
        className={`fill-white font-mono font-semibold ${label.length >= 3 ? 'text-[9.5px]' : 'text-[12px]'}`}
      >
        {label}
      </text>
    </g>
  );
}

export function LigandSphere({
  x,
  y,
  label,
  kind,
  small = false,
}: {
  x: number;
  y: number;
  label: string;
  kind?: DonorKind;
  small?: boolean;
}) {
  const colors = DONOR_COLORS[kind ?? classifyDonor(label)];
  const len = label.length;
  const rx = len <= 2 ? (small ? 11.5 : 13.5) : Math.max(15, len * 3.6 + 8);
  const ry = small ? 10.5 : 12.5;

  return (
    <g>
      {len <= 2 ? (
        <circle cx={x} cy={y} r={rx} fill={colors.fill} stroke={colors.stroke} strokeWidth="1.8" />
      ) : (
        <rect
          x={x - rx}
          y={y - ry}
          width={rx * 2}
          height={ry * 2}
          rx={ry}
          fill={colors.fill}
          stroke={colors.stroke}
          strokeWidth="1.8"
        />
      )}
      <text
        x={x}
        y={y + 3.5}
        textAnchor="middle"
        fill={colors.text}
        className={`font-mono font-semibold ${len >= 6 ? 'text-[8.5px]' : 'text-[9.5px]'}`}
      >
        {label}
      </text>
    </g>
  );
}

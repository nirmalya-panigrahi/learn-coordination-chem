import {MathText} from '@/src/components/math/MathText';
import type {ElectrochemicalShift} from '@/src/types/elements';
import {formatChemistryProse} from '@/src/utils/formulaFormat';

interface RedoxShiftChartProps {
  shift: ElectrochemicalShift;
}

export function RedoxShiftChart({shift}: RedoxShiftChartProps) {
  const minV = -1.2;
  const maxV = 2.2;
  const rangeV = maxV - minV;
  const mapX = (v: number) => 42 + ((Math.max(minV, Math.min(maxV, v)) - minV) / rangeV) * 456;

  const hasAqua = typeof shift.e0_aqua_v === 'number';
  const aquaX = hasAqua ? mapX(shift.e0_aqua_v as number) : null;
  const compX = mapX(shift.e0_complexed_v);
  const deltaV = hasAqua ? shift.e0_complexed_v - (shift.e0_aqua_v as number) : null;

  const ticks = [-1.0, -0.5, 0.0, 0.5, 1.0, 1.5, 2.0];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
        <MathText
          className="font-semibold text-ink"
          text={formatChemistryProse(`${shift.redox_couple} Standard Potential Shift`)}
        />
        <span className="font-mono tabular-nums text-emerald-sci font-semibold">
          {deltaV !== null
            ? `ΔE° = ${deltaV >= 0 ? '+' : ''}${deltaV.toFixed(2)} V`
            : `E° = ${shift.e0_complexed_v >= 0 ? '+' : ''}${shift.e0_complexed_v.toFixed(2)} V`}
        </span>
      </div>

      <svg
        viewBox="0 0 540 106"
        className="w-full h-auto bg-canvas rounded-lg border border-rule"
        role="img"
        aria-label={`Redox potential shift ruler for ${shift.redox_couple}: complexed ${shift.e0_complexed_v} V${hasAqua ? ` versus aqua ${shift.e0_aqua_v} V` : ''}`}
      >
        {/* Main axis */}
        <line x1="42" y1="62" x2="498" y2="62" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />

        {/* Zero reference tick */}
        <line x1={mapX(0)} y1="42" x2={mapX(0)} y2="74" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 2" />

        {/* Shift arrow between aqua and complexed */}
        {aquaX !== null && Math.abs(compX - aquaX) > 6 && (
          <g>
            <line
              x1={aquaX}
              y1="62"
              x2={compX}
              y2="62"
              stroke="#047857"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <polygon
              points={
                compX < aquaX
                  ? `${compX + 2},56 ${compX - 6},62 ${compX + 2},68`
                  : `${compX - 2},56 ${compX + 6},62 ${compX - 2},68`
              }
              fill="#047857"
            />
          </g>
        )}

        {/* Scale ticks */}
        {ticks.map((t) => {
          const tx = mapX(t);
          return (
            <g key={t}>
              <line x1={tx} y1="62" x2={tx} y2="69" stroke="#64748b" strokeWidth="1" />
              <text x={tx} y="83" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
                {t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1)} V
              </text>
            </g>
          );
        })}

        {/* Aqua point */}
        {aquaX !== null && (
          <g>
            <circle cx={aquaX} cy="62" r="6" fill="#64748b" stroke="#ffffff" strokeWidth="2" />
            <text x={aquaX} y="24" textAnchor="middle" className="fill-slate-600 text-[9px] font-mono font-semibold">
              Aqua: {(shift.e0_aqua_v as number) >= 0 ? `+${(shift.e0_aqua_v as number).toFixed(2)}` : (shift.e0_aqua_v as number).toFixed(2)} V
            </text>
            <line x1={aquaX} y1="29" x2={aquaX} y2="54" stroke="#94a3b8" strokeWidth="1" />
          </g>
        )}

        {/* Complexed point */}
        <g>
          <circle cx={compX} cy="62" r="7" fill="#047857" stroke="#ffffff" strokeWidth="2" />
          <text
            x={compX}
            y={aquaX !== null && Math.abs(compX - aquaX) < 60 ? '42' : '24'}
            textAnchor="middle"
            className="fill-emerald-800 text-[9.5px] font-mono font-semibold"
          >
            Complex: {shift.e0_complexed_v >= 0 ? `+${shift.e0_complexed_v.toFixed(2)}` : shift.e0_complexed_v.toFixed(2)} V
          </text>
          <line
            x1={compX}
            y1={aquaX !== null && Math.abs(compX - aquaX) < 60 ? 46 : 29}
            x2={compX}
            y2="54"
            stroke="#047857"
            strokeWidth="1.2"
          />
        </g>

        <text x="270" y="98" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
          ← More reducing (stabilizes higher oxidation state)    ·    More oxidizing →
        </text>
      </svg>

      <div className="space-y-1 text-xs text-ink-muted leading-relaxed">
        <p>
          <strong className="font-semibold text-ink">Stabilized state:</strong>{' '}
          <MathText text={formatChemistryProse(shift.stabilized_oxidation_state.replace(/_/g, ' '))} />.{' '}
          <MathText text={formatChemistryProse(shift.notes)} />
        </p>
        <p className="text-[11px] text-ink-subtle">
          How to read the shift: a negative shift (left) means the ligands hold onto the higher oxidation state more tightly, while a positive shift (right) favors reduction to the lower state.
        </p>
      </div>
    </div>
  );
}

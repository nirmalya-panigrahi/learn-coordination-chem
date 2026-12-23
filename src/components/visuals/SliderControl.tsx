import {MathText} from '@/src/components/math/MathText';

interface SliderControlProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  displayValue?: string;
  onChange: (value: number) => void;
  minLabel?: string;
  maxLabel?: string;
}

export function SliderControl({
  id,
  label,
  value,
  min,
  max,
  step,
  unit,
  displayValue,
  onChange,
  minLabel,
  maxLabel,
}: SliderControlProps) {
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-ink leading-snug">
          <MathText text={label} />
        </label>
        <span className="font-mono text-sm font-semibold tabular-nums text-cobalt whitespace-nowrap shrink-0">
          {displayValue ?? value}
          {unit ? <span className="ml-1 text-xs font-normal text-ink-subtle">{unit}</span> : null}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="sci-slider"
        aria-label={label.replace(/\$/g, '')}
      />
      {(minLabel || maxLabel) && (
        <div className="flex items-center justify-between text-xs text-ink-subtle font-mono tabular-nums">
          <span>{minLabel ?? `${min}`}</span>
          <span>{maxLabel ?? `${max}`}</span>
        </div>
      )}
    </div>
  );
}

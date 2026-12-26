import {useState} from 'react';
import {MathFormula} from '@/src/components/math/MathText';
import {ELECTRON_RULE_PRESETS, computeElectronCount} from '@/src/utils/foundationsMath';

export function ElectronRuleLab() {
  const [selectedId, setSelectedId] = useState<string>('fe_cp2');
  const [method, setMethod] = useState<'neutral' | 'ionic'>('neutral');

  const preset = ELECTRON_RULE_PRESETS.find((p) => p.id === selectedId) ?? ELECTRON_RULE_PRESETS[0];
  const calc = computeElectronCount(preset);
  const perMetalTarget = preset.metalCount > 1 ? calc.totalWithMM / preset.metalCount : calc.neutralTotal;
  const fillPct = Math.min(100, (perMetalTarget / 18) * 100);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <div>
            <p className="text-xs font-medium text-ink-subtle">Dual-Method Valence Electron Counter</p>
            <p className="text-lg font-semibold text-ink">
              <MathFormula latex={preset.formulaLatex} />
            </p>
          </div>
          <span
            className={`font-mono text-sm font-semibold tabular-nums ${
              perMetalTarget === 18 ? 'text-emerald-sci' : perMetalTarget === 16 ? 'text-cobalt' : 'text-amber-sci'
            }`}
          >
            {perMetalTarget} e⁻ / metal
          </span>
        </div>

        {/* 18-electron orbital filling meter */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-mono text-ink-muted tabular-nums">
            <span>9 valence orbitals filled (s + 3p + 5d)</span>
            <span>{perMetalTarget} / 18 e⁻</span>
          </div>
          <div className="w-full h-4 rounded-full bg-surface-subtle border border-rule overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                perMetalTarget === 18 ? 'bg-emerald-600' : perMetalTarget === 16 ? 'bg-sky-600' : 'bg-amber-500'
              }`}
              style={{width: `${fillPct}%`}}
            />
          </div>
        </div>

        {/* Method Toggle & Breakdown Table */}
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Select electron counting method">
          <button
            type="button"
            onClick={() => setMethod('neutral')}
            className={`min-h-[42px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              method === 'neutral' ? 'bg-ink text-white' : 'bg-surface-subtle text-ink hover:bg-slate-200'
            }`}
          >
            Neutral (Covalent) Method
          </button>
          <button
            type="button"
            onClick={() => setMethod('ionic')}
            className={`min-h-[42px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              method === 'ionic' ? 'bg-ink text-white' : 'bg-surface-subtle text-ink hover:bg-slate-200'
            }`}
          >
            Ionic (Oxidation-State) Method
          </button>
        </div>

        <div className="bg-canvas border border-rule rounded-lg overflow-hidden text-sm tabular-nums">
          <div className="divide-y divide-rule">
            <div className="px-4 py-2.5 flex justify-between gap-2">
              <span className="text-ink-muted">
                {method === 'neutral'
                  ? `${preset.metalCount} × ${preset.metal} (Group ${preset.groupNumber})`
                  : `${preset.metalCount} × ${preset.metal}(${preset.oxidationState >= 0 ? `+${preset.oxidationState}` : preset.oxidationState}) — d${preset.groupNumber - preset.oxidationState}`}
              </span>
              <span className="font-mono font-semibold text-ink">
                {method === 'neutral' ? calc.neutralMetalE : calc.ionicMetalD} e⁻
              </span>
            </div>

            {preset.ligands.map((lig) => (
              <div key={lig.name} className="px-4 py-2.5 flex justify-between gap-2">
                <span className="text-ink-muted">
                  {lig.count} × {lig.name} ({method === 'neutral' ? lig.neutralE : lig.ionicE} e⁻ each)
                </span>
                <span className="font-mono font-semibold text-ink">
                  {lig.count * (method === 'neutral' ? lig.neutralE : lig.ionicE)} e⁻
                </span>
              </div>
            ))}

            {method === 'neutral' && preset.overallCharge !== 0 && (
              <div className="px-4 py-2.5 flex justify-between gap-2">
                <span className="text-ink-muted">Overall charge adjustment ({preset.overallCharge > 0 ? `+${preset.overallCharge}` : preset.overallCharge})</span>
                <span className="font-mono font-semibold text-ink">
                  {calc.neutralChargeAdjust > 0 ? `+${calc.neutralChargeAdjust}` : calc.neutralChargeAdjust} e⁻
                </span>
              </div>
            )}

            {preset.metalCount > 1 && (
              <div className="px-4 py-2.5 flex justify-between gap-2 bg-sky-50/70">
                <span className="text-sky-900 font-medium">
                  M–M bonds: ({18 * preset.metalCount} − {calc.neutralTotal}) / 2 = {calc.predictedMMBonds} bond{calc.predictedMMBonds === 1 ? '' : 's'}
                </span>
                <span className="font-mono font-semibold text-cobalt">+{2 * preset.mmBonds} e⁻ shared</span>
              </div>
            )}

            <div className="px-4 py-3 flex justify-between gap-2 bg-surface-subtle font-semibold">
              <span className="text-ink">Total (Neutral = {calc.neutralTotal}, Ionic = {calc.ionicTotal})</span>
              <span className="font-mono text-cobalt">{calc.totalWithMM} e⁻</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-ink-muted leading-relaxed bg-canvas border border-rule rounded-lg p-3">
          {preset.note}
        </p>
      </div>

      <div className="lg:col-span-4 bg-surface border border-rule rounded-xl p-5 sm:p-6 flex flex-col gap-3">
        <p className="text-xs font-medium text-ink-subtle">Select Complex / Cluster</p>
        <div className="space-y-1.5" role="group" aria-label="Select 18-electron complex">
          {ELECTRON_RULE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`w-full text-left px-3 py-2.5 min-h-[40px] rounded-lg border text-xs font-mono font-semibold transition-colors cursor-pointer ${
                p.id === preset.id
                  ? 'bg-ink text-white border-ink'
                  : 'bg-canvas text-ink border-rule hover:bg-surface-subtle'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

import {BackbondingLab} from '@/src/components/visuals/BackbondingLab';
import {ChelateEffectLab} from '@/src/components/visuals/ChelateEffectLab';
import {ElectronRuleLab} from '@/src/components/visuals/ElectronRuleLab';
import {ExchangeCouplingLab} from '@/src/components/visuals/ExchangeCouplingLab';
import {IsomerLab} from '@/src/components/visuals/IsomerLab';
import {JahnTellerLab} from '@/src/components/visuals/JahnTellerLab';
import {LinkageCTLab} from '@/src/components/visuals/LinkageCTLab';
import {NephelauxeticLab} from '@/src/components/visuals/NephelauxeticLab';
import {NomenclatureLab} from '@/src/components/visuals/NomenclatureLab';
import {OctahedralMOLab} from '@/src/components/visuals/OctahedralMOLab';
import {OrbitalQuenchingLab} from '@/src/components/visuals/OrbitalQuenchingLab';
import {SpinCrossoverLab} from '@/src/components/visuals/SpinCrossoverLab';
import {StepwiseStabilityLab} from '@/src/components/visuals/StepwiseStabilityLab';
import {TanabeSuganoLab} from '@/src/components/visuals/TanabeSuganoLab';
import {TaubeMarcusLab} from '@/src/components/visuals/TaubeMarcusLab';
import {TetrahedralMorphLab} from '@/src/components/visuals/TetrahedralMorphLab';
import {TransEffectLab} from '@/src/components/visuals/TransEffectLab';

interface VisualLabSwitchProps {
  lemmaId: string;
  presetParams?: Record<string, number | string>;
}

export function VisualLabSwitch({lemmaId, presetParams}: VisualLabSwitchProps) {
  switch (lemmaId) {
    case 'lft_cfse_crossover':
      return <SpinCrossoverLab presetParams={presetParams} />;
    case 'lft_tetrahedral_ratio':
      return <TetrahedralMorphLab />;
    case 'ts_term_correlation':
      return <TanabeSuganoLab />;
    case 'nephelauxetic_racah_shift':
      return <NephelauxeticLab />;
    case 'jt_eg_vs_t2g':
      return <JahnTellerLab />;
    case 'sq_planar_trans_effect':
      return <TransEffectLab />;
    case 'lability_vs_inertness_redox':
      return <TaubeMarcusLab />;
    case 'synergic_pi_backbonding':
      return <BackbondingLab />;
    case 'orbital_quenching_soc':
      return <OrbitalQuenchingLab />;
    case 'antiferromagnetic_exchange':
      return <ExchangeCouplingLab presetParams={presetParams} />;
    case 'chelate_macrocyclic_effect':
      return <ChelateEffectLab presetParams={presetParams} />;
    case 'linkage_and_ct_spectra':
      return <LinkageCTLab presetParams={presetParams} />;
    case 'iupac_nomenclature':
      return <NomenclatureLab />;
    case 'isomers_optical_activity':
      return <IsomerLab />;
    case 'eighteen_electron_rule':
      return <ElectronRuleLab />;
    case 'octahedral_mo_diagram':
      return <OctahedralMOLab />;
    case 'stepwise_stability_constants':
      return <StepwiseStabilityLab />;
    default:
      return (
        <div className="bg-surface border border-rule rounded-xl p-8 text-center text-sm text-ink-muted">
          No interactive diagram is mapped for this concept yet.
        </div>
      );
  }
}

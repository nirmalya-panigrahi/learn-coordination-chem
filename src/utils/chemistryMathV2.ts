import {clamp} from '@/src/utils/chemistryMath';

export interface BackbondingState {
  metalCharge: number;
  hapticity: number;
  nuCO: number;
  coBondOrder: number;
  mcBondOrder: number;
  piBackdonationPercent: number;
  isNonClassical: boolean;
  electronCount: number;
  isIsoelectronicLabel: string;
  stabilityTag: string;
}

const CARBONYL_NU_ANCHORS: Array<[number, number]> = [
  [-2, 1748], // [Ti(CO)6]^2-
  [-1, 1860], // [V(CO)6]-
  [0, 2000], // Cr(CO)6
  [1, 2095], // [Mn(CO)6]+
  [2, 2204], // [Fe(CO)6]2+ (non-classical: nu(CO) > 2143 cm^-1)
  [3, 2255], // Extreme non-classical / electrostatic limit
];

function interpolateNuCO(charge: number): number {
  for (let i = 0; i < CARBONYL_NU_ANCHORS.length - 1; i += 1) {
    const [q0, v0] = CARBONYL_NU_ANCHORS[i];
    const [q1, v1] = CARBONYL_NU_ANCHORS[i + 1];
    if (charge >= q0 && charge <= q1) {
      const t = (charge - q0) / (q1 - q0);
      return Math.round(v0 + t * (v1 - v0));
    }
  }
  return charge < -2 ? 1748 : 2255;
}

/**
 * Models Dewar-Chatt-Duncanson synergic backbonding for M(CO)_6^q
 * anchored to free CO (2143 cm^-1), [Ti(CO)6]^2- (~1748), [V(CO)6]- (~1860),
 * Cr(CO)6 (~2000), [Mn(CO)6]+ (~2095), and non-classical [Fe(CO)6]2+ (~2204).
 */
export function computeBackbondingState(qEffRaw: number, hapticityRaw: number): BackbondingState {
  const metalCharge = clamp(qEffRaw, -2, 3);
  const hapticity = Math.round(clamp(hapticityRaw, 3, 5));

  // Uncapped above 2143 cm^-1 so non-classical carbonyls (e.g. [Fe(CO)6]2+ near 2204 cm^-1) appear correctly
  const nuCO = interpolateNuCO(metalCharge);
  const isNonClassical = nuCO > 2143;
  const piBackdonationPercent = Math.round(clamp(((2143 - nuCO) / (2143 - 1650)) * 100, 0, 100));

  // In classical carbonyls, pi* population lowers C-O BO below 3.0.
  // In non-classical carbonyls (>2143 cm^-1), sigma-donation from weakly antibonding 5-sigma slightly raises C-O BO above 3.0.
  const coBondOrder = isNonClassical
    ? Number((3.0 + Math.min(0.1, (nuCO - 2143) / 1000)).toFixed(2))
    : Number((3.0 - 0.85 * (piBackdonationPercent / 100)).toFixed(2));
  const mcBondOrder = isNonClassical
    ? Number(Math.max(0.65, 1.0 - (nuCO - 2143) / 350).toFixed(2))
    : Number((1.0 + 0.95 * (piBackdonationPercent / 100)).toFixed(2));

  // Base 18e^- complex with eta^5-Cp (e.g. CpMn(CO)_3: 7 + 5 + 6 = 18); slipping eta^5 -> eta^3 opens 2e^-
  const electronCount = 18 - (5 - hapticity);

  let isIsoelectronicLabel = 'Custom formal charge';
  if (Math.abs(metalCharge + 2) < 0.15) isIsoelectronicLabel = '[Ti(CO)₆]²⁻ (d⁶, very strong π back-donation)';
  else if (Math.abs(metalCharge + 1) < 0.15) isIsoelectronicLabel = '[V(CO)₆]⁻ (d⁶, 18e⁻)';
  else if (Math.abs(metalCharge) < 0.15) isIsoelectronicLabel = 'Cr(CO)₆ (d⁶, 18e⁻)';
  else if (Math.abs(metalCharge - 1) < 0.15) isIsoelectronicLabel = '[Mn(CO)₆]⁺ (d⁶, 18e⁻)';
  else if (Math.abs(metalCharge - 2) < 0.15) isIsoelectronicLabel = '[Fe(CO)₆]²⁺ (non-classical, ν > 2143 cm⁻¹)';
  else if (Math.abs(metalCharge - 3) < 0.15) isIsoelectronicLabel = 'High-valent non-classical limit (ν > 2143 cm⁻¹)';

  let stabilityTag = '18e⁻ Saturated';
  if (electronCount === 17) stabilityTag = '17e⁻ Radical Intermediate (η⁴)';
  else if (electronCount === 16) stabilityTag = '16e⁻ Open Site (η³ ring slip)';

  return {
    metalCharge,
    hapticity,
    nuCO,
    coBondOrder,
    mcBondOrder,
    piBackdonationPercent,
    isNonClassical,
    electronCount,
    isIsoelectronicLabel,
    stabilityTag,
  };
}

export interface QuenchingPreset {
  id: string;
  label: string;
  term: string;
  unpaired: number;
  muSpinOnly: number;
  quenched: boolean;
  defaultZeta: number;
  lanthanide?: boolean;
  gJ?: number;
  J?: number;
  note: string;
}

export const QUENCHING_PRESETS: QuenchingPreset[] = [
  {
    id: 'oh_co2',
    label: 'Oₕ Co(II) — d⁷ HS',
    term: '⁴T₁g',
    unpaired: 3,
    muSpinOnly: 3.87,
    quenched: false,
    defaultZeta: 530,
    note: 'Unequal t₂g⁵ occupancy leaves unquenched orbital angular momentum; μ_eff rises to 4.8–5.2 μB.',
  },
  {
    id: 'oh_ni2',
    label: 'Oₕ Ni(II) — d⁸',
    term: '³A₂g',
    unpaired: 2,
    muSpinOnly: 2.83,
    quenched: true,
    defaultZeta: 630,
    note: 'A-term ground state quenches first-order L; spin-orbit mixing raises μ_eff modestly to ~3.0–3.2 μB.',
  },
  {
    id: 'td_co2',
    label: 'T_d Co(II) — d⁷',
    term: '⁴A₂',
    unpaired: 3,
    muSpinOnly: 3.87,
    quenched: true,
    defaultZeta: 530,
    note: 'No first-order L, yet small Δ_t causes strong second-order SOC mixing with ⁴T₂ (μ_eff ≈ 4.3–4.8 μB).',
  },
  {
    id: 'oh_fe3',
    label: 'Oₕ Fe(III) — d⁵ HS',
    term: '⁶A₁g',
    unpaired: 5,
    muSpinOnly: 5.92,
    quenched: true,
    defaultZeta: 460,
    note: 'Spherically symmetric half-filled shell: L = 0, so μ_eff matches spin-only 5.92 μB almost exactly.',
  },
  {
    id: '4f_gd3',
    label: 'Gd(III) — 4f⁷',
    term: '⁸S₇/₂',
    unpaired: 7,
    muSpinOnly: 7.94,
    quenched: false,
    defaultZeta: 1540,
    lanthanide: true,
    gJ: 2.0,
    J: 3.5,
    note: 'Shielded core 4f orbitals obey Landé g_J√(J(J+1)); for 4f⁷ (L=0), g_J = 2 so μ_eff = 7.94 μB.',
  },
];

export interface OrbitalQuenchingState {
  preset: QuenchingPreset;
  zeta: number;
  muEff300K: number;
  orbitalContributionPercent: number;
  regime: string;
}

export function computeOrbitalQuenching(presetId: string, zetaRaw: number): OrbitalQuenchingState {
  const preset = QUENCHING_PRESETS.find((p) => p.id === presetId) ?? QUENCHING_PRESETS[0];
  const zeta = clamp(zetaRaw, 0, 2500);

  let muEff300K = preset.muSpinOnly;
  if (preset.lanthanide && preset.gJ !== undefined && preset.J !== undefined) {
    muEff300K = preset.gJ * Math.sqrt(preset.J * (preset.J + 1));
  } else if (!preset.quenched) {
    // T-term retains substantial unquenched orbital moment plus SOC modulation
    muEff300K = Math.sqrt(preset.muSpinOnly * preset.muSpinOnly + 8.5 + 0.0022 * zeta);
  } else if (preset.id === 'oh_fe3') {
    muEff300K = preset.muSpinOnly;
  } else {
    // Second-order SOC correction: mu_eff = mu_so * (1 - alpha * lambda / Delta)
    const alpha = preset.id === 'td_co2' ? 0.00018 : 0.00009;
    muEff300K = preset.muSpinOnly * (1 + alpha * zeta);
  }

  muEff300K = Number(muEff300K.toFixed(2));
  const orbitalContributionPercent = Math.round(
    Math.max(0, ((muEff300K - preset.muSpinOnly) / preset.muSpinOnly) * 100)
  );

  const regime = preset.lanthanide
    ? 'Unquenched 4f (Landé g_J)'
    : !preset.quenched
    ? 'Unquenched T-Term'
    : preset.id === 'oh_fe3'
    ? 'Strictly Quenched (S-Term)'
    : 'First-Order Quenched + SOC Mixing';

  return {
    preset,
    zeta,
    muEff300K,
    orbitalContributionPercent,
    regime,
  };
}

export interface ExchangeCouplingState {
  J: number;
  singletTripletGap: number; // E(S=1) - E(S=0) = -2J
  groundSpin: 0 | 1;
  groundLabel: string;
  chiT300K: number;
  chiPeakTempK: number | null;
  regime: string;
}

/**
 * Bleaney-Bowers susceptibility for an S1 = 1/2, S2 = 1/2 dimer (e.g. Cu2(OAc)4(H2O)2)
 * using H = -2J S1·S2. Returns chi_M * T in cm^3 K mol^-1 (g = 2.08).
 */
export function bleaneyBowersChiT(tempK: number, jCm1: number, g = 2.08): number {
  const T = Math.max(1, tempK);
  const kB = 0.69503; // cm^-1 / K
  const x = clamp((-2 * jCm1) / (kB * T), -40, 40);
  // Per dimer: chi_M * T = (2 * N_A g^2 mu_B^2 / k_B) / (3 + exp(-2J / k_B T))
  // With N_A mu_B^2 / k_B = 0.37515 cm^3 K mol^-1, 2 * 0.37515 = 0.7503;
  // at J = 0, g = 2.08 -> chi_M * T = (0.7503 * 2.08^2) / 4 ≈ 0.812 cm^3 K mol^-1.
  const prefactor = 0.7503 * g * g;
  return prefactor / (3 + Math.exp(x));
}

export function computeExchangeCoupling(jRaw: number): ExchangeCouplingState {
  const J = clamp(jRaw, -400, 200);
  const singletTripletGap = -2 * J;
  const groundSpin: 0 | 1 = J < 0 ? 0 : 1;
  const groundLabel = J < 0 ? 'Diamagnetic Singlet (S = 0)' : J > 0 ? 'Ferromagnetic Triplet (S = 1)' : 'Degenerate Uncoupled (S = 0, 1)';
  const chiT300K = Number(bleaneyBowersChiT(300, J).toFixed(3));
  const chiPeakTempK = J < 0 ? Math.round((-2 * J) / (0.69503 * 1.6)) : null;

  let regime = 'Uncoupled Curie Limit';
  if (J <= -120) regime = 'Strong Antiferromagnetic (AF)';
  else if (J < -10) regime = 'Weak Antiferromagnetic';
  else if (J > 10) regime = 'Ferromagnetic Coupling';

  return {
    J,
    singletTripletGap,
    groundSpin,
    groundLabel,
    chiT300K,
    chiPeakTempK,
    regime,
  };
}

export interface ChelateThermoState {
  denticity: number;
  ringStrainKj: number;
  deltaH: number; // kJ/mol
  minusTDeltaS: number; // -T Delta S in kJ/mol (negative = favorable)
  deltaG: number; // kJ/mol
  logBeta: number;
  netMoleculesReleased: number;
  verdict: string;
}

/**
 * Models chelate/macrocyclic energetics across kappa^1 to kappa^6 substitution
 * at 298 K (R T ln(10) = 5.708 kJ/mol).
 */
export function computeChelateEffect(denticityRaw: number, ringStrainRaw: number): ChelateThermoState {
  const denticity = Math.round(clamp(denticityRaw, 1, 6));
  const ringStrainKj = clamp(ringStrainRaw, 0, 40);

  // Replacing n monodentate H2O with 1 n-dentate ligand releases (n - 1) net particles
  const netMoleculesReleased = denticity - 1;

  // Baseline favorable bond enthalpy (~ -16 kJ/mol per donor) minus steric ring strain
  const deltaH = Number((-16 * denticity + ringStrainKj).toFixed(1));
  // Entropic gain per chelate ring (~ -11.5 kJ/mol in -TΔS at 298 K)
  const minusTDeltaS = Number((-11.5 * netMoleculesReleased).toFixed(1));
  const deltaG = Number((deltaH + minusTDeltaS).toFixed(1));
  const logBeta = Number((-deltaG / 5.708).toFixed(1));

  let verdict = 'Monodentate Baseline (No Chelate Gain)';
  if (denticity > 1 && ringStrainKj > Math.abs(minusTDeltaS) + 12) {
    verdict = 'Ring Strain Cancels Entropy Gain';
  } else if (denticity === 6 && ringStrainKj <= 15) {
    verdict = 'Hexadentate Strong Chelate (EDTA-like)';
  } else if (denticity >= 3 && ringStrainKj <= 15) {
    verdict = 'Entropy-Driven Chelate Stabilization';
  } else if (denticity >= 2) {
    verdict = 'Modest Chelate Stabilization';
  }

  return {
    denticity,
    ringStrainKj,
    deltaH,
    minusTDeltaS,
    deltaG,
    logBeta,
    netMoleculesReleased,
    verdict,
  };
}

export interface LinkageCTState {
  isSoftBound: boolean; // 0 = N-bound (M-NCS / M-NO2), 1 = S/O-bound (M-SCN / M-ONO)
  ctGapCm1: number;
  ctWavelengthNm: number;
  ctEpsilonMax: number;
  ddEpsilonMax: number;
  nuCN: number;
  nuCS: number;
  dominantColorHint: string;
  donorLabel: string;
  hsabPartner: string;
}

export function computeLinkageCT(linkageToggleRaw: number, ctGapRaw: number): LinkageCTState {
  const isSoftBound = linkageToggleRaw >= 0.5;
  const ctGapCm1 = clamp(ctGapRaw, 12000, 45000);
  const ctWavelengthNm = Math.round(1e7 / ctGapCm1);

  // Laporte-allowed CT bands are ~100-500x stronger than d-d transitions
  const ctEpsilonMax = 4500;
  const ddEpsilonMax = 35;

  // Classic IR diagnostic bands for thiocyanate linkage isomers
  const nuCN = isSoftBound ? 2115 : 2065; // M-SCN > 2100 vs M-NCS ~ 2050-2080
  const nuCS = isSoftBound ? 705 : 815; // M-SCN (690-720) vs M-NCS (780-860)

  let dominantColorHint = 'UV-only CT (d–d visible)';
  if (ctWavelengthNm >= 590) dominantColorHint = 'Blue-Green (absorbs red/orange)';
  else if (ctWavelengthNm >= 520) dominantColorHint = 'Intense Purple (like [MnO₄]⁻)';
  else if (ctWavelengthNm >= 450) dominantColorHint = 'Deep Orange-Red';
  else if (ctWavelengthNm >= 390) dominantColorHint = 'Vivid Yellow (like [CrO₄]²⁻)';

  return {
    isSoftBound,
    ctGapCm1,
    ctWavelengthNm,
    ctEpsilonMax,
    ddEpsilonMax,
    nuCN,
    nuCS,
    dominantColorHint,
    donorLabel: isSoftBound ? 'M–SCN (S-bound, bent ~105°)' : 'M–NCS (N-bound, linear ~175°)',
    hsabPartner: isSoftBound ? 'Soft Class-B metals (Pt²⁺, Pd²⁺, Hg²⁺, Ag⁺)' : 'Hard Class-A metals (Co³⁺, Cr³⁺, Fe³⁺, Ni²⁺)',
  };
}

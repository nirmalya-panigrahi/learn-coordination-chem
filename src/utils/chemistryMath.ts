export type SpinStateLabel = 'High-Spin' | 'Low-Spin' | 'Unique Ground State' | 'Crossover Region';

export interface SpinConfigurationResult {
  dCount: number;
  t2g: number;
  eg: number;
  unpaired: number;
  totalSpin: number;
  muSpinOnly: number;
  pairedPairs: number;
  lfseDeltaO: number;
  lfseCm1: number;
  pairingCostCm1: number;
  totalEnergyCm1: number;
  highSpinPairs: number;
  lowSpinPairs: number;
  hsTotalCm1: number;
  lsTotalCm1: number;
  hasCrossover: boolean;
  spinState: SpinStateLabel;
  tempK: number;
  degeneracyRatio: number;
  deltaSvibJmolK: number;
  deltaStotalJmolK: number;
  boltzmannHSFraction: number;
  termHint: string;
}

const MAX_ELECTRONS = 10;
const MIN_ELECTRONS = 0;

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  if (value === Number.POSITIVE_INFINITY) return max;
  if (value === Number.NEGATIVE_INFINITY) return min;
  return Math.min(max, Math.max(min, value));
}

export function factorial(n: number): number {
  const safe = Math.floor(clamp(n, 0, 12));
  let acc = 1;
  for (let i = 2; i <= safe; i += 1) acc *= i;
  return acc;
}

export function microstateCount(dCount: number): number {
  const n = Math.floor(clamp(dCount, MIN_ELECTRONS, MAX_ELECTRONS));
  return Math.round(factorial(10) / (factorial(n) * factorial(10 - n)));
}

function getOccupancies(dCount: number, isLowSpin: boolean): { t2g: number; eg: number; unpaired: number; pairedPairs: number } {
  const n = Math.floor(clamp(dCount, 0, 10));
  if (isLowSpin) {
    const t2g = Math.min(6, n);
    const eg = Math.max(0, n - 6);
    const t2gUnpaired = t2g <= 3 ? t2g : 6 - t2g;
    const egUnpaired = eg <= 2 ? eg : 4 - eg;
    const unpaired = t2gUnpaired + egUnpaired;
    const pairedPairs = (n - unpaired) / 2;
    return { t2g, eg, unpaired, pairedPairs };
  }

  // High-spin (Hund's rule across all 5 d-orbitals: fill t2g^3, eg^2, then pair t2g, then pair eg)
  let t2g = 0;
  let eg = 0;
  if (n <= 3) {
    t2g = n;
    eg = 0;
  } else if (n <= 5) {
    t2g = 3;
    eg = n - 3;
  } else if (n <= 8) {
    t2g = n - 2;
    eg = 2;
  } else {
    t2g = 6;
    eg = n - 6;
  }
  const t2gUnpaired = t2g <= 3 ? t2g : 6 - t2g;
  const egUnpaired = eg <= 2 ? eg : 4 - eg;
  const unpaired = t2gUnpaired + egUnpaired;
  const pairedPairs = (n - unpaired) / 2;
  return { t2g, eg, unpaired, pairedPairs };
}

function getGroundTermLabel(dCount: number, isLowSpin: boolean): string {
  const mapHS: Record<number, string> = {
    0: '^1A_{1g}',
    1: '^2T_{2g}',
    2: '^3T_{1g}',
    3: '^4A_{2g}',
    4: '^5E_g',
    5: '^6A_{1g}',
    6: '^5T_{2g}',
    7: '^4T_{1g}',
    8: '^3A_{2g}',
    9: '^2E_g',
    10: '^1A_{1g}',
  };
  const mapLS: Record<number, string> = {
    4: '^3T_{1g}',
    5: '^2T_{2g}',
    6: '^1A_{1g}',
    7: '^2E_g',
  };
  if (isLowSpin && dCount in mapLS) return mapLS[dCount];
  return mapHS[dCount] ?? '^1A_{1g}';
}

function getElectronicDegeneracyRatio(dCount: number): number {
  // Ratio g_HS / g_LS = [(2S_HS+1)*g_orb(HS)] / [(2S_LS+1)*g_orb(LS)] in Oh
  const ratios: Record<number, number> = {
    4: 10 / 9, // 5Eg (5*2) vs 3T1g (3*3)
    5: 6 / 6, // 6A1g (6*1) vs 2T2g (2*3)
    6: 15 / 1, // 5T2g (5*3) vs 1A1g (1*1)
    7: 12 / 4, // 4T1g (4*3) vs 2Eg (2*2)
  };
  return ratios[dCount] ?? 1;
}

const GAS_CONST_J = 8.31446; // J mol^-1 K^-1
const KB_CM1_PER_K = 0.69503; // cm^-1 K^-1
const J_TO_CM1 = KB_CM1_PER_K / GAS_CONST_J; // ≈ 0.083593 cm^-1 / (J mol^-1)

export function computeSpinConfiguration(
  dCountRaw: number,
  deltaORaw: number,
  pairingEnergyRaw: number,
  tempKRaw = 298
): SpinConfigurationResult {
  const dCount = Math.floor(clamp(dCountRaw, 0, 10));
  const deltaO = clamp(deltaORaw, 0, 40000);
  const piEff = clamp(pairingEnergyRaw, 8000, 32000);
  const tempK = clamp(tempKRaw, 50, 600);

  const hs = getOccupancies(dCount, false);
  const ls = getOccupancies(dCount, true);
  const hasCrossover = dCount >= 4 && dCount <= 7;

  const hsLfseFactor = 0.6 * hs.eg - 0.4 * hs.t2g;
  const lsLfseFactor = 0.6 * ls.eg - 0.4 * ls.t2g;

  const hsTotalCm1 = hsLfseFactor * deltaO + hs.pairedPairs * piEff;
  const lsTotalCm1 = lsLfseFactor * deltaO + ls.pairedPairs * piEff;

  // Include both electronic spin/orbital degeneracy (g_HS / g_LS) and typical
  // vibrational entropy from softer M-L bonds in the high-spin state (~40 J mol^-1 K^-1)
  const kBT = KB_CM1_PER_K * tempK;
  const degeneracyRatio = hasCrossover ? getElectronicDegeneracyRatio(dCount) : 1;
  const deltaSvibJmolK = hasCrossover ? 40 : 0;
  const deltaSelectJmolK = hasCrossover ? GAS_CONST_J * Math.log(degeneracyRatio) : 0;
  const deltaStotalJmolK = Number((deltaSelectJmolK + deltaSvibJmolK).toFixed(1));

  let boltzmannHSFraction = 1;
  if (hasCrossover) {
    // Delta G (HS - LS) = (E_HS - E_LS) - T * Delta S_total
    const deltaGHsMinusLs = hsTotalCm1 - lsTotalCm1 - tempK * deltaStotalJmolK * J_TO_CM1;
    const exponent = clamp(deltaGHsMinusLs / kBT, -40, 40);
    boltzmannHSFraction = 1 / (1 + Math.exp(exponent));
  }

  const nearCrossover = hasCrossover && Math.abs(deltaO - piEff) <= 600;
  const chooseLS = hasCrossover && deltaO > piEff;
  const active = chooseLS ? ls : hs;
  const rawLfse = Number((0.6 * active.eg - 0.4 * active.t2g).toFixed(2));
  const lfseDeltaO = rawLfse === 0 ? 0 : rawLfse;
  const rawLfseCm1 = Math.round(lfseDeltaO * deltaO);
  const lfseCm1 = rawLfseCm1 === 0 ? 0 : rawLfseCm1;
  const pairingCostCm1 = Math.round(active.pairedPairs * piEff);
  const totalEnergyCm1 = lfseCm1 + pairingCostCm1;
  const totalSpin = active.unpaired / 2;
  const muSpinOnly = Math.sqrt(active.unpaired * (active.unpaired + 2));

  let spinState: SpinStateLabel;
  if (!hasCrossover) {
    spinState = 'Unique Ground State';
  } else if (nearCrossover) {
    spinState = 'Crossover Region';
  } else {
    spinState = chooseLS ? 'Low-Spin' : 'High-Spin';
  }

  return {
    dCount,
    t2g: active.t2g,
    eg: active.eg,
    unpaired: active.unpaired,
    totalSpin,
    muSpinOnly,
    pairedPairs: active.pairedPairs,
    lfseDeltaO,
    lfseCm1,
    pairingCostCm1,
    totalEnergyCm1,
    highSpinPairs: hs.pairedPairs,
    lowSpinPairs: ls.pairedPairs,
    hsTotalCm1: Math.round(hsTotalCm1),
    lsTotalCm1: Math.round(lsTotalCm1),
    hasCrossover,
    spinState,
    tempK,
    degeneracyRatio,
    deltaSvibJmolK,
    deltaStotalJmolK,
    boltzmannHSFraction,
    termHint: getGroundTermLabel(dCount, chooseLS),
  };
}

export interface AngleMorphResult {
  angleDeg: number;
  geometryName: string;
  symmetryPointGroup: string;
  hasInversionCenter: boolean;
  ratioToOh: number;
  epsilonMax: number;
  levels: Array<{ label: string; energy: number; degeneracy: number; group: 'e' | 't2' }>;
  barycenterSum: number;
  laporteStatus: string;
}

/**
 * Models smooth orbital correlation from square-planar D4h (90 deg)
 * through ideal tetrahedral Td (109.47 deg, Delta_t = 4/9 Delta_o)
 * toward flattened D2d (120 deg).
 * Keeps barycenter strictly equal to 0 at every angle.
 */
export function computeTetraAngleMorph(angleRaw: number): AngleMorphResult {
  const angleDeg = clamp(angleRaw, 90, 120);
  // Distance from ideal Td (109.47 deg)
  const devFromTd = (angleDeg - 109.47) / (109.47 - 90); // -1 at 90 deg, 0 at Td, +0.54 at 120 deg
  const flatten = clamp(-devFromTd, -0.6, 1.0); // +1 at 90 deg (D4h)

  // Normalized to Delta_o = 1.0 using standard tetrahedral cube-corner axes
  // (x, y, z pass through cube faces; ligands lie along xy diagonals when flattened to 90 deg).
  // At Td (flatten = 0): e = -0.2667 (x2), t2 = +0.1778 (x3); gap = 4/9 = 0.4444.
  // At D4h (flatten = 1, textbook CFT values for diagonal ligands, sum = 0):
  //   d_xy (+1.228), d_x2-y2 (+0.228), d_z2 (-0.428), d_xz/yz (-0.514 x2).
  let e_x2y2: number;
  let e_xy: number;
  let e_xz_yz: number;
  let e_z2: number;

  if (flatten >= 0) {
    // Td (0) -> D4h (1): d_xy points straight at the four diagonal ligands and rises to the top
    const t = flatten;
    e_xy = 0.1778 * (1 - t) + 1.228 * t;
    e_x2y2 = -0.2667 * (1 - t) + 0.228 * t;
    e_z2 = -0.2667 * (1 - t) - 0.428 * t;
    e_xz_yz = 0.1778 * (1 - t) - 0.514 * t;
  } else {
    // Td (0) -> elongated D2d (flatten < 0, angle > 109.47): ligands move closer to z-axis
    const s = Math.abs(flatten);
    e_xy = 0.1778 * (1 - s) - 0.16 * s;
    e_x2y2 = -0.2667 * (1 - s) - 0.44 * s;
    e_z2 = -0.2667 * (1 - s) + 0.12 * s;
    e_xz_yz = 0.1778 * (1 - s) + 0.24 * s;
  }

  // Enforce exact zero barycenter numerically
  const mean = (e_x2y2 + e_z2 + e_xy + 2 * e_xz_yz) / 5;
  e_x2y2 -= mean;
  e_z2 -= mean;
  e_xy -= mean;
  e_xz_yz -= mean;

  const isD4h = angleDeg <= 91.5;
  const isTd = Math.abs(angleDeg - 109.47) <= 1.2;

  const symmetryPointGroup = isD4h ? 'D_{4h}' : isTd ? 'T_d' : 'D_{2d}';
  const geometryName = isD4h
    ? 'Square-Planar Limit'
    : isTd
    ? 'Ideal Tetrahedral'
    : angleDeg < 109.47
    ? 'Flattened Tetrahedral'
    : 'Elongated Tetrahedral';

  const hasInversionCenter = isD4h;

  // Laporte intensity relaxes strongly around Td due to p-d mixing (no inversion center)
  const tdProximity = Math.exp(-Math.pow((angleDeg - 109.47) / 11, 2));
  const epsilonMax = isD4h ? 22 : Math.round(35 + 485 * tdProximity);

  // Primary splitting ratio relative to Delta_o
  const allVals = [e_x2y2, e_z2, e_xy, e_xz_yz];
  const ratioToOh = isTd ? 4 / 9 : Math.max(...allVals) - Math.min(...allVals);

  return {
    angleDeg,
    geometryName,
    symmetryPointGroup,
    hasInversionCenter,
    ratioToOh,
    epsilonMax,
    levels: [
      { label: 'd_{x^2-y^2}', energy: e_x2y2, degeneracy: 1, group: 'e' },
      { label: 'd_{z^2}', energy: e_z2, degeneracy: 1, group: 'e' },
      { label: 'd_{xy}', energy: e_xy, degeneracy: 1, group: 't2' },
      { label: 'd_{xz}, d_{yz}', energy: e_xz_yz, degeneracy: 2, group: 't2' },
    ],
    barycenterSum: e_x2y2 + e_z2 + e_xy + 2 * e_xz_yz,
    laporteStatus: hasInversionCenter
      ? 'Forbidden (centrosymmetric g → g)'
      : isTd
      ? 'Partially Allowed (p–d mixing, no i)'
      : 'Relaxed (acentric D2d mixing)',
  };
}

export interface TSCurve {
  id: string;
  label: string;
  latex: string;
  color: string;
  spinAllowed: boolean;
  isGround?: boolean;
  evalEB: (x: number) => number;
}

export interface TSDiagramModel {
  dCount: number;
  title: string;
  freeIonGround: string;
  crossoverX: number | null;
  microstates: number;
  groundLeft: string;
  groundRight: string | null;
  defaultB: number;
  cOverB: number;
  isExact: boolean;
  curves: TSCurve[];
  note: string;
}

/**
 * Exact / high-fidelity Tanabe-Sugano correlation equations (E/B vs Delta_o/B)
 * for d2 through d8 in octahedral fields.
 */
export function getTanabeSuganoModel(dCountRaw: number): TSDiagramModel {
  const d = Math.floor(clamp(dCountRaw, 2, 8));

  // d8 exact secular determinant (e.g. Ni(II), free-ion B ≈ 1041 cm^-1, C/B ≈ 4.71)
  if (d === 8) {
    const t1F = (x: number) => (15 + 3 * x - Math.sqrt(225 - 18 * x + x * x)) / 2;
    const t1P = (x: number) => (15 + 3 * x + Math.sqrt(225 - 18 * x + x * x)) / 2;
    return {
      dCount: 8,
      title: 'd⁸ Octahedral — Ni(II) Archetype',
      freeIonGround: '^3F',
      crossoverX: null,
      microstates: microstateCount(8),
      groundLeft: '^3A_{2g}',
      groundRight: null,
      defaultB: 1041,
      cOverB: 4.71,
      isExact: true,
      note: 'No spin crossover exists in strict Oh symmetry. The exact analytical secular determinant governs the curvature of both ³T₁g states.',
      curves: [
        { id: '3A2g', label: '³A₂g (ground)', latex: '^3A_{2g}', color: '#0f172a', spinAllowed: true, isGround: true, evalEB: () => 0 },
        { id: '3T2g', label: '³T₂g (ν₁)', latex: '^3T_{2g}', color: '#0369a1', spinAllowed: true, evalEB: (x) => x },
        { id: '3T1gF', label: '³T₁g(F) (ν₂)', latex: '^3T_{1g}(F)', color: '#b45309', spinAllowed: true, evalEB: t1F },
        { id: '1Eg', label: '¹Eg (spin-forb.)', latex: '^1E_g', color: '#64748b', spinAllowed: false, evalEB: (x) => 14.5 + 0.04 * x },
        { id: '3T1gP', label: '³T₁g(P) (ν₃)', latex: '^3T_{1g}(P)', color: '#be123c', spinAllowed: true, evalEB: t1P },
      ],
    };
  }

  // d3 exact secular determinant (Cr(III), hole equivalent of d8 spin-quartet! Exact same 15B formula)
  if (d === 3) {
    const t1F = (x: number) => (15 + 3 * x - Math.sqrt(225 - 18 * x + x * x)) / 2;
    const t1P = (x: number) => (15 + 3 * x + Math.sqrt(225 - 18 * x + x * x)) / 2;
    return {
      dCount: 3,
      title: 'd³ Octahedral — Cr(III) Archetype',
      freeIonGround: '^4F',
      crossoverX: null,
      microstates: microstateCount(3),
      groundLeft: '^4A_{2g}',
      groundRight: null,
      defaultB: 918,
      cOverB: 4.5,
      isExact: true,
      note: 'Same quartet-state secular math as d⁸ triplets. The sharp spin-forbidden ²Eg line causes the famous ruby fluorescence.',
      curves: [
        { id: '4A2g', label: '⁴A₂g (ground)', latex: '^4A_{2g}', color: '#0f172a', spinAllowed: true, isGround: true, evalEB: () => 0 },
        { id: '4T2g', label: '⁴T₂g (ν₁)', latex: '^4T_{2g}', color: '#0369a1', spinAllowed: true, evalEB: (x) => x },
        { id: '2Eg', label: '²Eg (ruby line)', latex: '^2E_g', color: '#64748b', spinAllowed: false, evalEB: (x) => 15.6 - 0.02 * x },
        { id: '4T1gF', label: '⁴T₁g(F) (ν₂)', latex: '^4T_{1g}(F)', color: '#b45309', spinAllowed: true, evalEB: t1F },
        { id: '4T1gP', label: '⁴T₁g(P) (ν₃)', latex: '^4T_{1g}(P)', color: '#be123c', spinAllowed: true, evalEB: t1P },
      ],
    };
  }

  // d2 exact secular determinant (V(III), free-ion 3F = 0, 3P = 15B)
  if (d === 2) {
    // 3T1g matrix: [[15, 0.4x], [0.4x, -0.6x]] relative to 3F barycenter
    const e0 = (x: number) => (15 - 0.6 * x - Math.sqrt(225 + 18 * x + x * x)) / 2;
    const t1F = () => 0;
    const t2 = (x: number) => 0.2 * x - e0(x);
    const t1P = (x: number) => Math.sqrt(225 + 18 * x + x * x);
    const a2 = (x: number) => 1.2 * x - e0(x);
    return {
      dCount: 2,
      title: 'd² Octahedral — V(III) Archetype',
      freeIonGround: '^3F',
      crossoverX: null,
      microstates: microstateCount(2),
      groundLeft: '^3T_{1g}(F)',
      groundRight: null,
      defaultB: 861,
      cOverB: 4.42,
      isExact: true,
      note: 'All three states originating from ³F (³T₁g, ³T₂g, ³A₂g) start at 0 at Δ₀/B = 0, while ³T₁g(P) starts at 15B. Exact secular math curves both ³T₁g states apart.',
      curves: [
        { id: '3T1gF', label: '³T₁g(F) (ground)', latex: '^3T_{1g}(F)', color: '#0f172a', spinAllowed: true, isGround: true, evalEB: t1F },
        { id: '3T2g', label: '³T₂g (ν₁)', latex: '^3T_{2g}', color: '#0369a1', spinAllowed: true, evalEB: t2 },
        { id: '3T1gP', label: '³T₁g(P) (ν₂)', latex: '^3T_{1g}(P)', color: '#be123c', spinAllowed: true, evalEB: t1P },
        { id: '3A2g', label: '³A₂g (ν₃)', latex: '^3A_{2g}', color: '#b45309', spinAllowed: true, evalEB: a2 },
      ],
    };
  }

  // d6 (Fe(II) / Co(III)): crossover at Delta_o / B ≈ 20
  if (d === 6) {
    const cx = 20;
    return {
      dCount: 6,
      title: 'd⁶ Octahedral — Fe(II) / Co(III) Crossover',
      freeIonGround: '^5D',
      crossoverX: cx,
      microstates: microstateCount(6),
      groundLeft: '^5T_{2g}',
      groundRight: '^1A_{1g}',
      defaultB: 917,
      cOverB: 4.41,
      isExact: false,
      note: 'Qualitative schematic only: piecewise approximation showing the ground-state jump from high-spin ⁵T₂g to low-spin ¹A₁g near Δ₀/B ≈ 20.',
      curves: [
        { id: 'ground', label: 'Ground (⁵T₂g | ¹A₁g)', latex: '^5T_{2g} / ^1A_{1g}', color: '#0f172a', spinAllowed: true, isGround: true, evalEB: () => 0 },
        { id: '5Eg', label: '⁵Eg (HS ν₁)', latex: '^5E_g', color: '#0369a1', spinAllowed: true, evalEB: (x) => (x < cx ? x : 2.1 * (x - cx) + 20) },
        { id: '1T1g', label: '¹T₁g (LS ν₁)', latex: '^1T_{1g}', color: '#b45309', spinAllowed: true, evalEB: (x) => (x < cx ? 38 - 1.9 * x + 15 : Math.max(4, x - 3.6)) },
        { id: '1T2g', label: '¹T₂g (LS ν₂)', latex: '^1T_{2g}', color: '#be123c', spinAllowed: true, evalEB: (x) => (x < cx ? 52 - 1.9 * x + 12 : Math.max(10, x + 5.2)) },
        { id: '3T1g', label: '³T₁g (spin-forb.)', latex: '^3T_{1g}', color: '#64748b', spinAllowed: false, evalEB: (x) => (x < cx ? 24 - 0.85 * x : Math.max(2, 0.9 * x - 11)) },
      ],
    };
  }

  // d5 (Mn(II) / Fe(III)): crossover at Delta_o / B ≈ 28
  if (d === 5) {
    const cx = 28;
    return {
      dCount: 5,
      title: 'd⁵ Octahedral — Mn(II) / Fe(III) Crossover',
      freeIonGround: '^6S',
      crossoverX: cx,
      microstates: microstateCount(5),
      groundLeft: '^6A_{1g}',
      groundRight: '^2T_{2g}',
      defaultB: 860,
      cOverB: 4.48,
      isExact: false,
      note: 'Qualitative schematic only: high-spin d⁵ has NO spin-allowed d–d transitions (pale pink Mn(II)) until crossover past Δ₀/B ≈ 28.',
      curves: [
        { id: 'ground', label: 'Ground (⁶A₁g | ²T₂g)', latex: '^6A_{1g} / ^2T_{2g}', color: '#0f172a', spinAllowed: true, isGround: true, evalEB: () => 0 },
        { id: '4T1g', label: '⁴T₁g (HS forb.)', latex: '^4T_{1g}', color: '#0369a1', spinAllowed: false, evalEB: (x) => (x < cx ? Math.max(4, 34 - 0.72 * x) : Math.max(6, 0.35 * x + 4)) },
        { id: '4T2g', label: '⁴T₂g (HS forb.)', latex: '^4T_{2g}', color: '#b45309', spinAllowed: false, evalEB: (x) => (x < cx ? Math.max(8, 37 - 0.56 * x) : Math.max(12, 0.48 * x + 8)) },
        { id: '4A1g', label: '⁴A₁g, ⁴Eg (horiz.)', latex: '^4A_{1g}, ^4E_g', color: '#64748b', spinAllowed: false, evalEB: (x) => (x < cx ? 28.5 : Math.max(18, 0.92 * x + 3)) },
        { id: '2T1g', label: '²T₁g (LS)', latex: '^2T_{1g}', color: '#be123c', spinAllowed: true, evalEB: (x) => (x < cx ? Math.max(2, 56 - 2.0 * x) : Math.max(2, x - 24)) },
      ],
    };
  }

  // d4 (Cr(II) / Mn(III)): crossover at Delta_o / B ≈ 27
  if (d === 4) {
    const cx = 27;
    return {
      dCount: 4,
      title: 'd⁴ Octahedral — Cr(II) / Mn(III) Crossover',
      freeIonGround: '^5D',
      crossoverX: cx,
      microstates: microstateCount(4),
      groundLeft: '^5E_g',
      groundRight: '^3T_{1g}',
      defaultB: 830,
      cOverB: 4.5,
      isExact: false,
      note: 'Qualitative schematic only: high-spin d⁴ shows one allowed ⁵T₂g ← ⁵Eg band (often Jahn-Teller split) before crossover near Δ₀/B ≈ 27.',
      curves: [
        { id: 'ground', label: 'Ground (⁵Eg | ³T₁g)', latex: '^5E_g / ^3T_{1g}', color: '#0f172a', spinAllowed: true, isGround: true, evalEB: () => 0 },
        { id: '5T2g', label: '⁵T₂g (HS ν₁)', latex: '^5T_{2g}', color: '#0369a1', spinAllowed: true, evalEB: (x) => (x < cx ? x : 1.05 * x + 2) },
        { id: '3Eg', label: '³Eg (LS)', latex: '^3E_g', color: '#b45309', spinAllowed: true, evalEB: (x) => (x < cx ? Math.max(3, 35 - 0.95 * x) : Math.max(5, 0.25 * x + 8)) },
        { id: '3T2g', label: '³T₂g (LS)', latex: '^3T_{2g}', color: '#be123c', spinAllowed: true, evalEB: (x) => (x < cx ? Math.max(8, 43 - 0.85 * x) : Math.max(9, 0.95 * x - 11)) },
      ],
    };
  }

  // d7 (Co(II)): crossover at Delta_o / B ≈ 22
  const cx = 22;
  return {
    dCount: 7,
    title: 'd⁷ Octahedral — Co(II) Crossover',
    freeIonGround: '^4F',
    crossoverX: cx,
    microstates: microstateCount(7),
    groundLeft: '^4T_{1g}(F)',
    groundRight: '^2E_g',
    defaultB: 971,
    cOverB: 4.63,
    isExact: false,
    note: 'Qualitative schematic only: below Δ₀/B ≈ 22, Co(II) is high-spin ⁴T₁g(F); above it, low-spin ²Eg emerges with strong Jahn-Teller activity.',
    curves: [
      { id: 'ground', label: 'Ground (⁴T₁g | ²Eg)', latex: '^4T_{1g} / ^2E_g', color: '#0f172a', spinAllowed: true, isGround: true, evalEB: () => 0 },
      { id: '4T2g', label: '⁴T₂g (HS ν₁)', latex: '^4T_{2g}', color: '#0369a1', spinAllowed: true, evalEB: (x) => (x < cx ? 0.86 * x : 0.7 * x + 5) },
      { id: '4A2g', label: '⁴A₂g (HS ν₂)', latex: '^4A_{2g}', color: '#b45309', spinAllowed: true, evalEB: (x) => (x < cx ? 1.82 * x : 1.72 * x + 3) },
      { id: '4T1gP', label: '⁴T₁g(P) (HS ν₃)', latex: '^4T_{1g}(P)', color: '#be123c', spinAllowed: true, evalEB: (x) => (x < cx ? 15 + 0.36 * x + 0.008 * x * x : 1.15 * x + 12) },
      { id: '2Eg', label: '²Eg (LS crossover)', latex: '^2E_g', color: '#64748b', spinAllowed: false, evalEB: (x) => (x < cx ? Math.max(0, 22 - x) : 0) },
    ],
  };
}

export interface NephelauxeticResult {
  beta: number;
  bComplex: number;
  bFree: number;
  cloudRadiusScale: number;
  frenkelTerm15B: number;
  ctEdgeCm1: number;
  ctEdgeNm: number;
  regime: string;
  ligandExample: string;
}

export function computeNephelauxeticEffect(betaRaw: number, bFree = 918): NephelauxeticResult {
  const beta = clamp(betaRaw, 0.35, 1.0);
  const bComplex = Math.round(beta * bFree);
  // Effective cloud radial expansion scales smoothly as beta^(-1/3)
  const cloudRadiusScale = 1 / Math.cbrt(beta);
  const frenkelTerm15B = Math.round(15 * bComplex);
  // Illustrative LMCT band edge shifts lower in energy as covalency increases (smaller beta)
  const ctEdgeCm1 = Math.round(21000 + 27000 * beta);
  const ctEdgeNm = Math.round(1e7 / ctEdgeCm1);

  let regime = 'Intermediate Covalent';
  let ligandExample = 'NH₃ / H₂O / en';
  if (beta >= 0.85) {
    regime = 'Ionic Limit';
    ligandExample = 'F⁻, H₂O (hard σ/π donors)';
  } else if (beta <= 0.58) {
    regime = 'Strongly Covalent';
    ligandExample = 'I⁻, CN⁻, S²⁻ (soft / strong π ligands)';
  } else if (beta <= 0.72) {
    regime = 'Moderately Covalent';
    ligandExample = 'Cl⁻, Br⁻, SCN⁻';
  }

  return {
    beta,
    bComplex,
    bFree,
    cloudRadiusScale,
    frenkelTerm15B,
    ctEdgeCm1,
    ctEdgeNm,
    regime,
    ligandExample,
  };
}

export interface JTConfigurationPreset {
  id: string;
  label: string;
  dLabel: string;
  degeneracy: 'strong_eg' | 'weak_t2g' | 'none';
  description: string;
}

export const JT_PRESETS: JTConfigurationPreset[] = [
  {
    id: 'd9',
    label: 'd⁹ — Cu(II)',
    dLabel: 't_{2g}^6 e_g^3',
    degeneracy: 'strong_eg',
    description: 'Strong σ-antibonding e_g degeneracy produces pronounced static tetragonal elongation (4 short + 2 long bonds).',
  },
  {
    id: 'hs_d4',
    label: 'HS d⁴ — Cr(II)',
    dLabel: 't_{2g}^3 e_g^1',
    degeneracy: 'strong_eg',
    description: 'One electron in σ* e_g orbitals gives a strong Jahn-Teller effect comparable to Cu(II).',
  },
  {
    id: 'ls_d7',
    label: 'LS d⁷ — Co(II)',
    dLabel: 't_{2g}^6 e_g^1',
    degeneracy: 'strong_eg',
    description: 'Single electron in e_g triggers strong axial elongation.',
  },
  {
    id: 'hs_d6',
    label: 'HS d⁶ — Fe(II)',
    dLabel: 't_{2g}^4 e_g^2',
    degeneracy: 'weak_t2g',
    description: 'Degeneracy is only in π-symmetry t_{2g}, producing a subtle dynamic distortion (often overlooked in exams).',
  },
  {
    id: 'd8',
    label: 'd⁸ — Ni(II)',
    dLabel: 't_{2g}^6 e_g^2',
    degeneracy: 'none',
    description: 'Orbitally non-degenerate ³A₂g ground state — zero first-order Jahn-Teller distortion.',
  },
];

export interface JTStateResult {
  qTheta: number;
  qEpsilon: number;
  rho: number;
  phiDeg: number;
  energyLower: number;
  energyUpper: number;
  axialBondRatio: number;
  eqBondRatio: number;
  deltaZ: number;
  dz2Shift: number;
  dx2y2Shift: number;
  distortionType: string;
  gParallel: number;
  gPerp: number;
  eprRegime: string;
}

export function computeJahnTellerState(
  qThetaRaw: number,
  qEpsilonRaw: number,
  degeneracy: 'strong_eg' | 'weak_t2g' | 'none' = 'strong_eg'
): JTStateResult {
  const qTheta = clamp(qThetaRaw, -1.0, 1.0);
  const qEpsilon = clamp(qEpsilonRaw, -1.0, 1.0);
  const rho = Math.sqrt(qTheta * qTheta + qEpsilon * qEpsilon);
  const phiRad = Math.atan2(qEpsilon, qTheta);
  const phiDeg = (phiRad * 180) / Math.PI;

  const coupling = degeneracy === 'strong_eg' ? 1.45 : degeneracy === 'weak_t2g' ? 0.35 : 0.0;
  const K = 1.65;
  const warping = degeneracy === 'strong_eg' ? 0.18 : 0.05;

  const energyLower = 0.5 * K * rho * rho - coupling * rho - warping * Math.pow(rho, 3) * Math.cos(3 * phiRad);
  const energyUpper = 0.5 * K * rho * rho + coupling * rho;

  // Barycenter-preserving bond distances: +delta_z axial, -0.5 delta_z equatorial
  const scale = degeneracy === 'strong_eg' ? 0.18 : degeneracy === 'weak_t2g' ? 0.04 : 0.0;
  const deltaZ = qTheta * scale;
  const axialBondRatio = 1 + deltaZ;
  const eqBondRatio = 1 - 0.5 * deltaZ;

  // e_g splitting preserves mean energy (dz2 + dx2y2 = 0)
  const egSplit = qTheta * (degeneracy === 'strong_eg' ? 0.65 : degeneracy === 'weak_t2g' ? 0.12 : 0.0);
  const dz2Shift = -egSplit; // positive Q_theta (elongation) stabilizes d_z2
  const dx2y2Shift = egSplit;

  let distortionType = 'Undistorted Octahedron (Oh)';
  if (degeneracy === 'none') {
    distortionType = 'JT-Inactive (No First-Order Split)';
  } else if (Math.abs(qEpsilon) > 0.25) {
    distortionType = 'Rhombic Distortion (D₂h)';
  } else if (qTheta > 0.12) {
    distortionType = 'Tetragonal Elongation (z-out, D₄h)';
  } else if (qTheta < -0.12) {
    distortionType = 'Tetragonal Compression (z-in, D₄h)';
  }

  let gParallel = 2.08;
  let gPerp = 2.08;
  let eprRegime = 'Isotropic / Dynamic Average';
  if (degeneracy === 'strong_eg' && rho > 0.15) {
    if (qTheta >= 0) {
      gParallel = Number((2.06 + 0.26 * Math.min(1, qTheta)).toFixed(2));
      gPerp = Number((2.06 + 0.02 * Math.min(1, Math.abs(qEpsilon))).toFixed(2));
      eprRegime = 'Axial Elongated (g∥ > g⊥ > 2.0023)';
    } else {
      gParallel = Number((2.02 + 0.01 * Math.abs(qTheta)).toFixed(2));
      gPerp = Number((2.06 + 0.18 * Math.min(1, Math.abs(qTheta))).toFixed(2));
      eprRegime = 'Axial Compressed (g⊥ > g∥ ≈ 2.0023)';
    }
  }

  return {
    qTheta,
    qEpsilon,
    rho,
    phiDeg,
    energyLower,
    energyUpper,
    axialBondRatio,
    eqBondRatio,
    deltaZ,
    dz2Shift,
    dx2y2Shift,
    distortionType,
    gParallel,
    gPerp,
    eprRegime,
  };
}

export interface TransLigandSpec {
  index: number;
  label: string;
  latex: string;
  barrierKcal: number;
  relativeRate: string;
  mechanismNote: string;
  transInfluenceRank: number; // 1 = weakest, 5 = strongest
  piAcceptor: boolean;
}

export const TRANS_LIGAND_SERIES: TransLigandSpec[] = [
  {
    index: 0,
    label: 'H₂O',
    latex: '\\mathrm{H_2O}',
    barrierKcal: 24.5,
    relativeRate: '1×',
    mechanismNote: 'Weak σ-donor with no π-acidity; transition state receives minimal stabilization. (Illustrative barrier/rate model.)',
    transInfluenceRank: 1,
    piAcceptor: false,
  },
  {
    index: 1,
    label: 'NH₃',
    latex: '\\mathrm{NH_3}',
    barrierKcal: 21.8,
    relativeRate: '~10²×',
    mechanismNote: 'Pure σ-donor; weaker kinetic trans-director than Cl⁻. That is why [PtCl₄]²⁻ + 2 NH₃ yields cisplatin instead of transplatin.',
    transInfluenceRank: 2,
    piAcceptor: false,
  },
  {
    index: 2,
    label: 'Cl⁻',
    latex: '\\mathrm{Cl^-}',
    barrierKcal: 19.4,
    relativeRate: '~5×10³×',
    mechanismNote: 'Stronger trans-effect than NH₃: in [PtCl₃(NH₃)]⁻, the second NH₃ substitutes trans to Cl⁻ to give cis-[PtCl₂(NH₃)₂] (cisplatin).',
    transInfluenceRank: 3,
    piAcceptor: false,
  },
  {
    index: 3,
    label: 'PR₃',
    latex: '\\mathrm{PR_3}',
    barrierKcal: 14.2,
    relativeRate: '~3×10⁷×',
    mechanismNote: 'Strong σ-donor AND moderate π-acceptor; strongly stabilizes the equatorial plane of the TBP transition state.',
    transInfluenceRank: 5,
    piAcceptor: true,
  },
  {
    index: 4,
    label: 'CN⁻ / CO',
    latex: '\\mathrm{CN^- / CO}',
    barrierKcal: 11.4,
    relativeRate: '~4×10⁹×',
    mechanismNote: 'Powerful π-acceptor drains excess electron density from the 18e⁻ trigonal-bipyramidal transition state.',
    transInfluenceRank: 4,
    piAcceptor: true,
  },
];

export interface SubstitutionState {
  ligand: TransLigandSpec;
  xi: number;
  electronCount: number;
  stageLabel: string;
  energyAlongPath: number;
  enteringDistance: number;
  leavingDistance: number;
}

export function computeSubstitutionState(ligandIdxRaw: number, xiRaw: number): SubstitutionState {
  const idx = Math.round(clamp(ligandIdxRaw, 0, TRANS_LIGAND_SERIES.length - 1));
  const ligand = TRANS_LIGAND_SERIES[idx];
  const xi = clamp(xiRaw, 0, 1);

  // Electron count rises smoothly from 16e -> 18e at TBP intermediate (xi=0.5) -> 16e
  const bell = Math.exp(-Math.pow((xi - 0.5) / 0.24, 2));
  const electronCount = Math.round((16 + 2 * bell) * 10) / 10;

  // Double-humped associative profile (shallow 5-coord intermediate dip at xi=0.5)
  const barrier = ligand.barrierKcal;
  const tsHeight = Math.sin(Math.PI * xi);
  const dip = 2.6 * Math.exp(-Math.pow((xi - 0.5) / 0.12, 2));
  const energyAlongPath = Math.max(0, barrier * Math.pow(tsHeight, 1.35) - dip - 1.5 * xi);

  let stageLabel = 'Reactant Square-Planar Complex (16e⁻)';
  if (xi > 0.18 && xi < 0.4) stageLabel = 'Associative Attack (Bond Forming)';
  else if (xi >= 0.4 && xi <= 0.6) stageLabel = '5-Coordinate TBP Intermediate (18e⁻)';
  else if (xi > 0.6 && xi < 0.82) stageLabel = 'Leaving Group Departure';
  else if (xi >= 0.82) stageLabel = 'Product Square-Planar Complex (16e⁻)';

  return {
    ligand,
    xi,
    electronCount,
    stageLabel,
    energyAlongPath,
    enteringDistance: 3.1 - 1.15 * xi,
    leavingDistance: 1.95 + 1.15 * xi,
  };
}

export interface MarcusRedoxState {
  isInnerSphere: boolean;
  deltaR: number;
  lambdaIn: number;
  lambdaOut: number;
  lambdaTotal: number;
  deltaG0: number;
  deltaGStar: number;
  relativeRateFactor: number;
  crossingQ: number;
}

export function computeMarcusRedox(pathwayToggleRaw: number, deltaRRaw: number): MarcusRedoxState {
  const isInnerSphere = pathwayToggleRaw >= 0.5;
  const deltaR = clamp(deltaRRaw, 0, 0.35);

  // Inner-sphere reorganization scales quadratically with M-L bond length change (Angstrom)
  const lambdaIn = 420 * deltaR * deltaR; // kcal/mol (0 -> 51.5 kcal/mol)
  const lambdaOut = isInnerSphere ? 9.5 : 14.0;
  const lambdaTotal = Math.max(1.5, lambdaIn + lambdaOut);
  // Delta G0 is a state function: identical reactants and products have the same Delta G0 on both routes
  const deltaG0 = -4.0;

  // Classic Marcus activation barrier: (lambda + Delta G0)^2 / (4 * lambda)
  const deltaGStar = Math.pow(lambdaTotal + deltaG0, 2) / (4 * lambdaTotal);
  const crossingQ = (lambdaTotal + deltaG0) / (2 * lambdaTotal);

  // Compare to zero-stretch reference (RT ≈ 0.592 kcal/mol at 298 K)
  const refBarrier = Math.pow(lambdaOut + deltaG0, 2) / (4 * lambdaOut);
  const relativeRateFactor = Math.exp(-(deltaGStar - refBarrier) / 0.592);

  return {
    isInnerSphere,
    deltaR,
    lambdaIn,
    lambdaOut,
    lambdaTotal,
    deltaG0,
    deltaGStar,
    relativeRateFactor,
    crossingQ,
  };
}

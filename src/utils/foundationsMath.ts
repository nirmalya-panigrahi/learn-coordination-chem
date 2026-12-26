import {clamp} from '@/src/utils/chemistryMath';

/* -------------------------------------------------------------------------- */
/* 1. IUPAC Nomenclature Dataset & Normalizer                                 */
/* -------------------------------------------------------------------------- */

export interface NomenclatureExample {
  id: string;
  formulaLatex: string;
  formulaPlain: string;
  iupacName: string;
  acceptedAliases: string[];
  oxidationState: string;
  isAnionic: boolean;
  ligandTokens: Array<{label: string; type: 'anionic' | 'neutral' | 'chelate' | 'bridging'; ruleNote: string}>;
  trapNote: string;
}

export const NOMENCLATURE_EXAMPLES: NomenclatureExample[] = [
  {
    id: 'co_nh3_4_cl2',
    formulaLatex: '[\\mathrm{Co(NH_3)_4Cl_2}]\\mathrm{Cl}',
    formulaPlain: '[Co(NH3)4Cl2]Cl',
    iupacName: 'tetraamminedichloridocobalt(III) chloride',
    acceptedAliases: ['tetraamminedichlorocobalt(iii) chloride'],
    oxidationState: '+3',
    isAnionic: false,
    ligandTokens: [
      {label: 'tetraammine', type: 'neutral', ruleNote: 'Sorted under "a" (ammine), ignoring "tetra-". Spelled with double "m".'},
      {label: 'dichlorido', type: 'anionic', ruleNote: 'Sorted under "c" (chlorido), ignoring "di-". IUPAC 2005 uses "-ido".'},
      {label: 'cobalt(III)', type: 'neutral', ruleNote: 'Cationic complex keeps English metal name + Roman numeral oxidation state.'},
      {label: 'chloride', type: 'anionic', ruleNote: 'Counter-anion separated by a space, never given a multiplicative prefix.'},
    ],
    trapNote: 'Alphabetize by the ligand stem (ammine vs. chlorido), never by Greek prefixes (tetra- vs. di-).',
  },
  {
    id: 'k3_fe_cn_6',
    formulaLatex: '\\mathrm{K_3[Fe(CN)_6]}',
    formulaPlain: 'K3[Fe(CN)6]',
    iupacName: 'potassium hexacyanidoferrate(III)',
    acceptedAliases: ['potassium hexacyanoferrate(iii)'],
    oxidationState: '+3',
    isAnionic: true,
    ligandTokens: [
      {label: 'potassium', type: 'neutral', ruleNote: 'Counter-cation comes first with no "tri-" prefix.'},
      {label: 'hexacyanido', type: 'anionic', ruleNote: 'Six CN⁻ ligands; ionic name is "cyanido" (legacy "cyano" still seen).'},
      {label: 'ferrate(III)', type: 'anionic', ruleNote: 'Anionic complex uses Latin root + "-ate" (iron → ferrate).'},
    ],
    trapNote: 'Use Latin stems for anionic complexes: ferrate (Fe), cuprate (Cu), argentate (Ag), plumbate (Pb), stannate (Sn), aurate (Au).',
  },
  {
    id: 'co_en_2_cl2',
    formulaLatex: '[\\mathrm{Co(en)_2Cl_2}]^+',
    formulaPlain: '[Co(en)2Cl2]+',
    iupacName: 'dichloridobis(ethane-1,2-diamine)cobalt(III) ion',
    acceptedAliases: [
      'dichlorobis(ethylenediamine)cobalt(iii) ion',
      'dichloridobis(ethylenediamine)cobalt(iii) ion',
      'dichloridobis(ethane-1,2-diamine)cobalt(iii)',
      'dichlorobis(ethylenediamine)cobalt(iii)',
    ],
    oxidationState: '+3',
    isAnionic: false,
    ligandTokens: [
      {label: 'dichlorido', type: 'anionic', ruleNote: '"c" (chlorido) comes before "e" (ethane-1,2-diamine).'},
      {label: 'bis(ethane-1,2-diamine)', type: 'chelate', ruleNote: 'Use bis/tris/tetrakis because "ethane-1,2-diamine" already contains "di-".'},
      {label: 'cobalt(III) ion', type: 'neutral', ruleNote: 'Append "ion" when writing the name of a charged complex ion alone.'},
    ],
    trapNote: 'Whenever a ligand name already contains a numerical prefix (like di-, tri-, tetra-), wrap it in parentheses with bis-, tris-, or tetrakis-.',
  },
  {
    id: 'pt_nh3_2_cl2',
    formulaLatex: '\\mathit{cis}\\text{-}[\\mathrm{PtCl_2(NH_3)_2}]',
    formulaPlain: 'cis-[PtCl2(NH3)2]',
    iupacName: 'cis-diamminedichloridoplatinum(II)',
    acceptedAliases: ['cis-diamminedichloroplatinum(ii)'],
    oxidationState: '+2',
    isAnionic: false,
    ligandTokens: [
      {label: 'cis-', type: 'neutral', ruleNote: 'Geometric descriptor placed in front in italics, separated by a hyphen.'},
      {label: 'diammine', type: 'neutral', ruleNote: 'Sorted under "a" before "c".'},
      {label: 'dichlorido', type: 'anionic', ruleNote: 'Neutral complex overall: 2(0) + 2(−1) + Pt = 0 → Pt(II).'},
      {label: 'platinum(II)', type: 'neutral', ruleNote: 'Neutral coordination spheres keep the plain metal name.'},
    ],
    trapNote: 'Do not confuse "ammine" (NH₃ ligand, two m\'s) with "amine" (organic R–NH₂, one m).',
  },
  {
    id: 'fe_h2o_5_scn',
    formulaLatex: '[\\mathrm{Fe(H_2O)_5(NCS)}]^{2+}',
    formulaPlain: '[Fe(H2O)5(NCS)]2+',
    iupacName: 'pentaaqua(thiocyanato-κN)iron(III) ion',
    acceptedAliases: [
      'pentaaquathiocyanato-κn-iron(iii) ion',
      'pentaaquaisothiocyanatoiron(iii) ion',
      'pentaaqua(thiocyanato-kn)iron(iii) ion',
    ],
    oxidationState: '+3',
    isAnionic: false,
    ligandTokens: [
      {label: 'pentaaqua', type: 'neutral', ruleNote: 'Sorted under "a" (aqua), before "t" (thiocyanato).'},
      {label: '(thiocyanato-κN)', type: 'anionic', ruleNote: 'Kappa notation (κN) explicitly specifies N-bound linkage isomer.'},
      {label: 'iron(III) ion', type: 'neutral', ruleNote: 'Fe³⁺ is cationic (+2 overall with one −1 NCS⁻ ligand).'},
    ],
    trapNote: 'Modern IUPAC prefers κN / κS over legacy "iso-" prefixes to identify which donor atom of an ambidentate ligand binds.',
  },
  {
    id: 'na2_fe_edta_like',
    formulaLatex: '\\mathrm{Na[Fe(edta)]}',
    formulaPlain: 'Na[Fe(edta)]',
    iupacName: 'sodium (2,2′,2″,2‴-(ethane-1,2-diyldinitrilo)tetraacetato)ferrate(III)',
    acceptedAliases: [
      'sodium (ethylenediaminetetraacetato)ferrate(iii)',
      'sodium edtaferrate(iii)',
      'sodium (edta)ferrate(iii)',
    ],
    oxidationState: '+3',
    isAnionic: true,
    ligandTokens: [
      {label: 'sodium', type: 'neutral', ruleNote: 'Counter-cation named first.'},
      {label: '(edta) / tetraacetato', type: 'chelate', ruleNote: 'EDTA⁴⁻ carries a −4 charge and wraps the metal as a κ⁶ hexadentate ligand.'},
      {label: 'ferrate(III)', type: 'anionic', ruleNote: 'Charge balance: Na⁺ (+1) + [Fe(edta)]⁻ (−1); Fe = −1 − (−4) = +3.'},
    ],
    trapNote: 'Be careful with EDTA charge: the fully deprotonated ligand is Y⁴⁻, not neutral!',
  },
];

export function normalizeChemName(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/['’′]/g, '′')
    .replace(/κ/g, 'κ');
}

export function checkNomenclatureAnswer(example: NomenclatureExample, input: string): boolean {
  const norm = normalizeChemName(input);
  if (!norm) return false;
  if (norm === normalizeChemName(example.iupacName)) return true;
  return example.acceptedAliases.some((a) => normalizeChemName(a) === norm);
}

/* -------------------------------------------------------------------------- */
/* 2. Stereoisomer Counting & Optical Activity Catalog                        */
/* -------------------------------------------------------------------------- */

export interface IsomerFamily {
  id: string;
  formula: string;
  formulaLatex: string;
  geometry: 'Octahedral (Oₕ)' | 'Square-Planar (D₄ₕ)' | 'Tetrahedral (T_d)';
  geometricCount: number;
  enantiomerPairs: number;
  totalStereoisomers: number;
  isomers: Array<{
    name: string;
    pointGroup: string;
    chiral: boolean;
    symmetryNote: string;
  }>;
  olympiadTrap: string;
}

export const ISOMER_FAMILIES: IsomerFamily[] = [
  {
    id: 'oh_ma4b2',
    formula: 'MA₄B₂',
    formulaLatex: '\\mathrm{MA_4B_2}',
    geometry: 'Octahedral (Oₕ)',
    geometricCount: 2,
    enantiomerPairs: 0,
    totalStereoisomers: 2,
    isomers: [
      {name: 'cis-MA₄B₂', pointGroup: 'C₂v', chiral: false, symmetryNote: 'Has mirror planes (σ_v) bisecting the B–M–B angle → achiral.'},
      {name: 'trans-MA₄B₂', pointGroup: 'D₄h', chiral: false, symmetryNote: 'Has inversion center (i) and σ_h plane → achiral.'},
    ],
    olympiadTrap: 'Neither cis nor trans MA₄B₂ is optically active because both possess mirror planes.',
  },
  {
    id: 'oh_ma3b3',
    formula: 'MA₃B₃',
    formulaLatex: '\\mathrm{MA_3B_3}',
    geometry: 'Octahedral (Oₕ)',
    geometricCount: 2,
    enantiomerPairs: 0,
    totalStereoisomers: 2,
    isomers: [
      {name: 'fac-MA₃B₃', pointGroup: 'C₃v', chiral: false, symmetryNote: 'Three identical ligands on one octahedral face; 3 mirror planes → achiral.'},
      {name: 'mer-MA₃B₃', pointGroup: 'C₂v', chiral: false, symmetryNote: 'Three identical ligands along a meridian (T-shape); 2 mirror planes → achiral.'},
    ],
    olympiadTrap: 'Count only fac/mer: there is NO cis/trans or optical activity for MA₃B₃ with monodentate ligands.',
  },
  {
    id: 'oh_maa3',
    formula: 'M(AA)₃',
    formulaLatex: '\\mathrm{M(AA)_3}',
    geometry: 'Octahedral (Oₕ)',
    geometricCount: 1,
    enantiomerPairs: 1,
    totalStereoisomers: 2,
    isomers: [
      {name: 'Δ / Λ propeller pair', pointGroup: 'D₃', chiral: true, symmetryNote: 'No σ, i, or S_n axes exist (only C₃ and 3 C₂) → chiral pair!' },
    ],
    olympiadTrap: 'A classic example is [Co(en)₃]³⁺: it has rotational symmetry (D₃) yet IS chiral because symmetry without S_n allows chirality.',
  },
  {
    id: 'oh_maa2b2',
    formula: 'M(AA)₂B₂',
    formulaLatex: '\\mathrm{M(AA)_2B_2}',
    geometry: 'Octahedral (Oₕ)',
    geometricCount: 2,
    enantiomerPairs: 1,
    totalStereoisomers: 3,
    isomers: [
      {name: 'cis-M(AA)₂B₂ (Δ & Λ)', pointGroup: 'C₂', chiral: true, symmetryNote: 'No mirror plane or inversion center → optically active pair (2 isomers).' },
      {name: 'trans-M(AA)₂B₂', pointGroup: 'D₂h', chiral: false, symmetryNote: 'Inversion center i + 3 mirror planes → optically inactive (meso-like achiral).' },
    ],
    olympiadTrap: 'Always remember: cis-[Co(en)₂Cl₂]⁺ is chiral (2 enantiomers), trans is achiral → 3 total stereoisomers.',
  },
  {
    id: 'oh_mab3',
    formula: 'M(AB)₃',
    formulaLatex: '\\mathrm{M(AB)_3}',
    geometry: 'Octahedral (Oₕ)',
    geometricCount: 2,
    enantiomerPairs: 2,
    totalStereoisomers: 4,
    isomers: [
      {name: 'fac-M(AB)₃ (Δ & Λ)', pointGroup: 'C₃', chiral: true, symmetryNote: 'Unsymmetrical bidentate (e.g. glycinate) destroys mirror planes → 2 enantiomers.'},
      {name: 'mer-M(AB)₃ (Δ & Λ)', pointGroup: 'C₁', chiral: true, symmetryNote: 'Zero symmetry elements beyond identity → 2 enantiomers.'},
    ],
    olympiadTrap: 'Contrast MA₃B₃ (2 total, achiral) with M(AB)₃ like [Co(gly)₃] (4 total, ALL chiral!).',
  },
  {
    id: 'oh_ma2b2c2',
    formula: 'MA₂B₂C₂',
    formulaLatex: '\\mathrm{MA_2B_2C_2}',
    geometry: 'Octahedral (Oₕ)',
    geometricCount: 5,
    enantiomerPairs: 1,
    totalStereoisomers: 6,
    isomers: [
      {name: 'all-cis (Δ & Λ)', pointGroup: 'C₁', chiral: true, symmetryNote: 'All three pairs A, B, C are cis → NO mirror plane → chiral pair!' },
      {name: 'A-trans, B-cis, C-cis', pointGroup: 'C₂v', chiral: false, symmetryNote: 'Mirror plane through B/C equatorial plane.'},
      {name: 'B-trans, A-cis, C-cis', pointGroup: 'C₂v', chiral: false, symmetryNote: 'Mirror plane through A/C equatorial plane.'},
      {name: 'C-trans, A-cis, B-cis', pointGroup: 'C₂v', chiral: false, symmetryNote: 'Mirror plane through A/B equatorial plane.'},
      {name: 'all-trans (A, B, C trans)', pointGroup: 'D₂h', chiral: false, symmetryNote: 'Inversion center i + 3 mirror planes.'},
    ],
    olympiadTrap: 'Frequently tested on Olympiads: MA₂B₂C₂ has 5 geometric isomers and 6 total stereoisomers (only the all-cis isomer is chiral).',
  },
  {
    id: 'sq_mabcd',
    formula: 'MABCD (sq. pl.)',
    formulaLatex: '\\mathrm{MABCD}\\; (D_{4h})',
    geometry: 'Square-Planar (D₄ₕ)',
    geometricCount: 3,
    enantiomerPairs: 0,
    totalStereoisomers: 3,
    isomers: [
      {name: 'A trans to B', pointGroup: 'C_s', chiral: false, symmetryNote: 'Molecular plane itself is a mirror plane (σ_h) → achiral.'},
      {name: 'A trans to C', pointGroup: 'C_s', chiral: false, symmetryNote: 'Molecular plane itself is a mirror plane (σ_h) → achiral.'},
      {name: 'A trans to D', pointGroup: 'C_s', chiral: false, symmetryNote: 'Molecular plane itself is a mirror plane (σ_h) → achiral.'},
    ],
    olympiadTrap: 'Every flat square-planar complex with simple monodentate ligands has the molecular plane as σ_h, so it is achiral.',
  },
  {
    id: 'td_mabcd',
    formula: 'MABCD (tetra.)',
    formulaLatex: '\\mathrm{MABCD}\\; (T_d)',
    geometry: 'Tetrahedral (T_d)',
    geometricCount: 1,
    enantiomerPairs: 1,
    totalStereoisomers: 2,
    isomers: [
      {name: 'R / S enantiomer pair', pointGroup: 'C₁', chiral: true, symmetryNote: 'Four distinct groups at tetrahedral vertices → classic stereocenter.'},
    ],
    olympiadTrap: 'Remember the geometric test: a molecule is chiral if and only if it lacks ALL improper rotation axes (S_n, which includes σ = S₁ and i = S₂).',
  },
];

/* -------------------------------------------------------------------------- */
/* 3. 18-Electron Rule Calculator (Neutral & Ionic Methods)                   */
/* -------------------------------------------------------------------------- */

export interface ElectronRulePreset {
  id: string;
  name: string;
  formulaLatex: string;
  metal: string;
  groupNumber: number; // valence electrons of neutral metal atom
  metalCount: number;
  overallCharge: number;
  oxidationState: number; // used in ionic counting
  mmBonds: number;
  ligands: Array<{
    name: string;
    count: number;
    neutralE: number; // electrons donated per ligand in covalent (neutral) model
    ionicE: number; // electrons donated per ligand in ionic model
    charge: number;
  }>;
  note: string;
}

export const ELECTRON_RULE_PRESETS: ElectronRulePreset[] = [
  {
    id: 'cr_co6',
    name: 'Cr(CO)₆',
    formulaLatex: '\\mathrm{Cr(CO)_6}',
    metal: 'Cr',
    groupNumber: 6,
    metalCount: 1,
    overallCharge: 0,
    oxidationState: 0,
    mmBonds: 0,
    ligands: [{name: 'CO (terminal)', count: 6, neutralE: 2, ionicE: 2, charge: 0}],
    note: 'Classic 18e⁻ octahedral carbonyl: stable, diamagnetic, colorless solid.',
  },
  {
    id: 'fe_cp2',
    name: 'Ferrocene Fe(η⁵-Cp)₂',
    formulaLatex: '\\mathrm{Fe(\\eta^5\\text{-}C_5H_5)_2}',
    metal: 'Fe',
    groupNumber: 8,
    metalCount: 1,
    overallCharge: 0,
    oxidationState: 2,
    mmBonds: 0,
    ligands: [{name: 'η⁵-Cp', count: 2, neutralE: 5, ionicE: 6, charge: -1}],
    note: 'Both covalent (8 + 2×5) and ionic (6 + 2×6) methods give exactly 18e⁻!',
  },
  {
    id: 'v_co6',
    name: 'V(CO)₆ (17e⁻)',
    formulaLatex: '\\mathrm{V(CO)_6}',
    metal: 'V',
    groupNumber: 5,
    metalCount: 1,
    overallCharge: 0,
    oxidationState: 0,
    mmBonds: 0,
    ligands: [{name: 'CO (terminal)', count: 6, neutralE: 2, ionicE: 2, charge: 0}],
    note: 'Famous 17e⁻ paramagnetic exception: steric crowding prevents dimerization, easily reduced to 18e⁻ [V(CO)₆]⁻.',
  },
  {
    id: 'pt_cl4',
    name: '[PtCl₄]²⁻ (16e⁻)',
    formulaLatex: '[\\mathrm{PtCl_4}]^{2-}',
    metal: 'Pt',
    groupNumber: 10,
    metalCount: 1,
    overallCharge: -2,
    oxidationState: 2,
    mmBonds: 0,
    ligands: [{name: 'Cl⁻', count: 4, neutralE: 1, ionicE: 2, charge: -1}],
    note: 'Classic 16e⁻ square-planar d⁸ exception: high-lying d(x²−y²) stays empty, favoring associative substitution.',
  },
  {
    id: 'mn2_co10',
    name: 'Mn₂(CO)₁₀',
    formulaLatex: '\\mathrm{Mn_2(CO)_{10}}',
    metal: 'Mn',
    groupNumber: 7,
    metalCount: 2,
    overallCharge: 0,
    oxidationState: 0,
    mmBonds: 1,
    ligands: [{name: 'CO (terminal)', count: 10, neutralE: 2, ionicE: 2, charge: 0}],
    note: 'Total e⁻ without M–M bond is 34 for 2 metals → (36 − 34)/2 = 1 Mn–Mn single bond (18e⁻ per Mn).',
  },
  {
    id: 'fe2_co9',
    name: 'Fe₂(CO)₉',
    formulaLatex: '\\mathrm{Fe_2(CO)_9}',
    metal: 'Fe',
    groupNumber: 8,
    metalCount: 2,
    overallCharge: 0,
    oxidationState: 0,
    mmBonds: 1,
    ligands: [
      {name: 'CO (terminal)', count: 6, neutralE: 2, ionicE: 2, charge: 0},
      {name: 'μ₂-CO (bridging)', count: 3, neutralE: 2, ionicE: 2, charge: 0},
    ],
    note: 'Each bridging μ₂-CO donates 1e⁻ to EACH iron (2e⁻ total across the bridge). (36 − 34)/2 = 1 Fe–Fe bond.',
  },
  {
    id: 'os3_co12',
    name: 'Os₃(CO)₁₂',
    formulaLatex: '\\mathrm{Os_3(CO)_{12}}',
    metal: 'Os',
    groupNumber: 8,
    metalCount: 3,
    overallCharge: 0,
    oxidationState: 0,
    mmBonds: 3,
    ligands: [{name: 'CO (terminal)', count: 12, neutralE: 2, ionicE: 2, charge: 0}],
    note: 'Triangle cluster: total valence e⁻ = 48. M–M bonds = (18×3 − 48)/2 = 3 Os–Os bonds.',
  },
];

export interface ElectronCountBreakdown {
  neutralMetalE: number;
  neutralLigandE: number;
  neutralChargeAdjust: number;
  neutralTotal: number;
  ionicMetalD: number;
  ionicLigandE: number;
  ionicTotal: number;
  totalWithMM: number;
  perMetalE: number;
  predictedMMBonds: number;
}

export function computeElectronCount(preset: ElectronRulePreset): ElectronCountBreakdown {
  const neutralMetalE = preset.groupNumber * preset.metalCount;
  const neutralLigandE = preset.ligands.reduce((s, l) => s + l.count * l.neutralE, 0);
  const neutralChargeAdjust = -preset.overallCharge;
  const neutralTotal = neutralMetalE + neutralLigandE + neutralChargeAdjust;

  const ionicMetalD = (preset.groupNumber - preset.oxidationState) * preset.metalCount;
  const ionicLigandE = preset.ligands.reduce((s, l) => s + l.count * l.ionicE, 0);
  const ionicTotal = ionicMetalD + ionicLigandE;

  const predictedMMBonds = preset.metalCount > 1 ? Math.max(0, (18 * preset.metalCount - neutralTotal) / 2) : 0;
  const totalWithMM = neutralTotal + 2 * preset.mmBonds;
  const perMetalE = totalWithMM / preset.metalCount;

  return {
    neutralMetalE,
    neutralLigandE,
    neutralChargeAdjust,
    neutralTotal,
    ionicMetalD,
    ionicLigandE,
    ionicTotal,
    totalWithMM,
    perMetalE,
    predictedMMBonds,
  };
}

/* -------------------------------------------------------------------------- */
/* 4. Octahedral MO Diagram (sigma & pi interactions)                         */
/* -------------------------------------------------------------------------- */

export interface OctahedralMOState {
  piParam: number; // -1 = strong pi-donor (F-, Cl-), 0 = sigma-only (NH3), +1 = strong pi-acceptor (CO, CN-)
  regime: string;
  ligandExample: string;
  t2gEnergy: number;
  egStarEnergy: number;
  deltaO: number; // egStar - t2g
  ligandPiEnergy: number;
  metalBondingE: number;
  explanation: string;
}

export function computeOctahedralMO(piParamRaw: number): OctahedralMOState {
  const piParam = clamp(piParamRaw, -1, 1);
  // Base sigma-only levels (arbitrary eV-like diagram units)
  const egStarEnergy = 1.65;
  // pi-donor (piParam < 0): filled ligand pi sits below t2g -> pushes t2g UP (smaller Delta_o)
  // pi-acceptor (piParam > 0): empty ligand pi* sits above t2g -> pushes t2g DOWN (larger Delta_o)
  const t2gShift = -0.85 * piParam;
  const t2gEnergy = Number((0.0 + t2gShift).toFixed(2));
  const deltaO = Number((egStarEnergy - t2gEnergy).toFixed(2));
  const ligandPiEnergy = piParam >= 0 ? 2.45 - 0.55 * piParam : -1.55 - 0.45 * piParam;

  let regime = 'Pure σ-Donor Field';
  let ligandExample = 'NH₃, en, H₂O (weak π)';
  let explanation = 'With no significant π overlap, the metal t₂g orbitals stay strictly non-bonding. Δ_o is set solely by σ-antibonding repulsion in e_g*.';

  if (piParam <= -0.35) {
    regime = 'π-Donor Field (Weak-Field Limit)';
    ligandExample = 'I⁻, Br⁻, Cl⁻, F⁻, O²⁻';
    explanation = 'Filled ligand p(π) orbitals lie below metal t₂g and mix antibondingly with them, pushing t₂g* UP and shrinking Δ_o.';
  } else if (piParam >= 0.35) {
    regime = 'π-Acceptor Field (Strong-Field Limit)';
    ligandExample = 'CO, CN⁻, NO⁺, bipy';
    explanation = 'Empty ligand π* orbitals lie above metal t₂g and stabilize them into a bonding combination, pulling t₂g DOWN and dramatically enlarging Δ_o.';
  }

  return {
    piParam,
    regime,
    ligandExample,
    t2gEnergy,
    egStarEnergy,
    deltaO,
    ligandPiEnergy: Number(ligandPiEnergy.toFixed(2)),
    metalBondingE: -2.6,
    explanation,
  };
}

/* -------------------------------------------------------------------------- */
/* 5. Stepwise Stability Constants & Speciation Curves                        */
/* -------------------------------------------------------------------------- */

export interface StabilitySystemSpec {
  id: string;
  label: string;
  metalLatex: string;
  ligandLabel: string;
  logKs: number[];
  note: string;
}

export const STABILITY_SYSTEMS: StabilitySystemSpec[] = [
  {
    id: 'ni_nh3',
    label: 'Ni²⁺ / NH₃ (6 steps)',
    metalLatex: '\\mathrm{Ni^{2+}}',
    ligandLabel: 'NH₃',
    logKs: [2.8, 2.2, 1.7, 1.2, 0.7, 0.0],
    note: 'Smooth statistical decrease across all six steps (no Jahn–Teller distortion for d⁸ Ni²⁺).',
  },
  {
    id: 'ni_en',
    label: 'Ni²⁺ / en (3 steps)',
    metalLatex: '\\mathrm{Ni^{2+}}',
    ligandLabel: 'en',
    logKs: [7.5, 6.3, 4.3],
    note: 'Chelate effect lifts log β₃ to 18.1 vs. log β₆ = 8.6 for monodentate NH₃ (same 6 N donors!).',
  },
  {
    id: 'cu_en',
    label: 'Cu²⁺ / en (JT collapse)',
    metalLatex: '\\mathrm{Cu^{2+}}',
    ligandLabel: 'en',
    logKs: [10.6, 9.1, -1.0],
    note: 'Classic Olympiad trap! Adding the 3rd en must span the elongated axial bond of d⁹ Cu²⁺, crashing log K₃ to −1.0.',
  },
  {
    id: 'cu_nh3',
    label: 'Cu²⁺ / NH₃ (4 eq. steps)',
    metalLatex: '\\mathrm{Cu^{2+}}',
    ligandLabel: 'NH₃',
    logKs: [4.1, 3.5, 2.9, 2.1],
    note: 'Four equatorial NH₃ bind strongly before axial Jahn–Teller weakening suppresses K₅ and K₆.',
  },
];

export interface SpeciationPoint {
  pL: number;
  alphas: number[]; // alpha_0 .. alpha_N summing strictly to 1
}

/**
 * Computes cumulative log10(beta_n) from stepwise log10(K_i) values.
 */
export function cumulativeLogBeta(logKs: number[]): number[] {
  const betas = [0]; // log10(beta_0) = 0
  let running = 0;
  for (const k of logKs) {
    running += Number.isFinite(k) ? k : 0;
    betas.push(Number(running.toFixed(2)));
  }
  return betas;
}

/**
 * Numerically stable log-sum-exp calculation of speciation fractions alpha_n(pL).
 * Uses log10(beta_n * [L]^n) = log10(beta_n) - n * pL.
 */
export function computeSpeciationAtPL(logKs: number[], pLRaw: number): number[] {
  const pL = clamp(pLRaw, -2, 16);
  const logBetas = cumulativeLogBeta(logKs);
  const exponents = logBetas.map((lb, n) => lb - n * pL);
  const maxExp = Math.max(...exponents);
  const weights = exponents.map((e) => Math.pow(10, e - maxExp));
  const denom = weights.reduce((a, b) => a + b, 0);
  if (!Number.isFinite(denom) || denom <= 0) {
    return logBetas.map((_, i) => (i === 0 ? 1 : 0));
  }
  return weights.map((w) => w / denom);
}

/**
 * Purely statistical ratio K_n / K_{n+1} for stepwise replacement in an octahedron.
 */
export function octahedralStatisticalRatio(nStep: number): number {
  const n = Math.floor(clamp(nStep, 1, 5));
  const statKn = (7 - n) / n;
  const statKn1 = (6 - n) / (n + 1);
  return statKn / statKn1;
}

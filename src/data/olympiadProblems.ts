export type ProblemCategory = 'Spectra' | 'Magnetism' | 'Equilibria' | '18e⁻ & Structure' | 'Kinetics';

export interface OlympiadProblem {
  id: string;
  code: string;
  title: string;
  category: ProblemCategory;
  difficulty: 'Intermediate' | 'Olympiad';
  prompt: string;
  questionLabel: string;
  answerValue: number;
  unit: string;
  tolerance: number; // absolute tolerance accepted
  hint: string;
  steps: Array<{label: string; math?: string; note: string}>;
  sourceTag: string;
}

export const OLYMPIAD_PROBLEMS: OlympiadProblem[] = [
  {
    id: 'ni_h2o_6_racah',
    code: 'OP-01',
    title: 'Extracting Racah B from [Ni(H₂O)₆]²⁺',
    category: 'Spectra',
    difficulty: 'Olympiad',
    prompt:
      'The UV–Vis spectrum of $[\\mathrm{Ni(H_2O)_6}]^{2+}$ ($d^8$, $O_h$) shows three spin-allowed bands at $\\nu_1 = 8500\\;\\mathrm{cm^{-1}}$, $\\nu_2 = 13800\\;\\mathrm{cm^{-1}}$, and $\\nu_3 = 25300\\;\\mathrm{cm^{-1}}$. Using the exact $d^8$ sum rule $\\nu_2 + \\nu_3 = 15B + 3\\Delta_o$, calculate the complex Racah parameter $B$ (in $\\mathrm{cm^{-1}}$).',
    questionLabel: 'Racah parameter B',
    answerValue: 907,
    unit: 'cm⁻¹',
    tolerance: 8,
    hint: 'For octahedral d⁸, the lowest spin-allowed band directly equals Δ₀ (ν₁ = Δ₀ = 8500 cm⁻¹).',
    steps: [
      {
        label: 'Identify Δ₀ from ν₁',
        math: '\\Delta_o = \\nu_1 = E(^3T_{2g}) - E(^3A_{2g}) = 8500\\;\\mathrm{cm^{-1}}',
        note: 'In octahedral d⁸, the first spin-allowed transition gives Δ₀ directly with zero repulsion curvature.',
      },
      {
        label: 'Apply the exact ³T₁g trace sum rule',
        math: '\\nu_2 + \\nu_3 = 15B + 3\\Delta_o',
        note: 'Summing the two eigenvalues of the ³T₁g secular determinant cancels the square root exactly.',
      },
      {
        label: 'Solve for B (and verify β)',
        math: '15B = (13800 + 25300) - 3(8500) = 39100 - 25500 = 13600 \\implies B \\approx 907\\;\\mathrm{cm^{-1}}',
        note: 'Dividing by free-ion B = 1041 cm⁻¹ gives nephelauxetic ratio β = 907 / 1041 ≈ 0.87 (ionic H₂O ligands).',
      },
    ],
    sourceTag: 'Tanabe–Sugano & Racah Sum Rule',
  },
  {
    id: 'co_spin_only_unpaired',
    code: 'OP-02',
    title: 'LFSE of High-Spin vs. Low-Spin [Fe(H₂O)₆]²⁺ & [Fe(CN)₆]⁴⁻',
    category: 'Spectra',
    difficulty: 'Intermediate',
    prompt:
      'For $[\\mathrm{Fe(CN)_6}]^{4-}$ (low-spin $d^6$, $\\Delta_o = 32800\\;\\mathrm{cm^{-1}}$, $\\Pi_{\\mathrm{eff}} = 17600\\;\\mathrm{cm^{-1}}$), calculate the **net stabilization energy advantage** of low-spin over high-spin: $E_{\\mathrm{HS}} - E_{\\mathrm{LS}}$ in $\\mathrm{kJ\\,mol^{-1}}$. (Use $1\\;\\mathrm{cm^{-1}} = 0.01196\\;\\mathrm{kJ\\,mol^{-1}}$.)',
    questionLabel: 'Energy advantage (HS − LS)',
    answerValue: 364,
    unit: 'kJ/mol',
    tolerance: 5,
    hint: 'Going from HS (t₂g⁴ e_g²) to LS (t₂g⁶ e_g⁰) gains 2 Δ₀ in LFSE and costs 2 pairing energies Π_eff.',
    steps: [
      {
        label: 'Count Δ(LFSE) and extra electron pairs',
        math: '\\text{HS: } t_{2g}^4 e_g^2\\;(-0.4\\Delta_o,\\;1\\text{ pair}), \\qquad \\text{LS: } t_{2g}^6 e_g^0\\;(-2.4\\Delta_o,\\;3\\text{ pairs})',
        note: 'Switching to low-spin saves 2.0 Δ₀ while introducing 2 additional spin pairs.',
      },
      {
        label: 'Compute net gap in wavenumbers',
        math: 'E_{\\mathrm{HS}} - E_{\\mathrm{LS}} = 2(\\Delta_o - \\Pi_{\\mathrm{eff}}) = 2(32800 - 17600) = 30400\\;\\mathrm{cm^{-1}}',
        note: 'Because Δ₀ ≫ Π_eff, the low-spin diamagnetic state wins decisively.',
      },
      {
        label: 'Convert cm⁻¹ to kJ/mol',
        math: '30400 \\times 0.01196 \\approx 363.6\\;\\mathrm{kJ\\,mol^{-1}}',
        note: 'Use the standard conversion factor N_A h c = 11.9627 J mol⁻¹ per cm⁻¹.',
      },
    ],
    sourceTag: 'CFSE & Pairing Energy',
  },
  {
    id: 'cu_acetate_bleaney_bowers',
    code: 'OP-03',
    title: 'Extracting Exchange Coupling J from Copper(II) Acetate',
    category: 'Magnetism',
    difficulty: 'Olympiad',
    prompt:
      'A binuclear $\\mathrm{Cu(II)}$ acetate paddlewheel ($S_1 = S_2 = \\tfrac{1}{2}$, $g = 2.08$) exhibits a room-temperature ($T = 300\\;\\mathrm{K}$) molar susceptibility product $\\chi_M T = 0.50\\;\\mathrm{cm^3\\,K\\,mol^{-1}}$ **per dimer**. Using the Bleaney–Bowers equation with $\\hat{\\mathcal{H}} = -2J\\,\\mathbf{S}_1\\cdot\\mathbf{S}_2$, solve for $J$ (include the minus sign, in $\\mathrm{cm^{-1}}$).',
    questionLabel: 'Exchange constant J',
    answerValue: -131,
    unit: 'cm⁻¹',
    tolerance: 6,
    hint: 'Compute prefactor 0.7503 × g² ≈ 3.246, then isolate exp(−2J / k_B T) with k_B = 0.69503 cm⁻¹ K⁻¹.',
    steps: [
      {
        label: 'Evaluate the Bleaney–Bowers numerator',
        math: '\\frac{2N_A g^2 \\mu_B^2}{k_B} = 0.7503 \\times (2.08)^2 = 3.246\\;\\mathrm{cm^3\\,K\\,mol^{-1}}',
        note: 'Notice that at J = 0, dividing by (3 + 1) = 4 yields the uncoupled Curie limit 0.812 cm³ K mol⁻¹.',
      },
      {
        label: 'Solve for the Boltzmann factor',
        math: '3 + e^{-2J / k_B T} = \\frac{3.246}{0.50} = 6.492 \\implies e^{-2J / k_B T} = 3.492',
        note: 'Take the natural log: ln(3.492) = 1.250.',
      },
      {
        label: 'Convert dimensionless exponent to J',
        math: '-2J = 1.250 \\times 0.69503 \\times 300 = 260.7\\;\\mathrm{cm^{-1}} \\implies J \\approx -130.4\\;\\mathrm{cm^{-1}}',
        note: 'Negative J confirms strong antiferromagnetic coupling with a diamagnetic S = 0 ground state.',
      },
    ],
    sourceTag: 'Bleaney–Bowers Susceptibility',
  },
  {
    id: 'fe3_spin_only_check',
    code: 'OP-04',
    title: 'Magnetic Moment of Unquenched vs. Quenched Ions',
    category: 'Magnetism',
    difficulty: 'Intermediate',
    prompt:
      'A high-spin $4f^7$ $\\mathrm{Gd^{3+}}$ MRI contrast agent complex has ground term $^8S_{7/2}$. Using the Landé formula $\\mu_{\\mathrm{eff}} = g_J\\sqrt{J(J+1)}\\;\\mu_B$, calculate its theoretical effective magnetic moment at $300\\;\\mathrm{K}$ (in $\\mu_B$).',
    questionLabel: 'Effective moment μ_eff',
    answerValue: 7.94,
    unit: 'μB',
    tolerance: 0.08,
    hint: 'For an S-term (L = 0), J = S = 7/2 and the Landé factor g_J simplifies exactly to 2.',
    steps: [
      {
        label: 'Find L, S, J from 4f⁷',
        math: 'u = 7 \\implies S = \\frac{7}{2},\\quad L = 0,\\quad J = L + S = \\frac{7}{2}',
        note: 'Half-filled f-shell is spherically symmetric (L = 0).',
      },
      {
        label: 'Evaluate Landé g_J',
        math: 'g_J = 1 + \\frac{J(J+1) + S(S+1) - 0}{2J(J+1)} = 2.00',
        note: 'Whenever L = 0, the Landé formula reduces identically to the spin-only formula.',
      },
      {
        label: 'Compute μ_eff',
        math: '\\mu_{\\mathrm{eff}} = 2\\sqrt{3.5 \\times 4.5} = 2\\sqrt{15.75} = \\sqrt{63} \\approx 7.94\\;\\mu_B',
        note: 'Its huge isotropic moment and long electronic relaxation time make Gd³⁺ ideal for MRI contrast.',
      },
    ],
    sourceTag: 'Lanthanide Magnetism',
  },
  {
    id: 'edta_conditional_kf',
    code: 'OP-05',
    title: 'Conditional Formation Constant of [Ca(EDTA)]²⁻',
    category: 'Equilibria',
    difficulty: 'Intermediate',
    prompt:
      'For $\\mathrm{Ca^{2+} + Y^{4-} \\rightleftharpoons [CaY]^{2-}}$, $\\log K_f = 10.69$. At $\\mathrm{pH} = 5.0$, the fraction of uncomplexed EDTA present as fully deprotonated $\\mathrm{Y^{4-}}$ is $\\alpha_{\\mathrm{Y}^{4-}} = 3.5 \\times 10^{-7}$. Calculate $\\log_{10} K_f\'$ at $\\mathrm{pH} = 5.0$.',
    questionLabel: 'Conditional log K_f′',
    answerValue: 4.23,
    unit: 'log units',
    tolerance: 0.08,
    hint: 'Use K_f′ = α_Y⁴⁻ × K_f, so log K_f′ = log K_f + log(α_Y⁴⁻).',
    steps: [
      {
        label: 'Take base-10 log of α_Y⁴⁻',
        math: '\\log_{10}(3.5 \\times 10^{-7}) = \\log_{10}(3.5) - 7 = 0.544 - 7 = -6.456',
        note: 'Protonation suppresses free Y⁴⁻ concentration by nearly seven orders of magnitude.',
      },
      {
        label: 'Add to absolute log K_f',
        math: '\\log_{10} K_f\' = 10.69 + (-6.46) = 4.23',
        note: 'Too small for a sharp titration end-point (usually log K_f′ ≥ 8 is required, hence Ca²⁺ is titrated at pH 10!).',
      },
    ],
    sourceTag: 'EDTA Conditional Equilibria',
  },
  {
    id: 'ni_en_log_beta',
    code: 'OP-06',
    title: 'Chelate Effect ΔG° from Stepwise Constants',
    category: 'Equilibria',
    difficulty: 'Intermediate',
    prompt:
      'Given $\\log K_1 = 7.5$, $\\log K_2 = 6.3$, and $\\log K_3 = 4.3$ for $\\mathrm{Ni^{2+} + 3\\,en \\rightleftharpoons [Ni(en)_3]^{2+}}$ at $298\\;\\mathrm{K}$, calculate the standard Gibbs free energy change $\\Delta G^\\circ$ (in $\\mathrm{kJ\\,mol^{-1}}$, negative value). Use $RT\\ln 10 = 5.708\\;\\mathrm{kJ\\,mol^{-1}}$.',
    questionLabel: 'ΔG° at 298 K',
    answerValue: -103.3,
    unit: 'kJ/mol',
    tolerance: 1.5,
    hint: 'Sum the stepwise log K_i to get log β₃, then multiply by −5.708 kJ/mol.',
    steps: [
      {
        label: 'Sum stepwise logs to get log β₃',
        math: '\\log\\beta_3 = 7.5 + 6.3 + 4.3 = 18.1',
        note: 'Compare with Ni²⁺ + 6 NH₃ where log β₆ = 8.6 — the chelate effect gives almost 10¹⁰× stabilization!',
      },
      {
        label: 'Convert log β₃ to ΔG°',
        math: '\\Delta G^\\circ = -RT\\ln\\beta_3 = -5.708 \\times 18.1 \\approx -103.3\\;\\mathrm{kJ\\,mol^{-1}}',
        note: 'Notice that comparing six N-donors from 3 en vs. 6 NH₃ cancels bond enthalpy differences, spotlighting entropy.',
      },
    ],
    sourceTag: 'Stepwise Stability & Chelate Effect',
  },
  {
    id: 'ir4_co12_bonds',
    code: 'OP-07',
    title: 'Metal–Metal Bond Count in Rh₄(CO)₁₂',
    category: '18e⁻ & Structure',
    difficulty: 'Intermediate',
    prompt:
      'Determine the total number of **Rh–Rh single bonds** predicted by the 18-electron rule in the cluster $\\mathrm{Rh_4(CO)_{12}}$. (Rh is in Group 9.)',
    questionLabel: 'Number of Rh–Rh bonds',
    answerValue: 6,
    unit: 'bonds',
    tolerance: 0.1,
    hint: 'Compute TVE = 4(9) + 12(2), then apply N_M-M = (18n − TVE) / 2 with n = 4.',
    steps: [
      {
        label: 'Calculate total valence electrons (TVE)',
        math: '\\mathrm{TVE} = 4 \\times 9 + 12 \\times 2 = 36 + 24 = 60\\,e^-',
        note: 'Every CO ligand contributes 2e⁻ to the cluster regardless of whether it is terminal or bridging.',
      },
      {
        label: 'Apply cluster bond count formula',
        math: 'N_{\\mathrm{M-M}} = \\frac{18(4) - 60}{2} = \\frac{72 - 60}{2} = 6',
        note: 'Four Rh atoms connected by 6 bonds form the exact 6 edges of a regular tetrahedron!',
      },
    ],
    sourceTag: '18-Electron Rule & Clusters',
  },
  {
    id: 'marcus_cross_relation',
    code: 'OP-08',
    title: 'Marcus Reorganization Barrier ΔG‡',
    category: 'Kinetics',
    difficulty: 'Olympiad',
    prompt:
      'An outer-sphere electron-transfer reaction has total reorganization energy $\\lambda = 28.0\\;\\mathrm{kcal\\,mol^{-1}}$ and standard driving force $\\Delta G^\\circ = -4.0\\;\\mathrm{kcal\\,mol^{-1}}$. Calculate the Marcus activation free energy $\\Delta G^\\ddagger$ (in $\\mathrm{kcal\\,mol^{-1}}$).',
    questionLabel: 'Activation barrier ΔG‡',
    answerValue: 5.14,
    unit: 'kcal/mol',
    tolerance: 0.1,
    hint: 'Substitute λ = 28.0 and ΔG° = −4.0 directly into (λ + ΔG°)² / (4λ).',
    steps: [
      {
        label: 'Apply the Marcus parabola crossing formula',
        math: '\\Delta G^\\ddagger = \\frac{(\\lambda + \\Delta G^\\circ)^2}{4\\lambda}',
        note: 'Remember the sign: ΔG° = −4.0 is added directly inside the numerator parentheses.',
      },
      {
        label: 'Substitute values',
        math: '\\Delta G^\\ddagger = \\frac{(28.0 - 4.0)^2}{4(28.0)} = \\frac{576}{112} \\approx 5.14\\;\\mathrm{kcal\\,mol^{-1}}',
        note: 'Because |ΔG°| < λ, the reaction operates in the normal Marcus region (more negative ΔG° lowers ΔG‡).',
      },
    ],
    sourceTag: 'Marcus Electron Transfer',
  },
];

import {FOUNDATIONS_GUIDES, FOUNDATIONS_SHORT_LABELS} from '@/src/data/foundationsCurriculum';
import {LEMMA_GUIDES_V2, SECTION_SHORT_LABELS_V2} from '@/src/data/lemmaGuidesV2';
import type {LemmaGuide} from '@/src/types/curriculum';

export const SECTION_SHORT_LABELS: Record<string, string> = {
  sec_lft_geometry: 'Ligand Field',
  sec_spectra_racah: 'Spectra & Racah',
  sec_jt_vibronic: 'Jahn-Teller',
  sec_mech_rxn: 'Mechanisms',
  ...SECTION_SHORT_LABELS_V2,
  ...FOUNDATIONS_SHORT_LABELS,
};

const LEMMA_GUIDES_V1: Record<string, LemmaGuide> = {
  lft_cfse_crossover: {
    shortTabTitle: 'Spin Crossover',
    pageHeadline: 'High-Spin vs. Low-Spin Crossover',
    leadEquation: '\\text{LFSE}(O_h) = 0.6\\,n(e_g)\\Delta_o - 0.4\\,n(t_{2g})\\Delta_o',
    plainSummary:
      'In an octahedral ($O_h$) complex, the five $d$ orbitals split into a lower triplet ($t_{2g}$: $d_{xy}, d_{xz}, d_{yz}$) and an upper doublet ($e_g$: $d_{x^2-y^2}, d_{z^2}$) separated by $\\Delta_o$. For $d^4$ through $d^7$ ions, each additional electron faces a competition between two energy costs: promoting up to $e_g$ (paying $\\Delta_o$) or pairing inside $t_{2g}$ (paying the mean pairing energy $\\Pi_{\\mathrm{eff}}$).',
    termDictionary: [
      {symbol: '\\Delta_o', meaning: 'Octahedral ligand-field splitting gap between $t_{2g}$ and $e_g$ (in $\\mathrm{cm^{-1}}$).'},
      {symbol: '\\Pi_{\\mathrm{eff}}', meaning: 'Mean spin-pairing energy ($P_c + P_e$): Coulomb repulsion plus lost exchange stabilization from Racah $B$ and $C$.'},
      {symbol: '\\mu_{\\mathrm{so}}', meaning: 'Spin-only magnetic moment $\\sqrt{u(u+2)}\\;\\mu_B$ where $u$ is the number of unpaired electrons.'},
      {symbol: 'n(t_{2g}),\\,n(e_g)', meaning: 'Number of electrons occupying the lower triplet and upper doublet.'},
    ],
    steps: [
      {
        title: 'Why only $d^4$–$d^7$ can switch spin states',
        explanation:
          'For $d^1, d^2, d^3$, electrons enter the three degenerate $t_{2g}$ orbitals singly regardless of $\\Delta_o$. For $d^8, d^9, d^{10}$, $t_{2g}$ is already completely filled ($t_{2g}^6$), leaving only one way to arrange the remaining electrons in $e_g$. Only $d^4, d^5, d^6, d^7$ have an actual choice between maximizing spin and minimizing orbital energy.',
      },
      {
        title: 'What the pairing energy $\\Pi_{\\mathrm{eff}}$ actually represents',
        explanation:
          'Pairing two electrons in the same orbital costs two distinct terms: classical Coulomb repulsion ($\\Pi_c$, because two negative charges share one region of space) and lost quantum exchange energy ($\\Pi_e$, because parallel spins stay farther apart automatically). Written in Racah parameters, $\\Pi_{\\mathrm{eff}}$ is a linear combination of $B$ and $C$.',
        formula: 'E_{\\mathrm{total}} = \\mathrm{LFSE}(O_h) + p\\,\\Pi_{\\mathrm{eff}}',
      },
      {
        title: 'Exact crossover condition $\\Delta_o = \\Pi_{\\mathrm{eff}}$',
        explanation:
          'For $d^4$ and $d^7$, moving from high-spin to low-spin shifts **1 electron** down by $\\Delta_o$ and creates **1 extra pair** ($\\Delta p = +1$). For $d^5$ and $d^6$, it shifts **2 electrons** down by $2\\Delta_o$ and creates **2 extra pairs** ($\\Delta p = +2$). In every case, the two spin states become equal in energy right at $\\Delta_o = \\Pi_{\\mathrm{eff}}$.',
        formula: '\\Delta E_{\\mathrm{LS}-\\mathrm{HS}} = \\Delta p\\,(\\Pi_{\\mathrm{eff}} - \\Delta_o)',
      },
      {
        title: 'Why real crossover complexes respond to temperature',
        explanation:
          'Right near $\\Delta_o \\approx \\Pi_{\\mathrm{eff}}$, thermal energy ($k_B T \\approx 207\\;\\mathrm{cm^{-1}}$ at $298\\;\\mathrm{K}$) competes against the enthalpy gap. Crucially, the high-spin state carries **higher electronic degeneracy** ($g_{\\mathrm{HS}}/g_{\\mathrm{LS}} = 15$ for $d^6$) and **higher vibrational entropy** (longer, softer $\\mathrm{M{-}L}$ bonds), so $\\Delta G(T) = \\Delta H - T\\Delta S$ shifts toward high-spin as temperature increases.',
        formula: 'f_{\\mathrm{HS}}(T) = \\frac{1}{1 + \\exp\\!\\left(\\dfrac{\\Delta H - T\\Delta S_{\\mathrm{tot}}}{k_B T}\\right)}, \\quad \\Delta S_{\\mathrm{tot}} = R\\ln\\!\\frac{g_{\\mathrm{HS}}}{g_{\\mathrm{LS}}} + \\Delta S_{\\mathrm{vib}}',
      },
    ],
    invariantsMath: [
      'Total $d$-electron count is strictly conserved: $n = n(t_{2g}) + n(e_g)$.',
      'Spin projection $S = u/2$ is quantized; spin-allowed electronic transitions obey $\\Delta S = 0$.',
      'Barycenter-referenced energy: $\\mathrm{LFSE}(O_h) = 0.6\\,n(e_g)\\Delta_o - 0.4\\,n(t_{2g})\\Delta_o$ (so $d^5$ high-spin and $d^{10}$ both equal $0$).',
    ],
    boundaryLimitsMath: [
      'Closed shells $d^0$ and $d^{10}$: $\\mathrm{LFSE} = 0$, $\\mu_{\\mathrm{so}} = 0$, and zero $d\\text{–}d$ transitions for any $\\Delta_o$.',
      '$d^8$ in strict $O_h$ (e.g., $\\mathrm{Ni^{2+}}$): always $t_{2g}^6 e_g^2$ ($S = 1$). Becoming diamagnetic ($S = 0$) requires distorting to square-planar $D_{4h}$.',
      'Exact boundary $\\Delta_o = \\Pi_{\\mathrm{eff}}$: both spin states are degenerate ($f_{\\mathrm{HS}} = 0.50$ at the ideal crossing point), giving sharp temperature-dependent switching.',
    ],
    useCasesMath: [
      'Predicting $\\mu_{\\mathrm{so}}$ across halide vs. cyanide series: e.g., $[\\mathrm{Fe(H_2O)_6}]^{2+}$ ($d^6$, HS, $u=4$, $4.90\\;\\mu_B$) vs. $[\\mathrm{Fe(CN)_6}]^{4-}$ ($d^6$, LS, $u=0$, diamagnetic).',
      'Estimating $\\Delta_o$ from spin-crossover transition temperatures $T_{1/2}$ where $\\Delta G = \\Delta H - T\\Delta S = 0$.',
    ],
    pitfallsMath: [
      'Do not apply the spectrochemical series blindly across rows: $4d$ and $5d$ metals increase $\\Delta_o$ by roughly $30\\text{–}50\\%$ per row, making almost all $4d/5d$ complexes low-spin even with weak ligands.',
      'For $d^5$, low-spin ($t_{2g}^5$) has $2$ pairs and high-spin ($t_{2g}^3 e_g^2$) has $0$ pairs — a difference of $\\Delta p = 2$ pairs ($2\\Pi_{\\mathrm{eff}}$), not $1$ pair.',
    ],
  },

  lft_tetrahedral_ratio: {
    shortTabTitle: 'Tetrahedral vs. Octahedral',
    pageHeadline: 'Tetrahedral Splitting & Parity Loss',
    leadEquation: '\\Delta_t \\approx \\frac{4}{9}\\,\\Delta_o',
    plainSummary:
      'In a tetrahedral ($T_d$) complex, four ligands sit at alternating corners of a cube and never point directly along the $d$-orbital axes. The splitting order inverts ($e$ below $t_2$) and shrinks to roughly $\\frac{4}{9}$ of an octahedral complex with identical ligands and bond lengths. Crucially, a tetrahedron has **no center of inversion ($i$)**, which relaxes the Laporte rule and makes tetrahedral complexes vividly colored.',
    termDictionary: [
      {symbol: '\\Delta_t', meaning: 'Tetrahedral splitting between lower $e$ ($d_{x^2-y^2}, d_{z^2}$) and upper $t_2$ ($d_{xy}, d_{xz}, d_{yz}$).'},
      {symbol: 'i', meaning: 'Inversion center symmetry element: present in $O_h$ and $D_{4h}$, absent in $T_d$ and $D_{2d}$.'},
      {symbol: 'g\\,/\\,u', meaning: 'Parity labels (*gerade* = symmetric, *ungerade* = antisymmetric under $i$). Dropped in $T_d$.'},
      {symbol: '\\varepsilon_{\\max}', meaning: 'Molar absorptivity ($\\mathrm{M^{-1}cm^{-1}}$), measuring how strongly a complex absorbs visible light.'},
    ],
    steps: [
      {
        title: 'Where the factor of 4/9 comes from',
        explanation:
          'Two independent geometric factors multiply together: first, there are $4$ ligands instead of $6$, contributing a factor of $\\frac{4}{6} = \\frac{2}{3}$. Second, because tetrahedral ligands miss the orbital axes, their angular overlap is only about $\\frac{2}{3}$ as strong. Multiplying gives $\\frac{2}{3} \\times \\frac{2}{3} = \\frac{4}{9}$.',
        formula: '\\Delta_t \\approx \\left(\\frac{4}{6}\\right) \\times \\left(\\frac{2}{3}\\right)\\Delta_o = \\frac{4}{9}\\,\\Delta_o',
      },
      {
        title: 'Why $e$ and $t_2$ flip order in $T_d$',
        explanation:
          'The $t_2$ orbitals ($d_{xy}, d_{xz}, d_{yz}$) point toward the **edges** of the cube, closer to the ligands at alternating corners, so they experience stronger repulsion and rise by $+\\frac{2}{5}\\Delta_t$. The $e$ orbitals ($d_{x^2-y^2}, d_{z^2}$) point toward the cube **faces** (farther from ligands), so they drop by $-\\frac{3}{5}\\Delta_t$.',
        formula: '2\\left(-\\frac{3}{5}\\Delta_t\\right) + 3\\left(+\\frac{2}{5}\\Delta_t\\right) = 0',
      },
      {
        title: 'Why tetrahedral complexes are intensely colored',
        explanation:
          'The electric-dipole operator has odd ($u$) parity. In centrosymmetric $O_h$ complexes, all $d$ orbitals are even ($g$), so $g \\to g$ transitions are Laporte-forbidden ($\\varepsilon \\approx 5\\text{–}30$). In $T_d$, inversion symmetry is missing, so the metal $3d$ orbitals of $t_2$ symmetry **mix slightly with $4p$ orbitals** (also $t_2$ symmetry). That small $p$-character makes the transition partially allowed ($\\varepsilon \\approx 200\\text{–}600$).',
      },
      {
        title: 'What happens as the angle flattens to $90^\\circ$ ($D_{4h}$)',
        explanation:
          'Drag the angle slider from $109.5^\\circ$ ($T_d$) down to $90^\\circ$ ($D_{4h}$). Because tetrahedral ligands sit at alternating cube corners, flattening pushes them onto the **$xy$ diagonals**. Therefore $d_{xy}$ points directly at the four ligands and shoots up to $+1.23\\,\\Delta_o$ (playing the role of $d_{x^2-y^2}$ in standard axis-aligned square-planar diagrams), while $d_{xz}, d_{yz}$ drop to $-0.51\\,\\Delta_o$. Exactly at $90^\\circ$, the **inversion center $i$ returns**, shutting off $p\\text{–}d$ mixing and suppressing pure $d\\text{–}d$ intensity.',
      },
    ],
    invariantsMath: [
      'Barycenter conservation holds across the entire morph: $\\sum_k g_k E_k(\\theta) = 0$ at every angle $\\theta$.',
      'Without an inversion center ($T_d$), gerade/ungerade ($g/u$) labels do not exist, enabling $p\\text{–}d$ mixing within $T_2$.',
    ],
    boundaryLimitsMath: [
      '$d^0$ and $d^{10}$ tetrahedral ions (e.g., $\\mathrm{MnO_4^-}$, $\\mathrm{CrO_4^{2-}}$): no $d\\text{–}d$ bands exist; intense colors come from LMCT/MLCT charge transfer.',
      'Flattening $T_d \\to D_{2d} \\to D_{4h}$: restores $i$ at $90^\\circ$ and drops $\\varepsilon_{\\max}$ back down to typical centrosymmetric values.',
    ],
    useCasesMath: [
      'Distinguishing $[\\mathrm{CoCl_4}]^{2-}$ (deep blue, $T_d$, $\\varepsilon \\approx 600$) from $[\\mathrm{Co(H_2O)_6}]^{2+}$ (pale pink, $O_h$, $\\varepsilon \\approx 5$) immediately from absorption spectra.',
      'Explaining why almost all tetrahedral complexes are high-spin: $\\Delta_t \\approx \\frac{4}{9}\\Delta_o$ is almost always smaller than $\\Pi_{\\mathrm{eff}}$.',
    ],
    pitfallsMath: [
      'Do not assume $\\Delta_t = \\frac{4}{9}\\Delta_o$ literally when comparing real complexes: fewer ligands in $T_d$ reduce steric crowding, so $\\mathrm{M{-}L}$ bonds contract slightly and make $\\Delta_t / \\Delta_o$ slightly larger than $4/9$.',
      'Loss of inversion symmetry relaxes the **Laporte (parity) rule**, NOT the spin selection rule ($\\Delta S = 0$). High-spin $d^5$ $T_d$ complexes are still spin-forbidden and very pale.',
    ],
  },

  ts_term_correlation: {
    shortTabTitle: 'Tanabe-Sugano Diagrams',
    pageHeadline: 'Tanabe-Sugano Diagrams & Spectra',
    leadEquation: '\\frac{E}{B} \\quad\\text{vs.}\\quad \\frac{\\Delta_o}{B}',
    plainSummary:
      'Simple orbital boxes ignore how $d$ electrons repel one another. A **Tanabe-Sugano diagram** puts interelectronic repulsion (Racah parameter $B$) and ligand-field splitting ($\\Delta_o$) on the same dimensionless scale by plotting excited-state energies $E/B$ above the ground state (always fixed on the horizontal baseline $E/B = 0$) as a function of $\\Delta_o / B$.',
    termDictionary: [
      {symbol: '^{2S+1}L', meaning: 'Free-ion Russell–Saunders term symbol: multiplicity $2S+1$ and orbital angular momentum $L = S, P, D, F\\dots$'},
      {symbol: 'B', meaning: 'Racah interelectronic repulsion parameter (in $\\mathrm{cm^{-1}}$), measuring spacing between free-ion terms of the same spin.'},
      {symbol: '\\Gamma', meaning: 'Mulliken symmetry label in $O_h$ ($A_{1g}, A_{2g}, E_g, T_{1g}, T_{2g}$).'},
      {symbol: '\\binom{10}{n}', meaning: 'Total number of microstates for a $d^n$ configuration — strictly conserved across all field strengths.'},
    ],
    steps: [
      {
        title: 'Reading the axes (why divide by B?)',
        explanation:
          'Different transition metal ions have very different bare-ion repulsions $B$. Dividing both $E$ and $\\Delta_o$ by $B$ makes **one universal chart per $d^n$ configuration** ($d^2$–$d^8$). Because the ground state is pinned along $y = 0$, the vertical height from the x-axis directly gives the transition energy $\\nu / B$ observed in UV-Vis spectroscopy.',
      },
      {
        title: 'Free-ion splitting at the left edge ($\\Delta_o/B = 0$)',
        explanation:
          'At $\\Delta_o/B = 0$, there are no ligands — only electron-electron repulsion. For $d^8$ ($\\mathrm{Ni^{2+}}$), the free-ion $^3F$ term lies at $E = 0$ and $^3P$ lies exactly $15B$ higher. As ligands approach, $^3F$ splits into $^3A_{2g}, ^3T_{2g}, ^3T_{1g}(F)$, while $^3P$ becomes $^3T_{1g}(P)$ without splitting.',
        formula: 'E(^3P) - E(^3F) = 15B',
      },
      {
        title: 'The quantum non-crossing rule creates curvature',
        explanation:
          'In $d^8$, two excited states share the exact same symmetry label and spin: $^3T_{1g}(F)$ and $^3T_{1g}(P)$. Quantum mechanics forbids two states with identical $(2S+1)\\Gamma$ labels from crossing; they repel each other into smooth curves governed by an exact $2\\times 2$ secular determinant.',
        formula: '\\frac{E\\big({}^3T_{1g}\\big)}{B} = \\frac{15 + 3x \\mp \\sqrt{225 - 18x + x^2}}{2}, \\quad x = \\frac{\\Delta_o}{B}',
      },
      {
        title: 'Vertical crossover lines in $d^4$ through $d^7$',
        explanation:
          'Drag the configuration selector to $d^6$ or $d^5$ and sweep $\\Delta_o/B$ past the dashed vertical line. That line marks where a low-spin state drops below the high-spin ground state. Because the baseline re-zeros onto the new ground state, every curve undergoes a sudden kink and slope change.',
      },
    ],
    invariantsMath: [
      'Microstate conservation: total state count $\\binom{10}{n} = \\frac{10!}{n!(10-n)!}$ is identical from $\\Delta_o = 0$ to $\\Delta_o \\to \\infty$.',
      'Spin multiplicity $(2S+1)$ stays constant along any continuous curve (only the baseline swaps at crossover lines).',
      'Non-crossing rule: curves sharing the exact same label $^{2S+1}\\Gamma$ curve apart and never intersect.',
    ],
    boundaryLimitsMath: [
      '$d^1$ and $d^9$ (one electron or one hole): only **one** spin-allowed band ($^2E_g \\leftarrow {}^2T_{2g}$ or $^2T_{2g} \\leftarrow {}^2E_g$) with zero electron-repulsion curvature — no Tanabe-Sugano diagram is needed.',
      '$d^8$ in $O_h$: three spin-allowed bands ($\\nu_1, \\nu_2, \\nu_3$) obey $\\nu_1 = \\Delta_o$ and $\\nu_2 + \\nu_3 = 15B + 3\\Delta_o$, allowing direct extraction of both $\\Delta_o$ and $B$.',
      'Crossover vertical line ($d^4$–$d^7$): discontinuous change in ground term symmetry and magnetic behavior.',
    ],
    useCasesMath: [
      'Extracting $\\Delta_o$ and $B$ for $[\\mathrm{Ni(H_2O)_6}]^{2+}$ from $\\nu_1 = 8500$, $\\nu_2 = 13800$, $\\nu_3 = 25300\\;\\mathrm{cm^{-1}}$ using the ratio $\\nu_2 / \\nu_1$.',
      'Recognizing sharp, field-independent horizontal lines (like $^2E_g$ in $d^3$ ruby) as spin-forbidden bands whose energy depends mostly on $B$ and $C$, not $\\Delta_o$.',
    ],
    pitfallsMath: [
      'Never interpret all three bands of $d^8$ as simple one-electron $e_g \\leftarrow t_{2g}$ hops; $\\nu_3$ involves two-electron promotion coupled through the $^3T_{1g}(F)/^3T_{1g}(P)$ interaction.',
      'Remember the hole formalism: $d^n$ and $d^{10-n}$ share identical free-ion terms (with inverted crystal-field splitting signs in $O_h$).',
    ],
  },

  nephelauxetic_racah_shift: {
    shortTabTitle: 'Nephelauxetic Effect',
    pageHeadline: 'Nephelauxetic Covalency & Racah B',
    leadEquation: '\\beta = \\frac{B_{\\mathrm{complex}}}{B_{\\mathrm{free}}} \\le 1',
    plainSummary:
      '“Nephelauxetic” literally means **cloud-expanding**. When a metal ion forms covalent bonds with ligands, its $d$ electrons delocalize over a larger molecular volume. Greater average distance between electrons reduces their mutual repulsion, shrinking the Racah parameter $B$ inside the complex compared to the gaseous free ion.',
    termDictionary: [
      {symbol: '\\beta', meaning: 'Nephelauxetic ratio $B_{\\mathrm{complex}}/B_{\\mathrm{free}}$, always in $(0, 1]$. Smaller $\\beta$ means greater covalency.'},
      {symbol: 'B_{\\mathrm{free}}', meaning: 'Interelectronic repulsion parameter of the isolated gaseous metal ion $\\mathrm{M}^{z+}$.'},
      {symbol: 'r_{\\mathrm{eff}}', meaning: 'Effective average radius of the metal $d$-electron cloud (expands as $\\beta$ drops).'},
      {symbol: '\\mathrm{LMCT}', meaning: 'Ligand-to-Metal Charge Transfer: an intense, fully allowed transition that shifts to lower energy for soft ligands.'},
    ],
    steps: [
      {
        title: 'Why $\\beta$ is always strictly less than $1$',
        explanation:
          'In a gas-phase free ion, the $d$ electrons are tightly confined around the positive nucleus, so electron-electron repulsion ($B_{\\mathrm{free}}$) is at its maximum. Bringing ligands in allows orbital overlap and delocalization, letting electrons stay farther apart. Therefore $B_{\\mathrm{complex}} < B_{\\mathrm{free}}$, giving $0 < \\beta \\le 1$.',
        formula: 'B \\propto \\left\\langle \\frac{1}{r_{12}} \\right\\rangle \\;\\downarrow \\quad\\text{as cloud radius } r_{\\mathrm{eff}} \\;\\uparrow',
      },
      {
        title: 'Jørgensen’s two-factor factorization',
        explanation:
          'Experimentally, the drop in $B$ splits cleanly into a ligand contribution ($h_L$) and a metal contribution ($k_M$): $1 - \\beta \\approx h_L \\cdot k_M$. Soft, polarizable ligands like $\\mathrm{I^-}, \\mathrm{S^{2-}}, \\mathrm{CN^-}$ have large $h_L$ values and dramatically shrink $\\beta$.',
        formula: '1 - \\beta \\approx h_{\\mathrm{ligand}} \\times k_{\\mathrm{metal}}',
      },
      {
        title: 'Two different causes of a red shift',
        explanation:
          'Students frequently confuse a spectral red shift from weaker $\\Delta_o$ with one from smaller $B$. Lowering $\\Delta_o$ shifts the *ligand-field* band ($^3T_{2g} \\leftarrow {}^3A_{2g}$). Lowering $\\beta$ (smaller $B$) **compresses interelectronic term spacings** such as $E(^3P) - E(^3F) = 15B$ and pushes spin-forbidden bands downward.',
      },
      {
        title: 'How covalency pulls the CT band edge into the visible',
        explanation:
          'As ligands become softer and more easily oxidized ($\\mathrm{F^-} \\to \\mathrm{Cl^-} \\to \\mathrm{Br^-} \\to \\mathrm{I^-}$), the gap between ligand filled orbitals and metal empty $d$ orbitals shrinks. Drag $\\beta$ downward in the visual to see the intense **LMCT band edge** sweep right toward the $d\\text{–}d$ region — the exact reason $\\mathrm{AgI}$ is yellow while $\\mathrm{AgCl}$ is white.',
      },
    ],
    invariantsMath: [
      'Physical covalency bounds: $0 < \\beta = B_{\\mathrm{complex}}/B_{\\mathrm{free}} \\le 1$.',
      'Increasing metal oxidation state lowers $B_{\\mathrm{free}}$ reduction resistance (raises $k_M$) and pulls LMCT transitions to lower energy.',
    ],
    boundaryLimitsMath: [
      'Ionic limit ($\\beta \\to 1$, e.g., $\\mathrm{F^-}$): minimal cloud expansion, maximum gap between spin-allowed and spin-forbidden bands, UV-only CT edge.',
      'Strongly covalent limit ($\\beta \\approx 0.35\\text{–}0.55$, e.g., $\\mathrm{CN^-}, \\mathrm{I^-}$): compressed $d\\text{–}d$ manifold overlapping with intense LMCT/MLCT absorption.',
    ],
    useCasesMath: [
      'Comparing $[\\mathrm{Cr(H_2O)_6}]^{3+}$ ($B \\approx 725\\;\\mathrm{cm^{-1}}, \\beta \\approx 0.79$) against $[\\mathrm{Cr(CN)_6}]^{3-}$ ($B \\approx 530\\;\\mathrm{cm^{-1}}, \\beta \\approx 0.58$) from spectral fitting.',
      'Rationalizing the optical electronegativity color trend in halide charge-transfer bands ($\\mathrm{Cl^-} \\to \\mathrm{Br^-} \\to \\mathrm{I^-}$).',
    ],
    pitfallsMath: [
      'Do not blame every spectral red shift on a smaller $\\Delta_o$. Always check whether the shift comes from smaller $\\Delta_o$ (ligand field strength) or smaller Racah $B$ (nephelauxetic covalency).',
    ],
  },

  jt_eg_vs_t2g: {
    shortTabTitle: 'Jahn-Teller Surfaces',
    pageHeadline: 'Jahn-Teller Distortion & Mexican Hat',
    leadEquation: 'E_{\\pm}(\\rho,\\phi) = \\frac{1}{2}K\\rho^2 \\pm g\\rho - b\\rho^3\\cos(3\\phi)',
    plainSummary:
      'The **Jahn-Teller theorem** states that any nonlinear molecule in an electronically degenerate state is unstable and must distort to lower its symmetry and split that degeneracy. Crucially, the *strength* of the distortion depends on which orbitals hold the asymmetry: uneven filling of $\\sigma$-antibonding $e_g$ orbitals causes huge static bond-length changes, while $t_{2g}$ asymmetry causes only subtle dynamic effects.',
    termDictionary: [
      {symbol: 'Q_\\theta', meaning: 'Tetragonal normal mode coordinate: $Q_\\theta > 0$ elongates axial $z$-bonds; $Q_\\theta < 0$ compresses them.'},
      {symbol: 'Q_\\epsilon', meaning: 'Rhombic normal mode coordinate that breaks $x/y$ equivalence into $D_{2h}$ symmetry.'},
      {symbol: '\\rho,\\,\\phi', meaning: 'Polar coordinates on the potential surface: $\\rho = \\sqrt{Q_\\theta^2 + Q_\\epsilon^2}$ and $\\phi = \\operatorname{atan2}(Q_\\epsilon, Q_\\theta)$.'},
      {symbol: 'g_\\parallel,\\,g_\\perp', meaning: 'Principal EPR tensor components distinguishing axial elongation ($g_\\parallel > g_\\perp$) from compression ($g_\\perp > g_\\parallel$).'},
    ],
    steps: [
      {
        title: 'Why $e_g$ degeneracy is far stronger than $t_{2g}$',
        explanation:
          'The $e_g$ orbitals ($d_{z^2}, d_{x^2-y^2}$) point **directly** at the six ligands along the Cartesian axes ($\\sigma^*$ antibonding). Moving a ligand by even $0.2\\;\\text{\\AA}$ strongly shifts their energies. By contrast, $t_{2g}$ orbitals point *between* the ligands ($\\pi$ overlap), so shifting ligands barely splits $t_{2g}$.',
      },
      {
        title: 'Anatomy of the Mexican-hat potential surface',
        explanation:
          'In the two-dimensional space $(Q_\\theta, Q_\\epsilon)$, the undistorted octahedron ($\\rho = 0$) sits on a **conical peak** (unstable!). The harmonic spring energy $\\frac{1}{2}K\\rho^2$ competes with linear vibronic stabilization $-g\\rho$, carving a circular trough around $\\rho_0 = g/K$. Cubic warping $-b\\rho^3\\cos(3\\phi)$ creates **three equivalent low-energy wells** corresponding to elongation along $x$, $y$, or $z$.',
        formula: '\\rho_0 = \\frac{g}{K}, \\qquad \\Delta E_{\\mathrm{JT}} = -\\frac{g^2}{2K}',
      },
      {
        title: 'Static vs. dynamic Jahn-Teller traps',
        explanation:
          'If the warping barriers between the three wells are large relative to $k_B T$, the complex freezes into one elongated geometry (**static JT**). If the barrier is low, it rapidly tunnels/hops among all three axes (**dynamic JT**), so slow room-temperature NMR/EPR sees an isotropic average while cryogenic EPR freezes out the distinct $g_\\parallel \\neq g_\\perp$ signals.',
      },
      {
        title: 'Barycenter conservation in bond lengths & energies',
        explanation:
          'When axial bonds lengthen by $+\\delta_z$, equatorial bonds shorten by $-\\frac{1}{2}\\delta_z$ so the average bond distance stays fixed. Likewise, as $d_{z^2}$ stabilizes by $-\\delta E$, $d_{x^2-y^2}$ destabilizes by $+\\delta E$.',
        formula: '2(+\\delta_z) + 4\\left(-\\tfrac{1}{2}\\delta_z\\right) = 0',
      },
    ],
    invariantsMath: [
      'Total valence electron count and molecular center of mass are conserved across all $(Q_\\theta, Q_\\epsilon)$.',
      'Barycenter preservation: axial shift $+\\delta_z$ balances four equatorial shifts of $-0.5\\,\\delta_z$, keeping mean $e_g$ energy fixed.',
    ],
    boundaryLimitsMath: [
      'Non-degenerate ground states ($d^3$ $^4A_{2g}$, $d^8$ $^3A_{2g}$, LS $d^6$ $^1A_{1g}$): zero first-order Jahn-Teller effect.',
      'Dynamic JT limit: rapid interconversion across the three minima yields isotropic average EPR/NMR at high $T$, splitting only at low $T$.',
      'Pseudo-Jahn-Teller effect: second-order vibronic mixing across a small HOMO–LUMO gap drives bending even in closed-shell $d^0$/$d^{10}$ systems.',
    ],
    useCasesMath: [
      'Explaining why $[\\mathrm{Cu(H_2O)_6}]^{2+}$ ($d^9$) has four short equatorial ($1.94\\;\\text{\\AA}$) and two long axial ($2.40\\;\\text{\\AA}$) bonds, and why adding a third *en* ligand to $[\\mathrm{Cu(en)_2(H_2O)_2}]^{2+}$ has a tiny $K_3$.',
      'Distinguishing elongated ($g_\\parallel > g_\\perp > 2.0023$) vs. compressed ($g_\\perp > g_\\parallel \\approx 2.0023$) geometries from EPR spectra.',
    ],
    pitfallsMath: [
      'Do **not** predict a strong static elongation for high-spin $d^6$ $\\mathrm{Fe(II)}$ ($t_{2g}^4 e_g^2$): its degeneracy resides strictly in weak $\\pi$-level $t_{2g}$ orbitals.',
      'The first-order Jahn-Teller theorem guarantees *that* a degenerate complex distorts, **not** whether it elongates ($Q_\\theta > 0$) or compresses ($Q_\\theta < 0$). That sign requires second-order $s\\text{–}d$ mixing or crystal packing.',
    ],
  },

  sq_planar_trans_effect: {
    shortTabTitle: 'Trans-Effect',
    pageHeadline: 'Square-Planar Substitution & Trans-Effect',
    leadEquation: '16\\,e^- \\;(\\text{sq. planar}) \\xrightarrow{+Y} 18\\,e^- \\;(\\text{TBP}) \\xrightarrow{-X} 16\\,e^- \\;(\\text{sq. planar})',
    plainSummary:
      'Square-planar $d^8$ complexes such as $\\mathrm{Pt(II)}$ are coordinatively unsaturated ($16\\,e^-$) with wide-open axial faces. Substitution therefore proceeds **associatively** through a five-coordinate trigonal-bipyramidal (TBP) intermediate. The **trans-effect** describes how strongly a spectator ligand $T$ accelerates departure of the leaving group $X$ located strictly *trans* to it.',
    termDictionary: [
      {symbol: '\\xi', meaning: 'Normalized reaction coordinate: $\\xi = 0$ (reactant), $\\xi = 0.5$ (TBP intermediate), $\\xi = 1$ (product).'},
      {symbol: '\\Delta G^\\ddagger', meaning: 'Free energy of activation controlling the substitution rate $k \\propto \\exp(-\\Delta G^\\ddagger / RT)$.'},
      {symbol: 'T', meaning: 'Directing spectator ligand placed directly *trans* to the leaving group $X$.'},
      {symbol: 'Y / X', meaning: 'Entering nucleophile ($Y$) and leaving group ($X$); they share the equatorial plane with $T$ in the TBP intermediate.'},
    ],
    steps: [
      {
        title: 'Why Pt(II) uses an associative TBP pathway',
        explanation:
          'Unlike crowded octahedral complexes, a $16\\,e^-$ square-planar $\\mathrm{Pt(II)}$ complex has an empty $p_z$ orbital pointing straight above and below the plane. The entering ligand $Y$ slides in without waiting for $X$ to leave, temporarily forming an $18\\,e^-$ trigonal bipyramid where $T$, $X$, and $Y$ share the **equatorial plane** while the two *cis* ligands stay axial.',
      },
      {
        title: 'Two ways a ligand creates a huge trans-effect',
        explanation:
          'First, **$\\sigma$-donation** (e.g., $\\mathrm{H^-}, \\mathrm{CH_3^-}, \\mathrm{PR_3}$): in the ground state, $T$ and $X$ compete for the same metal $p_x$ orbital, weakening and lengthening the $\\mathrm{Pt{-}X}$ bond (*ground-state trans-influence*). Second, **$\\pi$-acceptance** (e.g., $\\mathrm{CO}, \\mathrm{CN^-}, \\mathrm{C_2H_4}$): in the crowded $18\\,e^-$ TBP intermediate, the $\\pi$-acid siphons excess electron density back off Pt, massively lowering $\\Delta G^\\ddagger$ (*kinetic trans-effect*).',
      },
      {
        title: 'Why stereochemistry is strictly retained',
        explanation:
          'Because $T$, $X$, and $Y$ occupy the equatorial triangle of the TBP while both *cis* ligands remain pinned at the axial poles, expulsion of $X$ snaps $Y$ right back into the exact coordination site $X$ vacated. Thus **cis stays cis** and **trans stays trans** across consecutive substitution steps.',
      },
      {
        title: 'Classic synthesis: Cisplatin vs. Transplatin',
        explanation:
          'Because $\\mathrm{Cl^-}$ has a stronger trans-effect than $\\mathrm{NH_3}$: starting from $[\\mathrm{PtCl_4}]^{2-}$ and adding $2\\,\\mathrm{NH_3}$ puts the second $\\mathrm{NH_3}$ *trans* to a $\\mathrm{Cl^-}$ — giving **cisplatin**. Reversing the starting material ($[\\mathrm{Pt(NH_3)_4}]^{2+} + 2\\,\\mathrm{Cl^-}$) puts the second $\\mathrm{Cl^-}$ *trans* to the first $\\mathrm{Cl^-}$ — giving **transplatin**.',
      },
    ],
    invariantsMath: [
      'Complete stereoretention: the entering group $Y$ replaces $X$ in the exact same geometric site (*cis* $\\to$ *cis*, *trans* $\\to$ *trans*).',
      'Valence electron count trajectory: $16\\,e^- \\to 18\\,e^-\\;(\\text{TBP}) \\to 16\\,e^-$.',
    ],
    boundaryLimitsMath: [
      'Bulky *ortho*-substituted ligands block axial approach, suppressing associative attack and pushing the mechanism toward solvent-assisted or dissociative-like behavior.',
      'Inert octahedral complexes (e.g., $\\mathrm{Co(III)}$ ammines): already $18\\,e^-$, so they substitute via dissociative ($D$ or $I_d$) pathways where the trans-effect is far weaker.',
    ],
    useCasesMath: [
      'Designing selective multi-step syntheses of *cis*- vs. *trans*-$[\\mathrm{PtCl_2(NH_3)_2}]$ and interpreting Kurnakov’s test with thiourea ($\\mathrm{tu}$).',
      'Distinguishing thermodynamic *trans-influence* (measured by ground-state IR $\\nu(\\mathrm{Pt{-}L})$, X-ray bond length, or $^1J(\\mathrm{Pt{-}P})$) from kinetic *trans-effect* (measured by rate constants).',
    ],
    pitfallsMath: [
      'Never equate **trans-influence** (a ground-state bond-weakening property) with **trans-effect** (a kinetic rate ratio): $\\mathrm{CO}$ and $\\mathrm{C_2H_4}$ have modest trans-influence but colossal trans-effect because they stabilize the transition state via $\\pi$-backbonding.',
    ],
  },

  lability_vs_inertness_redox: {
    shortTabTitle: 'Taube & Marcus Redox',
    pageHeadline: 'Lability, Taube Bridge & Marcus Theory',
    leadEquation: '\\Delta G^\\ddagger = \\frac{(\\lambda + \\Delta G^\\circ)^2}{4\\lambda}',
    plainSummary:
      'In coordination chemistry, **stability** (thermodynamic $\\Delta G^\\circ$) and **lability** (kinetic $\\Delta G^\\ddagger$) are completely independent concepts. Electron transfer comes in two flavors: **outer-sphere** (two intact spheres swap an electron, governed by Marcus bond reorganization $\\lambda$) and **inner-sphere** (Taube mechanism, where a bridging ligand temporarily fuses both metals before transferring an atom).',
    termDictionary: [
      {symbol: '\\lambda = \\lambda_{\\mathrm{in}} + \\lambda_{\\mathrm{out}}', meaning: 'Total reorganization energy required to distort bonds ($\\lambda_{\\mathrm{in}}$) and solvent ($\\lambda_{\\mathrm{out}}$) prior to electron jump.'},
      {symbol: '\\Delta r', meaning: 'Difference in $\\mathrm{M{-}L}$ bond length between the oxidized and reduced states (in $\\text{\\AA}$); $\\lambda_{\\mathrm{in}} \\propto (\\Delta r)^2$.'},
      {symbol: '\\Delta G^\\ddagger', meaning: 'Activation free energy at the crossing point of reactant and product Marcus parabolas.'},
      {symbol: 'k_{12}', meaning: 'Cross-reaction rate constant related to self-exchange rates by $k_{12} \\approx \\sqrt{k_{11}k_{22}K_{12}f_{12}}$.'},
    ],
    steps: [
      {
        title: 'Lability is a barrier height — not equilibrium stability',
        explanation:
          '$[\\mathrm{Ni(CN)_4}]^{2-}$ is astronomically stable thermodynamically ($\\beta_4 \\approx 10^{31}$), yet exchanges labeled $^{14}\\mathrm{CN^-}$ in milliseconds (labile). Conversely, $[\\mathrm{Co(NH_3)_6}]^{3+}$ in acid is thermodynamically unstable toward $\\mathrm{NH_4^+}$, yet survives for weeks (inert, because low-spin $d^6$ has a huge LFSE loss upon dissociation).',
      },
      {
        title: 'The Franck-Condon rule & Marcus parabolas',
        explanation:
          'Electrons move ~1000× faster than heavy nuclei. Before the electron can hop, **bond lengths and solvent dipoles must fluctuate to an identical compromise geometry** where reactant and product surfaces cross ($q = q^\\ddagger$). Because $\\lambda_{\\mathrm{in}} \\propto (\\Delta r)^2$, even a small bond-length mismatch skyrockets the barrier!',
        formula: '\\lambda_{\\mathrm{in}} \\propto (\\Delta r)^2, \\qquad \\Delta G^\\ddagger = \\frac{(\\lambda + \\Delta G^\\circ)^2}{4\\lambda}',
      },
      {
        title: 'Why Ru(II/III) is ~10⁸× faster than Co(II/III)',
        explanation:
          'In $[\\mathrm{Ru(NH_3)_6}]^{2+/3+}$, redox adds/removes a **non-bonding $t_{2g}$** electron, so $\\Delta r \\approx 0.04\\;\\text{\\AA}$ (tiny $\\lambda_{\\mathrm{in}}$, blazing fast). In $[\\mathrm{Co(NH_3)_6}]^{2+/3+}$, reducing low-spin $d^6$ to high-spin $d^7$ populates $\\sigma^*$ $e_g$ orbitals and flips spin, stretching $\\mathrm{Co{-}N}$ by $\\Delta r \\approx 0.18\\;\\text{\\AA}$ (massive $\\lambda_{\\mathrm{in}}$, painfully slow).',
      },
      {
        title: 'Taube’s inner-sphere bridging experiment',
        explanation:
          'Toggle the pathway to **Inner-Sphere**. In Taube’s Nobel-winning reaction, inert $[\\mathrm{Co(NH_3)_5Cl}]^{2+}$ meets labile $[\\mathrm{Cr(H_2O)_6}]^{2+}$. The $\\mathrm{Cl^-}$ bridges both metals inside $[(\\mathrm{NH_3)_5Co^{III}{-}Cl{-}Cr^{II}(H_2O)_5}]^{4+}$. After the electron transfers, **inert** $\\mathrm{Cr^{III}}$ traps the $\\mathrm{Cl^-}$ while **labile** $\\mathrm{Co^{II}}$ drops all five $\\mathrm{NH_3}$ ligands — proving $\\mathrm{Cl^-}$ transferred atomically.',
        formula: '[\\mathrm{Co(NH_3)_5Cl}]^{2+} + [\\mathrm{Cr(H_2O)_6}]^{2+} + 5\\,\\mathrm{H^+} + 5\\,\\mathrm{H_2O} \\longrightarrow [\\mathrm{Cr(H_2O)_5Cl}]^{2+} + [\\mathrm{Co(H_2O)_6}]^{2+} + 5\\,\\mathrm{NH_4^+}',
      },
    ],
    invariantsMath: [
      'Total charge, electron count, and metal stoichiometry are strictly conserved across precursor $\\to$ redox $\\to$ successor states.',
      'Marcus cross-relation (neglecting electrostatic work terms): $k_{12} \\approx (k_{11}\\,k_{22}\\,K_{12}\\,f_{12})^{1/2}$.',
    ],
    boundaryLimitsMath: [
      'Inert $d^3$ ($\\mathrm{Cr^{III}}$) and LS $d^6$ ($\\mathrm{Co^{III}}$) complexes become rapidly labile the instant one electron reduces them into high-spin $d^4$ or $d^7$.',
      'Zero reorganization limit ($\\Delta r \\to 0$, e.g., $[\\mathrm{Fe(bpy)_3}]^{2+/3+}$): rigid $\\pi$-conjugated chelates prevent bond stretching, yielding ultra-fast self-exchange.',
    ],
    useCasesMath: [
      'Proving inner-sphere transfer by identifying $[\\mathrm{Cr(H_2O)_5Cl}]^{2+}$ as the kinetic product in Taube’s experiment.',
      'Explaining orders-of-magnitude differences in outer-sphere self-exchange rates between $t_{2g}$ redox couples ($\\mathrm{Ru, Fe(CN)_6}$) and $e_g$/spin-change couples ($\\mathrm{Co}$).',
    ],
    pitfallsMath: [
      'Never confuse thermodynamic instability (large dissociation constant $K_d$) with kinetic lability (small $\\Delta G^\\ddagger$).',
      'Having a ligand with lone pairs does not automatically guarantee inner-sphere transfer if **both** partners are substitutionally inert and have no open coordination site for the bridge.',
    ],
  },
};

export const LEMMA_GUIDES: Record<string, LemmaGuide> = {
  ...LEMMA_GUIDES_V1,
  ...LEMMA_GUIDES_V2,
  ...FOUNDATIONS_GUIDES,
};

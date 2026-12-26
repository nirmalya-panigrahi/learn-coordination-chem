import type {LemmaGuide, LemmaSpec, SectionSpec} from '@/src/types/curriculum';
import type {SequenceConnection} from '@/src/utils/learningSequence';

export const FOUNDATIONS_SECTION_ID = 'part_foundations_tools';

export const FOUNDATIONS_SECTION_SPEC: SectionSpec = {
  id: FOUNDATIONS_SECTION_ID,
  title: 'Part 5: Naming, Isomers, 18e⁻ Rule, MO & Equilibria',
  canvas_mode: 'sequenced',
  lemmas: [
    {
      id: 'iupac_nomenclature',
      title: 'IUPAC Naming & Formula Rules',
      statement:
        'Systematic coordination nomenclature orders ligands alphabetically by stem (ignoring multiplicative prefixes), uses bis/tris for complex ligands, adds -ate to anionic metal complexes, and specifies oxidation state and κ/μ connectivity unambiguously.',
      key_invariants: [],
      degenerate_and_boundary_limits: [],
      draggable_visual_controls: [],
      icho_problem_use_cases: [],
      common_pitfalls: [],
    },
    {
      id: 'isomers_optical_activity',
      title: 'Isomer Counting & Optical Activity',
      statement:
        'A coordination complex is optically active if and only if its point group lacks all improper rotation axes Sₙ (including mirror planes σ = S₁ and inversion center i = S₂).',
      key_invariants: [],
      degenerate_and_boundary_limits: [],
      draggable_visual_controls: [],
      icho_problem_use_cases: [],
      common_pitfalls: [],
    },
    {
      id: 'eighteen_electron_rule',
      title: 'The 18-Electron Rule & M–M Bonds',
      statement:
        'Closed-shell organometallic complexes fill nine metal valence orbitals (ns, three np, five (n−1)d) with 18 electrons. Both neutral (covalent) and ionic counting schemes must always give the exact same total.',
      key_invariants: [],
      degenerate_and_boundary_limits: [],
      draggable_visual_controls: [],
      icho_problem_use_cases: [],
      common_pitfalls: [],
    },
    {
      id: 'octahedral_mo_diagram',
      title: 'Octahedral MO Diagram (σ & π)',
      statement:
        'Molecular orbital theory reproduces octahedral splitting Δ_o between non-bonding/π-shifted t₂g and σ-antibonding e_g* orbitals, explaining why π-donors shrink Δ_o while π-acceptors expand it.',
      key_invariants: [],
      degenerate_and_boundary_limits: [],
      draggable_visual_controls: [],
      icho_problem_use_cases: [],
      common_pitfalls: [],
    },
    {
      id: 'stepwise_stability_constants',
      title: 'Stepwise Stability Constants & Speciation',
      statement:
        'Equilibrium assembly of ML_N proceeds through stepwise constants K₁, K₂, …, K_N whose product equals the overall formation constant β_N = ∏ K_i. Deviations from statistical falloff reveal chelation, sterics, or Jahn–Teller distortion.',
      key_invariants: [],
      degenerate_and_boundary_limits: [],
      draggable_visual_controls: [],
      icho_problem_use_cases: [],
      common_pitfalls: [],
    },
  ],
};

export const FOUNDATIONS_GUIDES: Record<string, LemmaGuide> = {
  iupac_nomenclature: {
    shortTabTitle: 'IUPAC Naming',
    pageHeadline: 'IUPAC Nomenclature of Complexes',
    leadEquation: '\\text{cation}\\; + \\;\\underbrace{\\text{prefixes} + \\text{ligands (alphabetical)} + \\text{metal(-ate)(ox. state)}}_{\\text{coordination sphere}} \\;+\\; \\text{anion}',
    plainSummary:
      'Coordination names follow a strict grammar so any chemist can reconstruct the exact metal, oxidation state, ligands, and charge without guessing. You always name the **cation first**, list **ligands alphabetically by stem** (ignoring *di-*, *tri-*, *bis-*), and append **-ate** (often using the Latin stem like *ferrate* or *cuprate*) whenever the complex sphere itself is negatively charged.',
    termDictionary: [
      {symbol: '\\text{ammine vs. amine}', meaning: 'Two m’s = inorganic $\\mathrm{NH_3}$ ligand; one m = organic $\\mathrm{R{-}NH_2}$.'},
      {symbol: '\\text{bis / tris}', meaning: 'Multiplicative prefixes used when a ligand name already contains *di-*, *tri-*, or parentheses.'},
      {symbol: '\\kappa\\text{-}N,\\,\\kappa\\text{-}S', meaning: 'Kappa donor-atom notation identifying which atom of an ambidentate ligand binds the metal.'},
      {symbol: '\\mu_2,\\,\\mu_3', meaning: 'Bridging prefix indicating a ligand shared by two or three metal centers.'},
    ],
    steps: [
      {
        title: '1. Separate cation and anion',
        explanation:
          'Just like simple salts, the cation comes first and the anion second, separated by a single space. Counter-ions **never** receive multiplicative prefixes (*potassium hexacyanidoferrate(III)*, not *tripotassium*).',
      },
      {
        title: '2. Alphabetize ligands strictly by ligand stem',
        explanation:
          'Sort all ligands alphabetically **ignoring** *di-*, *tri-*, *tetra-*, *bis-*, *tris-*. Thus *tetraammine* (under **a**) precedes *dichlorido* (under **c**). Under IUPAC 2005 rules, anionic ligands end in **-ido** (*chlorido*, *cyanido*, *hydrido*).',
      },
      {
        title: '3. Add -ate for anionic complexes & Roman numeral oxidation state',
        explanation:
          'Balance charges to find the metal oxidation state and write it in Roman numerals right after the metal name with no space. Use Latin roots for anionic spheres: *ferrate* (Fe), *cuprate* (Cu), *argentate* (Ag), *plumbate* (Pb), *stannate* (Sn), *aurate* (Au).',
      },
    ],
    invariantsMath: [
      'Sum of formal oxidation state plus all ligand charges strictly equals the overall charge on the complex bracket.',
      'Alphabetical sorting ignores Greek and *bis/tris* multiplicative prefixes.',
    ],
    boundaryLimitsMath: [
      'Neutral ligands keep their molecule names except for four memorized classics: *aqua* ($\\mathrm{H_2O}$), *ammine* ($\\mathrm{NH_3}$), *carbonyl* ($\\mathrm{CO}$), and *nitrosyl* ($\\mathrm{NO}$).',
    ],
    useCasesMath: [
      'Translating Olympiad synthesis products such as $\\mathrm{[Co(en)_2Cl_2]Cl}$ or $\\mathrm{K_3[Fe(C_2O_4)_3]}$ unambiguously.',
    ],
    pitfallsMath: [
      'Do not capitalize the first letter inside a sentence or put a space between the metal name and `(III)`.',
      'Always use parentheses with *bis/tris/tetrakis* for *ethylenediamine* / *ethane-1,2-diamine* and *oxalate* when ambiguous.',
    ],
  },

  isomers_optical_activity: {
    shortTabTitle: 'Isomers & Chirality',
    pageHeadline: 'Isomer Counting & Optical Activity',
    leadEquation: '\\text{Chiral} \\;\\Longleftrightarrow\\; \\text{No } S_n \\text{ axis } (\\text{includes } \\sigma = S_1 \\text{ and } i = S_2)',
    plainSummary:
      'Coordination complexes display rich 3D stereoisomerism beyond organic tetrahedral carbons. Counting isomers reliably comes down to two habits: first list every distinct **geometric arrangement** (*cis/trans* or *fac/mer* by pairing opposite ligands), then check each isomer for **mirror planes ($\sigma$), inversion centers ($i$), or $S_4$ axes**. Any isomer lacking all $S_n$ elements splits into a non-superimposable **$\Delta/\Lambda$ enantiomer pair**.',
    termDictionary: [
      {symbol: 'fac\\,/\\,mer', meaning: '*Facial* (3 identical ligands on one triangle face) vs. *meridional* (T-shaped arc across a plane).'},
      {symbol: '\\Delta\\,/\\,\\Lambda', meaning: 'Right-handed ($\\Delta$) vs. left-handed ($\\Lambda$) helical propeller configuration of tris-/bis-chelates.'},
      {symbol: 'S_n', meaning: 'Improper rotation axis: rotate by $360^\\circ/n$ then reflect perpendicular to the axis.'},
    ],
    steps: [
      {
        title: 'List geometric isomers by trans-pairs',
        explanation:
          'For an octahedron, represent any configuration as three unordered pairs of opposite ligands: $\\{(X,Y),(Z,W),(U,V)\\}$. Two structures are identical if and only if they have the same multiset of trans pairs!',
      },
      {
        title: 'Test each geometric isomer for chirality',
        explanation:
          'Look for a mirror plane ($\\sigma$), inversion center ($i$), or alternating $S_4$ axis. In $\\mathrm{MA_2B_2C_2}$, four isomers have $\\sigma$ or $i$ and only the **all-*cis*** isomer lacks them — yielding $5$ geometric isomers and **$6$ total stereoisomers**.',
      },
      {
        title: 'Recognize propeller chirality in chelates',
        explanation:
          'Even without four different ligands, tris-chelate $[\\mathrm{Co(en)_3}]^{3+}$ ($D_3$ point group) and *cis*-$[\\mathrm{Co(en)_2Cl_2}]^+$ ($C_2$) are optically active because rotational symmetry alone never cancels handedness.',
      },
    ],
    invariantsMath: [
      'A chiral molecule may still possess proper rotation axes ($C_2, C_3$, e.g. $D_3$ symmetry in $[\\mathrm{Co(en)_3}]^{3+}$).',
      'Total stereoisomers = (achiral geometric isomers) + 2 × (chiral geometric isomers).',
    ],
    boundaryLimitsMath: [
      'All planar $\\mathrm{MABCD}$ ($D_{4h}$ family) complexes with simple monodentate ligands are achiral because the molecular plane itself is a $\\sigma_h$ mirror.',
      'Check **constitutional isomers** separately: linkage ($\\mathrm{SCN/NCS}$), ionization ($[\\mathrm{Co(NH_3)_5Br}]\\mathrm{SO_4}$ vs. $[\\mathrm{Co(NH_3)_5SO_4}]\\mathrm{Br}$), hydrate, and coordination isomers.',
    ],
    useCasesMath: [
      'Counting total stereoisomers of $\\mathrm{[Co(en)_2Cl_2]^+}$, $\\mathrm{[Co(gly)_3]}$, and $\\mathrm{MA_2B_2C_2}$ under exam time pressure.',
    ],
    pitfallsMath: [
      'Never assume a complex with a $C_2$ or $C_3$ axis is achiral — only *improper* axes ($\\sigma, i, S_n$) guarantee achirality.',
      'Do not forget that *mer*-$[\\mathrm{Co(gly)_3}]$ and *fac*-$[\\mathrm{Co(gly)_3}]$ are **both** chiral (4 total stereoisomers), unlike achiral $\\mathrm{MA_3B_3}$.',
    ],
  },

  eighteen_electron_rule: {
    shortTabTitle: '18-Electron Rule',
    pageHeadline: 'The 18-Electron Rule & M–M Bonds',
    leadEquation: 'N_{\\mathrm{M-M}} = \\frac{18n - \\text{TVE}}{2}',
    plainSummary:
      'Transition metals have nine valence orbitals: one $s$, three $p$, and five $d$. Filling all nine with bonding and non-bonding pairs reaches **$18$ valence electrons** — the organometallic analogue of the octet rule. Two bookkeeping schemes exist (**Neutral/Covalent** and **Ionic/Oxidation-State**); pick whichever feels cleaner, because they **always produce the exact same total**.',
    termDictionary: [
      {symbol: '\\text{TVE}', meaning: 'Total valence electron count across all metals, ligands, and overall ionic charge.'},
      {symbol: 'N_{\\mathrm{M-M}}', meaning: 'Number of metal–metal bonds in a polynuclear cluster of $n$ metals (sharing $2e^-$ per bond).'},
      {symbol: '\\eta^n', meaning: 'Hapticity: number of contiguous ligand atoms bound to the metal (in neutral count, usually contributes $n\\,e^-$).'},
    ],
    steps: [
      {
        title: 'Neutral (covalent) vs. ionic counting',
        explanation:
          'In **neutral counting**, start from the metal group number, treat radicals (Cl•, CH₃•, η⁵-Cp•) as $1\\,e^-$ / $5\\,e^-$ donors, neutral L-type ligands (CO, PR₃, NH₃) as $2\\,e^-$, and subtract overall charge. In **ionic counting**, assign oxidation state first to get $d^n$, then treat anions as $2\\,e^-$ (Cl⁻, CH₃⁻) or $6\\,e^-$ (η⁵-Cp⁻).',
      },
      {
        title: 'Solving for metal–metal bonds in clusters',
        explanation:
          'For $n$ metals, each metal wants $18\\,e^-$, totaling $18n$. Any deficit below $18n$ is shared through M–M covalent bonds ($2\\,e^-$ per bond): $N_{\\mathrm{M-M}} = (18n - \\mathrm{TVE})/2$. For $\\mathrm{Mn_2(CO)_{10}}$, $\\mathrm{TVE} = 2(7)+10(2)=34$, giving $(36-34)/2 = 1$ single bond.',
      },
      {
        title: 'Knowing the famous 16e⁻ and 17e⁻ exceptions',
        explanation:
          'Group 8–10 square-planar $d^8$ complexes ($\\mathrm{[PtCl_4]^{2-}}$, Vaska’s complex) prefer **$16\\,e^-$** because one $d_{x^2-y^2}$ orbital sits far too high in energy to fill. Early bulky carbonyls like $\\mathrm{V(CO)_6}$ remain **$17\\,e^-$** monomers because crowding blocks dimerization.',
      },
    ],
    invariantsMath: [
      'Both neutral and ionic electron-counting schemes strictly yield the same total valence electron count.',
      'A bridging $\\mu_2\\text{-CO}$ donates **$2\\,e^-$ total** across the cluster ($1\\,e^-$ to each metal), never $2\\,e^-$ to each.',
    ],
    boundaryLimitsMath: [
      'Small cluster formula $N_{\\mathrm{M-M}} = (18n - \\mathrm{TVE})/2$ holds accurately for $n = 2, 3, 4$ (dimers, triangles, tetrahedra); larger clusters ($n \\ge 5$) require Wade–Mingos PSEPT rules.',
    ],
    useCasesMath: [
      'Predicting the number of M–M bonds in $\\mathrm{Fe_2(CO)_9}$, $\\mathrm{Co_2(CO)_8}$, $\\mathrm{Os_3(CO)_{12}}$, and $\\mathrm{Rh_4(CO)_{12}}$.',
      'Explaining why ferrocene ($\\mathrm{FeCp_2}$, $18e^-$) is air-stable while cobaltocene ($\\mathrm{CoCp_2}$, $19e^-$) is a strong reducing agent.',
    ],
    pitfallsMath: [
      'Do not double-count bridging $\\mu_2\\text{-CO}$ ligands when checking the electron count on individual metals.',
    ],
  },

  octahedral_mo_diagram: {
    shortTabTitle: 'Octahedral MO Diagram',
    pageHeadline: 'Octahedral MO Diagram (σ & π Bonding)',
    leadEquation: '\\Delta_o = E(e_g^*) - E(t_{2g})',
    plainSummary:
      'Pure crystal-field theory treats ligands as tiny negative point charges — which completely fails to explain why **neutral CO** creates a much larger $\\Delta_o$ than **negative F⁻**! Molecular orbital theory solves this instantly: six ligand $\\sigma$ orbitals push $e_g^*$ upward, while **$\pi$-donors** push $t_{2g}$ *up* (shrinking $\\Delta_o$) and **$\pi$-acceptors** pull $t_{2g}$ *down* (expanding $\\Delta_o$).',
    termDictionary: [
      {symbol: 'a_{1g},\\,t_{1u},\\,e_g', meaning: 'The six bonding $\\sigma$ MOs formed from metal $s$ ($a_{1g}$), $p$ ($t_{1u}$), and $d_{z^2},d_{x^2-y^2}$ ($e_g$) orbitals.'},
      {symbol: 't_{2g}', meaning: 'Metal $d_{xy}, d_{xz}, d_{yz}$ orbitals — non-bonding in a $\\sigma$-only complex, shifted sharply by $\\pi$ overlap.'},
      {symbol: 'e_g^*', meaning: 'Metal-centered $\\sigma$-antibonding pair; its energy gap above $t_{2g}$ defines $\\Delta_o$.'},
    ],
    steps: [
      {
        title: 'Build the σ-only framework first',
        explanation:
          'Six ligand $\\sigma$ lone pairs form symmetry-adapted combinations matching $a_{1g}$ ($s$), $t_{1u}$ ($p_x,p_y,p_z$), and $e_g$ ($d_{z^2},d_{x^2-y^2}$). Twelve ligand electrons fill those six bonding MOs; the metal $d^n$ electrons sit above them in $t_{2g}$ (non-bonding) and $e_g^*$ ($\\sigma$-antibonding).',
      },
      {
        title: 'Add π-donors (halides, OH⁻, O²⁻): Δ_o shrinks',
        explanation:
          'Filled ligand $p(\\pi)$ orbitals lie *below* the metal $t_{2g}$ level. When they mix, the lower bonding set is mostly ligand-centered while the metal $t_{2g}$ becomes **$\\pi$-antibonding ($t_{2g}^*$)** and rises — shrinking $\\Delta_o$ and producing weak-field high-spin complexes.',
      },
      {
        title: 'Add π-acceptors (CO, CN⁻, bipy): Δ_o expands',
        explanation:
          'Empty ligand $\\pi^*$ orbitals lie *above* the metal $t_{2g}$ level. Mixing stabilizes the metal-centered $t_{2g}$ set downward into bonding character, dramatically **widening $\\Delta_o$** — which is why neutral $\\mathrm{CO}$ sits at the top of the spectrochemical series!',
      },
    ],
    invariantsMath: [
      'Total number of MOs always equals the total number of atomic/SALC basis orbitals combined.',
      'The spectrochemical series reflects $\\pi$-donor < $\\sigma$-only < $\\pi$-acceptor ordering directly.',
    ],
    boundaryLimitsMath: [
      'When ligand $\\pi$ orbitals lie very high in energy (strong $\\pi$-donor) or metal $d$ orbitals lie low (high oxidation state), LMCT bands shift into the visible region.',
    ],
    useCasesMath: [
      'Explaining why $\\mathrm{I^- < Br^- < Cl^- < F^- < H_2O < NH_3 < CN^- < CO}$ directly from orbital energy matching.',
    ],
    pitfallsMath: [
      'Do not forget to count the **12 ligand $\\sigma$-bonding electrons** in the lower $a_{1g}, t_{1u}, e_g$ levels when counting total electrons in the MO diagram (18 total for $d^6$!).',
    ],
  },

  stepwise_stability_constants: {
    shortTabTitle: 'Stepwise Stability (K & β)',
    pageHeadline: 'Stepwise Stability Constants & Speciation',
    leadEquation: '\\beta_n = \\prod_{i=1}^{n} K_i, \\qquad \\alpha_n([\\mathrm{L}]) = \\frac{\\beta_n[\\mathrm{L}]^n}{\\sum_{j=0}^{N} \\beta_j[\\mathrm{L}]^j}',
    plainSummary:
      'Complexes never grab all six ligands in one instant; they assemble one step at a time with equilibrium constants **$K_1, K_2, \\dots, K_N$**. Multiplying them gives the overall constant **$\\beta_n$**. Normally each $K_i$ drops smoothly by statistics and sterics — so whenever a ratio like $K_2/K_3$ **collapses violently**, you have spotted a physical change such as **Jahn–Teller distortion** in $\\mathrm{Cu(II)}$ or a spin-state flip!',
    termDictionary: [
      {symbol: 'K_i', meaning: 'Stepwise formation constant for $\\mathrm{ML_{i-1} + L \\rightleftharpoons ML_i}$.'},
      {symbol: '\\beta_n', meaning: 'Cumulative overall constant for $\\mathrm{M + nL \\rightleftharpoons ML_n}$; $\\log\\beta_n = \\sum_{i=1}^n \\log K_i$.'},
      {symbol: '\\alpha_n', meaning: 'Mole fraction of metal present specifically as $\\mathrm{ML_n}$ at free ligand concentration $[\\mathrm{L}]$.'},
      {symbol: '\\mathrm{pL}', meaning: '$-\\log_{10}[\\mathrm{L}]$, analogous to $\\mathrm{pH}$ for tracking dominant complexes across concentration.'},
    ],
    steps: [
      {
        title: 'Why K₁ > K₂ > K₃ … even without sterics',
        explanation:
          'When replacing six $\\mathrm{H_2O}$ molecules on an octahedron, the first ligand has **6 sites to bind** and only **1 way to fall off** ($K_1 \\propto 6/1$). By step 6, only **1 site remains** and **6 ligands can leave** ($K_6 \\propto 1/6$). Pure probability forces $K_1 > K_2 > \\dots > K_6$.',
        formula: '\\left(\\frac{K_n}{K_{n+1}}\\right)_{\\mathrm{stat}} = \\frac{(7-n)/n}{(6-n)/(n+1)}',
      },
      {
        title: 'Spotting anomalies: the Cu(II)/en Jahn–Teller cliff',
        explanation:
          'Switch the selector to **Cu²⁺ / en**. Binding the first two *en* ligands in the equatorial plane is huge ($\\log K_1 = 10.6, \\log K_2 = 9.1$). Adding the third *en* must span the **elongated axial bond** of $d^9$ $\\mathrm{Cu^{2+}}$, crashing $\\log K_3$ all the way to **$-1.0$**!',
      },
      {
        title: 'Reading crossover points on a speciation plot',
        explanation:
          'At the exact $\\mathrm{pL}$ where the $\\alpha_{n-1}$ and $\\alpha_n$ curves intersect, $[\\mathrm{ML_{n-1}}] = [\\mathrm{ML_n}]$ — which means **$K_n[\\mathrm{L}] = 1$**, or simply **$\\mathrm{pL} = \\log K_n$**!',
      },
    ],
    invariantsMath: [
      'Speciation fractions always conserve total metal mass: $\\sum_{n=0}^{N} \\alpha_n(\\mathrm{pL}) = 1$.',
      'Adjacent curves $\\alpha_{n-1}$ and $\\alpha_n$ cross exactly at $\\mathrm{pL} = \\log K_n$.',
    ],
    boundaryLimitsMath: [
      'As $[\\mathrm{L}] \\to 0$ ($\\mathrm{pL} \\to \\infty$), $\\alpha_0 \\to 1$ (free aqua ion dominates). As $[\\mathrm{L}] \\to \\infty$ ($\\mathrm{pL} \\to -\\infty$), $\\alpha_N \\to 1$ (fully coordinated $\\mathrm{ML_N}$ dominates).',
    ],
    useCasesMath: [
      'Determining free metal concentration $[\\mathrm{M}]$ in excess ligand or buffered EDTA/ammonia equilibria.',
      'Diagnosing spin-state switches (e.g., $\\mathrm{Fe^{2+}/bpy}$ where $K_3 > K_2$ because the 3rd *bipy* flips HS $\\to$ LS!).',
    ],
    pitfallsMath: [
      'Do not assume $K_1 > K_2 > K_3$ is always unbroken: a sudden **jump** ($K_3 > K_2$) indicates low-spin stabilization (e.g., $[\\mathrm{Fe(bpy)_3}]^{2+}$) or geometry collapse ($\\mathrm{Hg^{2+}, Ag^+}$).',
    ],
  },
};

export const FOUNDATIONS_CONNECTIONS: Record<string, SequenceConnection> = {
  iupac_nomenclature: {
    fromPrev: 'Part 5 equips you with core Olympiad skills: start with precise IUPAC naming rules before counting isomers and electrons.',
    toNext: 'Once you can name any complex accurately, count its geometric and optical stereoisomers using symmetry elements.',
  },
  isomers_optical_activity: {
    fromPrev: 'Extends naming (cis/trans, fac/mer, Δ/Λ, κN/κS) into systematic 3D isomer enumeration and chirality tests.',
    toNext: 'Next, move to organometallic bookkeeping with the 18-electron rule and metal–metal bond counting.',
  },
  eighteen_electron_rule: {
    fromPrev: 'Connects directly back to carbonyl backbonding and ring slippage — quantifying the closed-shell target behind reactivity.',
    toNext: 'See where the 18-electron shell and ligand-field splitting Δ_o truly come from in the octahedral MO diagram.',
  },
  octahedral_mo_diagram: {
    fromPrev: 'Replaces electrostatic point charges from Part 1 with full σ and π molecular orbital mixing.',
    toNext: 'Close Part 5 with quantitative solution equilibria: stepwise constants K₁…Kₙ and speciation plots.',
  },
  stepwise_stability_constants: {
    fromPrev: 'Quantifies the chelate and Jahn–Teller effects with real equilibrium speciation curves αₙ(pL).',
    toNext: 'Ready to test yourself? Open Olympiad Problems in the sidebar for worked numerical derivations and self-checks.',
  },
};

export const FOUNDATIONS_SHORT_LABELS: Record<string, string> = {
  [FOUNDATIONS_SECTION_ID]: 'Foundations & Tools',
};

import type {LemmaGuide} from '@/src/types/curriculum';

export const SECTION_SHORT_LABELS_V2: Record<string, string> = {
  sec_mo_backbonding_18e: 'MO & Backbonding',
  sec_magnetism_exchange: 'Magnetism & Exchange',
  sec_thermodynamics_linkage_ct: 'Chelation & CT',
};

export const LEMMA_GUIDES_V2: Record<string, LemmaGuide> = {
  synergic_pi_backbonding: {
    shortTabTitle: 'π Backbonding & η Slip',
    pageHeadline: 'Dewar–Chatt–Duncanson Backbonding',
    leadEquation: '\\mathrm{M} \\underset{\\sigma\\text{-donation}}{\\xleftarrow{\\quad}} \\mathrm{CO} \\quad\\land\\quad \\mathrm{M}(d_\\pi) \\xrightarrow{\\pi^*\\text{-backdonation}} \\mathrm{CO}(\\pi^*)',
    plainSummary:
      'Carbon monoxide is a weak $\\sigma$-base yet binds transition metals extraordinarily tightly through **synergic bonding**: $\\mathrm{CO}$ donates a lone pair from carbon into an empty metal $\\sigma$ orbital while the metal pushes electron density back from filled $d_\\pi$ orbitals into the empty **antibonding $\\pi^*$ orbital** of $\\mathrm{CO}$. This strengthens the $\\mathrm{M{-}C}$ bond while weakening the $\\mathrm{C{\\equiv}O}$ bond — directly measurable as a lower IR stretching frequency $\\nu(\\mathrm{CO})$.',
    formattedStatement:
      'Simultaneous ligand-to-metal $\\sigma$ donation and metal-to-ligand $\\pi^*$ back-donation couple coordination strength directly to internal ligand bond order; increasing electron density on the metal lowers $\\nu(\\mathrm{CO})$ and can trigger hapticity slip ($\\eta^5 \\to \\eta^3$) during associative attack.',
    termDictionary: [
      {symbol: 'q_{\\mathrm{eff}}', meaning: 'Effective formal charge on the metal center (more negative means stronger $\\pi^*$ donation).'},
      {symbol: '\\nu(\\mathrm{CO})', meaning: 'Infrared carbonyl stretching wavenumber (in $\\mathrm{cm^{-1}}$); free $\\mathrm{CO}$ absorbs at $2143\\;\\mathrm{cm^{-1}}$.'},
      {symbol: '\\eta^5 \\to \\eta^3', meaning: 'Ring hapticity slip: a cyclopentadienyl or indenyl ring detaches two carbons to open a $2\\,e^-$ vacant site.'},
      {symbol: '\\mu_2\\text{-CO},\\,\\mu_3\\text{-CO}', meaning: 'Bridging carbonyls sharing two or three metals; they accept more $\\pi^*$ density and shift $\\nu(\\mathrm{CO})$ even lower.'},
    ],
    steps: [
      {
        title: 'Why $\\sigma$ and $\\pi^*$ reinforce each other',
        explanation:
          'Ligand $\\sigma$ donation alone would pile negative charge onto the metal, which resists further donation. Back-donation drains that excess density into the ligand’s empty $\\pi^*$ orbitals, keeping the metal electroneutral so it can accept even more $\\sigma$ density — a mutual feedback loop called **synergic bonding**.',
      },
      {
        title: 'Reading oxidation state straight from IR $\\nu(\\mathrm{CO})$',
        explanation:
          'Because $\\pi^*$ is antibonding with respect to the $\\mathrm{C{-}O}$ bond, every electron pushed into $\\pi^*$ drops the $\\mathrm{C{-}O}$ bond order and lowers $\\nu(\\mathrm{CO})$. Across the isoelectronic $d^6$ series $[\\mathrm{V(CO)_6}]^- \\to \\mathrm{Cr(CO)_6} \\to [\\mathrm{Mn(CO)_6}]^+$, $\\nu(\\mathrm{CO})$ climbs from $\\sim 1860$ to $2000$ to $2090\\;\\mathrm{cm^{-1}}$.',
        formula: '\\mathrm{BO}(\\mathrm{C{-}O}) \\downarrow \\;\\Longrightarrow\\; \\nu(\\mathrm{CO}) \\downarrow, \\qquad \\mathrm{BO}(\\mathrm{M{-}C}) \\uparrow',
      },
      {
        title: 'Terminal vs. bridging carbonyl regions',
        explanation:
          'Terminal carbonyls typically stretch between $1850\\text{–}2120\\;\\mathrm{cm^{-1}}$. Doubly bridging $\\mu_2\\text{-CO}$ ligands receive back-donation from *two* metals and appear lower ($1750\\text{–}1860\\;\\mathrm{cm^{-1}}$), while triply bridging $\\mu_3\\text{-CO}$ ligands drop even further ($1620\\text{–}1730\\;\\mathrm{cm^{-1}}$).',
      },
      {
        title: 'The indenyl effect & $\\eta^5 \\to \\eta^3$ ring slip',
        explanation:
          'An $18\\,e^-$ complex like $\\mathrm{CpMn(CO)_3}$ cannot undergo associative attack without temporarily becoming an unfavorable $20\\,e^-$ species. By slipping its ring from $\\eta^5$ ($5\\,e^-$) to $\\eta^3$ ($3\\,e^-$), it opens a $2\\,e^-$ vacancy to stay $18\\,e^-$. Indenyl rings slip up to $10^8\\times$ faster than $\\mathrm{Cp}$ because aromaticity is restored in the fused benzene ring!',
        formula: '18\\,e^-\\;(\\eta^5) \\xrightarrow{\\text{slip}} 16\\,e^-\\;(\\eta^3) \\xrightarrow{+L} 18\\,e^-\\;(\\eta^3\\text{-adduct})',
      },
    ],
    invariantsMath: [
      'Total valence electron count is strictly conserved under either neutral (covalent) or ionic counting rules.',
      'Net $\\mathrm{M{-}L}$ bond order rises monotonically as $\\sigma$ donation and $\\pi^*$ back-donation reinforce each other.',
    ],
    boundaryLimitsMath: [
      'Weakly back-donating & non-classical limit: $\\mathrm{Ti(II)}$ in $[\\mathrm{Ti(CO)_6}]^{2+}$ is $d^2$ (very weak $\\pi^*$ donation), while true $d^0$ ions have zero $d_\\pi$ electrons. In **non-classical carbonyls** such as $[\\mathrm{Fe(CO)_6}]^{2+}$ ($\\nu(\\mathrm{CO}) \\approx 2204\\;\\mathrm{cm^{-1}}$), $\\sigma$ donation and electrostatic polarization push $\\nu(\\mathrm{CO})$ *above* free $\\mathrm{CO}$ ($2143\\;\\mathrm{cm^{-1}}$).',
      'Bridging $\\mu_2\\text{-CO}$ and $\\mu_3\\text{-CO}$: multiple metal donors push extra electron density into $\\pi^*$, shifting $\\nu(\\mathrm{CO})$ below terminal bands.',
      '$17\\,e^-$ / $19\\,e^-$ radical traps: odd-electron organometallics rapidly dimerize, abstract $\\mathrm{H}^\\bullet$, or trigger ring slippage to regain closed-shell stability.',
    ],
    useCasesMath: [
      'Ordering oxidation states and IR stretching bands across isoelectronic $[\\mathrm{V(CO)_6}]^-$, $\\mathrm{Cr(CO)_6}$, and $[\\mathrm{Mn(CO)_6}]^+$.',
      'Explaining why indenyl complexes undergo associative ligand substitution orders of magnitude faster than cyclopentadienyl analogues.',
    ],
    pitfallsMath: [
      'In neutral (covalent) electron counting, a bridging $\\mu_2\\text{-CO}$ donates **$1\\,e^-$ to each metal** ($2\\,e^-$ total across the bridge), NOT $2\\,e^-$ per metal.',
      'Do not assume higher formal oxidation state automatically eliminates $\\pi$ acceptance without checking whether ancillary ligands inject electron density onto the metal.',
    ],
  },

  orbital_quenching_soc: {
    shortTabTitle: 'Orbital Quenching & SOC',
    pageHeadline: 'Orbital Contribution & Spin-Orbit Coupling',
    leadEquation: '\\mu_{\\mathrm{eff}} = \\sqrt{4S(S+1) + L(L+1)}\\;\\mu_B \\;\\xrightarrow{\\text{quenched } L}\\; \\sqrt{u(u+2)}\\;\\mu_B',
    plainSummary:
      'The simple spin-only formula $\\mu_{\\mathrm{so}} = \\sqrt{u(u+2)}\\;\\mu_B$ assumes the ligand field completely freezes (**quenches**) orbital angular momentum $L$. That assumption fails whenever electrons can rotate symmetrically between degenerate orbitals of the same energy (a $T$ ground term in $O_h$ or $T_d$) or when heavy $4d/5d$ spin-orbit coupling ($\\zeta$) mixes excited states back in.',
    formattedStatement:
      'The spin-only formula fails when a ground state retains unquenched orbital angular momentum ($A/E$ symmetry in $O_h$ with unequal $t_{2g}$ occupancy or $T_d$ with unequal $t_2$ occupancy is quenched; $T$ terms remain unquenched) or when heavy $4d/5d$ spin-orbit coupling mixes states.',
    termDictionary: [
      {symbol: '\\zeta', meaning: 'Single-electron spin-orbit coupling constant (in $\\mathrm{cm^{-1}}$); grows sharply from $3d$ to $4d/5d$ and $4f$.'},
      {symbol: '\\mu_{\\mathrm{eff}}', meaning: 'Experimental effective magnetic moment obtained from the Curie–Weiss law $\\chi_M T$.'},
      {symbol: 'g_J', meaning: 'Landé $g$-factor governing shielded $4f$ lanthanides: $\\mu_{\\mathrm{eff}} = g_J\\sqrt{J(J+1)}\\;\\mu_B$.'},
      {symbol: 'J', meaning: 'Total angular momentum quantum number: $J = |L-S|$ (less than half-full $4f$) or $J = L+S$ (more than half-full $4f$).'},
    ],
    steps: [
      {
        title: 'The geometric rule for orbital quenching',
        explanation:
          'For an ion to carry orbital angular momentum about the $z$-axis, an electron must be able to transform one orbital into an **equivalent degenerate orbital** by a $90^\\circ$ rotation (e.g., $d_{xz} \\leftrightarrow d_{yz}$ inside $t_{2g}$). If the $t_{2g}$ set is unevenly filled ($t_{2g}^1, t_{2g}^2, t_{2g}^4, t_{2g}^5$ — giving $T$ terms), orbital motion survives and $\\mu_{\\mathrm{eff}}$ exceeds $\\mu_{\\mathrm{so}}$.',
      },
      {
        title: 'Why $A$ and $E$ terms quench $L$ in first order',
        explanation:
          'In $O_h$ complexes like $\\mathrm{Ni^{2+}}$ ($d^8, t_{2g}^6 e_g^2$, $^3A_{2g}$) or $\\mathrm{Fe^{3+}}$ ($d^5, t_{2g}^3 e_g^2$, $^6A_{1g}$), rotating $d_{xy}$ by $45^\\circ$ hits $d_{x^2-y^2}$, which is NOT degenerate (separated by $\\Delta_o$). Thus first-order orbital momentum is locked out.',
      },
      {
        title: 'Second-order spin-orbit mixing ($T_d$ $\\mathrm{Co^{2+}}$ vs. $O_h$ $\\mathrm{Ni^{2+}}$)',
        explanation:
          'Even for a quenched $A$-term ground state, spin-orbit coupling ($\zeta$) mixes a small fraction of higher-energy $T$ states back into the ground state, scaling inversely with the splitting gap $\\Delta$. Because tetrahedral $\\Delta_t$ is small, $T_d$ $[\\mathrm{CoCl_4}]^{2-}$ ($^4A_2$) jumps from $\\mu_{\\mathrm{so}} = 3.87$ up to $\\sim 4.3\\text{–}4.8\\;\\mu_B$!',
        formula: '\\mu_{\\mathrm{eff}} \\approx \\mu_{\\mathrm{so}}\\left(1 - \\frac{\\alpha\\,\\lambda}{\\Delta}\\right), \\qquad \\lambda = \\pm\\frac{\\zeta}{2S}',
      },
      {
        title: 'The shielded $4f$ lanthanide limit',
        explanation:
          'Lanthanide $4f$ orbitals sit deeply buried inside the filled $5s^2 5p^6$ shells and barely feel the ligands. Orbital angular momentum is **never quenched**, so Hund’s third rule gives $J$ and the exact Landé formula governs $\\mu_{\\mathrm{eff}}$ across the $4f$ series.',
        formula: 'g_J = 1 + \\frac{J(J+1) + S(S+1) - L(L+1)}{2J(J+1)}, \\qquad \\mu_{\\mathrm{eff}} = g_J\\sqrt{J(J+1)}\\;\\mu_B',
      },
    ],
    invariantsMath: [
      'Angular momentum coupling obeys Russell–Saunders ($L\\text{–}S$) schemes in $3d$ ions and shifts toward $j\\text{–}j$ or intermediate coupling in heavy metals.',
      'High-temperature Curie–Weiss susceptibility directly tracks the squared effective magnetic moment: $\\chi_M T \\propto \\mu_{\\mathrm{eff}}^2$.',
    ],
    boundaryLimitsMath: [
      'Quenched $A/E$ ground states (e.g., HS $d^5$ $^6A_{1g}$ and $d^8$ $^3A_{2g}$ in $O_h$): $\\mu_{\\mathrm{eff}}$ stays very close to spin-only $2\\sqrt{S(S+1)}$.',
      'Low-spin $d^6$ $\\mathrm{Co(III)}$ and $d^0/d^{10}$: zero unpaired electrons give a diamagnetic baseline (aside from tiny temperature-independent Van Vleck paramagnetism).',
      '$4f$ lanthanide limit: deep core $f$ orbitals remain unquenched, so $g_J\\sqrt{J(J+1)}$ controls magnetism rather than $\\mu_{\\mathrm{so}}$.',
    ],
    useCasesMath: [
      'Distinguishing $T_d$ $\\mathrm{Co(II)}$ ($4.3\\text{–}4.8\\;\\mu_B$) from $O_h$ $\\mathrm{Ni(II)}$ ($2.9\\text{–}3.3\\;\\mu_B$) and $O_h$ $\\mathrm{Co(II)}$ ($4.8\\text{–}5.2\\;\\mu_B$) using magnetic susceptibility.',
      'Identifying an unknown lanthanide ion by computing $J = |L - S|$ (first half of the $4f$ series) or $J = L + S$ (second half).',
    ],
    pitfallsMath: [
      'Never apply the ground-state Landé formula blindly to $\\mathrm{Sm^{3+}}$ ($4f^5$) or $\\mathrm{Eu^{3+}}$ ($4f^6$): low-lying excited $J$ levels are thermally populated at room temperature, skewing $\\mu_{\\mathrm{eff}}$ well above the $J=0$ ground-state prediction for $\\mathrm{Eu^{3+}}$.',
    ],
  },

  antiferromagnetic_exchange: {
    shortTabTitle: 'Superexchange & Clusters',
    pageHeadline: 'Superexchange & Bleaney–Bowers Singlets',
    leadEquation: '\\hat{\\mathcal{H}} = -2J\\,\\hat{\\mathbf{S}}_1 \\cdot \\hat{\\mathbf{S}}_2',
    plainSummary:
      'When two paramagnetic metals sit close together or share a bridging ligand (like acetate in copper(II) acetate paddlewheels or $\\mu$-oxo iron dimers), their electron spins interact through **superexchange**. Under the Heisenberg Hamiltonian $\\hat{\\mathcal{H}} = -2J\\,\\mathbf{S}_1\\cdot\\mathbf{S}_2$, a negative $J$ locks spins antiparallel into a diamagnetic singlet ($S=0$) at low temperature, causing $\\chi_M T$ to collapse on cooling.',
    formattedStatement:
      'In binuclear and polynuclear complexes (e.g., copper(II) acetate paddles or oxo-bridged iron dimers), bridging ligands mediate magnetic exchange $\\hat{\\mathcal{H}} = -2J\\,\\mathbf{S}_1 \\cdot \\mathbf{S}_2$, producing singlet–triplet gaps that invert Curie susceptibility at low temperature.',
    termDictionary: [
      {symbol: 'J', meaning: 'Exchange coupling constant (in $\\mathrm{cm^{-1}}$): $J < 0$ is antiferromagnetic; $J > 0$ is ferromagnetic.'},
      {symbol: '\\Delta E_{\\mathrm{ST}}', meaning: 'Singlet–triplet energy gap $E(S=1) - E(S=0) = -2J$ for a pair of $S = \\tfrac{1}{2}$ centers.'},
      {symbol: '\\chi_M T', meaning: 'Molar susceptibility times temperature (in $\\mathrm{cm^3\\,K\\,mol^{-1}}$); constant for ideal Curie paramagnets.'},
      {symbol: '\\mathrm{IVCT}', meaning: 'Intervalence charge-transfer band diagnosing electron localization in mixed-valence dimers (Robin–Day Classes I–III).'},
    ],
    steps: [
      {
        title: 'Sign convention of the Heisenberg Hamiltonian',
        explanation:
          'For two $S_1 = S_2 = \\tfrac{1}{2}$ ions (such as two $\\mathrm{Cu^{2+}}$ $d^9$ centers), coupling yields a singlet ($S_{\\mathrm{tot}} = 0$) and a triplet ($S_{\\mathrm{tot}} = 1$). Because $\\hat{\\mathbf{S}}_1\\cdot\\hat{\\mathbf{S}}_2 = \\tfrac{1}{2}[S(S+1) - S_1(S_1+1) - S_2(S_2+1)]$, the gap is strictly $E(1) - E(0) = -2J$. Thus **$J < 0$ puts the singlet lowest** (antiferromagnetic).',
        formula: 'E(S) = -J\\,[S(S+1) - S_1(S_1+1) - S_2(S_2+1)]',
      },
      {
        title: 'The Bleaney–Bowers susceptibility curve',
        explanation:
          'For an $S = \\tfrac{1}{2}$ dimer, Boltzmann averaging over the singlet (degeneracy $1$) and triplet (degeneracy $3$) produces the classic Bleaney–Bowers equation. As $T$ drops below $|2J|/k_B$, electrons depopulate the magnetic triplet into the silent singlet, bending $\\chi_M T$ down toward zero.',
        formula: '\\chi_M T = \\frac{2N_A g^2 \\mu_B^2}{k_B\\left[3 + \\exp\\!\\left(-\\dfrac{2J}{k_B T}\\right)\\right]}',
      },
      {
        title: 'The Landé interval rule for higher-spin clusters',
        explanation:
          'For pairs with $S_1 = S_2 > \\tfrac{1}{2}$ (e.g., high-spin $\\mathrm{Fe^{3+}}$ dimers with $S_i = \\tfrac{5}{2}$), the total spin ladder spans $S = 0, 1, 2, 3, 4, 5$. The energy spacing between adjacent spin states grows linearly: $E(S) - E(S-1) = -2JS$.',
      },
      {
        title: 'Mixed-valence dimers & Robin–Day classes',
        explanation:
          'In dimeric complexes containing two oxidation states (like the Creutz–Taube ion, $[(\\mathrm{NH_3)_5Ru(pyrazine)Ru(NH_3)_5}]^{5+}$), bridging overlap controls whether the odd electron stays trapped (**Class I/II**, localized $\\mathrm{Ru^{II}/Ru^{III}}$) or delocalizes equally (**Class III**, average $\\mathrm{Ru^{2.5}/Ru^{2.5}}$ with a sharp narrow IVCT band).',
      },
    ],
    invariantsMath: [
      'Total coupled spin manifold spans every integer step from $|S_1 - S_2|$ to $S_1 + S_2$.',
      'Landé interval rule sets the energy gap between adjacent total-spin levels: $\\Delta E(S, S-1) = -2JS$.',
    ],
    boundaryLimitsMath: [
      'Uncoupled limit ($J = 0$): isolated Curie paramagnets with flat $\\chi_M T$ vs. $T$ and linear $1/\\chi_M$ vs. $T$.',
      'Strong antiferromagnetic limit ($J \\ll 0$): diamagnetic $S = 0$ ground state as $T \\to 0\\;\\mathrm{K}$, with a characteristic maximum in $\\chi_M$ near $T_{\\max} \\approx |2J|/(1.6\\,k_B)$.',
      'Robin–Day Class III limit: complete symmetric delocalization across the bridge eliminates charge-trapping asymmetry.',
    ],
    useCasesMath: [
      'Explaining why copper(II) acetate monohydrate $[\\mathrm{Cu_2(OAc)_4(H_2O)_2}]$ displays $\\mu_{\\mathrm{eff}} \\approx 1.4\\;\\mu_B$ per $\\mathrm{Cu}$ at $298\\;\\mathrm{K}$ (below spin-only $1.73\\;\\mu_B$) and rises upon heating.',
      'Diagnosing strong oxo-bridge superexchange in $\\mathrm{Fe^{III}{-}O{-}Fe^{III}}$ dimers and classifying Creutz–Taube mixed-valence ions via IVCT bandwidth.',
    ],
    pitfallsMath: [
      'Never conclude that a low room-temperature $\\mu_{\\mathrm{eff}}$ in a polynuclear $\\mathrm{Cu(II)}$ or $\\mathrm{Fe(III)}$ complex means spin pairing in a mononuclear low-spin ion — always check for antiferromagnetic superexchange!',
    ],
  },

  chelate_macrocyclic_effect: {
    shortTabTitle: 'Chelate & Macrocyclic',
    pageHeadline: 'Chelate, Strain & Macrocyclic Energetics',
    leadEquation: '\\Delta G^\\circ = -RT\\ln\\beta = \\Delta H^\\circ - T\\Delta S^\\circ',
    plainSummary:
      'Replacing monodentate ligands with a multidentate **chelating** ligand boosts the formation constant $\\beta$ dramatically. The primary engine is **translational entropy**: binding one hexadentate EDTA$^{4-}$ ligand kicks off *six* water molecules, turning $2$ solute particles into $7$! However, unfavorable ring strain or HSAB mismatch can push $\\Delta H^\\circ$ positive and cancel the entropy advantage.',
    formattedStatement:
      'Multidentate substitution raises formation constants relative to monodentate analogues via translational entropy release (chelate effect), solvation/strain tuning (ring-size enthalpy), and conformational preorganization (macrocyclic and cryptate effects).',
    termDictionary: [
      {symbol: '\\kappa^n', meaning: 'Denticity symbol counting how many donor atoms from a single ligand attach to the metal ($\\kappa^1$ to $\\kappa^6$).'},
      {symbol: '\\beta', meaning: 'Overall cumulative formation constant for complex assembly ($\\log\\beta = -\\Delta G^\\circ / 5.708$ at $298\\;\\mathrm{K}$).'},
      {symbol: '\\Delta S^\\circ', meaning: 'Standard reaction entropy — rises strongly whenever net dissolved particle count increases.'},
      {symbol: '\\alpha_{\\mathrm{Y}^{4-}}', meaning: 'Fraction of free EDTA in the fully deprotonated form at a given pH; defines conditional constant $K_f\' = \\alpha_{\\mathrm{Y}^{4-}} K_f$.'},
    ],
    steps: [
      {
        title: 'Counting net translational entropy release',
        explanation:
          'Consider substituting $n$ monodentate aqua ligands with **one** $\\kappa^n$ chelate ligand: $[\\mathrm{M(H_2O)_6}] + \\mathrm{L} \\rightleftharpoons [\\mathrm{M(H_2O)_{6-n}L}] + n\\,\\mathrm{H_2O}$. Going from $2$ reactant particles to $1 + n$ product particles releases **$(n - 1)$ net molecules**, creating a large favorable $-T\\Delta S^\\circ$ driving force.',
        formula: '\\Delta n_{\\mathrm{particles}} = (1 + n) - 2 = n - 1',
      },
      {
        title: 'When ring size & strain fight entropy',
        explanation:
          'Five-membered chelate rings (like *en* or EDTA) match ideal octahedral $90^\\circ$ bite angles with minimal strain. Four-membered rings suffer severe angular compression and $>7$-membered rings lose conformational entropy; drag the **ring strain** slider upward to watch positive $\\Delta H^\\circ$ erode $\\log\\beta$.',
      },
      {
        title: 'Macrocyclic & cryptate preorganization',
        explanation:
          'An open-chain ligand (like trien) pays an entropic cost to wrap around a metal ion, losing rotational freedom. A cyclic **macrocycle** (like cyclam or a crown ether) or bicyclic **cryptand** is already *preorganized* into the binding pocket — lowering desolvation and conformational penalties to boost $\\log\\beta$ by another $10^3\\text{–}10^5\\times$!',
      },
      {
        title: 'Conditional constants in real pH buffers (EDTA)',
        explanation:
          'In acidic solution, EDTA is protonated ($\\mathrm{H_2Y^{2-}}, \\mathrm{H_3Y^-}$), leaving only a tiny fraction $\\alpha_{\\mathrm{Y}^{4-}}$ ready to bind. Multiplying $K_f$ by $\\alpha_{\\mathrm{Y}^{4-}}$ yields the effective conditional stability constant $K_f\'$ at that pH.',
        formula: 'K_f\' = \\alpha_{\\mathrm{Y}^{4-}}(\\mathrm{pH})\\cdot K_f',
      },
    ],
    invariantsMath: [
      'Fundamental thermodynamic identity: $\\Delta G^\\circ = -RT\\ln\\beta = \\Delta H^\\circ - T\\Delta S^\\circ$ holds across every cycle.',
      'Donor-count stoichiometry must match identically when comparing monodentate $\\log\\beta_n$ against chelate $\\log K_{\\mathrm{chelate}}$.',
    ],
    boundaryLimitsMath: [
      'Strained $4$-membered or floppy $>7$-membered rings: enthalpic strain penalties can shrink or even invert the chelate effect.',
      'HSAB mismatch limit (e.g., hard $\\mathrm{F^-}$ vs. soft $\\mathrm{I^-}$ on Class-B $\\mathrm{Pt^{2+}}$): strong enthalpic bonding preference overrides purely entropic chelation.',
    ],
    useCasesMath: [
      'Solving EDTA complexometric titration equilibria using conditional constants $K_f\' = \\alpha_{\\mathrm{Y}^{4-}} K_f$.',
      'Explaining size-matched crown-ether and cryptand selectivity across $\\mathrm{Li^+, Na^+, K^+}$ separations.',
    ],
    pitfallsMath: [
      'Never compare raw $\\log\\beta$ values of complexes with different total numbers of donor atoms or standard-state concentration units without normalizing stoichiometry.',
    ],
  },

  linkage_and_ct_spectra: {
    shortTabTitle: 'Linkage & CT Spectra',
    pageHeadline: 'Ambidentate Linkage & Charge-Transfer Bands',
    leadEquation: '\\mathrm{M{-}NCS}\\;(\\text{hard}) \\;\\rightleftharpoons\\; \\mathrm{M{-}SCN}\\;(\\text{soft}), \\qquad \\varepsilon_{\\mathrm{CT}} \\gg \\varepsilon_{d\\text{–}d}',
    plainSummary:
      'An **ambidentate ligand** (such as $\\mathrm{SCN^-}$ or $\\mathrm{NO_2^-}$) has two distinct donor atoms that yield *linkage isomers* sharing the exact same empirical formula. Separately, **charge-transfer (CT) transitions** move an electron from ligand to metal (LMCT) or metal to ligand (MLCT) — completely bypassing the Laporte rule to produce colossal absorptivities ($\\varepsilon \\sim 10^3\\text{–}10^5$) that completely mask faint $d\\text{–}d$ bands.',
    formattedStatement:
      'Ambidentate ligands ($\\mathrm{SCN^-/NCS^-}$, $\\mathrm{NO_2^-/ONO^-}$) switch binding site under steric, HSAB, or photochemical control, while charge-transfer transitions ($\\mathrm{MLCT, LMCT}$) bypass Laporte parity restrictions to produce intense bands that mask weak $d\\text{–}d$ absorptions.',
    termDictionary: [
      {symbol: '\\mathrm{LMCT\\,/\\,MLCT}', meaning: 'Ligand-to-Metal (oxidizing metal + reducing ligand) vs. Metal-to-Ligand (reducing metal + $\\pi^*$ ligand) charge transfer.'},
      {symbol: '\\varepsilon_{\\mathrm{CT}}', meaning: 'Charge-transfer molar absorptivity ($10^3\\text{–}10^5\\;\\mathrm{M^{-1}cm^{-1}}$) — typically $100\\text{–}1000\\times$ stronger than $d\\text{–}d$ bands.'},
      {symbol: '\\nu(\\mathrm{CN}),\\,\\nu(\\mathrm{CS})', meaning: 'Diagnostic IR stretching bands distinguishing linear N-bound $\\mathrm{M{-}NCS}$ from bent S-bound $\\mathrm{M{-}SCN}$.'},
      {symbol: '\\mathrm{HSAB}', meaning: 'Hard–Soft Acid–Base principle: hard metals prefer hard $\\mathrm{N/O}$ donors; soft metals prefer soft $\\mathrm{S}$ donors.'},
    ],
    steps: [
      {
        title: 'HSAB and steric switching of thiocyanate',
        explanation:
          'Hard Class-A metals ($\\mathrm{Co^{3+}, Cr^{3+}, Fe^{3+}}$) bind the smaller, harder **nitrogen** atom in a nearly linear geometry ($\\mathrm{M{-}N{\\equiv}C{-}S}$, $\\sim 175^\\circ$). Soft Class-B metals ($\\mathrm{Pt^{2+}, Hg^{2+}, Ag^+}$) prefer the polarizable **sulfur** atom in a bent geometry ($\\mathrm{M{-}S{-}C{\\equiv}N}$, $\\sim 105^\\circ$). Bulky spectator ligands can also force a linear N-bound isomer for steric relief.',
      },
      {
        title: 'Diagnosing M–NCS vs. M–SCN by IR spectroscopy',
        explanation:
          'Two IR bands nail the isomer immediately: $\\nu(\\mathrm{C{-}S})$ drops dramatically from $780\\text{–}860\\;\\mathrm{cm^{-1}}$ in N-bound $\\mathrm{M{-}NCS}$ (more $\\mathrm{C{=}S}$ character) down to $690\\text{–}720\\;\\mathrm{cm^{-1}}$ in S-bound $\\mathrm{M{-}SCN}$ (single $\\mathrm{C{-}S}$ bond), while $\\nu(\\mathrm{C{\\equiv}N})$ shifts above $2100\\;\\mathrm{cm^{-1}}$ for S-bound complexes.',
      },
      {
        title: 'Why CT bands bypass the Laporte rule',
        explanation:
          'A $d\\text{–}d$ transition jumps between two even ($g$) orbitals on the same atom and is parity-forbidden ($\\varepsilon \\approx 5\\text{–}50$). A charge-transfer jump moves an electron across **different orbital parities** ($\\text{ligand } p \\to \\text{metal } d$ or $d \\to \\pi^*$), making it both **Laporte-allowed and spin-allowed** ($\\varepsilon \\approx 10^3\\text{–}10^5$).',
      },
      {
        title: 'Why $\\mathrm{MnO_4^-}$ is purple while $\\mathrm{CrO_4^{2-}}$ is yellow',
        explanation:
          'Both ions are formally **$d^0$** with *zero* $d\\text{–}d$ electrons! Their vivid colors are pure $\\mathrm{O^{2-} \\to M}$ **LMCT** bands. Because $\\mathrm{Mn^{VII}}$ is a stronger oxidant than $\\mathrm{Cr^{VI}}$, its empty $d$ orbitals sit lower in energy, shrinking the LMCT gap from violet-blue ($\\sim 375\\;\\mathrm{nm}$ in chromate, appearing yellow) into green ($\\sim 525\\;\\mathrm{nm}$ in permanganate, appearing intense purple).',
      },
    ],
    invariantsMath: [
      'Empirical formula, formal oxidation state, and coordination number remain strictly invariant across linkage isomers.',
      'Transition dipole intensity scales directly with spatial overlap between donor and acceptor orbitals.',
    ],
    boundaryLimitsMath: [
      '$d^0$ and $d^{10}$ complexes (e.g., $[\\mathrm{MnO_4}]^-$, $[\\mathrm{CrO_4}]^{2-}$, $[\\mathrm{HgI_4}]^{2-}$): zero $d\\text{–}d$ transitions — color is $100\\%$ charge-transfer driven.',
      'Photoinduced linkage isomerism (e.g., metastable nitrito $-\\mathrm{ONO}$ vs. nitro $-\\mathrm{NO_2}$ traps): cryogenic return rate follows the thermal isomerization barrier.',
    ],
    useCasesMath: [
      'Using $\\nu(\\mathrm{CN})$ and $\\nu(\\mathrm{CS})$ IR signatures to prove whether a thiocyanate complex is $\\mathrm{M{-}SCN}$ or $\\mathrm{M{-}NCS}$.',
      'Explaining the color shift from yellow $[\\mathrm{CrO_4}]^{2-}$ to intense purple $[\\mathrm{MnO_4}]^-$ across formal $d^0$ oxoanions.',
    ],
    pitfallsMath: [
      'Never attribute the vivid color of $\\mathrm{MnO_4^-}$, $\\mathrm{CrO_4^{2-}}$, or $\\mathrm{Fe(SCN)^{2+}}$ to $d\\text{–}d$ ligand-field splitting.',
    ],
  },
};

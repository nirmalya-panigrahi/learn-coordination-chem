export type DonorKind = 'hard' | 'soft' | 'carbon';

export interface LigandNode {
  label: string;
  kind?: DonorKind;
}

export type DiagramSpec =
  | {
      kind: 'octahedral';
      metal: string;
      ligands: [string, string, string, string, string, string]; // [top, bottom, left, right, back, front]
      elongatedAxial?: boolean;
      axialDoubleBond?: boolean;
      caption: string;
      note?: string;
    }
  | {
      kind: 'tetrahedral';
      metal: string;
      ligands: [string, string, string, string]; // [top, left, frontRight, backRight]
      caption: string;
      note?: string;
    }
  | {
      kind: 'square_planar';
      metal: string;
      ligands: [string, string, string, string]; // [TL, TR, BR, BL]
      sideOnAlkene?: boolean;
      hBondedRing?: boolean;
      caption: string;
      note?: string;
    }
  | {
      kind: 'linear';
      metal: string;
      ligands: [string, string];
      actinylRing?: boolean;
      caption: string;
      note?: string;
    }
  | {
      kind: 'five_coord';
      metal: string;
      variant: 'spy' | 'tbp';
      ligands: [string, string, string, string, string];
      caption: string;
      note?: string;
    }
  | {
      kind: 'tris_chelate';
      metal: string;
      donorPair: [string, string];
      ringLabel: string;
      facMer?: 'fac' | 'delta' | 'tris';
      caption: string;
      note?: string;
    }
  | {
      kind: 'sandwich';
      metal: string;
      ringLabel: string;
      ringSides: 5 | 8 | 4;
      bent?: boolean;
      extraLigands?: [string, string];
      caption: string;
      note?: string;
    }
  | {
      kind: 'paddlewheel';
      metal: string;
      bridgeLabel: string;
      axialLabel?: string;
      bondOrder: 1 | 4;
      eclipsed?: boolean;
      caption: string;
      note?: string;
    }
  | {
      kind: 'bridged_dimer';
      metal: string;
      variant: 'unbridged_co' | 'sulfide_no' | 'pyrazine' | 'peroxo';
      caption: string;
      note?: string;
    }
  | {
      kind: 'macrocycle';
      metal: string;
      variant: 'chlorin' | 'heme_o2' | 'crown';
      caption: string;
      note?: string;
    }
  | {
      kind: 'high_cn';
      metal: string;
      cn: 7 | 8 | 9 | 12;
      ligandLabel: string;
      caption: string;
      note?: string;
    }
  | {
      kind: 'cluster';
      metal: string;
      variant:
        | 'cubane_fe4s4'
        | 'roussin_black'
        | 'os3_triangle'
        | 'oxo_tetra'
        | 'm6_octa'
        | 'keggin'
        | 'au55'
        | 'mx_chain';
      caption: string;
      note?: string;
    };

export function classifyDonor(raw: string): DonorKind {
  const s = raw.replace(/[⁻⁺₀₁₂₃₄₅₆₇₈₉²³]/g, '');
  if (
    /^(CO|H|CH|Me|Cp|COT|C2H4|COD|C=C|C|pz|bpy|ppy|BDC|Pc|phen|CN|N2|dmg)/.test(s)
  ) {
    return 'carbon';
  }
  if (/^(Cl|Br|I|S|SR|SCys|P|PCy|PPh|tu)/.test(s)) {
    return 'soft';
  }
  return 'hard';
}

export const COMPOUND_DIAGRAMS: Record<string, DiagramSpec> = {
  // === s-block & p-block ===
  k_18_crown_6_plus: {
    kind: 'macrocycle',
    metal: 'K⁺',
    variant: 'crown',
    caption: 'Macrocyclic 18-Crown-6 Cavity (D₃d)',
    note: 'Six ether O donors match K⁺ ionic diameter (~276 pm).',
  },
  be4_o_oac_6: {
    kind: 'cluster',
    metal: 'Be',
    variant: 'oxo_tetra',
    caption: 'Oxo-Centered Tetrahedron [Be₄(μ₄-O)(OAc)₆]',
    note: 'Six bridging carboxylates span all six Td edges.',
  },
  mg_chlorophyll: {
    kind: 'macrocycle',
    metal: 'Mg',
    variant: 'chlorin',
    caption: 'Chlorin Macrocycle Core (N₄ + axial L)',
    note: 'Reduced porphyrin ring with intense π→π* Soret/Q bands.',
  },
  al_oxine_3: {
    kind: 'tris_chelate',
    metal: 'Al',
    donorPair: ['N', 'O'],
    ringLabel: 'oxine',
    facMer: 'fac',
    caption: 'Octahedral Tris-Chelate Alq₃ (fac / mer)',
    note: 'Three bidentate N,O oxinate chelates around closed-shell Al³⁺.',
  },
  ga_dota_imaging: {
    kind: 'high_cn',
    metal: 'Ga',
    cn: 8,
    ligandLabel: 'DOTA/NOTA',
    caption: 'Macrocyclic Chelate Cage (CN = 6–8)',
    note: 'Preorganized N₄O₄ macrocycle yields high kinetic stability.',
  },
  in_cl5_2minus: {
    kind: 'five_coord',
    metal: 'In',
    variant: 'spy',
    ligands: ['Cl', 'Cl', 'Cl', 'Cl', 'Cl'],
    caption: 'Square Pyramidal [InCl₅]²⁻ (C₄v)',
    note: 'Crystal packing favors C₄v SPY over D₃h TBP.',
  },
  sn_cl6_2minus: {
    kind: 'octahedral',
    metal: 'Sn',
    ligands: ['Cl', 'Cl', 'Cl', 'Cl', 'Cl', 'Cl'],
    caption: 'Regular Octahedral [SnCl₆]²⁻ (Oₕ)',
    note: 'Strict IR/Raman mutual exclusion confirms inversion center i.',
  },
  sb_f6_minus: {
    kind: 'octahedral',
    metal: 'Sb',
    ligands: ['F', 'F', 'F', 'F', 'F', 'F'],
    caption: 'Weakly Coordinating [SbF₆]⁻ (Oₕ)',
    note: 'Symmetrical fluoroantimonate counteranion resists hydrolysis.',
  },
  te_cl6_2minus: {
    kind: 'octahedral',
    metal: 'Te',
    ligands: ['Cl', 'Cl', 'Cl', 'Cl', 'Cl', 'Cl'],
    caption: 'Regular Octahedral [TeCl₆]²⁻ (Oₕ)',
    note: 'Stereochemically inactive 5s² lone pair keeps six equal Te–Cl bonds.',
  },
  pb_edta_2minus: {
    kind: 'high_cn',
    metal: 'Pb',
    cn: 7,
    ligandLabel: 'EDTA',
    caption: 'Hexadentate Chelate [Pb(EDTA)]²⁻ (Cs)',
    note: '6s² lone pair creates an open hemidirected gap.',
  },
  bi_i4_minus: {
    kind: 'tetrahedral',
    metal: 'Bi',
    ligands: ['I', 'I', 'I', 'I'],
    caption: 'Iodobismuthate(III) [BiI₄]⁻ / [BiI₆]³⁻',
    note: 'Soft iodide donors produce intense orange-red I→Bi LMCT.',
  },

  // === 3d metals ===
  sc_h2o_6_3plus: {
    kind: 'octahedral',
    metal: 'Sc',
    ligands: ['H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O'],
    caption: 'Hard d⁰ Octahedral Aqua Ion (Oₕ)',
  },
  ti_h2o_6_3plus: {
    kind: 'octahedral',
    metal: 'Ti',
    ligands: ['H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O'],
    caption: 'Octahedral d¹ Aqua Ion [Ti(H₂O)₆]³⁺ (Oₕ)',
    note: 'Excited $^2E_g$ Jahn-Teller effect broadens the purple band.',
  },
  ti_cp2_cl2: {
    kind: 'sandwich',
    metal: 'Ti',
    ringLabel: 'η⁵-Cp',
    ringSides: 5,
    bent: true,
    extraLigands: ['Cl', 'Cl'],
    caption: '16e⁻ Bent Metallocene Cp₂TiCl₂ (C₂v)',
    note: 'Red Cl→Ti LMCT chromophore on closed-shell d⁰ Ti(IV).',
  },
  vo_h2o_5_2plus: {
    kind: 'octahedral',
    metal: 'V',
    ligands: ['O', 'H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O'],
    axialDoubleBond: true,
    elongatedAxial: true,
    caption: 'Tetragonally Distorted Vanadyl (C₄v)',
    note: 'Short V=O bond (~1.6 Å) lengthens the trans axial water.',
  },
  v_h2o_6_2plus: {
    kind: 'octahedral',
    metal: 'V',
    ligands: ['H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O'],
    caption: 'Octahedral d³ Aqua Ion [V(H₂O)₆]²⁺ (Oₕ)',
    note: 'Inert t₂g³ configuration with strong reducing power.',
  },
  v_co_6: {
    kind: 'octahedral',
    metal: 'V',
    ligands: ['CO', 'CO', 'CO', 'CO', 'CO', 'CO'],
    caption: '17e⁻ Paramagnetic Carbonyl [V(CO)₆] (Oₕ)',
    note: 'Monomeric radical stabilized by steric bulk and CO π* acceptance.',
  },
  cr_h2o_6_3plus: {
    kind: 'octahedral',
    metal: 'Cr',
    ligands: ['H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O'],
    caption: 'Inert d³ Octahedral [Cr(H₂O)₆]³⁺ (Oₕ)',
    note: 'Lowest d–d band directly measures Δ₀.',
  },
  cr_co_6: {
    kind: 'octahedral',
    metal: 'Cr',
    ligands: ['CO', 'CO', 'CO', 'CO', 'CO', 'CO'],
    caption: '18e⁻ Octahedral [Cr(CO)₆] (Oₕ)',
    note: 'Single IR-active T₁u CO stretch shifted below 2143 cm⁻¹.',
  },
  cr_o4_2minus: {
    kind: 'tetrahedral',
    metal: 'Cr',
    ligands: ['O', 'O', 'O', 'O'],
    caption: 'Tetrahedral d⁰ Oxoanion [CrO₄]²⁻ (Td)',
    note: 'No d electrons; yellow/orange color arises solely from O→Cr LMCT.',
  },
  mno4_minus: {
    kind: 'tetrahedral',
    metal: 'Mn',
    ligands: ['O', 'O', 'O', 'O'],
    caption: 'Tetrahedral d⁰ Permanganate [MnO₄]⁻ (Td)',
    note: 'Intense purple LMCT despite diamagnetic d⁰ center.',
  },
  mn_h2o_6_2plus: {
    kind: 'octahedral',
    metal: 'Mn',
    ligands: ['H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O'],
    caption: 'High-Spin d⁵ [Mn(H₂O)₆]²⁺ (Oₕ)',
    note: 'All d–d bands are both spin- and Laporte-forbidden (pale pink).',
  },
  mn2_co_10: {
    kind: 'bridged_dimer',
    metal: 'Mn',
    variant: 'unbridged_co',
    caption: 'Unbridged 18e⁻ Dimer [Mn₂(CO)₁₀] (D₄d)',
    note: 'Staggered CO shells linked by a direct Mn–Mn single bond.',
  },
  fe_cn_6_3minus: {
    kind: 'octahedral',
    metal: 'Fe',
    ligands: ['CN', 'CN', 'CN', 'CN', 'CN', 'CN'],
    caption: 'Low-Spin Hexacyanoferrate [Fe(CN)₆]³⁻/⁴⁻ (Oₕ)',
    note: 'Strong π-acceptor CN⁻ locks low-spin configuration.',
  },
  fe_c5h5_2: {
    kind: 'sandwich',
    metal: 'Fe',
    ringLabel: 'η⁵-Cp',
    ringSides: 5,
    caption: '18e⁻ Ferrocene Sandwich [Fe(η⁵-C₅H₅)₂]',
    note: 'Canonical metallocene redox standard (Fc/Fc⁺).',
  },
  fe_heme_b: {
    kind: 'macrocycle',
    metal: 'Fe',
    variant: 'heme_o2',
    caption: 'Oxyheme Core with Bent End-On O₂',
    note: 'Spin switch pulls Fe(II) into the N₄ porphyrin plane.',
  },
  fe_brown_ring_no: {
    kind: 'octahedral',
    metal: 'Fe',
    ligands: ['NO', 'H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O'],
    caption: 'Brown-Ring {FeNO}⁷ Complex [Fe(H₂O)₅(NO)]²⁺',
    note: 'HS Fe(III) antiferromagnetically coupled to NO⁻ gives S = 3/2.',
  },
  roussin_red_salt_dianion: {
    kind: 'bridged_dimer',
    metal: 'Fe',
    variant: 'sulfide_no',
    caption: "Roussin's Red Dianion [Fe₂(μ-S)₂(NO)₄]²⁻",
    note: 'Sulfide-bridged {Fe(NO)₂}₉ dimer with diamagnetic pairing.',
  },
  roussin_black_salt_anion: {
    kind: 'cluster',
    metal: 'Fe',
    variant: 'roussin_black',
    caption: "Roussin's Black Anion [Fe₄(μ₃-S)₃(NO)₇]⁻ (C₃v)",
    note: '1 apical {Fe(NO)}⁷ + 3 basal {Fe(NO)₂}⁹ centers.',
  },
  fe4s4_ferredoxin: {
    kind: 'cluster',
    metal: 'Fe',
    variant: 'cubane_fe4s4',
    caption: 'Ferredoxin Cubane [Fe₄(μ₃-S)₄(SCys)₄]²⁻/³⁻',
    note: 'Superexchange pairs high-spin Fe sites into S = 0 / ½.',
  },
  fe_edta_masking: {
    kind: 'high_cn',
    metal: 'Fe',
    cn: 7,
    ligandLabel: 'EDTA',
    caption: '7-Coord Chelate [Fe(EDTA)]⁻ (C₂v)',
    note: 'Hexadentate EDTA plus axial water masks Fe(III) vs Fe(OH)₃.',
  },
  co_nh3_5cl_2plus: {
    kind: 'octahedral',
    metal: 'Co',
    ligands: ['Cl', 'NH₃', 'NH₃', 'NH₃', 'NH₃', 'NH₃'],
    caption: 'Inert d⁶ [Co(NH₃)₅Cl]²⁺ (C₄v)',
    note: 'Cl⁻ bridge mediates Taube inner-sphere electron transfer.',
  },
  co_cl4_2minus: {
    kind: 'tetrahedral',
    metal: 'Co',
    ligands: ['Cl', 'Cl', 'Cl', 'Cl'],
    caption: 'Tetrahedral High-Spin d⁷ [CoCl₄]²⁻ (Td)',
    note: 'No inversion center relaxes Laporte rule → intense blue color.',
  },
  co_co_3_no: {
    kind: 'tetrahedral',
    metal: 'Co',
    ligands: ['NO⁺', 'CO', 'CO', 'CO'],
    caption: '18e⁻ Pseudotetrahedral [Co(CO)₃(NO)]',
    note: 'Linear Co–N–O acts as a 3e⁻ NO⁺ donor.',
  },
  co_nh3_5_no2_vs_ono: {
    kind: 'octahedral',
    metal: 'Co',
    ligands: ['NO₂/ONO', 'NH₃', 'NH₃', 'NH₃', 'NH₃', 'NH₃'],
    caption: 'Linkage Pair: Nitro (–NO₂) vs. Nitrito (–ONO)',
    note: 'Switching N vs. O donor shifts Δ₀ (yellow-brown vs. red-pink).',
  },
  co_en_3_delta_lambda: {
    kind: 'tris_chelate',
    metal: 'Co',
    donorPair: ['N', 'N'],
    ringLabel: 'en',
    facMer: 'delta',
    caption: 'Propeller Enantiomers Δ / Λ-[Co(en)₃]³⁺ (D₃)',
    note: 'No inversion or mirror plane — opposite CD Cotton effects.',
  },
  co_nh3_4_cl2_plus_hydration_pair: {
    kind: 'octahedral',
    metal: 'Co',
    ligands: ['Cl / H₂O', 'NH₃', 'NH₃', 'NH₃', 'NH₃', 'NH₃'],
    caption: 'Ionization Pair: 2 vs. 3 Outer-Sphere Cl⁻',
    note: 'Immediate AgNO₃ yields 2 mol vs. 3 mol AgCl per complex.',
  },
  ni_h2o_6_2plus: {
    kind: 'octahedral',
    metal: 'Ni',
    ligands: ['H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O'],
    caption: 'Octahedral d⁸ [Ni(H₂O)₆]²⁺ (Oₕ)',
    note: 'No Oh spin crossover; triplet S = 1 ground state.',
  },
  ni_dmg_2: {
    kind: 'square_planar',
    metal: 'Ni',
    ligands: ['N', 'N', 'N', 'N'],
    hBondedRing: true,
    caption: 'Square-Planar [Ni(dmgH)₂] (D₂h)',
    note: 'Intramolecular O–H···O bridges stabilize bright red planar rings.',
  },
  ni_cod_2: {
    kind: 'tetrahedral',
    metal: 'Ni',
    ligands: ['C=C', 'C=C', 'C=C', 'C=C'],
    caption: '18e⁻ Diolefin [Ni(η²:η²-COD)₂]',
    note: 'Back-donation into two chelating cyclooctadiene π* orbitals.',
  },
  cu_h2o_6_2plus: {
    kind: 'octahedral',
    metal: 'Cu',
    ligands: ['H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O'],
    elongatedAxial: true,
    caption: 'Jahn-Teller Elongated d⁹ [Cu(H₂O)₆]²⁺ (D₄h)',
    note: 'Axial Cu–O bonds lengthen relative to four equatorial waters (4+2).',
  },
  cu2_oac_4_l2: {
    kind: 'paddlewheel',
    metal: 'Cu',
    bridgeLabel: 'OAc',
    axialLabel: 'H₂O',
    bondOrder: 1,
    caption: 'Copper Acetate Paddlewheel [Cu₂(μ-OAc)₄(H₂O)₂]',
    note: 'Superexchange through carboxylates gives Bleaney–Bowers coupling.',
  },
  cu_tren_cl_plus: {
    kind: 'five_coord',
    metal: 'Cu',
    variant: 'tbp',
    ligands: ['Cl', 'N', 'N', 'N', 'N'],
    caption: 'Trigonal Bipyramidal [Cu(tren)Cl]⁺ (C₃v)',
    note: 'Tripodal cage locks $d_{z^2}$ highest, inverting the EPR g-tensor.',
  },
  hemocyanin_oxy_cu2o2: {
    kind: 'bridged_dimer',
    metal: 'Cu',
    variant: 'peroxo',
    caption: 'Oxyhemocyanin Side-On [Cu₂(μ-η²:η²-O₂)]²⁺',
    note: 'Strong superexchange renders two d⁹ Cu(II) ions EPR-silent.',
  },
  zn_d10_complexes: {
    kind: 'tetrahedral',
    metal: 'Zn',
    ligands: ['NH₃', 'NH₃', 'NH₃', 'NH₃'],
    caption: 'Closed-Shell d¹⁰ Tetrahedral [ZnL₄]²⁺ (Td)',
    note: 'Colorless and diamagnetic with rapid ligand exchange.',
  },
  mof_5_zn4o_bdc3: {
    kind: 'cluster',
    metal: 'Zn',
    variant: 'oxo_tetra',
    caption: 'MOF-5 Node [Zn₄(μ₄-O)(BDC)₃]ₙ (Td node)',
    note: 'Dicarboxylate BDC linkers extend tetrahedral nodes into a cubic lattice.',
  },

  // === 4d & 5d metals ===
  y_h2o_8_3plus: {
    kind: 'high_cn',
    metal: 'Y',
    cn: 8,
    ligandLabel: 'H₂O',
    caption: 'Square Antiprism [Y(H₂O)₈]³⁺ (CN = 8)',
    note: 'd⁰ pseudo-lanthanide ion mimics Ho³⁺/Er³⁺ radius.',
  },
  zr_cp2_cl2: {
    kind: 'sandwich',
    metal: 'Zr',
    ringLabel: 'η⁵-Cp',
    ringSides: 5,
    bent: true,
    extraLigands: ['Cl', 'Cl'],
    caption: '16e⁻ Bent Metallocene Cp₂ZrCl₂ (C₂v)',
    note: 'Oxophilic d⁰ precatalyst; nearly identical radius to Hf analogue.',
  },
  nb6_cl12_2plus: {
    kind: 'cluster',
    metal: 'Nb',
    variant: 'm6_octa',
    caption: 'Edge-Bridged Cluster [Nb₆(μ-Cl)₁₂]²⁺',
    note: '16 cluster bonding electrons hold the M₆ octahedron intact.',
  },
  nb_f7_2minus: {
    kind: 'high_cn',
    metal: 'Nb',
    cn: 7,
    ligandLabel: 'F',
    caption: '7-Coord Capped Prism [NbF₇]²⁻',
    note: 'Fluxional ¹⁹F NMR reveals fast polytopal rearrangement.',
  },
  mo2_oac_4: {
    kind: 'paddlewheel',
    metal: 'Mo',
    bridgeLabel: 'OAc',
    bondOrder: 4,
    caption: 'Quadruple-Bonded [Mo₂(μ-OAc)₄] (D₄h)',
    note: 'σ²π⁴δ² configuration gives ultra-short Mo–Mo bond (~2.1 Å).',
  },
  mo_co_6: {
    kind: 'octahedral',
    metal: 'Mo',
    ligands: ['CO', 'CO', 'CO', 'CO', 'CO', 'CO'],
    caption: '18e⁻ Octahedral [Mo(CO)₆] (Oₕ)',
    note: '4d π back-donation intermediate between Cr and W.',
  },
  pmo12_o40_3minus: {
    kind: 'cluster',
    metal: 'Mo',
    variant: 'keggin',
    caption: 'Keggin Cluster [PMo₁₂O₄₀]³⁻ (Td)',
    note: 'Central PO₄ core surrounded by 12 corner/edge-shared MoO₆ units.',
  },
  tco4_minus: {
    kind: 'tetrahedral',
    metal: 'Tc',
    ligands: ['O', 'O', 'O', 'O'],
    caption: 'Tetrahedral d⁰ Pertechnetate [TcO₄]⁻ (Td)',
    note: 'Reduction unlocks chelation for radiopharmaceutical imaging.',
  },
  ru_bpy_3_2plus: {
    kind: 'tris_chelate',
    metal: 'Ru',
    donorPair: ['N', 'N'],
    ringLabel: 'bpy',
    facMer: 'delta',
    caption: 'Photoredox Catalyst [Ru(bpy)₃]²⁺ (D₃)',
    note: 'Intense ~452 nm MLCT generates long-lived ³MLCT state.',
  },
  creutz_taube_ion: {
    kind: 'bridged_dimer',
    metal: 'Ru',
    variant: 'pyrazine',
    caption: 'Mixed-Valence Creutz–Taube Ion (Class III)',
    note: 'Pyrazine bridge delocalizes +2.5 oxidation state across both Ru sites.',
  },
  grubbs_gen1_ru_alkylidene: {
    kind: 'five_coord',
    metal: 'Ru',
    variant: 'spy',
    ligands: ['=CHPh', 'Cl', 'PCy₃', 'Cl', 'PCy₃'],
    caption: '16e⁻ Square Pyramidal Grubbs Gen-1 Core',
    note: 'PCy₃ dissociation opens a 14e⁻ olefin metathesis site.',
  },
  wilkinson_catalyst: {
    kind: 'square_planar',
    metal: 'Rh',
    ligands: ['Cl', 'PPh₃', 'PPh₃', 'PPh₃'],
    caption: "16e⁻ Wilkinson's Catalyst [RhCl(PPh₃)₃]",
    note: 'Loses one PPh₃ to 14e⁻ prior to H₂ oxidative addition.',
  },
  pd_cl4_2minus: {
    kind: 'square_planar',
    metal: 'Pd',
    ligands: ['Cl', 'Cl', 'Cl', 'Cl'],
    caption: 'Square-Planar 4d⁸ [PdCl₄]²⁻ (D₄h)',
    note: 'Substitutes orders of magnitude faster than 5d [PtCl₄]²⁻.',
  },
  ag_nh3_2_plus: {
    kind: 'linear',
    metal: 'Ag',
    ligands: ['NH₃', 'NH₃'],
    caption: 'Linear 4d¹⁰ [Ag(NH₃)₂]⁺ (D∞h)',
    note: 'Driven by $s\\text{–}d_{z^2}$ hybridization.',
  },
  cd_cn_4_2minus: {
    kind: 'tetrahedral',
    metal: 'Cd',
    ligands: ['CN', 'CN', 'CN', 'CN'],
    caption: 'Tetrahedral 4d¹⁰ [Cd(CN)₄]²⁻ (Td)',
    note: 'Soft-acid preference for CN⁻/thiolates over harder Zn(II).',
  },
  hf_cl4_thf2: {
    kind: 'octahedral',
    metal: 'Hf',
    ligands: ['Cl', 'Cl', 'THF', 'Cl', 'THF', 'Cl'],
    caption: 'Octahedral d⁰ [HfCl₄(THF)₂] (cis-THF)',
    note: 'Lanthanide contraction makes Hf–Cl ≈ Zr–Cl.',
  },
  ta_cp2_me_ch2: {
    kind: 'sandwich',
    metal: 'Ta',
    ringLabel: 'η⁵-Cp',
    ringSides: 5,
    bent: true,
    extraLigands: ['CH₃', '=CH₂'],
    caption: '18e⁻ Schrock Alkylidene Cp₂Ta(Me)(=CH₂)',
    note: 'Early d⁰ metal creates a nucleophilic carbene carbon.',
  },
  w_co_6: {
    kind: 'octahedral',
    metal: 'W',
    ligands: ['CO', 'CO', 'CO', 'CO', 'CO', 'CO'],
    caption: '18e⁻ Octahedral [W(CO)₆] (Oₕ)',
    note: 'Strongest 5d π back-donation in Group 6 triad.',
  },
  re2_cl8_2minus: {
    kind: 'paddlewheel',
    metal: 'Re',
    bridgeLabel: 'Cl',
    bondOrder: 4,
    eclipsed: true,
    caption: 'Eclipsed Quadruple-Bonded [Re₂Cl₈]²⁻ (D₄h)',
    note: 'Eclipsed chlorides maximize lateral δ-bond overlap.',
  },
  re_h9_2minus: {
    kind: 'high_cn',
    metal: 'Re',
    cn: 9,
    ligandLabel: 'H⁻',
    caption: 'Tricapped Trigonal Prism [ReH₉]²⁻ (CN = 9)',
    note: 'Nine small H⁻ σ-donors satisfy 18e⁻ on Re(VII).',
  },
  oso4: {
    kind: 'tetrahedral',
    metal: 'Os',
    ligands: ['O', 'O', 'O', 'O'],
    caption: 'Tetrahedral 5d⁰ OsO₄ (Td)',
    note: 'Volatile neutral oxo complex; syn-dihydroxylation reagent.',
  },
  os_nh3_5_n2_2plus: {
    kind: 'octahedral',
    metal: 'Os',
    ligands: ['N₂', 'NH₃', 'NH₃', 'NH₃', 'NH₃', 'NH₃'],
    caption: 'End-On Dinitrogen [Os(NH₃)₅(N₂)]²⁺',
    note: 'Strong 5d→π* back-donation weakens the N≡N triple bond.',
  },
  os3_co_12: {
    kind: 'cluster',
    metal: 'Os',
    variant: 'os3_triangle',
    caption: '48e⁻ Cluster [Os₃(CO)₁₂] (D₃h)',
    note: 'Terminal-only CO bands; three Os–Os single bonds.',
  },
  vaska_complex: {
    kind: 'square_planar',
    metal: 'Ir',
    ligands: ['Cl', 'PPh₃', 'CO', 'PPh₃'],
    caption: "Vaska's trans-[IrCl(CO)(PPh₃)₂] (16e⁻)",
    note: 'IR ν(CO) jumps higher upon oxidative addition to Ir(III).',
  },
  ir_ppy_3: {
    kind: 'tris_chelate',
    metal: 'Ir',
    donorPair: ['C', 'N'],
    ringLabel: 'ppy',
    facMer: 'fac',
    caption: 'Cyclometalated fac-[Ir(ppy)₃] (C₃)',
    note: 'Strong Ir–C σ donation and heavy-atom SOC drive green phosphorescence.',
  },
  cis_pt_nh3_2cl2: {
    kind: 'square_planar',
    metal: 'Pt',
    ligands: ['NH₃', 'NH₃', 'Cl', 'Cl'],
    caption: 'Square-Planar cis-[Pt(NH₃)₂Cl₂] (C₂v)',
    note: 'Two IR-active Pt–Cl stretches distinguish cis from trans.',
  },
  zeise_salt: {
    kind: 'square_planar',
    metal: 'Pt',
    ligands: ['C₂H₄', 'Cl', 'Cl', 'Cl'],
    sideOnAlkene: true,
    caption: "Zeise's Anion [PtCl₃(η²-C₂H₄)]⁻",
    note: 'Dewar–Chatt–Duncanson back-bonding elongates C=C.',
  },
  wolffram_red_salt: {
    kind: 'cluster',
    metal: 'Pt',
    variant: 'mx_chain',
    caption: "Wolffram's Red 1D MX Chain (Pt²⁺/Pt⁴⁺)",
    note: 'Peierls-distorted Cl bridges carry copper-red IVCT.',
  },
  au_cl4_minus: {
    kind: 'square_planar',
    metal: 'Au',
    ligands: ['Cl', 'Cl', 'Cl', 'Cl'],
    caption: 'Square-Planar 5d⁸ [AuCl₄]⁻ (D₄h)',
    note: 'Yellow Cl→Au LMCT with facile Au(III)/Au(I) reduction.',
  },
  au55_pph3_12_cl6: {
    kind: 'cluster',
    metal: 'Au',
    variant: 'au55',
    caption: 'Cuboctahedral Core [Au₅₅(PPh₃)₁₂Cl₆]',
    note: 'Quantum-sized closed shell without bulk plasmon band.',
  },
  hg_i4_2minus: {
    kind: 'tetrahedral',
    metal: 'Hg',
    ligands: ['I', 'I', 'I', 'I'],
    caption: 'Tetrahedral 5d¹⁰ [HgI₄]²⁻ (Td)',
    note: 'Soft-soft Hg(II)–I⁻ LMCT produces yellow color.',
  },

  // === Lanthanides & Actinides ===
  la_h2o_9_3plus: {
    kind: 'high_cn',
    metal: 'La',
    cn: 9,
    ligandLabel: 'H₂O',
    caption: 'Tricapped Trigonal Prism [La(H₂O)₉]³⁺ (4f⁰)',
    note: 'Large-radius start of the lanthanide contraction.',
  },
  can_ce_no3_6_2minus: {
    kind: 'high_cn',
    metal: 'Ce',
    cn: 12,
    ligandLabel: 'η²-NO₃',
    caption: '12-Coord Icosahedral [Ce(NO₃)₆]²⁻ (4f⁰)',
    note: 'Orange O→Ce LMCT bleaches upon 1e⁻ reduction to Ce(III).',
  },
  nd_yag_3plus: {
    kind: 'high_cn',
    metal: 'Nd',
    cn: 8,
    ligandLabel: 'O/N L',
    caption: '8–9 Coord 4f³ Nd³⁺ Complex',
    note: 'J = |L − S| = 9/2 gives sharp f–f line emission (~1064 nm).',
  },
  sm_cp_star_2_thf_2: {
    kind: 'sandwich',
    metal: 'Sm',
    ringLabel: 'η⁵-Cp*',
    ringSides: 5,
    bent: true,
    extraLigands: ['THF', 'THF'],
    caption: 'Bent Lanthanide(II) [Sm(Cp*)₂(THF)₂]',
    note: 'Deep purple-blue 4f⁶ single-electron reductant.',
  },
  eu_beta_diketonate: {
    kind: 'high_cn',
    metal: 'Eu',
    cn: 8,
    ligandLabel: 'tta/phen',
    caption: '8-Coord Antenna Complex [Eu(tta)₃(phen)]',
    note: 'UV ligand sensitization triggers sharp red ⁵D₀ → ⁷F₂ emission.',
  },
  gd_dota_mri: {
    kind: 'high_cn',
    metal: 'Gd',
    cn: 9,
    ligandLabel: 'DOTA+H₂O',
    caption: 'Capped Antiprism [Gd(DOTA)(H₂O)]⁻ (4f⁷)',
    note: '7 unpaired f-electrons (⁸S₇/₂) + rigid macrocyclic cage.',
  },
  tb_pc_2_minus: {
    kind: 'sandwich',
    metal: 'Tb',
    ringLabel: 'Pc',
    ringSides: 4,
    caption: 'Double-Decker SMM [Tb(Pc)₂]⁻ (N₈)',
    note: 'Axial crystal field splits $4f^8$ $m_J$ levels strongly.',
  },
  yb_3plus_4f13: {
    kind: 'high_cn',
    metal: 'Yb',
    cn: 8,
    ligandLabel: 'DOTA',
    caption: 'Late-Lanthanide 4f¹³ [Yb(DOTA)]⁻',
    note: 'Second-half J = L + S = 7/2 gives ~4.54 BM.',
  },
  lu_dota_minus: {
    kind: 'high_cn',
    metal: 'Lu',
    cn: 8,
    ligandLabel: 'DOTA',
    caption: 'Closed-Shell 4f¹⁴ [Lu(DOTA)]⁻ (CN = 8)',
    note: 'Smallest Ln³⁺ radius yields maximum electrostatic chelation.',
  },
  th_c8h8_2: {
    kind: 'sandwich',
    metal: 'Th',
    ringLabel: 'η⁸-COT',
    ringSides: 8,
    caption: 'Thorocene [Th(η⁸-C₈H₈)₂] (5f⁰)',
    note: 'Yellow diamagnetic eclipsed cyclooctatetraenide sandwich.',
  },
  uo2_2plus: {
    kind: 'linear',
    metal: 'U',
    ligands: ['O', 'O'],
    actinylRing: true,
    caption: 'Linear Trans-Dioxo Uranyl [UO₂(L)ₙ]²⁺',
    note: 'Rigid O=U=O rod (5f⁰) surrounded by 4–6 equatorial donors.',
  },
  uranocene_u_cot_2: {
    kind: 'sandwich',
    metal: 'U',
    ringLabel: 'η⁸-COT',
    ringSides: 8,
    caption: 'Uranocene [U(η⁸-C₈H₈)₂] (5f²)',
    note: 'Green eclipsed sandwich illustrating covalent 5f–COT overlap.',
  },
};

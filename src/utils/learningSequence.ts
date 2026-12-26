import {
  FOUNDATIONS_CONNECTIONS,
  FOUNDATIONS_SECTION_ID,
  FOUNDATIONS_SECTION_SPEC,
} from '@/src/data/foundationsCurriculum';
import type {CurriculumData, FlattenedLemmaEntry, LemmaSpec, SectionSpec} from '@/src/types/curriculum';

export interface SequenceChapter {
  id: string;
  shortTitle: string;
  title: string;
  lemmaIds: string[];
}

export interface SequenceConnection {
  fromPrev: string;
  toNext: string;
}

/**
 * Canonical 4-part pedagogical sequence uniting v1 and v2 coordination chemistry JSONs:
 * Bonding & Geometry -> Spectra & Color -> Magnetism & Clusters -> Stability & Reactivity.
 */
export const LEARNING_SEQUENCE: SequenceChapter[] = [
  {
    id: 'part_bonding_geometry',
    shortTitle: 'Bonding & Geometry',
    title: 'Part 1: Bonding, Splitting & Geometry',
    lemmaIds: [
      'lft_cfse_crossover',
      'lft_tetrahedral_ratio',
      'jt_eg_vs_t2g',
      'synergic_pi_backbonding',
    ],
  },
  {
    id: 'part_spectra_color',
    shortTitle: 'Spectra & Color',
    title: 'Part 2: Electronic Spectra & Color',
    lemmaIds: [
      'ts_term_correlation',
      'nephelauxetic_racah_shift',
      'linkage_and_ct_spectra',
    ],
  },
  {
    id: 'part_magnetism_clusters',
    shortTitle: 'Magnetism & Clusters',
    title: 'Part 3: Magnetism & Exchange Coupling',
    lemmaIds: [
      'orbital_quenching_soc',
      'antiferromagnetic_exchange',
    ],
  },
  {
    id: 'part_stability_reactivity',
    shortTitle: 'Stability & Reactivity',
    title: 'Part 4: Thermodynamics, Substitution & Redox',
    lemmaIds: [
      'chelate_macrocyclic_effect',
      'sq_planar_trans_effect',
      'lability_vs_inertness_redox',
    ],
  },
  {
    id: FOUNDATIONS_SECTION_ID,
    shortTitle: 'Naming, Isomers, 18e⁻, MO & Kᵢ',
    title: FOUNDATIONS_SECTION_SPEC.title,
    lemmaIds: FOUNDATIONS_SECTION_SPEC.lemmas.map((l) => l.id),
  },
];

export const SEQUENCE_ORDER: string[] = LEARNING_SEQUENCE.flatMap((chapter) => chapter.lemmaIds);

export const SEQUENCE_CONNECTIONS: Record<string, SequenceConnection> = {
  lft_cfse_crossover: {
    fromPrev: 'Foundation: start with how an octahedral field splits $d$ orbitals into $t_{2g}$ and $e_g$.',
    toNext: 'Next, change the geometry from $O_h$ to $T_d$ and $D_{4h}$ to see how splitting shrinks and inversion symmetry disappears.',
  },
  lft_tetrahedral_ratio: {
    fromPrev: 'Builds on $O_h$ splitting by contrasting four-coordinate $T_d$ ($\\Delta_t = \\frac{4}{9}\\Delta_o$) and planar $D_{4h}$.',
    toNext: 'Even inside an octahedron, orbital degeneracy bends bond lengths — explored next with Jahn-Teller surfaces.',
  },
  jt_eg_vs_t2g: {
    fromPrev: 'Extends geometric splitting: once $e_g$ or $t_{2g}$ fills unevenly, the complex lowers energy by distorting.',
    toNext: 'Now move past pure electrostatics into covalent MO overlap: $\\sigma$ donation and $\\pi^*$ backbonding.',
  },
  synergic_pi_backbonding: {
    fromPrev: 'Deepens bonding by replacing point-charge ligands with real MO $\\sigma/\\pi^*$ synergic coupling and ring slippage.',
    toNext: 'With orbital gaps and covalency established, Part 2 turns to the electronic spectra and colors they produce.',
  },
  ts_term_correlation: {
    fromPrev: 'Uses the $O_h$ splitting gap $\\Delta_o$ from Part 1, adding electron repulsion ($B$) to predict real $d\\text{–}d$ bands.',
    toNext: 'Next, see why covalency ($\\pi$ bonding from Page 4) shrinks $B$ and compresses those term spacings.',
  },
  nephelauxetic_racah_shift: {
    fromPrev: 'Connects synergic covalency directly to the Tanabe-Sugano Racah parameter $B$ via $\\beta = B_{\\mathrm{complex}}/B_{\\mathrm{free}}$.',
    toNext: 'When covalency pulls charge-transfer bands into the visible region, intense CT peaks drown out $d\\text{–}d$ spectra.',
  },
  linkage_and_ct_spectra: {
    fromPrev: 'Completes spectroscopy by contrasting weak $d\\text{–}d$ bands against Laporte-allowed CT transitions and donor switching.',
    toNext: 'Part 3 revisits electron spins from Page 1 to explain real magnetic moments and coupled clusters.',
  },
  orbital_quenching_soc: {
    fromPrev: 'Refines the spin-only moment $\\mu_{\\mathrm{so}}$ from Page 1 by adding unquenched orbital momentum and spin-orbit coupling.',
    toNext: 'Next, couple two paramagnetic metal centers together through a bridging ligand to form spin-exchange dimers.',
  },
  antiferromagnetic_exchange: {
    fromPrev: 'Extends single-ion magnetism to dimers and clusters where bridging ligands mediate $\\hat{\\mathcal{H}} = -2J\\,\\mathbf{S}_1\\cdot\\mathbf{S}_2$.',
    toNext: 'Part 4 brings together geometry, $\\pi$-acidity, and bridges to explain stability and reaction mechanisms.',
  },
  chelate_macrocyclic_effect: {
    fromPrev: 'Starts reactivity with *thermodynamics*: how multidentate ligands stabilize complexes via entropy and preorganization.',
    toNext: 'Stability is not speed — next, examine *kinetic* substitution and $\\pi$-acceptor trans-effects at Pt(II).',
  },
  sq_planar_trans_effect: {
    fromPrev: 'Applies $D_{4h}$ geometry (Page 2) and $\\pi^*$ backbonding (Page 4) to stabilize the $18\\,e^-$ TBP transition state.',
    toNext: 'Finally, combine lability, bridging ligands (Page 9), and bond-length changes into electron-transfer redox reactions.',
  },
  lability_vs_inertness_redox: {
    fromPrev: 'Synthesizes the full atlas: bridges (Page 9), spin changes (Page 1), and activation barriers (Page 11) govern redox.',
    toNext: 'Continue into Part 5 for IUPAC naming, isomer counting, the 18e⁻ rule, octahedral MO diagrams, and stepwise stability constants.',
  },
  ...FOUNDATIONS_CONNECTIONS,
};

/**
 * Reorganizes merged JSON sections into the continuous 5-part pedagogical sequence
 * while preserving any future/unlisted JSON lemmas safely at the end.
 */
export function organizeInSequence(data: CurriculumData): {
  sections: SectionSpec[];
  flatEntries: FlattenedLemmaEntry[];
} {
  const lemmaMap = new Map<string, {lemma: LemmaSpec; canvasMode: string}>();
  for (const sec of data.sections) {
    for (const lemma of sec.lemmas) {
      lemmaMap.set(lemma.id, {lemma, canvasMode: sec.canvas_mode});
    }
  }
  for (const lemma of FOUNDATIONS_SECTION_SPEC.lemmas) {
    if (!lemmaMap.has(lemma.id)) {
      lemmaMap.set(lemma.id, {lemma, canvasMode: FOUNDATIONS_SECTION_SPEC.canvas_mode});
    }
  }

  const placedIds = new Set<string>();
  const sections: SectionSpec[] = [];

  for (const chapter of LEARNING_SEQUENCE) {
    const lemmas: LemmaSpec[] = [];
    for (const id of chapter.lemmaIds) {
      const hit = lemmaMap.get(id);
      if (hit) {
        lemmas.push(hit.lemma);
        placedIds.add(id);
      }
    }
    if (lemmas.length > 0) {
      sections.push({
        id: chapter.id,
        title: chapter.title,
        canvas_mode: 'sequenced',
        lemmas,
      });
    }
  }

  // Safely append any unknown future JSON lemmas without losing them
  for (const sec of data.sections) {
    const extras = sec.lemmas.filter((l) => !placedIds.has(l.id));
    if (extras.length > 0) {
      sections.push({...sec, lemmas: extras});
    }
  }

  const flatEntries: FlattenedLemmaEntry[] = [];
  sections.forEach((sec, sIdx) => {
    sec.lemmas.forEach((lemma) => {
      flatEntries.push({
        index: flatEntries.length,
        sectionId: sec.id,
        sectionIndex: sIdx,
        sectionTitle: sec.title,
        canvasMode: lemmaMap.get(lemma.id)?.canvasMode ?? sec.canvas_mode,
        lemma,
      });
    });
  });

  return {sections, flatEntries};
}

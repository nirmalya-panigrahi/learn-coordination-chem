export type ElementBlock = 's' | 'p' | 'd' | 'f';

export interface PeriodicElementMeta {
  z: number;
  symbol: string;
  name: string;
  period: number;
  group: number | null; // null for f-block lanthanides/actinides positioned in separate rows
  gridRow: number; // 1..7 for main table, 9 for lanthanides (57-71), 10 for actinides (89-103)
  gridCol: number; // 1..18
  block: ElementBlock;
  series: string;
}

export interface IdentificationCues {
  spectroscopy?: string;
  magnetism?: string;
  reactivity?: string;
}

export interface CompoundLemmaLink {
  lemma_id: string;
  role_in_compound: string;
  canvas_coupling_mechanism: string;
  diagnostic_signature: string;
}

export interface ExperimentalWorkflow {
  workflow_type: string;
  observable?: string;
  stoichiometry_m_to_l?: string;
  isosbestic_check?: boolean;
  pitfall?: string;
  titration_probes?: string[];
  expected_electrolyte_ratio?: string;
  expected_moles_agcl_per_mol_complex?: number;
  reductant_probe?: string;
  reagent?: string;
  requires_alpha_y4_minus?: boolean;
  competing_equilibria?: string[];
  masking_rule?: string;
  indicator_coupling?: string;
  activation_diagnostic?: string;
}

export interface IsomerGraph {
  point_group: string;
  isomer_count_total: number;
  geometric_counterpart?: string;
  chiral_isomers?: string[];
  enantiomer_pairs?: string[][];
  linkage_pairs?: string[][];
  spectroscopy_selection_rules?: {
    ir_active_modes?: string[];
    raman_active_modes?: string[];
    ir_active_pt_cl_bands?: number;
    raman_active_pt_cl_bands?: number;
    ir_diagnostics?: string[];
    mutual_exclusion_holds?: boolean;
    nmr_equivalence_classes?: number;
  };
}

export interface ElectrochemicalShift {
  redox_couple: string;
  e0_aqua_v: number | null;
  e0_complexed_v: number;
  ligand_reference: string;
  stabilized_oxidation_state: string;
  notes: string;
}

export interface CounterionSolubilityTests {
  conductivity?: string;
  precipitation_behavior?: string;
}

export interface RawCanvasPresets {
  geometry_basis?: string;
  delta_o_slider?: number;
  denticity_slider?: number;
  ring_strain_slider?: number;
  exchange_j_slider?: number;
  [key: string]: string | number | undefined;
}

export interface RawCompound {
  compound_id: string;
  formula: string;
  coordination_summary: string;
  point_group?: string;
  coordination_number?: number;
  numeric_anchors?: Record<string, unknown>;
  identification_cues?: IdentificationCues;
  counterion_and_solubility_tests?: CounterionSolubilityTests;
  distractor_note?: string;
  confusable_with?: string[];
  '3d_canvas_presets'?: RawCanvasPresets;
  lemma_links: CompoundLemmaLink[];
}

export interface RawElementGroup {
  symbol: string;
  critical_compounds: RawCompound[];
}

export interface ErrataPatch {
  replaces_compound_id: string;
  corrected_compound_id: string;
  formula?: string;
  distinction_note?: string;
  enemark_feltham_notation?: string;
  electron_count_clarification?: string;
  confusable_with?: string[];
}

export interface BoundaryUnitTestSpec {
  test_id: string;
  assert_compounds: string[];
  expected_behavior: string;
}

export interface RawElementsPayloadV4V5V6 {
  schema_version: string;
  elements: Record<string, RawElementGroup>;
}

export interface RawPatchPayloadV7 {
  schema_version: string;
  lemmas_by_id?: Record<string, {title: string; primary_invariant: string}>;
  errata_patches: ErrataPatch[];
  missing_motifs_and_analytics: Record<string, RawElementGroup>;
  boundary_unit_tests: BoundaryUnitTestSpec[];
}

export interface RawExtensionsPayloadV8 {
  schema_version: string;
  extensions_by_compound_id: Record<
    string,
    {
      experimental_workflows?: ExperimentalWorkflow[];
      isomer_graph?: IsomerGraph;
      electrochemical_shift?: ElectrochemicalShift;
    }
  >;
}

export interface ResolvedConfusable {
  compoundId: string;
  elementSymbol?: string;
  formula?: string;
  resolved: boolean;
}

export interface LabPreset {
  lemmaId: string;
  compoundId: string;
  elementSymbol: string;
  formula: string;
  params: Record<string, number | string>;
  note?: string;
}

export type CompoundPropertyTag =
  | 'bioinorganic'
  | 'isomers'
  | 'redox'
  | 'exam_trap'
  | 'diamagnetic'
  | 'paramagnetic';

export interface CompoundRecord {
  compoundId: string;
  elementSymbol: string;
  categoryLabel?: string; // e.g., "Bioinorganic & Cofactors" or "Isomerism & Traps"
  formula: string;
  formulaLatex: string;
  coordinationSummary: string;
  pointGroup?: string;
  coordinationNumber?: number;
  numericAnchors: Record<string, unknown>;
  identificationCues: IdentificationCues;
  counterionTests?: CounterionSolubilityTests;
  distractorNote?: string;
  errataNote?: string;
  enemarkFelthamNotation?: string;
  electronCountNote?: string;
  confusableWith: ResolvedConfusable[];
  rawCanvasPresets?: RawCanvasPresets;
  lemmaLinks: CompoundLemmaLink[];
  experimentalWorkflows?: ExperimentalWorkflow[];
  isomerGraph?: IsomerGraph;
  electrochemicalShift?: ElectrochemicalShift;
  propertyTags: CompoundPropertyTag[];
}

export interface ElementAtlasRecord {
  meta: PeriodicElementMeta;
  compounds: CompoundRecord[];
  linkedLemmaIds: string[];
  propertyTags: CompoundPropertyTag[];
}

export interface ElementAtlasData {
  elementsBySymbol: Record<string, ElementAtlasRecord>;
  coveredSymbols: string[];
  compoundsById: Record<string, CompoundRecord>;
  allCompounds: CompoundRecord[];
  appliedErrataCount: number;
  boundaryTests: BoundaryUnitTestSpec[];
  lemmaTitlesById: Record<string, string>;
}

export interface QuizQuestion {
  id: string;
  targetCompound: CompoundRecord;
  clues: Array<{label: string; text: string}>;
  options: CompoundRecord[];
  correctCompoundId: string;
}

export interface DraggableControlSpec {
  control_id: string;
  label: string;
  range: [number, number];
  unit: string;
  coupled_visuals: string[];
}

export interface LemmaSpec {
  id: string;
  title: string;
  statement: string;
  key_invariants: string[];
  degenerate_and_boundary_limits: string[];
  draggable_visual_controls: DraggableControlSpec[];
  icho_problem_use_cases: string[];
  common_pitfalls: string[];
}

export interface SectionSpec {
  id: string;
  title: string;
  canvas_mode: string;
  lemmas: LemmaSpec[];
}

export interface CurriculumData {
  app_id: string;
  target_level: string;
  excluded_drills: string[];
  unified_canvas_state: {
    geometry_basis: string[];
    electronic_coordinates: string[];
    vibronic_coordinates: string[];
    reaction_coordinates: string[];
  };
  sections: SectionSpec[];
}

export interface GuideStep {
  title: string;
  explanation: string;
  formula?: string;
}

export interface LemmaGuide {
  shortTabTitle: string;
  pageHeadline: string;
  leadEquation: string;
  plainSummary: string;
  formattedStatement?: string;
  steps: GuideStep[];
  invariantsMath: string[];
  boundaryLimitsMath: string[];
  useCasesMath: string[];
  pitfallsMath: string[];
  termDictionary?: Array<{ symbol: string; meaning: string }>;
}

export interface FlattenedLemmaEntry {
  index: number;
  sectionId: string;
  sectionIndex: number;
  sectionTitle: string;
  canvasMode: string;
  lemma: LemmaSpec;
}

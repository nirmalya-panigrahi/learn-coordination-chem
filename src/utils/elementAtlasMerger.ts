import {ELEMENT_META_BY_SYMBOL} from '@/src/data/periodicTable118';
import type {
  CompoundPropertyTag,
  CompoundRecord,
  ElementAtlasData,
  ElementAtlasRecord,
  LabPreset,
  RawCompound,
  RawElementGroup,
  RawElementsPayloadV4V5V6,
  RawExtensionsPayloadV8,
  RawPatchPayloadV7,
} from '@/src/types/elements';
import {formatFormulaToLatex} from '@/src/utils/formulaFormat';

const CATEGORY_KEY_LABELS: Record<string, {symbol: string; label: string}> = {
  Fe_BIOINORGANIC: {symbol: 'Fe', label: 'Bioinorganic & Cofactors'},
  Co_ISOMERS: {symbol: 'Co', label: 'Isomerism & Bioinorganic Traps'},
  Cu_BIOINORGANIC: {symbol: 'Cu', label: 'Bioinorganic Cofactors'},
};

function parseSymbolAndCategory(key: string): {symbol: string; categoryLabel?: string} {
  if (CATEGORY_KEY_LABELS[key]) {
    return CATEGORY_KEY_LABELS[key];
  }
  return {symbol: key.trim()};
}

function derivePropertyTags(compound: CompoundRecord): CompoundPropertyTag[] {
  const tags = new Set<CompoundPropertyTag>();
  const mag = (compound.identificationCues.magnetism ?? '').toLowerCase();
  const summary = compound.coordinationSummary.toLowerCase();
  const cat = (compound.categoryLabel ?? '').toLowerCase();
  const mu = compound.numericAnchors.mu_eff_bm;

  if (
    cat.includes('bioinorganic') ||
    ['mg_chlorophyll', 'fe_heme_b', 'fe4s4_ferredoxin', 'hemocyanin_oxy_cu2o2', 'gd_dota_mri'].includes(
      compound.compoundId
    )
  ) {
    tags.add('bioinorganic');
  }

  if (
    cat.includes('isomer') ||
    summary.includes('isomer') ||
    summary.includes('enantiomer') ||
    compound.isomerGraph !== undefined ||
    compound.compoundId.includes('no2_vs_ono') ||
    compound.compoundId.includes('delta_lambda')
  ) {
    tags.add('isomers');
  }

  if (compound.electrochemicalShift) {
    tags.add('redox');
  }

  if (compound.distractorNote || compound.errataNote || compound.confusableWith.length > 0) {
    tags.add('exam_trap');
  }

  if (
    (Array.isArray(mu) && mu[0] === 0 && mu[1] === 0) ||
    mag.includes('diamagnetic') ||
    mag.includes('epr-silent')
  ) {
    tags.add('diamagnetic');
  } else if (
    (Array.isArray(mu) && typeof mu[1] === 'number' && mu[1] > 0) ||
    mag.includes('paramagnetic') ||
    mag.includes('unpaired') ||
    mag.includes('spin')
  ) {
    tags.add('paramagnetic');
  }

  return Array.from(tags);
}

function toBaseRecord(raw: RawCompound, elementSymbol: string, categoryLabel?: string): CompoundRecord {
  const numericAnchors = raw.numeric_anchors ?? {};
  return {
    compoundId: raw.compound_id,
    elementSymbol,
    categoryLabel,
    formula: raw.formula,
    formulaLatex: formatFormulaToLatex(raw.formula),
    coordinationSummary: raw.coordination_summary,
    pointGroup: raw.point_group ?? (typeof numericAnchors.point_group === 'string' ? numericAnchors.point_group : undefined),
    coordinationNumber: raw.coordination_number,
    numericAnchors,
    identificationCues: raw.identification_cues ?? {},
    counterionTests: raw.counterion_and_solubility_tests,
    distractorNote: raw.distractor_note,
    confusableWith: (raw.confusable_with ?? []).map((id) => ({compoundId: id, resolved: false})),
    rawCanvasPresets: raw['3d_canvas_presets'],
    lemmaLinks: raw.lemma_links ?? [],
    propertyTags: [],
  };
}

/**
 * Merges v4, v5, v6, v7, and v8 coordination-chemistry datasets into a single
 * normalized, errata-patched atlas indexed by element symbol and compound ID.
 */
export function buildElementAtlas(
  v4: RawElementsPayloadV4V5V6 | null,
  v5: RawElementsPayloadV4V5V6 | null,
  v6: RawElementsPayloadV4V5V6 | null,
  v7: RawPatchPayloadV7 | null,
  v8: RawExtensionsPayloadV8 | null
): ElementAtlasData {
  const rawList: Array<{record: CompoundRecord; rawConfusables: string[]}> = [];

  const ingestGroupMap = (map: Record<string, RawElementGroup> | undefined) => {
    if (!map) return;
    for (const [key, group] of Object.entries(map)) {
      const {symbol, categoryLabel} = parseSymbolAndCategory(key);
      if (!ELEMENT_META_BY_SYMBOL[symbol]) continue;
      for (const raw of group.critical_compounds ?? []) {
        const record = toBaseRecord(raw, symbol, categoryLabel);
        rawList.push({record, rawConfusables: raw.confusable_with ?? []});
      }
    }
  };

  ingestGroupMap(v4?.elements);
  ingestGroupMap(v5?.elements);
  ingestGroupMap(v6?.elements);
  ingestGroupMap(v7?.missing_motifs_and_analytics);

  // Build mutable index by compound_id
  const recordMap = new Map<string, {record: CompoundRecord; rawConfusables: string[]}>();
  for (const item of rawList) {
    recordMap.set(item.record.compoundId, item);
  }

  // Apply all v7 errata patches deterministically
  let appliedErrataCount = 0;
  for (const patch of v7?.errata_patches ?? []) {
    const existing = recordMap.get(patch.replaces_compound_id);
    if (!existing) continue;
    appliedErrataCount += 1;

    recordMap.delete(patch.replaces_compound_id);
    const updated = existing.record;
    updated.compoundId = patch.corrected_compound_id;
    if (patch.formula) {
      updated.formula = patch.formula;
      updated.formulaLatex = formatFormulaToLatex(patch.formula);
    }
    if (patch.distinction_note) {
      updated.errataNote = patch.distinction_note;
    }
    if (patch.enemark_feltham_notation) {
      updated.enemarkFelthamNotation = patch.enemark_feltham_notation;
    }
    if (patch.electron_count_clarification) {
      updated.electronCountNote = patch.electron_count_clarification;
    }
    if (patch.corrected_compound_id === 'fe_brown_ring_no') {
      // Scientific errata fix: classic brown-ring complex belongs under Fe, not Cr
      updated.elementSymbol = 'Fe';
      updated.coordinationSummary = 'Brown-ring {FeNO}7 nitrosyl complex';
      if (updated.identificationCues.magnetism) {
        updated.identificationCues = {
          ...updated.identificationCues,
          magnetism:
            'Three unpaired electrons (S = 3/2) arising from antiferromagnetic coupling of high-spin Fe(III) to NO⁻.',
        };
      }
    }
    if (patch.corrected_compound_id === 'roussin_red_salt_dianion') {
      updated.coordinationSummary = "Roussin's red salt dianion ({Fe(NO)2}9 sulfide-bridged dimer)";
    }
    if (patch.corrected_compound_id === 'grubbs_gen1_ru_alkylidene') {
      updated.coordinationSummary = 'Grubbs 1st-generation 16e square-pyramidal Ru(II) alkylidene';
    }
    if (patch.corrected_compound_id === 'te_cl6_2minus') {
      updated.pointGroup = 'Oh';
    }

    const mergedConfusables = Array.from(
      new Set([...existing.rawConfusables, ...(patch.confusable_with ?? [])])
    );
    recordMap.set(updated.compoundId, {record: updated, rawConfusables: mergedConfusables});
  }

  // Attach v8 analytical workflows, isomer graphs, and electrochemical shifts
  for (const [compoundId, ext] of Object.entries(v8?.extensions_by_compound_id ?? {})) {
    const entry = recordMap.get(compoundId);
    if (!entry) continue;
    if (ext.experimental_workflows) entry.record.experimentalWorkflows = ext.experimental_workflows;
    if (ext.isomer_graph) entry.record.isomerGraph = ext.isomer_graph;
    if (ext.electrochemical_shift) entry.record.electrochemicalShift = ext.electrochemical_shift;
  }

  // Resolve confusable_with links and compute property tags
  const compoundsById: Record<string, CompoundRecord> = {};
  for (const {record} of recordMap.values()) {
    compoundsById[record.compoundId] = record;
  }

  for (const {record, rawConfusables} of recordMap.values()) {
    record.confusableWith = rawConfusables.map((id) => {
      const target = compoundsById[id];
      if (target) {
        return {
          compoundId: id,
          elementSymbol: target.elementSymbol,
          formula: target.formula,
          resolved: true,
        };
      }
      return {compoundId: id, resolved: false};
    });
    record.propertyTags = derivePropertyTags(record);
  }

  // Group into elementsBySymbol
  const elementsBySymbol: Record<string, ElementAtlasRecord> = {};
  for (const {record} of recordMap.values()) {
    const sym = record.elementSymbol;
    if (!elementsBySymbol[sym]) {
      elementsBySymbol[sym] = {
        meta: ELEMENT_META_BY_SYMBOL[sym],
        compounds: [],
        linkedLemmaIds: [],
        propertyTags: [],
      };
    }
    elementsBySymbol[sym].compounds.push(record);
  }

  // Sort covered elements by atomic number and compute rolled-up lemma IDs / tags
  const coveredSymbols = Object.keys(elementsBySymbol).sort(
    (a, b) => ELEMENT_META_BY_SYMBOL[a].z - ELEMENT_META_BY_SYMBOL[b].z
  );

  const allCompounds: CompoundRecord[] = [];
  for (const sym of coveredSymbols) {
    const el = elementsBySymbol[sym];
    const lemmaSet = new Set<string>();
    const tagSet = new Set<CompoundPropertyTag>();
    for (const c of el.compounds) {
      for (const link of c.lemmaLinks) lemmaSet.add(link.lemma_id);
      for (const tag of c.propertyTags) tagSet.add(tag);
      allCompounds.push(c);
    }
    el.linkedLemmaIds = Array.from(lemmaSet);
    el.propertyTags = Array.from(tagSet);
  }

  const lemmaTitlesById: Record<string, string> = {};
  for (const [id, spec] of Object.entries(v7?.lemmas_by_id ?? {})) {
    lemmaTitlesById[id] = spec.title;
  }

  return {
    elementsBySymbol,
    coveredSymbols,
    compoundsById,
    allCompounds,
    appliedErrataCount,
    boundaryTests: v7?.boundary_unit_tests ?? [],
    lemmaTitlesById,
  };
}

/**
 * Builds deterministic interactive-lab preset parameters for a compound + linked lemma.
 * Uses v7 `3d_canvas_presets` where present and clean textbook anchors for key archetypes.
 */
export function buildLabPreset(compound: CompoundRecord, lemmaId: string): LabPreset {
  const raw = compound.rawCanvasPresets ?? {};
  const params: Record<string, number | string> = {};

  if (lemmaId === 'lft_cfse_crossover') {
    if (typeof raw.delta_o_slider === 'number') params.deltaO = raw.delta_o_slider;
    if (compound.compoundId === 'fe_cn_6_3minus') {
      params.dCount = 6;
      params.deltaO = 32800;
      params.piEff = 17600;
    } else if (compound.compoundId === 'mn_h2o_6_2plus') {
      params.dCount = 5;
      params.deltaO = 8500;
      params.piEff = 25500;
    } else if (compound.compoundId === 'cr_h2o_6_3plus') {
      params.dCount = 3;
      params.deltaO = 17400;
      params.piEff = 20400;
    } else if (compound.compoundId === 'ni_h2o_6_2plus') {
      params.dCount = 8;
      params.deltaO = 8500;
      params.piEff = 18000;
    } else if (compound.compoundId === 'fe_edta_masking') {
      params.dCount = 5;
      params.deltaO = raw.delta_o_slider ?? 11000;
      params.piEff = 24000;
    } else if (compound.compoundId === 'fe_heme_b') {
      params.dCount = 6;
      params.deltaO = 22500;
      params.piEff = 17600;
    } else if (compound.compoundId === 'ni_dmg_2') {
      params.dCount = 8;
      params.deltaO = 26000;
      params.piEff = 18000;
    }
  } else if (lemmaId === 'antiferromagnetic_exchange') {
    if (typeof raw.exchange_j_slider === 'number') params.jValue = raw.exchange_j_slider;
    else if (compound.compoundId === 'cu2_oac_4_l2') params.jValue = -150;
    else if (compound.compoundId === 'hemocyanin_oxy_cu2o2') params.jValue = -320;
    else if (compound.compoundId === 'fe4s4_ferredoxin') params.jValue = -280;
    else if (compound.compoundId === 'fe_brown_ring_no') params.jValue = -220;
    else if (compound.compoundId === 'roussin_red_salt_dianion') params.jValue = -360;
    else if (compound.compoundId === 'roussin_black_salt_anion') params.jValue = -350;
  } else if (lemmaId === 'chelate_macrocyclic_effect') {
    if (typeof raw.denticity_slider === 'number') params.denticity = raw.denticity_slider;
    if (typeof raw.ring_strain_slider === 'number') params.ringStrain = raw.ring_strain_slider;
    if (compound.compoundId === 'fe_edta_masking' || compound.compoundId === 'pb_edta_2minus') {
      params.denticity = 6;
      params.ringStrain = 4;
    } else if (compound.compoundId === 'k_18_crown_6_plus') {
      params.denticity = 6;
      params.ringStrain = 2;
    } else if (compound.compoundId === 'co_en_3_delta_lambda') {
      params.denticity = 2;
      params.ringStrain = 2;
    } else if (compound.compoundId === 'mof_5_zn4o_bdc3') {
      params.denticity = 2;
      params.ringStrain = 6;
    }
  } else if (lemmaId === 'linkage_and_ct_spectra') {
    if (compound.compoundId === 'mno4_minus') {
      params.linkage = 0;
      params.ctGap = 19000;
    } else if (compound.compoundId === 'cr_o4_2minus') {
      params.linkage = 0;
      params.ctGap = 26800;
    } else if (compound.compoundId === 'co_nh3_5_no2_vs_ono') {
      params.linkage = 0;
      params.ctGap = 24000;
    } else if (compound.compoundId === 'ru_bpy_3_2plus') {
      params.linkage = 0;
      params.ctGap = 22100;
    } else if (compound.compoundId === 'hg_i4_2minus') {
      params.linkage = 1;
      params.ctGap = 29000;
    } else if (compound.compoundId === 'bi_i4_minus') {
      params.linkage = 1;
      params.ctGap = 21500;
    }
  }

  return {
    lemmaId,
    compoundId: compound.compoundId,
    elementSymbol: compound.elementSymbol,
    formula: compound.formula,
    params,
    note: compound.lemmaLinks.find((l) => l.lemma_id === lemmaId)?.diagnostic_signature,
  };
}

export interface ElementFilterOptions {
  searchQuery: string;
  lemmaId: string | null;
  propertyTag: CompoundPropertyTag | null;
}

export function matchesCompoundFilter(compound: CompoundRecord, filters: ElementFilterOptions): boolean {
  if (filters.lemmaId && !compound.lemmaLinks.some((l) => l.lemma_id === filters.lemmaId)) {
    return false;
  }
  if (filters.propertyTag && !compound.propertyTags.includes(filters.propertyTag)) {
    return false;
  }
  const q = filters.searchQuery.trim().toLowerCase();
  if (!q) return true;

  const meta = ELEMENT_META_BY_SYMBOL[compound.elementSymbol];
  const haystack = [
    compound.elementSymbol,
    meta?.name ?? '',
    compound.compoundId,
    compound.formula,
    compound.coordinationSummary,
    compound.categoryLabel ?? '',
  ]
    .join(' ')
    .toLowerCase();

  return haystack.includes(q);
}

export function filterAtlas(
  atlas: ElementAtlasData,
  filters: ElementFilterOptions
): {matchingSymbols: Set<string>; matchingCompounds: CompoundRecord[]; hasActiveFilter: boolean} {
  const hasActiveFilter = Boolean(
    filters.searchQuery.trim() || filters.lemmaId || filters.propertyTag
  );
  const matchingSymbols = new Set<string>();
  const matchingCompounds: CompoundRecord[] = [];

  for (const compound of atlas.allCompounds) {
    if (matchesCompoundFilter(compound, filters)) {
      matchingSymbols.add(compound.elementSymbol);
      matchingCompounds.push(compound);
    }
  }

  return {matchingSymbols, matchingCompounds, hasActiveFilter};
}

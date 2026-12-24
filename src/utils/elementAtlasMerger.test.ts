import {readFileSync} from 'node:fs';
import path from 'node:path';
import {describe, expect, it} from 'vitest';
import {PERIODIC_TABLE_118} from '@/src/data/periodicTable118';
import type {
  RawElementsPayloadV4V5V6,
  RawExtensionsPayloadV8,
  RawPatchPayloadV7,
} from '@/src/types/elements';
import {computeSpinConfiguration} from '@/src/utils/chemistryMath';
import {generateClueQuiz} from '@/src/utils/clueQuiz';
import {buildElementAtlas, buildLabPreset, filterAtlas} from '@/src/utils/elementAtlasMerger';
import {formatFormulaToLatex, formatPointGroupLatex} from '@/src/utils/formulaFormat';

const loadJson = <T,>(filename: string): T =>
  JSON.parse(readFileSync(path.resolve(process.cwd(), 'public/assets/aistudio', filename), 'utf-8')) as T;

const V4 = loadJson<RawElementsPayloadV4V5V6>('icho-coord-3_732bbf7d.json');
const V5 = loadJson<RawElementsPayloadV4V5V6>('icho-coord-4_cdf19ca4.json');
const V6 = loadJson<RawElementsPayloadV4V5V6>('icho-coord-5_94302da7.json');
const V7 = loadJson<RawPatchPayloadV7>('icho-coord-6_c6479557.json');
const V8 = loadJson<RawExtensionsPayloadV8>('icho-coord-7_24e9c4d3.json');

describe('Periodic table metadata & element atlas merger (v4–v8)', () => {
  const atlas = buildElementAtlas(V4, V5, V6, V7, V8);

  it('contains all 118 IUPAC elements with unique symbols and atomic numbers', () => {
    expect(PERIODIC_TABLE_118).toHaveLength(118);
    expect(new Set(PERIODIC_TABLE_118.map((e) => e.z)).size).toBe(118);
    expect(new Set(PERIODIC_TABLE_118.map((e) => e.symbol)).size).toBe(118);
  });

  it('merges 51 covered elements and 89 unique complexes, folding bioinorganic/isomer buckets', () => {
    expect(atlas.coveredSymbols).toHaveLength(51);
    expect(atlas.allCompounds).toHaveLength(89);
    expect(atlas.elementsBySymbol.Fe.compounds.some((c) => c.compoundId === 'fe4s4_ferredoxin')).toBe(true);
    expect(atlas.elementsBySymbol.Co.compounds.some((c) => c.compoundId === 'co_nh3_5_no2_vs_ono')).toBe(true);
    expect(atlas.elementsBySymbol.Cu.compounds.some((c) => c.compoundId === 'hemocyanin_oxy_cu2o2')).toBe(true);
  });

  it('applies all 5 v7 errata patches accurately (including Cr -> Fe brown-ring fix)', () => {
    expect(atlas.appliedErrataCount).toBe(5);
    expect(atlas.compoundsById.cr_no_h2o_5_2plus).toBeUndefined();
    expect(atlas.compoundsById.fe_brown_ring_no).toBeDefined();
    expect(atlas.compoundsById.fe_brown_ring_no.elementSymbol).toBe('Fe');
    expect(atlas.compoundsById.fe_brown_ring_no.formula).toBe('[Fe(H2O)5(NO)]2+');
    expect(atlas.compoundsById.roussin_red_salt_dianion.formula).toBe('K2[Fe2(mu-S)2(NO)4]');
    expect(atlas.compoundsById.grubbs_gen1_ru_alkylidene.formula).toBe('[RuCl2(=CHPh)(PCy3)2]');
    expect(atlas.compoundsById.y_h2o_8_3plus.electronCountNote).toMatch(/d0 metal center/i);
    expect(atlas.compoundsById.te_cl6_2minus.pointGroup).toBe('Oh');
  });

  it('attaches all 6 v8 analytical, isomer, and electrochemical extensions', () => {
    const extIds = [
      'cr_h2o_6_3plus',
      'co_nh3_5cl_2plus',
      'cis_pt_nh3_2cl2',
      'fe_edta_masking',
      'pb_edta_2minus',
      'co_nh3_5_no2_vs_ono',
    ];
    for (const id of extIds) {
      expect(atlas.compoundsById[id].electrochemicalShift).toBeDefined();
      expect(atlas.compoundsById[id].isomerGraph).toBeDefined();
      expect(atlas.compoundsById[id].experimentalWorkflows?.length).toBeGreaterThanOrEqual(1);
    }
    expect(atlas.compoundsById.co_nh3_5cl_2plus.electrochemicalShift?.e0_aqua_v).toBe(1.82);
    expect(atlas.compoundsById.co_nh3_5cl_2plus.electrochemicalShift?.e0_complexed_v).toBe(0.1);
  });

  it('satisfies scientific boundary invariants from v7 boundary_unit_tests', () => {
    expect(atlas.boundaryTests).toHaveLength(3);

    // d8 octahedral has no spin crossover in strict Oh
    const niWeak = computeSpinConfiguration(8, 8500, 18000);
    const niStrong = computeSpinConfiguration(8, 35000, 18000);
    expect(niWeak.unpaired).toBe(2);
    expect(niStrong.unpaired).toBe(2);
    expect(niStrong.hasCrossover).toBe(false);

    // 4f compounds explicitly link to orbital_quenching_soc
    for (const id of ['nd_yag_3plus', 'yb_3plus_4f13', 'eu_beta_diketonate']) {
      expect(atlas.compoundsById[id].lemmaLinks.some((l) => l.lemma_id === 'orbital_quenching_soc')).toBe(true);
    }
  });

  it('filters elements cleanly and handles empty-search edge cases (Red Pill)', () => {
    const redox = filterAtlas(atlas, {searchQuery: '', lemmaId: null, propertyTag: 'redox'});
    expect(redox.matchingCompounds).toHaveLength(6);

    const empty = filterAtlas(atlas, {searchQuery: 'UNOBTAINIUM_XYZ', lemmaId: null, propertyTag: null});
    expect(empty.matchingSymbols.size).toBe(0);
    expect(empty.hasActiveFilter).toBe(true);
  });

  it('builds valid lab presets and deterministic quiz questions with confusable distractors', () => {
    const preset = buildLabPreset(atlas.compoundsById.fe_cn_6_3minus, 'lft_cfse_crossover');
    expect(preset.params.deltaO).toBe(32800);
    expect(preset.params.dCount).toBe(6);

    const questions = generateClueQuiz(atlas, atlas.allCompounds, 5, 42);
    expect(questions).toHaveLength(5);
    for (const q of questions) {
      expect(q.options).toHaveLength(4);
      expect(q.options.some((o) => o.compoundId === q.correctCompoundId)).toBe(true);
      expect(q.clues.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('formats ASCII chemical formulas and point groups cleanly, handling empty inputs (Red Pill)', () => {
    expect(formatFormulaToLatex('')).toBe('');
    expect(formatFormulaToLatex('[Fe(H2O)5(NO)]2+')).toContain('^{2+}');
    expect(formatFormulaToLatex('[Fe(eta5-C5H5)2]')).toContain('\\eta^{5}');
    expect(formatPointGroupLatex('D4h')).toBe('D_{4h}');
    expect(formatPointGroupLatex(undefined)).toBe('');
  });

  it('provides an explicit consistent SVG diagram spec for all 89 complexes', async () => {
    const {COMPOUND_DIAGRAMS} = await import('@/src/components/periodic/compoundDiagrams/diagramSpecs');
    const missing = atlas.allCompounds
      .map((c) => c.compoundId)
      .filter((id) => !COMPOUND_DIAGRAMS[id]);
    expect(missing).toEqual([]);
  });
});

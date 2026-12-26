import {describe, expect, it} from 'vitest';
import {
  ELECTRON_RULE_PRESETS,
  ISOMER_FAMILIES,
  NOMENCLATURE_EXAMPLES,
  STABILITY_SYSTEMS,
  checkNomenclatureAnswer,
  computeElectronCount,
  computeOctahedralMO,
  computeSpeciationAtPL,
  cumulativeLogBeta,
  octahedralStatisticalRatio,
} from '@/src/utils/foundationsMath';
import {OLYMPIAD_PROBLEMS} from '@/src/data/olympiadProblems';

describe('foundationsMath — Blue Pill (happy-path invariants)', () => {
  it('validates IUPAC names case-insensitively and accepts documented aliases', () => {
    const co = NOMENCLATURE_EXAMPLES.find((e) => e.id === 'co_nh3_4_cl2')!;
    expect(checkNomenclatureAnswer(co, 'Tetraamminedichloridocobalt(III) Chloride')).toBe(true);
    expect(checkNomenclatureAnswer(co, 'tetraamminedichlorocobalt(iii) chloride')).toBe(true);
    expect(checkNomenclatureAnswer(co, 'dichloridotetraamminecobalt(III) chloride')).toBe(false);
  });

  it('matches exact textbook stereoisomer counts and optical activity flags', () => {
    const byId = Object.fromEntries(ISOMER_FAMILIES.map((f) => [f.id, f]));
    expect(byId.oh_ma4b2.totalStereoisomers).toBe(2);
    expect(byId.oh_ma3b3.totalStereoisomers).toBe(2);
    expect(byId.oh_maa3.totalStereoisomers).toBe(2);
    expect(byId.oh_maa2b2.totalStereoisomers).toBe(3);
    expect(byId.oh_mab3.totalStereoisomers).toBe(4);
    expect(byId.oh_ma2b2c2.geometricCount).toBe(5);
    expect(byId.oh_ma2b2c2.totalStereoisomers).toBe(6);
    expect(byId.sq_mabcd.totalStereoisomers).toBe(3);
    expect(byId.td_mabcd.totalStereoisomers).toBe(2);
  });

  it('gives identical neutral and ionic electron counts and correct M-M cluster bonds', () => {
    for (const preset of ELECTRON_RULE_PRESETS) {
      const calc = computeElectronCount(preset);
      expect(calc.neutralTotal).toBe(calc.ionicTotal);
      if (preset.metalCount > 1) {
        expect(calc.predictedMMBonds).toBe(preset.mmBonds);
        expect(calc.perMetalE).toBe(18);
      }
    }
    const os3 = ELECTRON_RULE_PRESETS.find((p) => p.id === 'os3_co12')!;
    expect(computeElectronCount(os3).predictedMMBonds).toBe(3);
  });

  it('expands Δ_o for π-acceptors and shrinks Δ_o for π-donors in octahedral MO model', () => {
    const donor = computeOctahedralMO(-0.9);
    const sigma = computeOctahedralMO(0);
    const acceptor = computeOctahedralMO(0.9);
    expect(donor.deltaO).toBeLessThan(sigma.deltaO);
    expect(sigma.deltaO).toBeLessThan(acceptor.deltaO);
    expect(donor.t2gEnergy).toBeGreaterThan(sigma.t2gEnergy);
    expect(acceptor.t2gEnergy).toBeLessThan(sigma.t2gEnergy);
  });

  it('conserves speciation mass sum α_n = 1 and captures Cu(II)/en Jahn-Teller cliff', () => {
    const cuEn = STABILITY_SYSTEMS.find((s) => s.id === 'cu_en')!;
    const betas = cumulativeLogBeta(cuEn.logKs);
    expect(betas[3]).toBeCloseTo(18.7, 2);

    for (const pL of [-2, 0, 5, 9.1, 10.6, 13]) {
      const alphas = computeSpeciationAtPL(cuEn.logKs, pL);
      const sum = alphas.reduce((a, b) => a + b, 0);
      expect(sum).toBeCloseTo(1.0, 6);
    }

    // At pL = log K1 = 10.6, [M] == [ML1]
    const cross1 = computeSpeciationAtPL(cuEn.logKs, 10.6);
    expect(cross1[0]).toBeCloseTo(cross1[1], 2);

    // Statistical ratio K1/K2 for octahedron = (6/1) / (5/2) = 2.4
    expect(octahedralStatisticalRatio(1)).toBeCloseTo(2.4, 4);
  });

  it('verifies all worked Olympiad numerical problems are well-formed', () => {
    expect(OLYMPIAD_PROBLEMS.length).toBeGreaterThanOrEqual(8);
    for (const p of OLYMPIAD_PROBLEMS) {
      expect(Number.isFinite(p.answerValue)).toBe(true);
      expect(p.tolerance).toBeGreaterThan(0);
      expect(p.steps.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('foundationsMath — Red Pill (edge & invalid inputs)', () => {
  it('handles blank names, extreme pL, NaN logK, and out-of-range π safely', () => {
    expect(checkNomenclatureAnswer(NOMENCLATURE_EXAMPLES[0], '   ')).toBe(false);
    expect(computeOctahedralMO(Number.NaN).piParam).toBe(-1);
    expect(computeOctahedralMO(999).piParam).toBe(1);

    const alphas = computeSpeciationAtPL([Number.NaN, 5], 999);
    expect(alphas.every((a) => Number.isFinite(a))).toBe(true);
    expect(alphas.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 6);
    expect(octahedralStatisticalRatio(99)).toBeGreaterThan(0);
  });
});

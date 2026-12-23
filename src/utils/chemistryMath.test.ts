import {describe, expect, it} from 'vitest';
import {
  clamp,
  computeJahnTellerState,
  computeMarcusRedox,
  computeNephelauxeticEffect,
  computeSpinConfiguration,
  computeSubstitutionState,
  computeTetraAngleMorph,
  getTanabeSuganoModel,
  microstateCount,
} from '@/src/utils/chemistryMath';

describe('chemistryMath — Blue Pill (physics invariants & happy paths)', () => {
  it('conserves electron count and detects HS/LS crossover for d6 Oh', () => {
    const hs = computeSpinConfiguration(6, 10400, 17600);
    expect(hs.spinState).toBe('High-Spin');
    expect(hs.t2g + hs.eg).toBe(6);
    expect(hs.unpaired).toBe(4);
    expect(hs.muSpinOnly).toBeCloseTo(Math.sqrt(24), 2);

    const ls = computeSpinConfiguration(6, 32800, 17600);
    expect(ls.spinState).toBe('Low-Spin');
    expect(ls.t2g).toBe(6);
    expect(ls.eg).toBe(0);
    expect(ls.unpaired).toBe(0);
    expect(ls.muSpinOnly).toBe(0);
    expect(ls.lowSpinPairs - hs.highSpinPairs).toBe(2);
  });

  it('keeps d0, d8, and d10 free of Oh spin crossover', () => {
    expect(computeSpinConfiguration(0, 35000, 12000).lfseDeltaO).toBe(0);
    expect(computeSpinConfiguration(10, 35000, 12000).lfseDeltaO).toBe(0);

    const d8 = computeSpinConfiguration(8, 38000, 10000);
    expect(d8.hasCrossover).toBe(false);
    expect(d8.spinState).toBe('Unique Ground State');
    expect(d8.t2g).toBe(6);
    expect(d8.eg).toBe(2);
    expect(d8.unpaired).toBe(2);
  });

  it('satisfies exact 4/9 ratio at Td and preserves zero barycenter at every morph angle', () => {
    const td = computeTetraAngleMorph(109.47);
    expect(td.symmetryPointGroup).toBe('T_d');
    expect(td.hasInversionCenter).toBe(false);
    expect(td.ratioToOh).toBeCloseTo(4 / 9, 3);
    expect(Math.abs(td.barycenterSum)).toBeLessThan(1e-6);

    const d4h = computeTetraAngleMorph(90);
    expect(d4h.symmetryPointGroup).toBe('D_{4h}');
    expect(d4h.hasInversionCenter).toBe(true);
    expect(Math.abs(d4h.barycenterSum)).toBeLessThan(1e-6);
    expect(td.epsilonMax).toBeGreaterThan(d4h.epsilonMax * 10);
  });

  it('computes exact microstates and d8 15B secular limit in Tanabe-Sugano model', () => {
    expect(microstateCount(2)).toBe(45);
    expect(microstateCount(5)).toBe(252);
    expect(microstateCount(8)).toBe(45);

    const d8 = getTanabeSuganoModel(8);
    const t1P = d8.curves.find((c) => c.id === '3T1gP')!;
    const t1F = d8.curves.find((c) => c.id === '3T1gF')!;
    expect(t1P.evalEB(0)).toBeCloseTo(15, 5);
    expect(t1F.evalEB(0)).toBeCloseTo(0, 5);
  });

  it('expands electron cloud and lowers LMCT edge as beta drops', () => {
    const ionic = computeNephelauxeticEffect(0.95, 918);
    const covalent = computeNephelauxeticEffect(0.45, 918);
    expect(covalent.cloudRadiusScale).toBeGreaterThan(ionic.cloudRadiusScale);
    expect(covalent.ctEdgeCm1).toBeLessThan(ionic.ctEdgeCm1);
    expect(covalent.bComplex).toBeLessThan(ionic.bComplex);
  });

  it('preserves mean bond length along Jahn-Teller elongation coordinate', () => {
    const jt = computeJahnTellerState(0.8, 0, 'strong_eg');
    const weightedMean = (2 * jt.axialBondRatio + 4 * jt.eqBondRatio) / 6;
    expect(weightedMean).toBeCloseTo(1.0, 5);
    expect(jt.gParallel).toBeGreaterThan(jt.gPerp);

    const inactive = computeJahnTellerState(0.8, 0.2, 'none');
    expect(inactive.axialBondRatio).toBe(1.0);
    expect(inactive.eqBondRatio).toBe(1.0);
  });

  it('tracks 16e -> 18e -> 16e substitution count and Marcus barrier growth', () => {
    expect(computeSubstitutionState(4, 0).electronCount).toBe(16);
    expect(computeSubstitutionState(4, 0.5).electronCount).toBe(18);
    expect(computeSubstitutionState(4, 1).electronCount).toBe(16);

    const ru = computeMarcusRedox(0, 0.04);
    const co = computeMarcusRedox(0, 0.18);
    expect(co.deltaGStar).toBeGreaterThan(ru.deltaGStar);
  });
});

describe('chemistryMath — Red Pill (adversarial, out-of-range & NaN inputs)', () => {
  it('safely clamps NaN, Infinity, and negative values without throwing', () => {
    expect(clamp(Number.NaN, 0, 10)).toBe(0);
    expect(clamp(Number.POSITIVE_INFINITY, 0, 10)).toBe(10);
    expect(clamp(-999, 0, 10)).toBe(0);

    const badSpin = computeSpinConfiguration(-5, Number.NaN, Number.POSITIVE_INFINITY);
    expect(badSpin.dCount).toBe(0);
    expect(Number.isFinite(badSpin.muSpinOnly)).toBe(true);

    const badMorph = computeTetraAngleMorph(9999);
    expect(badMorph.angleDeg).toBe(120);
    expect(Number.isFinite(badMorph.epsilonMax)).toBe(true);

    const badTS = getTanabeSuganoModel(99);
    expect(badTS.dCount).toBe(8);

    const badBeta = computeNephelauxeticEffect(0);
    expect(badBeta.beta).toBe(0.35);

    const badMarcus = computeMarcusRedox(-1, Number.NaN);
    expect(badMarcus.isInnerSphere).toBe(false);
    expect(badMarcus.deltaR).toBe(0);
    expect(Number.isFinite(badMarcus.deltaGStar)).toBe(true);
  });
});

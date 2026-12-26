import {describe, expect, it} from 'vitest';
import {
  TRANS_LIGAND_SERIES,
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

  it('orders trans-effect ligands accurately with Cl⁻ stronger than NH₃', () => {
    const nh3 = TRANS_LIGAND_SERIES.find((l) => l.label === 'NH₃')!;
    const cl = TRANS_LIGAND_SERIES.find((l) => l.label === 'Cl⁻')!;
    const h2o = TRANS_LIGAND_SERIES.find((l) => l.label === 'H₂O')!;
    const pr3 = TRANS_LIGAND_SERIES.find((l) => l.label === 'PR₃')!;
    const cn = TRANS_LIGAND_SERIES.find((l) => l.label === 'CN⁻ / CO')!;
    expect(h2o.index).toBeLessThan(nh3.index);
    expect(nh3.index).toBeLessThan(cl.index);
    expect(cl.index).toBeLessThan(pr3.index);
    expect(pr3.index).toBeLessThan(cn.index);
    expect(cl.barrierKcal).toBeLessThan(nh3.barrierKcal);
  });

  it('tracks 16e -> 18e -> 16e substitution count and pathway-independent Marcus ΔG°', () => {
    expect(computeSubstitutionState(4, 0).electronCount).toBe(16);
    expect(computeSubstitutionState(4, 0.5).electronCount).toBe(18);
    expect(computeSubstitutionState(4, 1).electronCount).toBe(16);

    const ru = computeMarcusRedox(0, 0.04);
    const co = computeMarcusRedox(0, 0.18);
    expect(co.deltaGStar).toBeGreaterThan(ru.deltaGStar);

    // State function ΔG° cannot depend on inner- vs outer-sphere pathway
    const inner = computeMarcusRedox(1, 0.14);
    const outer = computeMarcusRedox(0, 0.14);
    expect(inner.deltaG0).toBe(outer.deltaG0);
    expect(inner.deltaGStar).toBeLessThan(outer.deltaGStar);
  });

  it('raises d_xy to +1.228 Δ₀ at cube-corner D4h limit matching textbook CFT values', () => {
    const d4h = computeTetraAngleMorph(90);
    const byLabel = Object.fromEntries(d4h.levels.map((l) => [l.label, l.energy]));
    expect(byLabel['d_{xy}']).toBeCloseTo(1.228, 3);
    expect(byLabel['d_{x^2-y^2}']).toBeCloseTo(0.228, 3);
    expect(byLabel['d_{z^2}']).toBeCloseTo(-0.428, 3);
    expect(byLabel['d_{xz}, d_{yz}']).toBeCloseTo(-0.514, 3);
    expect(byLabel['d_{xy}'] - byLabel['d_{x^2-y^2}']).toBeCloseTo(1.0, 3);
  });

  it('matches exact d2 Tanabe-Sugano secular energies at Δ₀/B = 0 and 20 and flags d4-d7 schematic', () => {
    const d2 = getTanabeSuganoModel(2);
    expect(d2.isExact).toBe(true);
    const t1F = d2.curves.find((c) => c.id === '3T1gF')!;
    const t2 = d2.curves.find((c) => c.id === '3T2g')!;
    const t1P = d2.curves.find((c) => c.id === '3T1gP')!;
    const a2 = d2.curves.find((c) => c.id === '3A2g')!;

    expect(t1F.evalEB(0)).toBeCloseTo(0, 5);
    expect(t2.evalEB(0)).toBeCloseTo(0, 5);
    expect(a2.evalEB(0)).toBeCloseTo(0, 5);
    expect(t1P.evalEB(0)).toBeCloseTo(15, 5);

    expect(t2.evalEB(20)).toBeCloseTo(18.192, 2);
    expect(a2.evalEB(20)).toBeCloseTo(38.192, 2);
    expect(t1P.evalEB(20)).toBeCloseTo(Math.sqrt(985), 3);

    expect(getTanabeSuganoModel(3).isExact).toBe(true);
    expect(getTanabeSuganoModel(8).isExact).toBe(true);
    for (const d of [4, 5, 6, 7]) {
      expect(getTanabeSuganoModel(d).isExact).toBe(false);
    }
  });

  it('includes electronic degeneracy and entropy for temperature-driven spin crossover', () => {
    const cold = computeSpinConfiguration(6, 18000, 17600, 100);
    const warm = computeSpinConfiguration(6, 18000, 17600, 420);
    expect(warm.degeneracyRatio).toBe(15);
    expect(warm.deltaStotalJmolK).toBeGreaterThan(cold.deltaSvibJmolK);
    expect(warm.boltzmannHSFraction).toBeGreaterThan(cold.boltzmannHSFraction);
  });
});

describe('chemistryMath — Red Pill (adversarial, out-of-range & NaN inputs)', () => {
  it('safely clamps NaN, Infinity, and negative values without throwing', () => {
    expect(clamp(Number.NaN, 0, 10)).toBe(0);
    expect(clamp(Number.POSITIVE_INFINITY, 0, 10)).toBe(10);
    expect(clamp(-999, 0, 10)).toBe(0);

    const badSpin = computeSpinConfiguration(-5, Number.NaN, Number.POSITIVE_INFINITY, Number.NaN);
    expect(badSpin.dCount).toBe(0);
    expect(badSpin.tempK).toBe(50);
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

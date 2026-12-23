import {describe, expect, it} from 'vitest';
import {
  bleaneyBowersChiT,
  computeBackbondingState,
  computeChelateEffect,
  computeExchangeCoupling,
  computeLinkageCT,
  computeOrbitalQuenching,
} from '@/src/utils/chemistryMathV2';

describe('chemistryMathV2 — Blue Pill (happy-path physics)', () => {
  it('lowers nu(CO) and raises M-C bond order as metal becomes more electron-rich', () => {
    const vMinus = computeBackbondingState(-1, 5);
    const crZero = computeBackbondingState(0, 5);
    const mnPlus = computeBackbondingState(1, 5);

    expect(vMinus.nuCO).toBeLessThan(crZero.nuCO);
    expect(crZero.nuCO).toBeLessThan(mnPlus.nuCO);
    expect(vMinus.mcBondOrder).toBeGreaterThan(mnPlus.mcBondOrder);
    expect(vMinus.coBondOrder).toBeLessThan(mnPlus.coBondOrder);

    // Slipping eta^5 -> eta^3 opens 2e^-
    expect(computeBackbondingState(0, 3).electronCount).toBe(16);
  });

  it('distinguishes unquenched T-term Co(II) from quenched S-term Fe(III) and 4f Gd(III)', () => {
    const co = computeOrbitalQuenching('oh_co2', 530);
    const fe = computeOrbitalQuenching('oh_fe3', 460);
    const gd = computeOrbitalQuenching('4f_gd3', 1540);

    expect(co.muEff300K).toBeGreaterThan(co.preset.muSpinOnly);
    expect(fe.muEff300K).toBeCloseTo(fe.preset.muSpinOnly, 2);
    expect(gd.muEff300K).toBeCloseTo(7.94, 2);
  });

  it('predicts antiferromagnetic chi*T drop on cooling for negative J', () => {
    const af = computeExchangeCoupling(-150);
    expect(af.groundSpin).toBe(0);
    expect(af.singletTripletGap).toBe(300);
    expect(bleaneyBowersChiT(20, -150)).toBeLessThan(bleaneyBowersChiT(300, -150));

    // Uncoupled Curie limit is temperature-independent
    expect(bleaneyBowersChiT(50, 0)).toBeCloseTo(bleaneyBowersChiT(300, 0), 4);
  });

  it('models translational entropy gain and strain penalty in chelate effect', () => {
    const mono = computeChelateEffect(1, 0);
    const hexa = computeChelateEffect(6, 4);
    expect(hexa.netMoleculesReleased).toBe(5);
    expect(hexa.logBeta).toBeGreaterThan(mono.logBeta);

    const strained = computeChelateEffect(2, 40);
    expect(strained.deltaH).toBeGreaterThan(computeChelateEffect(2, 0).deltaH);
  });

  it('switches IR diagnostic bands cleanly between M-NCS and M-SCN', () => {
    const nBound = computeLinkageCT(0, 19000);
    const sBound = computeLinkageCT(1, 19000);
    expect(sBound.nuCN).toBeGreaterThan(nBound.nuCN);
    expect(sBound.nuCS).toBeLessThan(nBound.nuCS);
    expect(nBound.ctEpsilonMax).toBeGreaterThan(nBound.ddEpsilonMax * 50);
  });
});

describe('chemistryMathV2 — Red Pill (invalid & out-of-range inputs)', () => {
  it('clamps extreme charges, NaN, and unknown presets safely', () => {
    const badBB = computeBackbondingState(Number.NaN, 99);
    expect(badBB.hapticity).toBe(5);
    expect(Number.isFinite(badBB.nuCO)).toBe(true);

    const badQ = computeOrbitalQuenching('nonexistent', Number.POSITIVE_INFINITY);
    expect(badQ.zeta).toBe(2500);
    expect(Number.isFinite(badQ.muEff300K)).toBe(true);

    const badJ = computeExchangeCoupling(-9999);
    expect(badJ.J).toBe(-400);
    expect(Number.isFinite(bleaneyBowersChiT(0, -400))).toBe(true);

    const badChelate = computeChelateEffect(-3, 500);
    expect(badChelate.denticity).toBe(1);
    expect(badChelate.ringStrainKj).toBe(40);
  });
});

import {describe, expect, it} from 'vitest';
import {formatAnchorKey, formatAnchorValue, formatChemistryProse} from '@/src/utils/formulaFormat';

describe('formatChemistryProse (Blue Pill & Red Pill)', () => {
  it('formats common spectroscopy, orbital, symmetry, and formula notation cleanly', () => {
    expect(formatChemistryProse('2T2g -> 2Eg (~20,300 cm^-1)')).toBe(
      '$^{2}T_{2g}$ → $^{2}E_{g}$ (~20,300 cm⁻¹)'
    );
    expect(formatChemistryProse('t2g^1 in Oh with mu_eff and eta5-Cp')).toBe(
      '$t_{2g}^{1}$ in $O_h$ with $\\mu_{\\mathrm{eff}}$ and η⁵-Cp'
    );
    expect(formatChemistryProse('Oxidized by O2 in H2O for d0 [Ti(H2O)6]3+')).toBe(
      'Oxidized by O₂ in H₂O for d⁰ [Ti(H₂O)₆]³⁺'
    );
  });

  it('preserves everyday English words and Fe(III)/Fe(II) redox couple readability', () => {
    expect(formatChemistryProse('Fe(III)/Fe(II)')).toBe('Fe(III)/Fe(II)');
    expect(formatChemistryProse('Strong bond order note and beta-like behavior')).toContain('Strong bond order note');
    expect(formatChemistryProse('Good reduction mode in solution')).toBe('Good reduction mode in solution');
  });

  it('handles empty, undefined, and array anchor values safely (Red Pill)', () => {
    expect(formatChemistryProse('')).toBe('');
    expect(formatChemistryProse(undefined)).toBe('');
    expect(formatAnchorValue(null)).toBe('—');
    expect(formatAnchorValue([1850, 2120])).toBe('1850 – 2120');
    expect(formatAnchorValue('high_spin')).toBe('high spin');
    expect(formatAnchorKey('mu_eff_bm')).toBe('Effective moment μ (BM)');
  });
});

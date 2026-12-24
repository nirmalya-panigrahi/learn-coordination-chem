/**
 * Converts plain ASCII coordination-chemistry formulas and shorthand notations
 * into clean KaTeX-compatible LaTeX strings for consistent math rendering.
 */
function formatSingleFormulaToken(rawToken: string): string {
  let token = rawToken.trim();
  if (!token) return '';

  // Handle Greek stereochemical prefixes at start (Delta-, Lambda-, fac-, trans-, cis-, mer-)
  const prefixMatch = token.match(/^(Delta|Lambda|cis|trans|fac|mer)-(.+)$/);
  let prefixLatex = '';
  if (prefixMatch) {
    const [, prefix, rest] = prefixMatch;
    if (prefix === 'Delta') prefixLatex = '\\Delta\\text{-}';
    else if (prefix === 'Lambda') prefixLatex = '\\Lambda\\text{-}';
    else prefixLatex = `\\textit{${prefix}}\\text{-}`;
    token = rest;
  }

  // Handle polymeric subscript _n at end
  let polymerSuffix = '';
  if (token.endsWith('_n')) {
    polymerSuffix = '_n';
    token = token.slice(0, -2);
  }

  // Handle trailing charge such as 2+, 3-, +, -, 2-/3-, 5+
  let chargeLatex = '';
  const chargeMatch = token.match(/^(.+?\])(\d*[+-](?:\/\d*[+-])?)$/);
  if (chargeMatch) {
    token = chargeMatch[1];
    chargeLatex = `^{${chargeMatch[2]}}`;
  } else if (/\)$/.test(token) === false && /[A-Za-z0-9]$/.test(token)) {
    const simpleCharge = token.match(/^([A-Z][a-z]?\d?)(\d*[+-])$/);
    if (simpleCharge && !/^(H2O|NH3)$/.test(simpleCharge[1])) {
      token = simpleCharge[1];
      chargeLatex = `^{${simpleCharge[2]}}`;
    }
  }

  // Replace ASCII Greek hapticity / bridging tokens safely
  let body = token
    .replace(/mu(\d*)-/g, (_m, n) => `\\mu_{${n}}`)
    .replace(/mu-eta(\d+):eta(\d+)-/g, (_m, a, b) => `\\mu\\text{-}\\eta^{${a}}{:}\\eta^{${b}}\\text{-}`)
    .replace(/eta(\d+)-/g, (_m, n) => `\\eta^{${n}}\\text{-}`)
    .replace(/·/g, '\\cdot ')
    .replace(/=/g, '{=}')
    .replace(/•/g, '^{\\bullet}');

  // Subscript digits inside chemical formulas (skip digits already inside _{...} or ^{...})
  body = body.replace(/(?<![_^\\{a-zA-Z])([A-Za-z)\]])(\d+)/g, '$1_{$2}');
  // Wrap plain Latin letter runs in \mathrm{...} while preserving LaTeX commands
  body = body.replace(/\\[a-zA-Z]+(?:\{[^}]*\})?|[A-Za-z]+/g, (segment) => {
    if (segment.startsWith('\\')) return segment;
    return `\\mathrm{${segment}}`;
  });

  // Clean up accidental double \mathrm around \text or braces already handled
  return `${prefixLatex}${body}${chargeLatex}${polymerSuffix}`;
}

export function formatFormulaToLatex(rawFormula: string): string {
  if (!rawFormula || typeof rawFormula !== 'string') return '';

  const trimmed = rawFormula.trim();
  if (!trimmed) return '';

  // Keep parenthetical descriptive names outside math mode when present
  const parenNoteMatch = trimmed.match(/^(.+?)\s+\(([^()]+)\)$/);
  if (parenNoteMatch && /[A-Za-z]{4,}/.test(parenNoteMatch[2])) {
    const formulaPart = formatFormulaToLatex(parenNoteMatch[1]);
    return `${formulaPart}\\;\\text{(${parenNoteMatch[2]})}`;
  }

  // Split comparative expressions on " vs " or " / " while preserving separator text
  const parts = trimmed.split(/(\s+vs\s+|\s+\/\s+)/);
  return parts
    .map((part) => {
      if (part === ' vs ') return '\\;\\text{vs}\\;';
      if (part === ' / ') return '\\;/\\;';
      return formatSingleFormulaToken(part);
    })
    .join('');
}

export function formatHumanLabel(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\bAgno3\b/g, 'AgNO₃')
    .replace(/\bCro4\b/g, 'CrO₄')
    .replace(/\bCo\b/g, 'Co')
    .replace(/\bNo2\b/g, 'NO₂')
    .replace(/\bOno\b/g, 'ONO')
    .replace(/\bEdta\b/g, 'EDTA')
    .replace(/\bIr\b/g, 'IR')
    .replace(/\bNmr\b/g, 'NMR')
    .replace(/\bUv Vis\b/g, 'UV-Vis')
    .replace(/\bH2o\b/g, 'H₂O')
    .replace(/\bNh3\b/g, 'NH₃')
    .replace(/\bPt\b/g, 'Pt')
    .replace(/\bFe\b/g, 'Fe')
    .replace(/\bPb\b/g, 'Pb')
    .replace(/\bCl\b/g, 'Cl')
    .replace(/\bY4 Minus\b/g, 'Y⁴⁻')
    .replace(/\b2minus\b/gi, '²⁻');
}

export function formatPointGroupLatex(pg: string | undefined): string {
  if (!pg) return '';
  const cleaned = pg.trim();
  const map: Record<string, string> = {
    Oh: 'O_h',
    Td: 'T_d',
    D4h: 'D_{4h}',
    D3h: 'D_{3h}',
    D3d: 'D_{3d}',
    D2h: 'D_{2h}',
    D3: 'D_3',
    C4v: 'C_{4v}',
    C3v: 'C_{3v}',
    C2v: 'C_{2v}',
    C1: 'C_1',
    Cs_hemidirected: 'C_s\\text{ (hemidirected)}',
    C3v_bridged: 'C_{3v}\\text{ (bridged)}',
    Td_node_cubic_lattice: 'T_d\\text{ node (cubic lattice)}',
  };
  return map[cleaned] ?? cleaned.replace(/_/g, ' ');
}

export function formatAnchorKey(key: string): string {
  const labels: Record<string, string> = {
    mu_eff_bm: 'μ_eff (BM)',
    valence_electron_count: 'Valence e⁻ count',
    valence_d_count: 'Valence d count',
    typical_cn: 'Typical CN',
    ground_term: 'Ground term',
    geometry: 'Geometry',
    ir_nu_sf_cm1: 'IR ν(Sb–F) (cm⁻¹)',
    ir_nu_co_cm1: 'IR ν(CO) (cm⁻¹)',
    ir_nu_oo_cm1: 'IR ν(O–O) (cm⁻¹)',
    lone_pair_state: 'Lone-pair state',
    ring_hapticity: 'Ring hapticity (η)',
    nmr_ch2_ppm: 'NMR =CH₂ (ppm)',
    oxidation_state: 'Oxidation state',
    cluster_valence_electrons: 'Cluster e⁻ (CVE)',
    m_m_bonds: 'M–M bonds',
    oxidized_state: 'Oxidized state',
    reduced_state: 'Reduced state',
    ground_spin_oxidized: 'Oxidized spin S',
    color_pair: 'Color pair',
    point_group: 'Point group',
    cavity_diameter_pm: 'Cavity diameter (pm)',
    k_plus_diameter_pm: 'K⁺ diameter (pm)',
    enemark_feltham: 'Enemark–Feltham',
    log_beta_approx: 'log β (approx.)',
    agcl_moles_precipitated: 'AgCl precipitated (mol)',
  };
  return labels[key] ?? formatHumanLabel(key);
}

export function formatAnchorValue(value: unknown): string {
  if (Array.isArray(value)) {
    if (value.length === 2 && typeof value[0] === 'number' && typeof value[1] === 'number') {
      return value[0] === value[1] ? `${value[0]}` : `${value[0]} – ${value[1]}`;
    }
    return value.map((v) => String(v)).join(', ');
  }
  if (value === null || value === undefined) return '—';
  return String(value);
}

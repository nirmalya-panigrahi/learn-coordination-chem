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
    mu_eff_bm: 'Effective moment μ (BM)',
    valence_electron_count: 'Valence e⁻ count',
    valence_d_count: 'Valence d count',
    typical_cn: 'Typical CN (bonds)',
    ground_term: 'Ground state term',
    geometry: 'Geometry',
    ir_nu_sf_cm1: 'IR ν(Sb–F) (cm⁻¹)',
    ir_nu_co_cm1: 'IR ν(CO) (cm⁻¹)',
    ir_nu_oo_cm1: 'IR ν(O–O) (cm⁻¹)',
    lone_pair_state: 'Lone-pair state',
    ring_hapticity: 'Ring hapticity (η)',
    nmr_ch2_ppm: 'NMR =CH₂ (ppm)',
    oxidation_state: 'Oxidation state',
    cluster_valence_electrons: 'Cluster e⁻ (CVE)',
    m_m_bonds: 'Metal–metal bonds',
    oxidized_state: 'Oxidized state',
    reduced_state: 'Reduced state',
    ground_spin_oxidized: 'Oxidized spin S',
    color_pair: 'Color pair',
    point_group: 'Point group (symmetry)',
    cavity_diameter_pm: 'Cavity diameter (pm)',
    k_plus_diameter_pm: 'K⁺ diameter (pm)',
    enemark_feltham: 'Enemark–Feltham count',
    log_beta_approx: 'log β (approx.)',
    agcl_moles_precipitated: 'AgCl precipitated (mol)',
  };
  return labels[key] ?? formatHumanLabel(key);
}

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
};

const SUBSCRIPTS: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
};

function toSuperscript(s: string): string {
  return s.replace(/[0-9+-]/g, (ch) => SUPERSCRIPTS[ch] ?? ch);
}

function toSubscript(s: string): string {
  return s.replace(/[0-9]/g, (ch) => SUBSCRIPTS[ch] ?? ch);
}

/**
 * Formats plain ASCII coordination-chemistry prose from the JSON datasets
 * into readable typography with crisp Unicode subscripts/superscripts and
 * KaTeX inline tokens (for symbols lacking full Unicode glyphs like t2g, Oh, μ_eff).
 * Designed to be rendered with <MathText text={formatChemistryProse(raw)} />.
 */
export function formatChemistryProse(raw: string | undefined): string {
  if (!raw || typeof raw !== 'string') return '';

  let s = raw
    // Normalize arrows and comparison signs
    .replace(/\s*<->\s*/g, ' ↔ ')
    .replace(/\s*->\s*/g, ' → ')
    .replace(/>=/g, '≥')
    .replace(/<=/g, '≤')
    // Units & bond/transition dashes
    .replace(/cm\^-1|cm-1/g, 'cm⁻¹')
    .replace(/M\^-1\s*cm\^-1/g, 'M⁻¹ cm⁻¹')
    .replace(/\bpi-pi\*/g, 'π→π*')
    .replace(/\bpi\*/g, 'π*')
    .replace(/\bd-d\b/g, 'd–d')
    .replace(/\bf-f\b/g, 'f–f')
    .replace(/\bM-M\b/g, 'M–M')
    .replace(/\bM-L\b/g, 'M–L')
    .replace(/\bPt-Cl\b/g, 'Pt–Cl')
    .replace(/\bO-O\b/g, 'O–O')
    .replace(/\bN-N\b/g, 'N–N')
    .replace(/\bFe-S\b/g, 'Fe–S')
    .replace(/\bFe-O\b/g, 'Fe–O')
    .replace(/\bC-O\b/g, 'C–O')
    .replace(/\bV-O\b/g, 'V–O')
    // Special symbol/subscript pairs rendered via KaTeX for guaranteed font clarity
    .replace(/\bQ_theta\s*\/\s*Q_epsilon\b/g, '$Q_\\theta / Q_\\epsilon$')
    .replace(/\bQ_theta\b/g, '$Q_\\theta$')
    .replace(/\bQ_epsilon\b/g, '$Q_\\epsilon$')
    .replace(/\bmu_eff\b/g, '$\\mu_{\\mathrm{eff}}$')
    .replace(/\bmu_so\b/g, '$\\mu_{\\mathrm{so}}$')
    .replace(/\bmu_B\b/g, '$\\mu_B$')
    .replace(/\bg_J\b/g, '$g_J$')
    .replace(/\bm_J\b/g, '$m_J$')
    .replace(/\bDelta_o\b/g, '$\\Delta_o$')
    .replace(/\bDelta_t\b/g, '$\\Delta_t$')
    .replace(/\bK_f'/g, "$K_f'$")
    .replace(/\bK_d\b/g, '$K_d$')
    .replace(/\bt2g\^(\d)/g, (_m, n) => `$t_{2g}^{${n}}$`)
    .replace(/\bt2g\b/g, '$t_{2g}$')
    .replace(/\be_g\b/g, '$e_g$')
    .replace(/\bd_z2\b|\bdz2\b/g, '$d_{z^2}$')
    .replace(/\bd_x2-y2\b/g, '$d_{x^2-y^2}$')
    // Term symbols common in the JSON datasets
    .replace(/\b([1-8])([A-Z])([12]?g)\b/g, (_m, mult, term, sym) => `$^{${mult}}${term}_{${sym}}$`)
    .replace(/\b2D\b(?=\s+free-ion)/g, '$^2D$')
    .replace(/\b3MLCT\b/g, '$^3\\mathrm{MLCT}$')
    .replace(/\b5D0\b/g, '$^5D_0$')
    .replace(/\b7F2\b/g, '$^7F_2$')
    .replace(/\b8S7\/2\b/g, '$^8S_{7/2}$')
    .replace(/\b4A2\b/g, '$^4A_2$')
    .replace(/\b3A2g\b/g, '$^3A_{2g}$')
    .replace(/\b6A1g\b/g, '$^6A_{1g}$')
    // Point group tokens
    .replace(/\bOh\b/g, '$O_h$')
    .replace(/\bTd\b/g, '$T_d$')
    .replace(/\bD4h\b/g, '$D_{4h}$')
    .replace(/\bD3h\b/g, '$D_{3h}$')
    .replace(/\bD3d\b/g, '$D_{3d}$')
    .replace(/\bD2h\b/g, '$D_{2h}$')
    .replace(/\bD2d\b/g, '$D_{2d}$')
    .replace(/\bC4v\b/g, '$C_{4v}$')
    .replace(/\bC3v\b/g, '$C_{3v}$')
    .replace(/\bC2v\b/g, '$C_{2v}$')
    // Bridging / hapticity Greek prefixes
    .replace(/\beta\^?(\d+)(?!\w)/g, (_m, n) => `η${toSuperscript(n)}`)
    .replace(/\bmu(\d+)-/g, (_m, n) => `μ${toSubscript(n)}-`)
    .replace(/\bmu-/g, 'μ-')
    // Greek letters used as standalone chemistry words
    .replace(/\bnu\(/g, 'ν(')
    .replace(/\bpi\b/g, 'π')
    .replace(/\bsigma\b/g, 'σ')
    .replace(/\bdelta\b/g, 'δ')
    .replace(/\bzeta\b/g, 'ζ')
    .replace(/\blambda\b/g, 'λ')
    .replace(/\balpha\b/g, 'α')
    .replace(/\bbeta\b/g, 'β')
    .replace(/\btheta\b/g, 'θ')
    .replace(/\bepsilon\b/g, 'ε')
    // Electron counts like d0, d6, d10, 4f7, 5s2, 6s2
    .replace(/\b([3456][spdf]|d)(\d{1,2})\b/g, (_m, orb, n) => `${orb}${toSuperscript(n)}`)
    // Caret exponents like 10^8 or ]^2+
    .replace(/\^(\d+[+-]?|[+-])/g, (_m, exp) => toSuperscript(exp))
    // Common molecules/ligands in prose (avoiding English words)
    .replace(/\bH2O\b/g, 'H₂O')
    .replace(/\bNH3\b/g, 'NH₃')
    .replace(/\bN2\b/g, 'N₂')
    .replace(/\bH2\b/g, 'H₂')
    .replace(/\bO2\b/g, 'O₂')
    .replace(/\bCO2\b/g, 'CO₂')
    .replace(/\bNO2\b/g, 'NO₂')
    .replace(/\bSO4\b/g, 'SO₄')
    .replace(/\bNO3\b/g, 'NO₃')
    .replace(/\bAgNO3\b/g, 'AgNO₃')
    .replace(/\bFe\(OH\)3\b/g, 'Fe(OH)₃')
    .replace(/\bC2H4\b/g, 'C₂H₄')
    .replace(/\bPPh3\b/g, 'PPh₃')
    .replace(/\bPCy3\b/g, 'PCy₃')
    .replace(/\bCH2\b/g, 'CH₂')
    .replace(/\bCH3\b/g, 'CH₃')
    // Closing parenthesis stoichiometric subscripts like (H2O)6 -> (H₂O)₆
    .replace(/\)(\d+)/g, (_m, n) => `)${toSubscript(n)}`)
    // Brackets followed by trailing ion charges (e.g. [Ti(H2O)6]3+)
    .replace(/\](\d+[+-]|[+-])/g, (_m, ch) => `]${toSuperscript(ch)}`);

  return s;
}

export function formatAnchorValue(value: unknown): string {
  if (Array.isArray(value)) {
    if (value.length === 2 && typeof value[0] === 'number' && typeof value[1] === 'number') {
      return value[0] === value[1] ? `${value[0]}` : `${value[0]} – ${value[1]}`;
    }
    return value.map((v) => formatChemistryProse(String(v)).replace(/_/g, ' ')).join(', ');
  }
  if (value === null || value === undefined) return '—';
  return formatChemistryProse(String(value)).replace(/_/g, ' ');
}

# CoordAtlas — Interactive Coordination Chemistry Visual Atlas

![React](https://img.shields.io/badge/React-19-0369A1?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![KaTeX](https://img.shields.io/badge/KaTeX-Math%20Typesetting-047857?style=flat-square)
![Vitest](https://img.shields.io/badge/Tests-Vitest%20%2B%20RTL-B45309?style=flat-square)
![Deploy](https://img.shields.io/badge/Deploy-GitHub%20Pages-0F172A?style=flat-square&logo=github)

A calm, learning-friendly interactive web atlas for **IChO-level coordination chemistry**, opening with an **Overview & Basics hero page** (interactive octahedral primer, four foundational mental models, and full syllabus roadmap) and a **dedicated left sidebar** across a connected **4-part, 12-page learning sequence**. Each page pairs interactive scientific SVG graphics with clear **KaTeX mathematical formatting**, step-by-step explanations, and connection links showing how each idea builds on the last.

## Connected Learning Sequence (4 Parts · 12 Pages)

1. **Part 1 — Bonding, Splitting & Geometry**
   - `01` High-Spin vs. Low-Spin Crossover ($\Delta_o$ vs. $\Pi_{\mathrm{eff}}$, $\mu_{\mathrm{so}}$)
   - `02` Tetrahedral vs. Octahedral Splitting ($\Delta_t \approx \frac{4}{9}\Delta_o$, inversion symmetry $i$)
   - `03` Jahn-Teller Surfaces ($e_g$ vs. $t_{2g}$, Mexican-hat distortion)
   - `04` Dewar–Chatt–Duncanson Backbonding & $\eta^5 \to \eta^3$ Ring Slip
2. **Part 2 — Electronic Spectra & Color**
   - `05` Tanabe-Sugano Diagrams ($d^2$–$d^8$, Racah $B$, UV-Vis projections)
   - `06` Nephelauxetic Effect ($\beta = B_{\mathrm{complex}}/B_{\mathrm{free}}$, cloud expansion)
   - `07` Ambidentate Linkage & Charge-Transfer Bands ($\mathrm{M{-}NCS/SCN}$, LMCT/MLCT)
3. **Part 3 — Magnetism & Exchange Coupling**
   - `08` Orbital Quenching, Spin-Orbit Coupling ($\zeta$) & $4f$ Landé $g_J$
   - `09` Superexchange & Bleaney–Bowers Dimers ($\hat{\mathcal{H}} = -2J\,\mathbf{S}_1\cdot\mathbf{S}_2$)
4. **Part 4 — Thermodynamics, Substitution & Redox**
   - `10` Chelate, Strain & Macrocyclic Energetics ($\kappa^1$–$\kappa^6$, $\Delta G^\circ$)
   - `11` Square-Planar Substitution & Trans-Effect ($16e^- \to 18e^-\text{ TBP} \to 16e^-$)
   - `12` Lability, Taube Inner-Sphere Bridge & Marcus Reorganization ($\lambda_{\mathrm{in}} \propto \Delta r^2$)

## Architecture

```mermaid
flowchart TD
    V1["public/assets/aistudio/*.json\nCore Curriculum (v1)"] --> Hook["useCurriculum Hook\nFetch · Merge · Fallback · Retry"]
    V2["public/assets/aistudio/icho-coord-2_*.json\nComplement Curriculum (v2)"] --> Hook
    Hook --> App["App Shell\nSidebar Navigation (Desktop + Mobile Drawer)"]
    Guides["src/data/lemmaGuides.ts + lemmaGuidesV2.ts\nKaTeX Explanations & Symbol Glossary"] --> Page["ConceptPage\nOne Concept Per Page"]
    App --> Page
    Page --> Math["MathFormula / MathText\nKaTeX + Inline Emphasis"]
    Page --> Switch["VisualLabSwitch"]
    Switch --> Labs["12 Interactive SVG Labs\nCoupled to Sliders & Presets"]
    Labs --> Engine["chemistryMath.ts + chemistryMathV2.ts\nPure Physics & Chemistry Equations"]
```

## Getting Started

```bash
npm install
npm run dev
```

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server on port `3000` |
| `npm run build` | Build production static bundle into `dist/` |
| `npm run lint` | Run TypeScript type check (`tsc --noEmit`) |
| `npm test` | Run automated Vitest + React Testing Library suite |

## Deployment (GitHub Pages)

The repository includes `.github/workflows/deploy.yml` configured with `base: '/learn-coordination-chem/'` in `vite.config.ts` to deploy on every push to `main`.

## Security & Secret Hygiene

Pure client-side static app with no backend secrets or AI service calls. All `.env*` files are excluded via `.gitignore` (with `.env.example` committed as a template).

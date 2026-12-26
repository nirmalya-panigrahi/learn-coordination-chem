# CoordAtlas — Interactive Coordination Chemistry Visual Atlas

![React](https://img.shields.io/badge/React-19-0369A1?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![KaTeX](https://img.shields.io/badge/KaTeX-Math%20Typesetting-047857?style=flat-square)
![Vitest](https://img.shields.io/badge/Tests-Vitest%20%2B%20RTL-B45309?style=flat-square)
![Deploy](https://img.shields.io/badge/Deploy-GitHub%20Pages-0F172A?style=flat-square&logo=github)

A calm, learning-friendly interactive web atlas for **IChO-level coordination chemistry**, opening with an **Overview & Basics hero page** (interactive octahedral primer, four foundational mental models, and full syllabus roadmap), a **dedicated left sidebar**, a connected **5-part, 17-page learning sequence**, a **full 118-element Interactive Periodic Table** covering **51 elements and 89 flagship complexes** with full-page dossiers, and a dedicated **Olympiad Problems** numeric practice page.

## Connected Learning Sequence (5 Parts · 17 Pages)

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
5. **Part 5 — Nomenclature, Structure, Counting & Equilibria**
   - `13` IUPAC Nomenclature of Complexes (practice checker & ligand order)
   - `14` Isomer Counting & Optical Activity (geometric & enantiomer pairs)
   - `15` The 18-Electron Rule & Cluster M–M Bond Counting
   - `16` Octahedral Molecular Orbital Diagram ($\sigma$ and $\pi$ bonding)
   - `17` Stepwise Stability Constants ($K_1 \dots K_n$, $\beta_n$, speciation $\alpha_n(\mathrm{pL})$)

## Worked Olympiad Numerical Problems

- Dedicated **Olympiad Problems** sidebar page (`#olympiad-problems`) with **8 verified numerical problems**, category filters, tolerance-checked inputs, hints, expandable KaTeX step-by-step derivations, and local progress persistence (`localStorage`).

## Interactive Periodic Table & Element Dossiers

- **Full 118-element IUPAC grid** highlighting **51 covered elements** (dimming uncovered ones) with a responsive mobile **List view**.
- **Errata-patched merge (`v4`–`v8`)**: automatically applies all 5 `v7` corrections (including moving the brown-ring complex from **Cr** to **Fe** as $[\mathrm{Fe(H_2O)_5(NO)}]^{2+}$), folds bioinorganic/isomer buckets under parent elements, and attaches `v8` workflows, isomer/IR-Raman/NMR selection rules, and $E^\circ$ redox shift charts.
- **Study tools**: filter by linked lemma, chemical property, or search; explore **Exam Traps & Confusable Pairs** with cross-links; run the deterministic **Clue-to-Compound Practice Check**; and click **Try in Lab** to open any linked interactive SVG lab with compound presets preloaded.
- **Unified SVG structure diagrams**: every one of the **89 flagship complexes** renders a consistent, offline-ready vector geometry schematic inside its Element Dossier with color-coded donor atoms (`N/O/F`, `Cl/I/S/P`, `C/π/H`), bond-order/Jahn-Teller annotations, and geometry captions.

## Architecture

```mermaid
flowchart TD
    V1["public/assets/aistudio/*.json\nCore + Complement Curriculum (v1–v2)"] --> Hook["useCurriculum Hook\nFetch · Merge · Fallback · Retry"]
    V4["public/assets/aistudio/icho-coord-3..7.json\nElement Datasets (v4–v8)"] --> AtlasHook["useElementAtlas Hook\nMerge · 5 Errata Patches · Extensions"]
    Hook --> App["App Shell\nSidebar Navigation & Hash Routing"]
    AtlasHook --> App
    Guides["src/data/lemmaGuides.ts + lemmaGuidesV2.ts\n+ foundationsCurriculum.ts (KaTeX Guides)"] --> Page["ConceptPage\nOne Concept Per Page + Preset Banner"]
    App --> Page
    App --> PT["PeriodicTablePage\n118-Element Grid · Filters · Clue Quiz"]
    App --> Dossier["ElementDossierPage\nRedox SVG · Isomer Rules · Traps · Try in Lab"]
    App --> Prob["OlympiadProblemsPage\n8 Worked Numerical Problems"]
    Page --> Math["MathFormula / MathText\nKaTeX + Inline Emphasis"]
    Page --> Switch["VisualLabSwitch"]
    Switch --> Labs["17 Interactive SVG Labs\nPreset-Enabled Sliders"]
    Labs --> Engine["chemistryMath.ts + chemistryMathV2.ts\n+ foundationsMath.ts"]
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

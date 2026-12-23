# CoordAtlas — Interactive Coordination Chemistry Visual Atlas

![React](https://img.shields.io/badge/React-19-0369A1?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![KaTeX](https://img.shields.io/badge/KaTeX-Math%20Typesetting-047857?style=flat-square)
![Vitest](https://img.shields.io/badge/Tests-Vitest%20%2B%20RTL-B45309?style=flat-square)
![Deploy](https://img.shields.io/badge/Deploy-GitHub%20Pages-0F172A?style=flat-square&logo=github)

A calm, learning-friendly interactive web atlas for **IChO-level coordination chemistry**. Each concept occupies its own focused page with **one central idea**, **interactive scientific SVG graphics**, and **clear KaTeX mathematical formatting**.

## Concept Pages

1. **Ligand-Field Splitting & Spin-Crossover**
   - High-Spin vs. Low-Spin Crossover ($\Delta_o$ vs. $\Pi_{\mathrm{eff}}$, $\mu_{\mathrm{so}}$, Boltzmann population)
   - Tetrahedral-to-Octahedral Angle Morph ($\Delta_t \approx \frac{4}{9}\Delta_o$, inversion symmetry $i$, Laporte $\varepsilon_{\max}$)
2. **Electronic Spectra, Tanabe-Sugano & Covalency**
   - Tanabe-Sugano Diagrams & UV-Vis Projections ($d^2$–$d^8$, Racah $B$, non-crossing curvature, crossover discontinuities)
   - Nephelauxetic Effect ($\beta = B_{\mathrm{complex}}/B_{\mathrm{free}}$, cloud radius expansion, LMCT edge shift)
3. **Jahn-Teller Distortion & Vibronic Coupling**
   - Strong $e_g$ vs. Weak $t_{2g}$ Mexican-Hat Surfaces ($Q_\theta, Q_\epsilon$, axial/equatorial bonds, EPR $g_\parallel / g_\perp$)
4. **Substitution, Trans-Effect & Redox Pathways**
   - Associative Square-Planar Substitution & Trans-Effect ($16e^- \to 18e^- \text{ TBP} \to 16e^-$, barrier comparison)
   - Lability, Taube Inner-Sphere Bridge & Marcus Reorganization ($\lambda_{\mathrm{in}} \propto \Delta r^2$, $\Delta G^\ddagger$ parabolas)

## Architecture

```mermaid
flowchart TD
    JSON["public/assets/aistudio/*.json\nCanonical Curriculum Data"] --> Hook["useCurriculum Hook\nValidation · Loading · Error · Retry"]
    Hook --> App["App Shell\nTopBar · Concept Tabs · TopicsDrawer"]
    Guides["src/data/lemmaGuides.ts\nKaTeX Explanations & Symbol Glossary"] --> Page["ConceptPage\nOne Concept Per Page"]
    App --> Page
    Page --> Math["MathFormula / MathText\nKaTeX Safe Rendering"]
    Page --> Switch["VisualLabSwitch"]
    Switch --> Labs["7 Interactive SVG Labs\nCoupled to Sliders & Presets"]
    Labs --> Engine["src/utils/chemistryMath.ts\nPure Physics & Chemistry Equations"]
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

The repository includes `.github/workflows/deploy.yml`, which automatically runs tests, builds with `VITE_BASE_PATH=/<repo-name>/` (configured in `vite.config.ts`), and deploys to GitHub Pages on every push to `main`.

## Security & Secret Hygiene

This application is strictly client-side and static with no backend API keys or AI service calls. All `.env*` files are excluded via `.gitignore` (with `.env.example` committed as a template).

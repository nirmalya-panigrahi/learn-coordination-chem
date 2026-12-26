import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {afterEach, describe, expect, it, vi} from 'vitest';
import App from '@/src/App';

const loadJson = (filename: string) =>
  JSON.parse(readFileSync(path.resolve(process.cwd(), 'public/assets/aistudio', filename), 'utf-8'));

const FIXTURES: Record<string, unknown> = {
  'inchogemini-code-1797956690478_7b1214ed.json': loadJson('inchogemini-code-1797956690478_7b1214ed.json'),
  'icho-coord-2_f030ae2e.json': loadJson('icho-coord-2_f030ae2e.json'),
  'icho-coord-3_732bbf7d.json': loadJson('icho-coord-3_732bbf7d.json'),
  'icho-coord-4_cdf19ca4.json': loadJson('icho-coord-4_cdf19ca4.json'),
  'icho-coord-5_94302da7.json': loadJson('icho-coord-5_94302da7.json'),
  'icho-coord-6_c6479557.json': loadJson('icho-coord-6_c6479557.json'),
  'icho-coord-7_24e9c4d3.json': loadJson('icho-coord-7_24e9c4d3.json'),
};

function stubAllFetches() {
  const mock = vi.fn().mockImplementation((url: string) => {
    const key = Object.keys(FIXTURES).find((k) => String(url).includes(k));
    if (key) {
      return Promise.resolve({ok: true, status: 200, json: async () => FIXTURES[key]});
    }
    return Promise.resolve({ok: false, status: 404});
  });
  vi.stubGlobal('fetch', mock);
  return mock;
}

describe('App integration flows (curriculum sequence, periodic table, dossiers, quiz, presets)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.location.hash = '';
  });

  it('loads both JSON curricula and lands on the Overview hero with interactive octahedral primer', async () => {
    const user = userEvent.setup();
    const fetchMock = stubAllFetches();

    render(<App />);
    expect(screen.getByText(/Loading coordination chemistry concepts/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.getByRole('heading', {name: /From basic orbital splitting to full Olympiad mastery/i})
      ).toBeInTheDocument();
    });

    expect(fetchMock.mock.calls[0][0]).toMatch(
      /\/assets\/aistudio\/inchogemini-code-1797956690478_7b1214ed\.json$/
    );
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', {name: /Four Basics Before You Begin/i})).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /Metal Ion/i}));
    expect(screen.getByText(/Central Metal Ion/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', {name: /Off-Axis t₂g/i}));
    expect(screen.getByText(/Between-Axis Space/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /Start Step 01: Spin Crossover/i}));
    expect(screen.getByRole('heading', {name: /High-Spin vs\. Low-Spin Crossover/i})).toBeInTheDocument();

    const slider = screen.getByLabelText(/Ligand Field Splitting/i);
    fireEvent.change(slider, {target: {value: '35000'}});
    expect(screen.getAllByText('Low-Spin').length).toBeGreaterThanOrEqual(2);
  });

  it('opens the Periodic Table, filters elements, opens Iron dossier, launches preset lab, and runs clue quiz', async () => {
    const user = userEvent.setup();
    stubAllFetches();

    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('button', {name: /Periodic Table/i})).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', {name: /Periodic Table/i}));
    await waitFor(() => {
      expect(screen.getByRole('heading', {name: /Interactive Periodic Table/i})).toBeInTheDocument();
    });
    expect(screen.getByText(/Showing all 51 covered elements/i)).toBeInTheDocument();

    // Filter to Redox Data and verify live count narrows
    await user.click(screen.getByRole('button', {name: /Redox Data/i}));
    expect(screen.getByText(/5 elements · 6 complexes match/i)).toBeInTheDocument();

    // Open Iron dossier (should land on redox-enriched [Fe(EDTA)]-!)
    await user.click(screen.getByRole('button', {name: /Iron \(Fe\)/i}));
    expect(screen.getByRole('heading', {name: /Iron Dossier/i})).toBeInTheDocument();
    expect(screen.getByText(/Fe\(III\)\/Fe\(II\) Standard Potential Shift/i)).toBeInTheDocument();

    // Jump directly to Chelate Effect lab with preset loaded
    await user.click(screen.getByRole('button', {name: /Try in Lab/i}));
    expect(screen.getByText(/Loaded preset:/i)).toBeInTheDocument();
    expect(screen.getByRole('button', {name: /Back to Fe Dossier/i})).toBeInTheDocument();

    // Return to dossier, back to table (resets filter cleanly), open Practice Check quiz
    await user.click(screen.getByRole('button', {name: /Back to Fe Dossier/i}));
    await user.click(screen.getByRole('button', {name: /Back to Periodic Table/i}));
    expect(screen.getByText(/Showing all 51 covered elements/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', {name: /Practice Check/i}));
    expect(screen.getByRole('dialog', {name: /Clue-to-Compound practice check/i})).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', {name: /Clue-to-Compound practice check/i})).not.toBeInTheDocument();
  });

  it('follows the connected 4-part sequence via roadmap, Next Concept, sidebar, and Overview button', async () => {
    const user = userEvent.setup();
    stubAllFetches();

    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('button', {name: /Start Step 01: Spin Crossover/i})).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', {name: /Start Step 01: Spin Crossover/i}));
    expect(screen.getByRole('heading', {name: /High-Spin vs\. Low-Spin Crossover/i})).toBeInTheDocument();
    await user.click(screen.getByRole('button', {name: /Next Concept/i}));
    expect(screen.getByRole('heading', {name: /Tetrahedral Splitting & Parity Loss/i})).toBeInTheDocument();
    await user.click(screen.getByRole('button', {name: /Next Concept/i}));
    expect(screen.getByRole('heading', {name: /Jahn-Teller Distortion & Mexican Hat/i})).toBeInTheDocument();
    await user.click(screen.getByRole('button', {name: /Next Concept/i}));
    expect(screen.getByRole('heading', {name: /Dewar–Chatt–Duncanson Backbonding/i})).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /Superexchange & Clusters/i}));
    expect(screen.getByRole('heading', {name: /Superexchange & Bleaney–Bowers Singlets/i})).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /Linkage & CT Spectra/i}));
    expect(screen.getByRole('heading', {name: /Ambidentate Linkage & Charge-Transfer Bands/i})).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /Overview & Basics/i}));
    expect(
      screen.getByRole('heading', {name: /From basic orbital splitting to full Olympiad mastery/i})
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /Open curriculum sidebar/i}));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('displays error UI on fetch failure and recovers on retry (Red Pill)', async () => {
    const user = userEvent.setup();
    let shouldFailPrimary = true;
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (shouldFailPrimary && String(url).includes('inchogemini-code-1797956690478_7b1214ed.json')) {
        return Promise.resolve({ok: false, status: 500});
      }
      const key = Object.keys(FIXTURES).find((k) => String(url).includes(k));
      if (key) {
        return Promise.resolve({ok: true, status: 200, json: async () => FIXTURES[key]});
      }
      return Promise.resolve({ok: false, status: 404});
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('heading', {name: /Unable to Load Curriculum/i})).toBeInTheDocument();
    });

    shouldFailPrimary = false;
    await user.click(screen.getByRole('button', {name: /Try Again/i}));
    await waitFor(() => {
      expect(screen.getByRole('button', {name: /Start Step 01: Spin Crossover/i})).toBeInTheDocument();
    });
  });

  it('rejects malformed primary JSON payload cleanly (Red Pill)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({invalid: true}),
      })
    );

    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('heading', {name: /Unable to Load Curriculum/i})).toBeInTheDocument();
    });
  });

  it('opens Part 5 foundation labs and checks answers in Olympiad Problems', async () => {
    const user = userEvent.setup();
    stubAllFetches();

    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('button', {name: /Olympiad Problems/i})).toBeInTheDocument();
    });

    // Navigate to IUPAC Naming (Part 5) — appears in both sidebar and roadmap
    await user.click(screen.getAllByRole('button', {name: /IUPAC Naming/i})[0]);
    expect(screen.getByRole('heading', {name: /IUPAC Nomenclature of Complexes/i})).toBeInTheDocument();
    const nameInput = screen.getByLabelText(/Type the IUPAC name/i);
    await user.type(nameInput, 'tetraamminedichloridocobalt(III) chloride');
    await user.click(screen.getByRole('button', {name: /Check Name/i}));
    expect(screen.getByText(/Exact match!/i)).toBeInTheDocument();

    // Open 18-Electron Rule & verify cluster bond count
    await user.click(screen.getByRole('button', {name: /18-Electron Rule/i}));
    expect(screen.getByRole('heading', {name: /The 18-Electron Rule & M–M Bonds/i})).toBeInTheDocument();
    await user.click(screen.getByRole('button', {name: /Os₃\(CO\)₁₂/i}));
    expect(screen.getByText(/3 bonds/i)).toBeInTheDocument();

    // Open Olympiad Problems and verify OP-01 solution checking + derivation
    await user.click(screen.getByRole('button', {name: /Olympiad Problems/i}));
    expect(screen.getByRole('heading', {name: /Worked Olympiad Numerical Problems/i})).toBeInTheDocument();

    const op1Input = screen.getByLabelText(/Racah parameter B/i);
    await user.type(op1Input, '907');
    await user.click(screen.getAllByRole('button', {name: /Check Answer/i})[0]);
    expect(screen.getByText(/Correct!/i)).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', {name: /Worked Solution/i})[0]);
    expect(screen.getByText(/Apply the exact ³T₁g trace sum rule/i)).toBeInTheDocument();
  });
});

import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {afterEach, describe, expect, it, vi} from 'vitest';
import App from '@/src/App';

const V1_JSON = JSON.parse(
  readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/inchogemini-code-1797956690478_7b1214ed.json'),
    'utf-8'
  )
);

const V2_JSON = JSON.parse(
  readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/icho-coord-2_f030ae2e.json'),
    'utf-8'
  )
);

function stubDualFetch() {
  const mock = vi.fn().mockImplementation((url: string) => {
    if (String(url).includes('icho-coord-2_f030ae2e.json')) {
      return Promise.resolve({ok: true, status: 200, json: async () => V2_JSON});
    }
    return Promise.resolve({ok: true, status: 200, json: async () => V1_JSON});
  });
  vi.stubGlobal('fetch', mock);
  return mock;
}

describe('App integration flows (merged v1 + v2 curriculum & sidebar navigation)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.location.hash = '';
  });

  it('loads both JSON curricula and lands on the Overview hero with interactive octahedral primer', async () => {
    const user = userEvent.setup();
    const fetchMock = stubDualFetch();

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
    expect(screen.getAllByText(/4 parts · 12 concept pages/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('heading', {name: /Four Basics Before You Begin/i})).toBeInTheDocument();

    // Test interactive octahedral primer buttons on the hero card
    await user.click(screen.getByRole('button', {name: /Metal Ion/i}));
    expect(screen.getByText(/Central Metal Ion/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', {name: /Off-Axis t₂g/i}));
    expect(screen.getByText(/Between-Axis Space/i)).toBeInTheDocument();

    // Start Step 01 and interact with Spin Crossover slider
    await user.click(screen.getByRole('button', {name: /Start Step 01: Spin Crossover/i}));
    expect(screen.getByRole('heading', {name: /High-Spin vs\. Low-Spin Crossover/i})).toBeInTheDocument();

    const slider = screen.getByLabelText(/Ligand Field Splitting/i);
    fireEvent.change(slider, {target: {value: '35000'}});
    expect(screen.getAllByText('Low-Spin').length).toBeGreaterThanOrEqual(2);
  });

  it('follows the connected 4-part sequence via roadmap, Next Concept, sidebar, and Overview button', async () => {
    const user = userEvent.setup();
    stubDualFetch();

    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('button', {name: /Start Step 01: Spin Crossover/i})).toBeInTheDocument();
    });

    // Enter Step 01 from hero CTA, then step 01 -> 02 -> 03 -> 04 via Next Concept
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

    // Return to Overview & Basics hero page via sidebar
    await user.click(screen.getByRole('button', {name: /Overview & Basics/i}));
    expect(
      screen.getByRole('heading', {name: /From basic orbital splitting to full Olympiad mastery/i})
    ).toBeInTheDocument();

    // Open mobile sidebar drawer and close with Escape
    await user.click(screen.getByRole('button', {name: /Open curriculum sidebar/i}));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('displays error UI on fetch failure and recovers on retry (Red Pill)', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ok: false, status: 500})
      .mockResolvedValueOnce({ok: false, status: 500})
      .mockResolvedValueOnce({ok: true, status: 200, json: async () => V1_JSON})
      .mockResolvedValueOnce({ok: true, status: 200, json: async () => V2_JSON});
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('heading', {name: /Unable to Load Curriculum/i})).toBeInTheDocument();
    });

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
});

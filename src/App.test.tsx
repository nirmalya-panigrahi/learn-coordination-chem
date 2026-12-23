import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {afterEach, describe, expect, it, vi} from 'vitest';
import App from '@/src/App';

const REAL_JSON = JSON.parse(
  readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/inchogemini-code-1797956690478_7b1214ed.json'),
    'utf-8'
  )
);

describe('App integration flows', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.location.hash = '';
  });

  it('shows loading state then renders the first single-concept page with interactive controls', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => REAL_JSON,
      })
    );

    render(<App />);
    expect(screen.getByText(/Loading coordination chemistry concepts/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('heading', {name: /High-Spin vs\. Low-Spin Crossover/i})).toBeInTheDocument();
    });

    expect(vi.mocked(fetch).mock.calls[0][0]).toMatch(
      /\/assets\/aistudio\/inchogemini-code-1797956690478_7b1214ed\.json$/
    );

    // Switch slider to strong field and verify Low-Spin transition
    const slider = screen.getByLabelText(/Ligand Field Splitting/i);
    fireEvent.change(slider, {target: {value: '35000'}});
    expect(screen.getAllByText('Low-Spin').length).toBeGreaterThanOrEqual(2);
  });

  it('navigates across sections, concept tabs, and Topics drawer (Escape closes)', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => REAL_JSON,
      })
    );

    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('button', {name: 'Spectra & Racah'})).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', {name: 'Spectra & Racah'}));
    expect(screen.getByRole('heading', {name: /Tanabe-Sugano Diagrams & Spectra/i})).toBeInTheDocument();

    await user.click(screen.getByRole('tab', {name: 'Nephelauxetic Effect'}));
    expect(screen.getByRole('heading', {name: /Nephelauxetic Covalency & Racah B/i})).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /All Topics/i}));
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
      .mockResolvedValueOnce({ok: true, json: async () => REAL_JSON});
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('heading', {name: /Unable to Load Curriculum/i})).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', {name: /Try Again/i}));
    await waitFor(() => {
      expect(screen.getByRole('heading', {name: /High-Spin vs\. Low-Spin Crossover/i})).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('rejects malformed JSON payload cleanly (Red Pill)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({invalid: true}),
      })
    );

    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('heading', {name: /Unable to Load Curriculum/i})).toBeInTheDocument();
    });
  });
});

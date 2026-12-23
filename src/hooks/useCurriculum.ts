import {useCallback, useEffect, useState} from 'react';
import type {CurriculumData, SectionSpec} from '@/src/types/curriculum';

export interface UseCurriculumResult {
  data: CurriculumData | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const PRIMARY_FILE = 'assets/aistudio/inchogemini-code-1797956690478_7b1214ed.json';
const COMPLEMENT_FILE = 'assets/aistudio/icho-coord-2_f030ae2e.json';

const PRIMARY_PATHS = [
  `${BASE}/${PRIMARY_FILE}`,
  `https://raw.githubusercontent.com/nirmalya-panigrahi/learn-coordination-chem/main/public/${PRIMARY_FILE}`,
];

const COMPLEMENT_PATHS = [
  `${BASE}/${COMPLEMENT_FILE}`,
  `https://raw.githubusercontent.com/nirmalya-panigrahi/learn-coordination-chem/main/public/${COMPLEMENT_FILE}`,
];

function isValidCurriculum(payload: unknown): payload is CurriculumData {
  if (!payload || typeof payload !== 'object') return false;
  const obj = payload as Record<string, unknown>;
  return (
    typeof obj.app_id === 'string' &&
    Array.isArray(obj.sections) &&
    obj.sections.length > 0 &&
    obj.sections.every((sec) => {
      if (!sec || typeof sec !== 'object') return false;
      const s = sec as Record<string, unknown>;
      return typeof s.id === 'string' && typeof s.title === 'string' && Array.isArray(s.lemmas);
    })
  );
}

async function fetchFirstValid(
  paths: string[],
  signal: AbortSignal
): Promise<{data: CurriculumData | null; status: number | null}> {
  let httpStatus: number | null = null;
  for (const path of paths) {
    try {
      const response = await fetch(path, {signal});
      httpStatus = response.status;
      if (response.ok) {
        const json: unknown = await response.json();
        if (isValidCurriculum(json)) {
          return {data: json, status: httpStatus};
        }
        return {data: null, status: -1}; // Malformed JSON marker
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
    }
  }
  return {data: null, status: httpStatus};
}

export function mergeCurricula(
  primary: CurriculumData,
  complement: CurriculumData | null
): CurriculumData {
  if (!complement) return primary;

  const existingIds = new Set(primary.sections.map((s) => s.id));
  const extraSections: SectionSpec[] = complement.sections.filter((s) => !existingIds.has(s.id));

  const dedupe = (a: string[], b: string[]) => Array.from(new Set([...a, ...b]));

  return {
    ...primary,
    unified_canvas_state: {
      geometry_basis: dedupe(
        primary.unified_canvas_state.geometry_basis,
        complement.unified_canvas_state.geometry_basis
      ),
      electronic_coordinates: dedupe(
        primary.unified_canvas_state.electronic_coordinates,
        complement.unified_canvas_state.electronic_coordinates
      ),
      vibronic_coordinates: dedupe(
        primary.unified_canvas_state.vibronic_coordinates,
        complement.unified_canvas_state.vibronic_coordinates
      ),
      reaction_coordinates: dedupe(
        primary.unified_canvas_state.reaction_coordinates,
        complement.unified_canvas_state.reaction_coordinates
      ),
    },
    sections: [...primary.sections, ...extraSections],
  };
}

export function useCurriculum(): UseCurriculumResult {
  const [data, setData] = useState<CurriculumData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState<number>(0);

  const retry = useCallback(() => {
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const primaryResult = await fetchFirstValid(PRIMARY_PATHS, controller.signal);

        if (!primaryResult.data) {
          if (primaryResult.status === -1) {
            throw new Error('The curriculum JSON file is missing required sections.');
          }
          throw new Error(
            primaryResult.status
              ? `Could not load curriculum data (HTTP ${primaryResult.status}).`
              : 'Could not load curriculum data.'
          );
        }

        // Complement JSON is merged automatically when present
        const complementResult = await fetchFirstValid(COMPLEMENT_PATHS, controller.signal);
        setData(mergeCurricula(primaryResult.data, complementResult.data));
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Unable to load the curriculum file.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [attempt]);

  return {data, loading, error, retry};
}

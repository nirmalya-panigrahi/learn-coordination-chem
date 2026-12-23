import {useCallback, useEffect, useState} from 'react';
import type {CurriculumData} from '@/src/types/curriculum';

export interface UseCurriculumResult {
  data: CurriculumData | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

const ASSET_FILE = 'assets/aistudio/inchogemini-code-1797956690478_7b1214ed.json';
const CURRICULUM_PATH = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${ASSET_FILE}`;
const FALLBACK_CURRICULUM_PATH =
  `https://raw.githubusercontent.com/nirmalya-panigrahi/learn-coordination-chem/main/public/${ASSET_FILE}`;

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
        let response: Response | null = null;
        let json: unknown = null;
        let httpStatus: number | null = null;

        for (const path of [CURRICULUM_PATH, FALLBACK_CURRICULUM_PATH]) {
          try {
            response = await fetch(path, {signal: controller.signal});
            httpStatus = response.status;
            if (response.ok) {
              json = await response.json();
              break;
            }
          } catch (err) {
            if ((err as Error).name === 'AbortError') throw err;
          }
        }

        if (!response?.ok || json === null) {
          throw new Error(
            httpStatus
              ? `Could not load curriculum data (HTTP ${httpStatus}).`
              : 'Could not load curriculum data.'
          );
        }
        if (!isValidCurriculum(json)) {
          throw new Error('The curriculum JSON file is missing required sections.');
        }
        setData(json);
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

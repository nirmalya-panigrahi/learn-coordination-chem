import {useCallback, useEffect, useState} from 'react';
import type {
  ElementAtlasData,
  RawElementsPayloadV4V5V6,
  RawExtensionsPayloadV8,
  RawPatchPayloadV7,
} from '@/src/types/elements';
import {buildElementAtlas} from '@/src/utils/elementAtlasMerger';

export interface UseElementAtlasResult {
  atlas: ElementAtlasData | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const RAW_GH = 'https://raw.githubusercontent.com/nirmalya-panigrahi/learn-coordination-chem/main/public';

const ASSET_FILES = {
  v4: 'assets/aistudio/icho-coord-3_732bbf7d.json',
  v5: 'assets/aistudio/icho-coord-4_cdf19ca4.json',
  v6: 'assets/aistudio/icho-coord-5_94302da7.json',
  v7: 'assets/aistudio/icho-coord-6_c6479557.json',
  v8: 'assets/aistudio/icho-coord-7_24e9c4d3.json',
} as const;

async function fetchJsonWithFallback<T>(
  relativePath: string,
  signal: AbortSignal
): Promise<T | null> {
  const candidates = [`${BASE}/${relativePath}`, `${RAW_GH}/${relativePath}`];
  for (const url of candidates) {
    try {
      const response = await fetch(url, {signal});
      if (response.ok) {
        return (await response.json()) as T;
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
    }
  }
  return null;
}

export function useElementAtlas(): UseElementAtlasResult {
  const [atlas, setAtlas] = useState<ElementAtlasData | null>(null);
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
        const [v4, v5, v6, v7, v8] = await Promise.all([
          fetchJsonWithFallback<RawElementsPayloadV4V5V6>(ASSET_FILES.v4, controller.signal),
          fetchJsonWithFallback<RawElementsPayloadV4V5V6>(ASSET_FILES.v5, controller.signal),
          fetchJsonWithFallback<RawElementsPayloadV4V5V6>(ASSET_FILES.v6, controller.signal),
          fetchJsonWithFallback<RawPatchPayloadV7>(ASSET_FILES.v7, controller.signal),
          fetchJsonWithFallback<RawExtensionsPayloadV8>(ASSET_FILES.v8, controller.signal),
        ]);

        if (!v4 && !v5 && !v6 && !v7) {
          throw new Error('Could not load the periodic element datasets.');
        }

        const merged = buildElementAtlas(v4, v5, v6, v7, v8);
        if (merged.coveredSymbols.length === 0) {
          throw new Error('The loaded element datasets contain no valid coordination complexes.');
        }

        setAtlas(merged);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Unable to load periodic element data.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [attempt]);

  return {atlas, loading, error, retry};
}

import type {CompoundRecord, ElementAtlasData, QuizQuestion} from '@/src/types/elements';

function deterministicHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function deterministicShuffle<T>(items: T[], seedKey: string): T[] {
  const arr = [...items];
  let seed = deterministicHash(seedKey);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function buildClues(compound: CompoundRecord): Array<{label: string; text: string}> {
  const clues: Array<{label: string; text: string}> = [];

  if (compound.identificationCues.spectroscopy) {
    clues.push({label: 'Spectroscopy', text: compound.identificationCues.spectroscopy});
  }
  if (compound.identificationCues.magnetism) {
    clues.push({label: 'Magnetism', text: compound.identificationCues.magnetism});
  }
  if (compound.identificationCues.reactivity) {
    clues.push({label: 'Reactivity', text: compound.identificationCues.reactivity});
  }
  if (clues.length < 2 && compound.counterionTests?.conductivity) {
    clues.push({label: 'Conductivity', text: compound.counterionTests.conductivity});
  }
  if (clues.length < 2 && compound.counterionTests?.precipitation_behavior) {
    clues.push({label: 'Precipitation', text: compound.counterionTests.precipitation_behavior});
  }
  if (clues.length < 2 && compound.electrochemicalShift) {
    const e = compound.electrochemicalShift;
    clues.push({
      label: 'Redox',
      text: `${e.redox_couple} shifts to ${e.e0_complexed_v.toFixed(2)} V (stabilizes ${e.stabilized_oxidation_state.replace(/_/g, ' ')}).`,
    });
  }
  if (clues.length === 0) {
    clues.push({label: 'Structure', text: compound.coordinationSummary});
  }
  return clues.slice(0, 3);
}

/**
 * Generates deterministic Clue-to-Compound recall questions strictly from the
 * merged dataset. Prioritizes `confusable_with` complexes as distractors so
 * every question reinforces real Olympiad distinctions.
 */
export function generateClueQuiz(
  atlas: ElementAtlasData,
  candidatePool: CompoundRecord[],
  count = 5,
  roundSeed = 1
): QuizQuestion[] {
  const usablePool = candidatePool.length >= 4 ? candidatePool : atlas.allCompounds;
  const richTargets = usablePool.filter((c) => buildClues(c).length >= 2);
  const targetSource = richTargets.length >= count ? richTargets : usablePool;

  const shuffledTargets = deterministicShuffle(targetSource, `quiz-targets-${roundSeed}-${usablePool.length}`);
  const selectedTargets = shuffledTargets.slice(0, Math.min(count, shuffledTargets.length));

  return selectedTargets.map((target, idx) => {
    const distractorIds = new Set<string>();
    const distractors: CompoundRecord[] = [];

    // 1. Prefer resolved confusable_with compounds first
    for (const conf of target.confusableWith) {
      if (distractors.length >= 3) break;
      if (conf.resolved && conf.compoundId !== target.compoundId && !distractorIds.has(conf.compoundId)) {
        const found = atlas.compoundsById[conf.compoundId];
        if (found) {
          distractorIds.add(found.compoundId);
          distractors.push(found);
        }
      }
    }

    // 2. Fill remaining distractors from same lemma linkage or broader pool
    const targetLemmaIds = new Set(target.lemmaLinks.map((l) => l.lemma_id));
    const fallbackCandidates = deterministicShuffle(
      atlas.allCompounds.filter(
        (c) =>
          c.compoundId !== target.compoundId &&
          !distractorIds.has(c.compoundId) &&
          c.formula !== target.formula
      ),
      `distractors-${roundSeed}-${idx}-${target.compoundId}`
    );

    const sameLemma = fallbackCandidates.filter((c) =>
      c.lemmaLinks.some((l) => targetLemmaIds.has(l.lemma_id))
    );
    const orderedFallbacks = [
      ...sameLemma,
      ...fallbackCandidates.filter((c) => !sameLemma.includes(c)),
    ];

    for (const cand of orderedFallbacks) {
      if (distractors.length >= 3) break;
      distractorIds.add(cand.compoundId);
      distractors.push(cand);
    }

    const options = deterministicShuffle(
      [target, ...distractors],
      `options-${roundSeed}-${idx}-${target.compoundId}`
    );

    return {
      id: `${roundSeed}-${idx}-${target.compoundId}`,
      targetCompound: target,
      clues: buildClues(target),
      options,
      correctCompoundId: target.compoundId,
    };
  });
}

import type { Question } from './types.js';

/**
 * Deterministic PRNG (Mulberry32) so shuffling is testable and reproducible given a seed,
 * while runtime sessions pass a fresh random seed on each login / quiz start.
 */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleArray<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function stripLeadingLetterPrefix(text: string): string {
  return text.replace(/^[A-F]\.\s+/, '').trim();
}

function randomizeSingleQuestion(q: Question, rng: () => number): Question {
  const cloned: Question = structuredClone(q);

  if (
    (cloned.type === 'single_choice' || cloned.type === 'multi_choice') &&
    cloned.options &&
    cloned.options.length > 1
  ) {
    const oldCorrectSet = new Set(cloned.correctOptionIds ?? []);
    const shuffledOptions = shuffleArray(cloned.options, rng);
    const newCorrectIds: string[] = [];

    cloned.options = shuffledOptions.map((opt, idx) => {
      const newId = LETTERS[idx] ?? String(idx + 1);
      if (oldCorrectSet.has(opt.id)) {
        newCorrectIds.push(newId);
      }
      return {
        id: newId,
        text: opt.text,
      };
    });
    cloned.correctOptionIds = newCorrectIds;
  }

  if (cloned.type === 'fill_wordbank' && cloned.wordBank && cloned.wordBank.length > 1) {
    cloned.wordBank = shuffleArray(cloned.wordBank, rng);
  }

  if (
    cloned.type === 'matching' &&
    cloned.matchingRight &&
    cloned.matchingRight.length > 1 &&
    cloned.correctMatches
  ) {
    const shuffledRight = shuffleArray(cloned.matchingRight, rng);
    const oldToNewId: Record<string, string> = {};

    cloned.matchingRight = shuffledRight.map((item, idx) => {
      const newId = LETTERS[idx] ?? String(idx + 1);
      oldToNewId[item.id] = newId;
      return {
        id: newId,
        text: `${newId}. ${stripLeadingLetterPrefix(item.text)}`,
      };
    });

    const remappedMatches: Record<string, string[]> = {};
    for (const [leftId, acceptedOldIds] of Object.entries(cloned.correctMatches)) {
      remappedMatches[leftId] = acceptedOldIds
        .map((oldId) => oldToNewId[oldId])
        .filter(Boolean);
    }
    cloned.correctMatches = remappedMatches;
  }

  return cloned;
}

/**
 * Randomizes the order of questions AND the order of options/wordbanks/matching choices
 * for each student login or practice attempt, while remapping A/B/C/D labels and correct keys.
 */
export function prepareRandomizedLevelQuestions(
  levelQuestions: readonly Question[],
  seed: number = Date.now() ^ Math.floor(Math.random() * 0x7fffffff)
): Question[] {
  const rng = createRng(seed);
  const shuffledQuestions = shuffleArray(levelQuestions, rng);
  return shuffledQuestions.map((q) => randomizeSingleQuestion(q, rng));
}

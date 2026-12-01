import { classifyTrackGenreCategories } from './genres.js';
import { computeMoodTransitionContinuity } from './moods.js';

/**
 * How much `candidate` sounds like `seed` [0..1] — the "more like this song" signal.
 * Blends feel (valence/energy/danceability/acousticness), genre family, language universe,
 * vocal density and tempo closeness (half/double time counts as close).
 */
export function computeSeedSimilarity(seed, candidate) {
  if (!seed || !candidate) return 0;
  if (seed.id && seed.id === candidate.id) return 1;

  const feel = computeMoodTransitionContinuity(seed, candidate);

  const catsA = new Set(seed.genreCategories || classifyTrackGenreCategories(seed));
  const catsB = new Set(candidate.genreCategories || classifyTrackGenreCategories(candidate));
  let genre = 0.5; // unknown genres on either side: neutral, neither reward nor punish
  if (catsA.size > 0 && catsB.size > 0) {
    const inter = [...catsA].filter((c) => catsB.has(c)).length;
    genre = inter / new Set([...catsA, ...catsB]).size;
  }

  const sameLanguage =
    seed.languageUniverse && candidate.languageUniverse
      ? seed.languageUniverse === candidate.languageUniverse
      : true;

  const instGap = Math.abs((seed.instrumentalness ?? 0.05) - (candidate.instrumentalness ?? 0.05));
  const vocal = Math.exp(-((instGap / 0.4) ** 2));

  const a = Number(seed.bpm) || 0;
  const b = Number(candidate.bpm) || 0;
  let tempo = 0.5;
  if (a > 0 && b > 0) {
    const diff = Math.min(Math.abs(a - b), Math.abs(a - b * 2), Math.abs(a * 2 - b));
    tempo = Math.exp(-((diff / 14) ** 2));
  }

  const score = 0.4 * feel + 0.22 * genre + 0.16 * (sameLanguage ? 1 : 0) + 0.1 * vocal + 0.12 * tempo;
  return Math.max(0, Math.min(1, score));
}

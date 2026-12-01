import { buildArtistLanguageHints, isLanguageGuessed } from '../domain/genres.js';
import { classifyTrackMood } from '../domain/moods.js';

/**
 * Library facts the UI acts on:
 * - summary: counts for the header badge,
 * - dataQuality: how much of the library rests on measured vs. guessed data (drives "fix it" actions),
 * - scatterPoints: the BPM × positivity map used to pick a region in the Studio.
 */
export function analyzeLibrary(tracks) {
  const list = Array.isArray(tracks) ? tracks : [];
  const hints = buildArtistLanguageHints(list);

  const dataQuality = {
    total: list.length,
    measured: 0,
    manual: 0,
    estimated: 0,
    noGenre: 0,
    languageGuessed: 0,
  };

  const scatterPoints = list.map((t) => {
    if (t.manualOverride) dataQuality.manual += 1;
    else if ((t.featureSource || 'estimated') === 'estimated') dataQuality.estimated += 1;
    else dataQuality.measured += 1;
    if (!Array.isArray(t.genres) || t.genres.length === 0) dataQuality.noGenre += 1;
    if (isLanguageGuessed(t, hints)) dataQuality.languageGuessed += 1;

    const moodInfo = classifyTrackMood(t);
    return {
      id: t.id,
      name: t.name,
      artist: t.artists?.[0] || 'Unknown Artist',
      bpm: Math.round((Number(t.bpm) || 120) * 10) / 10,
      valence: Math.round((t.valence ?? 0.5) * 100) / 100,
      energy: Math.round((t.energy ?? 0.5) * 100) / 100,
      primaryMood: moodInfo.primaryMood,
      moodColor: moodInfo.profile.color,
      // Guessed points are drawn hollow so the map does not present them as measurements.
      estimated: !t.manualOverride && (t.featureSource || 'estimated') === 'estimated',
    };
  });

  const bpms = list.map((t) => Number(t.bpm) || 120);
  const avgBpm = bpms.length ? Math.round((bpms.reduce((s, b) => s + b, 0) / bpms.length) * 10) / 10 : 0;

  return {
    summary: {
      totalTracks: list.length,
      likedCount: list.filter((t) => t.isLiked).length,
      albumTrackCount: list.filter((t) => t.fromAlbum).length,
      topListenedCount: list.filter((t) => Number.isFinite(t.topRank) || (t.playCount || 0) > 0).length,
      measuredCount: dataQuality.measured + dataQuality.manual,
      avgBpm,
    },
    dataQuality,
    scatterPoints,
  };
}

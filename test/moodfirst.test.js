import assert from 'node:assert/strict';
import test from 'node:test';

import { getDemoLibrary } from '../src/data/demoLibrary.js';
import { buildArtistLanguageHints, detectTrackLanguage } from '../src/domain/genres.js';
import { generatePlaylist } from '../src/domain/playlistEngine.js';
import { SCENARIO_PRESETS, upgradeStoredScenarios } from '../src/domain/scenarios.js';
import { computeSeedSimilarity } from '../src/domain/similarity.js';
import { analyzeLibrary } from '../src/services/analyticsService.js';

const track = (id, bpm, feel, extra = {}) => ({
  id,
  name: id,
  artists: [extra.artist || `Artist ${id}`],
  bpm,
  valence: feel.v,
  energy: feel.e,
  danceability: feel.d ?? 0.5,
  acousticness: feel.a ?? 0.2,
  instrumentalness: 0.05,
  featureSource: 'reccobeats',
  durationMs: 200000,
  ...extra,
});

const SAD = { v: 0.2, e: 0.4, d: 0.44, a: 0.46 };
const HAPPY = { v: 0.85, e: 0.8, d: 0.78, a: 0.1 };

test('Mood mode (default) has no tempo gate: same feel at very different BPMs makes the list', () => {
  const tracks = [
    track('slow_sad', 72, SAD),
    track('fast_sad', 138, SAD),
    track('happy', 120, HAPPY),
  ];
  const res = generatePlaylist(tracks, { moodIds: ['melancholic'], moodStrictness: 'strict', trackCount: 3 });
  const ids = res.tracks.map((t) => t.id);
  assert.ok(ids.includes('slow_sad') && ids.includes('fast_sad'));
  assert.ok(!ids.includes('happy'), 'strict mood gate keeps the happy track out');
  assert.ok(res.weights.moodWeight > res.weights.tempoWeight);
  assert.deepEqual(res.slotTargets, []);
  assert.equal(res.appliedConfig.priority, 'mood');
});

test('Tempo mode still gates by BPM', () => {
  const tracks = [track('slow_sad', 72, SAD), track('fast_sad', 138, SAD)];
  const res = generatePlaylist(tracks, { priority: 'tempo', targetBpm: 138, toleranceBpm: 6, trackCount: 2 });
  assert.deepEqual(res.tracks.map((t) => t.id), ['fast_sad']);
});

test('"More like this song": the seed opens the list and similar tracks rank above dissimilar ones', () => {
  const seed = track('seed', 100, SAD, { genres: ['turkish rock'] });
  const twin = track('twin', 104, SAD, { genres: ['turkish rock'] });
  const far = track('far', 128, HAPPY, { genres: ['house'] });
  assert.ok(computeSeedSimilarity(seed, twin) > computeSeedSimilarity(seed, far) + 0.3);

  const res = generatePlaylist([far, twin, seed], { seedTrackId: 'seed', trackCount: 3, artistCooldown: 0 });
  assert.equal(res.tracks[0].id, 'seed');
  assert.equal(res.tracks[1].id, 'twin');
  assert.equal(res.appliedConfig.seedTrackId, 'seed');
});

test('Learned rejections: one "didn\'t fit" demotes a track, two remove it', () => {
  const tracks = [track('a', 100, HAPPY), track('b', 101, HAPPY), track('c', 102, HAPPY)];
  const base = generatePlaylist(tracks, { moodIds: ['euphoric'], trackCount: 1 });
  const top = base.tracks[0].id;

  const demoted = generatePlaylist(tracks, { moodIds: ['euphoric'], trackCount: 1, dislikes: { [top]: 1 } });
  assert.notEqual(demoted.tracks[0].id, top);

  const removed = generatePlaylist(tracks, { moodIds: ['euphoric'], trackCount: 3, dislikes: { [top]: 2 } });
  assert.ok(!removed.tracks.some((t) => t.id === top));
  assert.equal(removed.tracks.length, 2);
});

test('Map region is a hard BPM × positivity filter', () => {
  const { tracks } = getDemoLibrary();
  const region = { bpmMin: 110, bpmMax: 130, valenceMin: 0.5, valenceMax: 1 };
  const res = generatePlaylist(tracks, { region, trackCount: 8 });
  assert.ok(res.tracks.length > 0);
  for (const t of res.tracks) {
    assert.ok(t.bpm >= 110 && t.bpm <= 130 && t.valence >= 0.5, `${t.name} is outside the region`);
  }
});

test('Language: genre-less tracks inherit their artist\'s universe; plain Turkish words count', () => {
  const library = [
    { id: '1', name: 'Senden Daha Güzel', artists: ['Duman'], genres: ['turkish rock'] },
    { id: '2', name: 'Elleri Ellerime', artists: ['Duman'], genres: [] },
    { id: '3', name: 'Yalnızlık', artists: ['Someone'], genres: [] },
    { id: '4', name: 'Gece Gibi', artists: ['Unknown Band'], genres: [] },
    { id: '5', name: 'Midnight City', artists: ['M83'], genres: [] },
  ];
  const hints = buildArtistLanguageHints(library);
  assert.equal(detectTrackLanguage(library[1]), 'intl', 'without hints the old fallback applies');
  assert.equal(detectTrackLanguage(library[1], hints), 'tr', 'artist vote fixes it');
  assert.equal(detectTrackLanguage(library[3], hints), 'tr', 'plain Turkish words are a signal');
  assert.equal(detectTrackLanguage(library[4], hints), 'intl');
});

test('Scenarios declare their priority; stored legacy lists are upgraded', () => {
  assert.ok(SCENARIO_PRESETS.every((s) => ['mood', 'tempo'].includes(s.config.priority)));
  assert.ok(SCENARIO_PRESETS.some((s) => s.config.priority === 'mood'));
  assert.ok(SCENARIO_PRESETS.some((s) => s.config.priority === 'tempo'));

  const upgraded = upgradeStoredScenarios([
    { id: 'focus_90', labelTr: 'old', config: { tempoCurve: 'steady', targetBpm: 90 } },
    { id: 'sc_custom', labelTr: 'Mine', config: { targetBpm: 115 } },
  ]);
  assert.equal(upgraded[0].config.priority, 'mood');
  assert.equal(upgraded[0].labelTr, '90 dk Derin Odak');
  assert.equal(upgraded[1].config.priority, 'tempo', 'custom presets keep their tempo-first behaviour');
  assert.equal(upgraded[1].config.targetBpm, 115);
});

test('Data quality counts measured, estimated, genre-less and language-guessed tracks', () => {
  const q = analyzeLibrary([
    track('m', 100, SAD, { genres: ['indie'] }),
    track('e', 100, SAD, { featureSource: 'estimated', genres: [] }),
    track('x', 100, SAD, { featureSource: 'estimated', manualOverride: true, genres: ['pop'] }),
  ]).dataQuality;
  assert.deepEqual(q, { total: 3, measured: 1, manual: 1, estimated: 1, noGenre: 1, languageGuessed: 1 });
});

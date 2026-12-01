/**
 * Activity scenario presets. Each one says which rule leads (`priority`):
 * - 'mood': everyday listening; feel and duration matter, tempo only smooths transitions.
 * - 'tempo': running, HIIT and DJ sets; BPM gate, tempo curve and Camelot key mixing apply.
 */

export const SCENARIO_PRESETS = [
  {
    id: 'focus_90',
    icon: '🧠',
    labelTr: '90 dk Derin Odak',
    labelEn: '90 min Deep Focus',
    descTr: 'Dikkat dağıtmayan, sözsüze yakın, sakin akış.',
    descEn: 'Calm, mostly instrumental flow that stays out of the way.',
    config: {
      priority: 'mood',
      moodIds: ['focus', 'chill'],
      moodStrictness: 'balanced',
      selectionMode: 'duration',
      targetDurationMinutes: 90,
      discoveryRatio: 0.1,
    },
  },
  {
    id: 'morning_30',
    icon: '☕',
    labelTr: '30 dk Sabah Akustik',
    labelEn: '30 min Morning Acoustic',
    descTr: 'Huzurlu, sıcak, akustik bir başlangıç.',
    descEn: 'Warm, gentle acoustic start to the day.',
    config: {
      priority: 'mood',
      moodIds: ['chill'],
      moodStrictness: 'balanced',
      selectionMode: 'duration',
      targetDurationMinutes: 30,
      discoveryRatio: 0.1,
    },
  },
  {
    id: 'dinner_60',
    icon: '🍷',
    labelTr: '60 dk Akşam Yemeği',
    labelEn: '60 min Dinner',
    descTr: 'Arka planda kalan, sıcak ve hafif hareketli.',
    descEn: 'Warm background with a light groove.',
    config: {
      priority: 'mood',
      moodIds: ['chill', 'groove'],
      moodStrictness: 'balanced',
      selectionMode: 'duration',
      targetDurationMinutes: 60,
      discoveryRatio: 0.1,
    },
  },
  {
    id: 'night_drive_60',
    icon: '🌙',
    labelTr: '60 dk Gece Sürüşü',
    labelEn: '60 min Night Drive',
    descTr: 'Gece atmosferi, melankoli ve akan bir ritim.',
    descEn: 'Nocturnal mood blended with a smooth groove.',
    config: {
      priority: 'mood',
      moodIds: ['melancholic', 'groove'],
      moodStrictness: 'balanced',
      selectionMode: 'duration',
      targetDurationMinutes: 60,
      discoveryRatio: 0.15,
    },
  },
  {
    id: 'blue_evening_45',
    icon: '🌧️',
    labelTr: '45 dk Hüzünlü Akşam',
    labelEn: '45 min Blue Evening',
    descTr: 'İçe dönük, yavaş ve duygulu.',
    descEn: 'Introspective, slow and emotional.',
    config: {
      priority: 'mood',
      moodIds: ['melancholic'],
      moodStrictness: 'balanced',
      selectionMode: 'duration',
      targetDurationMinutes: 45,
      discoveryRatio: 0.1,
    },
  },
  {
    id: 'running_45',
    icon: '🏃',
    labelTr: '45 dk Koşu & Tempo',
    labelEn: '45 min Tempo Run',
    descTr: 'Tempo öncelikli: 146–172 BPM yükselen tempo.',
    descEn: 'Tempo first: 146–172 BPM progressive ramp.',
    config: {
      priority: 'tempo',
      tempoCurve: 'ramp_up',
      minBpm: 146,
      maxBpm: 172,
      targetBpm: 158,
      toleranceBpm: 8,
      tempoWeight: 0.7,
      moodIds: ['euphoric', 'intense'],
      moodStrictness: 'balanced',
      selectionMode: 'duration',
      targetDurationMinutes: 45,
      preferHarmonicKeys: false,
      discoveryRatio: 0.15,
    },
  },
  {
    id: 'hiit_35',
    icon: '⚡',
    labelTr: '35 dk HIIT Antrenman',
    labelEn: '35 min HIIT Workout',
    descTr: 'Tempo öncelikli: 118–158 BPM dalgalı interval bloklar.',
    descEn: 'Tempo first: 118–158 BPM alternating interval waves.',
    config: {
      priority: 'tempo',
      tempoCurve: 'hiit_waves',
      minBpm: 118,
      maxBpm: 158,
      targetBpm: 132,
      toleranceBpm: 10,
      tempoWeight: 0.7,
      moodIds: ['intense', 'euphoric'],
      moodStrictness: 'balanced',
      selectionMode: 'duration',
      targetDurationMinutes: 35,
      preferHarmonicKeys: false,
      discoveryRatio: 0.1,
    },
  },
  {
    id: 'dj_set_60',
    icon: '🎛️',
    labelTr: '60 dk DJ Seti',
    labelEn: '60 min DJ Set',
    descTr: 'Tempo öncelikli: 118–128 BPM ısınma-zirve-soğuma, Camelot geçişleri.',
    descEn: 'Tempo first: 118–128 BPM arc with Camelot key mixing.',
    config: {
      priority: 'tempo',
      tempoCurve: 'warmup_peak_cooldown',
      minBpm: 118,
      maxBpm: 128,
      targetBpm: 124,
      toleranceBpm: 6,
      tempoWeight: 0.7,
      moodIds: ['groove', 'euphoric'],
      moodStrictness: 'balanced',
      selectionMode: 'duration',
      targetDurationMinutes: 60,
      preferHarmonicKeys: true,
      discoveryRatio: 0.1,
    },
  },
];

const PRESETS_BY_ID = new Map(SCENARIO_PRESETS.map((s) => [s.id, s]));

/**
 * Users' stored scenario lists predate `priority`. Built-in presets are refreshed to their
 * current definition; custom ones were tuned under the old tempo-first engine, so they keep
 * that behaviour explicitly.
 */
export function upgradeStoredScenarios(list = []) {
  return list.map((sc) => {
    if (sc?.config?.priority) return sc;
    const preset = PRESETS_BY_ID.get(sc?.id);
    if (preset) return preset;
    return { ...sc, config: { ...(sc?.config || {}), priority: 'tempo' } };
  });
}

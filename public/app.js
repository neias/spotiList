import { CrossfadePreviewDeck } from './audioPreview.js';

const I18N = {
  tr: {
    brandSub: 'Ruh hâline göre çalma listesi stüdyosu',
    tabStudio: 'Stüdyo',
    tabLibrary: 'Kütüphane',
    tabConnect: 'Spotify & Yükle',
    tabFeedback: 'Öneriler',
    mainTitle: 'Ne dinlemek istiyorsun?',
    mainSub: 'Bir ya da birkaç his seç, istersen sevdiğin bir şarkıdan başla.',
    seedLabel: 'Bu şarkı gibi (isteğe bağlı)',
    durationLabel: 'Süre',
    discoveryLabel: 'Tanıdık ↔ Yeni',
    generateBtn: 'Liste Oluştur',
    tempoFoldTitle: 'Tempo öncelikli mod',
    tempoFoldSub: 'Koşu, antrenman, DJ seti',
    tempoPriorityLabel: 'Tempoyu öncelikli tut (hedef BPM dışındaki parçalar listeye girmez)',
    tempoCurveLabel: 'Tempo Eğrisi',
    targetBpmLabel: 'Hedef Tempo',
    bpmRangeLabel: 'BPM Aralığı (Min – Max)',
    toleranceLabel: 'Tempo Toleransı',
    tolStrict: '±3 Sıkı',
    tolBalanced: '±6 Dengeli',
    tolWide: '±12 Esnek',
    tempoWeightLabel: 'Tempo Öncelik Ağırlığı',
    harmonicTempoLabel: 'Yarı/Çift Tempo Eşleşmesine İzin Ver (70 ↔ 140 BPM)',
    camelotLabel: 'Camelot ton geçişleri (DJ miksi için)',
    advancedTitle: 'Gelişmiş ayarlar',
    advancedSub: 'Tür, dil, vokal, kaynak, uzunluk…',
    moodStrictnessLabel: 'Ruh Hali Sıkılığı',
    strictOff: 'Serbest',
    strictBalanced: 'Dengeli',
    strictHigh: 'Katı',
    customMoodToggle: 'İnce Duygu Ayarı (Valence / Enerji / Akustik)',
    enableCustomMood: 'Özel duygu hedeflerini aktif et',
    sourceFilterLabel: 'Kaynak',
    srcAll: 'Tüm kütüphane',
    srcLiked: 'Sadece sevdiklerim',
    srcAlbum: 'Sadece kayıtlı albümlerim',
    srcTop: 'Sadece en çok dinlediklerim',
    trackCountLabel: 'Parça Sayısı',
    artistCooldownLabel: 'Sanatçı Aralığı',
    saveBtn: 'Listeyi Kaydet',
    pushSpotifyBtn: "Spotify'a Aktar",
    kpiDuration: 'Süre',
    kpiMoodCohesion: 'Ruh hâli uyumu',
    kpiTempo: 'Tempo',
    kpiConfidence: 'Veri güveni',
    curveChartTitle: 'Liste akışı',
    generatedTracksTitle: 'Liste',
    thTrack: 'Parça & Sanatçı',
    thSources: 'Kaynak',
    thBpm: 'Tempo',
    thMood: 'Ruh hâli',
    thWhy: 'Neden bu parça?',
    mapTitle: 'Kütüphane haritası',
    mapSub: 'Tempo × pozitiflik; bir bölgeye dokun, oradan liste yap',
    savedPlaylistsTitle: 'Kayıtlı Listelerim',
    qualityTitle: 'Veri kalitesi',
  },
  en: {
    brandSub: 'Mood-first playlist studio',
    tabStudio: 'Studio',
    tabLibrary: 'Library',
    tabConnect: 'Spotify & Import',
    tabFeedback: 'Feedback',
    mainTitle: 'What do you want to hear?',
    mainSub: 'Pick one or more moods, or start from a song you love.',
    seedLabel: 'More like this song (optional)',
    durationLabel: 'Length',
    discoveryLabel: 'Familiar ↔ New',
    generateBtn: 'Build Playlist',
    tempoFoldTitle: 'Tempo-priority mode',
    tempoFoldSub: 'Running, workouts, DJ sets',
    tempoPriorityLabel: 'Keep tempo first (tracks outside the target BPM are left out)',
    tempoCurveLabel: 'Tempo Progression Curve',
    targetBpmLabel: 'Target Tempo',
    bpmRangeLabel: 'BPM Range (Min – Max)',
    toleranceLabel: 'Tempo Tolerance',
    tolStrict: '±3 Strict',
    tolBalanced: '±6 Balanced',
    tolWide: '±12 Flexible',
    tempoWeightLabel: 'Tempo Priority Weight',
    harmonicTempoLabel: 'Allow Half/Double-Time Tempo (70 ↔ 140 BPM)',
    camelotLabel: 'Camelot key transitions (for DJ mixing)',
    advancedTitle: 'Advanced settings',
    advancedSub: 'Genre, language, vocals, sources, length…',
    moodStrictnessLabel: 'Mood Strictness',
    strictOff: 'Open',
    strictBalanced: 'Balanced',
    strictHigh: 'Strict',
    customMoodToggle: 'Fine-Tune Emotion (Valence / Energy / Acoustic)',
    enableCustomMood: 'Enable custom emotion targets',
    sourceFilterLabel: 'Source',
    srcAll: 'Whole library',
    srcLiked: 'Liked tracks only',
    srcAlbum: 'Saved albums only',
    srcTop: 'Most listened only',
    trackCountLabel: 'Track Count',
    artistCooldownLabel: 'Artist Cooldown',
    saveBtn: 'Save Playlist',
    pushSpotifyBtn: 'Export to Spotify',
    kpiDuration: 'Length',
    kpiMoodCohesion: 'Mood fit',
    kpiTempo: 'Tempo',
    kpiConfidence: 'Data confidence',
    curveChartTitle: 'Playlist flow',
    generatedTracksTitle: 'Playlist',
    thTrack: 'Track & Artist',
    thSources: 'Source',
    thBpm: 'Tempo',
    thMood: 'Mood',
    thWhy: 'Why this track?',
    mapTitle: 'Library map',
    mapSub: 'Tempo × positivity; tap a region to build from it',
    savedPlaylistsTitle: 'Saved Playlists',
    qualityTitle: 'Data quality',
  },
};

const state = {
  lang: 'tr',
  meta: { moods: [], tempoCurves: [], genres: [], scenarios: [] },
  activeScenarioId: null,
  libraryMode: 'empty',
  tracks: [],
  albums: [],
  analytics: null,
  dislikes: {},
  savedPlaylists: [],
  generated: null,
  showPlaylistPath: true,
  config: {
    // 'mood' (default) or 'tempo' — see PRIORITY_MODES in src/domain/playlistEngine.js
    priority: 'mood',
    seedTrackId: null,
    region: null,
    tempoCurve: 'steady',
    targetBpm: 122,
    minBpm: 95,
    maxBpm: 135,
    toleranceBpm: 6,
    tempoWeight: 0.65,
    allowHarmonicTempo: false,
    preferHarmonicKeys: false,
    discoveryRatio: 0,
    discoverySeedSource: 'mixed',
    discoveryPlacement: 'interleaved',
    discoveryTempoFlex: 0,
    includeGenres: [],
    excludeGenres: [],
    languageMode: 'auto',
    vocalMode: 'all',
    sonicCohesion: true,
    onlyMeasuredFeatures: false,
    selectionMode: 'duration',
    targetDurationMinutes: 45,
    moodIds: [],
    moodStrictness: 'balanced',
    useCustomMood: false,
    customMood: { valence: 0.65, energy: 0.72, danceability: 0.70, acousticness: 0.15 },
    sourceFilter: 'all',
    sourceWeights: { liked: 1.0, album: 0.9, top: 1.2 },
    trackCount: 14,
    artistCooldown: 2,
    varietySeed: 0,
  },
  editingTrackId: null,
  tapTimestamps: [],
};

const previewDeck = new CrossfadePreviewDeck(({ isPlaying, label, progress, embedUrl }) => {
  const bar = $('previewDeckBar');
  const stopBtn = $('stopDeckBtn');
  const embedHost = $('spotifyEmbedHost');
  const progWrap = $('previewDeckProgressWrap');
  if (!bar) return;
  bar.classList.toggle('hidden', !isPlaying);
  stopBtn.classList.toggle('hidden', !isPlaying);
  $('previewDeckLabel').textContent = label || '';
  $('previewDeckProgress').style.width = `${Math.round((progress || 0) * 100)}%`;

  if (embedUrl) {
    progWrap.classList.add('hidden');
    embedHost.classList.remove('hidden');
    if (embedHost.dataset.url !== embedUrl) {
      embedHost.dataset.url = embedUrl;
      embedHost.innerHTML = `<iframe style="border-radius:10px;border:0;width:100%;height:80px;" src="${embedUrl}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
    }
  } else {
    progWrap.classList.remove('hidden');
    embedHost.classList.add('hidden');
    embedHost.dataset.url = '';
    embedHost.innerHTML = '';
  }
});

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.add('hidden'), 3200);
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && data.code === 'AUTH_REQUIRED') {
      // Session expired or logged out elsewhere: the server serves the login page at "/".
      window.location.replace('/');
    }
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.code = data.code;
    throw err;
  }
  return data;
}

// --- Account (multi-user mode) ---
const account = { multiUser: false, user: null, isAdmin: false };

function renderAccount() {
  const signedIn = account.multiUser && account.user;
  $('accountName').textContent = signedIn ? `@${account.user.username}` : '';
  $('accountName').classList.toggle('hidden', !signedIn);
  $('logoutBtn').classList.toggle('hidden', !signedIn);
}

function bindAuthEvents() {
  $('logoutBtn').addEventListener('click', async () => {
    await api('/api/account/logout', { method: 'POST' }).catch(() => {});
    window.location.replace('/');
  });

  $('copyRedirectBtn').addEventListener('click', async () => {
    const value = $('spotifyRedirectUri').value;
    try {
      await navigator.clipboard.writeText(value);
      showToast('Redirect URI kopyalandı.');
    } catch {
      $('spotifyRedirectUri').select();
      showToast('Kopyalanamadı; seçili metni Ctrl+C ile kopyala.');
    }
  });
}

// --- Öneriler ve fikirler ---
const FEEDBACK_KIND_LABELS = { oneri: '💡 Öneri', fikir: '✨ Fikir', hata: '🐞 Hata' };
const FEEDBACK_STATUS_LABELS = {
  yeni: 'Yeni',
  inceleniyor: 'İnceleniyor',
  planlandi: 'Planlandı',
  yapildi: 'Yapıldı',
  reddedildi: 'Reddedildi',
};
const feedbackState = { view: 'mine', items: [] };

function formatFeedbackDate(iso) {
  try {
    return new Date(iso).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

function renderFeedbackList() {
  const host = $('feedbackList');
  const adminView = feedbackState.view === 'all';
  $('feedbackListTitle').textContent = adminView ? 'Tüm öneriler' : 'Gönderdiklerin';
  if (feedbackState.items.length === 0) {
    host.innerHTML = `<div class="muted feedback-empty">${
      adminView ? 'Henüz hiç kayıt yok.' : 'Henüz bir şey göndermedin. İlk önerin burada görünecek.'
    }</div>`;
    return;
  }
  host.innerHTML = feedbackState.items
    .map((item) => {
      const statusOptions = Object.entries(FEEDBACK_STATUS_LABELS)
        .map(([v, l]) => `<option value="${v}" ${v === item.status ? 'selected' : ''}>${l}</option>`)
        .join('');
      return `
        <article class="feedback-item" data-id="${item.id}">
          <div class="feedback-item-head">
            <span>${FEEDBACK_KIND_LABELS[item.kind] || escapeHtml(item.kind)}</span>
            <span class="feedback-status" data-status="${escapeHtml(item.status)}">${FEEDBACK_STATUS_LABELS[item.status] || escapeHtml(item.status)}</span>
            ${adminView ? `<span>@${escapeHtml(item.username)}</span>` : ''}
            <span>${escapeHtml(formatFeedbackDate(item.createdAt))}</span>
          </div>
          <div class="feedback-item-text">${escapeHtml(item.text)}</div>
          ${!adminView && item.adminNote ? `<div class="feedback-note">${escapeHtml(item.adminNote)}</div>` : ''}
          ${
            adminView
              ? `<div class="feedback-admin">
                   <select data-feedback-status aria-label="Durum">${statusOptions}</select>
                   <input data-feedback-note type="text" maxlength="1000" placeholder="Kullanıcıya not (isteğe bağlı)" value="${escapeHtml(item.adminNote)}" />
                   <button type="button" class="btn btn-secondary btn-sm" data-feedback-save>Kaydet</button>
                 </div>`
              : ''
          }
        </article>`;
    })
    .join('');
}

async function refreshFeedback() {
  const path = feedbackState.view === 'all' ? '/api/feedback/all' : '/api/feedback';
  const data = await api(path);
  feedbackState.items = data.items || [];
  renderFeedbackList();
}

function bindFeedbackEvents() {
  $('feedbackAdminSwitch').classList.toggle('hidden', !account.isAdmin);

  $('feedbackText').addEventListener('input', () => {
    $('feedbackCount').textContent = String($('feedbackText').value.length);
  });

  $('feedbackForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = $('feedbackText').value.trim();
    const kind = document.querySelector('input[name="feedbackKind"]:checked')?.value || 'oneri';
    $('feedbackSubmit').disabled = true;
    try {
      await api('/api/feedback', { method: 'POST', body: JSON.stringify({ kind, text }) });
      $('feedbackText').value = '';
      $('feedbackCount').textContent = '0';
      if (feedbackState.view !== 'mine') {
        feedbackState.view = 'mine';
        document.querySelectorAll('[data-feedback-view]').forEach((b) => b.classList.toggle('active', b.dataset.feedbackView === 'mine'));
      }
      await refreshFeedback();
      showToast('Teşekkürler! Kaydedildi.');
    } catch (err) {
      showToast(err.message);
    } finally {
      $('feedbackSubmit').disabled = false;
    }
  });

  document.querySelectorAll('[data-feedback-view]').forEach((b) =>
    b.addEventListener('click', async () => {
      feedbackState.view = b.dataset.feedbackView;
      document.querySelectorAll('[data-feedback-view]').forEach((x) => x.classList.toggle('active', x === b));
      await refreshFeedback().catch((err) => showToast(err.message));
    })
  );

  $('feedbackList').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-feedback-save]');
    if (!btn) return;
    const item = btn.closest('.feedback-item');
    btn.disabled = true;
    try {
      await api(`/api/feedback/${item.dataset.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: item.querySelector('[data-feedback-status]').value,
          adminNote: item.querySelector('[data-feedback-note]').value,
        }),
      });
      await refreshFeedback();
      showToast('Güncellendi.');
    } catch (err) {
      showToast(err.message);
      btn.disabled = false;
    }
  });
}

/** Returns false when the page should go to the login screen instead. */
async function loadAccount() {
  const res = await fetch('/api/account/me');
  const data = await res.json().catch(() => ({}));
  account.multiUser = Boolean(data.multiUser);
  account.user = data.user || null;
  account.isAdmin = Boolean(data.isAdmin);
  if (account.multiUser && !account.user) {
    window.location.replace('/');
    return false;
  }
  renderAccount();
  return true;
}

function formatDuration(ms) {
  const totalSec = Math.round((Number(ms) || 0) / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins} dk ${secs.toString().padStart(2, '0')} sn`;
}

function moodLabel(moodId) {
  const m = state.meta.moods.find((x) => x.id === moodId);
  if (!m) return moodId;
  return state.lang === 'tr' ? m.labelTr : m.labelEn;
}

function moodColor(moodId) {
  return state.meta.moods.find((x) => x.id === moodId)?.color || '#38bdf8';
}

function applyTranslations() {
  const dict = I18N[state.lang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
  $('langToggle').textContent = state.lang.toUpperCase();
  renderScenarioPresets();
  renderCurveSelector();
  renderMoodGrid();
  renderGenreChips();
  if (state.generated) renderGeneratedPlaylist();
  if (state.analytics) renderQuadrantChart();
}

function renderGenreChips() {
  const host = $('genreChipsGrid');
  if (!host) return;
  host.innerHTML = '';
  for (const g of state.meta.genres || []) {
    const isInc = state.config.includeGenres.includes(g.id);
    const isExc = state.config.excludeGenres.includes(g.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `genre-chip ${isInc ? 'include' : isExc ? 'exclude' : ''}`;
    const prefix = isInc ? '✓ ' : isExc ? '✕ ' : '';
    btn.textContent = `${prefix}${state.lang === 'tr' ? g.labelTr : g.labelEn}`;
    btn.addEventListener('click', () => {
      if (isInc) {
        state.config.includeGenres = state.config.includeGenres.filter((x) => x !== g.id);
        state.config.excludeGenres.push(g.id);
      } else if (isExc) {
        state.config.excludeGenres = state.config.excludeGenres.filter((x) => x !== g.id);
      } else {
        state.config.includeGenres.push(g.id);
      }
      renderGenreChips();
      runGenerate();
    });
    host.appendChild(btn);
  }
}

function renderScenarioPresets() {
  const host = $('scenarioPresetsGrid');
  if (!host) return;
  host.innerHTML = '';
  const list = state.meta.scenarios || [];
  if (list.length === 0) {
    host.innerHTML = '<p class="muted">Hiç şablon yok. "+ Mevcut Ayarı Şablon Ekle" ile kendi şablonunuzu oluşturabilirsiniz.</p>';
    return;
  }
  for (const sc of list) {
    const btn = document.createElement('div');
    btn.className = `scenario-btn ${state.activeScenarioId === sc.id ? 'active' : ''}`;
    btn.setAttribute('role', 'button');
    btn.tabIndex = 0;
    const isTempo = sc.config?.priority === 'tempo';
    btn.innerHTML = `
      <span class="stitle">${escapeHtml(sc.icon || '🎵')} ${escapeHtml(state.lang === 'tr' ? sc.labelTr : sc.labelEn || sc.labelTr)}</span>
      <span class="sdesc">${escapeHtml(state.lang === 'tr' ? sc.descTr : sc.descEn || sc.descTr)}</span>
      ${isTempo ? '<span class="scenario-mode">Tempo</span>' : ''}
      <button type="button" class="scenario-del" data-del-sc="${escapeHtml(sc.id)}" title="Şablonu sil">✕</button>
    `;
    btn.addEventListener('click', (e) => {
      if (e.target.closest('[data-del-sc]')) return;
      applyScenarioPreset(sc);
    });
    btn.querySelector('[data-del-sc]').addEventListener('click', async (e) => {
      e.stopPropagation();
      const res = await api(`/api/scenarios/${encodeURIComponent(sc.id)}`, { method: 'DELETE' });
      state.meta.scenarios = res.scenarios || [];
      if (state.activeScenarioId === sc.id) state.activeScenarioId = null;
      renderScenarioPresets();
      showToast(`Şablon silindi: ${sc.labelTr}`);
    });
    host.appendChild(btn);
  }
}

function applyScenarioPreset(sc) {
  state.activeScenarioId = sc.id;
  // A preset describes a fresh intent: drop the previous seed song and map region.
  state.config.seedTrackId = null;
  state.config.region = null;
  Object.assign(state.config, { priority: 'mood', ...sc.config });
  syncControlsFromConfig();
  renderScenarioPresets();
  runGenerate();
  showToast(`Şablon uygulandı: ${sc.labelTr}`);
}

/** Pushes state.config into every control, so presets and saved states show what they changed. */
function syncControlsFromConfig() {
  const c = state.config;
  const tempoMode = c.priority === 'tempo';
  $('tempoPriorityToggle').checked = tempoMode;
  $('tempoControls').classList.toggle('is-off', !tempoMode);
  if (tempoMode) $('tempoDetails').open = true;
  document.body.classList.toggle('mode-tempo', tempoMode);

  const isSteady = c.tempoCurve === 'steady';
  $('steadyBpmControls').classList.toggle('hidden', !isSteady);
  $('rangeBpmControls').classList.toggle('hidden', isSteady);
  $('targetBpm').value = c.targetBpm;
  $('targetBpmVal').textContent = c.targetBpm;
  $('minBpm').value = c.minBpm;
  $('minBpmVal').textContent = c.minBpm;
  $('maxBpm').value = c.maxBpm;
  $('maxBpmVal').textContent = c.maxBpm;
  document.querySelectorAll('.chip[data-bpm]').forEach((ch) => ch.classList.toggle('active', Number(ch.dataset.bpm) === c.targetBpm));
  $('tempoWeight').value = Math.round(c.tempoWeight * 100);
  $('preferHarmonicKeys').checked = Boolean(c.preferHarmonicKeys);
  $('allowHarmonicTempo').checked = Boolean(c.allowHarmonicTempo);
  $('toleranceGroup').querySelectorAll('button').forEach((b) => b.classList.toggle('active', Number(b.dataset.tol) === c.toleranceBpm));
  $('moodStrictnessGroup').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.strict === c.moodStrictness));

  updateDiscoveryLabel();
  $('targetDurationMinutes').value = c.targetDurationMinutes || 45;
  $('trackCount').value = c.trackCount;
  const isDur = c.selectionMode === 'duration';
  $('trackCountWrap').classList.toggle('hidden', isDur);
  $('durationWrap').classList.toggle('hidden', !isDur);
  $('selectionModeGroup').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.selmode === c.selectionMode));
  $('durationGroup').querySelectorAll('button').forEach((b) =>
    b.classList.toggle('active', isDur && Number(b.dataset.minutes) === Number(c.targetDurationMinutes))
  );
  $('onlyMeasuredFeatures').checked = Boolean(c.onlyMeasuredFeatures);

  updatePriorityBar();
  renderCurveSelector();
  renderMoodGrid();
  renderSeedPicked();
  renderRegionPicked();
}

function updateDiscoveryLabel() {
  const pct = Math.round((state.config.discoveryRatio || 0) * 100);
  $('discoveryRatio').value = pct;
  $('discoveryRatioLabel').textContent =
    pct === 0
      ? state.lang === 'tr' ? 'Yalnız kütüphanen' : 'Library only'
      : state.lang === 'tr' ? `%${pct} yeni parça` : `${pct}% new tracks`;
}

function findTrack(id) {
  return state.tracks.find((t) => t.id === id) || null;
}

function renderSeedPicked() {
  const t = state.config.seedTrackId ? findTrack(state.config.seedTrackId) : null;
  if (state.config.seedTrackId && !t) state.config.seedTrackId = null;
  $('seedPicked').classList.toggle('hidden', !t);
  $('seedSearch').classList.toggle('hidden', Boolean(t));
  $('seedPickedLabel').textContent = t ? `🎯 ${t.name} — ${(t.artists || []).join(', ')}` : '';
}

function renderSeedResults() {
  const host = $('seedResults');
  const q = $('seedSearch').value.trim().toLocaleLowerCase('tr');
  if (q.length < 2) {
    host.classList.add('hidden');
    host.innerHTML = '';
    return;
  }
  const matches = state.tracks
    .filter((t) => `${t.name} ${(t.artists || []).join(' ')}`.toLocaleLowerCase('tr').includes(q))
    .slice(0, 8);
  host.innerHTML = matches.length
    ? matches
        .map(
          (t) => `<button type="button" class="seed-option" role="option" data-seed="${escapeHtml(t.id)}">
            <span class="track-title">${escapeHtml(t.name)}</span>
            <span class="track-artist">${escapeHtml((t.artists || []).join(', '))}</span>
          </button>`
        )
        .join('')
    : '<p class="muted">Kütüphanende eşleşen parça yok.</p>';
  host.classList.remove('hidden');
}

function setSeed(trackId) {
  state.config.seedTrackId = trackId;
  state.activeScenarioId = null;
  $('seedSearch').value = '';
  $('seedResults').classList.add('hidden');
  renderSeedPicked();
  renderScenarioPresets();
  runGenerate();
}

function renderRegionPicked() {
  const r = state.config.region;
  $('regionPicked').classList.toggle('hidden', !r);
  $('regionPickedLabel').textContent = r
    ? `🗺️ Haritadan: ${Math.round(r.bpmMin)}–${Math.round(r.bpmMax)} BPM • pozitiflik %${Math.round(r.valenceMin * 100)}–${Math.round(r.valenceMax * 100)}`
    : '';
}

function renderCurveSelector() {
  const host = $('curveSelector');
  host.innerHTML = '';
  for (const curve of state.meta.tempoCurves) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `curve-btn ${state.config.tempoCurve === curve.id ? 'active' : ''}`;
    btn.innerHTML = `
      <span class="ctitle">${state.lang === 'tr' ? curve.labelTr : curve.labelEn}</span>
      <span class="cdesc">${state.lang === 'tr' ? curve.descTr : curve.descEn}</span>
    `;
    btn.addEventListener('click', () => {
      state.config.tempoCurve = curve.id;
      const isSteady = curve.id === 'steady';
      $('steadyBpmControls').classList.toggle('hidden', !isSteady);
      $('rangeBpmControls').classList.toggle('hidden', isSteady);
      renderCurveSelector();
      runGenerate();
    });
    host.appendChild(btn);
  }
}

function renderMoodGrid() {
  const host = $('moodGrid');
  host.innerHTML = '';
  const libMoodFilter = $('libMoodFilter');
  const currentLibMood = libMoodFilter.value || 'all';
  libMoodFilter.innerHTML = `<option value="all">${state.lang === 'tr' ? 'Tüm ruh hâlleri' : 'All moods'}</option>`;

  for (const mood of state.meta.moods) {
    const active = state.config.moodIds.includes(mood.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `mood-card ${active ? 'active' : ''}`;
    btn.setAttribute('aria-pressed', String(active));
    btn.style.setProperty('--mood-color', mood.color);
    btn.innerHTML = `
      <div class="mood-card-top">
        <span class="mood-dot" style="background:${mood.color}"></span>
        <span>${state.lang === 'tr' ? mood.labelTr : mood.labelEn}</span>
      </div>
      <small>${state.lang === 'tr' ? mood.descTr : mood.descEn}</small>
    `;
    btn.addEventListener('click', () => {
      const idx = state.config.moodIds.indexOf(mood.id);
      if (idx >= 0) {
        state.config.moodIds.splice(idx, 1);
      } else {
        state.config.moodIds.push(mood.id);
      }
      state.activeScenarioId = null;
      renderScenarioPresets();
      renderMoodGrid();
      runGenerate();
    });
    host.appendChild(btn);

    const opt = document.createElement('option');
    opt.value = mood.id;
    opt.textContent = state.lang === 'tr' ? mood.labelTr : mood.labelEn;
    libMoodFilter.appendChild(opt);
  }
  libMoodFilter.value = currentLibMood;
}

function updatePriorityBar() {
  const tw = Math.round(state.config.tempoWeight * 100);
  const remain = 100 - tw;
  const mw = Math.round(remain * 0.72);
  const aw = remain - mw;
  $('tempoWeightVal').textContent = tw;
  $('priorityBar').innerHTML = `
    <span class="pb-tempo" style="width:${tw}%">Tempo ${tw}%</span>
    <span class="pb-mood" style="width:${mw}%">${state.lang === 'tr' ? 'Ruh Hali' : 'Mood'} ${mw}%</span>
    <span class="pb-aff" style="width:${aw}%">${aw}%</span>
  `;
}

function updateLibraryBadge() {
  const count = state.tracks.length;
  const emptyBanner = $('emptyLibraryBanner');
  if (emptyBanner) {
    emptyBanner.classList.toggle('hidden', count > 0);
  }
  if (count === 0) {
    $('libraryBadge').textContent = state.lang === 'tr' ? 'Kütüphane Boş' : 'Empty Library';
    return;
  }
  const modeMap = {
    demo: 'Demo',
    imported: state.lang === 'tr' ? 'İçe Aktarıldı' : 'Imported',
    spotify: 'Spotify',
  };
  $('libraryBadge').textContent = `${modeMap[state.libraryMode] || 'Kütüphane'} • ${count} ${
    state.lang === 'tr' ? 'parça' : 'tracks'
  }`;
}

function buildGeneratePayload() {
  const c = state.config;
  const tw = c.tempoWeight;
  const remain = 1 - tw;
  const mw = Math.round(remain * 0.72 * 100) / 100;
  const aw = Math.max(0.02, Math.round((remain - mw) * 100) / 100);

  return {
    priority: c.priority,
    seedTrackId: c.seedTrackId,
    region: c.region,
    tempoCurve: c.tempoCurve,
    targetBpm: c.targetBpm,
    minBpm: c.tempoCurve === 'steady' ? c.targetBpm - c.toleranceBpm : c.minBpm,
    maxBpm: c.tempoCurve === 'steady' ? c.targetBpm + c.toleranceBpm : c.maxBpm,
    toleranceBpm: c.toleranceBpm,
    tempoWeight: tw,
    moodWeight: mw,
    affinityWeight: aw,
    allowHarmonicTempo: c.allowHarmonicTempo,
    preferHarmonicKeys: c.preferHarmonicKeys,
    discoveryRatio: c.discoveryRatio,
    discoverySeedSource: c.discoverySeedSource,
    discoveryPlacement: c.discoveryPlacement,
    discoveryTempoFlex: c.discoveryTempoFlex,
    includeGenres: c.includeGenres,
    excludeGenres: c.excludeGenres,
    languageMode: c.languageMode,
    vocalMode: c.vocalMode,
    sonicCohesion: c.sonicCohesion,
    onlyMeasuredFeatures: c.onlyMeasuredFeatures,
    selectionMode: c.selectionMode,
    targetDurationMinutes: c.targetDurationMinutes,
    moodIds: c.moodIds,
    moodStrictness: c.moodStrictness,
    customMood: c.useCustomMood ? c.customMood : null,
    sourceFilter: c.sourceFilter,
    sourceWeights: c.sourceWeights,
    trackCount: c.trackCount,
    artistCooldown: c.artistCooldown,
    varietySeed: c.varietySeed || 0,
  };
}

function playlistTitle() {
  const c = state.config;
  const scenario = (state.meta.scenarios || []).find((s) => s.id === state.activeScenarioId);
  if (scenario) return state.lang === 'tr' ? scenario.labelTr : scenario.labelEn || scenario.labelTr;
  const moods = c.moodIds.map(moodLabel).slice(0, 2).join(' + ');
  if (c.priority === 'tempo') {
    const bpm = c.tempoCurve === 'steady' ? `${c.targetBpm} BPM` : `${c.minBpm}–${c.maxBpm} BPM`;
    return moods ? `${bpm} • ${moods}` : bpm;
  }
  const seed = c.seedTrackId ? findTrack(c.seedTrackId) : null;
  if (seed) return state.lang === 'tr' ? `"${seed.name}" gibi` : `Like "${seed.name}"`;
  if (c.region) return state.lang === 'tr' ? 'Haritadan seçki' : 'Picked from the map';
  return moods || (state.lang === 'tr' ? 'Sevdiklerimden karışık' : 'Mix of my favourites');
}

async function runGenerate({ excludeCurrent = false } = {}) {
  try {
    const payload = buildGeneratePayload();
    if (excludeCurrent && state.generated?.tracks?.length) {
      payload.excludeTrackIds = state.generated.tracks.map((t) => t.id);
    }
    state.generated = await api('/api/playlists/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    $('playlistNameInput').value = playlistTitle();
    renderGeneratedPlaylist();
    if (state.analytics) renderQuadrantChart();
  } catch (err) {
    showToast(err.message);
  }
}

/** Source badges. Spotify gives ranks, not play counts, so a rank is shown as a rank. */
function sourceBadges(t, { compact = false } = {}) {
  const parts = [];
  if (t.isDiscovery) parts.push('<span class="badge badge-discovery">✨ Yeni</span>');
  if (t.isLiked) parts.push(`<span class="badge badge-liked">♥${compact ? '' : ' Sevilen'}</span>`);
  if (t.fromAlbum) parts.push(`<span class="badge badge-album">💿${compact ? '' : ' Albüm'}</span>`);
  if (!t.isDiscovery && Number.isFinite(t.topRank)) {
    parts.push(`<span class="badge badge-top" title="Spotify'daki en çok dinlediklerin listesindeki sırası">🔥 Top ${t.topRank}</span>`);
  } else if (!t.isDiscovery && t.playCount > 0) {
    parts.push(`<span class="badge badge-top" title="Spotify veri paketindeki dinleme sayısı">🔥 ${t.playCount} kez</span>`);
  }
  return parts.join('');
}

function isEstimated(t) {
  return !t.manualOverride && (t.featureSource || 'estimated') === 'estimated';
}

/** Plain-language reason a track is on the list, from the scores the engine returned. */
function whyText(t, idx) {
  const applied = state.generated?.appliedConfig || {};
  const reasons = [];
  if (applied.seedTrackId) {
    reasons.push(
      t.id === applied.seedTrackId
        ? 'Başlangıç şarkın'
        : `Seçtiğin şarkıya %${Math.round((t.seedSimilarity ?? 0) * 100)} benziyor`
    );
  }
  if ((applied.moodIds || []).length > 0 && t.matchedMood) {
    reasons.push(`${moodLabel(t.matchedMood)} %${Math.round((t.moodScore ?? 0) * 100)}`);
  }
  if (applied.region) reasons.push('Haritada seçtiğin bölgede');
  if ((applied.includeGenres || []).length > 0) reasons.push('Seçtiğin türde');
  if (applied.priority === 'tempo' && Number.isFinite(t.slotTargetBpm)) {
    reasons.push(`Hedef ${t.slotTargetBpm} BPM`);
  }
  if (t.isDiscovery) reasons.push('Kütüphanende yok, yeni');
  else if (t.isLiked) reasons.push('Sevdiklerinde');
  else if (Number.isFinite(t.topRank)) reasons.push('En çok dinlediklerinde');
  if (reasons.length === 0 && idx > 0) reasons.push('Bir önceki parçayla uyumlu');
  const warn = [
    isEstimated(t) ? '<span class="why-warn" title="Tempo ve ruh hâli ölçülemedi; tahmin">⚠ tahmini veri</span>' : '',
    t.genresInferred
      ? `<span class="why-warn" title="Parçanın kendi tür bilgisi yok; ${t.isDiscovery ? 'öneriyi üreten parçalardan' : 'sanatçının diğer parçalarından'} alındı">⚠ tür tahmini</span>`
      : '',
  ].filter(Boolean).join(' ');
  return `${escapeHtml(reasons.join(' • '))}${warn ? ` ${warn}` : ''}`;
}

function renderGeneratedPlaylist() {
  const gen = state.generated;
  if (!gen) return;
  const m = gen.metrics;
  const tempoList = gen.appliedConfig?.priority === 'tempo';

  $('kpiDuration').textContent = m.trackCount ? formatDuration(m.totalDurationMs) : '0 parça';
  $('kpiSources').textContent = m.trackCount
    ? `${m.trackCount} parça • ♥ ${m.sourceBreakdown.liked} • 💿 ${m.sourceBreakdown.album}${m.sourceBreakdown.discovery ? ` • ✨ ${m.sourceBreakdown.discovery}` : ''}`
    : '—';
  $('kpiMoodCohesion').textContent = m.trackCount ? `${m.moodCohesion}%` : '—';
  $('kpiMoodSub').textContent = m.trackCount ? `Aday havuzu: ${gen.candidatePoolCount} parça` : '—';
  $('kpiAvgBpm').textContent = m.trackCount ? `${m.avgBpm} BPM` : '—';
  $('kpiBpmRange').textContent = m.trackCount
    ? `${m.minBpm}–${m.maxBpm} BPM${tempoList && gen.appliedConfig?.preferHarmonicKeys ? ` • Camelot %${m.harmonicCompatibility ?? 100}` : ''}`
    : '—';
  $('kpiConfidence').textContent = m.trackCount ? `${m.measuredShare ?? 0}%` : '—';
  $('kpiConfidenceSub').textContent = m.trackCount ? 'parçanın tempo ve ruh hâli ölçülmüş' : '—';

  // Say so when the list came out shorter than asked, and offer the one fix that adds tracks.
  const warn = $('poolWarning');
  const applied = gen.appliedConfig || {};
  const wantedMin = applied.selectionMode === 'duration' ? Number(applied.targetDurationMinutes) : 0;
  const gotMin = Math.round((m.totalDurationMs || 0) / 60000);
  const shortByCount = applied.selectionMode === 'count' && gen.tracks.length < state.config.trackCount;
  const shortByTime = wantedMin > 0 && gotMin < wantedMin * 0.85;
  if (gen.tracks.length === 0 || shortByCount || shortByTime) {
    const got = shortByTime
      ? `${wantedMin} dk istedin, bu ayarlara uyan parçalarla ${gotMin} dk (${gen.tracks.length} parça) çıktı.`
      : `Bu ayarlara uyan ${gen.tracks.length} parça bulundu.`;
    const why = (applied.includeGenres || []).length
      ? ' Kütüphanende seçtiğin türden az parça var.'
      : tempoList
        ? ' Tempo toleransını genişletebilirsin.'
        : ' Ruh hâli sıkılığını ya da filtreleri gevşetebilirsin.';
    const canFill = !(Number(applied.discoveryRatio) > 0);
    warn.innerHTML = `${escapeHtml(got + why)}${
      canFill
        ? ' <button type="button" id="fillWithDiscoveryBtn" class="btn btn-secondary btn-sm">Yeni parçalarla tamamla</button>'
        : ' Kütüphane dışından da yeterince uygun parça bulunamadı.'
    }`;
    warn.classList.remove('hidden');
    $('fillWithDiscoveryBtn')?.addEventListener('click', () => {
      state.config.discoveryRatio = Math.max(state.config.discoveryRatio || 0, 0.3);
      updateDiscoveryLabel();
      runGenerate().then(() => {
        const added = (state.generated?.tracks || []).filter((t) => t.isDiscovery).length;
        showToast(added ? `${added} yeni parça eklendi.` : 'Uygun yeni parça bulunamadı.');
      });
    });
  } else {
    warn.classList.add('hidden');
  }

  renderCurveChart(gen);

  const tbody = $('playlistTracksBody');
  tbody.innerHTML = '';

  gen.tracks.forEach((t, idx) => {
    const tr = document.createElement('tr');
    const deltaText = idx === 0 ? '' : `${t.deltaBpmFromPrev >= 0 ? '+' : ''}${t.deltaBpmFromPrev}`;
    const mColor = moodColor(t.matchedMood === 'custom' ? t.primaryMood : t.matchedMood);
    const mText = moodLabel(t.matchedMood === 'custom' ? t.primaryMood : t.matchedMood);
    const isClash = t.harmonicTransition === 'clash';
    const hasNext = idx < gen.tracks.length - 1;

    tr.innerHTML = `
      <td class="cell-num"><strong>${idx + 1}</strong></td>
      <td class="cell-title">
        <div class="track-main">
          <span class="track-title">${escapeHtml(t.name)}</span>
          <span class="track-artist">${escapeHtml((t.artists || []).join(', '))}${t.albumName ? ` • ${escapeHtml(t.albumName)}` : ''}</span>
        </div>
      </td>
      <td data-label="Kaynak">
        <div class="src-badges">
          ${sourceBadges(t)}
          ${t.isDiscovery ? `<button class="icon-btn" data-add-disc="${idx}" title="Kütüphaneye ekle">+ Ekle</button>` : ''}
        </div>
      </td>
      <td data-label="Tempo">
        <div class="bpm-cell">
          <span class="bpm-pill">${t.effectiveBpm ?? t.bpm} BPM${t.harmonicMatched ? ` (${t.harmonicRatio}x)` : ''}</span>
          ${deltaText ? `<span class="delta-pill">${deltaText}</span>` : ''}
        </div>
      </td>
      <td class="tempo-only" data-label="Ton">
        <span class="camelot-pill ${isClash ? 'clash' : ''}" title="Geçiş: ${t.harmonicTransition || 'start'}">${t.camelotCode || '—'} ${t.keyLabel && t.keyLabel !== '—' ? `• ${t.keyLabel}` : ''}</span>
      </td>
      <td data-label="Ruh hâli">
        <span class="badge" style="border-color:${mColor}; color:${mColor}">${mText}</span>
      </td>
      <td class="cell-why" data-label="Neden">${whyText(t, idx)}</td>
      <td class="cell-actions">
        <div class="slot-actions">
          <button class="icon-btn" data-preview="${idx}" title="Ön dinle (30 sn)" aria-label="Ön dinle">▶</button>
          ${hasNext ? `<button class="icon-btn tempo-only" data-crossfade="${idx}" title="Sonrakiyle crossfade geçişini dinle" aria-label="Crossfade">⇄</button>` : ''}
          <button class="icon-btn" data-dislike="${idx}" title="Olmadı: değiştir ve bunu daha az öner" aria-label="Olmadı">👎</button>
          <button class="icon-btn" data-swap="${idx}" title="Başka bir parçayla değiştir" aria-label="Değiştir">↻</button>
          <button class="icon-btn" data-move="up" data-idx="${idx}" title="Yukarı" aria-label="Yukarı">↑</button>
          <button class="icon-btn" data-move="down" data-idx="${idx}" title="Aşağı" aria-label="Aşağı">↓</button>
          <button class="icon-btn" data-move="del" data-idx="${idx}" title="Listeden çıkar" aria-label="Çıkar">✕</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('[data-move]').forEach((btn) => {
    btn.addEventListener('click', () => {
      reorderGeneratedSlot(Number(btn.getAttribute('data-idx')), btn.getAttribute('data-move'));
    });
  });

  tbody.querySelectorAll('[data-preview]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = state.generated?.tracks?.[Number(btn.getAttribute('data-preview'))];
      if (t) previewDeck.playSingle(t);
    });
  });

  tbody.querySelectorAll('[data-crossfade]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-crossfade'));
      const list = state.generated?.tracks || [];
      const cfSec = Number($('crossfadeSeconds')?.value) || 4;
      if (list[idx] && list[idx + 1]) previewDeck.playCrossfade(list[idx], list[idx + 1], cfSec);
    });
  });

  tbody.querySelectorAll('[data-swap]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const replacement = await replaceSlot(Number(btn.getAttribute('data-swap')));
      if (replacement) showToast(`Parça değiştirildi: ${replacement.name}`);
    });
  });

  tbody.querySelectorAll('[data-dislike]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = Number(btn.getAttribute('data-dislike'));
      const t = state.generated?.tracks?.[idx];
      if (!t) return;
      try {
        const res = await api(`/api/library/tracks/${encodeURIComponent(t.id)}/dislike`, { method: 'POST' });
        state.dislikes = res.dislikes || state.dislikes;
        await replaceSlot(idx);
        showToast(
          res.count >= 2
            ? `"${t.name}" artık önerilmeyecek. (Kütüphane'den geri alabilirsin.)`
            : `"${t.name}" bundan sonra daha az önerilecek.`
        );
        renderLibraryTable();
        renderDataQuality();
      } catch (err) {
        showToast(err.message);
      }
    });
  });

  tbody.querySelectorAll('[data-add-disc]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const t = state.generated?.tracks?.[Number(btn.getAttribute('data-add-disc'))];
      if (!t) return;
      await api('/api/library/tracks', { method: 'POST', body: JSON.stringify(t) });
      t.isDiscovery = false;
      t.isLiked = true;
      await refreshLibrary();
      renderGeneratedPlaylist();
      showToast(`"${t.name}" kütüphanene eklendi.`);
    });
  });
}

/** Replaces one slot with the best track not already on the list; returns the new track or null. */
async function replaceSlot(idx) {
  const list = state.generated?.tracks || [];
  if (!list[idx]) return null;
  const payload = buildGeneratePayload();
  payload.trackCount = 3;
  payload.selectionMode = 'count';
  payload.excludeTrackIds = list.map((t) => t.id);
  payload.targetBpm = list[idx].effectiveBpm ?? list[idx].bpm;
  payload.varietySeed = (state.config.varietySeed || 0) + idx + 1;
  const alt = await api('/api/playlists/generate', { method: 'POST', body: JSON.stringify(payload) });
  const replacement = alt.tracks?.find((cand) => !list.some((x) => x.id === cand.id));
  if (!replacement) {
    list.splice(idx, 1);
    reorderGeneratedSlot(idx, 'noop');
    showToast('Yerine koyacak uygun parça bulunamadı; parça listeden çıkarıldı.');
    return null;
  }
  list[idx] = replacement;
  reorderGeneratedSlot(idx, 'noop');
  return replacement;
}

function reorderGeneratedSlot(idx, action) {
  const list = state.generated?.tracks;
  if (!list) return;
  if (action === 'up' && idx > 0) {
    [list[idx - 1], list[idx]] = [list[idx], list[idx - 1]];
  } else if (action === 'down' && idx < list.length - 1) {
    [list[idx + 1], list[idx]] = [list[idx], list[idx + 1]];
  } else if (action === 'del') {
    list.splice(idx, 1);
  }
  // Recompute the per-track BPM step and the list-level numbers shown in the KPIs.
  for (let i = 0; i < list.length; i += 1) {
    const cur = list[i].effectiveBpm ?? list[i].bpm;
    const prev = i > 0 ? (list[i - 1].effectiveBpm ?? list[i - 1].bpm) : cur;
    list[i].slotIndex = i;
    list[i].deltaBpmFromPrev = i === 0 ? 0 : Math.round((cur - prev) * 10) / 10;
  }
  const m = state.generated.metrics;
  const bpms = list.map((t) => t.effectiveBpm ?? t.bpm);
  m.trackCount = list.length;
  if (bpms.length > 0) {
    m.avgBpm = Math.round((bpms.reduce((s, b) => s + b, 0) / bpms.length) * 10) / 10;
    m.minBpm = Math.round(Math.min(...bpms) * 10) / 10;
    m.maxBpm = Math.round(Math.max(...bpms) * 10) / 10;
    m.totalDurationMs = list.reduce((s, t) => s + (t.durationMs || 0), 0);
    m.measuredShare = Math.round((list.filter((t) => !isEstimated(t)).length / list.length) * 100);
    m.sourceBreakdown = {
      liked: list.filter((t) => t.isLiked).length,
      album: list.filter((t) => t.fromAlbum).length,
      top: list.filter((t) => !t.isDiscovery && Number.isFinite(t.topRank)).length,
      discovery: list.filter((t) => t.isDiscovery).length,
    };
  }
  renderGeneratedPlaylist();
  if (state.analytics) renderQuadrantChart();
}

function renderCurveChart(gen) {
  const host = $('playlistCurveChart');
  const tracks = gen.tracks || [];
  const hasTargets = (gen.slotTargets || []).length > 0;
  $('legendTarget').classList.toggle('hidden', !hasTargets);
  $('curveChartSub').textContent = hasTargets
    ? 'Kesik çizgi hedef tempo eğrisi, yeşil çizgi parçaların BPM\'i, mavi çizgi enerjisi.'
    : 'Yeşil çizgi parçaların sırayla BPM\'i, mavi çizgi enerjisi.';
  if (tracks.length === 0) {
    host.innerHTML = '<p class="muted">Seçilen ayarlara uyan parça bulunamadı.</p>';
    return;
  }

  const W = 780;
  const H = 210;
  const padL = 44;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const allBpms = [
    ...tracks.map((t) => t.effectiveBpm ?? t.bpm),
    ...(gen.slotTargets || []).slice(0, tracks.length),
  ];
  const minY = Math.max(50, Math.floor(Math.min(...allBpms) - 10));
  const maxY = Math.min(200, Math.ceil(Math.max(...allBpms) + 10));
  const yOfBpm = (bpm) => padT + plotH - ((bpm - minY) / Math.max(1, maxY - minY)) * plotH;
  const xOfIdx = (i) => padL + (tracks.length === 1 ? plotW / 2 : (i / (tracks.length - 1)) * plotW);

  const actualPts = tracks.map((t, i) => `${xOfIdx(i)},${yOfBpm(t.effectiveBpm ?? t.bpm)}`).join(' ');
  const targetPts = hasTargets
    ? tracks.map((t, i) => `${xOfIdx(i)},${yOfBpm(t.slotTargetBpm ?? gen.slotTargets?.[i] ?? t.bpm)}`).join(' ')
    : '';
  const energyPts = tracks.map((t, i) => `${xOfIdx(i)},${padT + plotH - (t.energy ?? 0.5) * plotH}`).join(' ');

  const gridLines = [0, 0.5, 1]
    .map((ratio) => {
      const bpmLabel = Math.round(minY + ratio * (maxY - minY));
      const y = yOfBpm(bpmLabel);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#253244" stroke-dasharray="3 3" />
              <text x="6" y="${y + 4}" fill="#8ea0b5" font-size="11">${bpmLabel}</text>`;
    })
    .join('');

  const nodes = tracks
    .map((t, i) => {
      const x = xOfIdx(i);
      const y = yOfBpm(t.effectiveBpm ?? t.bpm);
      const est = isEstimated(t);
      return `<g>
        <circle cx="${x}" cy="${y}" r="5" fill="${est ? '#0b0f14' : '#1ed760'}" stroke="${est ? '#1ed760' : '#0b0f14'}" stroke-width="2">
          <title>#${i + 1} ${escapeHtml(t.name)} — ${t.effectiveBpm ?? t.bpm} BPM${est ? ' (tahmini)' : ''}</title>
        </circle>
        <text x="${x}" y="${H - 8}" text-anchor="middle" fill="#8ea0b5" font-size="10">${i + 1}</text>
      </g>`;
    })
    .join('');

  host.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}">
      ${gridLines}
      <polyline fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-opacity="0.6" points="${energyPts}" />
      ${hasTargets ? `<polyline fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="6 4" points="${targetPts}" />` : ''}
      <polyline fill="none" stroke="#1ed760" stroke-width="3" points="${actualPts}" />
      ${nodes}
    </svg>
  `;
}

// Map geometry shared by drawing and click-to-region.
const MAP = { W: 920, H: 390, padL: 62, padR: 26, padT: 28, padB: 48, bpmLo: 58, bpmHi: 182 };
MAP.plotW = MAP.W - MAP.padL - MAP.padR;
MAP.plotH = MAP.H - MAP.padT - MAP.padB;
const mapX = (bpm) => MAP.padL + ((Math.max(MAP.bpmLo, Math.min(MAP.bpmHi, bpm)) - MAP.bpmLo) / (MAP.bpmHi - MAP.bpmLo)) * MAP.plotW;
const mapY = (val) => MAP.padT + MAP.plotH - Math.max(0, Math.min(1, val)) * MAP.plotH;

function renderQuadrantChart() {
  const host = $('quadrantChart');
  const points = state.analytics?.scatterPoints || [];
  if (!points.length) {
    host.innerHTML = '<p class="muted">Haritayı görmek için önce Spotify hesabını bağla ya da demo kütüphaneyi yükle.</p>';
    return;
  }
  const { W, H, padL, padR, padT, padB, plotW, plotH } = MAP;

  const activeTracks = state.generated?.tracks || [];
  const activeMap = new Map(activeTracks.map((t, i) => [t.id, i + 1]));
  const pathPts = activeTracks.map((t) => `${mapX(t.effectiveBpm ?? t.bpm)},${mapY(t.valence ?? 0.5)}`).join(' ');

  const gridBpm = [70, 90, 110, 125, 140, 160, 175]
    .map((b) => {
      const x = mapX(b);
      return `<line x1="${x}" y1="${padT}" x2="${x}" y2="${H - padB}" stroke="#253244" stroke-dasharray="3 3" />
              <text x="${x}" y="${H - padB + 16}" text-anchor="middle" fill="#8ea0b5" font-size="11">${b}</text>`;
    })
    .join('');

  const gridY = [0, 0.25, 0.5, 0.75, 1]
    .map((v) => {
      const y = mapY(v);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${v === 0.5 ? '#475569' : '#1e293b'}" stroke-dasharray="${v === 0.5 ? '5 4' : '2 3'}" />
              <text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#8ea0b5" font-size="10">${Math.round(v * 100)}%</text>`;
    })
    .join('');

  const r = state.config.region;
  const regionRect = r
    ? `<rect x="${mapX(r.bpmMin)}" y="${mapY(r.valenceMax)}" width="${mapX(r.bpmMax) - mapX(r.bpmMin)}" height="${mapY(r.valenceMin) - mapY(r.valenceMax)}"
         fill="#1ed760" fill-opacity="0.08" stroke="#1ed760" stroke-dasharray="6 4" pointer-events="none" />`
    : '';

  const dots = points
    .map((p) => {
      const cx = mapX(p.bpm);
      const cy = mapY(p.valence);
      const slotNum = activeMap.get(p.id);
      const inList = Boolean(slotNum) && state.showPlaylistPath;
      const rad = inList ? 9 : 4.5;
      // Guessed values are hollow: the map must not present them as measurements.
      const fill = p.estimated && !inList ? 'none' : p.moodColor;
      const stroke = inList ? '#ffffff' : p.estimated ? p.moodColor : '#0b0f14';
      const tip = `${slotNum ? `[Liste #${slotNum}] ` : ''}${p.name} — ${p.artist} (${p.bpm} BPM • pozitiflik %${Math.round(p.valence * 100)} • ${moodLabel(p.primaryMood)}${p.estimated ? ' • tahmini' : ''})`;
      return `<g>
        <circle cx="${cx}" cy="${cy}" r="${rad}" fill="${fill}" fill-opacity="${inList ? 1 : 0.72}"
          stroke="${stroke}" stroke-width="${inList ? 2.2 : 1.2}" data-tip="${escapeHtml(tip)}"></circle>
        ${inList ? `<text x="${cx}" y="${cy + 3.5}" text-anchor="middle" fill="#06110a" font-size="9.5" font-weight="800" pointer-events="none">${slotNum}</text>` : ''}
      </g>`;
    })
    .join('');

  host.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" class="map-svg">
      <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="transparent" data-plot="1" />
      ${gridBpm}
      ${gridY}
      ${regionRect}
      <text x="${padL + 8}" y="${padT + 14}" fill="#64748b" font-size="11" font-weight="600" pointer-events="none">Sakin &amp; aydınlık</text>
      <text x="${W - padR - 8}" y="${padT + 14}" text-anchor="end" fill="#64748b" font-size="11" font-weight="600" pointer-events="none">Enerjik &amp; mutlu</text>
      <text x="${padL + 8}" y="${H - padB - 8}" fill="#64748b" font-size="11" font-weight="600" pointer-events="none">Melankolik &amp; sakin</text>
      <text x="${W - padR - 8}" y="${H - padB - 8}" text-anchor="end" fill="#64748b" font-size="11" font-weight="600" pointer-events="none">Karanlık &amp; yoğun</text>
      <text x="${padL + plotW / 2}" y="${H - 8}" text-anchor="middle" fill="#cbd5e1" font-size="11.5" font-weight="700" pointer-events="none">TEMPO (BPM) →</text>
      <text x="16" y="${padT + plotH / 2}" text-anchor="middle" fill="#cbd5e1" font-size="11.5" font-weight="700" transform="rotate(-90 16 ${padT + plotH / 2})" pointer-events="none">POZİTİFLİK ↑</text>
      ${state.showPlaylistPath && activeTracks.length > 1 ? `<polyline fill="none" stroke="#ffffff" stroke-opacity="0.78" stroke-width="2" stroke-dasharray="6 4" points="${pathPts}" pointer-events="none" />` : ''}
      ${dots}
    </svg>
  `;

  const svg = host.querySelector('svg');
  // Touch screens never fire mouseenter, so a tap (click) on a dot shows the same detail.
  host.querySelectorAll('circle[data-tip]').forEach((circle) => {
    const show = (e) => {
      e?.stopPropagation?.();
      $('quadrantTooltip').textContent = circle.getAttribute('data-tip');
    };
    circle.addEventListener('mouseenter', show);
    circle.addEventListener('click', show);
  });

  // Tapping empty map space picks a ±10 BPM × ±15% positivity region and builds a list from it.
  svg.addEventListener('click', (e) => {
    if (e.target.closest('circle')) return;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    if (pt.x < padL || pt.x > W - padR || pt.y < padT || pt.y > H - padB) return;
    const bpm = MAP.bpmLo + ((pt.x - padL) / plotW) * (MAP.bpmHi - MAP.bpmLo);
    const val = (padT + plotH - pt.y) / plotH;
    state.config.region = {
      bpmMin: Math.round(bpm - 10),
      bpmMax: Math.round(bpm + 10),
      valenceMin: Math.max(0, Math.round((val - 0.15) * 100) / 100),
      valenceMax: Math.min(1, Math.round((val + 0.15) * 100) / 100),
    };
    state.activeScenarioId = null;
    renderScenarioPresets();
    renderRegionPicked();
    runGenerate().then(() => showToast(`Bölgeden liste: ${state.generated?.tracks?.length || 0} parça`));
  });
}

function renderLibraryTable() {
  const q = $('libSearch').value.trim().toLocaleLowerCase('tr');
  const show = $('libSourceFilter').value;
  const mood = $('libMoodFilter').value;
  const moodById = new Map((state.analytics?.scatterPoints || []).map((p) => [p.id, p.primaryMood]));

  const filtered = state.tracks.filter((t) => {
    if (show === 'liked' && !t.isLiked) return false;
    if (show === 'album' && !t.fromAlbum) return false;
    if (show === 'top' && !(Number.isFinite(t.topRank) || t.playCount > 0)) return false;
    if (show === 'estimated' && !isEstimated(t)) return false;
    if (show === 'nogenre' && (t.genres || []).length > 0) return false;
    if (show === 'disliked' && !(state.dislikes[t.id] > 0)) return false;
    if (q) {
      const hay = `${t.name} ${(t.artists || []).join(' ')} ${t.albumName || ''}`.toLocaleLowerCase('tr');
      if (!hay.includes(q)) return false;
    }
    if (mood !== 'all' && moodById.get(t.id) !== mood) return false;
    return true;
  });

  const LIMIT = 150;
  const tbody = $('libraryTracksBody');
  tbody.innerHTML = filtered
    .slice(0, LIMIT)
    .map((t) => {
      const pm = moodById.get(t.id) || 'groove';
      const dislikeCount = state.dislikes[t.id] || 0;
      const dataBadge = t.manualOverride
        ? '<span class="badge">Manuel</span>'
        : isEstimated(t)
          ? '<span class="badge badge-warn" title="Ölçülemedi; addan tahmin edildi">⚠ Tahmini</span>'
          : `<span class="badge">${escapeHtml(t.featureSource)}</span>`;
      return `
      <tr>
        <td class="cell-title cell-title-wide">
          <div class="track-main">
            <span class="track-title">${escapeHtml(t.name)}</span>
            <span class="track-artist">${escapeHtml((t.artists || []).join(', '))}</span>
          </div>
        </td>
        <td data-label="Albüm">${escapeHtml(t.albumName || '—')}</td>
        <td data-label="Kaynak"><div class="src-badges">${sourceBadges(t, { compact: true })}</div></td>
        <td data-label="BPM"><span class="bpm-pill">${Math.round(t.bpm * 10) / 10}</span></td>
        <td data-label="Ruh hâli"><span class="badge" style="color:${moodColor(pm)}">${moodLabel(pm)}</span></td>
        <td data-label="Valence / Enerji">${Math.round((t.valence ?? 0.5) * 100)}% / ${Math.round((t.energy ?? 0.5) * 100)}%</td>
        <td data-label="Veri"><div class="src-badges">${dataBadge}${(t.genres || []).length === 0 ? '<span class="badge" title="Tür bilgisi yok">türsüz</span>' : ''}</div></td>
        <td class="cell-actions">
          <div class="slot-actions">
            <button class="icon-btn" data-edit-track="${escapeHtml(t.id)}">Düzenle</button>
            ${dislikeCount > 0 ? `<button class="icon-btn" data-undislike="${escapeHtml(t.id)}" title="'Olmadı' işaretini kaldır">👎 ${dislikeCount} • geri al</button>` : ''}
          </div>
        </td>
      </tr>`;
    })
    .join('');

  const more = $('libraryMore');
  more.classList.toggle('hidden', filtered.length <= LIMIT);
  more.textContent = `${filtered.length} parçadan ilk ${LIMIT} gösteriliyor; aramayla daralt.`;

  tbody.querySelectorAll('[data-edit-track]').forEach((btn) => {
    btn.addEventListener('click', () => openEditModal(btn.getAttribute('data-edit-track')));
  });
  tbody.querySelectorAll('[data-undislike]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const res = await api(`/api/library/tracks/${encodeURIComponent(btn.getAttribute('data-undislike'))}/dislike`, {
        method: 'DELETE',
      });
      state.dislikes = res.dislikes || {};
      renderLibraryTable();
      renderDataQuality();
      showToast('Tekrar önerilebilir.');
    });
  });
}

function renderSavedPlaylists() {
  $('savedCount').textContent = `${state.savedPlaylists.length} liste`;
  const host = $('savedPlaylistsGrid');
  if (state.savedPlaylists.length === 0) {
    host.innerHTML = '<p class="muted">Henüz kayıtlı liste yok. Yukarıdan oluşturup kaydedebilirsiniz.</p>';
    return;
  }

  host.innerHTML = state.savedPlaylists
    .map(
      (pl) => `
      <div class="saved-item">
        <div class="saved-item-title">${escapeHtml(pl.name)}</div>
        <div class="saved-item-meta">${pl.tracks?.length || 0} parça • ${formatDuration(pl.metrics?.totalDurationMs)} • Ruh hâli uyumu ${pl.metrics?.moodCohesion ?? '—'}%</div>
        <div class="btn-row">
          <button class="btn btn-secondary btn-sm" data-load-pl="${pl.id}">Yükle</button>
          <a class="btn btn-ghost btn-sm" href="/api/playlists/${encodeURIComponent(pl.id)}/export?format=csv">CSV</a>
          <button class="btn btn-ghost btn-sm" data-del-pl="${pl.id}">Sil</button>
        </div>
      </div>`
    )
    .join('');

  host.querySelectorAll('[data-load-pl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pl = state.savedPlaylists.find((p) => p.id === btn.getAttribute('data-load-pl'));
      if (!pl) return;
      const tempoList = pl.config?.priority === 'tempo';
      state.generated = {
        tracks: pl.tracks,
        metrics: pl.metrics,
        appliedConfig: pl.config || {},
        // Only tempo-mode lists have a target curve; older saves without priority were tempo-first.
        slotTargets: tempoList || !pl.config?.priority ? pl.tracks.map((t) => t.slotTargetBpm || t.bpm) : [],
        candidatePoolCount: pl.tracks.length,
        tempoPoolCount: pl.tracks.length,
      };
      $('playlistNameInput').value = pl.name;
      renderGeneratedPlaylist();
    });
  });

  host.querySelectorAll('[data-del-pl]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await api(`/api/playlists/${encodeURIComponent(btn.getAttribute('data-del-pl'))}`, { method: 'DELETE' });
      await refreshSavedPlaylists();
      showToast('Kayıtlı liste silindi.');
    });
  });
}

function openEditModal(trackId) {
  const t = state.tracks.find((x) => x.id === trackId);
  if (!t) return;
  state.editingTrackId = trackId;
  state.tapTimestamps = [];
  $('editModalTitle').textContent = `${t.name} — ${(t.artists || []).join(', ')}`;
  $('editBpm').value = Math.round(t.bpm * 10) / 10;
  $('editValence').value = Math.round((t.valence ?? 0.5) * 100);
  $('editEnergy').value = Math.round((t.energy ?? 0.5) * 100);
  $('editDance').value = Math.round((t.danceability ?? 0.5) * 100);
  $('editAcoustic').value = Math.round((t.acousticness ?? 0.2) * 100);
  $('editKey').value = Number.isInteger(t.musicalKey) ? String(t.musicalKey) : '';
  $('editMode').value = t.musicalMode === 0 || t.musicalMode === 1 ? String(t.musicalMode) : '';
  syncModalReadouts();
  $('editModal').classList.remove('hidden');
}

function syncModalReadouts() {
  $('editValenceRead').textContent = $('editValence').value;
  $('editEnergyRead').textContent = $('editEnergy').value;
  $('editDanceRead').textContent = $('editDance').value;
  $('editAcousticRead').textContent = $('editAcoustic').value;
}

function renderDataQuality() {
  const q = state.analytics?.dataQuality;
  const host = $('qualityGrid');
  if (!q || !host) return;
  if (q.total === 0) {
    $('qualitySummary').textContent = '';
    host.innerHTML = '<p class="muted">Kütüphane boş.</p>';
    return;
  }
  const pct = (n) => Math.round((n / q.total) * 100);
  const dislikedCount = Object.values(state.dislikes || {}).filter((n) => n > 0).length;
  $('qualitySummary').textContent = `${q.total} parça`;
  const item = (value, label, hint, filter, tone = '') => `
    <button type="button" class="quality-item ${tone}" ${filter ? `data-quality-filter="${filter}"` : 'disabled'}>
      <strong>${value}</strong>
      <span>${label}</span>
      <small>${hint}</small>
    </button>`;
  host.innerHTML = [
    item(`%${pct(q.measured + q.manual)}`, 'Ölçülmüş', `${q.measured + q.manual} parça: tempo ve ruh hâli gerçek veriden`, null, 'good'),
    item(q.estimated, 'Tahmini', `%${pct(q.estimated)}: tempo, ruh hâli ve ton addan tahmin`, 'estimated', q.estimated ? 'warn' : ''),
    item(q.noGenre, 'Türü bilinmeyen', `%${pct(q.noGenre)}: tür filtresi bunlarda çalışmaz`, 'nogenre', q.noGenre ? 'warn' : ''),
    item(q.languageGuessed, 'Dili tahmin edilen', 'Ne tür ne ad ne sanatçı Türkçe/yabancı ipucu veriyor', null, ''),
    item(dislikedCount, '"Olmadı" dediklerin', 'Daha az ya da hiç önerilmiyor', 'disliked', ''),
  ].join('');
  host.querySelectorAll('[data-quality-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      $('libSourceFilter').value = btn.dataset.qualityFilter;
      renderLibraryTable();
      document.querySelector('#tab-library .library-toolbar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

async function refreshLibrary() {
  const data = await api('/api/library');
  state.libraryMode = data.libraryMode;
  state.tracks = data.tracks;
  state.albums = data.albums;
  state.analytics = data.analytics;
  state.dislikes = data.dislikes || {};
  updateLibraryBadge();
  renderQuadrantChart();
  renderDataQuality();
  renderLibraryTable();
  renderSeedPicked();
}

async function refreshSavedPlaylists() {
  const data = await api('/api/playlists');
  state.savedPlaylists = data.playlists || [];
  renderSavedPlaylists();
}

async function refreshSpotifyStatus() {
  const st = await api('/api/auth/spotify/status');
  $('spotifyClientId').value = st.clientId || '';
  $('spotifyRedirectUri').value = st.redirectUri || '';
  $('spotifyStatusBox').textContent = st.connected
    ? 'Spotify hesabına bağlı! "Kütüphaneyi Senkronize Et" ile sevdiğiniz parçaları, albümleri ve en çok dinlediklerinizi çekebilirsiniz.'
    : st.configured
      ? 'Client ID kayıtlı. Bağlanmak için "Spotify ile Giriş Yap" butonuna basın.'
      : 'Henüz Client ID girilmedi. İsterseniz sağdaki alandan Spotify Export JSON/CSV yükleyerek anında devam edebilirsiniz.';
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function bindEvents() {
  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.nav-tab').forEach((t) => t.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      $(`tab-${tab.getAttribute('data-tab')}`).classList.add('active');
    });
  });

  $('langToggle').addEventListener('click', () => {
    state.lang = state.lang === 'tr' ? 'en' : 'tr';
    applyTranslations();
  });

  $('targetBpm').addEventListener('input', (e) => {
    state.config.targetBpm = Number(e.target.value);
    $('targetBpmVal').textContent = state.config.targetBpm;
    document.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', Number(c.dataset.bpm) === state.config.targetBpm));
  });
  $('targetBpm').addEventListener('change', runGenerate);

  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.config.targetBpm = Number(chip.dataset.bpm);
      $('targetBpm').value = state.config.targetBpm;
      $('targetBpmVal').textContent = state.config.targetBpm;
      document.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === chip));
      runGenerate();
    });
  });

  $('minBpm').addEventListener('input', (e) => {
    state.config.minBpm = Math.min(Number(e.target.value), state.config.maxBpm - 5);
    e.target.value = state.config.minBpm;
    $('minBpmVal').textContent = state.config.minBpm;
  });
  $('minBpm').addEventListener('change', runGenerate);

  $('maxBpm').addEventListener('input', (e) => {
    state.config.maxBpm = Math.max(Number(e.target.value), state.config.minBpm + 5);
    e.target.value = state.config.maxBpm;
    $('maxBpmVal').textContent = state.config.maxBpm;
  });
  $('maxBpm').addEventListener('change', runGenerate);

  $('toleranceGroup').querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.config.toleranceBpm = Number(btn.dataset.tol);
      $('toleranceGroup').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
      runGenerate();
    });
  });

  $('tempoWeight').addEventListener('input', (e) => {
    state.config.tempoWeight = Number(e.target.value) / 100;
    updatePriorityBar();
  });
  $('tempoWeight').addEventListener('change', runGenerate);

  $('allowHarmonicTempo').addEventListener('change', (e) => {
    state.config.allowHarmonicTempo = e.target.checked;
    runGenerate();
  });

  $('preferHarmonicKeys').addEventListener('change', (e) => {
    state.config.preferHarmonicKeys = e.target.checked;
    runGenerate();
  });

  $('selectionModeGroup').querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.config.selectionMode = btn.dataset.selmode;
      syncControlsFromConfig();
      runGenerate();
    });
  });

  $('targetDurationMinutes').addEventListener('change', (e) => {
    state.config.targetDurationMinutes = Math.max(15, Math.min(180, Number(e.target.value) || 45));
    syncControlsFromConfig();
    runGenerate();
  });

  $('discoveryRatio').addEventListener('input', (e) => {
    state.config.discoveryRatio = Number(e.target.value) / 100;
    updateDiscoveryLabel();
  });
  $('discoveryRatio').addEventListener('change', () => runGenerate());

  $('tempoPriorityToggle').addEventListener('change', (e) => {
    state.config.priority = e.target.checked ? 'tempo' : 'mood';
    state.activeScenarioId = null;
    syncControlsFromConfig();
    renderScenarioPresets();
    runGenerate();
  });

  $('durationGroup').querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.config.selectionMode = 'duration';
      state.config.targetDurationMinutes = Number(btn.dataset.minutes);
      syncControlsFromConfig();
      runGenerate();
    });
  });

  $('seedSearch').addEventListener('input', renderSeedResults);
  $('seedSearch').addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      $('seedSearch').value = '';
      renderSeedResults();
    }
  });
  $('seedResults').addEventListener('click', (e) => {
    const opt = e.target.closest('[data-seed]');
    if (opt) setSeed(opt.dataset.seed);
  });
  $('seedClearBtn').addEventListener('click', () => {
    state.config.seedTrackId = null;
    renderSeedPicked();
    runGenerate();
  });

  $('regionClearBtn').addEventListener('click', () => {
    state.config.region = null;
    renderRegionPicked();
    runGenerate();
  });

  $('onlyMeasuredFeatures').addEventListener('change', (e) => {
    state.config.onlyMeasuredFeatures = e.target.checked;
    runGenerate();
  });

  $('discoverySeedSource').addEventListener('change', (e) => {
    state.config.discoverySeedSource = e.target.value;
    if (state.config.discoveryRatio > 0) runGenerate();
  });

  $('discoveryPlacement').addEventListener('change', (e) => {
    state.config.discoveryPlacement = e.target.value;
    if (state.config.discoveryRatio > 0) runGenerate();
  });

  $('discoveryTempoFlex').addEventListener('change', (e) => {
    state.config.discoveryTempoFlex = Number(e.target.value) || 0;
    if (state.config.discoveryRatio > 0) runGenerate();
  });

  $('languageMode').addEventListener('change', (e) => {
    state.config.languageMode = e.target.value;
    runGenerate();
  });

  $('vocalMode').addEventListener('change', (e) => {
    state.config.vocalMode = e.target.value;
    runGenerate();
  });

  $('sonicCohesion').addEventListener('change', (e) => {
    state.config.sonicCohesion = e.target.checked;
    runGenerate();
  });

  $('showPlaylistPathToggle').addEventListener('change', (e) => {
    state.showPlaylistPath = e.target.checked;
    renderQuadrantChart();
  });

  $('goConnectBtn').addEventListener('click', () => {
    document.querySelector('.nav-tab[data-tab="connect"]').click();
  });

  $('emptyLoadDemoBtn').addEventListener('click', async () => {
    await api('/api/library/load-demo', { method: 'POST' });
    await refreshLibrary();
    await runGenerate();
    showToast('96 parçalık demo kütüphane yüklendi.');
  });

  $('clearLibraryBtn').addEventListener('click', async () => {
    await api('/api/library/clear', { method: 'POST' });
    await refreshLibrary();
    await runGenerate();
    showToast('Kütüphane temizlendi.');
  });

  $('openAddScenarioBtn').addEventListener('click', () => {
    $('addScenarioForm').classList.toggle('hidden');
    $('newScenarioName').focus();
  });

  $('cancelNewScenarioBtn').addEventListener('click', () => {
    $('addScenarioForm').classList.add('hidden');
  });

  $('saveNewScenarioBtn').addEventListener('click', async () => {
    const name = $('newScenarioName').value.trim();
    if (!name) return showToast('Lütfen şablon adı girin.');
    const res = await api('/api/scenarios', {
      method: 'POST',
      body: JSON.stringify({
        icon: $('newScenarioIcon').value.trim() || '🎧',
        labelTr: name,
        descTr: $('newScenarioDesc').value.trim() || `${state.config.targetBpm} BPM • Özel Şablon`,
        config: { ...state.config },
      }),
    });
    state.meta.scenarios = res.scenarios || [];
    $('newScenarioName').value = '';
    $('newScenarioDesc').value = '';
    $('addScenarioForm').classList.add('hidden');
    renderScenarioPresets();
    showToast(`Yeni şablon eklendi: ${name}`);
  });

  $('resetScenariosBtn').addEventListener('click', async () => {
    const res = await api('/api/scenarios/reset', { method: 'POST' });
    state.meta.scenarios = res.scenarios || [];
    renderScenarioPresets();
    showToast('Varsayılan akıllı şablonlar geri yüklendi.');
  });

  $('stopDeckBtn').addEventListener('click', () => previewDeck.stop());

  $('moodStrictnessGroup').querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.config.moodStrictness = btn.dataset.strict;
      $('moodStrictnessGroup').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
      runGenerate();
    });
  });

  $('useCustomMood').addEventListener('change', (e) => {
    state.config.useCustomMood = e.target.checked;
    runGenerate();
  });
  ['customValence', 'customEnergy', 'customDanceability', 'customAcousticness'].forEach((id) => {
    $(id).addEventListener('change', () => {
      state.config.customMood = {
        valence: Number($('customValence').value) / 100,
        energy: Number($('customEnergy').value) / 100,
        danceability: Number($('customDanceability').value) / 100,
        acousticness: Number($('customAcousticness').value) / 100,
      };
      if (state.config.useCustomMood) runGenerate();
    });
  });

  $('sourceFilter').addEventListener('change', (e) => {
    state.config.sourceFilter = e.target.value;
    runGenerate();
  });

  [
    ['wLiked', 'wLikedVal', 'liked'],
    ['wAlbum', 'wAlbumVal', 'album'],
    ['wTop', 'wTopVal', 'top'],
  ].forEach(([id, labelId, key]) => {
    $(id).addEventListener('input', (e) => {
      const val = Number(e.target.value);
      state.config.sourceWeights[key] = val;
      $(labelId).textContent = val.toFixed(1);
    });
    $(id).addEventListener('change', runGenerate);
  });

  $('trackCount').addEventListener('change', (e) => {
    state.config.trackCount = Math.max(3, Math.min(50, Number(e.target.value) || 14));
    runGenerate();
  });

  $('artistCooldown').addEventListener('change', (e) => {
    state.config.artistCooldown = Math.max(0, Math.min(5, Number(e.target.value) || 0));
    runGenerate();
  });

  $('generateBtn').addEventListener('click', () => {
    state.config.varietySeed = (state.config.varietySeed || 0) + 1;
    // In the single-column layout the result sits below all the controls; bring it into view.
    const singleColumn = window.matchMedia('(max-width: 1080px)').matches;
    Promise.resolve(runGenerate({ excludeCurrent: true })).then(() => {
      if (singleColumn) document.querySelector('.studio-canvas')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  $('shuffleFreshBtn').addEventListener('click', () => {
    state.config.varietySeed = (state.config.varietySeed || 0) + 1;
    runGenerate({ excludeCurrent: true });
    showToast('Aynı kurallarla farklı parçalardan yeni liste oluşturuldu!');
  });

  $('savePlaylistBtn').addEventListener('click', async () => {
    if (!state.generated?.tracks?.length) return showToast('Kaydedilecek parça yok.');
    await api('/api/playlists', {
      method: 'POST',
      body: JSON.stringify({
        name: $('playlistNameInput').value.trim() || 'SpotiList Mix',
        config: state.generated.appliedConfig,
        metrics: state.generated.metrics,
        tracks: state.generated.tracks,
      }),
    });
    await refreshSavedPlaylists();
    showToast('Liste kaydedildi!');
  });

  $('pushSpotifyBtn').addEventListener('click', async () => {
    if (!state.generated?.tracks?.length) return;
    try {
      const res = await api('/api/playlists/push-spotify', {
        method: 'POST',
        body: JSON.stringify({
          name: $('playlistNameInput').value.trim() || 'SpotiList Mix',
          tracks: state.generated.tracks,
        }),
      });
      showToast('Spotify hesabınıza aktarıldı!');
      if (res.spotifyUrl) window.open(res.spotifyUrl, '_blank');
    } catch (err) {
      showToast(err.message);
    }
  });

  document.querySelectorAll('[data-export]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!state.generated?.tracks?.length) return;
      const format = btn.getAttribute('data-export');
      const res = await fetch(`/api/playlists/export-inline?format=${format}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: $('playlistNameInput').value.trim() || 'spotilist',
          tracks: state.generated.tracks,
          metrics: state.generated.metrics,
        }),
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `spotilist.${format === 'm3u' ? 'm3u8' : format}`;
      a.click();
      URL.revokeObjectURL(url);
    });
  });

  ['libSearch', 'libSourceFilter', 'libMoodFilter'].forEach((id) => {
    $(id).addEventListener('input', renderLibraryTable);
    $(id).addEventListener('change', renderLibraryTable);
  });

  $('enrichBtn').addEventListener('click', async () => {
    showToast('ReccoBeats üzerinden BPM bilgileri sorgulanıyor...');
    const res = await api('/api/library/enrich', { method: 'POST' });
    await refreshLibrary();
    await runGenerate();
    showToast(`Tamamlandı: ${res.stats.measuredCount} ölçülmüş, ${res.stats.estimatedCount} tahmini.`);
  });

  $('closeModalBtn').addEventListener('click', () => $('editModal').classList.add('hidden'));
  ['editValence', 'editEnergy', 'editDance', 'editAcoustic'].forEach((id) => {
    $(id).addEventListener('input', syncModalReadouts);
  });

  $('tapTempoBtn').addEventListener('click', () => {
    const now = performance.now();
    const taps = state.tapTimestamps;
    if (taps.length > 0 && now - taps[taps.length - 1] > 2500) {
      taps.length = 0;
    }
    taps.push(now);
    if (taps.length >= 2) {
      const intervals = [];
      for (let i = 1; i < taps.length; i += 1) intervals.push(taps[i] - taps[i - 1]);
      const avgMs = intervals.slice(-6).reduce((s, v) => s + v, 0) / Math.min(6, intervals.length);
      const bpm = Math.round((60000 / avgMs) * 10) / 10;
      if (bpm >= 40 && bpm <= 220) $('editBpm').value = bpm;
    }
  });

  $('saveTrackEditBtn').addEventListener('click', async () => {
    if (!state.editingTrackId) return;
    await api(`/api/library/tracks/${encodeURIComponent(state.editingTrackId)}`, {
      method: 'PATCH',
      body: JSON.stringify({
        bpm: Number($('editBpm').value),
        valence: Number($('editValence').value) / 100,
        energy: Number($('editEnergy').value) / 100,
        danceability: Number($('editDance').value) / 100,
        acousticness: Number($('editAcoustic').value) / 100,
        musicalKey: $('editKey').value === '' ? null : Number($('editKey').value),
        musicalMode: $('editMode').value === '' ? null : Number($('editMode').value),
      }),
    });
    $('editModal').classList.add('hidden');
    await refreshLibrary();
    await runGenerate();
    showToast('Parça BPM ve ruh hali güncellendi & kilitlendi.');
  });

  $('saveSpotifyConfigBtn').addEventListener('click', async () => {
    try {
      await api('/api/auth/spotify/config', {
        method: 'POST',
        body: JSON.stringify({
          clientId: $('spotifyClientId').value.trim(),
          redirectUri: $('spotifyRedirectUri').value.trim(),
        }),
      });
      await refreshSpotifyStatus();
      showToast('Spotify Client ID kaydedildi.');
    } catch (err) {
      showToast(err.message);
    }
  });

  $('spotifyLoginBtn').addEventListener('click', async () => {
    try {
      const { authUrl } = await api('/api/auth/spotify/login');
      window.location.href = authUrl;
    } catch (err) {
      showToast(err.message);
    }
  });

  $('spotifySyncBtn').addEventListener('click', async () => {
    try {
      showToast('Spotify sevilen parçalar, albümler ve çok dinlenenler çekiliyor...');
      const res = await api('/api/auth/spotify/sync', { method: 'POST', body: JSON.stringify({ replace: true }) });
      await refreshLibrary();
      await runGenerate();
      showToast(`${res.syncedTracks} parça ve ${res.syncedAlbums} albüm senkronize edildi!`);
    } catch (err) {
      showToast(err.message);
    }
  });

  $('spotifyDisconnectBtn').addEventListener('click', async () => {
    await api('/api/auth/spotify/disconnect', { method: 'POST' });
    await refreshSpotifyStatus();
    showToast('Spotify bağlantısı kesildi.');
  });

  $('importFile').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    $('importPaste').value = await file.text();
    if (file.name.toLowerCase().endsWith('.csv')) $('importFormat').value = 'csv';
    else $('importFormat').value = 'json';
  });

  $('runImportBtn').addEventListener('click', async () => {
    try {
      const content = $('importPaste').value.trim();
      if (!content) return showToast('Lütfen dosya seçin veya JSON/CSV yapıştırın.');
      const res = await api('/api/library/import', {
        method: 'POST',
        body: JSON.stringify({
          format: $('importFormat').value,
          sourceType: $('importSourceType').value,
          replace: $('importReplace').checked,
          content,
        }),
      });
      await refreshLibrary();
      await runGenerate();
      showToast(`${res.importedTracks} parça içe aktarıldı!`);
    } catch (err) {
      showToast(err.message);
    }
  });

  $('loadDemoBtn').addEventListener('click', async () => {
    await api('/api/library/load-demo', { method: 'POST' });
    await refreshLibrary();
    await runGenerate();
    showToast('Demo kütüphane geri yüklendi.');
  });
}

async function loadUserData() {
  // Scenarios are per user, so reload meta once we know who is signed in.
  state.meta = await api('/api/meta');
  await Promise.all([refreshLibrary(), refreshSavedPlaylists(), refreshSpotifyStatus(), refreshFeedback()]);
  await runGenerate();
}

async function init() {
  if (!(await loadAccount())) return;
  bindAuthEvents();
  bindFeedbackEvents();
  state.meta = await api('/api/meta');
  bindEvents();
  applyTranslations();
  syncControlsFromConfig();
  await loadUserData();

  const params = new URLSearchParams(window.location.search);
  if (params.get('spotifyConnected')) {
    showToast('Spotify bağlantısı başarılı! Şimdi kütüphaneyi senkronize edebilirsiniz.');
  } else if (params.get('spotifyError')) {
    const reason = params.get('spotifyError');
    showToast(reason === 'login_required' ? 'Spotify bağlantısı için önce giriş yap.' : `Spotify bağlantı hatası: ${reason}`);
  }
}

init().catch((err) => showToast(err.message));

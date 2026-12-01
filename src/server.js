import { existsSync, mkdirSync, renameSync } from 'node:fs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { AuthError, SESSION_TTL_MS, createAuthStore } from './auth/authStore.js';
import { getDemoLibrary } from './data/demoLibrary.js';
import { FeedbackError, createFeedbackStore } from './feedback/feedbackStore.js';
import { createDatabase } from './db/database.js';
import {
  GENRE_CATEGORIES,
  buildArtistGenreHints,
  matchesGenreRules,
  withInferredGenres,
} from './domain/genres.js';
import { MOOD_PROFILES } from './domain/moods.js';
import { TEMPO_CURVES, generatePlaylist } from './domain/playlistEngine.js';
import { SCENARIO_PRESETS, upgradeStoredScenarios } from './domain/scenarios.js';
import { analyzeLibrary } from './services/analyticsService.js';
import { enrichTracksAudioFeatures } from './services/audioFeaturesService.js';
import { getDiscoveryCandidates } from './services/discoveryService.js';
import { exportPlaylistAs, importFromCsv, importFromSpotifyJson } from './services/importers.js';
import { resolveRealAudioPreview } from './services/previewResolver.js';
import {
  buildSpotifyAuthUrl,
  createPkcePair,
  createSpotifyPlaylist,
  exchangeSpotifyCode,
  refreshSpotifyToken,
  syncSpotifyUserLibrary,
} from './services/spotifyClient.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const PUBLIC_DIR = resolve(join(__dirname, '..', 'public'));

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(body);
}

/**
 * Public origin used for the Spotify OAuth redirect URI.
 * Behind a reverse proxy (Coolify/Traefik, Cloudflare) the request arrives as plain http,
 * so PUBLIC_URL (e.g. https://spotilist.example.com) wins; X-Forwarded-* is the fallback.
 */
function getPublicOrigin(req) {
  const fromEnv = String(process.env.PUBLIC_URL || '').trim().replace(/\/+$/, '');
  if (fromEnv) return fromEnv;
  const proto = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '127.0.0.1:4173').split(',')[0].trim();
  return `${proto}://${host}`;
}

async function readRequestBody(req, maxBytes = 10 * 1024 * 1024) {
  return new Promise((resolveBody, rejectBody) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        rejectBody(new Error('Request payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolveBody(Buffer.concat(chunks).toString('utf8')));
    req.on('error', rejectBody);
  });
}

async function readJsonBody(req) {
  const raw = await readRequestBody(req);
  if (!raw.trim()) return {};
  return JSON.parse(raw);
}

// Changes on every deploy (Coolify sets SOURCE_COMMIT; otherwise process start time).
const BUILD_ID = (String(process.env.SOURCE_COMMIT || '').slice(0, 12) || Date.now().toString(36)).replace(/[^a-zA-Z0-9]/g, '');

const SESSION_COOKIE = 'sl_session';
const AUTH_RATE_LIMIT = { windowMs: 15 * 60 * 1000, max: 20 };

function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || '').split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    const key = part.slice(0, idx).trim();
    if (key) out[key] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

function getClientIp(req) {
  return String(
    req.headers['cf-connecting-ip'] ||
      String(req.headers['x-forwarded-for'] || '').split(',')[0] ||
      req.socket?.remoteAddress ||
      'unknown'
  ).trim();
}

function isSecureRequest(req) {
  const publicUrl = String(process.env.PUBLIC_URL || '');
  if (publicUrl) return publicUrl.startsWith('https://');
  return String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https';
}

function sessionCookie(req, token, maxAgeSec) {
  const parts = [
    `${SESSION_COOKIE}=${token ? encodeURIComponent(token) : ''}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSec}`,
  ];
  if (isSecureRequest(req)) parts.push('Secure');
  return parts.join('; ');
}

/**
 * multiUser=false: single shared SQLite file (local single-user mode, tests).
 * multiUser=true : accounts in <dataDir>/auth.db, one SQLite file per user in
 *                  <dataDir>/users/<id>.db â€” users can never see each other's data.
 */
export function createAppServer({
  dbPath = join(process.cwd(), 'data', 'spotilist.db'),
  dataDir = join(process.cwd(), 'data'),
  multiUser = false,
  registration = 'open', // 'open' | 'invite' | 'closed'
  inviteCode = '',
  adminUsernames = [],
  fetchImpl = fetch,
  seedDemoIfEmpty = false,
} = {}) {
  const singleStore = multiUser ? null : createDatabase(dbPath);
  const auth = multiUser ? createAuthStore(join(dataDir, 'auth.db')) : null;
  const feedback = createFeedbackStore(
    multiUser ? join(dataDir, 'feedback.db') : dbPath === ':memory:' ? ':memory:' : join(dirname(dbPath), 'feedback.db')
  );
  const admins = new Set(adminUsernames.map((u) => String(u).trim().toLowerCase()).filter(Boolean));
  // Single-user mode: the only (local) user manages their own feedback list.
  const isAdmin = (user) => (multiUser ? Boolean(user && admins.has(user.username)) : true);
  const userStores = new Map();
  const pkceSessions = new Map();
  const authAttempts = new Map();

  if (singleStore && seedDemoIfEmpty && singleStore.getAllTracks().length === 0) {
    singleStore.upsertLibrary(getDemoLibrary());
    singleStore.setSetting('libraryMode', 'demo');
  }

  function getUserStore(userId) {
    const id = Number(userId);
    if (!userStores.has(id)) {
      userStores.set(id, createDatabase(join(dataDir, 'users', `${id}.db`)));
    }
    return userStores.get(id);
  }

  /** First account on a fresh install adopts a pre-existing single-user database. */
  function adoptLegacyDatabase(userId) {
    const legacy = join(dataDir, 'spotilist.db');
    if (!existsSync(legacy)) return false;
    const target = join(dataDir, 'users', `${userId}.db`);
    if (existsSync(target)) return false;
    mkdirSync(join(dataDir, 'users'), { recursive: true });
    for (const suffix of ['', '-wal', '-shm']) {
      if (existsSync(legacy + suffix)) renameSync(legacy + suffix, target + suffix);
    }
    return true;
  }

  function checkAuthRateLimit(req) {
    const ip = getClientIp(req);
    const now = Date.now();
    const entry = authAttempts.get(ip);
    if (!entry || now - entry.start > AUTH_RATE_LIMIT.windowMs) {
      authAttempts.set(ip, { start: now, count: 1 });
      return true;
    }
    entry.count += 1;
    return entry.count <= AUTH_RATE_LIMIT.max;
  }

  function getSessionUser(req) {
    if (!auth) return null;
    return auth.getUserBySessionToken(parseCookies(req)[SESSION_COOKIE]);
  }

  function getSpotifyClientId(store) {
    return store.getSetting('spotifyConfig', {}).clientId || String(process.env.SPOTIFY_CLIENT_ID || '').trim();
  }

  async function getValidSpotifyTokenFor(store) {
    const spotifyAuth = store.getSetting('spotifyAuth', null);
    const clientId = getSpotifyClientId(store);
    if (!spotifyAuth?.accessToken) return null;
    if (Date.now() < (spotifyAuth.expiresAt || 0) - 60_000) {
      return spotifyAuth.accessToken;
    }
    if (spotifyAuth.refreshToken && clientId) {
      const refreshed = await refreshSpotifyToken({
        clientId,
        refreshToken: spotifyAuth.refreshToken,
        fetchImpl,
      });
      store.setSetting('spotifyAuth', refreshed);
      return refreshed.accessToken;
    }
    return null;
  }

  async function handleAccountRoutes(req, res, pathname, method) {
    if (pathname === '/api/account/me' && method === 'GET') {
      if (!multiUser) return sendJson(res, 200, { multiUser: false, user: null, registration: 'closed', isAdmin: true });
      const user = getSessionUser(req);
      return sendJson(res, user ? 200 : 401, { multiUser: true, user, registration, isAdmin: isAdmin(user) });
    }

    if ((pathname === '/api/account/register' || pathname === '/api/account/login') && method === 'POST') {
      if (!multiUser) return sendJson(res, 404, { error: 'Not available.' });
      if (!checkAuthRateLimit(req)) {
        return sendJson(res, 429, { error: 'Ã‡ok fazla deneme. Biraz sonra tekrar dene.', code: 'RATE_LIMITED' });
      }
      const body = await readJsonBody(req);
      let user;
      if (pathname === '/api/account/register') {
        if (registration === 'closed') {
          return sendJson(res, 403, { error: 'Yeni kayÄ±t ÅŸu an kapalÄ±.', code: 'REGISTRATION_CLOSED' });
        }
        if (registration === 'invite' && (!inviteCode || String(body.inviteCode || '') !== inviteCode)) {
          return sendJson(res, 403, { error: 'Davet kodu geÃ§ersiz.', code: 'INVALID_INVITE' });
        }
        const isFirstUser = auth.countUsers() === 0;
        user = auth.register(body.username, body.password);
        if (isFirstUser) adoptLegacyDatabase(user.id);
      } else {
        user = auth.authenticate(body.username, body.password);
      }
      const session = auth.createSession(user.id);
      return sendJson(res, pathname.endsWith('register') ? 201 : 200, { user }, {
        'Set-Cookie': sessionCookie(req, session.token, Math.floor(SESSION_TTL_MS / 1000)),
      });
    }

    if (pathname === '/api/account/logout' && method === 'POST') {
      if (auth) auth.deleteSession(parseCookies(req)[SESSION_COOKIE]);
      return sendJson(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, '', 0) });
    }

    return false;
  }

  const requestHandler = async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
    const pathname = url.pathname;
    const method = (req.method || 'GET').toUpperCase();

    try {
      // --- Public routes ---
      if (pathname === '/api/health' && method === 'GET') {
        if (multiUser) return sendJson(res, 200, { ok: true });
        const tracks = singleStore.getAllTracks();
        return sendJson(res, 200, {
          ok: true,
          tracksCount: tracks.length,
          libraryMode: singleStore.getSetting('libraryMode', 'demo'),
        });
      }

      // Cross-site write protection: browsers send Origin on POST/PATCH/DELETE.
      if (multiUser && method !== 'GET' && method !== 'HEAD' && req.headers.origin) {
        const expected = getPublicOrigin(req);
        if (req.headers.origin !== expected) {
          return sendJson(res, 403, { error: 'Origin not allowed.', code: 'BAD_ORIGIN' });
        }
      }

      if (pathname.startsWith('/api/account/')) {
        const handled = await handleAccountRoutes(req, res, pathname, method);
        if (handled !== false) return handled;
        return sendJson(res, 404, { error: 'Not found.' });
      }

      // --- Resolve the caller's private store ---
      let store = singleStore;
      let user = null;
      if (multiUser && pathname.startsWith('/api/')) {
        user = getSessionUser(req);
        if (!user) {
          if (pathname === '/api/meta' && method === 'GET') {
            return sendJson(res, 200, {
              moods: Object.values(MOOD_PROFILES),
              tempoCurves: Object.values(TEMPO_CURVES),
              genres: GENRE_CATEGORIES,
              scenarios: SCENARIO_PRESETS,
            });
          }
          if (pathname === '/api/auth/spotify/callback') {
            res.writeHead(302, { Location: '/?spotifyError=login_required' });
            res.end();
            return;
          }
          return sendJson(res, 401, { error: 'GiriÅŸ yapmalÄ±sÄ±n.', code: 'AUTH_REQUIRED' });
        }
        store = getUserStore(user.id);
      }
      const getValidSpotifyToken = () => getValidSpotifyTokenFor(store);

      // --- Ã–neriler ve fikirler (feedback) ---
      if (pathname === '/api/feedback' && method === 'GET') {
        const username = user?.username || 'local';
        return sendJson(res, 200, { items: feedback.listForUser(username), isAdmin: isAdmin(user) });
      }
      if (pathname === '/api/feedback' && method === 'POST') {
        const body = await readJsonBody(req);
        const item = feedback.create({
          userId: user?.id ?? null,
          username: user?.username || 'local',
          kind: body.kind,
          text: body.text,
        });
        return sendJson(res, 201, { item });
      }
      if (pathname === '/api/feedback/all' && method === 'GET') {
        if (!isAdmin(user)) return sendJson(res, 403, { error: 'Yetkin yok.', code: 'FORBIDDEN' });
        return sendJson(res, 200, { items: feedback.listAll() });
      }
      const feedbackIdMatch = pathname.match(/^\/api\/feedback\/(\d+)$/);
      if (feedbackIdMatch && method === 'PATCH') {
        if (!isAdmin(user)) return sendJson(res, 403, { error: 'Yetkin yok.', code: 'FORBIDDEN' });
        const body = await readJsonBody(req);
        const item = feedback.update(feedbackIdMatch[1], { status: body.status, adminNote: body.adminNote });
        return sendJson(res, 200, { item });
      }

      // --- API Routes ---
      if (pathname === '/api/meta' && method === 'GET') {
        return sendJson(res, 200, {
          moods: Object.values(MOOD_PROFILES),
          tempoCurves: Object.values(TEMPO_CURVES),
          genres: GENRE_CATEGORIES,
          scenarios: upgradeStoredScenarios(store.getScenarios(SCENARIO_PRESETS)),
        });
      }

      if (pathname === '/api/scenarios' && method === 'GET') {
        return sendJson(res, 200, { scenarios: upgradeStoredScenarios(store.getScenarios(SCENARIO_PRESETS)) });
      }

      if (pathname === '/api/scenarios' && method === 'POST') {
        const body = await readJsonBody(req);
        if (!body?.labelTr && !body?.name) {
          return sendJson(res, 400, { error: 'Scenario name is required.' });
        }
        const result = store.addScenario(body, SCENARIO_PRESETS);
        return sendJson(res, 201, { ...result, scenarios: upgradeStoredScenarios(result.scenarios) });
      }

      if (pathname === '/api/scenarios/reset' && method === 'POST') {
        return sendJson(res, 200, { scenarios: store.resetScenarios(SCENARIO_PRESETS) });
      }

      const scenarioIdMatch = pathname.match(/^\/api\/scenarios\/([^/]+)$/);
      if (scenarioIdMatch && method === 'DELETE') {
        const id = decodeURIComponent(scenarioIdMatch[1]);
        const result = store.deleteScenario(id, SCENARIO_PRESETS);
        return sendJson(res, result.deleted ? 200 : 404, {
          ...result,
          scenarios: upgradeStoredScenarios(result.scenarios),
        });
      }

      if (pathname === '/api/preview/resolve' && method === 'GET') {
        const trackId = url.searchParams.get('id') || '';
        const trackName = url.searchParams.get('track') || '';
        const artistName = url.searchParams.get('artist') || '';
        const existing = trackId ? store.getTrackById(trackId) : null;
        const resolved = await resolveRealAudioPreview(
          {
            trackId,
            trackName: trackName || existing?.name || '',
            artistName: artistName || existing?.artists?.[0] || '',
            existingUrl: existing?.previewUrl || null,
          },
          fetchImpl
        );
        if (trackId && resolved.previewUrl && existing && !existing.previewUrl) {
          store.updateTrackPreviewUrl(trackId, resolved.previewUrl);
        }
        return sendJson(res, 200, resolved);
      }

      if (pathname === '/api/library' && method === 'GET') {
        const tracks = store.getAllTracks();
        const albums = store.getAllAlbums();
        return sendJson(res, 200, {
          libraryMode: tracks.length === 0 ? 'empty' : store.getSetting('libraryMode', 'demo'),
          tracks,
          albums,
          analytics: analyzeLibrary(tracks),
          dislikes: store.getSetting('trackDislikes', {}),
        });
      }

      if (pathname === '/api/library/clear' && method === 'POST') {
        store.clearLibrary();
        store.setSetting('libraryMode', 'empty');
        return sendJson(res, 200, {
          libraryMode: 'empty',
          tracks: [],
          albums: [],
          analytics: analyzeLibrary([]),
        });
      }

      if (pathname === '/api/library/tracks' && method === 'POST') {
        const track = await readJsonBody(req);
        if (!track?.id || !track?.name) {
          return sendJson(res, 400, { error: 'Track id and name are required.' });
        }
        store.upsertLibrary({ tracks: [{ ...track, isLiked: true, isDiscovery: false }], albums: [] });
        return sendJson(res, 201, { track: store.getTrackById(track.id) });
      }

      if (pathname === '/api/library/load-demo' && method === 'POST') {
        store.upsertLibrary(getDemoLibrary(), { replace: true });
        store.setSetting('libraryMode', 'demo');
        const tracks = store.getAllTracks();
        const albums = store.getAllAlbums();
        return sendJson(res, 200, {
          libraryMode: 'demo',
          tracks,
          albums,
          analytics: analyzeLibrary(tracks),
        });
      }

      if (pathname === '/api/library/import' && method === 'POST') {
        const body = await readJsonBody(req);
        const { format = 'json', content, sourceType = 'liked', replace = false } = body;
        if (!content || typeof content !== 'string') {
          return sendJson(res, 400, { error: 'Import content is required.' });
        }

        const parsed =
          format === 'csv'
            ? importFromCsv(content, { sourceType })
            : importFromSpotifyJson(content);

        if (parsed.tracks.length === 0 && parsed.albums.length === 0) {
          return sendJson(res, 400, { error: 'No valid tracks or albums found in uploaded file.' });
        }

        store.upsertLibrary(parsed, { replace: Boolean(replace) });
        store.setSetting('libraryMode', 'imported');
        const tracks = store.getAllTracks();
        const albums = store.getAllAlbums();
        return sendJson(res, 200, {
          importedTracks: parsed.tracks.length,
          importedAlbums: parsed.albums.length,
          libraryMode: 'imported',
          analytics: analyzeLibrary(tracks),
          tracks,
          albums,
        });
      }

      if (pathname === '/api/library/enrich' && method === 'POST') {
        const tracks = store.getAllTracks();
        const token = await getValidSpotifyToken().catch(() => null);
        const result = await enrichTracksAudioFeatures(tracks, { accessToken: token, fetchImpl });
        store.upsertLibrary({ tracks: result.tracks, albums: [] }, { replace: false });
        const updatedTracks = store.getAllTracks();
        const albums = store.getAllAlbums();
        return sendJson(res, 200, {
          stats: result.stats,
          tracks: updatedTracks,
          analytics: analyzeLibrary(updatedTracks),
        });
      }

      // "Didn't fit" feedback: one rejection demotes the track, the second removes it from future lists.
      const dislikeMatch = pathname.match(/^\/api\/library\/tracks\/([^/]+)\/dislike$/);
      if (dislikeMatch && (method === 'POST' || method === 'DELETE')) {
        const trackId = decodeURIComponent(dislikeMatch[1]);
        const dislikes = { ...store.getSetting('trackDislikes', {}) };
        if (method === 'DELETE') {
          delete dislikes[trackId];
        } else {
          dislikes[trackId] = Math.min(9, (Number(dislikes[trackId]) || 0) + 1);
        }
        store.setSetting('trackDislikes', dislikes);
        return sendJson(res, 200, { trackId, count: dislikes[trackId] || 0, dislikes });
      }

      const trackPatchMatch = pathname.match(/^\/api\/library\/tracks\/([^/]+)$/);
      if (trackPatchMatch && method === 'PATCH') {
        const trackId = decodeURIComponent(trackPatchMatch[1]);
        const body = await readJsonBody(req);
        const updated = store.updateTrackFeatures(trackId, body, { manual: true });
        if (!updated) {
          return sendJson(res, 404, { error: 'Track not found.' });
        }
        const tracks = store.getAllTracks();
        const albums = store.getAllAlbums();
        return sendJson(res, 200, {
          track: updated,
          analytics: analyzeLibrary(tracks),
        });
      }

      if (pathname === '/api/playlists/generate' && method === 'POST') {
        const options = await readJsonBody(req);
        const tracks = store.getAllTracks();
        let discoveryTracks = [];
        if (Number(options.discoveryRatio) > 0) {
          // With a genre filter, recommend from library tracks of that genre (same inference as the engine).
          const genreRules = { includeGenres: options.includeGenres || [], excludeGenres: options.excludeGenres || [] };
          const genreHints = genreRules.includeGenres.length ? buildArtistGenreHints(tracks) : null;
          const seedPool = genreHints
            ? tracks.map((t) => withInferredGenres(t, genreHints)).filter((t) => matchesGenreRules(t, genreRules))
            : null;
          discoveryTracks = await getDiscoveryCandidates(tracks, {
            seedPool,
            seedSource: options.discoverySeedSource || 'mixed',
            targetBpm: options.priority === 'tempo' ? Number(options.targetBpm) || 120 : null,
            seedTrackId: options.seedTrackId || null,
            varietySeed: Number(options.varietySeed) || 0,
            fetchImpl,
          });
        }
        // Rejections are learned per user and always come from the store, never from the request.
        const dislikes = store.getSetting('trackDislikes', {});
        const generated = generatePlaylist(tracks, { ...options, discoveryTracks, dislikes });
        return sendJson(res, 200, generated);
      }

      if (pathname === '/api/playlists' && method === 'GET') {
        return sendJson(res, 200, { playlists: store.getAllPlaylists() });
      }

      if (pathname === '/api/playlists' && method === 'POST') {
        const body = await readJsonBody(req);
        if (!body?.name || !Array.isArray(body?.tracks)) {
          return sendJson(res, 400, { error: 'Playlist name and tracks array are required.' });
        }
        const saved = store.savePlaylist(body);
        return sendJson(res, 201, { playlist: saved });
      }

      const playlistIdMatch = pathname.match(/^\/api\/playlists\/([^/]+)$/);
      if (playlistIdMatch && method === 'DELETE') {
        const id = decodeURIComponent(playlistIdMatch[1]);
        const deleted = store.deletePlaylist(id);
        return sendJson(res, deleted ? 200 : 404, deleted ? { deleted: true } : { error: 'Playlist not found.' });
      }

      const playlistExportMatch = pathname.match(/^\/api\/playlists\/([^/]+)\/export$/);
      if (playlistExportMatch && method === 'GET') {
        const id = decodeURIComponent(playlistExportMatch[1]);
        const format = url.searchParams.get('format') || 'json';
        const playlist = store.getPlaylistById(id);
        if (!playlist) {
          return sendJson(res, 404, { error: 'Playlist not found.' });
        }
        const exported = exportPlaylistAs(playlist, format);
        res.writeHead(200, {
          'Content-Type': exported.contentType,
          'Content-Disposition': `attachment; filename="${exported.filename.replace(/"/g, '')}"`,
        });
        res.end(exported.body);
        return;
      }

      if (pathname === '/api/playlists/export-inline' && method === 'POST') {
        const body = await readJsonBody(req);
        const format = url.searchParams.get('format') || body.format || 'csv';
        const exported = exportPlaylistAs(body, format);
        res.writeHead(200, {
          'Content-Type': exported.contentType,
          'Content-Disposition': `attachment; filename="${exported.filename.replace(/"/g, '')}"`,
        });
        res.end(exported.body);
        return;
      }

      // --- Spotify OAuth PKCE & Live Sync ---
      const getRedirectUri = () =>
        store.getSetting('spotifyConfig', {}).redirectUri || `${getPublicOrigin(req)}/api/auth/spotify/callback`;

      if (pathname === '/api/auth/spotify/status' && method === 'GET') {
        const spotifyAuth = store.getSetting('spotifyAuth', null);
        const clientId = getSpotifyClientId(store);
        return sendJson(res, 200, {
          configured: Boolean(clientId),
          clientId: clientId || '',
          redirectUri: getRedirectUri(),
          connected: Boolean(spotifyAuth?.accessToken),
          expiresAt: spotifyAuth?.expiresAt || null,
        });
      }

      if (pathname === '/api/auth/spotify/config' && method === 'POST') {
        const body = await readJsonBody(req);
        const clientId = String(body.clientId || '').trim();
        const origin = getPublicOrigin(req);
        const redirectUri = String(body.redirectUri || `${origin}/api/auth/spotify/callback`).trim();
        if (!clientId) {
          return sendJson(res, 400, { error: 'Spotify Client ID is required.' });
        }
        store.setSetting('spotifyConfig', { clientId, redirectUri });
        return sendJson(res, 200, { configured: true, clientId, redirectUri });
      }

      if (pathname === '/api/auth/spotify/login' && method === 'GET') {
        const clientId = getSpotifyClientId(store);
        if (!clientId) {
          return sendJson(res, 400, { error: 'Configure Spotify Client ID first.' });
        }
        const pkce = createPkcePair();
        const now = Date.now();
        for (const [key, value] of pkceSessions) {
          if (now - value.createdAt > 15 * 60 * 1000) pkceSessions.delete(key);
        }
        pkceSessions.set(pkce.state, {
          codeVerifier: pkce.codeVerifier,
          createdAt: now,
          userId: user?.id ?? null,
          redirectUri: getRedirectUri(),
        });
        const authUrl = buildSpotifyAuthUrl({
          clientId,
          redirectUri: getRedirectUri(),
          codeChallenge: pkce.codeChallenge,
          state: pkce.state,
        });
        return sendJson(res, 200, { authUrl });
      }

      if (pathname === '/api/auth/spotify/callback' && method === 'GET') {
        const code = url.searchParams.get('code');
        const state = url.searchParams.get('state');
        const errorParam = url.searchParams.get('error');
        if (errorParam) {
          res.writeHead(302, { Location: `/?spotifyError=${encodeURIComponent(errorParam)}` });
          res.end();
          return;
        }
        const session = state ? pkceSessions.get(state) : null;
        const clientId = getSpotifyClientId(store);
        // The OAuth state must belong to the same signed-in user who started the flow.
        const sameUser = !multiUser || (session && session.userId === user?.id);
        if (!code || !session || !clientId || !sameUser) {
          res.writeHead(302, { Location: '/?spotifyError=invalid_state' });
          res.end();
          return;
        }
        pkceSessions.delete(state);
        const tokens = await exchangeSpotifyCode({
          clientId,
          code,
          redirectUri: session.redirectUri || getRedirectUri(),
          codeVerifier: session.codeVerifier,
          fetchImpl,
        });
        store.setSetting('spotifyAuth', tokens);
        res.writeHead(302, { Location: '/?spotifyConnected=1' });
        res.end();
        return;
      }

      if (pathname === '/api/auth/spotify/disconnect' && method === 'POST') {
        store.setSetting('spotifyAuth', null);
        return sendJson(res, 200, { connected: false });
      }

      if (pathname === '/api/auth/spotify/sync' && method === 'POST') {
        const token = await getValidSpotifyToken();
        if (!token) {
          return sendJson(res, 401, { error: 'Not connected to Spotify. Please sign in first.' });
        }
        const body = await readJsonBody(req);
        const synced = await syncSpotifyUserLibrary(token, { fetchImpl });
        const enriched = await enrichTracksAudioFeatures(synced.tracks, {
          accessToken: token,
          fetchImpl,
        });
        store.upsertLibrary(
          {
            tracks: enriched.tracks,
            albums: synced.albums,
          },
          { replace: Boolean(body.replace) }
        );
        store.setSetting('libraryMode', 'spotify');
        const tracks = store.getAllTracks();
        const albums = store.getAllAlbums();
        return sendJson(res, 200, {
          syncedTracks: enriched.tracks.length,
          syncedAlbums: synced.albums.length,
          enrichment: enriched.stats,
          libraryMode: 'spotify',
          tracks,
          albums,
          analytics: analyzeLibrary(tracks),
        });
      }

      if (pathname === '/api/playlists/push-spotify' && method === 'POST') {
        const token = await getValidSpotifyToken();
        if (!token) {
          return sendJson(res, 401, { error: 'Spotify account not connected.' });
        }
        const body = await readJsonBody(req);
        const uris = (body.tracks || []).map((t) => t.uri).filter(Boolean);
        const pushed = await createSpotifyPlaylist(
          token,
          {
            name: body.name || 'SpotiList Mix',
            description: body.description || 'Generated by SpotiList',
            isPublic: Boolean(body.isPublic),
            trackUris: uris,
          },
          fetchImpl
        );
        if (body.id) {
          const existing = store.getPlaylistById(body.id);
          if (existing) {
            store.savePlaylist({ ...existing, ...pushed });
          }
        }
        return sendJson(res, 200, pushed);
      }

      // --- Static Frontend ---
      // In multi-user mode the app shell is only sent to signed-in sessions;
      // everyone else gets the standalone login page (nothing to unhide in DevTools).
      const sendHtml = async (file) => {
        // Version asset URLs so a new deploy never pairs fresh HTML with a cached old app.js.
        const html = (await readFile(join(PUBLIC_DIR, file), 'utf8')).replace(
          /(src|href)="\/(app\.js|login\.js|audioPreview\.js|styles\.css)"/g,
          `$1="/$2?v=${BUILD_ID}"`
        );
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(html);
      };
      const appShellFile = () => (multiUser && !getSessionUser(req) ? 'login.html' : 'index.html');

      if (pathname === '/' || pathname === '/index.html') {
        return sendHtml(appShellFile());
      }

      const safeRelPath = normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, '');
      const fullPath = resolve(join(PUBLIC_DIR, safeRelPath));
      if (!fullPath.startsWith(PUBLIC_DIR)) {
        return sendJson(res, 403, { error: 'Forbidden' });
      }

      try {
        const content = await readFile(fullPath);
        const ext = extname(fullPath);
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          // Always revalidate: modules imported without a version (e.g. audioPreview.js) stay fresh too.
          'Cache-Control': 'no-cache',
        });
        res.end(content);
      } catch {
        // Fallback for SPA routes
        return sendHtml(appShellFile());
      }
    } catch (err) {
      if (err instanceof AuthError || err instanceof FeedbackError) {
        return sendJson(res, err.status, { error: err.message, code: err.code });
      }
      if (err instanceof SyntaxError) {
        return sendJson(res, 400, { error: 'Invalid JSON body.' });
      }
      return sendJson(res, 500, { error: err?.message || 'Internal Server Error' });
    }
  };

  const server = createServer(requestHandler);

  server.on('close', () => {
    singleStore?.close();
    for (const s of userStores.values()) s.close();
    auth?.close();
    feedback.close();
  });

  return { server, store: singleStore, auth, getUserStore, requestHandler };
}

const isMainModule = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMainModule) {
  const port = Number(process.env.PORT || 4173);
  // Local default stays loopback-only; containers set HOST=0.0.0.0.
  const host = process.env.HOST || '127.0.0.1';
  const multiUser = String(process.env.MULTI_USER ?? 'true').toLowerCase() !== 'false';
  const registration = ['open', 'invite', 'closed'].includes(process.env.REGISTRATION)
    ? process.env.REGISTRATION
    : 'open';
  const { server } = createAppServer({
    multiUser,
    dataDir: process.env.DATA_DIR || undefined,
    dbPath: process.env.DB_PATH || undefined,
    registration,
    inviteCode: String(process.env.INVITE_CODE || ''),
    adminUsernames: String(process.env.ADMIN_USERNAMES || '').split(','),
  });
  server.listen(port, host, () => {
    console.log(
      `SpotiList running at http://${host}:${port} (${multiUser ? `multi-user, registration: ${registration}` : 'single-user'})`
    );
  });
}

import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { createDatabase } from '../src/db/database.js';
import { createAppServer } from '../src/server.js';

function createClient(requestHandler) {
  let cookie = '';
  async function call(method, path, body = null, extraHeaders = {}) {
    const req = new EventEmitter();
    req.method = method;
    req.url = path;
    req.headers = { host: '127.0.0.1:4173', ...(cookie ? { cookie } : {}), ...extraHeaders };
    req.socket = { remoteAddress: '127.0.0.1' };
    req.destroy = () => {};

    const chunks = [];
    let status = 200;
    let headers = {};
    const done = new Promise((resolve, reject) => {
      const res = {
        writeHead(code, hdrs = {}) {
          status = code;
          headers = hdrs;
        },
        end(data) {
          if (data !== undefined && data !== null) chunks.push(Buffer.from(data));
          const text = Buffer.concat(chunks).toString('utf8');
          const setCookie = headers['Set-Cookie'];
          if (setCookie) {
            const pair = setCookie.split(';')[0];
            cookie = pair.endsWith('=') ? '' : pair;
          }
          resolve({ status, headers, text, json: () => JSON.parse(text) });
        },
      };
      Promise.resolve(requestHandler(req, res)).catch(reject);
    });
    queueMicrotask(() => {
      if (body !== null) req.emit('data', Buffer.from(JSON.stringify(body)));
      req.emit('end');
    });
    return done;
  }
  return { call, getCookie: () => cookie };
}

function freshDir() {
  return mkdtempSync(join(tmpdir(), 'spotilist-acc-'));
}

test('Multi-user: library, playlists and Spotify settings are isolated per account', async (t) => {
  const dataDir = freshDir();
  const app = createAppServer({ multiUser: true, dataDir });
  t.after(() => {
    app.server.emit('close');
    rmSync(dataDir, { recursive: true, force: true });
  });

  const anon = createClient(app.requestHandler);
  assert.equal((await anon.call('GET', '/api/library')).status, 401);
  assert.equal((await anon.call('GET', '/api/library')).json().code, 'AUTH_REQUIRED');
  assert.deepEqual((await anon.call('GET', '/api/health')).json(), { ok: true });
  assert.equal((await anon.call('GET', '/api/meta')).status, 200);

  const alice = createClient(app.requestHandler);
  const bob = createClient(app.requestHandler);

  const reg = await alice.call('POST', '/api/account/register', { username: 'Alice', password: 'correct horse' });
  assert.equal(reg.status, 201);
  assert.equal(reg.json().user.username, 'alice');
  assert.match(reg.headers['Set-Cookie'], /HttpOnly/);
  assert.match(reg.headers['Set-Cookie'], /SameSite=Lax/);
  assert.equal((await bob.call('POST', '/api/account/register', { username: 'bob', password: 'another-secret' })).status, 201);

  // Alice loads the demo library and saves a playlist + Spotify config.
  await alice.call('POST', '/api/library/load-demo');
  const aliceLib = (await alice.call('GET', '/api/library')).json();
  assert.ok(aliceLib.tracks.length > 10);
  const saved = await alice.call('POST', '/api/playlists', { name: 'Alice Mix', tracks: aliceLib.tracks.slice(0, 3) });
  assert.equal(saved.status, 201);
  await alice.call('POST', '/api/auth/spotify/config', { clientId: 'alice-client-id' });

  // Bob sees none of it.
  const bobLib = (await bob.call('GET', '/api/library')).json();
  assert.equal(bobLib.tracks.length, 0);
  assert.equal((await bob.call('GET', '/api/playlists')).json().playlists.length, 0);
  assert.equal((await bob.call('GET', '/api/auth/spotify/status')).json().clientId, '');
  const alicePlaylistId = saved.json().playlist.id;
  assert.equal((await bob.call('DELETE', `/api/playlists/${alicePlaylistId}`)).status, 404);
  assert.equal((await bob.call('GET', `/api/playlists/${alicePlaylistId}/export?format=json`)).status, 404);

  // Data lives in separate files.
  assert.ok(existsSync(join(dataDir, 'users', '1.db')));
  assert.ok(existsSync(join(dataDir, 'users', '2.db')));

  // Alice still has her playlist.
  assert.equal((await alice.call('GET', '/api/playlists')).json().playlists.length, 1);

  // Logout ends the session.
  await alice.call('POST', '/api/account/logout');
  assert.equal(alice.getCookie(), '');
  assert.equal((await alice.call('GET', '/api/playlists')).status, 401);

  // Login again.
  const login = await alice.call('POST', '/api/account/login', { username: 'alice', password: 'correct horse' });
  assert.equal(login.status, 200);
  assert.equal((await alice.call('GET', '/api/playlists')).json().playlists.length, 1);
});

test('Multi-user: credential validation, duplicates, wrong password and forged cookies', async (t) => {
  const dataDir = freshDir();
  const app = createAppServer({ multiUser: true, dataDir });
  t.after(() => {
    app.server.emit('close');
    rmSync(dataDir, { recursive: true, force: true });
  });
  const c = createClient(app.requestHandler);

  assert.equal((await c.call('POST', '/api/account/register', { username: 'ab', password: 'longenough' })).json().code, 'INVALID_USERNAME');
  assert.equal((await c.call('POST', '/api/account/register', { username: 'carol', password: 'short' })).json().code, 'WEAK_PASSWORD');
  assert.equal((await c.call('POST', '/api/account/register', { username: 'carol', password: 'longenough' })).status, 201);

  const dup = createClient(app.requestHandler);
  const dupRes = await dup.call('POST', '/api/account/register', { username: 'CAROL', password: 'longenough' });
  assert.equal(dupRes.status, 409);
  assert.equal(dupRes.json().code, 'USERNAME_TAKEN');

  const wrong = await dup.call('POST', '/api/account/login', { username: 'carol', password: 'not-the-password' });
  assert.equal(wrong.status, 401);
  assert.equal(wrong.json().code, 'INVALID_CREDENTIALS');
  const unknown = await dup.call('POST', '/api/account/login', { username: 'nobody', password: 'whatever123' });
  assert.equal(unknown.json().code, 'INVALID_CREDENTIALS');

  const forged = createClient(app.requestHandler);
  const res = await forged.call('GET', '/api/library', null, { cookie: 'sl_session=forged-token' });
  assert.equal(res.status, 401);
});

test('Multi-user: cross-site writes are rejected, registration can be closed or invite-only', async (t) => {
  const dataDir = freshDir();
  const closed = createAppServer({ multiUser: true, dataDir, registration: 'closed' });
  const inviteDir = freshDir();
  const invite = createAppServer({ multiUser: true, dataDir: inviteDir, registration: 'invite', inviteCode: 'tempo-2026' });
  t.after(() => {
    closed.server.emit('close');
    invite.server.emit('close');
    rmSync(dataDir, { recursive: true, force: true });
    rmSync(inviteDir, { recursive: true, force: true });
  });

  const c1 = createClient(closed.requestHandler);
  assert.equal((await c1.call('POST', '/api/account/register', { username: 'dave', password: 'longenough' })).json().code, 'REGISTRATION_CLOSED');

  const c2 = createClient(invite.requestHandler);
  assert.equal((await c2.call('POST', '/api/account/register', { username: 'erin', password: 'longenough' })).json().code, 'INVALID_INVITE');
  assert.equal(
    (await c2.call('POST', '/api/account/register', { username: 'erin', password: 'longenough', inviteCode: 'tempo-2026' })).status,
    201
  );

  const evil = await c2.call('POST', '/api/library/clear', null, { origin: 'https://evil.example' });
  assert.equal(evil.status, 403);
  assert.equal(evil.json().code, 'BAD_ORIGIN');
  const sameOrigin = await c2.call('POST', '/api/library/clear', null, { origin: 'http://127.0.0.1:4173' });
  assert.equal(sameOrigin.status, 200);
});

test('Multi-user: first account adopts an existing single-user database', async (t) => {
  const dataDir = freshDir();
  const legacy = createDatabase(join(dataDir, 'spotilist.db'));
  legacy.upsertLibrary({ tracks: [{ id: 'legacy1', name: 'Old Song', artists: ['Someone'], bpm: 120 }], albums: [] });
  legacy.close();

  const app = createAppServer({ multiUser: true, dataDir });
  t.after(() => {
    app.server.emit('close');
    rmSync(dataDir, { recursive: true, force: true });
  });
  const first = createClient(app.requestHandler);
  await first.call('POST', '/api/account/register', { username: 'owner', password: 'longenough' });
  const lib = (await first.call('GET', '/api/library')).json();
  assert.deepEqual(lib.tracks.map((tr) => tr.id), ['legacy1']);
  assert.equal(existsSync(join(dataDir, 'spotilist.db')), false);

  const second = createClient(app.requestHandler);
  await second.call('POST', '/api/account/register', { username: 'guest', password: 'longenough' });
  assert.equal((await second.call('GET', '/api/library')).json().tracks.length, 0);
});

test('Multi-user: signed-out visitors get the login page, never the app shell', async (t) => {
  const dataDir = freshDir();
  const app = createAppServer({ multiUser: true, dataDir });
  t.after(() => {
    app.server.emit('close');
    rmSync(dataDir, { recursive: true, force: true });
  });
  const c = createClient(app.requestHandler);
  for (const path of ['/', '/index.html', '/some/spa/route']) {
    const res = await c.call('GET', path);
    assert.equal(res.status, 200);
    assert.match(res.text, /id="authForm"/, path);
    assert.doesNotMatch(res.text, /id="tab-studio"/, path);
  }
  await c.call('POST', '/api/account/register', { username: 'frank', password: 'longenough' });
  const home = await c.call('GET', '/');
  assert.match(home.text, /id="tab-studio"/);
  assert.doesNotMatch(home.text, /id="authForm"/);
  // Assets are versioned per deploy and always revalidated (no stale app.js after a deploy).
  assert.match(home.text, /src="\/app\.js\?v=[A-Za-z0-9]+"/);
  assert.match(home.text, /href="\/styles\.css\?v=[A-Za-z0-9]+"/);
  const js = await c.call('GET', '/app.js?v=abc');
  assert.equal(js.status, 200);
  assert.equal(js.headers['Cache-Control'], 'no-cache');
});

test('Feedback: users see only their own entries; admins see and update all', async (t) => {
  const dataDir = freshDir();
  const app = createAppServer({ multiUser: true, dataDir, adminUsernames: ['boss'] });
  t.after(() => {
    app.server.emit('close');
    rmSync(dataDir, { recursive: true, force: true });
  });
  const boss = createClient(app.requestHandler);
  const user = createClient(app.requestHandler);
  const other = createClient(app.requestHandler);
  await boss.call('POST', '/api/account/register', { username: 'boss', password: 'longenough' });
  await user.call('POST', '/api/account/register', { username: 'gina', password: 'longenough' });
  await other.call('POST', '/api/account/register', { username: 'hank', password: 'longenough' });

  assert.equal((await user.call('GET', '/api/account/me')).json().isAdmin, false);
  assert.equal((await boss.call('GET', '/api/account/me')).json().isAdmin, true);

  assert.equal((await user.call('POST', '/api/feedback', { kind: 'fikir', text: 'ok' })).json().code, 'TOO_SHORT');
  assert.equal((await user.call('POST', '/api/feedback', { kind: 'spam', text: 'valid text' })).json().code, 'INVALID_KIND');
  const created = await user.call('POST', '/api/feedback', { kind: 'oneri', text: 'Isınma süresi dakika olarak seçilsin' });
  assert.equal(created.status, 201);
  assert.equal(created.json().item.status, 'yeni');
  await other.call('POST', '/api/feedback', { kind: 'hata', text: 'Önizleme bazen çalmıyor' });

  const mine = (await user.call('GET', '/api/feedback')).json().items;
  assert.equal(mine.length, 1);
  assert.equal(mine[0].username, 'gina');

  assert.equal((await user.call('GET', '/api/feedback/all')).status, 403);
  assert.equal((await user.call('PATCH', `/api/feedback/${mine[0].id}`, { status: 'yapildi' })).status, 403);

  const all = (await boss.call('GET', '/api/feedback/all')).json().items;
  assert.equal(all.length, 2);
  const upd = await boss.call('PATCH', `/api/feedback/${mine[0].id}`, { status: 'planlandi', adminNote: 'Sıradaki sürümde' });
  assert.equal(upd.status, 200);
  assert.equal(upd.json().item.status, 'planlandi');
  assert.equal((await boss.call('PATCH', `/api/feedback/${mine[0].id}`, { status: 'bilinmiyor' })).status, 400);

  const after = (await user.call('GET', '/api/feedback')).json().items[0];
  assert.equal(after.status, 'planlandi');
  assert.equal(after.adminNote, 'Sıradaki sürümde');
  assert.ok(existsSync(join(dataDir, 'feedback.db')));
});

test('Single-user mode keeps the old behaviour (no login, account endpoints inert)', async (t) => {
  const dir = freshDir();
  writeFileSync(join(dir, '.keep'), '');
  const app = createAppServer({ dbPath: ':memory:' });
  t.after(() => {
    app.server.emit('close');
    rmSync(dir, { recursive: true, force: true });
  });
  const c = createClient(app.requestHandler);
  assert.equal((await c.call('GET', '/api/library')).status, 200);
  assert.deepEqual((await c.call('GET', '/api/account/me')).json(), {
    multiUser: false,
    user: null,
    registration: 'closed',
    isAdmin: true,
  });
  assert.equal((await c.call('POST', '/api/account/register', { username: 'x', password: 'y' })).status, 404);
});

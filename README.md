# SpotiList — Mood-First Spotify Playlist Studio

SpotiList builds playlists from your **Spotify Liked Tracks**, **Saved Albums** and **Top Tracks**. By default the
list follows a **feel** (mood) or a **seed song** you pick; tempo only keeps neighbouring tracks from lurching.
For running, workouts and DJ sets a **tempo-priority mode** turns BPM into a hard gate with progression curves and
Camelot key mixing.

Built with zero external npm dependencies using **Node.js 22+ (`node:sqlite`, `node:http`, `node:test`)**.

## Key Features

- **Two modes (`priority`)**:
  - `mood` (default): 6 mood profiles (*Euphoric*, *Groove*, *Focus*, *Serene & Acoustic*, *Melancholic*, *Dark & Intense*)
    plus custom Valence / Energy / Danceability / Acousticness targets; tempo is a gentle transition-smoothing term.
  - `tempo`: strict BPM gate (`±3 / ±6 / ±12`), primary tempo weight (`50%–85%`), curves (*Steady*,
    *Warm-Up → Peak → Cool-Down*, *Ramp Up*, *HIIT waves*), half/double-time and **Camelot (`1A–12B`)** key scoring.
- **"More like this song"**: pick a track from your library; it opens the list and the rest is ranked by similarity
  (feel, genre family, language, vocals, tempo). Discovery uses it as the lead ReccoBeats seed.
- **Library map**: BPM × positivity scatter in the Studio; tap a region to build a list only from it. Guessed values are
  drawn hollow.
- **Learns from "didn't fit"** (👎): one rejection demotes a track, a second removes it from future lists; rejecting
  3+ tracks of an artist softly demotes the artist. Undo from the Library tab.
- **Data quality card**: measured vs. estimated audio features, genre-less tracks and guessed languages, with filters
  and a ReccoBeats re-measure action. Each playlist shows a "data confidence" share and a per-track "why" line.
- **Honest source signals**: Spotify gives top-track *ranks*, not play counts, so ranks are stored and shown as ranks.
  Real play counts only come from a Spotify privacy-export (StreamingHistory) import.
- **Genre, language universe and vocal filters** with sonic-cohesion checks between consecutive tracks. Language comes
  from genre tags, Turkish letters/words, and otherwise the artist's majority across your library.
- **Activity scenarios (CRUD)**: mood presets (Focus, Morning, Dinner, Night Drive, Blue Evening) and tempo presets
  (Run, HIIT, DJ Set); custom scenarios can be saved and deleted.
- **Out-of-library discovery (`0%–50%`)** via the ReccoBeats API, filtered through the same rules.
- **30s previews** (Spotify / iTunes / Deezer, Spotify Embed fallback); crossfade testing in tempo mode.
- **Live Spotify OAuth PKCE + data export importer**: `/v1/me/tracks`, `/v1/me/albums`, `/v1/me/top/tracks`,
  `/v1/me/player/recently-played`, `POST /v1/me/playlists`, or Spotify Privacy Export JSON / Exportify CSV.

## Quick Start

```bash
npm start
# Open http://127.0.0.1:4173
```

### Connecting Live Spotify (OAuth PKCE)
1. Create an app in the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard).
2. Add Redirect URI: `http://127.0.0.1:4173/api/auth/spotify/callback`
3. Open **Spotify & Yükle** in SpotiList, paste your **Client ID**, sign in, and click **Kütüphaneyi Senkronize Et**.

## Deploy (Docker / Coolify)

```bash
docker build -t spotilist .
docker run -p 4173:4173 -v spotilist-data:/app/data \
  -e PUBLIC_URL=https://spotilist.example.com spotilist
```

- **Accounts:** by default (`MULTI_USER=true`) visitors sign up with a username and
  password. Each account gets its own SQLite file (`DATA_DIR/users/<id>.db`), so users
  never see each other's library, playlists or Spotify tokens. Passwords are hashed with
  scrypt; sessions are HttpOnly, SameSite=Lax cookies (30 days). Sign-up policy:
  `REGISTRATION=open|invite|closed` (+ `INVITE_CODE`).
- `PUBLIC_URL` builds the Spotify redirect URI behind a reverse proxy; add
  `${PUBLIC_URL}/api/auth/spotify/callback` to the Spotify app's Redirect URIs.
  Spotify apps in Development Mode only accept users added in the Spotify dashboard.
- Mount `/app/data` as a persistent volume.
- Health check: `GET /api/health`. See `.env.example` for all variables.
- Signed-out visitors only receive `login.html`; the app shell is served to signed-in sessions.
- **Öneriler ve fikirler:** users submit suggestions / ideas / bug reports (stored in
  `DATA_DIR/feedback.db`) and see their own entries with status. Usernames listed in
  `ADMIN_USERNAMES` see all entries and can set status + a note back to the user.
- `MULTI_USER=false` restores the original single-user mode (no login).

## Tests

```bash
npm test
```

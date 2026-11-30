// Login / sign-up page (multi-user mode). The app shell (index.html) is only
// served to signed-in sessions, so after success we simply reload "/".
(function () {
  const $ = (id) => document.getElementById(id);
  let mode = 'login';
  let registration = 'open';

  function setMode(next) {
    mode = next;
    const isRegister = mode === 'register';
    document.querySelectorAll('.auth-tab').forEach((b) => b.classList.toggle('active', b.dataset.authMode === mode));
    $('authTitle').textContent = isRegister ? 'Hesap oluştur' : 'Giriş yap';
    $('authSubmit').textContent = isRegister ? 'Kayıt ol' : 'Giriş yap';
    $('authHint').classList.toggle('hidden', !isRegister);
    $('authInviteField').classList.toggle('hidden', !(isRegister && registration === 'invite'));
    $('authPassword').setAttribute('autocomplete', isRegister ? 'new-password' : 'current-password');
    $('authError').classList.add('hidden');
  }

  function goToApp() {
    // Keep ?spotifyError= etc. so the app can show it after sign-in.
    window.location.replace('/' + window.location.search);
  }

  document.querySelectorAll('.auth-tab').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.authMode)));

  $('authForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const submit = $('authSubmit');
    submit.disabled = true;
    $('authError').classList.add('hidden');
    try {
      const res = await fetch(mode === 'register' ? '/api/account/register' : '/api/account/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: $('authUsername').value.trim(),
          password: $('authPassword').value,
          inviteCode: $('authInvite').value.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `İstek başarısız (${res.status})`);
      goToApp();
    } catch (err) {
      $('authError').textContent = err.message;
      $('authError').classList.remove('hidden');
      submit.disabled = false;
    }
  });

  fetch('/api/account/me')
    .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
    .then(({ ok, d }) => {
      if (ok && (d.user || d.multiUser === false)) return goToApp();
      registration = d.registration || 'open';
      document.querySelector('.auth-tab[data-auth-mode="register"]').classList.toggle('hidden', registration === 'closed');
      const params = new URLSearchParams(window.location.search);
      if (params.get('spotifyError') === 'login_required') {
        $('authError').textContent = 'Spotify bağlantısı için önce giriş yap.';
        $('authError').classList.remove('hidden');
      }
      setMode('login');
      $('authUsername').focus();
    })
    .catch(() => {});
})();

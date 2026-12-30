/**
 * ArenRed Web Vault — Client-Side Session Gate
 *
 * NOTE: Because GitHub Pages serves static files only, this acts as a branded
 * convenience/UX login gate rather than server-enforced security.
 *
 * To change your login hash (SHA-256 of "username:password", lowercased user):
 *   python3 -c "import hashlib; print(hashlib.sha256('myuser:MyPass'.encode()).hexdigest())"
 */
(() => {
  const SESSION_KEY = 'arenred_vault_session_v1';
  const REMEMBER_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
  // Default: arenredd / Vault@2026
  const ALLOWED_HASHES = new Set([
    '99ce71e041bed36125f340d68d12c485e13bc29195443120afc301b311bd3453',
  ]);

  async function sha256Hex(text) {
    const data = new TextEncoder().encode(text);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  function readSession() {
    try {
      const rawSession = sessionStorage.getItem(SESSION_KEY);
      if (rawSession) {
        const parsed = JSON.parse(rawSession);
        if (parsed && parsed.ok && parsed.exp > Date.now()) return parsed;
        sessionStorage.removeItem(SESSION_KEY);
      }
      const rawLocal = localStorage.getItem(SESSION_KEY);
      if (rawLocal) {
        const parsed = JSON.parse(rawLocal);
        if (parsed && parsed.ok && parsed.exp > Date.now()) return parsed;
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      return null;
    }
    return null;
  }

  function isAuthenticated() {
    return Boolean(readSession());
  }

  function getUser() {
    return readSession()?.user || '';
  }

  async function signIn(username, password, remember = false) {
    const user = String(username || '').trim().toLowerCase();
    const pass = String(password || '');
    if (!user || !pass) {
      return { ok: false, error: 'Please enter both username and password.' };
    }
    const digest = await sha256Hex(`${user}:${pass}`);
    if (!ALLOWED_HASHES.has(digest)) {
      return { ok: false, error: 'Invalid credentials. Please try again.' };
    }
    const payload = JSON.stringify({
      ok: true,
      user,
      iat: Date.now(),
      exp: Date.now() + (remember ? REMEMBER_TTL_MS : 6 * 60 * 60 * 1000),
    });
    if (remember) {
      localStorage.setItem(SESSION_KEY, payload);
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, payload);
      localStorage.removeItem(SESSION_KEY);
    }
    return { ok: true, user };
  }

  function signOut(redirect = true) {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    if (redirect) {
      window.location.replace('./login.html');
    }
  }

  function requireAuth() {
    if (!isAuthenticated()) {
      const next = encodeURIComponent(window.location.pathname + window.location.search + window.location.hash);
      window.location.replace(`./login.html?next=${next}`);
      return false;
    }
    return true;
  }

  window.VAULT_AUTH = {
    isAuthenticated,
    getUser,
    signIn,
    signOut,
    requireAuth,
    sha256Hex,
  };
})();

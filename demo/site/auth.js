// Anmeldung fürs Backoffice und die Verwaltung: Zugangscode der Demo oder persönliches Login (Supabase Auth).
// Die Sitzung liegt nur in diesem Browser-Tab und endet mit ihm.
window.Auth = (() => {
  const KEY = "demo-auth";
  let session = null;
  try {
    session = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    const old = sessionStorage.getItem("demo-code"); // Eintrag aus der früheren Fassung übernehmen
    if (!session && old) session = { code: old };
  } catch { /* Speicher nicht verfügbar */ }

  function store() {
    try {
      sessionStorage.removeItem("demo-code");
      if (session) sessionStorage.setItem(KEY, JSON.stringify(session));
      else sessionStorage.removeItem(KEY);
    } catch { /* nichts zu tun */ }
  }

  async function token(grant, payload) {
    try {
      const response = await fetch(`${window.SUPABASE_URL}/auth/v1/token?grant_type=${grant}`, {
        method: "POST", headers: { "Content-Type": "application/json", apikey: window.SUPABASE_KEY }, body: JSON.stringify(payload),
      });
      if (!response.ok) return false;
      const data = await response.json();
      session = { access: data.access_token, refresh: data.refresh_token, until: Date.now() + (data.expires_in - 60) * 1000, email: data.user?.email ?? "" };
      store();
      return true;
    } catch {
      return false;
    }
  }

  async function headers() {
    // Abgelaufenes Login still erneuern; gelingt das nicht, gilt die Person als abgemeldet
    if (session?.access && Date.now() > session.until && !(await token("refresh_token", { refresh_token: session.refresh }))) {
      session = null;
      store();
    }
    if (session?.access) return { Authorization: `Bearer ${session.access}` };
    return session?.code ? { "x-demo-code": session.code } : {};
  }

  return {
    get active() { return Boolean(session); },
    get personal() { return Boolean(session?.access); },
    get email() { return session?.email ?? ""; },
    useCode(code) { session = { code }; store(); },
    signIn: (email, password) => token("password", { email, password }),
    signOut() { session = null; store(); },
    // Aufruf einer Funktion mit der aktuellen Anmeldung
    async call(url, action, extra = {}) {
      const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...(await headers()) }, body: JSON.stringify({ action, ...extra }) });
      return { status: response.status, data: await response.json().catch(() => ({})) };
    },
  };
})();

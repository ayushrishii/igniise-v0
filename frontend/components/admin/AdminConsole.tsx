"use client";
import { useCallback, useEffect, useState } from "react";
import { api, ApiError, type AdminUser } from "@/lib/adminApi";
import TapeManager from "./TapeManager";
import IntelManager from "./IntelManager";
import AudienceManager from "./AudienceManager";

type AuthState = "checking" | "in" | "out";

export default function AdminConsole() {
  const [auth, setAuth] = useState<AuthState>("checking");
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [tab, setTab] = useState<"tape" | "intel" | "audience">("tape");

  useEffect(() => {
    // Session is an httpOnly cookie — validate it via /auth/me.
    api
      .me()
      .then((me) => {
        setAdmin(me);
        setAuth("in");
      })
      .catch(() => setAuth("out"));
  }, []);

  const onLoggedIn = useCallback((me: AdminUser) => {
    setAdmin(me);
    setAuth("in");
  }, []);

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      /* clear client state regardless */
    }
    setAdmin(null);
    setAuth("out");
  };

  if (auth === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="font-sans text-[12px] uppercase tracking-[0.2em] text-text-faint">
          Establishing session…
        </p>
      </div>
    );
  }

  if (auth === "out") return <AdminLogin onLoggedIn={onLoggedIn} />;

  return (
    <div className="min-h-screen">
      {/* Console header */}
      <header
        className="sticky top-0 z-20 flex items-center justify-between px-6 md:px-10 h-16 border-b"
        style={{ borderColor: "var(--hairline)", background: "var(--surface-0)" }}
      >
        <div className="flex items-center gap-3">
          <span className="font-display font-bold text-[18px] tracking-tight text-text-primary">
            igniise
          </span>
          <span className="font-sans text-[10px] uppercase tracking-[0.24em] text-accent border-l pl-3" style={{ borderColor: "var(--hairline)" }}>
            Console
          </span>
        </div>
        <div className="flex items-center gap-5">
          <a
            href="/"
            target="_blank"
            data-testid="view-site-link"
            className="font-sans text-[11px] uppercase tracking-[0.14em] text-text-muted hover:text-accent transition-colors"
          >
            View site →
          </a>
          <span className="hidden sm:inline font-sans text-[11px] text-text-faint">
            {admin?.email}
          </span>
          <button
            type="button"
            data-testid="logout-btn"
            onClick={logout}
            className="font-sans text-[11px] uppercase tracking-[0.14em] text-text-muted hover:text-signal-alert transition-colors"
          >
            Sign out
          </button>
        </div>
      </header>

      {/* Tabs */}
      <nav className="flex gap-1 px-6 md:px-10 pt-6">
        {(["tape", "intel", "audience"] as const).map((t) => (
          <button
            key={t}
            type="button"
            data-testid={`tab-${t}`}
            onClick={() => setTab(t)}
            className={`px-4 py-2 font-sans text-[11px] uppercase tracking-[0.16em] transition-colors border-b-2 ${
              tab === t
                ? "text-accent border-accent"
                : "text-text-muted border-transparent hover:text-text-primary"
            }`}
          >
            {t === "tape" ? "The Tape" : t === "intel" ? "Intelligence" : "Audience"}
          </button>
        ))}
      </nav>

      <div className="px-6 md:px-10 py-8">
        {tab === "tape" ? <TapeManager /> : tab === "intel" ? <IntelManager /> : <AudienceManager />}
      </div>
    </div>
  );
}

function AdminLogin({ onLoggedIn }: { onLoggedIn: (u: AdminUser) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { user } = await api.login(email.trim(), password);
      onLoggedIn(user);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div
        className="w-full max-w-[400px] p-9 border"
        style={{ borderColor: "var(--hairline-accent)", background: "var(--surface-0)" }}
      >
        <p className="font-sans text-[10px] uppercase tracking-[0.24em] text-accent mb-2">
          igniise · Console
        </p>
        <h1 className="font-display font-semibold text-[26px] tracking-tight text-text-primary mb-8">
          Authorised access
        </h1>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-sans text-[10px] uppercase tracking-[0.16em] text-text-faint">Email</span>
            <input
              data-testid="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
              className="bg-transparent border px-3 py-2.5 font-sans text-[14px] text-text-primary outline-none focus:border-accent transition-colors"
              style={{ borderColor: "var(--hairline)" }}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-sans text-[10px] uppercase tracking-[0.16em] text-text-faint">Password</span>
            <input
              data-testid="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="bg-transparent border px-3 py-2.5 font-sans text-[14px] text-text-primary outline-none focus:border-accent transition-colors"
              style={{ borderColor: "var(--hairline)" }}
            />
          </label>
          {error && (
            <p data-testid="login-error" className="font-sans text-[12px] text-signal-alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            data-testid="login-submit"
            disabled={busy}
            className="mt-2 bg-accent text-white px-4 py-3 font-sans text-[11px] uppercase tracking-[0.18em] hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {busy ? "Verifying…" : "Enter"}
          </button>
        </form>
      </div>
    </div>
  );
}

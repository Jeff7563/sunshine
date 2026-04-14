"use client";

import { FormEvent, startTransition, useEffect, useMemo, useState } from "react";

import { ApiError, apiRequest } from "@/lib/api";
import type {
  AccountsResponse,
  AuthResponse,
  DashboardData,
  HealthResponse,
  MenusResponse,
  SessionResponse,
} from "@/lib/types";

type LoginState = {
  AccUser: string;
  AccPass: string;
};

const launchPanels = [
  {
    label: "Authentication",
    value: "JWT single-session",
  },
  {
    label: "Proxy layer",
    value: "Next.js edge-style relay",
  },
  {
    label: "Live sync",
    value: "Session, menus, accounts",
  },
];

const systemLinks = ["Operations", "Accounts", "Permissions", "Telemetry"];

function formatDate(value?: string) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatAccountName(account: AccountsResponse["accounts"][number]) {
  const fullName = `${account.acc_fname || ""} ${account.acc_lname || ""}`.trim();
  return fullName || account.acc_user;
}

async function fetchDashboard(): Promise<DashboardData> {
  const [health, session, menus, accounts] = await Promise.all([
    apiRequest<HealthResponse>("/health"),
    apiRequest<SessionResponse>("/auth/session"),
    apiRequest<MenusResponse>("/menus/me"),
    apiRequest<AccountsResponse>("/accounts"),
  ]);

  return { health, session, menus, accounts };
}

export function AppShell() {
  const [credentials, setCredentials] = useState<LoginState>({
    AccUser: "",
    AccPass: "",
  });
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    Promise.resolve().then(async () => {
      window.localStorage.removeItem("sunshine.token");
      window.localStorage.removeItem("token");
      window.localStorage.removeItem("user");

      try {
        const data = await fetchDashboard();
        if (!active) {
          return;
        }

        startTransition(() => {
          setDashboard(data);
          setError(null);
          setLoading(false);
        });
      } catch (err) {
        if (!active) {
          return;
        }

        setDashboard(null);
        setLoading(false);
        if (err instanceof ApiError && err.status === 401) {
          setError(null);
          return;
        }

        setError(err instanceof Error ? err.message : "Unable to restore session");
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const summary = useMemo(() => {
    if (!dashboard) {
      return [];
    }

    return [
      {
        label: "Backend",
        value: dashboard.health.status === "ok" ? "Online" : dashboard.health.status,
        tone: "text-(--success)",
      },
      {
        label: "Menus",
        value: `${dashboard.menus.total}`,
        tone: "text-(--accent-strong)",
      },
      {
        label: "Accounts",
        value: `${dashboard.accounts.total}`,
        tone: "text-foreground",
      },
      {
        label: "Session expires",
        value: formatDate(dashboard.session.expires_at),
        tone: "text-(--muted)",
      },
    ];
  }, [dashboard]);

  const leadAccount = dashboard?.accounts.accounts[0];

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await apiRequest<AuthResponse>("/auth/login", {
        method: "POST",
        body: credentials,
      });

      const nextDashboard = await fetchDashboard();

      startTransition(() => {
        setDashboard(nextDashboard);
        setError(null);
        setSubmitting(false);
      });
    } catch (err) {
      setSubmitting(false);
      if (err instanceof ApiError) {
        setError(err.message);
        return;
      }

      setError("Unable to sign in");
    }
  }

  async function handleRefresh() {
    setLoading(true);
    setError(null);

    try {
      const nextDashboard = await fetchDashboard();
      startTransition(() => {
        setDashboard(nextDashboard);
        setLoading(false);
      });
    } catch (err) {
      setLoading(false);
      setError(err instanceof Error ? err.message : "Unable to refresh data");
    }
  }

  async function handleLogout() {
    try {
      await apiRequest<{ message: string }>("/auth/logout", {
        method: "POST",
      });
    } catch {
      // Clear local state even if the backend token is already invalid.
    }

    setDashboard(null);
    setError(null);
    setCredentials({ AccUser: "", AccPass: "" });
  }

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden px-4 py-5 text-foreground sm:px-6 lg:px-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-8%] top-[-8%] h-72 w-72 rounded-full bg-(--accent-soft) blur-3xl" />
        <div className="absolute right-[6%] top-[10%] h-px w-56 bg-linear-to-r from-transparent via-(--accent) to-transparent opacity-70" />
        <div className="absolute left-[5%] top-[22%] h-px w-32 bg-linear-to-r from-(--accent) to-transparent opacity-70" />
        <div className="absolute bottom-[10%] right-[-8%] h-96 w-96 rounded-full bg-[rgba(255,255,255,0.06)] blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] bg-size-[72px_72px] opacity-[0.08]" />
      </div>

      <section className="relative mx-auto flex w-full max-w-375 flex-1 flex-col gap-5">
        <header className="flex flex-col gap-4 border border-(--panel-border) bg-[rgba(7,9,13,0.72)] px-5 py-4 shadow-(--shadow) backdrop-blur md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <div className="flex h-12 w-12 items-center justify-center border border-(--panel-border) bg-(--panel-strong) font-display text-xl font-semibold text-(--accent)">
              S
            </div>
            <div>
              <p className="font-display text-[11px] uppercase tracking-[0.38em] text-(--muted)">
                Sunshine Velocity Division
              </p>
              <h1 className="mt-1 font-display text-2xl font-semibold uppercase tracking-[0.08em] sm:text-3xl">
                Operations Grid
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {systemLinks.map((item) => (
              <span
                key={item}
                className="border border-(--panel-border) bg-(--panel) px-3 py-2 text-[11px] font-medium uppercase tracking-[0.26em] text-(--muted)"
              >
                {item}
              </span>
            ))}
          </div>
        </header>

        {!dashboard ? (
          <section className="grid flex-1 gap-5 xl:grid-cols-[minmax(0,1.4fr)_420px]">
            <section className="relative overflow-hidden border border-(--panel-border) bg-[linear-gradient(140deg,rgba(10,14,19,0.97),rgba(12,17,24,0.84)_44%,rgba(255,90,0,0.2)_130%)] shadow-(--shadow)">
              <div className="absolute inset-y-0 right-0 hidden w-[34%] bg-[linear-gradient(180deg,rgba(255,255,255,0.04),transparent)] xl:block" />
              <div className="absolute right-6 top-6 h-16 w-16 border-r border-t border-(--accent) opacity-70" />
              <div className="absolute bottom-6 left-6 h-16 w-16 border-b border-l border-(--accent) opacity-50" />

              <div className="relative flex h-full flex-col justify-between gap-12 px-6 py-8 sm:px-8 lg:px-10">
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="bg-(--accent) px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-black">
                      Launch mode
                    </span>
                    <span className="border border-(--panel-border) px-3 py-2 text-[11px] uppercase tracking-[0.25em] text-(--muted)">
                      Backend routed via secure cookie relay
                    </span>
                  </div>

                  <div className="max-w-4xl space-y-5">
                    <p className="font-display text-[11px] uppercase tracking-[0.4em] text-(--muted)">
                      Inspired by modern motorsport landing pages
                    </p>
                    <h2 className="font-display text-5xl font-semibold uppercase leading-[0.92] tracking-[-0.04em] sm:text-6xl xl:text-8xl">
                      Drive the
                      <span className="block text-(--accent)">operation</span>
                      from a sharper frontend.
                    </h2>
                    <p className="max-w-2xl text-sm leading-7 text-(--muted) sm:text-base">
                      Sign in once, then inspect session timing, account data, and menu permissions through a single interface shaped more like a high-performance product launch than a generic admin screen.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  {launchPanels.map((item, index) => (
                    <article
                      key={item.label}
                      className="border border-(--panel-border) bg-[rgba(255,255,255,0.03)] p-5"
                    >
                      <div className="text-[11px] uppercase tracking-[0.3em] text-(--muted)">
                        0{index + 1}
                      </div>
                      <div className="mt-6 text-xs uppercase tracking-[0.22em] text-(--muted)">
                        {item.label}
                      </div>
                      <div className="mt-2 font-display text-2xl uppercase tracking-[0.02em] text-foreground">
                        {item.value}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            <aside className="border border-(--panel-border) bg-(--panel-strong) shadow-(--shadow)">
              <div className="border-b border-(--panel-border) px-6 py-5">
                <p className="font-display text-[11px] uppercase tracking-[0.34em] text-(--muted)">
                  Secure cockpit access
                </p>
                <h3 className="mt-3 font-display text-3xl font-semibold uppercase tracking-[0.04em]">
                  Sign in
                </h3>
                <p className="mt-3 max-w-sm text-sm leading-6 text-(--muted)">
                  Credentials are posted to the backend DTO using AccUser and AccPass, then stored as a secure server-managed cookie.
                </p>
              </div>

              <form className="space-y-5 px-6 py-6" onSubmit={handleLogin}>
                <label className="block space-y-3">
                  <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-(--muted)">
                    Username
                  </span>
                  <input
                    value={credentials.AccUser}
                    onChange={(event) =>
                      setCredentials((current) => ({ ...current, AccUser: event.target.value }))
                    }
                    className="w-full border border-(--panel-border) bg-black/30 px-4 py-4 text-base text-foreground outline-none transition placeholder:text-[rgba(255,255,255,0.28)] focus:border-(--accent) focus:ring-4 focus:ring-(--accent-soft)"
                    placeholder="admin"
                    autoComplete="username"
                  />
                </label>

                <label className="block space-y-3">
                  <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-(--muted)">
                    Password
                  </span>
                  <input
                    type="password"
                    value={credentials.AccPass}
                    onChange={(event) =>
                      setCredentials((current) => ({ ...current, AccPass: event.target.value }))
                    }
                    className="w-full border border-(--panel-border) bg-black/30 px-4 py-4 text-base text-foreground outline-none transition placeholder:text-[rgba(255,255,255,0.28)] focus:border-(--accent) focus:ring-4 focus:ring-(--accent-soft)"
                    placeholder="••••••••"
                    autoComplete="current-password"
                  />
                </label>

                {error ? (
                  <div className="border border-[rgba(255,107,93,0.25)] bg-[rgba(255,107,93,0.1)] px-4 py-3 text-sm text-(--danger)">
                    {error}
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-(--accent) px-4 py-4 font-display text-sm font-semibold uppercase tracking-[0.24em] text-black transition hover:bg-(--accent-strong) hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Linking session" : "Open dashboard"}
                </button>

                <div className="grid gap-3 border-t border-(--panel-border) pt-5 text-xs uppercase tracking-[0.2em] text-(--muted)">
                  <div className="flex items-center justify-between gap-4">
                    <span>Storage</span>
                    <span className="text-foreground">httpOnly cookie</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span>Refresh</span>
                    <span className="text-foreground">Automatic restore</span>
                  </div>
                </div>
              </form>
            </aside>
          </section>
        ) : (
          <section className="grid flex-1 gap-5 xl:grid-cols-[minmax(0,1.45fr)_420px]">
            <div className="space-y-5">
              <section className="overflow-hidden border border-(--panel-border) bg-[linear-gradient(130deg,rgba(10,12,17,0.96),rgba(18,23,31,0.88)_56%,rgba(255,90,0,0.18)_140%)] shadow-(--shadow)">
                <div className="grid gap-8 px-6 py-7 lg:grid-cols-[minmax(0,1.25fr)_360px] lg:px-8">
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <p className="font-display text-[11px] uppercase tracking-[0.36em] text-(--muted)">
                        Live session overview
                      </p>
                      <h2 className="font-display text-4xl font-semibold uppercase leading-[0.94] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
                        Welcome back,
                        <span className="block text-(--accent)">{dashboard.session.account.username}</span>
                      </h2>
                      <p className="max-w-2xl text-sm leading-7 text-(--muted) sm:text-base">
                        Your frontend now behaves more like a launch-stage control surface: fast stats on top, operational detail below, and zero client-side JWT storage.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={loading}
                        className="bg-(--accent) px-4 py-3 font-display text-sm font-semibold uppercase tracking-[0.22em] text-black transition hover:bg-(--accent-strong) hover:text-white disabled:opacity-60"
                      >
                        {loading ? "Refreshing" : "Refresh telemetry"}
                      </button>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="border border-(--panel-border) bg-white/4 px-4 py-3 font-display text-sm font-semibold uppercase tracking-[0.22em] text-foreground transition hover:border-(--accent) hover:text-(--accent)"
                      >
                        End session
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3 border border-(--panel-border) bg-[rgba(255,255,255,0.03)] p-5">
                    <div className="text-[11px] uppercase tracking-[0.3em] text-(--muted)">Lead account</div>
                    <div className="font-display text-3xl uppercase tracking-[0.02em] text-foreground">
                      {leadAccount ? formatAccountName(leadAccount) : dashboard.session.account.username}
                    </div>
                    <div className="text-sm leading-6 text-(--muted)">
                      {leadAccount?.acc_duty || "Operational visibility is connected. Pull fresh account data anytime from the live backend."}
                    </div>
                    <div className="mt-2 grid gap-3 border-t border-(--panel-border) pt-4 text-sm">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-(--muted)">Issued</span>
                        <span>{formatDate(dashboard.session.issued_at)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-(--muted)">Expires</span>
                        <span>{formatDate(dashboard.session.expires_at)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {summary.map((item) => (
                  <article
                    key={item.label}
                    className="border border-(--panel-border) bg-(--panel) p-5 shadow-(--shadow)"
                  >
                    <p className="text-[11px] uppercase tracking-[0.26em] text-(--muted)">{item.label}</p>
                    <p className={`mt-4 font-display text-3xl font-semibold uppercase tracking-[0.01em] ${item.tone}`}>
                      {item.value}
                    </p>
                  </article>
                ))}
              </div>

              <div className="border border-(--panel-border) bg-(--panel) p-6 shadow-(--shadow)">
                <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.3em] text-(--muted)">Accounts</p>
                    <h2 className="font-display text-3xl font-semibold uppercase tracking-[0.03em]">
                      Race crew ledger
                    </h2>
                  </div>
                  <div className="text-sm text-(--muted)">
                    {dashboard.accounts.total} connected records
                  </div>
                </div>

                <div className="overflow-hidden border border-(--panel-border) bg-black/20">
                  <div className="grid grid-cols-[1.6fr_1.1fr_1fr_1fr] gap-3 border-b border-(--panel-border) px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-(--muted)">
                    <span>Name</span>
                    <span>Username</span>
                    <span>Status</span>
                    <span>Contact</span>
                  </div>

                  <div className="max-h-120 overflow-auto">
                    {dashboard.accounts.accounts.map((account) => (
                      <div
                        key={account.acc_id}
                        className="grid grid-cols-[1.6fr_1.1fr_1fr_1fr] gap-3 border-b border-(--panel-border) px-4 py-4 text-sm transition hover:bg-white/4 last:border-b-0"
                      >
                        <div>
                          <div className="font-medium text-foreground">
                            {formatAccountName(account)}
                          </div>
                          <div className="mt-1 text-(--muted)">{account.acc_duty || "No duty assigned"}</div>
                        </div>
                        <div className="text-(--muted)">{account.acc_user}</div>
                        <div>
                          <span className="inline-flex bg-(--accent-soft) px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-(--accent)">
                            {account.acc_status || account.on_off || "unknown"}
                          </span>
                        </div>
                        <div className="text-(--muted)">{account.email || account.acc_tel || "-"}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <aside className="space-y-5">
              <div className="border border-(--panel-border) bg-[linear-gradient(180deg,rgba(255,106,0,0.16),rgba(10,14,19,0.88)_55%)] p-6 shadow-(--shadow)">
                <div className="flex items-start justify-between gap-4 border-b border-(--panel-border) pb-5">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.3em] text-(--muted)">Active account</p>
                    <h2 className="mt-3 font-display text-3xl font-semibold uppercase tracking-[0.03em]">
                      {dashboard.session.account.username}
                    </h2>
                  </div>

                  <div className="bg-black/30 px-3 py-2 text-[11px] uppercase tracking-[0.26em] text-(--accent)">
                    Cookie secured
                  </div>
                </div>

                <div className="mt-5 grid gap-3 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-(--muted)">Issued</span>
                    <span className="font-medium">{formatDate(dashboard.session.issued_at)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-(--muted)">Expires</span>
                    <span className="font-medium">{formatDate(dashboard.session.expires_at)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-(--muted)">Visible menus</span>
                    <span className="font-medium">{dashboard.menus.total}</span>
                  </div>
                </div>
              </div>

              <div className="border border-(--panel-border) bg-(--panel) p-6 shadow-(--shadow)">
                <p className="text-[11px] uppercase tracking-[0.3em] text-(--muted)">Permissions</p>
                <h2 className="mt-2 font-display text-3xl font-semibold uppercase tracking-[0.03em]">
                  Menu access
                </h2>

                <div className="mt-5 grid gap-3">
                  {dashboard.menus.menus.length > 0 ? (
                    dashboard.menus.menus.map((menu) => (
                      <div
                        key={`${menu.user_id}-${menu.menu_code}`}
                        className="flex items-center justify-between gap-3 border border-(--panel-border) bg-black/20 px-4 py-3"
                      >
                        <div>
                          <div className="text-[11px] uppercase tracking-[0.24em] text-(--muted)">
                            {menu.menu_code}
                          </div>
                          <div className="mt-1 font-medium text-foreground">{menu.menu_name}</div>
                        </div>
                        <div className="text-[11px] uppercase tracking-[0.22em] text-(--accent)">
                          visible
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="border border-dashed border-(--panel-border) px-4 py-6 text-sm text-(--muted)">
                      No visible menus returned by the backend.
                    </div>
                  )}
                </div>
              </div>

              <div className="border border-(--panel-border) bg-(--panel) p-6 shadow-(--shadow)">
                <p className="text-[11px] uppercase tracking-[0.3em] text-(--muted)">System notes</p>
                <div className="mt-4 space-y-4 text-sm leading-6 text-(--muted)">
                  <p>
                    Login is relayed through Next.js, the JWT is stored as an httpOnly cookie, and all protected requests are injected server-side before they reach the Go backend.
                  </p>
                  <p>
                    The visual direction is intentionally more cinematic and product-driven, but the data flow remains the same: health, session, menus, and accounts.
                  </p>
                </div>
              </div>

              {error ? (
                <div className="border border-[rgba(255,107,93,0.25)] bg-[rgba(255,107,93,0.08)] px-5 py-4 text-sm text-(--danger)">
                  {error}
                </div>
              ) : null}
            </aside>
          </section>
        )}
      </section>
    </main>
  );
}
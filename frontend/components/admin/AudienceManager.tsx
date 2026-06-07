"use client";
import { useEffect, useState } from "react";
import { api, type Subscriber, type ContactMsg } from "@/lib/adminApi";

const fmtDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    : "—";

export default function AudienceManager() {
  const [view, setView] = useState<"subscribers" | "contacts">("subscribers");
  const [subs, setSubs] = useState<Subscriber[] | null>(null);
  const [contacts, setContacts] = useState<ContactMsg[] | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api.subscribers().then(setSubs).catch(() => setErr("Could not load subscribers."));
    api.contacts().then(setContacts).catch(() => setErr("Could not load the contact inbox."));
  }, []);

  const exportCsv = () => {
    if (!subs) return;
    const rows = [["email", "source", "createdAt"], ...subs.map((s) => [s.email, s.source, s.createdAt])];
    const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `igniise-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div data-testid="audience-manager" className="flex flex-col gap-6 max-w-[920px]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-1 border" style={{ borderColor: "var(--hairline)" }}>
          {(["subscribers", "contacts"] as const).map((v) => (
            <button
              key={v}
              type="button"
              data-testid={`audience-tab-${v}`}
              onClick={() => setView(v)}
              className={`px-4 py-2 font-sans text-[11px] uppercase tracking-[0.14em] transition-colors ${
                view === v ? "bg-accent text-white" : "text-text-muted hover:text-accent"
              }`}
            >
              {v === "subscribers" ? `Subscribers · ${subs?.length ?? "—"}` : `Inbox · ${contacts?.length ?? "—"}`}
            </button>
          ))}
        </div>
        {view === "subscribers" && (
          <button
            type="button"
            data-testid="export-csv-btn"
            onClick={exportCsv}
            disabled={!subs || subs.length === 0}
            className="px-3 py-2 border font-sans text-[10px] uppercase tracking-[0.12em] text-text-muted hover:border-accent hover:text-accent transition-colors disabled:opacity-50"
            style={{ borderColor: "var(--hairline)" }}
          >
            Export CSV
          </button>
        )}
      </div>

      {err && <p className="font-sans text-[12px] text-signal-alert">{err}</p>}

      {view === "subscribers" ? (
        <div className="border" style={{ borderColor: "var(--hairline)" }}>
          <div className="grid grid-cols-[1fr_140px_120px] px-4 py-3 border-b font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint" style={{ borderColor: "var(--hairline)" }}>
            <span>Email</span>
            <span>Source</span>
            <span className="text-right">Joined</span>
          </div>
          {subs === null ? (
            <p className="px-4 py-6 font-sans text-[13px] text-text-faint">Loading…</p>
          ) : subs.length === 0 ? (
            <p className="px-4 py-6 font-sans text-[13px] text-text-faint">No subscribers yet.</p>
          ) : (
            subs.map((s) => (
              <div
                key={`${s.email}-${s.createdAt ?? ""}`}
                data-testid="subscriber-row"
                className="grid grid-cols-[1fr_140px_120px] px-4 py-3 border-b last:border-b-0 items-center"
                style={{ borderColor: "var(--hairline)" }}
              >
                <span className="font-sans text-[13px] text-text-primary truncate">{s.email}</span>
                <span className="font-sans text-[11px] text-text-muted truncate">{s.source}</span>
                <span className="font-sans text-[11px] text-text-faint text-right tabular">{fmtDate(s.createdAt)}</span>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {contacts === null ? (
            <p className="font-sans text-[13px] text-text-faint">Loading…</p>
          ) : contacts.length === 0 ? (
            <p className="font-sans text-[13px] text-text-faint">The inbox is empty.</p>
          ) : (
            contacts.map((c) => (
              <div
                key={`${c.email}-${c.createdAt ?? ""}`}
                data-testid="contact-row"
                className="border p-5 flex flex-col gap-3"
                style={{ borderColor: "var(--hairline)", background: "var(--surface-0)" }}
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-baseline gap-3">
                    <span className="font-display font-semibold text-[15px] text-text-primary">{c.name}</span>
                    {c.organisation && (
                      <span className="font-sans text-[11px] uppercase tracking-[0.1em] text-accent">{c.organisation}</span>
                    )}
                  </div>
                  <span className="font-sans text-[11px] text-text-faint tabular">{fmtDate(c.createdAt)}</span>
                </div>
                <a href={`mailto:${c.email}`} className="font-sans text-[12px] text-text-muted hover:text-accent transition-colors w-fit">
                  {c.email}
                </a>
                <p className="font-serif text-[14px] leading-[1.7] text-text-secondary whitespace-pre-wrap">{c.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

"use client";
import { useCallback, useEffect, useState } from "react";
import { api, ApiError, type Instrument } from "@/lib/adminApi";

const GROUPS = ["Indices", "Currencies", "Commodities", "Rates", "Digital"];
const FORMATS = ["index", "fx", "commodity", "rate", "crypto"];

const emptyForm: Partial<Instrument> = {
  symbol: "",
  label: "",
  group: "Indices",
  desc: "",
  fmt: "index",
  baseline: 100,
  enabled: true,
};

export default function TapeManager() {
  const [items, setItems] = useState<Instrument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Partial<Instrument> | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await api.instruments());
      setError("");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleEnabled = async (it: Instrument) => {
    await api.updateInstrument(it.id, { ...it, enabled: !it.enabled });
    load();
  };

  const move = async (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    const a = next[i];
    const b = next[j];
    if (!a || !b) return;
    next[i] = b;
    next[j] = a;
    setItems(next);
    await api.reorderInstruments(next.map((x) => x.id));
  };

  const remove = async (it: Instrument) => {
    if (!window.confirm(`Remove ${it.label} from the tape?`)) return;
    await api.deleteInstrument(it.id);
    load();
  };

  if (loading) return <p className="font-sans text-[12px] text-text-faint">Loading the tape…</p>;

  return (
    <div data-testid="tape-manager" className="max-w-[920px]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display font-semibold text-[22px] tracking-tight text-text-primary">
            The Tape
          </h2>
          <p className="font-sans text-[12px] text-text-muted mt-1">
            {items.length} instruments · enabled rows appear in the live Reading Room.
          </p>
        </div>
        <button
          type="button"
          data-testid="add-instrument-btn"
          onClick={() => setEditing({ ...emptyForm })}
          className="bg-accent text-white px-4 py-2.5 font-sans text-[11px] uppercase tracking-[0.14em] hover:opacity-90 transition-opacity"
        >
          + Add instrument
        </button>
      </div>

      {error && <p className="font-sans text-[12px] text-signal-alert mb-4">{error}</p>}

      <div className="border" style={{ borderColor: "var(--hairline)" }}>
        <div
          className="grid grid-cols-[40px_1.4fr_1.2fr_1fr_0.8fr_auto] gap-3 px-4 py-2.5 border-b font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint"
          style={{ borderColor: "var(--hairline)", background: "var(--surface-1)" }}
        >
          <span>#</span><span>Symbol / Label</span><span>Group</span><span>Format</span><span>Live</span><span className="text-right">Actions</span>
        </div>
        {items.map((it, i) => (
          <div
            key={it.id}
            data-testid={`instrument-row-${it.symbol}`}
            className="grid grid-cols-[40px_1.4fr_1.2fr_1fr_0.8fr_auto] gap-3 px-4 py-3 border-b items-center"
            style={{ borderColor: "var(--hairline)", opacity: it.enabled ? 1 : 0.55 }}
          >
            <div className="flex flex-col">
              <button type="button" onClick={() => move(i, -1)} aria-label="Move up" className="text-text-faint hover:text-accent leading-none text-[11px]">▲</button>
              <button type="button" onClick={() => move(i, 1)} aria-label="Move down" className="text-text-faint hover:text-accent leading-none text-[11px]">▼</button>
            </div>
            <div className="min-w-0">
              <p className="font-sans text-[13px] text-text-primary truncate">{it.label}</p>
              <p className="font-sans text-[11px] tabular text-text-faint truncate">{it.symbol}</p>
            </div>
            <span className="font-sans text-[12px] text-text-muted">{it.group}</span>
            <span className="font-sans text-[12px] text-text-muted">{it.fmt}</span>
            <button
              type="button"
              data-testid={`toggle-${it.symbol}`}
              onClick={() => toggleEnabled(it)}
              className="justify-self-start font-sans text-[10px] uppercase tracking-[0.12em] px-2 py-1 border transition-colors"
              style={{
                borderColor: it.enabled ? "var(--signal-positive)" : "var(--hairline)",
                color: it.enabled ? "var(--signal-positive)" : "var(--text-faint)",
              }}
            >
              {it.enabled ? "On" : "Off"}
            </button>
            <div className="flex items-center gap-3 justify-end">
              <button type="button" data-testid={`edit-${it.symbol}`} onClick={() => setEditing(it)} className="font-sans text-[11px] uppercase tracking-[0.12em] text-text-muted hover:text-accent">Edit</button>
              <button type="button" data-testid={`delete-${it.symbol}`} onClick={() => remove(it)} className="font-sans text-[11px] uppercase tracking-[0.12em] text-text-muted hover:text-signal-alert">Delete</button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <InstrumentForm
          initial={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}

function InstrumentForm({
  initial,
  onClose,
  onSaved,
}: {
  initial: Partial<Instrument>;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<Partial<Instrument>>(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isEdit = Boolean(initial.id);

  const set = (k: keyof Instrument, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const body = {
      symbol: form.symbol, label: form.label, group: form.group, desc: form.desc,
      fmt: form.fmt, baseline: Number(form.baseline) || 0, enabled: form.enabled ?? true,
    };
    try {
      if (isEdit && initial.id) await api.updateInstrument(initial.id, body);
      else await api.createInstrument(body);
      onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Save failed");
      setBusy(false);
    }
  };

  const inputCls =
    "bg-transparent border px-3 py-2 font-sans text-[13px] text-text-primary outline-none focus:border-accent transition-colors";

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-6" style={{ background: "rgba(0,0,0,0.45)" }} onClick={onClose}>
      <form
        data-testid="instrument-form"
        onClick={(e) => e.stopPropagation()}
        onSubmit={save}
        className="w-full max-w-[460px] p-8 border flex flex-col gap-4"
        style={{ borderColor: "var(--hairline-accent)", background: "var(--surface-0)" }}
      >
        <h3 className="font-display font-semibold text-[20px] tracking-tight text-text-primary">
          {isEdit ? "Edit instrument" : "Add instrument"}
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint">Yahoo symbol</span>
            <input data-testid="form-symbol" className={inputCls} style={{ borderColor: "var(--hairline)" }} value={form.symbol ?? ""} onChange={(e) => set("symbol", e.target.value)} placeholder="^GSPC" required />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint">Label</span>
            <input data-testid="form-label" className={inputCls} style={{ borderColor: "var(--hairline)" }} value={form.label ?? ""} onChange={(e) => set("label", e.target.value)} placeholder="S&P 500" required />
          </label>
        </div>
        <label className="flex flex-col gap-1">
          <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint">Descriptor</span>
          <input className={inputCls} style={{ borderColor: "var(--hairline)" }} value={form.desc ?? ""} onChange={(e) => set("desc", e.target.value)} placeholder="US large-cap" />
        </label>
        <div className="grid grid-cols-3 gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint">Group</span>
            <select className={inputCls} style={{ borderColor: "var(--hairline)" }} value={form.group} onChange={(e) => set("group", e.target.value)}>
              {GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint">Format</span>
            <select className={inputCls} style={{ borderColor: "var(--hairline)" }} value={form.fmt} onChange={(e) => set("fmt", e.target.value)}>
              {FORMATS.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint">Baseline</span>
            <input className={inputCls} style={{ borderColor: "var(--hairline)" }} type="number" step="any" value={form.baseline ?? 0} onChange={(e) => set("baseline", e.target.value)} />
          </label>
        </div>
        {error && <p className="font-sans text-[12px] text-signal-alert">{error}</p>}
        <div className="flex items-center justify-end gap-4 mt-2">
          <button type="button" onClick={onClose} className="font-sans text-[11px] uppercase tracking-[0.14em] text-text-muted hover:text-text-primary">Cancel</button>
          <button type="submit" data-testid="save-instrument-btn" disabled={busy} className="bg-accent text-white px-5 py-2.5 font-sans text-[11px] uppercase tracking-[0.16em] hover:opacity-90 disabled:opacity-50">
            {busy ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}

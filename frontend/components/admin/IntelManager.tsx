"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, ApiError, type IntelItem } from "@/lib/adminApi";
import MarkdownContent from "@/components/MarkdownContent";

const TYPES = [
  { v: "architecture-read", l: "Architecture Read" },
  { v: "signal-brief", l: "Signal Brief" },
  { v: "structural-alert", l: "Structural Alert" },
];

type BlockKind = "kpi" | "chart" | "callout" | "table";

const BLOCK_BUTTONS: { kind: BlockKind; label: string }[] = [
  { kind: "kpi", label: "KPI row" },
  { kind: "chart", label: "Chart" },
  { kind: "callout", label: "Callout" },
  { kind: "table", label: "Table" },
];

// Ready-to-render fenced templates (match the public MarkdownContent parser exactly).
const BLOCK_TEMPLATES: Record<BlockKind, string> = {
  kpi: '\n\n```kpi\n{"items":[{"label":"Brent Crude","value":"$99.0","delta":"+3.2%","trend":"up","note":"USD / bbl"},{"label":"VIX","value":"31.2","delta":"+8.4%","trend":"up","note":"Volatility"},{"label":"USD / CHF","value":"0.781","delta":"-0.4%","trend":"down","note":"Swiss franc"}]}\n```\n\n',
  chart: '\n\n```chart\n{"symbol":"BZ=F","range":"6mo","interval":"1d","title":"Brent Crude — six-month structure","kind":"area","caption":"Live · Brent front-month over six months"}\n```\n\n',
  callout: '\n\n```callout\n{"tone":"alert","title":"Stress-test scenario","body":"One decisive sentence that earns its place."}\n```\n\n',
  table: '\n\n```table\n{"caption":"Cross-asset stress map","columns":[{"key":"asset","label":"Asset","align":"left","format":"text"},{"key":"move","label":"6M move","align":"right","format":"pct","heat":true},{"key":"sens","label":"Route sensitivity","align":"right","format":"number","bar":true}],"rows":[{"asset":"Brent Crude","move":18.4,"sens":9.2},{"asset":"Gold","move":11.1,"sens":3.1},{"asset":"S&P 500","move":4.7,"sens":7.1}]}\n```\n\n',
};

interface BlockCheck {
  kind: string;
  index: number;
  valid: boolean;
  error?: string;
}

// Parse fenced kpi/chart/callout/table blocks out of the body and validate their JSON.
function validateBlocks(body: string): BlockCheck[] {
  const re = /```(kpi|chart|callout|table)\n([\s\S]*?)```/g;
  const out: BlockCheck[] = [];
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(body)) !== null) {
    const kind = m[1]!;
    const raw = (m[2] ?? "").trim();
    try {
      JSON.parse(raw);
      out.push({ kind, index: i, valid: true });
    } catch (e) {
      out.push({ kind, index: i, valid: false, error: e instanceof Error ? e.message : "Invalid JSON" });
    }
    i += 1;
  }
  return out;
}

const empty: Partial<IntelItem> = {
  type: "architecture-read",
  title: "",
  excerpt: "",
  body: "",
  readTime: 5,
  status: "draft",
};

export default function IntelManager() {
  const [items, setItems] = useState<IntelItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Partial<IntelItem> | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await api.intelList());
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

  const openEdit = async (id: string) => {
    const full = await api.intelGet(id);
    setEditing(full);
  };

  const togglePublish = async (it: IntelItem) => {
    await api.intelPublish(it.id);
    load();
  };

  const remove = async (it: IntelItem) => {
    if (!window.confirm(`Delete "${it.title}"? This cannot be undone.`)) return;
    await api.intelDelete(it.id);
    load();
  };

  if (editing) {
    return (
      <IntelEditor
        initial={editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          load();
        }}
      />
    );
  }

  return (
    <div data-testid="intel-manager" className="max-w-[920px]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display font-semibold text-[22px] tracking-tight text-text-primary">Intelligence</h2>
          <p className="font-sans text-[12px] text-text-muted mt-1">
            {items.length} pieces · published pieces appear on the public feed.
          </p>
        </div>
        <button
          type="button"
          data-testid="new-intel-btn"
          onClick={() => setEditing({ ...empty })}
          className="bg-accent text-white px-4 py-2.5 font-sans text-[11px] uppercase tracking-[0.14em] hover:opacity-90 transition-opacity"
        >
          + New piece
        </button>
      </div>

      {error && <p className="font-sans text-[12px] text-signal-alert mb-4">{error}</p>}
      {loading ? (
        <p className="font-sans text-[12px] text-text-faint">Loading…</p>
      ) : (
        <div className="border" style={{ borderColor: "var(--hairline)" }}>
          {items.map((it) => (
            <div
              key={it.id}
              data-testid={`intel-row-${it.slug}`}
              className="flex items-center gap-4 px-4 py-3.5 border-b"
              style={{ borderColor: "var(--hairline)" }}
            >
              <div className="min-w-0 flex-1">
                <p className="font-sans text-[14px] text-text-primary truncate">{it.title}</p>
                <p className="font-sans text-[11px] uppercase tracking-[0.12em] text-text-faint mt-0.5">
                  {TYPES.find((t) => t.v === it.type)?.l ?? it.type} · {it.readTime} min
                </p>
              </div>
              <span
                className="font-sans text-[10px] uppercase tracking-[0.12em] px-2 py-1 border shrink-0"
                style={{
                  borderColor: it.status === "published" ? "var(--signal-positive)" : "var(--hairline)",
                  color: it.status === "published" ? "var(--signal-positive)" : "var(--text-faint)",
                }}
              >
                {it.status}
              </span>
              <div className="flex items-center gap-3 shrink-0">
                {it.status === "published" && (
                  <a href={`/intelligence/${it.slug}`} target="_blank" className="font-sans text-[11px] uppercase tracking-[0.12em] text-text-muted hover:text-accent">View</a>
                )}
                <button type="button" data-testid={`edit-intel-${it.slug}`} onClick={() => openEdit(it.id)} className="font-sans text-[11px] uppercase tracking-[0.12em] text-text-muted hover:text-accent">Edit</button>
                <button type="button" data-testid={`publish-intel-${it.slug}`} onClick={() => togglePublish(it)} className="font-sans text-[11px] uppercase tracking-[0.12em] text-text-muted hover:text-accent">
                  {it.status === "published" ? "Unpublish" : "Publish"}
                </button>
                <button type="button" onClick={() => remove(it)} className="font-sans text-[11px] uppercase tracking-[0.12em] text-text-muted hover:text-signal-alert">Delete</button>
              </div>
            </div>
          ))}
          {items.length === 0 && <p className="px-4 py-6 font-sans text-[13px] text-text-faint">No pieces yet.</p>}
        </div>
      )}
    </div>
  );
}

function IntelEditor({
  initial,
  onClose,
  onSaved,
}: {
  initial: Partial<IntelItem>;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<Partial<IntelItem>>(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [brief, setBrief] = useState("");
  const [drafting, setDrafting] = useState(false);
  const [mode, setMode] = useState<"write" | "preview">("write");
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const isEdit = Boolean(initial.id);

  const set = (k: keyof IntelItem, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  const blockReport = useMemo(() => validateBlocks(form.body ?? ""), [form.body]);
  const hasInvalidBlock = blockReport.some((b) => !b.valid);

  const insertBlock = (kind: BlockKind) => {
    const snippet = BLOCK_TEMPLATES[kind];
    const current = form.body ?? "";
    const el = bodyRef.current;
    const start = el?.selectionStart ?? current.length;
    const end = el?.selectionEnd ?? current.length;
    const next = current.slice(0, start) + snippet + current.slice(end);
    set("body", next);
    setMode("write");
    requestAnimationFrame(() => {
      const node = bodyRef.current;
      if (!node) return;
      node.focus();
      const caret = start + snippet.length;
      node.setSelectionRange(caret, caret);
    });
  };

  const generate = async () => {
    if (!brief.trim()) return;
    setDrafting(true);
    setError("");
    try {
      const d = await api.intelDraft({ brief: brief.trim(), type: form.type ?? "architecture-read", title: form.title || undefined });
      setForm((f) => ({ ...f, title: d.title, excerpt: d.excerpt, body: d.body, readTime: d.readTime }));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Draft failed");
    } finally {
      setDrafting(false);
    }
  };

  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const onPickImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadErr("");
    setUploading(true);
    try {
      const { url } = await api.uploadImage(file);
      set("image", { src: url, alt: form.image?.alt ?? "" });
    } catch (err) {
      setUploadErr(err instanceof ApiError ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const img = form.image?.src ? { src: form.image.src, alt: form.image.alt ?? "" } : null;
    const body = {
      type: form.type, title: form.title, excerpt: form.excerpt, body: form.body,
      readTime: Number(form.readTime) || 4, image: img, status: form.status ?? "draft",
      slug: form.slug,
    };
    try {
      if (isEdit && initial.id) await api.intelUpdate(initial.id, body);
      else await api.intelCreate(body);
      onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Save failed");
      setBusy(false);
    }
  };

  const inputCls =
    "w-full bg-transparent border px-3 py-2 font-sans text-[14px] text-text-primary outline-none focus:border-accent transition-colors";

  return (
    <form data-testid="intel-editor" onSubmit={save} className="max-w-[920px] flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-semibold text-[22px] tracking-tight text-text-primary">
          {isEdit ? "Edit piece" : "New piece"}
        </h2>
        <button type="button" onClick={onClose} className="font-sans text-[11px] uppercase tracking-[0.14em] text-text-muted hover:text-text-primary">← Back</button>
      </div>

      {/* AI assist */}
      <div className="p-5 border" style={{ borderColor: "var(--hairline-accent)", background: "var(--surface-0)" }}>
        <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-accent mb-3">AI drafting · Claude</p>
        <textarea
          data-testid="ai-brief"
          value={brief}
          onChange={(e) => setBrief(e.target.value)}
          placeholder="Brief the house: e.g. 'The structural risk in private credit as rates normalise'"
          rows={2}
          className={inputCls}
          style={{ borderColor: "var(--hairline)" }}
        />
        <div className="flex items-center justify-between mt-3">
          <span className="font-sans text-[11px] text-text-faint">Generates title, excerpt and a full markdown body in the igniise voice.</span>
          <button type="button" data-testid="generate-draft-btn" onClick={generate} disabled={drafting || !brief.trim()} className="bg-accent text-white px-4 py-2 font-sans text-[11px] uppercase tracking-[0.14em] hover:opacity-90 disabled:opacity-50">
            {drafting ? "Drafting…" : "Generate draft"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint">Type</span>
          <select data-testid="intel-type" className={inputCls} style={{ borderColor: "var(--hairline)" }} value={form.type} onChange={(e) => set("type", e.target.value)}>
            {TYPES.map((t) => <option key={t.v} value={t.v}>{t.l}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint">Read time (min)</span>
          <input type="number" min={1} className={inputCls} style={{ borderColor: "var(--hairline)" }} value={form.readTime ?? 5} onChange={(e) => set("readTime", e.target.value)} />
        </label>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint">Title</span>
        <input data-testid="intel-title" className={inputCls} style={{ borderColor: "var(--hairline)" }} value={form.title ?? ""} onChange={(e) => set("title", e.target.value)} required />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint">Excerpt</span>
        <textarea className={inputCls} style={{ borderColor: "var(--hairline)" }} rows={2} value={form.excerpt ?? ""} onChange={(e) => set("excerpt", e.target.value)} />
      </label>

      {/* Cover image — upload to object storage or paste a URL */}
      <div className="flex flex-col gap-2.5 border p-4" style={{ borderColor: "var(--hairline)" }}>
        <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint">Cover image (optional)</span>
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            data-testid="intel-image-file"
            onChange={onPickImage}
            className="hidden"
          />
          <button
            type="button"
            data-testid="intel-image-upload-btn"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="px-3 py-2 border font-sans text-[10px] uppercase tracking-[0.12em] text-text-muted hover:border-accent hover:text-accent transition-colors disabled:opacity-50"
            style={{ borderColor: "var(--hairline)" }}
          >
            {uploading ? "Uploading…" : "Upload image"}
          </button>
          <input
            data-testid="intel-image-url"
            className={`${inputCls} flex-1 min-w-[180px]`}
            style={{ borderColor: "var(--hairline)" }}
            value={form.image?.src ?? ""}
            onChange={(e) => set("image", { src: e.target.value, alt: form.image?.alt ?? "" })}
            placeholder="…or paste a URL (/intelligence/x.jpg)"
          />
        </div>
        {uploadErr && (
          <span data-testid="intel-image-error" className="font-sans text-[11px] text-signal-alert">{uploadErr}</span>
        )}
        <input
          data-testid="intel-image-alt"
          className={inputCls}
          style={{ borderColor: "var(--hairline)" }}
          value={form.image?.alt ?? ""}
          onChange={(e) => set("image", { src: form.image?.src ?? "", alt: e.target.value })}
          placeholder="Alt text (describe the image for accessibility)"
        />
        {form.image?.src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            data-testid="intel-image-preview"
            src={form.image.src}
            alt={form.image?.alt ?? "preview"}
            className="mt-1 h-28 w-auto object-cover border"
            style={{ borderColor: "var(--hairline)" }}
          />
        ) : null}
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint">Slug (optional)</span>
        <input className={inputCls} style={{ borderColor: "var(--hairline)" }} value={form.slug ?? ""} onChange={(e) => set("slug", e.target.value)} placeholder="auto from title" />
      </label>

      {/* Body · Markdown — insert-block toolbar + live preview */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint">Body · Markdown</span>
          <div className="flex items-center border" style={{ borderColor: "var(--hairline)" }}>
            <button
              type="button"
              data-testid="body-mode-write"
              onClick={() => setMode("write")}
              className={`px-3 py-1.5 font-sans text-[10px] uppercase tracking-[0.12em] transition-colors ${mode === "write" ? "bg-accent text-white" : "text-text-muted hover:text-accent"}`}
            >
              Write
            </button>
            <button
              type="button"
              data-testid="body-mode-preview"
              onClick={() => setMode("preview")}
              className={`px-3 py-1.5 font-sans text-[10px] uppercase tracking-[0.12em] transition-colors ${mode === "preview" ? "bg-accent text-white" : "text-text-muted hover:text-accent"}`}
            >
              Preview
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-sans text-[10px] uppercase tracking-[0.12em] text-text-faint mr-1">Insert block</span>
          {BLOCK_BUTTONS.map((b) => (
            <button
              key={b.kind}
              type="button"
              data-testid={`insert-${b.kind}-btn`}
              onClick={() => insertBlock(b.kind)}
              className="px-3 py-1.5 border font-sans text-[10px] uppercase tracking-[0.12em] text-text-muted hover:border-accent hover:text-accent transition-colors"
              style={{ borderColor: "var(--hairline)" }}
            >
              + {b.label}
            </button>
          ))}
        </div>

        {/* Inline JSON validation — one badge per embedded block */}
        {blockReport.length > 0 && (
          <div data-testid="block-validation" className="flex flex-wrap items-center gap-2">
            <span className="font-sans text-[10px] uppercase tracking-[0.12em] text-text-faint mr-1">Blocks</span>
            {blockReport.map((b) => (
              <span
                key={`${b.kind}-${b.index}`}
                data-testid={`block-badge-${b.index}`}
                title={b.error ?? "Valid JSON"}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 border font-sans text-[10px] uppercase tracking-[0.1em]"
                style={{
                  borderColor: b.valid ? "var(--signal-positive)" : "var(--signal-alert)",
                  color: b.valid ? "var(--signal-positive)" : "var(--signal-alert)",
                }}
              >
                <span aria-hidden>{b.valid ? "✓" : "✗"}</span>
                {b.kind}{b.valid ? "" : " · invalid JSON"}
              </span>
            ))}
          </div>
        )}

        {mode === "write" ? (
          <textarea
            ref={bodyRef}
            data-testid="intel-body"
            className={`${inputCls} font-mono text-[13px] leading-[1.7]`}
            style={{ borderColor: "var(--hairline)" }}
            rows={18}
            value={form.body ?? ""}
            onChange={(e) => set("body", e.target.value)}
          />
        ) : (
          <div
            data-testid="intel-body-preview"
            className="border px-6 py-7 md:px-8 max-h-[640px] overflow-y-auto"
            style={{ borderColor: "var(--hairline)", background: "var(--surface-0)" }}
          >
            {form.body?.trim() ? (
              <MarkdownContent body={form.body} />
            ) : (
              <p className="font-sans text-[13px] text-text-faint">Nothing to preview yet — write or insert a block.</p>
            )}
          </div>
        )}
      </div>

      {error && <p data-testid="editor-error" className="font-sans text-[12px] text-signal-alert">{error}</p>}
      {hasInvalidBlock && (
        <p data-testid="block-warning" className="font-sans text-[12px] text-signal-alert">
          One or more embedded blocks have invalid JSON — they will render as plain code until fixed.
        </p>
      )}

      <div className="flex items-center justify-end gap-4 sticky bottom-0 py-4" style={{ background: "var(--surface-1)" }}>
        <label className="flex items-center gap-2 mr-auto">
          <span className="font-sans text-[11px] uppercase tracking-[0.14em] text-text-faint">Status</span>
          <select data-testid="intel-status" className="bg-transparent border px-3 py-2 font-sans text-[13px] text-text-primary outline-none focus:border-accent" style={{ borderColor: "var(--hairline)" }} value={form.status} onChange={(e) => set("status", e.target.value)}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>
        <button type="button" onClick={onClose} className="font-sans text-[11px] uppercase tracking-[0.14em] text-text-muted hover:text-text-primary">Cancel</button>
        <button type="submit" data-testid="save-intel-btn" disabled={busy} className="bg-accent text-white px-6 py-3 font-sans text-[11px] uppercase tracking-[0.18em] hover:opacity-90 disabled:opacity-50">
          {busy ? "Saving…" : "Save piece"}
        </button>
      </div>
    </form>
  );
}

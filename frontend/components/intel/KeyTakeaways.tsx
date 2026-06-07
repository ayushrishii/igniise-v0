"use client";
import { useEffect, useState } from "react";

/** AI-synthesised key takeaways for the article (cached server-side per content hash). */
export default function KeyTakeaways({
  slug,
  initial,
}: {
  slug: string;
  initial?: string[] | null;
}) {
  const [items, setItems] = useState<string[] | null>(initial ?? null);
  const [loading, setLoading] = useState(!initial || initial.length === 0);

  useEffect(() => {
    if (initial && initial.length) return;
    let alive = true;
    fetch(`/api/intelligence/${slug}/takeaways`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!alive) return;
        setItems(d?.takeaways ?? []);
        setLoading(false);
      })
      .catch(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [slug, initial]);

  return (
    <div
      data-testid="key-takeaways"
      className="my-10 p-7 md:p-8 border"
      style={{ borderColor: "var(--hairline-accent)", background: "var(--surface-1)" }}
    >
      <div className="flex items-center gap-2 mb-6">
        <span className="inline-block w-[6px] h-[6px] rounded-full" style={{ background: "var(--accent)" }} />
        <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-accent">Key takeaways</p>
      </div>
      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="shimmer h-4 rounded-sm" style={{ width: `${90 - i * 12}%` }} />
          ))}
        </div>
      ) : items && items.length ? (
        <ul className="flex flex-col gap-5">
          {items.map((t, i) => (
            <li key={`${i}-${t.slice(0, 24)}`} className="flex gap-4">
              <span className="font-sans text-[12px] tabular text-accent mt-1 shrink-0">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-serif text-[clamp(15px,1.3vw,18px)] leading-[1.6] text-text-primary">
                {t}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="font-serif italic text-text-muted">Synthesis unavailable.</p>
      )}
      <p
        className="mt-7 pt-4 border-t font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint"
        style={{ borderColor: "var(--hairline)" }}
      >
        Synthesised by igniise intelligence
      </p>
    </div>
  );
}

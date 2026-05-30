const TONES: Record<string, { c: string; label: string }> = {
  alert: { c: "var(--signal-alert)", label: "Structural Alert" },
  insight: { c: "var(--accent)", label: "Insight" },
  note: { c: "var(--text-muted)", label: "Note" },
};

/** A bordered editorial callout — alert / insight / note. */
export default function Callout({
  tone = "note",
  title,
  body,
  children,
}: {
  tone?: "alert" | "insight" | "note";
  title?: string;
  body?: string;
  children?: React.ReactNode;
}) {
  const t = TONES[tone] ?? TONES.note;
  return (
    <div
      data-testid={`callout-${tone}`}
      className="my-10 border-l-2 pl-6 py-5 pr-5"
      style={{ borderColor: t!.c, background: "var(--surface-1)" }}
    >
      <span
        className="font-sans text-[10px] uppercase tracking-[0.2em]"
        style={{ color: t!.c }}
      >
        {title ?? t!.label}
      </span>
      <p className="mt-2 font-serif text-[clamp(16px,1.4vw,19px)] leading-[1.7] text-text-primary">
        {body ?? children}
      </p>
    </div>
  );
}

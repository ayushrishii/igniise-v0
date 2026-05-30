import Link from "next/link";
import GoldRule from "./GoldRule";
import SubscribeSection from "./SubscribeSection";
import MarkdownContent from "./MarkdownContent";
import { formatDate, getTypeLabel } from "@/lib/content";
import type { IntelligenceMeta } from "@/lib/types";

interface IntelligenceReaderProps {
  meta: IntelligenceMeta;
  body: string;
}

export default function IntelligenceReader({
  meta,
  body,
}: IntelligenceReaderProps) {
  return (
    <div className="pt-[72px]">
      {/* Reader header */}
      <div
        className="border-b py-16"
        style={{
          borderColor: "var(--hairline)",
          background: "var(--surface-1)",
        }}
      >
        <div style={{ paddingLeft: "clamp(48px, 8vw, 120px)", paddingRight: "clamp(48px, 8vw, 120px)" }}>
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-8">
            <Link
              href="/intelligence"
              className="font-sans text-[11px] uppercase tracking-[0.18em] text-text-muted hover:text-accent transition-colors duration-300"
            >
              ← Intelligence
            </Link>
          </nav>

          <GoldRule width={40} className="mb-6" />

          <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent mb-4">
            {getTypeLabel(meta.type)}
          </p>

          <h1 className="font-display font-bold text-[clamp(28px,4vw,48px)] leading-[1.15] tracking-tight text-text-primary mb-6">
            {meta.title}
          </h1>

          <div className="flex items-center gap-4">
            <span className="font-sans text-[12px] text-text-faint">
              {formatDate(meta.publishedAt)}
            </span>
            <span
              className="font-sans text-[12px] text-text-faint"
              aria-hidden="true"
            >
              ·
            </span>
            <span className="font-sans text-[12px] text-text-faint">
              {meta.readTime} min read
            </span>
          </div>
        </div>
      </div>

      {/* Article body */}
      <div className="py-16" style={{ paddingLeft: "clamp(48px, 8vw, 120px)", paddingRight: "clamp(48px, 8vw, 120px)" }}>
        <div className="prose-content"><MarkdownContent body={body} /></div>

        {/* Closing rule */}
        <div className="mt-16 pt-8 border-t flex flex-col gap-4" style={{ borderColor: "var(--hairline)" }}>
          <GoldRule width={32} />
          <p className="font-display font-semibold text-[13px] tracking-tight text-text-muted">
            igniise. Not imagined. Engineered.
          </p>
        </div>
      </div>

      <SubscribeSection variant="condensed" source={`reader-${meta.slug}`} />
    </div>
  );
}

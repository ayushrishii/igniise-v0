import Link from "next/link";
import { formatDate, getTypeLabel } from "@/lib/content";
import type { IntelligenceMeta } from "@/lib/types";

interface IntelligenceCardProps extends IntelligenceMeta {
  featured?: boolean;
}

export default function IntelligenceCard({
  slug,
  type,
  title,
  excerpt,
  publishedAt,
  readTime,
  featured = false,
}: IntelligenceCardProps) {
  return (
    <Link href={`/intelligence/${slug}`} className="group block">
      <article className={`py-8 ${featured ? "py-12" : ""}`}>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent">
            {getTypeLabel(type)}
          </span>
          <span
            className="font-sans text-[11px]"
            style={{ color: "var(--text-faint)" }}
          >
            {formatDate(publishedAt)}
          </span>
          <span
            className="font-sans text-[11px]"
            style={{ color: "var(--text-faint)" }}
          >
            {readTime} min read
          </span>
        </div>

        <h2
          className={`font-display font-semibold leading-[1.25] tracking-tight text-text-primary group-hover:text-accent transition-colors duration-300 mb-3 ${
            featured
              ? "text-[clamp(22px,3vw,34px)]"
              : "text-[clamp(18px,2vw,24px)]"
          }`}
        >
          {title}
        </h2>

        <p className="font-serif text-[15px] text-text-muted leading-[1.65] max-w-reader">
          {excerpt}
        </p>
      </article>
    </Link>
  );
}

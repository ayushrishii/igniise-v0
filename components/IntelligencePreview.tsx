import Link from "next/link";
import { getAllIntelligenceMeta } from "@/lib/content";
import IntelligenceCard from "./IntelligenceCard";
import SectionContainer from "./SectionContainer";
import FadeIn from "./FadeIn";

export default function IntelligencePreview() {
  const pieces = getAllIntelligenceMeta().slice(0, 3);

  return (
    <section
      className="py-24 border-t border-b"
      style={{
        borderColor: "var(--hairline)",
        background: "var(--surface-1)",
        borderLeft: "4px solid var(--accent-secondary)",
      }}
    >
      <SectionContainer>
        <FadeIn>
          <div className="flex items-end justify-between mb-10 gap-8">
            <div className="flex flex-col gap-3 max-w-[52ch]">
              <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent">
                Intelligence
              </p>
              <h2 className="font-display font-semibold text-[clamp(22px,3vw,32px)] leading-[1.2] tracking-tight text-text-primary">
                The Living Layer
              </h2>
              <p className="font-serif text-[15px] leading-[1.7] text-text-muted text-left">
                Proprietary research, not aggregation. Where a terminal’s feed
                ends — at the number — our intellectual property begins.
              </p>
            </div>
            <Link
              href="/intelligence"
              className="link-sweep relative font-sans text-[11px] uppercase tracking-[0.18em] text-text-muted hover:text-accent transition-colors duration-300 mb-1"
            >
              All intelligence →
            </Link>
          </div>
        </FadeIn>

        <div className="divide-y" style={{ borderColor: "var(--hairline)" }}>
          {pieces.map((piece, i) => (
            <FadeIn key={piece.slug} delay={i * 0.08}>
              <IntelligenceCard {...piece} featured={i === 0} />
            </FadeIn>
          ))}
        </div>
      </SectionContainer>
    </section>
  );
}

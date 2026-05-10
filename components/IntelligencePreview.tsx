import Link from "next/link";
import { getAllIntelligenceMeta } from "@/lib/content";
import IntelligenceCard from "./IntelligenceCard";
import SectionContainer from "./SectionContainer";
import GoldRule from "./GoldRule";
import FadeIn from "./FadeIn";

export default function IntelligencePreview() {
  const pieces = getAllIntelligenceMeta().slice(0, 3);

  return (
    <section className="py-24 border-t" style={{ borderColor: "var(--hairline)" }}>
      <SectionContainer maxWidth="max-w-reader-wide">
        <FadeIn>
          <div className="flex items-center justify-between mb-2">
            <div className="flex flex-col gap-4">
              <GoldRule width={40} />
              <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent">
                Intelligence
              </p>
            </div>
            <Link
              href="/intelligence"
              className="font-sans text-[11px] uppercase tracking-[0.18em] text-text-muted hover:text-accent transition-colors duration-300"
            >
              All intelligence →
            </Link>
          </div>
        </FadeIn>

        <div className="divide-y" style={{ borderColor: "var(--hairline)" }}>
          {pieces.map((piece, i) => (
            <FadeIn key={piece.slug} delay={i * 0.1}>
              <IntelligenceCard {...piece} featured={i === 0} />
            </FadeIn>
          ))}
        </div>
      </SectionContainer>
    </section>
  );
}

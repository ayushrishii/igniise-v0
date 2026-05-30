import type { Metadata } from "next";
import { getAllIntelligenceMeta } from "@/lib/content";
import IntelligenceCard from "@/components/IntelligenceCard";
import SubscribeSection from "@/components/SubscribeSection";
import SectionContainer from "@/components/SectionContainer";
import FadeIn from "@/components/FadeIn";
import Typewriter from "@/components/Typewriter";

export const metadata: Metadata = {
  title: "Intelligence — igniise",
  description:
    "Real-time economic signal, read through the architecture of capital.",
};

export const dynamic = "force-dynamic";

export default async function IntelligencePage() {
  const pieces = await getAllIntelligenceMeta();

  return (
    <div className="pt-[72px]">
      {/* Page header */}
      <SectionContainer className="pt-[100px] pb-16">
        <FadeIn>
          <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent mb-4">
            Intelligence
          </p>
          <Typewriter
            as="h1"
            text="The Living Layer"
            className="font-display font-semibold text-[clamp(32px,5vw,52px)] leading-[1.15] tracking-tight text-text-primary mb-6 block"
          />
          <p className="font-serif text-[17px] text-text-muted leading-[1.75] max-w-reader">
            Real-time economic signal, read through the architecture of capital.
          </p>
        </FadeIn>
      </SectionContainer>

      {/* Feed */}
      <SectionContainer className="pb-24">
        <div className="divide-y" style={{ borderColor: "var(--hairline)" }}>
          {pieces.map((piece, i) => (
            <FadeIn key={piece.slug} delay={i * 0.08}>
              <IntelligenceCard {...piece} />
            </FadeIn>
          ))}
        </div>
      </SectionContainer>

      <SubscribeSection variant="condensed" source="intelligence-hub" />
    </div>
  );
}

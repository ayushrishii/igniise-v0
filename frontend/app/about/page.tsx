import type { Metadata } from "next";
import Link from "next/link";
import SectionContainer from "@/components/SectionContainer";
import FadeIn from "@/components/FadeIn";
import GoldRule from "@/components/GoldRule";

export const metadata: Metadata = {
  title: "About — igniise",
  description:
    "igniise is a private intelligence house publishing reference-grade editorial and intellectual property for sovereign-scale capital.",
};

const PILLARS = [
  { k: "Coverage", d: "The sovereign cross-asset map — indices, currencies, commodities, rates and digital — read on one surface." },
  { k: "Method", d: "Structure-first. Every reading interrogates regime and architecture before it considers price." },
  { k: "Provenance", d: "Authored, not aggregated. One house, one standard, attributable to the page." },
];

export default function AboutPage() {
  return (
    <div className="pt-[72px]">
      <SectionContainer className="pt-[100px] pb-16">
        <FadeIn>
          <GoldRule width={40} className="mb-6" />
          <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent mb-4">The House</p>
          <h1 className="font-display font-semibold text-[clamp(32px,5vw,56px)] leading-[1.1] tracking-tight text-text-primary mb-8 max-w-[14ch]">
            Not managed. Engineered.
          </h1>
          <p className="font-serif text-[clamp(17px,1.5vw,21px)] leading-[1.8] text-text-secondary max-w-reader">
            igniise is a private intelligence house. We publish editorial and intellectual
            property for the principals of sovereign-scale capital — family offices, single-family
            institutions, and the advisers who serve them — at the standard of a Swiss sovereign fund.
          </p>
        </FadeIn>
      </SectionContainer>

      <SectionContainer className="pb-16">
        <FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-[0.9fr_1.1fr] gap-12">
            <h2 className="font-display font-semibold text-[clamp(22px,3vw,34px)] leading-[1.15] tracking-tight text-text-primary">
              We do not chase the print. We read the structure beneath it.
            </h2>
            <div className="flex flex-col gap-5">
              <p className="font-serif text-[clamp(16px,1.3vw,19px)] leading-[1.8] text-text-secondary">
                Most market commentary is diagnostic: it tells you the patient has a fever. It does
                not tell you which organ is failing. Our work begins where that commentary ends — in
                the architecture of capital, where regime change is decided long before it reaches
                the tape.
              </p>
              <p className="font-serif text-[clamp(16px,1.3vw,19px)] leading-[1.8] text-text-secondary">
                The institutional terminal supplies the number. igniise supplies the read: a
                reference layer that interprets what the number threatens, what it confirms, and
                which structures a principal should stress-test in response.
              </p>
            </div>
          </div>
        </FadeIn>
      </SectionContainer>

      <section className="py-16 border-t border-b" style={{ borderColor: "var(--hairline)", background: "var(--surface-1)" }}>
        <SectionContainer>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {PILLARS.map((p) => (
              <FadeIn key={p.k}>
                <div className="flex flex-col gap-3">
                  <GoldRule width={28} />
                  <h3 className="font-display font-semibold text-[clamp(18px,2vw,24px)] tracking-tight text-text-primary">{p.k}</h3>
                  <p className="font-sans text-[14px] leading-[1.75] text-text-muted">{p.d}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </SectionContainer>
      </section>

      <SectionContainer className="py-20">
        <FadeIn>
          <div className="flex flex-col items-start gap-6">
            <h2 className="font-display font-semibold text-[clamp(24px,3.5vw,38px)] tracking-tight text-text-primary max-w-[18ch]">
              Access is deliberate.
            </h2>
            <p className="font-serif text-[clamp(16px,1.3vw,19px)] leading-[1.8] text-text-muted max-w-reader">
              The intelligence is published continuously and read by a deliberately narrow audience.
              Enquiries from principals and their offices are welcome at{" "}
              <a href="mailto:intelligence@igniise.com" className="text-accent hover:text-accent-secondary transition-colors">
                intelligence@igniise.com
              </a>
              .
            </p>
            <Link
              href="/subscribe"
              className="inline-block bg-accent text-white px-7 py-3.5 font-sans text-[11px] uppercase tracking-[0.18em] hover:opacity-90 transition-opacity"
            >
              Request access
            </Link>
          </div>
        </FadeIn>
      </SectionContainer>
    </div>
  );
}

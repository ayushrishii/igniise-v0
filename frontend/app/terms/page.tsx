import type { Metadata } from "next";
import SectionContainer from "@/components/SectionContainer";
import FadeIn from "@/components/FadeIn";
import GoldRule from "@/components/GoldRule";

export const metadata: Metadata = {
  title: "Terms — igniise",
  description: "The terms under which igniise editorial and intelligence are published.",
};

const SECTIONS = [
  {
    h: "Editorial, not advice",
    p: "Everything igniise publishes — including the live Reading Room, the daily Reading, and every Intelligence piece — is editorial and educational in nature. No published material constitutes investment, legal, tax, or accounting advice, nor an offer or solicitation to buy or sell any instrument. Decisions taken in reliance on it are your own.",
  },
  {
    h: "Market data",
    p: "Market readings are sourced from third-party providers and may be delayed where exchange terms require. We present them in good faith but do not warrant their accuracy, completeness, or timeliness, and they should not be relied upon for trading.",
  },
  {
    h: "Intellectual property",
    p: "The igniise name, editorial voice, research, and the design of this site are the intellectual property of Igniise Capital Intelligence Inc. You may read and share links to published pieces; you may not republish, resell, or train models on our work without written permission.",
  },
  {
    h: "Acceptable use",
    p: "You agree not to misuse the site — including attempting to access non-public areas, scraping at scale, or interfering with its operation. The administrative console is restricted to authorised personnel.",
  },
  {
    h: "No warranty; limitation of liability",
    p: "The site and its content are provided on an \u201cas is\u201d basis without warranties of any kind. To the fullest extent permitted by law, igniise is not liable for any loss arising from use of, or reliance on, the site or its content.",
  },
  {
    h: "Changes",
    p: "We may update these terms from time to time. Continued use of the site constitutes acceptance of the current terms. Enquiries: legal@igniise.com.",
  },
];

export default function TermsPage() {
  return (
    <div className="pt-[72px]">
      <SectionContainer className="pt-[100px] pb-16">
        <FadeIn>
          <GoldRule width={40} className="mb-6" />
          <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent mb-4">Legal</p>
          <h1 className="font-display font-semibold text-[clamp(30px,4.5vw,48px)] leading-[1.12] tracking-tight text-text-primary mb-4">
            Terms
          </h1>
          <p className="font-sans text-[12px] text-text-faint">Last updated · January 2026</p>
        </FadeIn>
      </SectionContainer>

      <SectionContainer className="pb-24">
        <div className="max-w-reader flex flex-col gap-12">
          {SECTIONS.map((s, i) => (
            <FadeIn key={s.h} delay={i * 0.04}>
              <div className="flex flex-col gap-3">
                <h2 className="font-display font-semibold text-[clamp(18px,2vw,24px)] tracking-tight text-text-primary">{s.h}</h2>
                <p className="font-serif text-[clamp(16px,1.3vw,19px)] leading-[1.8] text-text-secondary">{s.p}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </SectionContainer>
    </div>
  );
}

import type { Metadata } from "next";
import SectionContainer from "@/components/SectionContainer";
import FadeIn from "@/components/FadeIn";
import GoldRule from "@/components/GoldRule";

export const metadata: Metadata = {
  title: "Privacy — igniise",
  description: "How igniise handles the limited personal data it holds.",
};

const SECTIONS = [
  {
    h: "What we collect",
    p: "We collect the email address you provide when you request access to the intelligence, together with the source of that request. We do not require, and do not ask for, financial information, identity documents, or portfolio detail to subscribe.",
  },
  {
    h: "How we use it",
    p: "Your email is used solely to deliver igniise editorial and to correspond with you about access. We do not use it for advertising and we do not enrich it against third-party data brokers.",
  },
  {
    h: "What we do not do",
    p: "We do not sell, rent, or trade your personal data. We operate with minimal analytics and do not build advertising profiles. Where cookies are used, they are limited to what is necessary to operate the site.",
  },
  {
    h: "Retention",
    p: "We retain your subscription record for as long as you remain subscribed. When you unsubscribe, your address is removed from active distribution.",
  },
  {
    h: "Your choices",
    p: "You may unsubscribe at any time, and you may request the deletion of your record by writing to us. We will action reasonable requests promptly.",
  },
  {
    h: "Contact",
    p: "Questions about this policy can be directed to privacy@igniise.com.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="pt-[72px]">
      <SectionContainer className="pt-[100px] pb-16">
        <FadeIn>
          <GoldRule width={40} className="mb-6" />
          <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent mb-4">Legal</p>
          <h1 className="font-display font-semibold text-[clamp(30px,4.5vw,48px)] leading-[1.12] tracking-tight text-text-primary mb-4">
            Privacy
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

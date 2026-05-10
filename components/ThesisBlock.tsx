import Link from "next/link";
import GoldRule from "./GoldRule";
import SectionContainer from "./SectionContainer";
import FadeIn from "./FadeIn";

export default function ThesisBlock() {
  return (
    <section className="py-24 border-t" style={{ borderColor: "var(--hairline)" }}>
      <SectionContainer maxWidth="max-w-reader-wide">
        <FadeIn>
          <div className="flex flex-col gap-6 md:max-w-[640px]">
            <GoldRule width={40} />
            <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent">
              The Thesis
            </p>
            <h2 className="font-display font-semibold text-[clamp(28px,4vw,44px)] leading-[1.15] tracking-tight text-text-primary">
              Not managed. Engineered.
            </h2>
            <p className="font-serif text-[clamp(17px,1.4vw,19px)] leading-[1.8] text-text-secondary">
              Most wealth management is reactive — built around products,
              allocations, and quarterly reports. igniise is built around
              architecture. The difference is not semantic. It is structural.
            </p>
            <p className="font-serif text-[clamp(17px,1.4vw,19px)] leading-[1.8] text-text-secondary">
              Sovereign capital requires sovereign thinking. The families that
              preserve wealth across generations do not manage it — they
              engineer the conditions under which it compounds.
            </p>
            <Link
              href="/thesis"
              className="inline-flex items-center gap-2 font-sans text-[12px] uppercase tracking-[0.18em] text-accent hover:gap-3 transition-all duration-300"
            >
              Read the full thesis <span aria-hidden="true">→</span>
            </Link>
          </div>
        </FadeIn>
      </SectionContainer>
    </section>
  );
}

import Link from "next/link";
import GoldRule from "./GoldRule";
import SectionContainer from "./SectionContainer";
import FadeIn from "./FadeIn";

export default function ThesisBlock() {
  return (
    <section className="py-24">
      <SectionContainer>
        <FadeIn rise={40}>
          <div className="grid grid-cols-1 md:grid-cols-[3fr_2fr] gap-12 items-center">
            {/* Left — content */}
            <div className="flex flex-col gap-6">
              <GoldRule width={40} />
              <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent">
                The Thesis
              </p>
              <h2 className="font-display font-semibold text-[clamp(28px,4vw,44px)] leading-[1.15] tracking-tight text-text-primary">
                Not managed. Engineered.
              </h2>
              <p className="font-sans text-[clamp(16px,1.3vw,18px)] leading-[1.8] text-text-secondary text-left">
                Most wealth management is reactive — built around products,
                allocations, and quarterly reports. igniise is built around
                architecture. The difference is not semantic. It is structural.
              </p>
              <p className="font-sans text-[clamp(16px,1.3vw,18px)] leading-[1.8] text-text-secondary text-left">
                Sovereign capital requires sovereign thinking. The families that
                preserve wealth across generations do not manage it — they
                engineer the conditions under which it compounds, and they read
                the tape for structure long before they read it for price.
              </p>
              <Link
                href="/thesis"
                className="link-sweep relative inline-flex items-center gap-2 font-sans text-[12px] uppercase tracking-[0.18em] text-accent w-fit"
              >
                Read the full thesis <span aria-hidden="true">→</span>
              </Link>
            </div>

            {/* Right — ghost watermark */}
            <div
              className="hidden md:flex items-center justify-center select-none pointer-events-none"
              aria-hidden="true"
            >
              <span
                className="font-display font-bold leading-none"
                style={{
                  fontSize: "clamp(120px, 16vw, 220px)",
                  color: "color-mix(in srgb, var(--text-primary) 7%, transparent)",
                  letterSpacing: "-0.04em",
                }}
              >
                01
              </span>
            </div>
          </div>
        </FadeIn>
      </SectionContainer>
    </section>
  );
}

import SectionContainer from "./SectionContainer";
import FadeIn from "./FadeIn";
import GoldRule from "./GoldRule";

const PILLARS = [
  {
    k: "Coverage",
    v: "Cross-asset",
    d: "Indices, currencies, commodities, rates and digital — the sovereign map on one surface.",
  },
  {
    k: "Cadence",
    v: "Continuous",
    d: "A live tape beneath a daily editorial synthesis. Updated when structure moves, not when the calendar turns.",
  },
  {
    k: "Method",
    v: "Structure-first",
    d: "Every reading interrogates regime and architecture before price. Signal is downstream of structure.",
  },
  {
    k: "Provenance",
    v: "Single standard",
    d: "Authored, not aggregated. One house, one standard, attributable to the page.",
  },
];

/**
 * The Reference Layer — positions igniise as reference-grade intellectual
 * property for the sovereign niche: the architectural counterpart to the
 * institutional data terminal.
 */
export default function ReferenceLayer() {
  return (
    <section className="py-24" style={{ background: "var(--surface-0)" }}>
      <SectionContainer>
        <FadeIn rise={32}>
          <div className="grid grid-cols-1 md:grid-cols-[1.1fr_0.9fr] gap-12 items-start mb-16">
            <div className="flex flex-col gap-6">
              <GoldRule width={40} />
              <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent">
                The Reference Layer
              </p>
              <h2 className="font-display font-semibold text-[clamp(28px,4vw,46px)] leading-[1.12] tracking-tight text-text-primary">
                Reference-grade intelligence.
                <br />
                Authored, not aggregated.
              </h2>
            </div>
            <div className="flex flex-col gap-5 md:pt-14">
              <p className="font-serif text-[clamp(16px,1.3vw,19px)] leading-[1.8] text-text-secondary">
                The institutional terminal tells you where the number printed.
                It does not tell you which structure the number threatens. That
                gap is the work.
              </p>
              <p className="font-serif text-[clamp(16px,1.3vw,19px)] leading-[1.8] text-text-secondary">
                igniise is built as the reference layer for sovereign-scale
                capital — the place a principal reads the tape for what it
                reveals about the architecture holding wealth together.
              </p>
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.06}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l" style={{ borderColor: "var(--hairline)" }}>
            {PILLARS.map((p) => (
              <div
                key={p.k}
                className="reference-cell group/cell flex flex-col gap-3 p-7 border-r border-b"
                style={{ borderColor: "var(--hairline)" }}
              >
                <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-text-faint">
                  {p.k}
                </p>
                <p className="font-display font-semibold text-[clamp(20px,2vw,26px)] tracking-tight text-text-primary group-hover/cell:text-accent transition-colors duration-300">
                  {p.v}
                </p>
                <p className="font-sans text-[13px] leading-[1.7] text-text-muted">
                  {p.d}
                </p>
              </div>
            ))}
          </div>
        </FadeIn>
      </SectionContainer>
    </section>
  );
}

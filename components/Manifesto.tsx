import FadeIn from "./FadeIn";
import SectionContainer from "./SectionContainer";

const PRINCIPLES = [
  {
    headline: "Wealth is architecture, not a portfolio.",
    body: "Structure outlasts markets.",
  },
  {
    headline: "Macro is the weather. Architecture is your shelter.",
    body: "Understanding conditions matters less than being built for them.",
  },
  {
    headline: "Most financial content is noise in formal clothing.",
    body: "Signal is rare, and rarity has a standard.",
  },
  {
    headline: "Independence of thought is the prerequisite of clear thinking.",
    body: "igniise has no product to sell you.",
  },
  {
    headline: "Precision is a form of respect.",
    body: "For your capital, your time, and your intelligence.",
  },
];

export default function Manifesto() {
  return (
    <section className="py-24">
      <SectionContainer>
        <FadeIn>
          <div className="flex flex-col gap-3 mb-12">
            <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent">
              Principles
            </p>
            <h2 className="font-display font-semibold text-[clamp(22px,3vw,32px)] leading-[1.2] tracking-tight text-text-primary">
              The operating principles.
            </h2>
          </div>
        </FadeIn>

        <div className="divide-y" style={{ borderColor: "var(--hairline)" }}>
          {PRINCIPLES.map((p, i) => (
            <FadeIn key={i} delay={i * 0.12} rise={40}>
              <div className="py-10 relative overflow-hidden">
                {/* Ghost numeral */}
                <span
                  aria-hidden="true"
                  className="absolute select-none pointer-events-none font-display font-bold leading-none"
                  style={{
                    fontSize: "clamp(80px, 12vw, 140px)",
                    color:
                      "color-mix(in srgb, var(--text-primary) 5%, transparent)",
                    top: "50%",
                    right: 0,
                    transform: "translateY(-50%)",
                    letterSpacing: "-0.04em",
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>

                <h3
                  className="font-display font-bold leading-[1.25] tracking-tight text-text-primary mb-3"
                  style={{ fontSize: "clamp(18px, 2.5vw, 24px)", maxWidth: "680px" }}
                >
                  {p.headline}
                </h3>
                <p
                  className="font-serif leading-[1.7]"
                  style={{
                    fontSize: "17px",
                    maxWidth: "680px",
                    color:
                      "color-mix(in srgb, var(--text-primary) 75%, transparent)",
                  }}
                >
                  {p.body}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </SectionContainer>
    </section>
  );
}

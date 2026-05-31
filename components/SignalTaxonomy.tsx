import FadeIn from "./FadeIn";
import SectionContainer from "./SectionContainer";

const TYPES = [
  {
    tag: "Architecture Read",
    cadence: "Weekly · Friday",
    readTime: "8–12 min",
    copy: "The weekly macro synthesis translated through the wealth architecture lens. Where conditions are, and what they mean for how capital should be structured.",
  },
  {
    tag: "Signal Brief",
    cadence: "2–3× / Week",
    readTime: "90 sec",
    copy: "High signal-to-noise distillation on a single development. Built to be read in 90 seconds, acted on immediately.",
  },
  {
    tag: "Structural Alert",
    cadence: "Event-driven",
    readTime: "4–6 min",
    copy: "Triggered by a specific data release or policy shift. Connects one macro signal to one architectural implication.",
  },
];

export default function SignalTaxonomy() {
  return (
    <section className="py-24">
      <SectionContainer>
        <FadeIn>
          <div className="flex flex-col gap-3 mb-12">
            <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent">
              Intelligence Types
            </p>
            <h2 className="font-display font-semibold text-[clamp(22px,3vw,32px)] leading-[1.2] tracking-tight text-text-primary">
              Three formats. One framework.
            </h2>
          </div>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-3">
          {TYPES.map((type, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <div
                className="border-t py-8 px-6 hover:px-8 hover:bg-[var(--surface-2)] transition-all duration-300"
                style={{
                  borderColor: "var(--hairline)",
                  transitionTimingFunction: "var(--ease-igniise)",
                }}
              >
                <p
                  className="font-sans uppercase mb-2 text-accent"
                  style={{ fontSize: "10px", letterSpacing: "0.12em" }}
                >
                  {type.tag}
                </p>
                <p
                  className="font-sans mb-1"
                  style={{
                    fontSize: "11px",
                    color:
                      "color-mix(in srgb, var(--text-primary) 50%, transparent)",
                  }}
                >
                  {type.cadence}
                </p>
                <p
                  className="font-sans mb-5"
                  style={{
                    fontSize: "11px",
                    color:
                      "color-mix(in srgb, var(--text-primary) 50%, transparent)",
                  }}
                >
                  {type.readTime}
                </p>
                <hr className="mb-5" style={{ borderColor: "var(--hairline)" }} />
                <p
                  className="font-serif leading-[1.7]"
                  style={{
                    fontSize: "15px",
                    color:
                      "color-mix(in srgb, var(--text-primary) 70%, transparent)",
                  }}
                >
                  {type.copy}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </SectionContainer>
    </section>
  );
}

import GoldRule from "./GoldRule";
import SectionContainer from "./SectionContainer";
import SubscribeForm from "./SubscribeForm";

interface SubscribeSectionProps {
  variant?: "full" | "embedded" | "condensed";
  source: string;
}

export default function SubscribeSection({
  variant = "embedded",
  source,
}: SubscribeSectionProps) {
  if (variant === "condensed") {
    return (
      <section
        className="py-16 border-t"
        style={{ borderColor: "var(--hairline)" }}
      >
        <SectionContainer maxWidth="max-w-reader">
          <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-text-faint mb-4">
            Stay current
          </p>
          <p className="font-serif text-[17px] text-text-muted mb-6 leading-relaxed text-left">
            Intelligence delivered when it matters.
          </p>
          <SubscribeForm source={source} variant="condensed" />
        </SectionContainer>
      </section>
    );
  }

  return (
    <section
      className="py-24 border-t"
      style={{ borderColor: "var(--hairline)" }}
    >
      <SectionContainer maxWidth="max-w-reader-wide">
        <div className="flex flex-col items-start gap-6 md:max-w-[560px]">
          <GoldRule width={40} />
          <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent">
            Intelligence
          </p>
          <h2 className="font-display font-semibold text-[clamp(26px,4vw,40px)] leading-[1.2] tracking-tight text-text-primary">
            The architecture, in your inbox.
          </h2>
          <p className="font-serif text-[17px] text-text-muted leading-[1.75] text-left">
            Signal briefs, architecture reads, and structural alerts — when
            something worth reading happens. No noise.
          </p>
          <SubscribeForm source={source} variant={variant} />
        </div>
      </SectionContainer>
    </section>
  );
}

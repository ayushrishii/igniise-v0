import { fetchMarket, fetchRead } from "@/lib/market";
import SectionContainer from "../SectionContainer";
import FadeIn from "../FadeIn";
import GoldRule from "../GoldRule";
import MarketBoard from "./MarketBoard";
import MarketReadCard from "./MarketRead";

/**
 * The Reading Room — live cross-asset tape (left) read against an
 * AI-authored editorial synthesis (right). Initial tape is server-rendered;
 * the board polls for updates and the Reading composes client-side.
 */
export default async function MarketSection() {
  const [market, read] = await Promise.all([fetchMarket(), fetchRead()]);

  return (
    <section
      id="reading-room"
      className="py-24 border-b"
      style={{ background: "var(--surface-1)", borderColor: "var(--hairline)" }}
    >
      <SectionContainer>
        <FadeIn>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
            <div className="flex flex-col gap-4">
              <GoldRule width={40} />
              <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent">
                Live Intelligence
              </p>
              <h2 className="font-display font-semibold text-[clamp(28px,4vw,46px)] leading-[1.12] tracking-tight text-text-primary">
                The Reading Room
              </h2>
            </div>
            <p className="font-serif text-[15px] leading-[1.7] text-text-muted max-w-[360px] md:text-right">
              Reference-grade readings across the sovereign cross-asset map —
              read for regime, not for noise.
            </p>
          </div>
        </FadeIn>

        <FadeIn delay={0.08}>
          <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-px" style={{ background: "var(--hairline)" }}>
            <div
              className="p-7 md:p-9 min-w-0"
              style={{ background: "var(--surface-0)" }}
            >
              <MarketBoard initial={market} />
            </div>
            <div className="min-w-0" style={{ background: "var(--surface-0)" }}>
              <MarketReadCard initial={read} />
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.12}>
          <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-text-faint mt-6">
            Market data delayed where exchange terms require. No reading constitutes investment advice.
          </p>
        </FadeIn>
      </SectionContainer>
    </section>
  );
}

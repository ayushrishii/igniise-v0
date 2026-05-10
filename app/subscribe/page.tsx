import type { Metadata } from "next";
import GoldRule from "@/components/GoldRule";
import SubscribeForm from "@/components/SubscribeForm";

export const metadata: Metadata = {
  title: "Subscribe — igniise",
  description:
    "Signal briefs, architecture reads, and structural alerts. No noise.",
};

export default function SubscribePage() {
  return (
    <div className="pt-[72px] min-h-screen flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-[600px] flex flex-col items-start gap-8 py-24">
        {/* Vertical motif */}
        <div className="flex items-start gap-6">
          <div
            aria-hidden="true"
            style={{
              width: "1px",
              height: "60px",
              background:
                "linear-gradient(to bottom, var(--accent), transparent)",
            }}
          />
          <div className="flex flex-col gap-3 pt-1">
            <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent">
              Subscribe
            </p>
            <p className="font-sans text-[11px] text-text-faint">
              Join the architecture.
            </p>
          </div>
        </div>

        <h1 className="font-display font-semibold text-[clamp(36px,6vw,56px)] leading-[1.1] tracking-tight text-text-primary">
          Intelligence worth
          <br />
          your attention.
        </h1>

        <GoldRule width={40} />

        <div className="flex flex-col gap-4 max-w-[480px]">
          <p className="font-serif text-[18px] leading-[1.8] text-text-secondary">
            Signal briefs when a signal is worth reading. Architecture reads
            when a structure is worth understanding. Structural alerts when
            something is moving beneath the surface.
          </p>
          <p className="font-serif text-[18px] leading-[1.8] text-text-secondary">
            No weekly roundups. No noise. No managed thinking.
          </p>
        </div>

        <SubscribeForm source="subscribe-page" variant="full" />
      </div>
    </div>
  );
}

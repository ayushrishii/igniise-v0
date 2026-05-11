import type { Metadata } from "next";
import SubscribePageForm from "@/components/SubscribePageForm";

export const metadata: Metadata = {
  title: "Subscribe — igniise",
  description:
    "One dispatch, published only when there is structural information worth your attention.",
};

export default function SubscribePage() {
  return (
    <div
      className="pt-[72px] min-h-screen flex flex-col"
      style={{ padding: "72px clamp(24px, 5vw, 64px) 0" }}
    >
      <div className="flex-1 flex flex-col justify-center py-20 max-w-[900px] mx-auto w-full">
        {/* Eyebrow */}
        <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-accent mb-6">
          Request Access
        </p>

        {/* Headline */}
        <h1 className="font-display font-bold text-[clamp(38px,6vw,72px)] leading-[1.1] tracking-tight text-text-primary mb-5">
          Receive the{" "}
          <em className="font-serif font-normal not-italic" style={{ fontStyle: "italic", color: "var(--accent)" }}>
            signal.
          </em>
        </h1>

        <p className="font-sans text-[14px] leading-[1.8] text-text-muted max-w-[480px] mb-12">
          One dispatch, published only when there is structural information worth
          your attention. Never more than twice a month. Often less.
        </p>

        {/* Form panel */}
        <div
          className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr] border"
          style={{ borderColor: "var(--hairline)" }}
        >
          {/* Left — context */}
          <div
            className="flex flex-col justify-between p-8 md:p-10 border-b md:border-b-0 md:border-r"
            style={{ borderColor: "var(--hairline)" }}
          >
            <div className="flex flex-col gap-5">
              <p className="font-display font-semibold text-[clamp(18px,2vw,24px)] leading-[1.3] text-text-primary">
                The list is{" "}
                <em style={{ fontStyle: "italic", color: "var(--accent)" }}>short</em>{" "}
                on purpose.
              </p>
              <p className="font-serif text-[15px] leading-[1.8] text-text-secondary">
                igniise publishes for principals managing sovereign-scale capital —
                family offices, institutional allocators, and the operators who advise them.
              </p>
              <p className="font-serif text-[15px] leading-[1.8] text-text-secondary">
                We review every request personally. No automated subscriptions.
              </p>
            </div>
            <p className="font-sans text-[11px] uppercase tracking-[0.15em] text-text-faint mt-8">
              Your information is never shared.
            </p>
          </div>

          {/* Right — form */}
          <div className="p-8 md:p-10">
            <SubscribePageForm />
          </div>
        </div>
      </div>
    </div>
  );
}

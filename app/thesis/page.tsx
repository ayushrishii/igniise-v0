import type { Metadata } from "next";
import GoldRule from "@/components/GoldRule";
import SectionContainer from "@/components/SectionContainer";
import SubscribeSection from "@/components/SubscribeSection";

export const metadata: Metadata = {
  title: "Thesis — igniise",
  description: "Why igniise exists. The position. The standard.",
};

export default function ThesisPage() {
  return (
    <div className="pt-[72px]">
      <SectionContainer maxWidth="max-w-reader" className="pt-[100px] pb-24">
        {/* Eyebrow */}
        <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent mb-6">
          The Thesis
        </p>

        {/* Title */}
        <h1 className="font-display font-semibold text-[clamp(36px,6vw,60px)] leading-[1.1] tracking-tight text-text-primary mb-10">
          Not managed.
          <br />
          Engineered.
        </h1>

        <GoldRule width={48} className="mb-12" />

        {/* Body */}
        <div className="flex flex-col gap-7">
          <p className="font-serif text-[clamp(17px,1.4vw,20px)] leading-[1.85] text-text-primary">
            I built igniise because I kept encountering the same problem: the
            families with the most capital were being served by the most
            conventional thinking.
          </p>

          <p className="font-serif text-[clamp(17px,1.4vw,20px)] leading-[1.85] text-text-primary">
            Products packaged as strategy. Allocation tables mistaken for
            architecture. Quarterly reports substituting for structural
            thinking. The industry optimises for assets under management. I
            optimise for sovereignty.
          </p>

          <p className="font-serif text-[clamp(17px,1.4vw,20px)] leading-[1.85] text-text-primary">
            There is a difference between managing wealth and engineering the
            conditions under which wealth compounds. The first is reactive —
            it responds to market events, rebalances portfolios, and produces
            reports. The second is architectural — it designs the structures,
            governance frameworks, and decision systems that make
            multi-generational capital resilient.
          </p>

          <p className="font-serif text-[clamp(17px,1.4vw,20px)] leading-[1.85] text-text-primary">
            Most wealth management is the first. igniise is the second.
          </p>

          <blockquote
            className="border-l-2 pl-8 my-4 font-display font-medium italic text-[clamp(22px,3vw,30px)] leading-[1.45] text-text-primary"
            style={{ borderColor: "var(--accent)" }}
          >
            Sovereign capital requires sovereign thinking.
          </blockquote>

          <p className="font-serif text-[clamp(17px,1.4vw,20px)] leading-[1.85] text-text-primary">
            The Intelligence layer exists because the signal that matters to
            sovereign capital is rarely the signal that financial media covers.
            Oil spreads matter. Governance structures matter. The quiet
            repositioning of institutional capital matters. Most of what passes
            for financial analysis is noise with a Bloomberg terminal.
          </p>

          <p className="font-serif text-[clamp(17px,1.4vw,20px)] leading-[1.85] text-text-primary">
            I write for the family office principal who has run out of patience
            for conventional wisdom. For the operator who is building something
            that needs to outlast them. For the allocator who understands that
            the right structure, correctly maintained, is worth more than the
            right pick.
          </p>

          <p className="font-serif text-[clamp(17px,1.4vw,20px)] leading-[1.85] text-text-primary">
            The standard is simple: every piece of intelligence should be
            worth the time it takes to read. Every framework should be worth
            the time it takes to implement. If it is not useful to a principal
            making a real decision, it does not belong here.
          </p>
        </div>

        {/* Signature */}
        <div className="mt-16 flex flex-col gap-4">
          <GoldRule width={32} />
          <p className="font-serif italic text-[15px] text-text-muted">
            — The Sovereign Builder
          </p>
        </div>
      </SectionContainer>

      <SubscribeSection variant="embedded" source="thesis" />
    </div>
  );
}

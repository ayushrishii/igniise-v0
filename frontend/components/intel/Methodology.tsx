/** Methodology / disclosure accordion shown at the foot of every Intelligence piece. */
export default function Methodology() {
  return (
    <details
      data-testid="methodology-details"
      className="methodology mt-16 border-t pt-6"
      style={{ borderColor: "var(--hairline)" }}
    >
      <summary data-testid="methodology-summary" className="cursor-pointer font-sans text-[11px] uppercase tracking-[0.18em] text-text-muted hover:text-accent transition-colors">
        How igniise reads · methodology &amp; disclosure
      </summary>
      <div className="mt-5 flex flex-col gap-4 max-w-reader">
        <p className="font-sans text-[13px] leading-[1.8] text-text-muted">
          Every igniise reading is structure-first: we interrogate regime and architecture before
          price. Market readings are sourced from third-party providers and may be delayed where
          exchange terms require; figures are illustrative of structure, not recommendations.
        </p>
        <p className="font-sans text-[13px] leading-[1.8] text-text-muted">
          Nothing published constitutes investment, legal, or tax advice. Editorial is authored under
          one house standard and attributable to the page. Key takeaways are synthesised by igniise
          intelligence from the published text.
        </p>
      </div>
    </details>
  );
}

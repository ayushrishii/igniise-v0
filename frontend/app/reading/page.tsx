import type { Metadata } from "next";
import ReadingRoom from "@/components/reading/ReadingRoom";

export const metadata: Metadata = {
  title: "Your Reading — igniise",
  description:
    "A daily reading engineered around the instruments that move your capital — live tape, matched intelligence, and an editorial written for your exact set.",
};

export const dynamic = "force-dynamic";

export default function ReadingPage() {
  return (
    <div
      className="pt-[72px] min-h-screen"
      style={{ padding: "72px clamp(24px, 5vw, 64px) 0" }}
    >
      <div className="py-16 md:py-24 max-w-[1080px] mx-auto w-full">
        <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-accent mb-6">
          Your Reading
        </p>
        <h1 className="font-display font-bold text-[clamp(38px,6vw,72px)] leading-[1.1] tracking-tight text-text-primary mb-5">
          Read your own{" "}
          <em className="font-serif font-normal" style={{ fontStyle: "italic", color: "var(--accent)" }}>
            architecture.
          </em>
        </h1>
        <p className="font-sans text-[14px] leading-[1.8] text-text-muted max-w-[520px] mb-14">
          Curate the instruments that move your capital. We compose a live reading
          around that exact set — the tape, the matched intelligence, and an editorial
          engineered for your structure. Delivered to you, daily.
        </p>

        <ReadingRoom />
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact — igniise",
  description:
    "Engage the house directly. For principals, allocators and the operators who advise them.",
};

export default function ContactPage() {
  return (
    <div
      className="pt-[72px] min-h-screen flex flex-col"
      style={{ padding: "72px clamp(24px, 5vw, 64px) 0" }}
    >
      <div className="flex-1 flex flex-col justify-center py-20 max-w-[900px] mx-auto w-full">
        <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-accent mb-6">
          Engage
        </p>

        <h1 className="font-display font-bold text-[clamp(38px,6vw,72px)] leading-[1.1] tracking-tight text-text-primary mb-5">
          Speak to the{" "}
          <em className="font-serif font-normal" style={{ fontStyle: "italic", color: "var(--accent)" }}>
            house.
          </em>
        </h1>

        <p className="font-sans text-[14px] leading-[1.8] text-text-muted max-w-[480px] mb-12">
          For mandates, partnerships, or a private reading of your structure. Every
          message is read by a principal — not a queue.
        </p>

        <div
          className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr] border"
          style={{ borderColor: "var(--hairline)" }}
        >
          <div
            className="flex flex-col justify-between p-8 md:p-10 border-b md:border-b-0 md:border-r"
            style={{ borderColor: "var(--hairline)" }}
          >
            <div className="flex flex-col gap-5">
              <p className="font-display font-semibold text-[clamp(18px,2vw,24px)] leading-[1.3] text-text-primary">
                Discretion is{" "}
                <em style={{ fontStyle: "italic", color: "var(--accent)" }}>assumed</em>.
              </p>
              <p className="font-serif text-[15px] leading-[1.8] text-text-secondary">
                Whether you are stress-testing an allocation or architecting a new
                vehicle, the conversation begins with a single, considered brief.
              </p>
              <p className="font-serif text-[15px] leading-[1.8] text-text-secondary">
                We respond personally, within three business days.
              </p>
            </div>
            <p className="font-sans text-[11px] uppercase tracking-[0.15em] text-text-faint mt-8">
              Your information is never shared.
            </p>
          </div>

          <div className="p-8 md:p-10">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}

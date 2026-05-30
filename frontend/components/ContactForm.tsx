"use client";
import { useState } from "react";

const inputClass =
  "w-full px-4 py-3 font-sans text-[14px] text-text-primary bg-transparent border-b focus:outline-none focus:border-accent transition-colors duration-300 placeholder:text-text-faint";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = e.currentTarget;
    const honeypot = (form.elements.namedItem("website") as HTMLInputElement)?.value;
    if (honeypot) {
      setSubmitting(false);
      setSubmitted(true);
      return;
    }

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, organisation, message }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || data.ok === false) {
        setError(data.error ?? "Something failed. Try again.");
      } else {
        setSubmitted(true);
      }
    } catch {
      setError("Something failed. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div data-testid="contact-success" className="flex flex-col gap-4 py-6">
        <p className="font-serif italic text-[clamp(20px,2vw,26px)] text-accent leading-[1.4]">
          Your note has reached the house.
        </p>
        <p className="font-sans text-[13px] text-text-muted">
          A principal will respond within three business days.
        </p>
      </div>
    );
  }

  return (
    <form data-testid="contact-form" onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <input
        type="text"
        name="website"
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
        defaultValue=""
        autoComplete="off"
      />

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="name" className="font-sans text-[10px] uppercase tracking-[0.18em] text-text-faint block mb-2">
            Name
          </label>
          <input
            id="name"
            data-testid="contact-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="—"
            required
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="organisation" className="font-sans text-[10px] uppercase tracking-[0.18em] text-text-faint block mb-2">
            Organisation <span className="normal-case tracking-normal">(optional)</span>
          </label>
          <input
            id="organisation"
            data-testid="contact-organisation"
            type="text"
            value={organisation}
            onChange={(e) => setOrganisation(e.target.value)}
            placeholder="—"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="email" className="font-sans text-[10px] uppercase tracking-[0.18em] text-text-faint block mb-2">
          Email
        </label>
        <input
          id="email"
          data-testid="contact-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@firm.com"
          required
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="message" className="font-sans text-[10px] uppercase tracking-[0.18em] text-text-faint block mb-2">
          The brief
        </label>
        <textarea
          id="message"
          data-testid="contact-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="What are you trying to engineer?"
          required
          rows={5}
          className={`${inputClass} resize-none`}
        />
      </div>

      {error && (
        <p data-testid="contact-error" className="font-sans text-[12px] text-signal-alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        data-testid="contact-submit"
        disabled={submitting}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
          e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
        }}
        className="spotlight-btn w-full py-4 font-sans text-[11px] uppercase tracking-[0.22em] bg-accent text-surface-0 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
      >
        <span>{submitting ? "—" : "Send the brief"}</span>
      </button>
    </form>
  );
}

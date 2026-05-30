"use client";
import { useState } from "react";

const CAPACITIES = [
  "Principal / Family office",
  "Institutional allocator",
  "Advisor or attorney",
  "Operator / Founder",
  "Other",
];

const inputClass =
  "w-full px-4 py-3 font-sans text-[14px] text-text-primary bg-transparent border-b focus:outline-none focus:border-accent transition-colors duration-300 placeholder:text-text-faint";

export default function SubscribePageForm() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [capacity, setCapacity] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = e.currentTarget;
    const honeypot = (form.elements.namedItem("website") as HTMLInputElement)?.value;
    if (honeypot) { setSubmitting(false); setSubmitted(true); return; }

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          source: "subscribe-page",
          firstName,
          lastName,
          capacity,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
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
      <div className="flex flex-col gap-4 py-6">
        <p className="font-serif italic text-[clamp(20px,2vw,26px)] text-accent leading-[1.4]">
          Welcome to the architecture.
        </p>
        <p className="font-sans text-[13px] text-text-muted">
          We reply within three business days.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      {/* Honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
        defaultValue=""
        autoComplete="off"
      />

      {/* Name row */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="firstName" className="font-sans text-[10px] uppercase tracking-[0.18em] text-text-faint block mb-2">
            First Name
          </label>
          <input
            id="firstName"
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="—"
            required
            autoComplete="given-name"
            className={inputClass}
            style={{ borderColor: "var(--hairline)" }}
          />
        </div>
        <div>
          <label htmlFor="lastName" className="font-sans text-[10px] uppercase tracking-[0.18em] text-text-faint block mb-2">
            Last Name
          </label>
          <input
            id="lastName"
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="—"
            required
            autoComplete="family-name"
            className={inputClass}
            style={{ borderColor: "var(--hairline)" }}
          />
        </div>
      </div>

      {/* Email */}
      <div>
        <label htmlFor="email-subscribe" className="font-sans text-[10px] uppercase tracking-[0.18em] text-text-faint block mb-2">
          Email
        </label>
        <input
          id="email-subscribe"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="—"
          required
          autoComplete="email"
          className={inputClass}
          style={{ borderColor: "var(--hairline)" }}
        />
      </div>

      {/* Capacity */}
      <div>
        <label htmlFor="capacity" className="font-sans text-[10px] uppercase tracking-[0.18em] text-text-faint block mb-2">
          Capacity
        </label>
        <select
          id="capacity"
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
          required
          className="w-full px-4 py-3 font-sans text-[14px] text-text-primary bg-transparent border-b focus:outline-none focus:border-accent transition-colors duration-300 appearance-none cursor-pointer"
          style={{ borderColor: "var(--hairline)", color: capacity ? "var(--text-primary)" : "var(--text-faint)" }}
        >
          <option value="" disabled>Select your capacity</option>
          {CAPACITIES.map((c) => (
            <option key={c} value={c} style={{ background: "var(--surface-0)", color: "var(--text-primary)" }}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="font-sans text-[13px]" style={{ color: "var(--signal-alert)" }}>
          {error}
        </p>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={submitting}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
          e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
        }}
        className="spotlight-btn w-full py-4 font-sans text-[11px] uppercase tracking-[0.22em] bg-accent text-surface-0 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
      >
        <span>{submitting ? "—" : "Request Access"}</span>
      </button>

      <p className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint text-center leading-[1.6]">
        We reply within three business days.
        <br />
        No list sharing, ever.
      </p>
    </form>
  );
}

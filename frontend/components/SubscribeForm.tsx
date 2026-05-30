"use client";
import { useState } from "react";

interface SubscribeFormProps {
  source: string;
  variant?: "full" | "embedded" | "condensed";
}

export default function SubscribeForm({
  source,
  variant = "embedded",
}: SubscribeFormProps) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = e.currentTarget;
    const honeypot = (form.elements.namedItem("website") as HTMLInputElement)
      ?.value;

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source, website: honeypot }),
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
      <p
        className={`font-serif italic text-accent ${
          variant === "full" ? "text-2xl" : "text-lg"
        }`}
      >
        Welcome to the architecture.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      {/* Honeypot — hidden from humans, bots fill it */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
        defaultValue=""
        autoComplete="off"
      />

      <div
        className={`flex ${
          variant === "condensed" ? "flex-row gap-2" : "flex-col gap-3"
        } w-full ${variant === "full" ? "max-w-[480px]" : "max-w-[400px]"}`}
      >
        <div className="flex-1">
          <label htmlFor={`email-${source}`} className="sr-only">
            Email address
          </label>
          <input
            id={`email-${source}`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            required
            autoComplete="email"
            className="w-full px-4 py-3 font-sans text-[14px] text-text-primary bg-surface-1 border placeholder:text-text-faint focus:outline-none focus:border-accent transition-colors duration-300"
            style={{ borderColor: "var(--hairline)" }}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
            e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
          }}
          className="spotlight-btn px-6 py-3 font-sans text-[11px] uppercase tracking-[0.2em] bg-accent text-surface-0 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
        >
          <span>{submitting ? "—" : "Request Access"}</span>
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 font-sans text-[13px]"
          style={{ color: "var(--signal-alert)" }}
        >
          {error}
        </p>
      )}
    </form>
  );
}

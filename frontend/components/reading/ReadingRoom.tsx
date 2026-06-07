"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import InstrumentPicker from "./InstrumentPicker";
import PersonalReading from "./PersonalReading";
import {
  composeReading,
  fetchReadingInstruments,
  loadSavedProfile,
  saveProfile,
  MAX_READING_SYMBOLS,
  type ReadingInstrument,
  type ReadingResult,
} from "@/lib/reading";

type Step = "compose" | "result";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ReadingRoom() {
  const [instruments, setInstruments] = useState<ReadingInstrument[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<Step>("compose");
  const [result, setResult] = useState<ReadingResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booting, setBooting] = useState(true);

  // Load the instrument universe + restore any saved profile.
  useEffect(() => {
    let alive = true;
    (async () => {
      const list = await fetchReadingInstruments();
      if (!alive) return;
      setInstruments(list);
      const saved = loadSavedProfile();
      if (saved) {
        const valid = saved.symbols.filter((s) => list.some((i) => i.symbol === s));
        if (valid.length) {
          setEmail(saved.email);
          setSelected(valid);
          await runCompose(saved.email, valid);
        }
      }
      setBooting(false);
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = (symbol: string) => {
    setSelected((cur) =>
      cur.includes(symbol)
        ? cur.filter((s) => s !== symbol)
        : cur.length >= MAX_READING_SYMBOLS
          ? cur
          : [...cur, symbol]
    );
  };

  async function runCompose(targetEmail: string, symbols: string[]) {
    setLoading(true);
    setError(null);
    try {
      const data = await composeReading(targetEmail, symbols);
      if (!data.ok) {
        setError(data.error ?? "Something failed. Try again.");
      } else {
        setResult(data);
        saveProfile({ email: targetEmail, symbols });
        setStep("result");
      }
    } catch {
      setError("Something failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const honeypot = (form.elements.namedItem("website") as HTMLInputElement)?.value;
    if (honeypot) return;
    if (!EMAIL_RE.test(email.trim())) {
      setError("That address doesn't resolve.");
      return;
    }
    runCompose(email.trim(), selected);
  };

  if (booting) {
    return (
      <div data-testid="reading-booting" className="flex flex-col gap-3 py-10" aria-hidden>
        <div className="shimmer h-5 w-[40%] rounded-sm" />
        <div className="shimmer h-12 w-full rounded-sm" />
        <div className="shimmer h-12 w-[80%] rounded-sm" />
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {step === "result" && result ? (
        <motion.div
          key="result"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-center justify-between flex-wrap gap-3 mb-10 pb-5 border-b" style={{ borderColor: "var(--hairline)" }}>
            <p className="font-sans text-[12px] text-text-muted">
              Engineered for{" "}
              <span className="text-text-primary" data-testid="reading-profile-email">{result.profile.email}</span>
            </p>
            <button
              type="button"
              data-testid="edit-selection-btn"
              onClick={() => setStep("compose")}
              className="font-sans text-[11px] uppercase tracking-[0.16em] text-text-muted hover:text-accent transition-colors duration-300"
            >
              ← Edit selection
            </button>
          </div>
          <PersonalReading result={result} />
        </motion.div>
      ) : (
        <motion.form
          key="compose"
          data-testid="reading-composer"
          onSubmit={handleSubmit}
          noValidate
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-10"
        >
          <input type="text" name="website" tabIndex={-1} aria-hidden="true" className="hidden" defaultValue="" autoComplete="off" />

          <div className="flex items-center justify-between flex-wrap gap-2">
            <p className="font-sans text-[11px] uppercase tracking-[0.18em] text-accent">
              Step 1 · Curate your instruments
            </p>
            <span data-testid="reading-selected-count" className="font-sans text-[11px] tabular text-text-faint">
              {selected.length} / {MAX_READING_SYMBOLS} selected
            </span>
          </div>

          <InstrumentPicker instruments={instruments} selected={selected} onToggle={toggle} />

          <div className="border-t pt-8" style={{ borderColor: "var(--hairline)" }}>
            <p className="font-sans text-[11px] uppercase tracking-[0.18em] text-accent mb-5">
              Step 2 · Where should we engineer it
            </p>
            <div className="max-w-[460px]">
              <label htmlFor="reading-email" className="font-sans text-[10px] uppercase tracking-[0.18em] text-text-faint block mb-2">
                Email
              </label>
              <input
                id="reading-email"
                data-testid="reading-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@firm.com"
                required
                autoComplete="email"
                className="w-full px-4 py-3 font-sans text-[14px] text-text-primary bg-transparent border-b focus:outline-none focus:border-accent transition-colors duration-300 placeholder:text-text-faint"
                style={{ borderColor: "var(--hairline)" }}
              />
            </div>
          </div>

          {error && (
            <p role="alert" data-testid="reading-error" className="font-sans text-[13px]" style={{ color: "var(--signal-alert)" }}>
              {error}
            </p>
          )}

          <div className="flex flex-col gap-3 max-w-[460px]">
            <button
              type="submit"
              data-testid="compose-reading-btn"
              disabled={loading || selected.length === 0 || !email.trim()}
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
              }}
              className="spotlight-btn w-full py-4 font-sans text-[11px] uppercase tracking-[0.22em] bg-accent text-surface-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{loading ? "Engineering your reading…" : "Compose my reading"}</span>
            </button>
            <p className="font-sans text-[10px] uppercase tracking-[0.14em] text-text-faint leading-[1.6]">
              Your selection is saved to your reading. No list sharing, ever.
            </p>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}

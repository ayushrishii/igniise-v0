"use client";
import { motion } from "framer-motion";
import type { ReadingInstrument } from "@/lib/reading";
import { MAX_READING_SYMBOLS } from "@/lib/reading";

const GROUP_ORDER = ["Indices", "Currencies", "Commodities", "Rates", "Digital"];

interface InstrumentPickerProps {
  instruments: ReadingInstrument[];
  selected: string[];
  onToggle: (symbol: string) => void;
}

/** Grouped, selectable instrument universe for the personalised reading. */
export default function InstrumentPicker({
  instruments,
  selected,
  onToggle,
}: InstrumentPickerProps) {
  const groups = GROUP_ORDER.map((name) => ({
    name,
    rows: instruments.filter((i) => i.group === name),
  })).filter((g) => g.rows.length);

  // any custom groups beyond the canonical order
  const seen = new Set(GROUP_ORDER);
  for (const i of instruments) {
    if (!seen.has(i.group)) {
      seen.add(i.group);
      groups.push({ name: i.group, rows: instruments.filter((x) => x.group === i.group) });
    }
  }

  const atMax = selected.length >= MAX_READING_SYMBOLS;

  return (
    <div data-testid="instrument-picker" className="flex flex-col gap-8">
      {groups.map((group) => (
        <div key={group.name}>
          <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-text-faint mb-3">
            {group.name}
          </p>
          <div className="flex flex-wrap gap-2.5">
            {group.rows.map((inst) => {
              const isOn = selected.includes(inst.symbol);
              const disabled = !isOn && atMax;
              return (
                <button
                  key={inst.symbol}
                  type="button"
                  data-testid={`instrument-chip-${inst.symbol}`}
                  aria-pressed={isOn}
                  disabled={disabled}
                  onClick={() => onToggle(inst.symbol)}
                  className="group/chip relative px-4 py-2.5 border font-sans text-[13px] transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
                  style={{
                    borderColor: isOn ? "var(--accent)" : "var(--hairline)",
                    background: isOn ? "var(--accent)" : "transparent",
                    color: isOn ? "var(--surface-0)" : "var(--text-primary)",
                  }}
                >
                  <span className="flex items-center gap-2">
                    {isOn && (
                      <motion.span
                        aria-hidden
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 400, damping: 22 }}
                        className="inline-block w-[5px] h-[5px] rounded-full"
                        style={{ background: "var(--surface-0)" }}
                      />
                    )}
                    {inst.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

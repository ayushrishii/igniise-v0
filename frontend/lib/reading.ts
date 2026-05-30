// Personalised Reading — types + client fetch helpers (the conversion engine).
import type { Reading } from "./market";

export interface ReadingInstrument {
  symbol: string;
  label: string;
  group: string;
  desc: string;
  fmt: string;
}

export interface ReadingPiece {
  slug: string;
  type: string;
  title: string;
  excerpt: string;
  readTime: number;
}

export interface ReadingEditorial {
  headline: string;
  dek: string;
  body: string;
  source: string;
}

export interface ReadingResult {
  ok: boolean;
  error?: string;
  profile: { email: string; symbols: string[] };
  breadth: string;
  tape: Reading[];
  pieces: ReadingPiece[];
  editorial: ReadingEditorial;
}

export const READING_STORAGE_KEY = "igniise-reading";
export const MAX_READING_SYMBOLS = 8;

export interface SavedReadingProfile {
  email: string;
  symbols: string[];
}

export async function fetchReadingInstruments(): Promise<ReadingInstrument[]> {
  const res = await fetch("/api/reading/instruments", { cache: "no-store" });
  if (!res.ok) return [];
  return (await res.json()) as ReadingInstrument[];
}

export async function composeReading(
  email: string,
  symbols: string[]
): Promise<ReadingResult> {
  const res = await fetch("/api/reading", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, symbols }),
  });
  return (await res.json()) as ReadingResult;
}

export function loadSavedProfile(): SavedReadingProfile | null {
  try {
    const raw = localStorage.getItem(READING_STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as SavedReadingProfile;
    if (data?.email && Array.isArray(data.symbols) && data.symbols.length) return data;
  } catch {
    /* ignore malformed storage */
  }
  return null;
}

export function saveProfile(profile: SavedReadingProfile): void {
  try {
    localStorage.setItem(READING_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    /* storage unavailable — non-fatal */
  }
}

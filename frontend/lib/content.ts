import type { IntelligenceMeta, IntelligenceFull } from "./types";

const INTERNAL = process.env.BACKEND_INTERNAL_URL ?? "http://localhost:8001";

export async function getAllIntelligenceMeta(): Promise<IntelligenceMeta[]> {
  try {
    const res = await fetch(`${INTERNAL}/api/intelligence`, { cache: "no-store" });
    if (!res.ok) return [];
    return (await res.json()) as IntelligenceMeta[];
  } catch {
    return [];
  }
}

export async function getIntelligenceBySlug(
  slug: string
): Promise<IntelligenceFull | null> {
  try {
    const res = await fetch(`${INTERNAL}/api/intelligence/${slug}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as IntelligenceFull;
  } catch {
    return null;
  }
}

export function formatDate(iso?: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-CA", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function getTypeLabel(type: IntelligenceMeta["type"]): string {
  const labels: Record<string, string> = {
    "architecture-read": "Architecture Read",
    "signal-brief": "Signal Brief",
    "structural-alert": "Structural Alert",
  };
  return labels[type] ?? "Intelligence";
}

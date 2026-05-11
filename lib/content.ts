import metadata from "@/content/intelligence/metadata";
import type { IntelligenceMeta } from "./types";

export function getAllIntelligenceMeta(): IntelligenceMeta[] {
  return [...metadata].sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export function getIntelligenceBySlug(slug: string): {
  meta: IntelligenceMeta;
} {
  const meta = metadata.find((m) => m.slug === slug);
  if (!meta) throw new Error(`No intelligence piece found for slug: ${slug}`);
  return { meta };
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-CA", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function getTypeLabel(type: IntelligenceMeta["type"]): string {
  const labels: Record<IntelligenceMeta["type"], string> = {
    "architecture-read": "Architecture Read",
    "signal-brief": "Signal Brief",
    "structural-alert": "Structural Alert",
  };
  return labels[type];
}

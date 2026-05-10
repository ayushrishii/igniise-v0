import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { IntelligenceMeta } from "./types";

const CONTENT_DIR = path.join(process.cwd(), "content/intelligence");

export function getAllIntelligenceMeta(): IntelligenceMeta[] {
  const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".mdx"));

  return files
    .map((filename) => {
      const slug = filename.replace(/\.mdx$/, "");
      const raw = fs.readFileSync(path.join(CONTENT_DIR, filename), "utf-8");
      const { data } = matter(raw);
      return { slug, ...data } as IntelligenceMeta;
    })
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
}

export function getIntelligenceBySlug(slug: string): {
  meta: IntelligenceMeta;
  content: string;
} {
  const filepath = path.join(CONTENT_DIR, `${slug}.mdx`);
  const raw = fs.readFileSync(filepath, "utf-8");
  const { data, content } = matter(raw);
  return { meta: { slug, ...data } as IntelligenceMeta, content };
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

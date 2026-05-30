import type { MetadataRoute } from "next";

const BASE = "https://igniise.com";
const INTERNAL = process.env.BACKEND_INTERNAL_URL ?? "http://localhost:8001";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let slugs: string[] = [];
  try {
    const res = await fetch(`${INTERNAL}/api/intelligence`, { cache: "no-store" });
    if (res.ok) {
      const pieces = (await res.json()) as Array<{ slug: string }>;
      slugs = pieces.map((p) => p.slug);
    }
  } catch {
    /* sitemap still serves static routes */
  }

  const now = new Date();
  const staticRoutes = ["", "/intelligence", "/reading", "/thesis", "/about", "/subscribe", "/privacy", "/terms"].map(
    (path) => ({ url: `${BASE}${path}`, lastModified: now })
  );
  const intel = slugs.map((slug) => ({
    url: `${BASE}/intelligence/${slug}`,
    lastModified: now,
  }));

  return [...staticRoutes, ...intel];
}

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAllIntelligenceMeta, getIntelligenceBySlug } from "@/lib/content";
import IntelligenceReader from "@/components/IntelligenceReader";

// Static import map — @next/mdx requires statically analyzable imports
const mdxModules = {
  "the-architecture-read-strait-spread-structure": () =>
    import(
      "@/content/intelligence/the-architecture-read-strait-spread-structure.mdx"
    ),
  "signal-brief-fed-pivot-architecture": () =>
    import("@/content/intelligence/signal-brief-fed-pivot-architecture.mdx"),
  "structural-alert-family-governance-failure-modes": () =>
    import(
      "@/content/intelligence/structural-alert-family-governance-failure-modes.mdx"
    ),
} as const;

type Slug = keyof typeof mdxModules;

export async function generateStaticParams() {
  return getAllIntelligenceMeta().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!(slug in mdxModules)) return {};
  const { meta } = getIntelligenceBySlug(slug);
  return {
    title: `${meta.title} — igniise`,
    description: meta.excerpt,
  };
}

export default async function IntelligenceReaderPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!(slug in mdxModules)) notFound();

  const loader = mdxModules[slug as Slug];
  const [{ default: MDXContent }, { meta }] = await Promise.all([
    loader(),
    Promise.resolve({ meta: getIntelligenceBySlug(slug).meta }),
  ]);

  // Add JSON-LD structured data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: meta.title,
    description: meta.excerpt,
    datePublished: meta.publishedAt,
    dateModified: meta.updatedAt,
    author: { "@type": "Person", name: "igniise" },
    publisher: { "@type": "Organization", name: "igniise" },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <IntelligenceReader meta={meta}>
        <MDXContent />
      </IntelligenceReader>
    </>
  );
}

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getIntelligenceBySlug } from "@/lib/content";
import IntelligenceReader from "@/components/IntelligenceReader";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const piece = await getIntelligenceBySlug(slug);
  if (!piece) return {};
  return {
    title: `${piece.title} — igniise`,
    description: piece.excerpt,
  };
}

export default async function IntelligenceReaderPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const piece = await getIntelligenceBySlug(slug);
  if (!piece) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: piece.title,
    description: piece.excerpt,
    datePublished: piece.publishedAt,
    dateModified: piece.updatedAt ?? piece.publishedAt,
    author: { "@type": "Organization", name: "igniise" },
    publisher: { "@type": "Organization", name: "igniise" },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <IntelligenceReader meta={piece} body={piece.body} />
    </>
  );
}

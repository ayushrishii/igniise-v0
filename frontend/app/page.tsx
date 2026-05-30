import type { Metadata } from "next";
import Hero from "@/components/Hero";
import MarketSection from "@/components/market/MarketSection";
import ThesisBlock from "@/components/ThesisBlock";
import ReferenceLayer from "@/components/ReferenceLayer";
import IntelligencePreview from "@/components/IntelligencePreview";
import SubscribeSection from "@/components/SubscribeSection";

export const metadata: Metadata = {
  title: "igniise — Not managed. Engineered.",
  description:
    "A private intelligence house for sovereign-scale capital. Live cross-asset readings, architecture-grade research, and editorial intellectual property — read for regime, not noise.",
  openGraph: {
    title: "igniise — Not managed. Engineered.",
    description:
      "Reference-grade intelligence for sovereign-scale capital. Live cross-asset readings and architecture-grade editorial.",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
};

export default function Home() {
  return (
    <>
      <Hero />
      <MarketSection />
      <ThesisBlock />
      <ReferenceLayer />
      <IntelligencePreview />
      <SubscribeSection variant="embedded" source="home" />
    </>
  );
}

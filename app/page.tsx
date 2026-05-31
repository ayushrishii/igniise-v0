import type { Metadata } from "next";
import Hero from "@/components/Hero";
import ThesisBlock from "@/components/ThesisBlock";
import MacroTicker from "@/components/MacroTicker";
import IntelligencePreview from "@/components/IntelligencePreview";
import Manifesto from "@/components/Manifesto";
import SignalTaxonomy from "@/components/SignalTaxonomy";
import SubscribeSection from "@/components/SubscribeSection";

export const metadata: Metadata = {
  title: "igniise — Not managed. Engineered.",
  description:
    "Sovereign wealth editorial and intellectual property. Research on capital architecture, family governance, and the infrastructure of multi-generational wealth.",
  openGraph: {
    title: "igniise — Not managed. Engineered.",
    description: "Sovereign wealth editorial and intellectual property.",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
};

export default function Home() {
  return (
    <>
      <Hero />
      <ThesisBlock />
      <MacroTicker />
      <IntelligencePreview />
      <Manifesto />
      <SignalTaxonomy />
      <SubscribeSection variant="embedded" source="home" />
    </>
  );
}

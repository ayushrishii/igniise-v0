import type { Metadata } from "next";
import { spaceGrotesk, ledger, stackSansNotch } from "./fonts";
import PageShell from "@/components/PageShell";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://igniise.com"),
  title: "igniise — Not managed. Engineered.",
  description:
    "A private intelligence house for sovereign-scale capital. Live cross-asset readings, architecture-grade research, and editorial intellectual property.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en-CA"
      className={`${spaceGrotesk.variable} ${ledger.variable} ${stackSansNotch.variable}`}
    >
      <body className="font-sans bg-surface-0 text-text-primary">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-accent focus:text-surface-0 focus:font-sans focus:text-sm"
        >
          Skip to content
        </a>
        <SmoothScroll />
        <PageShell>{children}</PageShell>
      </body>
    </html>
  );
}

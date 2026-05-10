import type { Metadata } from "next";
import { spaceGrotesk, ledger, stackSansNotch } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "igniise — Not managed. Engineered.",
  description:
    "Sovereign wealth editorial and intellectual property.",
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
        {children}
      </body>
    </html>
  );
}

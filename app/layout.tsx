import type { Metadata } from "next";
import { spaceGrotesk, ledger, stackSansNotch } from "./fonts";
import PageShell from "@/components/PageShell";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";
import Preloader from "@/components/Preloader";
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
      suppressHydrationWarning
    >
      <head>
        {/* Pre-hydration theme application. Reads the user's saved choice and
            sets data-theme BEFORE first paint, so reloading on a user-chosen
            theme never flashes the OS preference. Must run synchronously
            (no defer/async). suppressHydrationWarning above lets React ignore
            the mismatch this script intentionally introduces. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`,
          }}
        />
        {/* Inlined cursor declaration so it applies before globals.css fetches.
            Without this, every page load (and every full navigation, e.g.
            subscribe form submit) flashes the OS cursor for one frame while
            the external stylesheet loads. */}
        <style
          dangerouslySetInnerHTML={{
            __html: `@media (hover: hover){html,body,*,*::before,*::after,*:hover,*:active,*:focus,*:focus-visible{cursor:url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIvPg==") 0 0,none !important}}`,
          }}
        />
      </head>
      <body className="font-sans bg-surface-0 text-text-primary">
        <Preloader />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-accent focus:text-surface-0 focus:font-sans focus:text-sm"
        >
          Skip to content
        </a>
        <SmoothScroll />
        <Cursor />
        <PageShell>{children}</PageShell>
      </body>
    </html>
  );
}

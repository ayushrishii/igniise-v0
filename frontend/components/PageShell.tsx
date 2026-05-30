"use client";
import { usePathname } from "next/navigation";
import Nav from "./Nav";
import Footer from "./Footer";
import FooterLogo from "./FooterLogo";
import Preloader from "./Preloader";
import CustomCursor from "./CustomCursor";

// FOOTER_LOGO_H must stay in sync with lg:h-[300px] in FooterLogo.tsx
const FOOTER_LOGO_H = 300;

export default function PageShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // The CMS console gets clean chrome — no marketing nav / footer / smooth-scroll.
  if (pathname?.startsWith("/admin")) {
    return (
      <main
        id="main-content"
        style={{ position: "relative", zIndex: 1, background: "var(--surface-1)", minHeight: "100vh" }}
      >
        {children}
      </main>
    );
  }

  return (
    <>
      <Preloader />
      <CustomCursor />
      {/* z-index: 1 stacking context covers the fixed FooterLogo (z-index: 0) */}
      <div style={{ position: "relative", zIndex: 1, background: "var(--surface-0)" }}>
        <Nav />
        <main id="main-content">{children}</main>
        <Footer />
      </div>
      {/* Fixed FooterLogo — always at viewport bottom, revealed when wrapper scrolls away */}
      <FooterLogo />
      {/* Spacer — desktop only, height matches FooterLogo, provides scroll room to reveal it */}
      <div className="hidden lg:block" style={{ height: FOOTER_LOGO_H }} aria-hidden="true" />
    </>
  );
}

import Link from "next/link";
import Logo from "./Logo";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/intelligence", label: "Intelligence" },
  { href: "/thesis", label: "Thesis" },
  { href: "/subscribe", label: "Subscribe" },
];

const EXTERNAL_LINKS = [
  { href: "https://substack.com", label: "Substack" },
  { href: "https://linkedin.com", label: "LinkedIn" },
  { href: "https://threads.net", label: "Threads" },
];

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

const WHITE = "#ffffff";
const WHITE_70 = "rgba(255,255,255,0.7)";
const WHITE_45 = "rgba(255,255,255,0.45)";
const WHITE_20 = "rgba(255,255,255,0.2)";
const NAVY = "#18206F";

export default function Footer() {
  return (
    <footer style={{ background: NAVY }}>
      {/* Outer shell — stacked on mobile, side-by-side from lg */}
      <div className="flex flex-col lg:flex-row">

        {/* ── Logo + wordmark ──
            Desktop (lg+): first / left, logo and wordmark side by side
            Mobile: last / bottom, logo and wordmark stacked vertically */}
        <div className="order-last lg:order-first flex flex-col lg:flex-row items-start lg:items-center gap-4 lg:gap-6 p-10 lg:p-12 shrink-0">
          <Logo size={225} as="link" color={WHITE} />
          <Link
            href="/"
            className="font-display font-bold tracking-tight transition-opacity duration-300 hover:opacity-70 whitespace-nowrap"
            style={{
              color: WHITE,
              fontSize: "clamp(56px, 8vw, 113px)",
              lineHeight: 1,
            }}
          >
            igniise
          </Link>
        </div>

        {/* ── Right area: columns + blurb + bottom bar ── */}
        <div className="flex flex-col flex-1">

          {/* Grid section
              Mobile (1 col):     Navigate → Follow → Legal → Blurb (order-last)
              Tablet (sm, 3 col): Navigate | Follow | Legal in a row, Blurb spans below
              Desktop (lg, 4 col): Blurb (lg:order-first) | Navigate | Follow | Legal */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-10 p-10 lg:p-12 flex-1 items-start">

            {/* Blurb — after cols on mobile/tablet, before cols on desktop */}
            <div className="order-last sm:col-span-3 lg:col-span-1 lg:order-first">
              <p className="font-serif text-[15px] leading-[1.8]" style={{ color: WHITE_70 }}>
                Intelligence architecture for principals whose capital and conviction outlast cycles.
              </p>
            </div>

            {/* Navigate */}
            <div className="flex flex-col gap-4">
              <p className="font-sans text-[10px] uppercase tracking-[0.2em]" style={{ color: WHITE_45 }}>
                Navigate
              </p>
              <nav aria-label="Footer navigation">
                <ul className="flex flex-col gap-3">
                  {NAV_LINKS.map(({ href, label }) => (
                    <li key={href}>
                      <Link href={href} className="font-sans text-[13px] transition-opacity duration-300 hover:opacity-70" style={{ color: WHITE_70 }}>
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            {/* Follow */}
            <div className="flex flex-col gap-4">
              <p className="font-sans text-[10px] uppercase tracking-[0.2em]" style={{ color: WHITE_45 }}>
                Follow
              </p>
              <ul className="flex flex-col gap-3">
                {EXTERNAL_LINKS.map(({ href, label }) => (
                  <li key={href}>
                    <a href={href} target="_blank" rel="noopener noreferrer" className="font-sans text-[13px] transition-opacity duration-300 hover:opacity-70" style={{ color: WHITE_70 }}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div className="flex flex-col gap-4">
              <p className="font-sans text-[10px] uppercase tracking-[0.2em]" style={{ color: WHITE_45 }}>
                Legal
              </p>
              <ul className="flex flex-col gap-3">
                {LEGAL_LINKS.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className="font-sans text-[13px] transition-opacity duration-300 hover:opacity-70" style={{ color: WHITE_70 }}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-10 lg:px-12 py-5"
            style={{ borderTop: `1px solid ${WHITE_20}` }}
          >
            <p className="font-sans text-[10px] uppercase tracking-[0.15em]" style={{ color: WHITE_45 }}>
              © 2026 Igniise Capital Intelligence Inc.
            </p>
            <p className="font-sans text-[10px] uppercase tracking-[0.12em]" style={{ color: WHITE_45 }}>
              No published piece constitutes investment advice.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

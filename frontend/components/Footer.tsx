import Link from "next/link";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/intelligence", label: "Intelligence" },
  { href: "/thesis", label: "Thesis" },
  { href: "/about", label: "About" },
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

const WHITE_70 = "rgba(255,255,255,0.7)";
const WHITE_45 = "rgba(255,255,255,0.45)";
const WHITE_20 = "rgba(255,255,255,0.2)";
const NAVY = "#18206F";

export default function Footer() {
  return (
    <footer style={{ background: NAVY }}>
      {/* Blurb + three columns
          Mobile (1 col):     Navigate → Follow → Legal → Blurb (order-last)
          Tablet (sm, 3 col): columns in a row, blurb spanning below
          Desktop (lg, 4 col): Blurb | Navigate | Follow | Legal */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-10 p-10 lg:p-12">

        {/* Blurb */}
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
    </footer>
  );
}

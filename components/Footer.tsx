import Link from "next/link";
import GoldRule from "./GoldRule";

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

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="border-t"
      style={{ borderColor: "var(--hairline)" }}
    >
      <div className="mx-auto w-full max-w-section px-6 md:px-12 lg:px-16 xl:px-20">
        {/* Main columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 py-16">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1 flex flex-col gap-4">
            <p className="font-display font-semibold text-text-primary text-lg tracking-tight">
              igniise
            </p>
            <GoldRule width={32} />
            <p className="font-sans text-[12px] text-text-muted leading-relaxed max-w-[200px]">
              Sovereign wealth editorial and intellectual property.
            </p>
          </div>

          {/* Routes */}
          <div className="flex flex-col gap-4">
            <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-text-faint">
              Navigate
            </p>
            <nav aria-label="Footer navigation">
              <ul className="flex flex-col gap-3">
                {NAV_LINKS.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="font-sans text-[13px] text-text-secondary hover:text-accent transition-colors duration-300"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* External */}
          <div className="flex flex-col gap-4">
            <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-text-faint">
              Follow
            </p>
            <ul className="flex flex-col gap-3">
              {EXTERNAL_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-sans text-[13px] text-text-secondary hover:text-accent transition-colors duration-300"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div className="flex flex-col gap-4">
            <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-text-faint">
              Legal
            </p>
            <ul className="flex flex-col gap-3">
              {LEGAL_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="font-sans text-[13px] text-text-secondary hover:text-accent transition-colors duration-300"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-6 border-t"
          style={{ borderColor: "var(--hairline)" }}
        >
          <p className="font-sans text-[11px] text-text-faint">
            © {year} igniise. All rights reserved.
          </p>
          <p className="font-serif italic text-[13px] text-text-muted">
            igniise — Not managed. Engineered.
          </p>
        </div>
      </div>
    </footer>
  );
}

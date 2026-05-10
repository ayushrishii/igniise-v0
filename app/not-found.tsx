import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent mb-6">
        404
      </p>
      <h1 className="font-display font-semibold text-[clamp(24px,4vw,40px)] leading-[1.2] tracking-tight text-text-primary mb-4 max-w-[480px]">
        The architecture has no entry at this address.
      </h1>
      <p className="font-serif text-[16px] text-text-muted mb-10 max-w-[360px] leading-relaxed">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="font-sans text-[11px] uppercase tracking-[0.18em] text-accent hover:underline"
      >
        Return home →
      </Link>
    </div>
  );
}

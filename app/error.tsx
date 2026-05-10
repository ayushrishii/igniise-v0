"use client";
import Link from "next/link";

export default function Error() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-accent mb-6">
        500
      </p>
      <h1 className="font-display font-semibold text-[clamp(24px,4vw,40px)] leading-[1.2] tracking-tight text-text-primary mb-4 max-w-[480px]">
        A component failed. Not the thesis. The system.
      </h1>
      <p className="font-serif text-[16px] text-text-muted mb-10 max-w-[360px] leading-relaxed">
        Something went wrong on our end. The architecture remains intact.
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

import type { MDXComponents } from "mdx/types";
import Link from "next/link";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: ({ children }) => (
      <h1 className="font-display font-semibold text-[clamp(32px,5vw,52px)] leading-[1.15] tracking-tight text-text-primary mb-10">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="font-display font-medium text-[clamp(22px,3vw,32px)] leading-[1.25] tracking-tight text-text-primary mt-12 mb-5">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="font-sans font-medium text-[13px] tracking-[0.15em] uppercase text-accent mt-10 mb-3">
        {children}
      </h3>
    ),
    p: ({ children }) => (
      <p className="font-serif text-[clamp(17px,1.4vw,19px)] leading-[1.8] text-text-primary mb-6">
        {children}
      </p>
    ),
    strong: ({ children }) => (
      <strong className="font-sans font-medium text-text-primary">
        {children}
      </strong>
    ),
    em: ({ children }) => (
      <em className="font-serif italic">{children}</em>
    ),
    blockquote: ({ children }) => (
      <blockquote
        className="border-l-2 pl-6 my-10 font-display font-medium italic text-[clamp(20px,2.5vw,26px)] leading-[1.5] text-text-primary"
        style={{ borderColor: "var(--accent)" }}
      >
        {children}
      </blockquote>
    ),
    hr: () => (
      <div
        className="flex items-center justify-center my-12"
        aria-hidden="true"
      >
        <span className="text-text-faint">•</span>
      </div>
    ),
    a: ({ href, children }) => (
      <Link
        href={href ?? "#"}
        className="text-accent underline decoration-accent/40 hover:decoration-accent transition-all duration-300"
      >
        {children}
      </Link>
    ),
    code: ({ children }) => (
      <code
        className="font-sans text-[13px] px-1.5 py-0.5 rounded text-accent"
        style={{ background: "var(--accent-faint)" }}
      >
        {children}
      </code>
    ),
    ...components,
  };
}

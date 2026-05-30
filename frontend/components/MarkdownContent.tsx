import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";

/** Renders CMS markdown bodies with the igniise editorial type scale. */
const components: Components = {
  h1: ({ children }) => (
    <h1 className="font-display font-bold text-[clamp(28px,4vw,44px)] leading-[1.15] tracking-tight text-text-primary mb-8">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="font-display font-semibold text-[clamp(22px,3vw,32px)] leading-[1.2] tracking-tight text-text-primary mt-12 mb-5">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="font-display font-semibold text-[clamp(18px,2vw,24px)] leading-[1.3] tracking-tight text-text-primary mt-10 mb-4">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="font-serif text-[clamp(17px,1.4vw,20px)] leading-[1.85] text-text-primary mb-6">
      {children}
    </p>
  ),
  strong: ({ children }) => (
    <strong className="font-medium text-text-primary">{children}</strong>
  ),
  em: ({ children }) => <em className="font-serif italic">{children}</em>,
  blockquote: ({ children }) => (
    <blockquote
      className="border-l-2 pl-6 my-10 font-serif italic text-[clamp(20px,2.5vw,28px)] leading-[1.5] text-text-secondary"
      style={{ borderColor: "var(--accent)" }}
    >
      {children}
    </blockquote>
  ),
  ul: ({ children }) => (
    <ul className="list-disc pl-6 mb-6 flex flex-col gap-2 font-serif text-[clamp(16px,1.3vw,19px)] leading-[1.8] text-text-primary">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-6 mb-6 flex flex-col gap-2 font-serif text-[clamp(16px,1.3vw,19px)] leading-[1.8] text-text-primary">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-1">{children}</li>,
  hr: () => (
    <div className="flex items-center justify-center my-12" aria-hidden="true">
      <span className="text-accent">·</span>
    </div>
  ),
  a: ({ href, children }) => (
    <Link
      href={href ?? "#"}
      className="link-sweep relative text-accent hover:text-accent-secondary transition-colors duration-300"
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
};

export default function MarkdownContent({ body }: { body: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {body}
    </ReactMarkdown>
  );
}

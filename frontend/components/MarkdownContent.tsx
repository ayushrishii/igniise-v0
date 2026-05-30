import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";
import KpiCards from "./intel/KpiCards";
import IntelChart from "./intel/IntelChart";
import Callout from "./intel/Callout";
import DataTable from "./intel/DataTable";

/** Extract plain text from rendered children — used to mint heading anchor ids. */
function textOf(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (typeof node === "object" && "props" in node) {
    return textOf((node as { props?: { children?: React.ReactNode } }).props?.children);
  }
  return "";
}

function slugId(node: React.ReactNode): string {
  return textOf(node)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * Institutional blocks authored as fenced code in the Markdown body, e.g.:
 *   ```kpi      { "items": [...] }
 *   ```chart    { "symbol": "BZ=F", "range": "6mo", "kind": "area" }
 *   ```callout  { "tone": "alert", "title": "...", "body": "..." }
 *   ```table    { "columns": [...], "rows": [...] }
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
const BLOCKS: Record<string, (data: any) => React.ReactNode> = {
  kpi: (d) => <KpiCards items={d.items ?? []} />,
  chart: (d) => <IntelChart {...d} />,
  callout: (d) => <Callout tone={d.tone} title={d.title} body={d.body} />,
  table: (d) => <DataTable columns={d.columns ?? []} rows={d.rows ?? []} caption={d.caption} />,
};
/* eslint-enable @typescript-eslint/no-explicit-any */

const components: Components = {
  h1: ({ children }) => (
    <h1 id={slugId(children)} className="font-display font-bold text-[clamp(28px,4vw,44px)] leading-[1.15] tracking-tight text-text-primary mb-8">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 id={slugId(children)} className="font-display font-semibold text-[clamp(22px,3vw,32px)] leading-[1.2] tracking-tight text-text-primary mt-12 mb-5 scroll-mt-[120px]">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 id={slugId(children)} className="font-display font-semibold text-[clamp(18px,2vw,24px)] leading-[1.3] tracking-tight text-text-primary mt-10 mb-4 scroll-mt-[120px]">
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
  // `pre` is a transparent pass-through so block-level intel components render in the article flow.
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children }) => {
    const lang = /language-(\w+)/.exec(className ?? "")?.[1];
    if (lang && BLOCKS[lang]) {
      const raw = (Array.isArray(children) ? children.join("") : String(children ?? "")).replace(/\n$/, "");
      try {
        return <>{BLOCKS[lang]!(JSON.parse(raw))}</>;
      } catch {
        // malformed JSON — fall through to a plain code block below
      }
    }
    if (lang) {
      return (
        <pre
          className="my-6 p-4 overflow-x-auto border font-mono text-[13px] leading-[1.6] text-text-primary"
          style={{ borderColor: "var(--hairline)", background: "var(--surface-1)" }}
        >
          <code>{children}</code>
        </pre>
      );
    }
    return (
      <code
        className="font-sans text-[13px] px-1.5 py-0.5 rounded text-accent"
        style={{ background: "var(--accent-faint)" }}
      >
        {children}
      </code>
    );
  },
};

export default function MarkdownContent({ body }: { body: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {body}
    </ReactMarkdown>
  );
}

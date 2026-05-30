"use client";
import { useEffect, useState } from "react";

interface Heading {
  id: string;
  text: string;
  level: number;
}

/** Sticky table-of-contents with scroll-spy, built from the rendered article headings. */
export default function TableOfContents({ targetId = "article-body" }: { targetId?: string }) {
  const [items, setItems] = useState<Heading[]>([]);
  const [active, setActive] = useState("");

  useEffect(() => {
    const root = document.getElementById(targetId);
    if (!root) return;
    const hs = Array.from(root.querySelectorAll("h2, h3")) as HTMLElement[];
    const list = hs
      .map((h) => ({ id: h.id, text: h.textContent || "", level: h.tagName === "H3" ? 3 : 2 }))
      .filter((h) => h.id);
    setItems(list);

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive((e.target as HTMLElement).id);
        });
      },
      { rootMargin: "-10% 0px -75% 0px", threshold: 0 }
    );
    hs.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [targetId]);

  if (items.length < 2) return null;

  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav data-testid="table-of-contents" className="hidden lg:block sticky top-[120px] self-start">
      <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-text-faint mb-4">On this page</p>
      <ul className="flex flex-col gap-2.5 border-l" style={{ borderColor: "var(--hairline)" }}>
        {items.map((h) => (
          <li key={h.id} style={{ paddingLeft: h.level === 3 ? 24 : 14 }}>
            <button
              type="button"
              data-testid={`toc-item-${h.id}`}
              onClick={() => go(h.id)}
              className="text-left font-sans text-[12px] leading-[1.45] transition-colors duration-200 hover:text-accent"
              style={{ color: active === h.id ? "var(--accent)" : "var(--text-muted)" }}
            >
              {h.text}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

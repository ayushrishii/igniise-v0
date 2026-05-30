"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const EASE = [0.16, 1, 0.3, 1] as const;

const MOTION_TAGS = {
  span: motion.span,
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  p: motion.p,
} as const;

interface Props {
  text: string;
  className?: string;
  as?: keyof typeof MOTION_TAGS;
  delay?: number;
}

/**
 * Character-by-character reveal (typewriter-style) using a Framer Motion stagger.
 * Falls back to static text under prefers-reduced-motion. Accessible label preserved.
 * Reduced-motion is resolved after mount so SSR and first client render match (no hydration error).
 */
export default function Typewriter({ text, className, as = "span", delay = 0 }: Props) {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  if (reduced) {
    const Tag = as;
    return <Tag className={className}>{text}</Tag>;
  }

  const Comp = MOTION_TAGS[as];
  const chars = Array.from(text);

  return (
    <Comp
      className={className}
      aria-label={text}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.6 }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: 0.02, delayChildren: delay } },
      }}
    >
      {chars.map((c, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          style={{ display: "inline-block", whiteSpace: "pre" }}
          variants={{
            hidden: { opacity: 0, y: 7 },
            show: { opacity: 1, y: 0, transition: { duration: 0.34, ease: EASE } },
          }}
        >
          {c}
        </motion.span>
      ))}
    </Comp>
  );
}

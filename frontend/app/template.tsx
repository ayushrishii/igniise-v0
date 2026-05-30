"use client";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";

/**
 * Route enter transition — opacity only (never transform, so it can't create a
 * containing block that would trap the fixed-position drill-down modal/nav).
 * The CMS console opts out.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return <>{children}</>;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

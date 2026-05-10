import Link from "next/link";
import fs from "fs";
import path from "path";

interface LogoProps {
  size?: number;
  as?: "link" | "span";
  ariaLabel?: string;
}

export default function Logo({
  size = 160,
  as = "link",
  ariaLabel = "igniise — home",
}: LogoProps) {
  const svgContent = fs.readFileSync(
    path.join(process.cwd(), "public/logo.svg"),
    "utf-8"
  );

  // Preserve fill and mix-blend-mode — only update dimensions.
  // The SVG uses fill="white" + mix-blend-mode:exclusion, which
  // renders white on dark and near-black on light automatically.
  const aspectRatio = 692 / 346; // original viewBox ratio
  const height = Math.round(size / aspectRatio);

  const svgWithSize = svgContent
    .replace(/width="[^"]*"/, `width="${size}"`)
    .replace(/height="[^"]*"/, `height="${height}"`);

  const inner = (
    <span
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: svgWithSize }}
    />
  );

  if (as === "link") {
    return (
      <Link href="/" aria-label={ariaLabel}>
        {inner}
      </Link>
    );
  }

  return <span aria-label={ariaLabel}>{inner}</span>;
}

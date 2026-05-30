interface GoldRuleProps {
  width?: number;
  orientation?: "horizontal" | "vertical";
  gradient?: boolean;
  className?: string;
}

export default function GoldRule({
  width = 40,
  orientation = "horizontal",
  gradient = false,
  className = "",
}: GoldRuleProps) {
  const style =
    orientation === "horizontal"
      ? {
          width: `${width}px`,
          height: "1px",
          background: gradient
            ? "linear-gradient(to right, var(--accent), transparent)"
            : "var(--accent)",
        }
      : {
          width: "1px",
          height: `${width}px`,
          background: gradient
            ? "linear-gradient(to bottom, var(--accent), transparent)"
            : "var(--accent)",
        };

  return <div style={style} className={className} aria-hidden="true" />;
}

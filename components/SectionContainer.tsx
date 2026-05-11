interface SectionContainerProps {
  children: React.ReactNode;
  maxWidth?: string;
  className?: string;
}

export default function SectionContainer({
  children,
  maxWidth = "",
  className = "",
}: SectionContainerProps) {
  return (
    <div
      className={`w-full ${maxWidth} ${maxWidth ? "mx-auto" : ""} ${className}`}
      style={{
        paddingLeft: "clamp(48px, 8vw, 120px)",
        paddingRight: "clamp(48px, 8vw, 120px)",
      }}
    >
      {children}
    </div>
  );
}

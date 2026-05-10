interface SectionContainerProps {
  children: React.ReactNode;
  maxWidth?: "max-w-reader" | "max-w-reader-wide" | "max-w-section";
  className?: string;
}

export default function SectionContainer({
  children,
  maxWidth = "max-w-section",
  className = "",
}: SectionContainerProps) {
  return (
    <div
      className={`mx-auto w-full ${maxWidth} px-6 md:px-12 lg:px-16 xl:px-20 ${className}`}
    >
      {children}
    </div>
  );
}

import { cn } from "@/lib/utils";

export function SectionLabel({
  children,
  className,
  tone = "default",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "default" | "muted";
}) {
  return (
    <span
      className={cn(
        "eyebrow",
        tone === "muted" && "text-[var(--text-tertiary)]",
        className
      )}
    >
      {children}
    </span>
  );
}

export function Divider({ className }: { className?: string }) {
  return <hr className={cn("hairline", className)} />;
}

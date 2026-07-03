import { cn } from "@/lib/utils";

interface GrooveDividerProps {
  className?: string;
  /** optional centered label sitting on the groove line */
  label?: string;
}

/**
 * A physical groove divider: 1px line with a groove shadow (light on top,
 * dark on bottom — like a physical groove milled into the panel).
 */
export function GrooveDivider({ className, label }: GrooveDividerProps) {
  if (label) {
    return (
      <div
        className={cn("relative flex items-center w-full", className)}
        role="separator"
      >
        <div className="solari-groove flex-1" />
        <span className="px-3 text-[10px] tracking-[0.3em] uppercase text-amber-dim bg-[#1a1a1a] relative z-10">
          {label}
        </span>
        <div className="solari-groove flex-1" />
      </div>
    );
  }
  return <div className={cn("solari-groove w-full", className)} role="separator" />;
}

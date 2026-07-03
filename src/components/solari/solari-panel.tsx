import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface SolariPanelProps {
  children: ReactNode;
  className?: string;
  /** use the deeper, more recessed variant for the main display */
  deep?: boolean;
  /** wrap with an ambient amber glow behind the panel */
  glow?: boolean;
  /** optional heading bar rendered on top of the panel */
  title?: string;
  titleRight?: ReactNode;
}

/**
 * Recessed display housing: dark rectangle with a 1px border, an inset
 * box-shadow (recessed look) and subtle horizontal vent lines in the bg.
 */
export function SolariPanel({
  children,
  className,
  deep = false,
  glow = false,
  title,
  titleRight,
}: SolariPanelProps) {
  return (
    <div className={cn("relative", glow && "solari-glow", className)}>
      <div className={cn(deep ? "solari-panel-deep" : "solari-panel", "p-4 sm:p-6")}>
        {title && (
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs tracking-[0.25em] uppercase text-amber-dim">
              {title}
            </h3>
            {titleRight}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

"use client";

import { forwardRef, ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type FlapButtonVariant = "default" | "primary" | "danger" | "ghost";
export type FlapButtonSize = "sm" | "md" | "lg";

interface FlapButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: FlapButtonVariant;
  size?: FlapButtonSize;
}

const sizeClasses: Record<FlapButtonSize, string> = {
  sm: "h-8 px-3 text-[11px]",
  md: "h-10 px-5 text-xs",
  lg: "h-12 px-7 text-sm",
};

/**
 * A button styled as a single flap row: dark background, amber text, lightens
 * slightly on hover as if the flap is being pressed.
 */
export const FlapButton = forwardRef<HTMLButtonElement, FlapButtonProps>(
  ({ className, variant = "default", size = "md", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "solari-btn",
          sizeClasses[size],
          variant === "primary" && "solari-btn-primary",
          variant === "danger" && "solari-btn-danger",
          variant === "ghost" &&
            "border-transparent bg-transparent shadow-none text-amber-dim hover:text-amber-glow hover:bg-transparent",
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
FlapButton.displayName = "FlapButton";

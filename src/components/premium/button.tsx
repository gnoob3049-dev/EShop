"use client";

import { forwardRef, ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type PremiumVariant =
  | "primary"
  | "accent"
  | "outline"
  | "ghost"
  | "link";
export type PremiumSize = "sm" | "md" | "lg";

interface PremiumButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PremiumVariant;
  size?: PremiumSize;
}

const variantClass: Record<PremiumVariant, string> = {
  primary: "btn-primary",
  accent: "btn-accent",
  outline: "btn-outline",
  ghost: "btn-ghost",
  link: "btn-link",
};

const sizeClass: Record<PremiumSize, string> = {
  sm: "btn-sm",
  md: "btn-md",
  lg: "btn-lg",
};

/**
 * Premium minimalist button. Pill-shaped, generous padding, smooth 300ms
 * transitions. Primary (charcoal) inverts to outline on hover; accent (sage)
 * is reserved for the single most important action per context.
 */
export const PremiumButton = forwardRef<
  HTMLButtonElement,
  PremiumButtonProps
>(({ className, variant = "primary", size = "md", children, ...props }, ref) => {
  return (
    <button
      ref={ref}
      className={cn(
        "btn-base",
        variantClass[variant],
        sizeClass[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
});
PremiumButton.displayName = "PremiumButton";

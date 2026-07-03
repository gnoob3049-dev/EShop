"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface FlapTextProps {
  text: string;
  className?: string;
  /** delay before the first character starts flipping (seconds) */
  delay?: number;
  /** stagger between characters (seconds) */
  stagger?: number;
  /** duration of each character flip (seconds) */
  duration?: number;
  /** re-run the animation when `text` changes */
  keyOnText?: boolean;
}

/**
 * Character-by-character flip animation. Each letter starts rotated on the X
 * axis and flips down into place with a slight stagger. Pure text (no housing).
 */
export function FlapText({
  text,
  className,
  delay = 0,
  stagger = 0.045,
  duration = 0.55,
  keyOnText = true,
}: FlapTextProps) {
  const chars = Array.from(text);
  return (
    <span
      key={keyOnText ? text : undefined}
      className={cn("inline-block", className)}
      style={{ perspective: "600px" }}
      aria-label={text}
    >
      {chars.map((char, i) => (
        <motion.span
          key={`${char}-${i}`}
          className="inline-block"
          style={{ transformOrigin: "center center", whiteSpace: "pre" }}
          initial={{ rotateX: -90, opacity: 0 }}
          animate={{ rotateX: 0, opacity: 1 }}
          transition={{
            delay: delay + i * stagger,
            duration,
            ease: [0.34, 0.04, 0.18, 1],
          }}
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </span>
  );
}

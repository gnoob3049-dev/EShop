"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Eased count-up hook. Returns the integer currently displayed. */
function useCountUp(target: number, duration: number, start: boolean) {
  const [value, setValue] = useState(0);
  const startedRef = useRef(false);
  useEffect(() => {
    if (!start || startedRef.current) return;
    startedRef.current = true;
    let raf = 0;
    const startTime = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, start]);
  return value;
}

interface StatNumberProps {
  value: number;
  /** count-up duration in ms */
  duration?: number;
  className?: string;
  prefix?: string;
  suffix?: string;
  /** pad with leading zeros to this many digits */
  digits?: number;
  /** delay before count starts (ms) */
  startDelay?: number;
  /** when false, jump straight to value with no animation */
  animate?: boolean;
}

/**
 * A row of "digit housings" — small dark boxes with borders — that count up to
 * `value` with a flip animation on each digit change.
 */
export function StatNumber({
  value,
  duration = 1300,
  className,
  prefix,
  suffix,
  digits,
  startDelay = 150,
  animate = true,
}: StatNumberProps) {
  const [start, setStart] = useState(false);
  useEffect(() => {
    if (!animate) return;
    const t = setTimeout(() => setStart(true), startDelay);
    return () => clearTimeout(t);
  }, [animate, startDelay]);

  // Hook is always called (rules-of-hooks). When not animating we ignore its
  // result and display the target value directly.
  const countUpValue = useCountUp(value, duration, start);
  const display = animate ? countUpValue : value;
  const str = digits ? String(display).padStart(digits, "0") : String(display);

  return (
    <span
      className={cn("inline-flex items-center", className)}
      style={{ gap: "3px", perspective: "500px" }}
      aria-label={`${prefix ?? ""}${value}${suffix ?? ""}`}
    >
      {prefix && (
        <span className="text-amber-glow" style={{ marginRight: "2px" }}>
          {prefix}
        </span>
      )}
      {str.split("").map((d, i) => (
        <span
          key={i}
          className="solari-flap text-amber-glow"
          style={{
            width: "1em",
            height: "1.35em",
            fontSize: "1em",
            lineHeight: 1,
          }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={d}
              className="inline-block"
              style={{ transformOrigin: "center center" }}
              initial={{ rotateX: -90, opacity: 0 }}
              animate={{ rotateX: 0, opacity: 1 }}
              exit={{ rotateX: 90, opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              {d}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
      {suffix && (
        <span className="text-amber-glow" style={{ marginLeft: "2px" }}>
          {suffix}
        </span>
      )}
    </span>
  );
}

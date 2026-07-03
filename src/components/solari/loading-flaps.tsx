"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const FLAP_CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@*+=/<>".split("");

function randomChar() {
  return FLAP_CHARS[Math.floor(Math.random() * FLAP_CHARS.length)];
}

interface LoadingFlapsProps {
  text: string;
  /** total settle time in ms */
  duration?: number;
  className?: string;
  /** render each character inside a flap housing box */
  housed?: boolean;
  /** re-run when text changes */
  keyOnText?: boolean;
}

/**
 * A row of flaps that cycles through random characters before settling on the
 * final text. The classic split-flap "loading" behaviour.
 */
export function LoadingFlaps({
  text,
  duration = 1400,
  className,
  housed = false,
  keyOnText = true,
}: LoadingFlapsProps) {
  const chars = Array.from(text);
  const [display, setDisplay] = useState<string[]>(
    chars.map((c) => (c === " " ? " " : randomChar()))
  );
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const maxCycles = 9;
    const intervalMs = Math.max(60, duration / maxCycles);
    let cycle = 0;
    setSettled(false);
    setDisplay(chars.map((c) => (c === " " ? " " : randomChar())));

    const id = setInterval(() => {
      cycle++;
      if (cycle >= maxCycles) {
        setDisplay(chars);
        setSettled(true);
        clearInterval(id);
        return;
      }
      setDisplay(chars.map((c) => (c === " " ? " " : randomChar())));
    }, intervalMs);

    return () => clearInterval(id);
  }, [text, duration]);

  return (
    <span
      key={keyOnText ? text : undefined}
      className={cn("inline-flex", className)}
      style={{ perspective: "500px", gap: housed ? "3px" : 0 }}
      aria-label={text}
    >
      {display.map((c, i) => (
        <FlapChar key={i} char={c} settled={settled} housed={housed} />
      ))}
    </span>
  );
}

function FlapChar({
  char,
  settled,
  housed,
}: {
  char: string;
  settled: boolean;
  housed: boolean;
}) {
  if (housed) {
    return (
      <span
        className={cn(
          "solari-flap text-amber-glow inline-flex items-center justify-center",
          settled ? "text-amber-bright" : "text-amber-dim"
        )}
        style={{ width: "1em", height: "1.35em", fontSize: "1em", lineHeight: 1 }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={char}
            className="inline-block"
            style={{ transformOrigin: "center center" }}
            initial={{ rotateX: -90, opacity: 0 }}
            animate={{ rotateX: 0, opacity: 1 }}
            exit={{ rotateX: 90, opacity: 0 }}
            transition={{ duration: 0.12, ease: "easeOut" }}
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        </AnimatePresence>
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-block",
        settled ? "text-amber-glow" : "text-amber-dim"
      )}
      style={{ whiteSpace: "pre" }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={char}
          className="inline-block"
          style={{ transformOrigin: "center center" }}
          initial={{ rotateX: -90, opacity: 0 }}
          animate={{ rotateX: 0, opacity: 1 }}
          exit={{ rotateX: 90, opacity: 0 }}
          transition={{ duration: 0.12, ease: "easeOut" }}
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

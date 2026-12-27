"use client";

import { useEffect, useRef } from "react";
import { animate, useReducedMotionConfig } from "motion/react";
import { countTransition } from "@/lib/motion";
import { useI18n } from "@/i18n/LocaleProvider";

type CountUpProps = {
  value: number;
  className?: string;
};

/**
 * A number that counts to its value. Screen readers get the final value at once; only the
 * visible digits move. They are written straight to the DOM, so counting never re-renders.
 */
export function CountUp({ value, className }: CountUpProps) {
  const { formatNumber } = useI18n();
  const reducedMotion = useReducedMotionConfig();
  const digits = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);

  useEffect(() => {
    const show = (current: number) => {
      shown.current = current;
      if (digits.current) {
        digits.current.textContent = formatNumber(Math.round(current));
      }
    };

    if (reducedMotion) {
      show(value);
      return;
    }

    show(shown.current);
    const controls = animate(shown.current, value, { ...countTransition, onUpdate: show });
    return () => controls.stop();
  }, [value, reducedMotion, formatNumber]);

  return (
    <span className={`tabular-nums ${className ?? ""}`}>
      <span className="sr-only">{formatNumber(value)}</span>
      <span ref={digits} aria-hidden="true" />
    </span>
  );
}

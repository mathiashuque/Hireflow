"use client";

import { useEffect, useRef, useState } from "react";
import { LayoutGroup, motion, useInView } from "motion/react";
import { enterTransition, springTransition } from "@/lib/motion";
import { DEMO_STAGES, DEMO_STEPS, demoFrame } from "@/lib/pipelineDemo";
import { STAGE_STYLES } from "@/lib/stageStyles";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { useI18n } from "@/i18n/LocaleProvider";

const STEP_MS = 1600;

/** Bar lengths standing in for candidate details, so the demo invents no people. */
const LINE_WIDTH: Record<string, string> = { a: "w-4/5", b: "w-3/5", c: "w-full", d: "w-2/3", e: "w-3/4" };

/**
 * A small hiring board that plays by itself: cards travel from Applied to Offer, then it starts
 * over. Decorative, so hidden from screen readers; it rests off screen and in hidden tabs.
 */
export function PipelineDemo() {
  const { dict } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [ticks, setTicks] = useState(0);
  const [paused, setPaused] = useState(false);
  const playing = inView && !paused && !reducedMotion;

  useEffect(() => {
    if (!playing) {
      return;
    }
    const timer = setInterval(() => {
      if (!document.hidden) {
        setTicks((current) => current + 1);
      }
    }, STEP_MS);
    return () => clearInterval(timer);
  }, [playing]);

  const frame = demoFrame(ticks);
  const round = Math.floor(ticks / DEMO_STEPS);

  return (
    <div ref={root} className="relative rounded-xl border border-border bg-surface p-4 sm:p-6">
      <div aria-hidden="true">
        <div className="flex items-center gap-3 pr-10">
          <p className="truncate font-semibold text-text-primary">{dict.landing.previewJobTitle}</p>
          <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success-text">
            {dict.landing.previewJobStatus}
          </span>
        </div>

        {/* A new round is a new board that fades in, so cards never slide backwards. */}
        <motion.div
          key={round}
          initial={round === 0 ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={enterTransition}
          className="mt-6 grid min-h-56 grid-cols-4 gap-2 sm:gap-3"
        >
          <LayoutGroup id={`demo-${round}`}>
            {DEMO_STAGES.map((stage) => (
              <div key={stage} data-demo-stage={stage} className="min-w-0">
                <div className={`h-1 rounded-full ${STAGE_STYLES[stage].fill}`} />
                <p className="mt-2 truncate text-[11px] font-medium text-text-secondary sm:text-xs">
                  {dict.statuses.candidateStage[stage]}
                </p>
                <ul className="mt-3 flex flex-col gap-2">
                  {frame[stage].map((id) => (
                    <motion.li
                      key={id}
                      layout
                      layoutId={id}
                      transition={springTransition}
                      className="flex h-12 items-center gap-2 rounded-lg border border-border bg-canvas px-2"
                    >
                      <span className={`size-5 shrink-0 rounded-full text-surface sm:size-6 ${STAGE_STYLES[stage].fill}`}>
                        {stage === "Offer" ? (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="m8 12.5 2.7 2.7L16 9.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        ) : null}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <span className={`h-1.5 rounded-full bg-border-strong ${LINE_WIDTH[id]}`} />
                        <span className="h-1.5 w-1/2 rounded-full bg-border" />
                      </span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            ))}
          </LayoutGroup>
        </motion.div>
      </div>

      {reducedMotion ? null : (
        <button
          type="button"
          onClick={() => setPaused((current) => !current)}
          aria-label={paused ? dict.landing.playDemo : dict.landing.pauseDemo}
          className="absolute top-3 right-3 inline-flex size-9 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary sm:top-5 sm:right-5"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
            {paused ? <path d="M8 5.5v13l10.5-6.5z" /> : <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />}
          </svg>
        </button>
      )}
    </div>
  );
}

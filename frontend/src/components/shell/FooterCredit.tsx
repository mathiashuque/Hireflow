"use client";

import { CANDIDATE_STAGES } from "@/lib/api/candidates";
import { STAGE_STYLES } from "@/lib/stageStyles";
import { useI18n } from "@/i18n/LocaleProvider";

/** One dot per step from applied to offer; they light up in that order. */
const DELAYS = ["delay-0", "delay-100", "delay-200", "delay-300"];

export function FooterCredit() {
  const { dict } = useI18n();

  return (
    <a
      href="https://mathiashuque.dev"
      target="_blank"
      rel="noopener"
      className="group inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-muted transition-colors hover:border-brand"
    >
      <span aria-hidden="true" className="flex items-center gap-1">
        {CANDIDATE_STAGES.slice(0, DELAYS.length).map((stage, index) => (
          <span
            key={stage}
            className={`size-2 rounded-full opacity-35 transition group-hover:scale-125 group-hover:opacity-100 group-focus-visible:opacity-100 ${DELAYS[index]} ${STAGE_STYLES[stage].fill}`}
          />
        ))}
      </span>
      <span>
        {dict.nav.footerCredit} <span className="font-semibold text-text-primary group-hover:text-brand">mathiashuque.dev</span>
      </span>
      <span className="text-text-muted">{dict.nav.footerCreditHook}</span>
    </a>
  );
}

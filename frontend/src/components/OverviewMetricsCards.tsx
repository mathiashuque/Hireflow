"use client";

import { motion } from "motion/react";
import type { CandidateStageCounts, JobCounts } from "@/lib/api/overview";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { CountUp } from "@/components/motion/CountUp";
import { CandidatePipelineBar } from "@/components/CandidatePipelineBar";
import { useI18n } from "@/i18n/LocaleProvider";
import type { Dictionary } from "@/i18n/dictionaries";

function kpis(dict: Dictionary): { key: "total" | keyof JobCounts; label: string; dotClass: string }[] {
  return [
    { key: "total", label: dict.workspaces.totalCandidates, dotClass: "bg-brand" },
    { key: "open", label: dict.workspaces.openJobs, dotClass: "bg-success-text" },
    { key: "draft", label: dict.workspaces.draftJobs, dotClass: "bg-text-muted" },
    { key: "closed", label: dict.workspaces.closedJobs, dotClass: "bg-text-muted" },
  ];
}

export function OverviewMetricsCards({
  jobCounts,
  totalCandidates,
  candidateCounts,
}: {
  jobCounts: JobCounts;
  totalCandidates: number;
  candidateCounts: CandidateStageCounts;
}) {
  const { dict } = useI18n();

  return (
    <section aria-labelledby="workspace-summary-heading">
      <h2 id="workspace-summary-heading" className="text-lg font-semibold text-text-primary">
        {dict.workspaces.summaryHeading}
      </h2>

      <div className="mt-4">
        <motion.dl
          initial="hidden"
          animate="show"
          variants={staggerContainer}
          className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4"
        >
          {kpis(dict).map((kpi) => (
            <motion.div key={kpi.key} variants={staggerItem} className="border-t border-border-strong pt-3">
              <dt className="flex items-center gap-1.5 text-sm text-text-muted">
                <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${kpi.dotClass}`} />
                {kpi.label}
              </dt>
              <dd className="mt-1 text-4xl font-semibold tracking-tight text-text-primary sm:text-5xl">
                <CountUp value={kpi.key === "total" ? totalCandidates : jobCounts[kpi.key]} />
              </dd>
            </motion.div>
          ))}
        </motion.dl>

        <h3 className="mt-10 text-sm text-text-muted">
          {dict.workspaces.candidatePipeline}
        </h3>
        <div className="mt-3">
          <CandidatePipelineBar total={totalCandidates} counts={candidateCounts} size="md" />
        </div>
      </div>
    </section>
  );
}
